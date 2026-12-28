/* SJK-Learn 선생님: 방문자의 질문을 받아 Claude 의 답을 흘려보내는 중계 서버.
   비밀 키는 여기에만 있고 브라우저로 나가지 않는다. 질문과 답은 저장하지 않는다. */
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import T from './teacher.json';

const MODEL = 'claude-opus-5-6', MAX_OUT = 8000;
const LIMIT = { body: 80000, turns: 13, user: 2000, assistant: 12000, total: 24000 };
/* 백만 토큰당 달러. 대신 답한 모델이 더 비쌀 수 있어 그때는 1.25배로 센다. */
const PRICE = { in: 4, out: 20, write: 5, read: 0.2 };
/* 이 질문에 나올 수 있는 가장 큰 비용(한글은 한 글자에 두 토큰까지 넉넉히). 먼저 잡아 두고, 끝나면 실제 비용으로 고친다. */
const most = chars => (chars * 2 * PRICE.write + MAX_OUT * PRICE.out) / 1e6 * 1.25;

/* 하루 사용량 장부. 요청이 몰려도 한 줄로 세워 센다. */
export class Meter extends DurableObject {
  async take(ip, cap, per, hold) {
    const s = this.ctx.storage, day = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    let m = await s.get('m');
    if (m?.day !== day) { await s.deleteAll(); m = { day, spent: 0, held: 0, salt: crypto.randomUUID() }; }
    /* 주소는 날마다 바뀌는 소금을 섞어 되돌릴 수 없게 바꾼 값으로만 센다 */
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m.salt + ip)), who = 'p' + [...new Uint8Array(h)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
    const n = (await s.get(who)) || 0;
    if (n >= per) return { no: 'person' };
    if (m.spent + hold > cap) return { no: 'budget' };
    if (m.spent + m.held + hold > cap) return { no: 'busy' };
    m.held += hold; await s.put({ m, [who]: n + 1 });
    return { day, left: per - n - 1 };
  }
  async settle(day, hold, real) { const m = await this.ctx.storage.get('m'); if (m?.day === day) { m.held = Math.max(0, m.held - hold); m.spent += real; await this.ctx.storage.put('m', m); } }
}

const cost = (u, model) => ((u.input_tokens || 0) * PRICE.in + (u.output_tokens || 0) * PRICE.out + (u.cache_creation_input_tokens || 0) * PRICE.write + (u.cache_read_input_tokens || 0) * PRICE.read) / 1e6 * (model === MODEL ? 1 : 1.25);
const total = m => m.usage.iterations?.length ? m.usage.iterations.reduce((a, u) => a + cost(u, u.model ?? m.model), 0) : cost(m.usage, m.model);

/* 브라우저가 보낸 대화를 검사한다. 이상하면 null */
export function check(b) {
  const a = b?.messages; if (!Array.isArray(a) || !a.length || a.length > LIMIT.turns || a.length % 2 === 0) return null;
  let sum = 0; const out = [];
  for (const [i, m] of a.entries()) {
    const role = i % 2 ? 'assistant' : 'user';
    if (m?.role !== role || typeof m.content !== 'string' || !m.content.trim() || m.content.length > LIMIT[role]) return null;
    sum += m.content.length; out.push({ role, content: m.content });
  }
  return sum > LIMIT.total ? null : out;
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '', ok = env.ORIGINS.split(',').map(s => s.trim()).includes(origin);
    const head = { 'Access-Control-Allow-Origin': ok ? origin : 'null', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store' };
    const no = (status, code) => Response.json({ code }, { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: head });
    if (req.method === 'GET') return Response.json({ teacher: 'SJK-Learn', ready: !!env.ANTHROPIC_API_KEY }, { headers: head });
    if (req.method !== 'POST') return no(405, 'method');
    if (!ok) return no(403, 'origin');
    if (!env.ANTHROPIC_API_KEY) return no(503, 'setup');
    const raw = await req.text(); if (raw.length > LIMIT.body) return no(413, 'long');
    let body; try { body = JSON.parse(raw); } catch { return no(400, 'bad'); }
    const messages = check(body); if (!messages) return no(400, 'bad');
    const lesson = typeof body.lesson === 'string' && Object.hasOwn(T.lessons, body.lesson) ? T.lessons[body.lesson] : null;

    const hold = most(T.system.length + (lesson?.length || 0) + messages.reduce((a, m) => a + m.content.length, 0));
    const meter = env.METER.get(env.METER.idFromName('all'));
    const got = await meter.take(req.headers.get('CF-Connecting-IP') || 'none', +env.DAILY_USD, +env.PER_PERSON, hold);
    if (got.no) return no(429, got.no);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1 });
    const { readable, writable } = new TransformStream(), w = writable.getWriter(), enc = new TextEncoder();
    let open = true; const send = async o => { if (open) try { await w.write(enc.encode(JSON.stringify(o) + '\n')); } catch { open = false; } };

    /* 방문자가 창을 닫아도 끝까지 받아서 실제 비용을 적는다 */
    const run = async () => {
      let real = null;
      try {
        await send({ left: got.left });
        const stream = client.beta.messages.stream({
          model: MODEL, max_tokens: MAX_OUT, output_config: { effort: 'medium' },
          betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
          cache_control: { type: 'ephemeral' },
          system: [{ type: 'text', text: T.system, cache_control: { type: 'ephemeral' } }, ...(lesson ? [{ type: 'text', text: lesson }] : [])],
          messages,
        });
        for await (const e of stream) if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') await send({ t: e.delta.text });
        const m = await stream.finalMessage(); real = total(m);
        await send({ end: m.stop_reason });
      } catch (x) {
        /* 답이 시작되기 전에 거절된 요청은 요금이 없다 */
        if (x instanceof Anthropic.APIError && x.status) real = 0;
        console.error('answer failed', x?.status, x?.name);
        await send({ error: x instanceof Anthropic.RateLimitError ? 'busy' : 'fail' });
      }
      /* 중간에 끊겨 비용을 모르면 가장 큰 비용을 쓴 것으로 친다 */
      await meter.settle(got.day, hold, real ?? hold);
      if (open) await w.close().catch(() => {});
    };
    ctx.waitUntil(run());
    return new Response(readable, { headers: { ...head, 'Content-Type': 'application/x-ndjson; charset=utf-8' } });
  },
};
