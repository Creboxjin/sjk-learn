/* 틀린 문제 해설과 교과서 패널. 내용은 lessons/book*.js(단원)와 lessons/help*.js(문제별 해설)에 있다. */
const Study = {
  tx: s => s, K: s => s, /* app.js 가 수식 그리는 함수를 넣어 준다 */
  help: (l, q) => Q.help[l.id + '/' + q.id],
  /* 이 단원을 쓰는 수업 */
  uses: id => Q.lessons.filter(l => l.quiz.some(q => Study.help(l, q)?.b.includes(id))),
  unit(id, more) {
    const u = Q.book[id], { tx, K } = this, P = s => tx(s, true), eq = f => `<div class="eq" tabindex="0">${K(f, true)}</div>`, ls = more ? this.uses(id) : [];
    return `<article class="unit"><h3>${esc(u.t)}</h3><p>${P(u.d)}</p>${u.f ? `<div class="key">${u.f.split(/,\\q?quad/).map(eq).join('')}</div>` : ''}
      ${u.p ? `<h4>왜 그런가</h4><ol class="der">${u.p.map(([f, w]) => `<li>${eq(f)}<span>${P(w)}</span></li>`).join('')}</ol>` : ''}
      <h4>예제</h4><p>${P(u.e[0])}</p><p class="sol"><b>풀이</b> ${P(u.e[1])}</p>
      <h4>흔한 실수</h4><p>${P(u.m)}</p>
      <h4>연습</h4><p>${P(u.q[0])}</p><details><summary>답 보기</summary><p>${P(u.q[1])}</p></details>
      ${u.r ? `<h4>더 읽을 공개 교재</h4><ul class="rd">${u.r.map(k => `<li><a href="${esc(Q.refs[k][1])}" target="_blank" rel="noopener">${esc(Q.refs[k][0])}</a></li>`).join('')}</ul>` : ''}
      ${ls.length ? `<h4>이 내용을 쓰는 수업</h4><ul class="rd">${ls.map(l => `<li><a href="#${l.id}">${esc(l.t)}</a></li>`).join('')}</ul>` : ''}</article>`;
  },
  /* 왜 틀렸는지. 준비된 설명이 없으면 정답과의 비율로 짐작한다. */
  why(l, q, a) {
    const h = this.help(l, q), type = q.type || 'pick';
    if (type === 'pick') return h?.bad[a] || '';
    if (type === 'code') return '한 글자라도 다르면 틀린 것으로 봅니다. 함수 이름과 괄호, 따옴표를 확인하세요.';
    const near = (x, y, r = .006) => Math.abs(x - y) <= Math.max(Math.abs(y) * r, 1e-9), A = q.a, hit = h?.bad.find(([v]) => near(a, v));
    if (hit) return hit[1];
    const k = A ? a / A : NaN;
    if (near(k, -1)) return '크기는 맞았고 부호가 반대입니다.';
    if (near(k, 100) || near(k, .01)) return '숫자는 맞았는데 100배 차이가 납니다. %와 소수, %와 bp 가운데 무엇으로 묻는지 보세요.';
    if ([10, .1, 1000, .001, 1e4, 1e-4].some(x => near(k, x))) return '소수점의 자리가 밀렸습니다. 단위를 바꾸는 줄을 다시 보세요.';
    if (Math.abs(k - 1) < .03) return '거의 맞았습니다. 중간에 반올림하지 말고 마지막에 한 번만 하세요.';
    if (near(k, 2) || near(k, .5)) return '정답과 두 배 차이가 납니다. ½이나 2를 빠뜨렸거나 한 번 더 곱했는지 보세요.';
    if (A > 0 && A !== 1 && near(a, A * A)) return '제곱근을 씌우지 않은 것 같습니다.';
    if (A > 0 && A !== 1 && near(a, Math.sqrt(A))) return '제곱근을 한 번 더 씌운 것 같습니다.';
    if (A && Math.abs(A) !== 1 && near(a, 1 / A)) return '분자와 분모가 바뀐 것 같습니다.';
    return `적은 값이 정답보다 ${a > A ? '큽니다' : '작습니다'}. 아래 힌트부터 차례로 따라가 보세요.`;
  },
  steps(h, open) { return `<details class="stp"${open ? ' open' : ''}><summary>풀이를 한 단계씩 보기</summary><ol>${h.s.map(s => `<li>${this.tx(s, true)}</li>`).join('')}</ol></details>`; },
  chips: h => `<p class="chips"><span>교과서</span>${h.b.map(id => `<button type="button" class="chip" data-b="${id}">${esc(Q.book[id].t)}</button>`).join('')}</p>`,
  /* 넓은 화면은 오른쪽 책상(aside)에, 좁은 화면은 문제 바로 아래에 단원을 펼친다. */
  after(l, q, out, miss) {
    const h = this.help(l, q); if (!h) return '';
    return `<div class="help">${out.ok ? '' : `<p class="hint"><b>힌트</b> ${this.tx(h.hint, true)}</p>`}${this.steps(h, out.ok ? miss : miss > 1)}${this.chips(h)}<div class="inl"></div></div>`;
  },
  open(e, id, quiet) {
    const box = e.querySelector('.inl'), side = e.closest('.desk')?.querySelector('.side');
    e.closest('.desk')?.classList.add('has');
    if (box) box.innerHTML = this.unit(id);
    e.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.b === id));
    if (side) this.side(side, id, quiet);
  },
  side(side, id) {
    const ids = side.ids || []; if (id && !ids.includes(id)) ids.push(id); side.ids = ids;
    side.innerHTML = `<div class="tabs"><b>교과서</b>${ids.map(x => `<button type="button" class="chip" data-b="${x}" aria-pressed="${x === id}">${esc(Q.book[x].t)}</button>`).join('')}</div>${id ? this.unit(id) : '<p class="idle">문제를 틀리면 관련 단원이 여기에 펼쳐집니다. 먼저 읽고 싶으면 위에서 고르세요.</p>'}`;
    side.scrollTop = 0; side.querySelectorAll('.tabs .chip').forEach(c => c.onclick = () => { this.side(side, c.dataset.b); side.querySelector(`.tabs [data-b="${c.dataset.b}"]`).focus({ preventScroll: true }); });
  },
  desk(el, list) { const ids = [...new Set(list.flatMap(({ l, q }) => this.help(l, q)?.b || []))], side = el.querySelector('.side'); side.ids = ids.slice(0, 12); this.side(side, null); },
  bind(e) { e.querySelectorAll('.help .chip').forEach(c => c.onclick = () => this.open(e, c.dataset.b)); },
};
/* 넓은 화면의 단축키: 숫자로 보기 고르기 */
Study.on = null;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const seen = x => { const r = x.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80; }, all = [...document.querySelectorAll('.qs .q')].filter(x => seen(x) && x.querySelector('.opts button:not(:disabled)'));
  const q = all.includes(Study.on) ? Study.on : all[0], b = q?.querySelectorAll('.opts button')[e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
