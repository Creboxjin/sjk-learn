{
const main = document.getElementById('main'), $ = (s, r = main) => r.querySelector(s), S = () => Store.s, hot = window.claude?.hot;
let live = {}, chat = [], ctx = null, sample = null, gameTimer = 0;
const qkey = (l, q) => l.id + '/' + q.id, solved = (l, q) => S().q[qkey(l, q)]?.ok, done = l => l.quiz.every(q => solved(l, q)), begun = l => l.quiz.some(q => S().q[qkey(l, q)]) || l.lab?.mis.some(m => S().m[l.id + '/' + m.id]);
const due = () => Q.lessons.flatMap(l => l.quiz.map(q => ({ l, q, e: S().q[qkey(l, q)] }))).filter(x => x.e?.due && x.e.due <= today());
const check = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="${on ? 'var(--ok)' : 'none'}" stroke="${on ? 'var(--ok)' : 'var(--mut)'}" stroke-width="2"/>${on ? '<path d="M7 12.500l3.500 3.500 6.500-7.500" fill="none" stroke="var(--bg)" stroke-width="2.500"/>' : ''}</svg>`;
const order = [...new Set([...Q.plan.flatMap(w => w.l), ...Q.lessons.map(l => l.id)])].map(id => Q.get(id)).filter(Boolean);
const maths = l => Q.lessons.filter(m => m.use?.includes(l.id));
/* $...$ 를 수식으로. raw 가 아니면 나머지 글자는 안전하게 바꾼다 */
const K = (t, d) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: false }); } catch (e) { return `<code>${esc(t)}</code>`; } };
/* 수식 바로 뒤의 조사는 붙여 쓴다 */
const JOSA = /^ ((?:은|는|이|가|을|를|의|에|로|와|과|도|만|뿐|인|에서|에서는|에서만|으로|입니다|이면|이고|이므로|이라|이라는|처럼|라면|라서|이라서|만큼|까지|보다|부터|마다|씩|배|번|번째|개|일|로만|에만|이나|하나)(?=[\s.,?!<]|$))/;
const tx = (s, raw) => s.split(/\$([^$]+)\$/).map((p, i) => i % 2 ? K(p) : (p => raw ? p : esc(p))(i ? p.replace(JOSA, '$1') : p)).join('');
Study.tx = tx; Study.K = K;
const next = () => { const last = S().last && Q.get(S().last.id); return last && !done(last) ? last : order.find(l => !done(l)); };

const fieldOf = l => Q.fields.find(f => f.g.some(x => x.l.includes(l.id)));
const mix = w => Q.fields.map(f => [f, w.l.map(id => Q.get(id)).filter(l => l && fieldOf(l) === f)]).filter(x => x[1].length);

function chrome() {
  const n = due().length, d = document.getElementById('due'); d.hidden = !n; d.textContent = n;
  document.getElementById('sync').textContent = Store.state === 'cloud' ? '진도를 내 계정에 저장하고 있습니다.' : '진도를 이 브라우저에 저장하고 있습니다.';
  document.querySelectorAll('header nav a').forEach(a => a.getAttribute('href') === (location.hash || '#home').split('/')[0] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}

/* ---------- 지도 ---------- */
const intro = () => `<section class="band intro"><div class="wrap"><h2>이 사이트는</h2><p class="big">퀀트 투자를 읽기만 하지 않고 직접 움직여 보며 배우는 한국어 학습 사이트입니다. 수업 ${Q.lessons.length}개를 금융, 수학, 코딩 세 분야로 나누고, 처음 배우는 분을 위해 ${Q.plan.length}주 순서로도 엮었습니다.</p>
  <h3>수업 하나는 ${Math.min(...Q.lessons.map(l => l.min))}~${Math.max(...Q.lessons.map(l => l.min))}분, 이렇게 흘러갑니다</h3><ol class="flow"><li><b>움직여 보기</b>슬라이더로 실험하며 미션을 풉니다.</li><li><b>까닭 알기</b>방금 본 일이 왜 일어나는지 짧게 읽습니다.</li><li><b>코드나 수식 읽기</b>파이썬 한 줄, 증명 한 단계씩 넘깁니다.</li><li><b>문제로 확인하기</b>틀린 문제는 며칠 뒤 복습에 다시 나옵니다.</li></ol>
  <div class="who"><div><h3>이런 분께 맞습니다</h3><p>고등학교 수학을 다 잊었어도 다시 시작하고 싶은 분. 파이썬은 조금 알면 좋고, 금융 지식은 없어도 됩니다.</p></div><div><h3>알아 두세요</h3><p>개인이 공부하며 만든 비영리 학습 사이트입니다. 실험의 자료는 대부분 모의로 만든 것이고, 내용에 틀린 곳이 있을 수 있습니다. 투자를 권하는 곳이 아닙니다. 진도는 지금 쓰는 브라우저에만 저장됩니다.</p></div></div></div></section>`;
const count = ls => `${ls.filter(done).length} / ${ls.length}`;
const inField = f => order.filter(l => fieldOf(l) === f);
const trio = () => `<section class="band"><div class="wrap"><h2>세 분야로 나눠 배웁니다</h2><p class="lead">관심 있는 분야부터 골라도 되고, 아래의 ${Q.plan.length}주 순서로 섞어 배워도 됩니다.</p><div class="trio">${Q.fields.map(f => `<a class="${f.c}" href="#${f.id}"><h3>${esc(f.t)}</h3><p class="fdesc">${esc(f.d)}</p><ul>${f.g.map(x => `<li>${esc(x.t)}</li>`).join('')}</ul><span class="n">수업 ${inField(f).length}개${inField(f).some(done) ? `, ${inField(f).filter(done).length}개 끝냄` : ''}</span></a>`).join('')}</div></div></section>`;
const road = () => `<section class="band tint"><div class="wrap"><h2>처음이라면 ${Q.plan.length}주 순서로</h2><p class="lead">필요한 수학을 배운 주에 바로 금융과 코드에 씁니다. 한 주에 수업 2~6개입니다.</p><ol class="road">${Q.plan.map((w, i) => { const ls = w.l.map(id => Q.get(id)).filter(Boolean), go = ls.find(l => !done(l)) || ls[0]; return `<li><a href="#${go.id}"><b>${i + 1}주</b><span>${esc(w.t)}</span><small>${ls.every(done) ? '끝냄' : mix(w).map(([f, a]) => `<i class="dot ${f.c}"></i>${esc(f.t.split('과')[0])} ${a.length}`).join(' ')}</small></a></li>`; }).join('')}</ol><p class="row"><a class="btn" href="#plan">주마다 할 일 자세히 보기</a></p></div></section>`;
const card = (l, n) => `<li><a href="#${l.id}"><span class="pic">${done(l) ? '<span class="tag">끝냄</span>' : l.id === n?.id && (begun(l) || Q.lessons.some(done)) ? '<span class="tag new">지금 여기</span>' : begun(l) ? '<span class="tag">진행 중</span>' : ''}<svg viewBox="0 0 232 118" aria-hidden="true">${l.glyph}</svg></span><h3>${esc(l.t)}</h3><small>${esc(l.hook)}</small><small>약 ${l.min}분</small></a></li>`;
const field = f => () => { const n = next(), ls = inField(f), first = ls.find(l => !done(l)), G = f.g.map(x => ({ ...x, l: order.filter(l => x.l.includes(l.id)) })), code = f.id === 'coding' ? order.filter(l => l.code && fieldOf(l) !== f) : [];
  main.innerHTML = `<section class="band fhead ${f.c}"><div class="wrap"><h1>${esc(f.t)}</h1><p class="big">${esc(f.note)}</p><p>${esc(f.how)}</p><div class="row">${first ? `<a class="btn" href="#${first.id}">${ls.some(done) ? '이어서' : '첫 수업'}: ${esc(first.t)}</a>` : '<span>이 분야를 모두 끝냈습니다.</span>'}</div></div></section>
    <div class="band"><div class="wrap">${G.map(x => `<section class="part"><h2>${esc(x.t)} <small class="cnt">${count(x.l)}</small></h2><p>${esc(x.n)}</p><ol class="path">${x.l.map(l => card(l, n)).join('')}</ol></section>`).join('')}
    ${code.length ? `<section class="part"><h2>코드가 함께 나오는 금융과 수학 수업</h2><ul class="also">${code.map(l => `<li>${check(done(l))}<a href="#${l.id}">${esc(l.t)}</a></li>`).join('')}</ul></section>` : ''}<p>다른 분야: ${Q.fields.filter(x => x !== f).map(x => `<a href="#${x.id}">${esc(x.t)}</a>`).join(', ')}</p></div></div>`; };
function home() {
  const n = next(), D = Q.lessons.filter(done).length, now = () => `<section class="band sun"><div class="wrap now"><div><b>${D} / ${Q.lessons.length}</b>끝낸 수업</div><div><b>${Store.streak()}일</b>연속 학습</div><div><b>${Object.keys(S().m).length}</b>성공한 미션</div><div><b>${S().best?.n || 0}점</b>암산 최고 기록</div>${due().length ? `<a class="btn" href="#review">오늘 복습 ${due().length}문제</a>` : '<a class="btn" href="#game">60초 암산</a>'}</div></section>`;
  main.innerHTML = `<section class="hero"><div><h1>만지면서 배우는 퀀트 투자</h1><p>첫 실험은 여기서 바로 됩니다. 금리를 올리면 26년짜리 채권의 가격이 실제 계산대로 내려갑니다.</p>
    <label for="hy" style="display:block;margin-top:18px">시장 금리 <b id="hv"></b></label><input type="range" id="hy" min="1" max="9" step="0.1" value="4">
    <div class="row">${n ? `<a class="btn" href="#${n.id}">${D || begun(n) ? '이어서' : '첫 수업'}: ${esc(n.t)}</a>` : '<a class="btn" href="#game">모든 수업 완료, 암산 도전</a>'}</div></div>
    <svg viewBox="0 0 720 500" preserveAspectRatio="xMidYMax slice" role="img" aria-label="금리와 채권 가격의 시소">
      <g fill="#fff" opacity=".16"><path d="M70 130a34 34 0 0 1 62-18 26 26 0 0 1 44 18 20 20 0 0 1 2 40H78a20 20 0 0 1-8-40z"/><path d="M500 80a28 28 0 0 1 52-14 22 22 0 0 1 36 15 17 17 0 0 1 2 33h-84a17 17 0 0 1-6-34z"/></g>
      <path d="M-1600 420H-300Q180 352 400 392T800 380V540H-1600z" fill="#4f79ec" opacity=".55"/><path d="M-1600 462H-400Q220 398 420 424T900 420V560H-1600z" fill="#ffd23f"/><path d="M420 424Q640 446 900 420V560H300z" fill="#f2bb1d"/>
      <ellipse cx="366" cy="438" rx="104" ry="10" fill="#c98f00" opacity=".5"/><path d="M360 262l62 172H298z" fill="#fff"/><path d="M360 262l62 172h-46z" fill="#c9d4f8"/>
      <g class="tilt" id="plank"><rect x="80" y="252" width="560" height="20" rx="10" fill="#e2452a"/><rect x="80" y="264" width="560" height="8" rx="4" fill="#b52f18"/>
        <g class="tilt up" style="transform-origin:150px 252px"><circle cx="150" cy="190" r="62" fill="#ff6a4d"/><path d="M196 149a62 62 0 0 1-92 83 62 62 0 0 0 92-83z" fill="#d23c20"/><circle cx="142" cy="166" r="6" fill="#15182b"/><circle cx="170" cy="166" r="6" fill="#15182b"/><path id="m1" fill="none" stroke="#15182b" stroke-width="4" stroke-linecap="round"/><text x="150" y="224" text-anchor="middle" fill="#fff" font-size="26" font-family="Do Hyeon,sans-serif" id="t1"></text></g>
        <g class="tilt up" style="transform-origin:566px 252px"><rect x="506" y="134" width="120" height="118" rx="14" fill="#fff"/><path d="M596 134h16a14 14 0 0 1 14 14v90a14 14 0 0 1-14 14h-16z" fill="#c9d4f8"/><circle cx="536" cy="162" r="6" fill="#15182b"/><circle cx="564" cy="162" r="6" fill="#15182b"/><path id="m2" fill="none" stroke="#15182b" stroke-width="4" stroke-linecap="round"/><text x="551" y="228" text-anchor="middle" fill="#15182b" font-size="30" font-family="Do Hyeon,sans-serif" id="t2"></text></g></g>
      <circle cx="360" cy="262" r="13" fill="#15182b"/><g fill="#15182b" font-size="24" font-family="Do Hyeon,sans-serif" text-anchor="middle"><text x="150" y="474">금리</text><text x="566" y="474">채권 가격</text></g></svg></section>
    ${D || Object.keys(S().q).length ? now() + Study.baseBand(done) + intro() : intro() + Study.baseBand(done) + now()}
    ${trio()}${road()}`;
  const y = $('#hy'), go = () => { const p = bond(y.value / 100, .04, 26).price * 100, a = clamp((100 - p) * .42, -17, 17); $('#plank').style.cssText = `transform:rotate(${a}deg);transform-origin:360px 262px`; main.querySelectorAll('.up').forEach(g => g.style.transform = `rotate(${-a}deg)`);
    $('#hv').textContent = $('#t1').textContent = num(+y.value, 1) + '%'; $('#t2').textContent = num(p, 1); const m = clamp((p - 100) / 6, -9, 9); $('#m1').setAttribute('d', `M144 188q12 ${-m} 24 0`); $('#m2').setAttribute('d', `M538 184q12 ${m} 24 0`); };
  y.oninput = go; go();
}

/* ---------- 레슨 ---------- */
const TOK = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|return|for|in|if|else|and|import|as)\b|(\b\d[\d.]*\b)/gm;
const paint = s => { let o = '', i = 0; for (const m of s.matchAll(TOK)) { o += esc(s.slice(i, m.index)) + `<i style="font-style:normal" class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'w' : 'd'}">${esc(m[0])}</i>`; i = m.index + m[0].length; } return o + esc(s.slice(i)); };
const plain = h => { const d = new DOMParser().parseFromString(h, 'text/html'); return d.body.textContent; };

