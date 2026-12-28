window.Q = { parts: [], lessons: [], dict: [],
  part(p) { this.parts.push(p); }, lesson(l) { this.lessons.push(l); },
  get(id) { return this.lessons.find(l => l.id === id); } };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (x, d = 2) => (Object.is(+x.toFixed(d), -0) ? 0 : x).toFixed(d).replace('-', '−');
const sgn = (x, d = 2) => (+x.toFixed(d) > 0 ? '+' : '') + num(x, d);
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const std = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const sharpe = a => { const s = std(a); return s > 0 ? mean(a) / s * Math.sqrt(252) : 0; };
const cum = a => { let c = 1; return [1, ...a.map(r => (c *= 1 + r))]; };
const range = n => Array.from({ length: n }, (_, i) => i);

/* 씨앗이 같으면 같은 난수가 나온다 */
function rng(seed) {
  let s = (seed * 2654435761) >>> 0;
  const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const z = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  return { u, z };
}
/* 연 2회 이자를 주는 채권. y, c 는 소수(0.04), m 은 년 */
function bond(y, c, m) {
  const n = Math.round(m * 2), q = 1 + y / 2, pv = [], cf = [];
  let d = 1, price = 0, w = 0, k = 0;
  for (let i = 1; i <= n; i++) {
    d /= q; const f = c / 2 + (i === n ? 1 : 0), p = f * d;
    cf.push(f); pv.push(p); price += p; w += i / 2 * p; k += p * i * (i + 1);
  }
  const mac = w / price;
  return { n, cf, pv, price, mac, D: mac / q, C: k / (q * q) / (price * 4) };
}
const ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };

/* ---------- 저장: 이 브라우저 + (가능하면) 내 계정 ---------- */
const DAY = 864e5, KEY = 'quant-playground-open';
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / DAY); };
const Store = {
  s: { v: 1, reset: 0, q: {}, m: {}, days: {}, best: null, last: null }, doc: null, state: 'local', timer: 0, tries: 0, busy: false, on: () => {},
  /* 모든 기록에 시각 t 가 있어서, 두 기기의 기록은 항목별로 더 최근 것을 고른다 */
  merge(a, b) {
    if (!b || typeof b !== 'object') return a;
    const reset = Math.max(a.reset || 0, b.reset || 0), o = { v: 1, reset, q: {}, m: {}, days: {}, best: null, last: null };
    for (const k of ['q', 'm', 'days']) for (const s of [a, b]) for (const [i, e] of Object.entries(s[k] || {}))
      if (e && e.t > reset && (!o[k][i] || e.t > o[k][i].t)) o[k][i] = e;
    for (const s of [a, b]) {
      if (s.best && s.best.t > reset && (!o.best || s.best.n > o.best.n)) o.best = s.best;
      if (s.last && s.last.t > reset && (!o.last || s.last.t > o.last.t)) o.last = s.last;
    }
    return o;
  },
  load() { try { this.s = this.merge(this.s, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* 저장소를 못 쓰면 화면만 동작 */ } },
  touch() { this.s.days[today()] = { t: Date.now() }; this.save(); },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* 위와 같음 */ }
    clearTimeout(this.timer); if (this.doc) this.timer = setTimeout(() => this.push(), 1200);
  },
  async push() {
    if (this.busy) { this.timer = setTimeout(() => this.push(), 1200); return; }
    this.busy = true;
    try {
      const snap = await this.doc.get();
      if (snap.metadata?.fromCache) throw new Error('cached'); /* 오래된 사본 위에 덮어쓰지 않는다 */
      if (snap.exists) this.s = this.merge(this.s, snap.data());
      await this.doc.set(JSON.parse(JSON.stringify(this.s))); this.state = 'cloud'; this.tries = 0;
    } catch (e) { this.state = 'local'; clearTimeout(this.timer); if (this.tries++ < 5) this.timer = setTimeout(() => this.push(), 15000); }
    this.busy = false; this.on();
  },
  async connect() {
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      this.doc = db.doc('data/users/' + id + '/progress'); await this.push();
      try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* 위와 같음 */ }
      this.on(true);
    } catch (e) { /* 계정 저장을 못 쓰면 브라우저 저장만 쓴다 */ }
  },
  streak() { let d = today(), n = 0; if (!this.s.days[d]) d--; while (this.s.days[d]) { n++; d--; } return n; },
};

