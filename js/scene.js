/* 수업 머리의 움직이는 장면. Q.scene(id, '조절할 값', (v, o) => [그림, 설명]) 으로 등록한다.
   v 는 실험의 조절값, o 는 실험이 계산해 돌려준 값이라 그림이 늘 실제 계산을 따라간다. */
Q.scenes = {};
Q.scene = (id, k, draw, c) => { Q.scenes[id] = { k: k ? k.split(' ') : [], draw, c }; };

const Art = (() => {
  const n = x => Number.isFinite(x) ? +x.toFixed(1) : 0, FONT = 'font-family="Noto Sans KR,sans-serif" font-weight="700" letter-spacing="-.02em"';
  const C = { R: '#ff6a4d', r: '#d23c20', W: '#fff', w: '#c9d4f8', Y: 'var(--sy)', K: '#15182b', B: 'var(--sb)', L: 'var(--sl)', gold: 'var(--gd)', mud: '#9aa3c7' }, F = 372;
  const wide = s => [...String(s)].reduce((a, c) => a + (/[가-힣]/.test(c) ? .92 : c === ' ' ? .3 : .54), 0);
  const T = (x, y, s, z = 26, f = C.K, a = 'middle') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" font-size="${n(z * .87)}" fill="${f}" ${FONT}>${esc(s)}</text>`;
  const rect = (x, y, w, h, f, r = 8, at = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" rx="${r}" fill="${f}" ${at}/>`;
  const circ = (x, y, r, f, at = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0, r))}" fill="${f}" ${at}/>`;
  const line = (d, s = C.L, w = 6, at = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${at}/>`;
  const fill = (d, f, at = '') => `<path d="${d}" fill="${f}" ${at}/>`;
  const pts = a => 'M' + a.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
  /* 흰 표지: 어느 하늘에서도 글자가 읽힌다 */
  const tag = (x, y, s, z = 25) => { const w = wide(s) * z + 24, h = z + 15, cx = clamp(x, w / 2 + 6, 714 - w / 2); return `<g class="tg" style="transform:translate(${n(cx)}px,${n(y)}px)"><rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${h}" rx="9" fill="#fff"/>${T(0, z * .32, s, z)}</g>`; };
  /* 표정: m 은 −1(울상) ~ 1(웃음) */
  const face = (x, y, m = 0, s = 1, c = C.K) => `<g class="fc" style="transform:translate(${n(x)}px,${n(y)}px) scale(${+(s.toFixed(3))})"><g class="eye"><circle cx="-14" cy="-6" r="5.5" fill="${c}"/><circle cx="14" cy="-6" r="5.5" fill="${c}"/></g><path d="M-11 ${n(11 - 3 * clamp(m, -1, 1))}q11 ${n(11 * clamp(m, -1, 1))} 22 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`;
  const ball = (x, y, r, f = C.R, m = 0, t = '') => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px)">${circ(0, 0, r, f)}<path d="M${n(r * .74)} ${n(-r * .67)}a${n(r)} ${n(r)} 0 0 1 ${n(-r * 1.48)} ${n(r * 1.34)}a${n(r)} ${n(r)} 0 0 0 ${n(r * 1.48)} ${n(-r * 1.34)}z" fill="#15182b" opacity=".16"/>${m === null ? '' : face(0, t ? -r * .28 : 0, m, r / 46)}${t ? T(0, r * .62, t, Math.max(20, r * .42), f === C.W ? C.K : f === C.R ? '#fff' : C.K) : ''}</g>`;
  /* 상자: x 는 가운데, y 는 바닥 */
  const box = (x, y, w, h, f = C.W, m = null, t = '') => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px)">${rect(-w / 2, -h, w, h, f, 10)}${rect(w / 2 - w * .2, -h, w * .2, h, '#15182b', 10, 'opacity=".12"')}${m === null ? '' : face(0, -h * (t ? .66 : .55), m, Math.min(w, h) / 92)}${t ? T(0, m === null ? -h / 2 + 9 : -h * .2, t, 25, f === C.R ? '#fff' : C.K) : ''}</g>`;
  /* 사람: y 는 발밑 */
  const man = (x, y, f = C.R, m = .5, s = 1, at = '') => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px) scale(${n(s * 100) / 100})" ${at}><path d="M-26 0v-34a26 26 0 0 1 52 0V0z" fill="${f}"/><path d="M8 0v-56a26 26 0 0 1 18 22V0z" fill="#15182b" opacity=".16"/><circle cy="-76" r="28" fill="#ffe1cc"/><path d="M-28 -78a28 28 0 0 1 56 0q-28 -14 -56 0z" fill="#15182b"/>${face(0, -70, m, .62)}</g>`;
  const coin = (x, y, r = 16, t = '') => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px)">${circ(0, 0, r, C.gold, 'stroke="#c98f00" stroke-width="3"')}${r > 9 ? circ(0, 0, r * .6, 'none', 'stroke="#c98f00" stroke-width="2"') : ''}${t ? T(0, 7, t, 20) : ''}</g>`;
  const rot = (s, a, x, y) => `<g class="mv" style="transform-origin:${n(x)}px ${n(y)}px;transform:rotate(${n(a)}deg)">${s}</g>`;
  const mv = (s, x, y, a = 0, z = 1, zy = z) => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px) rotate(${n(a)}deg) scale(${+z.toFixed(3)},${+zy.toFixed(3)})">${s}</g>`;
  const bob = (s, d = 0) => `<g class="bob" style="animation-delay:-${d}s">${s}</g>`;
  const spin = (s, x, y, sec = 8, back) => `<g class="spin" style="transform-origin:${n(x)}px ${n(y)}px;animation-duration:${sec}s${back ? ';animation-direction:reverse' : ''}">${s}</g>`;
  const sea = (y, a = 10, f = C.B, o = 1) => { let d = `M-1200 ${y}`; for (let x = -1200; x < 1920; x += 120) d += `q30 ${n(-a * 2)} 60 0t60 0`; return `<g clip-path="url(#isle)"><g class="tide"><path d="${d}V600H-1200z" fill="${f}" opacity="${o}"/></g></g>`; };
  const pole = (x, h, f = C.L, w = 10) => rect(x - w / 2, F - h, w, h + 6, f, 5);
  const flag = (x, y, t, f = C.R) => `<g class="mv" style="transform:translate(${n(x)}px,${n(y)}px)">${rect(-3, -70, 6, 70, C.L, 3)}<path d="M3 -70h64l-14 18 14 18H3z" fill="${f}"/>${t ? T(29, -44, t, 21, f === C.R ? '#fff' : C.K) : ''}</g>`;
  const crown = (x, y, s = 1) => mv('<path d="M-24 0l-6-30 16 12L0-36l14 18 16-12-6 30z" fill="var(--gd)" stroke="#c98f00" stroke-width="3" stroke-linejoin="round"/>', x, y, 0, s);
  /* 받침점 (x, y) 위의 판. at(d) 는 받침에서 d 만큼 떨어진 자리 */
  const beam = (a, x, y, l, f = '#e2452a') => ({ svg: fill(`M${n(x)} ${y}l${n((F - y) * .42 + 8)} ${n(F - y)}h${n(-(F - y) * .84 - 16)}z`, C.W) + rot(rect(x - l, y - 9, l * 2, 18, f, 9), a, x, y) + circ(x, y, 11, C.K), at: d => { const q = a * Math.PI / 180; return [x + d * Math.cos(q) + 9 * Math.sin(q), y + d * Math.sin(q) - 9 * Math.cos(q)]; } });
  return { n, C, F, T, rect, circ, line, fill, pts, tag, face, ball, box, man, coin, rot, mv, bob, spin, sea, pole, flag, crown, beam };
})();