function lesson(l) {
  const i = order.indexOf(l), nx = order[i + 1], L = l.lab, pre = maths(l), use = (l.use || []).map(id => Q.get(id)).filter(Boolean), links = a => a.map(x => `<a href="#${x.id}">${esc(x.t)}</a>`).join(', ');
  /* 수학 수업의 본문과 유도는 대학 수준이라 접어 둔다. 고등학교 수업은 모두 펼친다. */
  const deep = !l.base && l.id !== 'm-check' && (/^m-/.test(l.id) || !!l.proof);
  const reads = `<section class="band"><div class="wrap read">${l.read.map(([h, b]) => `<div><h3>${h}</h3><div>${tx(b, true)}</div></div>`).join('')}</div></section>`, proof = l.proof ? `${Study.signs(l.proof.s.map(x => x.f))}<ol class="proof">${l.proof.s.map(s => `<li><div class="eq" tabindex="0">${K(s.f, true)}</div><p>${tx(s.x)}</p></li>`).join('')}</ol>` : '';
  S().last = { id: l.id, t: Date.now() }; Store.save();
  main.innerHTML = `${Scene.head(l, fieldOf(l).c, `<a class="back" href="#${fieldOf(l).id}">${esc(fieldOf(l).t)} 수업 모두 보기</a><h1>${esc(l.t)}</h1><p>${esc(l.hook)}</p>${pre.length ? `<p class="rel">바탕이 되는 수학: ${links(pre)}</p>` : ''}${use.length ? `<p class="rel">쓰이는 수업: ${links(use)}</p>` : ''}`)}
    ${Study.first(l)}${l.base ? reads : ''}
    ${L ? `<section class="band tint"><div class="wrap lab"><div class="top"><h2>${esc(L.t)}</h2><p>${esc(L.ask)}</p></div><div id="stage">${L.html || '<div data-e="fig"></div>'}${L.note ? `<p class="note">${esc(L.note)}</p>` : ''}</div><div><div class="ctl" id="ctl"></div><ul class="mis" id="mis"></ul></div></div></section>` : ''}
    ${l.base || deep ? '' : reads}
    ${l.code ? `<section class="band tint"><div class="wrap"><h2>${esc(l.code.t)}</h2><div class="step"><pre tabindex="0" aria-label="파이썬 코드"><code>${l.code.src.split('\n').map(x => `<span class="ln">${paint(x) || ' '}</span>`).join('')}</code></pre><div><div class="say" id="say" aria-live="polite"></div><div class="row"><button id="pv" class="ghost">이전</button><button id="nt">다음 줄</button><button id="cp" class="ghost">코드 복사</button></div></div></div></div></section>` : ''}
    ${l.proof && l.base ? `<section class="band tint"><div class="wrap"><h2>차근차근: ${esc(l.proof.t)}</h2>${proof}</div></section>` : ''}
    ${deep ? `<section class="band tint"><div class="wrap"><details class="deep"><summary>더 깊이 보기 (대학 수준)${l.proof ? ': ' + esc(l.proof.t) : ''}</summary><p class="note">건너뛰어도 문제를 푸는 데 지장이 없습니다. 궁금할 때 펼치세요.</p><div class="read">${l.read.map(([h, b]) => `<div><h3>${h}</h3><div>${tx(b, true)}</div></div>`).join('')}</div>${l.proof ? `<h2>유도: ${esc(l.proof.t)}</h2>${proof}` : ''}</details></div></section>` : ''}
    ${l.pencil ? `<section class="band"><div class="wrap pencil"><h2>종이에 풀어 보기</h2><p>${tx(l.pencil.q)}</p><details><summary>풀이 보기</summary><p>${tx(l.pencil.a)}</p></details></div></section>` : ''}
    ${l.ext?.length ? `<section class="band"><div class="wrap refs"><h2>참고한 자료</h2><p>논문과 기사의 수치는 공개된 요약과 검색 결과로 확인했습니다. 인용하기 전에는 원문을 보세요.</p><ul>${l.ext.map(e => `<li><a href="${esc(e[1])}" target="_blank" rel="noopener">${esc(e[0])}</a></li>`).join('')}</ul></div></section>` : ''}
    <section class="band"><div class="wrap"><h2>스스로 확인하기</h2><p class="kbd">숫자 키 1, 2, 3으로 보기를 고를 수 있습니다.</p><div class="desk"><div class="qs" id="qs"></div><aside class="side" tabindex="0" aria-label="교과서"></aside></div></div></section>
    <section class="band tint" id="ask" hidden><div class="wrap ask"><h2>막히면 물어보기</h2><p>이 수업의 내용과 코드를 아는 튜터가 답합니다. 오류 메시지를 그대로 붙여도 됩니다.</p><div class="chat" id="chat" aria-live="polite"></div><form class="ans" id="af"><input type="text" id="aq" aria-label="질문" placeholder="예: shift(1)이 왜 필요한가요?" autocomplete="off"><button>질문하기</button></form></div></section>
    <section class="band sun"><div class="wrap finish" id="fin"></div></section>`;
  if (L) lab(l); Scene.bind(l); if (l.code) stepper(l); main.querySelectorAll('[data-static]').forEach(e => bars(e, l.st[e.dataset.static]));
  Study.desk($('.desk'), l.quiz.map(q => ({ l, q }))); jump(l, i, nx);
  l.quiz.forEach(q => { const e = document.createElement('div'); e.className = 'q'; $('#qs').append(e); quiz(e, l, q, false, fin); });
  function fin() { const left = l.quiz.filter(q => !solved(l, q)).length; $('#fin').innerHTML = left ? `<div><h2>문제 ${left}개를 더 맞히면 이 수업이 끝납니다</h2></div><a class="btn" href="#${fieldOf(l).id}">수업 목록으로</a>` : `<div><h2>이 수업을 끝냈습니다</h2><p>틀렸던 문제는 내일 복습에 다시 나옵니다.</p></div>${nx ? `<a class="btn" href="#${nx.id}">다음: ${esc(nx.t)}</a>` : '<a class="btn" href="#game">60초 암산 하러 가기</a>'}`; }
  fin(); ctx = l; chat = live.chat?.id === l.id ? live.chat.m : []; tutor();
  if (live.id !== l.id) live = { id: l.id, v: null, step: 0, ask: '' };
}
function lab(l) {
  const L = l.lab, v = {}, el = k => $(`[data-e="${k}"]`), saved = live.id === l.id ? live.v : null, box = $('#ctl');
  L.c.forEach(c => v[c.id] = saved?.[c.id] ?? c.v);
  box.innerHTML = L.c.map(c => c.btn ? `<div><button id="k-${c.id}" class="ghost">${esc(c.t)}</button></div>` : c.opts ? `<fieldset><legend>${esc(c.t)}</legend><div class="seg" id="k-${c.id}">${c.opts.map(([x, t], i) => `<button type="button" data-i="${i}">${esc(t)}</button>`).join('')}</div></fieldset>` : `<label for="k-${c.id}"><span>${esc(c.t)}<output id="o-${c.id}"></output></span><input type="range" id="k-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}"></label>`).join('');
  const show = user => {
    L.c.forEach(c => { const e = $('#k-' + c.id); if (c.opts) [...e.children].forEach((b, i) => b.setAttribute('aria-pressed', c.opts[i][0] === v[c.id])); else if (!c.btn) { e.value = v[c.id]; $('#o-' + c.id).textContent = c.f(v[c.id]); } });
    const o = L.draw(v, el) || {}; let hit = false;
    if (user) L.mis.forEach(m => { const k = l.id + '/' + m.id; if (!S().m[k] && m.ok(v, o)) { S().m[k] = { t: Date.now() }; hit = true; } });
    if (hit) Store.touch(); Scene.up(l, v, o, hit);
    $('#mis').innerHTML = '<h3>미션</h3>' + L.mis.map(m => { const d = S().m[l.id + '/' + m.id]; return `<li class="${d ? 'done' : ''}">${check(d)}<span>${esc(m.t)}</span></li>`; }).join('');
    if (user) { live.id = l.id; live.v = { ...v }; }
  };
  let raf = 0; const here = $('#stage'), ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (here.isConnected) show(true); }); };
  L.c.forEach(c => { const e = $('#k-' + c.id); if (c.btn) e.onclick = () => { v[c.id]++; if (c.clear) v[c.clear] = 0; ask(); }; else if (c.opts) e.onclick = x => { const b = x.target.closest('button'); if (b) { v[c.id] = c.opts[b.dataset.i][0]; ask(); } }; else e.oninput = () => { v[c.id] = +e.value; ask(); }; });
  show(false);
}
function stepper(l) {
  const s = l.code.s, ln = main.querySelectorAll('.ln'); let k = live.id === l.id ? live.step || 0 : 0;
  const go = d => { k = clamp(k + d, 0, s.length - 1); live.step = k; const a = s[k]; ln.forEach((e, i) => e.classList.toggle('on', i + 1 >= a.l[0] && i + 1 <= a.l[1]));
    $('#say').innerHTML = `<h3>${k + 1} / ${s.length}</h3><p>${esc(a.x)}</p><dl class="vars">${a.v.map(([n, x]) => `<div><dt>${esc(n)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>`; $('#pv').disabled = !k; $('#nt').disabled = k === s.length - 1; };
  $('#pv').onclick = () => go(-1); $('#nt').onclick = () => go(1);
  $('#cp').onclick = async e => { try { await navigator.clipboard.writeText(l.code.src); e.target.textContent = '복사했습니다'; } catch (x) { e.target.textContent = '복사할 수 없습니다'; } };
  $('.step pre').onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } }; go(0);
}
/* 문제 하나. rev 이면 복습 모드 */
function quiz(e, l, q, rev, then) {
  const k = qkey(l, q), type = q.type || 'pick', id = 'q-' + l.id + '-' + q.id; let out = rev ? null : S().q[k]?.ok ? { ok: 1 } : null, wrong = [], miss = 0;
  e.onpointerenter = e.onfocusin = () => { Study.on = e; };
  const norm = s => s.replace(/\s/g, '').replace(/−/g, '-');
  const mark = (ok, a) => {
    const t = today(), old = S().q[k], n = (old?.n || 0) + 1, r = { t: Date.now(), n, ok: ok || old?.ok ? 1 : 0 };
    if (ok) { const b = old?.due ? (rev ? (old.b || 0) + 1 : old.b || 0) : -1, gap = [1, 3, 7, 21][b]; if (gap) { r.b = b; r.due = t + gap; } } else { r.b = 0; r.due = t; r.w = a; } if (ok && old?.w !== undefined) r.w = old.w; /* w: 마지막으로 틀린 답 (오답 노트용) */
    S().q[k] = r; Store.touch(); out = { ok, a }; if (!ok) { miss++; if (type === 'pick') wrong.push(a); } draw(); if (!ok) { const h = Study.help(l, q); if (h) Study.open(e, h.b[0]); e.querySelector('.opts button:not(:disabled)')?.focus({ preventScroll: true }); } chrome(); then?.(ok);
  };
  const draw = () => {
    const ok = out?.ok;
    e.innerHTML = `<p id="${id}-t">${tx(q.q)}</p>` + (type === 'pick' ? `<div class="opts" role="group" aria-labelledby="${id}-t">${q.o.map((o, i) => `<button data-i="${i}" class="${ok && i === q.a ? 'yes' : wrong.includes(i) ? 'nope' : ''}" ${ok || wrong.includes(i) ? 'disabled' : ''}><span>${tx(o)}</span></button>`).join('')}</div>` : `<form class="ans"><input type="text" id="${id}" aria-labelledby="${id}-t" autocomplete="off" autocapitalize="off" spellcheck="false" ${type === 'num' ? 'inputmode="text"' : ''} ${ok ? 'disabled' : ''}>${q.unit ? `<span>${esc(q.unit)}</span>` : ''}<button ${ok ? 'disabled' : ''}>확인</button></form>`) +
      `<p class="fb" aria-live="polite">${ok ? `<b class="g">맞았습니다.</b> ${tx(q.why)}` : out ? `<b class="r">아직 아닙니다.</b> ${type === 'num' && isNaN(out.a) ? '숫자로 적어 주세요.' : Study.tx(Study.why(l, q, out.a) || '아래 힌트를 보고 다시 해 보세요.', true)}` : ''}</p>` + (out && !(type === 'num' && !ok && isNaN(out.a)) ? Study.after(l, q, out, miss) : '');
    Study.bind(e);
    if (type === 'pick') e.querySelectorAll('.opts button').forEach(b => b.onclick = () => mark(+b.dataset.i === q.a, +b.dataset.i));
    else { const inp = e.querySelector('input'); if (ok) inp.value = type === 'num' ? String(q.a).replace('-', '−') : q.a[0]; else if (out) { inp.value = out.raw || ''; }
      e.querySelector('form').onsubmit = x => { x.preventDefault(); const raw = inp.value.trim(); if (!raw) return; if (type === 'num') { const a = parseFloat(norm(raw).replace(/,/g, '')); if (isNaN(a)) { out = { ok: 0, a, raw }; draw(); return; } mark(Math.abs(a - q.a) <= (q.tol || 0) + 1e-9, a); } else mark(q.a.some(c => norm(c) === norm(raw)), raw); if (!out.ok) { e.querySelector('input').value = raw; e.querySelector('input').focus(); } }; }
  }; draw();
}
/* 튜터: 쓸 수 있을 때만 나타난다 */
function tutor() {
  const box = $('#ask'); if (!box || !sample) return; box.hidden = false; const l = ctx;
  const draw = () => { const c = $('#chat'); c.textContent = ''; chat.forEach(m => { const d = document.createElement('div'); if (m.role === 'user') d.className = 'me'; d.textContent = m.content; c.append(d); }); };
  draw(); $('#aq').value = live.ask || ''; $('#aq').oninput = e => live.ask = e.target.value;
  $('#af').onsubmit = async e => { e.preventDefault(); const t = $('#aq').value.trim(), b = $('#af button'); if (!t || b.disabled) return; $('#aq').value = live.ask = ''; b.disabled = true;
    chat.push({ role: 'user', content: t }, { role: 'assistant', content: '생각하는 중입니다.' }); draw(); const mine = chat, a = chat.at(-1);
    const sys = `당신은 퀀트 투자를 배우는 한국어 초보자의 친절한 튜터입니다. 학생은 고등학교 수학도 많이 잊은 상태입니다. 고등학생에게 말하듯 비유로 시작하고, 전문용어나 기호를 쓰면 바로 뜻을 풀어 주세요. 쉬운 말로 6문장 안에서 답하고, 숫자 예시를 하나 드세요. 퀴즈 답을 물으면 답 대신 힌트를 주세요. 모르면 모른다고 하세요. 마크다운과 LaTeX 기호 없이 일반 글과 유니코드 수식으로 쓰세요. 투자 권유는 하지 마세요.\n\n[수업] ${l.t}\n${l.read.map(([h, x]) => h + ': ' + plain(x)).join('\n')}\n${l.proof ? '[유도: ' + l.proof.t + ']\n' + l.proof.s.map(s => s.f + ' : ' + s.x).join('\n') : ''}\n${l.code ? '[코드]\n' + l.code.src : ''}\n\n[질문] `;
    try { const h = mine.slice(-9, -1).map(({ role, content }) => ({ role, content })); while (h[0].role !== 'user') h.shift(); h[0] = { role: 'user', content: sys + h[0].content };
      const r = await sample(h, { cache: false, onText: ({ text }) => { a.content = text; if (chat === mine && $('#chat')) $('#chat').lastChild.textContent = text; } }); a.content = r.text;
    } catch (x) { if (x?.code === 'not_granted') { sample = null; if ($('#ask')) $('#ask').hidden = true; return; } mine.splice(-2, 2); if ($('#aq')) { $('#aq').value = live.ask = t; } mine.push({ role: 'assistant', content: x?.code === 'rate_limited' ? '지금은 질문이 많아 잠시 쉬어야 합니다. 조금 뒤에 다시 물어봐 주세요.' : '답을 받지 못했습니다. 질문을 다시 보내 주세요.' }); }
    if (chat === mine && $('#chat')) { draw(); $('#af button').disabled = false; } if (mine.at(-1)?.content.startsWith('답을 받지') || mine.at(-1)?.content.startsWith('지금은 질문')) mine.pop(); live.chat = { id: l.id, m: mine }; };
}

/* ---------- 60초 암산 ---------- */
const GAMES = [
  g => { const D = [2, 4, 5, 8, 10, 15, 16, 20][Math.floor(g() * 8)], b = [5, 10, 20, 25, 50][Math.floor(g() * 5)] * (g() < .5 ? 1 : -1), a = -D * b / 100; return { q: `듀레이션 ${D}, 금리 ${sgn(b, 0)}bp. 수익률은 약?`, a: sgn(a, 2) + '%', w: [sgn(-a, 2) + '%', sgn(a * 10, 1) + '%', sgn(a / 2, 2) + '%'], h: '−듀레이션 × 금리 변화' }; },
  g => { const a = 2 + Math.floor(g() * 4), d = 1 + Math.floor(g() * 2), m = [15, 20, 25, 26][Math.floor(g() * 4)], y = a + (m - 10) / 20 * d; return { q: `10년 ${a}%, 30년 ${a + d}%일 때 ${m}년 금리는?`, a: num(y, 2) + '%', w: [num(y + .15 * d, 2) + '%', num(y - .15 * d, 2) + '%', num(a + d + .3, 2) + '%'], h: 'w = (만기 − 10) ÷ 20' }; },
  g => { const m = [5, 7, 10, 20, 26, 30][Math.floor(g() * 6)]; return { q: `${m}년 만기, 연 2회 이자. 현금흐름은 몇 번?`, a: m * 2 + '번', w: [m + '번', m * 2 + 1 + '번', m * 4 + '번'], h: '만기 × 2' }; },
  g => { const s = [16, 20, 32, 40][Math.floor(g() * 4)], a = s / 16; return { q: `연 변동성 ${s}%면 하루 변동성은 약? (√252 ≈ 16)`, a: num(a, 1) + '%', w: [num(s / 252, 2) + '%', num(a * 2, 1) + '%', num(a + .75, 2) + '%'], h: '연 변동성 ÷ 16' }; },
  g => { const s = [10, 20, 30, 40][Math.floor(g() * 4)], m = 10, a = m - s * s / 200; return { q: `μ ${m}%, σ ${s}%. 중앙값의 성장률은?`, a: num(a, 1) + '%', w: [num(m - s / 10 - 1.5, 1) + '%', num(m + s * s / 200, 1) + '%', num(m - s * s / 100, 1) + '%'], h: 'μ − σ²/2' }; },
  g => { const n = [4, 9, 16, 25, 100][Math.floor(g() * 5)], a = Math.sqrt(n); return { q: `상관 0인 전략 ${n}개를 합치면 샤프는 몇 배?`, a: a + '배', w: [n + '배', num(n / 2, 1).replace('.0', '') + '배', a + 1 + '배'], h: '√N' }; },
  g => { const r = [10, 20, 25, 50][Math.floor(g() * 4)], a = 100 / (100 - r) - 1; return { q: `${r}% 잃었습니다. 본전을 찾으려면 몇 % 올라야 할까요?`, a: num(a * 100, 1) + '%', w: [num(r, 1) + '%', num(r * 1.5 + 1, 1) + '%', num(a * 200, 1) + '%'], h: '1 ÷ (1 − 손실) − 1' }; }];
function game() {
  main.innerHTML = `<section class="band sun" style="min-height:70vh"><div class="game" id="g"><h1>60초 암산</h1><p>감이 생기면 이상한 백테스트가 눈에 들어옵니다. 맞히면 1점, 틀리면 3초가 줄어듭니다.</p><div class="row" style="justify-content:center"><button class="btn" id="gs">시작하기</button></div><p class="note" style="color:inherit;margin-top:18px">최고 기록 ${S().best?.n || 0}점</p></div></section>`;
  $('#gs').onclick = () => { let end = Date.now() + 6e4, n = 0, lock = false, miss = [], prev = -1;
    const over = () => { clearInterval(gameTimer); const rec = n > (S().best?.n || 0); if (rec) S().best = { n, t: Date.now() }; Store.touch();
      $('#g').innerHTML = `<h1>${n}점</h1><p>${rec ? '새 기록입니다.' : `최고 기록은 ${S().best?.n || 0}점입니다.`}</p>${miss.length ? `<h3 style="margin-top:20px">다시 볼 문제</h3>${miss.slice(-5).map(m => `<p>${esc(m.q)}<br><b>${esc(m.a)}</b> (${esc(m.h)})</p>`).join('')}` : ''}<div class="row" style="justify-content:center"><button class="btn" id="again">다시 하기</button></div>`; $('#again').onclick = () => { game(); $('#gs').click(); }; };
    const ask = () => { let i; do i = Math.floor(Math.random() * GAMES.length); while (i === prev); prev = i; const c = GAMES[i](Math.random), o = [...new Set([c.a, ...c.w])].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      $('#gq').textContent = c.q; const b = $('#go'); b.innerHTML = o.map(x => `<button>${esc(x)}</button>`).join(''); lock = false; $('#gh').textContent = ' ';
      b.onclick = e => { const t = e.target.closest('button'); if (!t || lock) return; lock = true; const ok = t.textContent === c.a; if (ok) n++; else { end -= 3000; miss.push(c); t.className = 'nope'; $('#gh').textContent = c.h; } [...b.children].find(x => x.textContent === c.a).className = 'yes'; $('#gn').textContent = n + '점'; setTimeout(() => $('#go') && Date.now() < end && ask(), ok ? 350 : 1500); }; };
    $('#g').innerHTML = '<div class="finish"><h2 id="gn">0점</h2><b id="gt" style="font-size:20px"></b></div><div class="time"><i></i></div><p class="big" id="gq"></p><div class="opts" id="go"></div><p id="gh" style="margin-top:16px;font-weight:600"> </p>';
    clearInterval(gameTimer); const tick = () => { if (!$('#gt')) return clearInterval(gameTimer); const r = Math.max(0, end - Date.now()); $('#gt').textContent = Math.ceil(r / 1000) + '초'; $('.time i').style.width = r / 600 + '%'; if (!r) over(); }; gameTimer = setInterval(tick, 200); tick(); ask(); };
}

/* ---------- 복습, 사전 ---------- */
/* 오답 노트: 한 번이라도 틀린 문제 */
const missed = () => Q.lessons.flatMap(l => l.quiz.map(q => ({ l, q, e: S().q[qkey(l, q)] }))).filter(x => x.e && (!x.e.ok || x.e.n > 1)).sort((a, b) => b.e.t - a.e.t);
const show = (q, a) => tx(q.type === 'num' ? String(a).replace('-', '−') + (q.unit ? ' ' + q.unit : '') : q.type === 'code' ? String(a) : q.o[a] ?? '');
function noteBody(l, q) {
  const w = S().q[qkey(l, q)]?.w, h = Study.help(l, q);
  return `${w !== undefined ? `<p><b class="r">내가 적은 답</b> ${show(q, w)}</p>${Study.why(l, q, w) ? `<p>${tx(Study.why(l, q, w), true)}</p>` : ''}` : ''}<p><b class="g">정답</b> ${show(q, q.type === 'code' ? q.a[0] : q.a)}</p><p>${tx(q.why)}</p>${h ? `<div class="help">${Study.steps(h, true)}${Study.chips(h)}<div class="inl"></div></div>` : ''}<p><a href="#${l.id}">${esc(l.t)} 수업으로</a></p>`;
}
function notes(d) {
  const m = missed(), rest = m.filter(x => !d.some(y => y.q === x.q && y.l === x.l)), c = {}; m.forEach(x => { const b = Study.help(x.l, x.q)?.b[0]; if (b) c[b] = (c[b] || 0) + 1; });
  const weak = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6); if (!m.length) return '';
  return `<section class="band tint"><div class="wrap"><h2>오답 노트</h2><p class="lead2">지금까지 틀린 적이 있는 문제 ${m.length}개입니다. 자주 틀린 단원부터 교과서를 읽어 보세요.</p><ul class="weak">${weak.map(([b, n]) => `<li><a href="#book/${b}">${esc(Q.book[b].t)}</a> <small>${n}문제</small></li>`).join('')}</ul>${rest.map(x => `<details class="note1" data-k="${qkey(x.l, x.q)}"><summary><span>${tx(x.q.q)} <small>${esc(x.l.t)}</small></span></summary><div class="in q"></div></details>`).join('') || '<p>모두 오늘 복습할 문제입니다. 위에서 풀어 보세요.</p>'}</div></section>`;
}
/* 교과서 */
function book(id) {
  const u = Q.book[id], all = Object.values(Q.book);
  main.innerHTML = `<section class="band field slim"><div class="wrap"><h1>교과서</h1><p style="margin-top:12px">문제를 틀리면 옆에 펼쳐지는 단원 ${all.length}개를 모았습니다. 쉬운 말과 작은 숫자로 시작해 공식, 예제, 흔한 실수, 연습으로 이어집니다.</p></div></section><section class="band"><div class="wrap shelf${u ? ' has' : ''}"><nav aria-label="교과서 차례"><input type="text" id="bq" aria-label="단원 찾기" placeholder="찾기: 고유값, 이토, 듀레이션"><div id="bl"></div></nav><div id="bu">${u ? Study.unit(id, true) : `<p>왼쪽 차례에서 단원을 고르세요.</p>`}</div></div></section>`;
  const go = () => { const t = $('#bq').value.trim().toLowerCase(), hit = x => !t || (Q.book[x].t + Q.book[x].d + Q.book[x].m).toLowerCase().includes(t); $('#bl').innerHTML = Q.shelf.map(g => [g, g.l.filter(hit)]).filter(x => x[1].length).map(([g, l]) => `<h3>${esc(g.t)}</h3><ul>${l.map(x => `<li><a href="#book/${x}"${x === id ? ' aria-current="page"' : ''}>${esc(Q.book[x].t)}</a></li>`).join('')}</ul>`).join('') || '<p>맞는 단원이 없습니다. 다른 낱말로 찾아보세요.</p>'; };
  $('#bq').value = live.bq || ''; $('#bq').oninput = () => { live.bq = $('#bq').value; go(); }; go();
  const n = $('nav'), c = $('#bl [aria-current]'); if (c) n.scrollTop = c.offsetTop - 120;
}
/* 넓은 화면에서 수업 안을 오가는 막대 */
function jump(l, i, nx) {
  const pv = order[i - 1], at = [['쉬운 설명', '.easy'], ...(l.base ? [['설명', '.read'], ['실험', '.lab']] : [['실험', '.lab'], ['설명', '.read:not(.deep .read)']]), ['코드', '.step'], ...(l.base ? [['차근차근', '.proof']] : [['더 깊이', '.deep']]), ['종이 풀이', '.pencil'], ['문제', '#qs']].map(([t, s]) => [t, $(s)?.closest('section')]).filter(x => x[1]), n = document.createElement('nav');
  n.className = 'jump'; n.setAttribute('aria-label', '수업 안에서 이동'); n.innerHTML = `<div class="wrap">${at.map(([t], k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}<span></span>${pv ? `<a href="#${pv.id}">이전 수업</a>` : ''}${nx ? `<a href="#${nx.id}">다음 수업</a>` : ''}</div>`;
  main.firstElementChild.after(n); const bs = [...n.querySelectorAll('button')]; bs.forEach((b, k) => b.onclick = () => { const d = at[k][1].querySelector('.deep'); if (d) d.open = true; at[k][1].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
  const sy = () => { if (!n.isConnected) { removeEventListener('scroll', sy); return; } let k = -1; at.forEach(([, s], j) => { if (s.getBoundingClientRect().top < innerHeight * .35) k = j; }); bs.forEach((b, j) => j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  addEventListener('scroll', sy, { passive: true }); sy();
}
function review() {
  const d = due(), later = Q.lessons.flatMap(l => l.quiz.map(q => S().q[qkey(l, q)]?.due)).filter(x => x > today());
  main.innerHTML = `<section class="band field"><div class="wrap"><h1>${d.length ? `오늘 복습할 문제 ${d.length}개` : '오늘 복습은 없습니다'}</h1><p style="margin-top:12px">틀린 문제는 하루, 3일, 7일, 21일 간격으로 다시 나옵니다. 네 번 맞히면 졸업합니다.</p></div></section><section class="band"><div class="wrap">${d.length ? '<div class="desk"><div class="qs" id="qs" style="margin:0"></div><aside class="side" tabindex="0" aria-label="교과서"></aside></div>' : `<p>${later.length ? `다음 복습은 ${Math.min(...later) - today()}일 뒤에 ${later.filter(x => x === Math.min(...later)).length}문제입니다.` : '수업에서 틀린 문제가 생기면 여기에 모입니다.'}</p><a class="btn" href="#home">홈으로</a>`}</div></section>${notes(d)}`;
  if (d.length) Study.desk($('.desk'), d);
  main.querySelectorAll('.note1').forEach(x => x.ontoggle = () => { if (x.open && !x.done) { x.done = 1; const [a, b] = x.dataset.k.split('/'), l = Q.get(a), q = l.quiz.find(y => y.id === b); x.querySelector('.in').innerHTML = noteBody(l, q); Study.bind(x); } });
  d.forEach(({ l, q }) => { const w = document.createElement('div'); w.innerHTML = `<a href="#${l.id}">${esc(l.t)}</a>`; const e = document.createElement('div'); e.className = 'q'; w.append(e); $('#qs').append(w); quiz(e, l, q, true); });
}
function dict() {
  main.innerHTML = `<section class="band field"><div class="wrap"><h1>코드 사전</h1><p style="margin-top:12px">금융 데이터를 다룰 때 자주 쓰는 파이썬 표현입니다.</p></div></section><section class="band"><div class="wrap"><input type="text" id="dq" aria-label="코드 찾기" placeholder="찾기: shift, 빈칸, 난수" style="width:min(100%,420px)"><dl class="dict" id="dl"></dl></div></section>`;
  const go = () => { const t = $('#dq').value.trim().toLowerCase(), r = Q.dict.filter(d => (d[0] + d[1]).toLowerCase().includes(t)); live.dq = $('#dq').value; $('#dl').innerHTML = r.map(([c, x, id]) => `<div><dt><code>${esc(c)}</code></dt><dd>${esc(x)}${Q.get(id) ? ` <a href="#${id}">${esc(Q.get(id).t)}</a>` : ''}</dd></div>`).join('') || '<p>맞는 표현이 없습니다. 다른 낱말로 찾아보세요.</p>'; };
  $('#dq').value = live.dq || ''; $('#dq').oninput = go; go();
}

/* ---------- 커리큘럼 ---------- */
function plan() {
  main.innerHTML = `<section class="band field"><div class="wrap"><h1>${Q.plan.length}주 순서</h1><p style="margin-top:12px">수학을 배우고, 같은 주에 바로 금융과 코드에 씁니다. 한 주에 4~5시간을 잡고 짰습니다. 직접 코드를 써 보는 시간이 대부분이니, 바쁘면 한 주를 두 주로 늘려도 됩니다.</p></div></section>
    <section class="band"><div class="wrap"><ol class="weeks">${Q.plan.map((w, i) => { const ls = w.l.map(id => Q.get(id)).filter(Boolean), d = ls.filter(done).length;
      return `<li><div class="wk"><b>${i + 1}주</b><h2>${esc(w.t)}</h2><div class="track" role="img" aria-label="${ls.length}개 중 ${d}개 완료"><i class="b-a" style="left:0;width:${d / ls.length * 100}%"></i></div><small>${d} / ${ls.length} 완료</small></div><div class="cols">${mix(w).map(([f, a]) => `<div><h3><i class="dot ${f.c}"></i>${esc(f.t)}</h3><ul>${a.map(l => `<li>${check(done(l))}<a href="#${l.id}">${esc(l.t)}</a></li>`).join('')}</ul></div>`).join('')}<div><h3>직접 해 보기</h3><p>${esc(w.nb)}</p></div><div class="goal"><h3>이번 주 통과 기준</h3><p>${esc(w.ok)}</p></div></div></li>`; }).join('')}</ol></div></section>`;
}

const views = { home, plan, book: () => book(), game, review, dict, ...Object.fromEntries(Q.fields.map(f => [f.id, field(f)])) };
function route(keep) { clearInterval(gameTimer); ctx = null; const h = location.hash.slice(1) || 'home', l = Q.get(h); l ? lesson(l) : h.startsWith('book/') ? book(h.slice(5)) : (views[h] || home)(); chrome(); document.title = (l ? l.t + ' - ' : '') + 'SJK-Learn'; if (keep !== true) scrollTo(0, 0); }
const rb = document.getElementById('resetbox'), rbase = () => { rb.innerHTML = '<button class="ghost" id="rs">기록 지우기</button>'; rb.firstChild.onclick = () => { rb.innerHTML = '모든 진도를 지울까요? <button id="ry">지우기</button> <button class="ghost" id="rn">취소</button>'; rb.querySelector('#rn').onclick = rbase; rb.querySelector('#ry').onclick = () => { Store.s = { v: 1, reset: Date.now(), q: {}, m: {}, days: {}, best: null, last: null }; Store.save(); rbase(); location.hash = 'home'; route(); }; }; };
const start = d => { live = d && typeof d === 'object' ? d : {}; Store.load(); rbase(); addEventListener('hashchange', route); route(true); hot?.snapshot?.(() => live);
  Store.on = fresh => { chrome(); const h = location.hash.slice(1) || 'home'; if (fresh && (h === 'home' || h === 'plan')) views[h](); }; Store.connect(); window.claude?.use?.('sample').then(s => { sample = s; tutor(); }).catch(() => {}); };
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