/* ---------- 그래프 ---------- */
const figs = new WeakMap(), figRO = new ResizeObserver(es => es.forEach(e => { const f = figs.get(e.target); if (f && Math.abs(f.w - e.contentRect.width) > 1) drawFig(e.target); }));
function ticks(a, b, n) {
  const r = (b - a) / n, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= r) || p, o = [];
  for (let x = Math.ceil(a / s - 1e-9) * s; x <= b + s * 1e-6; x += s) o.push(+x.toFixed(10)); return o;
}
/* plot(el, {x:[a,b], y:[a,b], s:[{n:이름,c:'a|b|ink|mut',d:[[x,y]],dash,fill,w}], marks, hl, vl, xf, yf, xl, yl, h}) */
function plot(el, o) { const old = figs.get(el); figs.set(el, { o, w: old?.w || 0 }); if (!old) figRO.observe(el); drawFig(el); }
function drawFig(el) {
  const F = figs.get(el), o = F.o, W = F.w = el.clientWidth; if (!W) return;
  const all = o.s.flatMap(s => s.d), H = o.h || 260, xf = o.xf || (x => num(x, 0)), yf = o.yf || (x => num(x, 1));
  let [y0, y1] = o.y || [Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[1]))];
  if (!o.y) { const g = (y1 - y0) * .08 || 1; y0 -= g; y1 += g; }
  const [x0, x1] = o.x || [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0]))];
  const yt = ticks(y0, y1, 4), L = Math.max(...yt.map(t => yf(t).length)) * 7.5 + 12, R = 22, T = o.yl ? 24 : 10, Bm = o.xl ? 42 : 24;
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (y1 - y) / (y1 - y0) * (H - T - Bm);
  const path = d => d.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  const cid = 'c' + (figs.n = (figs.n || 0) + 1);
  const xt = (o.xt || ticks(x0, x1, W < 480 ? 4 : 7)).filter(t => t >= x0 && t <= x1);
  const named = o.s.filter(s => s.n);
  el.innerHTML = (named.length > 1 ? `<div class="legend">${named.map(s => `<span><i class="k-${s.c}${s.dash ? ' dash' : ''}"></i>${esc(s.n)}</span>`).join('')}</div>` : '') +
    `<div class="plot"><svg width="${W}" height="${H}" role="img" aria-label="${esc(o.alt || '그래프')}"><clipPath id="${cid}"><rect x="${L}" y="${T}" width="${Math.max(0, W - L - R)}" height="${H - T - Bm}"/></clipPath>
    ${yt.map(t => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`).join('')}
    ${xt.map(t => `<text x="${X(t)}" y="${H - Bm + 18}" text-anchor="middle">${esc(xf(t))}</text>`).join('')}
    ${o.yl ? `<text x="${L}" y="13">${esc(o.yl)}</text>` : ''}${o.xl ? `<text x="${W - R}" y="${H - 5}" text-anchor="end">${esc(o.xl)}</text>` : ''}
    <g clip-path="url(#${cid})">${(o.hl || []).map(h => `<line class="ref" x1="${L}" x2="${W - R}" y1="${Y(h)}" y2="${Y(h)}"/>`).join('')}${(o.vl || []).map(h => `<line class="ref" y1="${T}" y2="${H - Bm}" x1="${X(h)}" x2="${X(h)}"/>`).join('')}
    ${o.s.map(s => (s.fill !== undefined ? `<path class="f-${s.c}" d="${path(s.d)}L${X(s.d.at(-1)[0])} ${Y(s.fill)}L${X(s.d[0][0])} ${Y(s.fill)}Z"/>` : '') + `<path class="l-${s.c}${s.dash ? ' dash' : ''}" style="stroke-width:${s.w || 2}" d="${path(s.d)}"/>`).join('')}
    ${(o.bars || []).map(b => { const a = Y(Math.max(b.y, 0)), z = Y(Math.min(b.y, 0)); return `<rect class="b-${b.c}" x="${X(b.x0) + .75}" width="${Math.max(1, X(b.x1) - X(b.x0) - 1.5)}" y="${a}" height="${Math.max(0, z - a)}"/>`; }).join('')}</g>
    ${(o.marks || []).map(m => `<circle class="b-${m.c || 'a'} ring" cx="${X(m.x)}" cy="${Y(m.y)}" r="6"/>${m.t ? `<text class="ml" x="${X(m.x) + (X(m.x) > W * .7 ? -11 : 11)}" y="${Y(m.y) - 9}" text-anchor="${X(m.x) > W * .7 ? 'end' : 'start'}">${esc(m.t)}</text>` : ''}`).join('')}
    <line class="cross" y1="${T}" y2="${H - Bm}" hidden/></svg><div class="tip" hidden></div></div>`;
  if (o.tip === false || !named.length && !o.s.length) return;
  const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), cr = el.querySelector('.cross');
  const near = (d, x) => { let a = 0, b = d.length - 1; while (b - a > 1) { const m = (a + b) >> 1; d[m][0] < x ? a = m : b = m; } return Math.abs(d[a][0] - x) < Math.abs(d[b][0] - x) ? d[a] : d[b]; };
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect(), px = clamp(e.clientX - r.left, L, W - R), x = x0 + (px - L) / (W - L - R) * (x1 - x0), rows = named.length ? named : o.s;
    const p = near(rows[0].d, x); cr.removeAttribute('hidden'); cr.setAttribute('x1', X(p[0])); cr.setAttribute('x2', X(p[0]));
    tip.hidden = false; tip.innerHTML = `<b>${esc(o.xl === '일' ? xf(p[0]) + '일' : (o.xl || '') + ' ' + (o.xtf || xf)(p[0]))}</b>` + rows.map(s => `<span>${s.n ? `<i class="k-${s.c}"></i>${esc(s.n)} ` : ''}${esc((o.ytf || yf)(near(s.d, x)[1]))}</span>`).join('');
    tip.style.left = clamp(X(p[0]) + 12, 0, Math.max(0, W - tip.offsetWidth)) + 'px';
    if (X(p[0]) + 12 + tip.offsetWidth > W) tip.style.left = Math.max(0, X(p[0]) - tip.offsetWidth - 12) + 'px';
  };
  svg.onpointerleave = () => { tip.hidden = true; cr.setAttribute('hidden', ''); };
}
/* 가로 막대. rows: [{n, v, t, c}] */
function bars(el, rows, { lo, hi } = {}) {
  lo = Math.min(0, lo ?? Math.min(...rows.map(r => r.v))); hi = Math.max(0, hi ?? Math.max(...rows.map(r => r.v)));
  const w = hi - lo || 1, z = -lo / w * 100;
  el.innerHTML = '<div class="bars">' + rows.map(r => { const v = clamp(r.v, lo, hi), a = Math.min(z, z + v / w * 100);
    return `<div class="bar"><span>${esc(r.n)}</span><div class="track"><i class="b-${r.c || 'a'}" style="left:${a}%;width:${Math.abs(v) / w * 100}%"></i><u style="left:${z}%"></u></div><b>${esc(r.t)}</b></div>`; }).join('') + '</div>';
}
const stats = (el, a) => el.innerHTML = '<dl class="stats">' + a.map(([k, v, c]) => `<div${c ? ' class="hot"' : ''}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