/* 같은 뼈대면 속성만 바꿔서 CSS 가 사이를 부드럽게 이어 준다 */
function morph(a, b) {
  if (a.nodeName !== b.nodeName || a.nodeType !== b.nodeType) return a.replaceWith(b);
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name)) a.removeAttribute(t.name);
  for (const t of [...b.attributes]) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
  const x = [...a.childNodes], y = [...b.childNodes];
  y.forEach((k, i) => x[i] ? morph(x[i], k) : a.append(k)); x.slice(y.length).forEach(k => k.remove());
}

const Scene = {
  sky: { fld1: `<g class="drift" fill="#fff" opacity=".16"><path d="M70 100a34 34 0 0 1 62-18 26 26 0 0 1 44 18 20 20 0 0 1 2 40H78a20 20 0 0 1-8-40z"/><path d="M540 60a28 28 0 0 1 52-14 22 22 0 0 1 36 15 17 17 0 0 1 2 33h-84a17 17 0 0 1-6-34z"/></g>`,
    fld2: `<g fill="#fff">${[[60, 60], [150, 130], [250, 40], [330, 96], [470, 50], [560, 120], [660, 60], [690, 190], [30, 210], [400, 30]].map(([x, y], i) => `<circle class="star" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="${2 + i % 3}"/>`).join('')}</g><path d="M640 34a40 40 0 1 0 38 62 34 34 0 0 1-38-62z" fill="#ffd23f" opacity=".9"/>`,
    fld3: `<g class="drift" fill="#fff" opacity=".45"><path d="M90 90a30 30 0 0 1 56-14 24 24 0 0 1 38 16 18 18 0 0 1 2 34H98a18 18 0 0 1-8-36z"/><path d="M520 70a26 26 0 0 1 48-12 20 20 0 0 1 34 14 15 15 0 0 1 2 30h-78a15 15 0 0 1-6-32z"/></g>` },
  land: '<path class="g1" d="M-20 640V470Q30 356 190 346 330 336 420 354T800 340 1700 350V640z"/><path class="g2" d="M-34 640V480Q-26 380 70 374 220 366 420 372T900 368H1700V640z"/><path class="g3" d="M420 372Q640 380 900 368H1700V640H300z"/><clipPath id="isle"><path d="M-34 640V480Q-26 330 60 280V-300H1700V640z"/></clipPath>',
  /* 수업 머리 전체 */
  head(l, cls, inner) {
    const s = Q.scenes[l.id]; if (!s) return `<section class="band field lhead"><div class="wrap">${inner}</div></section>`;
    const c = (s.c ? [s.c] : s.k.map(k => l.lab.c.find(x => x.id === k)));
    return `<section class="hero sc ${cls}"><div class="lhead">${inner}<div class="knobs">${c.map(c => c.btn ? `<button id="h-${c.id}">${esc(c.t)}</button>` : c.opts ? `<fieldset><legend>${esc(c.t)}</legend><div class="seg" id="h-${c.id}">${c.opts.map(([, t], i) => `<button type="button" data-i="${i}">${esc(t)}</button>`).join('')}</div></fieldset>` : `<label for="h-${c.id}"><span>${esc(c.t)}<output id="ho-${c.id}"></output></span><input type="range" id="h-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}"></label>`).join('')}</div><p class="cap" id="cap"></p></div>
      <svg id="scene" viewBox="0 0 720 460" preserveAspectRatio="xMidYMax meet" role="img">${this.sky[cls]}${this.land}<g id="act"></g><g id="conf" aria-hidden="true">${range(18).map(i => `<rect x="-6" y="-9" width="12" height="18" rx="3" fill="${['#ffd23f', '#ff6a4d', '#fff', '#9db5ff'][i % 4]}" style="--x:${(i * 97 % 620) - 310}px;--y:${-120 - i * 53 % 190}px;--r:${i * 71}deg"/>`).join('')}</g></svg></section>`;
  },
  bind(l) {
    const s = Q.scenes[l.id], $ = q => document.getElementById(q); if (!s) return;
    if (s.c) { const v = { [s.c.id]: s.c.v }, go = () => this.up(l, v, {}); $('h-' + s.c.id).oninput = e => { v[s.c.id] = +e.target.value; go(); }; go(); return; }
    /* 장면의 조절기는 아래 실험의 조절기를 대신 움직인다 */
    s.k.forEach(k => { const c = l.lab.c.find(x => x.id === k), e = $('h-' + k), t = $('k-' + k); if (c.btn) e.onclick = () => t.click(); else if (c.opts) e.onclick = x => { const b = x.target.closest('button'); if (b) t.children[b.dataset.i].click(); }; else e.oninput = () => { t.value = e.value; t.dispatchEvent(new Event('input')); }; });
  },
  up(l, v, o, hit) {
    const s = Q.scenes[l.id], g = document.getElementById('act'); if (!s || !g) return;
    (s.c ? [s.c] : s.k.map(k => l.lab.c.find(x => x.id === k))).forEach(c => { const e = document.getElementById('h-' + c.id); if (c.opts) [...e.children].forEach((b, i) => b.setAttribute('aria-pressed', c.opts[i][0] === v[c.id])); else if (!c.btn) { e.value = v[c.id]; document.getElementById('ho-' + c.id).textContent = c.f(v[c.id]); } });
    const [svg, cap] = s.draw(v, o), d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg"><g id="act">${svg}</g></svg>`, 'image/svg+xml').documentElement.firstChild;
    morph(g, document.importNode(d, true)); document.getElementById('cap').textContent = cap; document.getElementById('scene').setAttribute('aria-label', cap);
    if (hit) { const f = document.getElementById('conf'); f.classList.remove('go'); void f.getBoundingClientRect(); f.classList.add('go'); }
  },
};
