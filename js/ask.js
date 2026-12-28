/* 선생님께 묻기. 세 가지 길이 있다.
   개인용: claude.ai 의 sample 로 여기서 답한다. 중계 서버 주소(Q.chat.url)가 있으면: 그 서버로 여기서 답한다.
   둘 다 없으면: 질문을 정리해 방문자의 Claude 를 새 탭에서 연다. */
const Ask = (() => {
  const KEY = 'sjk-ask', ERR = {
    person: '오늘 물어볼 수 있는 횟수를 다 썼습니다. 내일 다시 만나요.', budget: '오늘 선생님이 답할 수 있는 양이 다 찼습니다. 내일 다시 물어봐 주세요. 그동안 교과서를 보셔도 좋습니다.',
    busy: '지금 질문이 몰려 있습니다. 1분쯤 뒤에 다시 보내 주세요.', bad: '질문을 보낼 수 없었습니다. "새 대화"를 누르고 다시 물어봐 주세요.', fail: '답을 받지 못했습니다. 잠시 뒤에 다시 보내 주세요.' };
  let sample = null, log = [], box = null, ctl = null, opener = null;
  try { log = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { log = []; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log)); } catch { /* 저장이 막힌 브라우저 */ } };
  const away = () => !(sample || Q.chat?.url);
  const lesson = () => Q.get(location.hash.slice(1).replace(/^book\//, ''));

  /* 답은 모두 글자로 다루고, 정해 둔 꼴만 모양을 입힌다 */
  const math = (t, d) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: false, maxSize: 20 }); } catch { return `<code>${esc(t)}</code>`; } };
  const line = s => s.split(/(`[^`\n]+`|\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*(?:[^*]|\*(?!\*))+\*\*|\[[^\]\n]+\]\([^)\s]+\))/).map((p, i) => {
    if (i % 2 === 0) return esc(p);
    if (p[0] === '`') return `<code>${esc(p.slice(1, -1))}</code>`;
    if (p.startsWith('$$')) return `<span class="eq" tabindex="0">${math(p.slice(2, -2), true)}</span>`;
    if (p[0] === '$') return math(p.slice(1, -1), false);
    if (p[0] === '*') return `<b>${line(p.slice(2, -2))}</b>`;
    const [, t, u] = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/), id = u[0] === '#' && u.slice(1);
    return id && Q.get(id) ? `<a href="#${esc(id)}">${esc(t)}</a>` : /^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">${esc(t)}</a>` : esc(t);
  }).join('');
  const md = s => s.split(/(```[^\n]*\n[\s\S]*?(?:```|$))/).map((part, i) => {
    if (i % 2) return `<pre tabindex="0"><code>${esc(part.replace(/^```[^\n]*\n/, '').replace(/\n?```$/, ''))}</code></pre>`;
    let out = '', list = '', para = []; const flush = () => { if (para.length) out += `<p>${line(para.join('\n'))}</p>`; para = []; }, shut = () => { if (list) out += `</${list}>`; list = ''; };
    for (const l of part.replace(/\$\$\s*\n?([^$]+?)\n?\s*\$\$/g, (m, t) => '\n$$' + t.replace(/\n/g, ' ') + '$$\n').split('\n')) {
      const h = l.match(/^#{1,6}\s+(.*)/), b = l.match(/^\s*([-*]|\d+[.)])\s+(.*)/);
      if (h) { flush(); shut(); out += `<h4>${line(h[1])}</h4>`; }
      else if (b) { flush(); const t = /\d/.test(b[1]) ? 'ol' : 'ul'; if (list !== t) { shut(); out += t === 'ol' ? `<ol start="${parseInt(b[1])}">` : '<ul>'; list = t; } out += `<li>${line(b[2])}</li>`; }
      else if (!l.trim()) flush();
      else if (l.startsWith('$$')) { flush(); shut(); out += `<p>${line(l)}</p>`; }
      else { shut(); para.push(l); }
    }
    flush(); shut(); return out;
  }).join('');

  const picks = () => { const l = lesson(); return l ? [`${l.t}, 처음 듣는 사람에게 설명해 주세요`, '작은 숫자로 예를 하나 더 들어 주세요', '이걸 실제로 어디에 쓰나요?'] : ['이차형식이 뭐예요?', '금리가 오르면 채권값이 왜 내려가요?', '수학을 다 잊었는데 어디부터 시작할까요?']; };
  const item = m => `<div class="${m.role === 'user' ? 'me' : 'te'}">${m.role === 'user' ? esc(m.content) : md(m.content)}</div>`;
  function draw() {
    const c = box.querySelector('.talk'), l = lesson();
    c.innerHTML = log.length ? log.map(item).join('') : `<div class="te"><p>안녕하세요. 수학, 금융, 코딩에서 막힌 곳을 물어보세요. 아주 기초적인 질문도 좋습니다.</p>${l ? `<p>지금 보고 있는 수업은 <b>${esc(l.t)}</b>입니다.</p>` : ''}</div><div class="picks">${picks().map(t => `<button type="button" class="chip">${esc(t)}</button>`).join('')}</div>`;
    c.scrollTop = log.length ? c.scrollHeight : 0;
    box.querySelector('.new').hidden = !log.length;
  }
  /* 방문자의 Claude 열기. 주소로 질문이 넘어가지 않는 때를 위해 복사도 해 둔다 */
  function copy(t) {
    const a = document.createElement('textarea'), f = document.activeElement; a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* 아래에서 다시 시도 */ } a.remove(); f?.focus?.({ preventScroll: true });
    if (!ok) navigator.clipboard?.writeText(t).catch(() => {}); return ok;
  }
  function leave(q) {
    q = q.trim(); if (!q) return; const t = Teacher.brief(lesson(), q), e = encodeURIComponent(t), url = 'https://claude.ai/new' + (e.length < 9000 ? '?q=' + e : '');
    copy(t); const inp = box.querySelector('textarea'); inp.value = ''; size(inp);
    const c = box.querySelector('.talk'); c.innerHTML = `<div class="me">${esc(q)}</div><div class="te"><h4>새 탭에서 Claude를 열었습니다</h4><ol><li>처음이면 로그인하세요. 무료 계정도 됩니다.</li><li>질문이 채워져 있으면 보내기를 누르세요.</li><li>비어 있으면 붙여 넣고(Ctrl+V, 휴대폰은 길게 누르기) 보내세요. 질문을 이미 복사해 두었습니다.</li></ol><div class="picks"><a class="btn" target="_blank" rel="noopener">Claude 다시 열기</a><button type="button" class="chip cp">질문 다시 복사하기</button></div><details><summary>함께 보내는 글 보기</summary><pre tabindex="0"></pre></details></div>`;
    c.querySelector('a').href = url; c.querySelector('pre').textContent = t; c.querySelector('.cp').onclick = () => { copy(t); say('복사했습니다.'); }; c.scrollTop = 0; box.querySelector('.new').hidden = false;
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click();
  }
  const say = t => { box.querySelector('[role=status]').textContent = t; };
  const lock = on => { box.querySelector('.go').textContent = on ? '멈추기' : '묻기'; box.dataset.busy = on ? '1' : ''; };

  /* 중계 서버는 한 줄에 JSON 하나씩 보낸다 */
  async function viaServer(messages, on, signal) {
    let r; try { r = await fetch(Q.chat.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages, lesson: lesson()?.id }), signal }); } catch (x) { throw x.name === 'AbortError' ? x : { code: 'fail' }; }
    if (!r.ok) throw { code: (await r.json().catch(() => ({}))).code };
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = null;
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      const ls = buf.split('\n'); buf = ls.pop();
      for (const s of ls) { if (!s) continue; const o = JSON.parse(s); if (o.t) on(text += o.t); if (o.error) throw { code: o.error }; if (o.end) end = o.end; } }
    if (!end) throw { code: 'fail' };
    if (end === 'refusal') return '이 질문에는 답하기 어렵습니다. 공부하다 막힌 곳을 다른 말로 물어봐 주세요.';
    return end === 'max_tokens' ? text + '\n\n답이 길어 여기서 멈췄습니다. "이어서 설명해 주세요"라고 물어보세요.' : text;
  }
  async function viaClaude(messages, on, signal) {
    const l = lesson(), first = messages[0];
    try { const r = await sample([{ role: 'user', content: `${Teacher.system()}\n\n${l ? Teacher.lesson(l) + '\n\n' : ''}[학생의 질문]\n${first.content}` }, ...messages.slice(1)], { cache: false, signal, onText: ({ text }) => on(text) }); return r.text; }
    catch (x) { throw x?.name === 'AbortError' || signal.aborted ? { name: 'AbortError' } : { code: x?.code === 'rate_limited' ? 'busy' : 'fail' }; }
  }

  async function ask(q) {
    if (away()) return leave(q);
    q = q.trim(); if (!q || ctl) return; const inp = box.querySelector('textarea'); inp.value = ''; size(inp);
    const a = { role: 'assistant', content: '' }; log.push({ role: 'user', content: q });
    /* 오래된 대화부터 덜어 낸다. 늘 학생의 말로 시작한다 */
    let h = log.map(m => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 2000 : 11900) })).slice(-13);
    while (h.length > 1 && (h[0].role !== 'user' || h.reduce((s, m) => s + m.content.length, 0) > 23000)) h.shift();
    const mine = log, my = ctl = new AbortController(); draw(); lock(true); say('선생님이 생각하고 있습니다.');
    const c = box.querySelector('.talk'), el = document.createElement('div'); el.className = 'te wait'; el.innerHTML = '<p>생각하고 있습니다. 어려운 질문은 1분쯤 걸리기도 합니다.</p>'; c.append(el); c.scrollTop = c.scrollHeight;
    let raf = 0; const on = t => { a.content = t; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!el.isConnected) return; const stick = c.scrollHeight - c.scrollTop - c.clientHeight < 60; el.className = 'te'; el.innerHTML = md(a.content); if (stick) c.scrollTop = c.scrollHeight; }); };
    let bad = '';
    try { a.content = await (sample ? viaClaude : viaServer)(h, on, my.signal); }
    catch (x) { if (x?.name === 'AbortError') { if (a.content) a.content += '\n\n(여기서 멈췄습니다.)'; else bad = '멈췄습니다.'; } else bad = ERR[x?.code] || ERR.fail; }
    cancelAnimationFrame(raf); raf = 1; if (ctl === my) { ctl = null; lock(false); }
    if (mine !== log) return;
    if (bad) { log.pop(); draw(); if (!inp.value) { inp.value = q; size(inp); } say(bad); } else { log.push(a); save(); const top = el.offsetTop; draw(); c.scrollTop = Math.min(c.scrollTop, top - 70); say('답이 도착했습니다.'); setTimeout(() => { if (box.querySelector('[role=status]').textContent === '답이 도착했습니다.') say(''); }, 2500); }
  }
  const size = t => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 150) + 'px'; };

  function build() {
    box = document.createElement('section'); box.className = 'askbox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '선생님께 묻기');
    box.innerHTML = `<div class="ahead"><h2>선생님께 묻기</h2><button type="button" class="ghost new" hidden>새 대화</button><button type="button" class="ghost x">닫기</button></div><div class="talk" tabindex="0" aria-label="대화"></div><p role="status"></p>
      <form><textarea rows="1" maxlength="2000" aria-label="질문" placeholder="예: 공분산이 뭐예요?"></textarea><button class="go">묻기</button></form><p class="fine">${away() ? '질문을 정리해 claude.ai를 새 탭에서 엽니다. 로그인이 필요하며 답은 본인 계정에서 받습니다. 이 사이트는 질문을 저장하지 않습니다. AI는 틀릴 수 있고, 투자 권유가 아닙니다.' : 'AI(Claude)가 답하며 틀릴 수 있습니다. 질문은 답을 만들기 위해 Anthropic에 전달되니 개인정보는 적지 마세요. 투자 권유가 아닙니다.'}</p>`;
    const fab = document.createElement('button'); fab.type = 'button'; fab.className = 'fab'; fab.textContent = '선생님께 묻기'; fab.onclick = () => open(); document.body.append(fab, box);
    const f = box.querySelector('form'), t = box.querySelector('textarea');
    f.onsubmit = e => { e.preventDefault(); if (ctl) ctl.abort(); else ask(t.value); };
    t.oninput = () => size(t); t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); if (!ctl) ask(t.value); } };
    box.querySelector('.x').onclick = close; box.querySelector('.new').onclick = () => { ctl?.abort(); log = []; save(); draw(); say(''); t.focus(); };
    box.querySelector('.talk').onclick = e => { const b = e.target.closest('.picks button:not(.cp)'); if (b) ask(b.textContent); if (e.target.closest('a[href^="#"]') && innerWidth < 900) close(); };
    box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') close(); };
    addEventListener('hashchange', () => { if (!box.hidden && !log.length) draw(); });
  }
  function open(q) { opener = document.activeElement; box.hidden = false; document.documentElement.classList.add('asking'); draw(); if (q) ask(q); else box.querySelector('textarea').focus({ preventScroll: true }); }
  function close() { box.hidden = true; document.documentElement.classList.remove('asking'); if (opener?.isConnected) opener.focus({ preventScroll: true }); }

  /* 홈과 수업 화면에 비워 둔 자리를 채운다 */
  const fill = () => document.querySelectorAll('[data-ask]:empty').forEach(d => {
    const home = d.dataset.ask === 'home';
    d.innerHTML = `<section class="band${home ? '' : ' tint'}"><div class="wrap askband"><h2>${home ? '무엇이든 선생님께 물어보세요' : '막히면 선생님께 물어보세요'}</h2><p>${home ? '기초 질문도, 어려운 질문도 좋습니다. AI 선생님이 쉬운 비유와 숫자 예로 차근차근 설명합니다.' : '이 수업의 내용과 코드를 아는 AI 선생님입니다. 오류 메시지를 그대로 붙여도 됩니다.'}${away() ? ' 질문을 적으면 새 탭에서 Claude가 열립니다. 무료 계정으로도 됩니다.' : ''}</p><form><input type="text" maxlength="2000" aria-label="질문" placeholder="${home ? '예: 이차형식이 뭐예요?' : '예: 이 부분을 더 쉽게 설명해 주세요'}" autocomplete="off"><button>묻기</button></form></div></section>`;
    d.querySelector('form').onsubmit = e => { e.preventDefault(); const i = d.querySelector('input'), q = i.value.trim(); i.value = ''; open(ctl ? '' : q); };
  });
  function start() { if (box) return; build(); fill(); new MutationObserver(fill).observe(document.querySelector('main'), { childList: true }); }
  addEventListener('DOMContentLoaded', () => { if (Q.chat?.url || !window.claude?.use) return start(); window.claude.use('sample').then(s => { sample = s; }).catch(() => {}).then(start); });
  return { md, open };
})();
