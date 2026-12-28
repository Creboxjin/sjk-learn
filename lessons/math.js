{
const R = String.raw, pct = (d = 0) => x => num(x, d) + '%', f2 = x => num(x, 2), G = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / 2.5066;
Q.part({ id: 'math', t: '퀀트 수학', note: '고등학교 수학 다시를 마쳤다면 따라올 수 있습니다. 쉬운 이야기로 시작하고, 대학 수준의 유도는 접어 두었습니다. 수업마다 직접 유도하고, 금융 어디에 쓰이는지 이어 줍니다.' });

Q.lesson({ id: 'm-check', part: 'math', added: '2026-12-27', t: '중간 점검', min: 10, hook: '고등학교 수학이 다시 손에 익었는지 6문제로 확인합니다.', use: [],
  glyph: '<path d="M50 62l28 28 60-62" fill="none" stroke="var(--a)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle class="b-b" cx="172" cy="74" r="16"/>',
  read: [['틀려도 괜찮습니다', '점수를 매기려는 것이 아닙니다. 틀린 문제의 풀이만 읽고 넘어가도 됩니다. 막히면 옆에 펼쳐지는 교과서에서 기초 단원을 먼저 읽으세요.'], ['무엇을 물어보나요', '연쇄법칙, 로그, 이차형식, 분산의 규칙, 고유값, 편미분을 하나씩 묻습니다. 모두 고등학교 수학 다시 수업에서 해 본 계산입니다.']],
  quiz: [{ id: 'chain', q: R`$f(y) = (1+y/2)^{-n}$ 을 $y$ 로 미분하면?`, o: [R`$-n(1+y/2)^{-n-1}$`, R`$-\frac{n}{2}(1+y/2)^{-n-1}$`, R`$\frac{n}{2}(1+y/2)^{-n+1}$`], a: 1, why: R`연쇄법칙으로 안쪽 미분 $\tfrac12$ 이 하나 더 곱해집니다. 듀레이션 공식에 그대로 나옵니다.` },
    { id: 'log', type: 'num', q: R`$x$ 가 작을 때 $\ln(1+x) \approx x - x^2/2$ 입니다. $x = 0.1$ 이면 이 근사값은?`, a: .095, tol: .0001, unit: '', why: R`$0.1 - 0.005 = 0.095$ 입니다. 단순 수익률과 로그 수익률의 차이입니다.` },
    { id: 'quad', type: 'num', q: R`$w = (1, 2)^\top$, $\Sigma = \begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ 일 때 $w^\top \Sigma w$ 는?`, a: 18, tol: .001, unit: '', why: R`$\Sigma w = (4, 7)^\top$ 이므로 $4 + 14 = 18$ 입니다. 포트폴리오 분산이 이 모양입니다.` },
    { id: 'var', q: R`$X, Y$ 가 독립일 때 $\mathrm{Var}(2X - Y)$ 는?`, o: [R`$2\mathrm{Var}(X) - \mathrm{Var}(Y)$`, R`$4\mathrm{Var}(X) - \mathrm{Var}(Y)$`, R`$4\mathrm{Var}(X) + \mathrm{Var}(Y)$`], a: 2, why: '계수는 제곱되어 나오고, 빼더라도 분산은 더해집니다.' },
    { id: 'eig', type: 'num', q: R`$\begin{pmatrix} 3 & 0 \\ 0 & 5 \end{pmatrix}$ 의 가장 큰 고유값은?`, a: 5, tol: 0, unit: '', why: '대각행렬의 고유값은 대각 원소입니다.' },
    { id: 'part', q: R`$V(S,t) = t S^2$ 일 때 $\partial^2 V / \partial S^2$ 는?`, o: [R`$2t$`, R`$2tS$`, R`$S^2$`], a: 0, why: R`$t$ 를 상수로 보고 $S$ 로 두 번 미분합니다. 옵션의 감마가 이런 계산입니다.` }] });

const F = { exp: ['eˣ', x => Math.exp(x), n => 1 / fact(n)], log: ['ln(1+x)', x => Math.log(1 + x), n => n ? (n % 2 ? 1 : -1) / n : 0], bond: ['채권 가격 (x = 금리 변화)', null, null] }, fact = n => n < 2 ? 1 : n * fact(n - 1);
const bderiv = n => { let s = 0; const b = bond(.04, .04, 26); b.cf.forEach((c, i) => { let k = 1; for (let j = 0; j < n; j++) k *= -(i + 1 + j) / 2; s += c * k * 1.02 ** -(i + 1 + n); }); return s / fact(n); };
Q.lesson({ id: 'm-taylor', part: 'math', added: '2026-12-27', t: '테일러 전개로 위험 재기', min: 14, hook: '듀레이션, 볼록성, 델타, 감마는 모두 같은 전개의 계수입니다.', use: ['duration', 'convexity', 'bughunt', 'hedge'],
  glyph: '<path d="M38 88C90 86 130 70 190 22" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/><path d="M62 98L190 48" stroke="var(--b)" stroke-width="5"/><circle cx="118" cy="76" r="9" fill="#ffd23f"/>',
  lab: { t: '항을 하나씩 더해 보세요', ask: '0에서의 미분값만으로 멀리 있는 값을 얼마나 맞힐 수 있을까요?',
    c: [{ id: 'f', t: '함수', opts: [['exp', 'eˣ'], ['log', 'ln(1+x)'], ['bond', '채권 가격']], v: 'exp' }, { id: 'n', t: '전개 차수', min: 0, max: 8, step: 1, v: 1, f: x => x + '차' }, { id: 'x', t: '볼 위치 x', min: -.9, max: 2, step: .05, v: 1, f: f2 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '채권 가격에서는 x = 1이 금리 +5%p입니다. 26년, 쿠폰 4% 채권을 금리 4%에서 전개했습니다.',
    draw(v, el) { const b = v.f === 'bond', g = b ? x => bond(.04 + x * .05, .04, 26).price : F[v.f][1], c = range(v.n + 1).map(b ? n => bderiv(n) * .05 ** n : F[v.f][2]), p = x => c.reduce((s, a, n) => s + a * x ** n, 0), lo = b ? -.7 : -.9, X = range(73).map(i => lo + (2 - lo) * i / 72), q = Math.max(v.x, lo), e = p(q) - g(q), Y = v.f === 'exp' ? [-1, 8] : v.f === 'log' ? [-3, 3] : [-.6, 2.2];
      plot(el('fig'), { x: [lo, 2], y: Y, s: [{ n: '원래 함수', c: 'a', w: 3, d: X.map(x => [x, g(x)]) }, { n: v.n + '차 근사', c: 'b', dash: 1, w: 2.5, d: X.map(x => [x, p(x)]) }], vl: [q], hl: [0], xf: x => num(x, 1), xtf: f2, yf: x => num(x, 1), ytf: x => num(x, 3), xl: 'x', h: 300, alt: '함수와 테일러 근사' });
      stats(el('st'), [['참값', num(g(q), 4)], ['근사값', num(p(q), 4)], ['오차', sgn(e, 4), 1]]); return { e }; },
    mis: [{ id: 'exp', t: 'x = 1에서 eˣ의 오차를 0.001보다 작게 만들어 보세요', ok: (v, o) => v.f === 'exp' && v.x === 1 && Math.abs(o.e) < .001 }, { id: 'div', t: 'ln(1+x)에서 차수를 올릴수록 오히려 나빠지는 곳을 찾아보세요 (오차 5 초과)', ok: (v, o) => v.f === 'log' && Math.abs(o.e) > 5 }, { id: 'bond', t: '채권 가격을 2차까지만 전개해 보세요. 어떤 수업의 계산과 같나요?', ok: v => v.f === 'bond' && v.n === 2 }] },
  read: [['위험이란 미분입니다', R`값 $V(x)$ 의 작은 변화는 $V'(x)\,dx + \tfrac12 V''(x)\,dx^2$ 입니다. 채권에서는 듀레이션과 볼록성, 옵션에서는 델타와 감마라고 부릅니다.`], ['전개에는 유효 범위가 있습니다', R`$\ln(1+x)$ 의 급수는 $-1 < x \le 1$ 에서만 수렴합니다. 항을 더한다고 늘 좋아지지는 않습니다. 금리가 3%p씩 뛰면 2차 근사가 빗나가는 것도 같은 이야기입니다.`]],
  proof: { t: '듀레이션 버그의 크기를 손으로 구하기', s: [
    { f: R`P(y) = \sum_{i=1}^{n} \frac{c_i}{(1+y/2)^{i}}`, x: R`채권 가격입니다. $c_i$ 는 $i$ 회차에 받는 돈입니다.` },
    { f: R`D = -\frac{P'}{P}, \qquad C = \frac{P''}{P}`, x: '가격으로 나눠 비율로 만든 1차, 2차 미분입니다.' },
    { f: R`\frac{\Delta P}{P} \approx -D\,\Delta y + \tfrac12 C\,(\Delta y)^2`, x: R`어제 금리 $y_0$ 에서 전개한 올바른 식입니다. $D$ 와 $C$ 는 $y_0$ 에서 잰 값이어야 합니다.` },
    { f: R`D'(y) = -\frac{P''}{P} + \Big(\frac{P'}{P}\Big)^2 = D^2 - C`, x: '이제 듀레이션 자체를 미분합니다. 몫의 미분법을 쓰면 됩니다.' },
    { f: R`-D(y_1)\Delta y \approx -D\,\Delta y + (C - D^2)(\Delta y)^2`, x: R`기울기를 오늘 금리 $y_1 = y_0 + \Delta y$ 에서 잰다면 이렇게 됩니다. 그래서 두 번째 항만큼 어긋납니다. 제곱이라 항상 같은 쪽입니다.` },
    { f: R`\text{연간 오차} \approx 252\,(C - D^2)\,\sigma_{\Delta y}^2`, x: R`평균을 내고 252일을 곱합니다. $D=16.07$, $C=348.5$, 하루 변동 6bp를 넣으면 약 0.82%p입니다. '숨은 버그 찾기' 수업의 모의실험에서도 0.7%p 남짓이 나왔습니다.` }] },
  pencil: { q: R`콜옵션의 델타가 0.5, 감마가 0.04입니다. 주가가 3 오르면 옵션값은 얼마나 변할까요? 2차까지 전개해 보세요.`, a: R`$0.5 \times 3 + \tfrac12 \times 0.04 \times 3^2 = 1.5 + 0.18 = 1.68$ 입니다.` },
  quiz: [{ id: 'e', type: 'num', q: R`$e^{0.2}$ 을 2차까지 전개한 값은?`, a: 1.22, tol: .0001, unit: '', why: R`$1 + 0.2 + 0.02 = 1.22$ 입니다. 참값은 1.2214입니다.` }, { id: 'bias', type: 'num', q: R`$C - D^2 = 100$, 하루 금리 변동이 5bp ($0.0005$)라면 버그의 연간 오차는 약 몇 %p인가요?`, a: .63, tol: .011, unit: '%p', why: R`$252 \times 100 \times 0.0005^2 = 0.0063$ 입니다.` }] });

Q.lesson({ id: 'm-stats', part: 'math', added: '2026-12-27', t: '평균은 왜 그렇게 못 믿나', min: 12, hook: '샤프 0.5짜리 전략이 진짜인지 확인하는 데 16년이 걸립니다.', use: ['facts', 'momentum', 'traps', 'diversify'],
  glyph: '<path d="M36 92C80 92 92 26 116 26S152 92 196 92Z" fill="var(--a)"/><path d="M150 78v20" stroke="var(--b)" stroke-width="7" stroke-linecap="round"/><path d="M116 34v58" stroke="#ffd23f" stroke-width="6"/>',
  lab: { t: '몇 년을 지켜봐야 할까요?', ask: '진짜 실력이 정해진 전략을 T년 동안 관찰했을 때, 측정한 샤프가 어디에 떨어질지 보여 줍니다.',
    c: [{ id: 's', t: '진짜 샤프', min: 0, max: 2, step: .1, v: .5, f: x => num(x, 1) }, { id: 'T', t: '관찰 기간', min: 1, max: 40, step: 1, v: 3, f: x => x + '년' }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const se = 1 / Math.sqrt(v.T), X = range(161).map(i => -2 + i * .0375), t = v.s / se;
      plot(el('fig'), { x: [-2, 4], y: [0, Math.max(1, G(0, 0, se) * 1.1)], s: [{ c: 'a', w: 3, fill: 0, d: X.map(x => [x, G(x, v.s, se)]) }], vl: [0, v.s], xf: x => num(x, 0), xtf: f2, yf: x => num(x, 1), ytf: f2, xl: '측정된 샤프', yl: '확률밀도 (정규 근사)', h: 280, alt: '측정된 샤프의 분포' });
      stats(el('st'), [['t값 = S√T', num(t, 2), 1], ['측정값이 마이너스일 확률', num(ncdf(-t) * 100, 1) + '%'], ['95% 범위', num(v.s - 1.96 * se, 2) + ' ~ ' + num(v.s + 1.96 * se, 2)]]); return { t }; },
    mis: [{ id: 'half', t: '샤프 0.5인 전략의 t값을 딱 2로 만드는 기간을 찾아보세요', ok: (v, o) => v.s === .5 && Math.abs(o.t - 2) < .001 }, { id: 'three', t: '3년 만에 t값 2를 넘으려면 샤프가 얼마여야 할까요?', ok: (v, o) => v.T === 3 && o.t > 2 }, { id: 'zero', t: '실력이 0인 전략이 샤프 1쯤 나오기 쉬운 기간을 찾아보세요 (범위 위쪽이 1 초과)', ok: v => v.s === 0 && 1.96 / Math.sqrt(v.T) > 1 }] },
  read: [['평균과 변동성의 불공평', R`연 변동성 $\sigma$ 인 자산을 $T$ 년 관찰하면 평균의 표준오차는 $\sigma/\sqrt{T}$ 입니다. 일별 데이터를 분 단위로 잘게 쪼개도 줄지 않습니다. 변동성은 잘게 쪼갤수록 정확해집니다.`], ['그래서 생기는 일', '기대수익을 넣는 최대샤프 모형은 흔들리고, 변동성과 상관만 쓰는 리스크 패리티는 안정적입니다. 축소추정과 블랙-리터만이 나온 이유도 평균을 못 믿기 때문입니다.'], ['독립이 아니면 더 나쁩니다', '위 계산은 수익률이 독립이고 꼬리가 얇다고 봅니다. 변동성 군집과 두꺼운 꼬리가 있으면 실제 불확실성은 더 큽니다.']],
  proof: { t: '표준오차에서 t값까지', s: [
    { f: R`\mathrm{Var}(\bar r) = \frac{1}{n^2}\sum_{i=1}^{n}\mathrm{Var}(r_i) = \frac{\sigma_d^2}{n}`, x: R`하루 수익률이 독립이면 분산은 그냥 더해집니다. $\sigma_d$ 는 하루 변동성입니다.` },
    { f: R`\mu = 252\,\mu_d, \quad \sigma = \sqrt{252}\,\sigma_d, \quad n = 252\,T`, x: '하루 단위를 1년 단위로 바꿉니다.' },
    { f: R`\mathrm{SE}(\hat\mu) = 252 \cdot \frac{\sigma_d}{\sqrt{252\,T}} = \frac{\sigma}{\sqrt{T}}`, x: '252가 모두 사라졌습니다. 관측 횟수가 아니라 햇수만 남습니다.' },
    { f: R`t = \frac{\hat\mu}{\mathrm{SE}(\hat\mu)} = \frac{\hat\mu}{\sigma}\sqrt{T} = S\sqrt{T}`, x: R`샤프 $S$ 와 기간만으로 통계적 확신이 정해집니다. $t = 2$ 를 원하면 $T = 4/S^2$ 년이 필요합니다.` }] },
  pencil: { q: R`전략 100개를 시험했는데 모두 실력이 0입니다. 4년씩 관찰했다면 그중 최고 샤프는 대략 얼마일까요? 독립 표준정규 100개의 최댓값 기댓값은 약 2.5입니다.`, a: R`표준오차가 $1/\sqrt{4} = 0.5$ 이므로 약 $2.5 \times 0.5 = 1.25$ 입니다. 실력 없이도 샤프 1.25가 나옵니다.` },
  quiz: [{ id: 'yrs', type: 'num', q: '샤프 1인 전략이 t값 2를 넘으려면 최소 몇 년이 필요한가요?', a: 4, tol: 0, unit: '년', why: R`$T = (2/1)^2 = 4$ 년입니다.` }, { id: 'se', type: 'num', q: '연 변동성 20%인 주식을 25년 관찰했습니다. 연평균 수익률의 표준오차는 몇 %p인가요?', a: 4, tol: .01, unit: '%p', why: R`$20/\sqrt{25} = 4$ 입니다. 25년을 봐도 평균은 ±8%p 안팎으로 흐릿합니다.` }, { id: 'freq', q: '같은 10년을 일별 대신 분별 데이터로 보면?', o: ['평균 추정이 정확해진다', '변동성 추정이 정확해진다', '둘 다 정확해진다'], a: 1, why: '평균은 시작과 끝 가격만으로 정해지니 중간을 촘촘히 봐도 새 정보가 없습니다. 실제 분별 데이터에는 호가 잡음이라는 다른 문제도 있습니다.' }] });

Q.lesson({ id: 'm-eigen', part: 'math', added: '2026-12-27', t: '공분산행렬과 고유벡터', min: 13, hook: '점들이 가장 길게 퍼진 방향, 그것이 첫 번째 주성분입니다.', use: ['pca', 'riskparity', 'diversify'],
  glyph: '<g transform="rotate(-28 116 60)"><ellipse cx="116" cy="60" rx="78" ry="26" fill="var(--a)"/><path d="M44 60h144" stroke="#ffd23f" stroke-width="6"/><path d="M116 38v44" stroke="var(--b)" stroke-width="6"/></g>',
  lab: { t: '점 구름을 늘리고 돌려 보세요', ask: '두 자산의 모의 수익률 400개입니다. 굵은 두 선은 고유벡터이고, 길이는 고유값의 제곱근의 2배입니다.',
    c: [{ id: 'a', t: '자산 1 변동성', min: .5, max: 3, step: .1, v: 2, f: pct(1) }, { id: 'b', t: '자산 2 변동성', min: .5, max: 3, step: .1, v: 1.2, f: pct(1) }, { id: 'r', t: '상관 ρ', min: -.95, max: .95, step: .05, v: .5, f: f2 }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const A = v.a ** 2, B = v.b ** 2, c = v.a * v.b * v.r, m = (A + B) / 2, d = Math.hypot((A - B) / 2, c), l1 = m + d, l2 = m - d, th = .5 * Math.atan2(2 * c, A - B), g = rng(4), K = 24, X = x => 260 + x * K, Y = y => 180 - y * K;
      const P = range(400).map(() => { const p = g.z(), q = g.z(); return `<circle cx="${X(v.a * p).toFixed(1)}" cy="${Y(v.b * (v.r * p + Math.sqrt(1 - v.r ** 2) * q)).toFixed(1)}" r="2.6"/>`; }).join(''), ax = (l, t, k) => `<path d="M${X(-2 * Math.sqrt(l) * Math.cos(t))} ${Y(-2 * Math.sqrt(l) * Math.sin(t))}L${X(2 * Math.sqrt(l) * Math.cos(t))} ${Y(2 * Math.sqrt(l) * Math.sin(t))}" class="l-${k}" style="stroke-width:6"/>`;
      el('fig').innerHTML = `<div class="legend"><span><i class="k-b"></i>첫 번째 고유벡터</span><span><i class="k-ink"></i>두 번째 고유벡터</span></div><svg viewBox="0 0 520 360" style="width:100%;display:block" role="img" aria-label="두 자산 수익률 산점도와 고유벡터"><path d="M0 180h520M260 0v360" class="ref"/><g class="b-a" opacity=".45">${P}</g>${ax(l1, th, 'b')}${ax(l2, th + Math.PI / 2, 'ink')}<g fill="currentColor" font-size="15"><text x="512" y="172" text-anchor="end">자산 1</text><text x="268" y="16">자산 2</text></g></svg>`;
      stats(el('st'), [['고유값 λ₁', num(l1, 2)], ['고유값 λ₂', num(l2, 2)], ['첫 방향의 설명 비율', num(l1 / (l1 + l2) * 100, 1) + '%', 1]]); return { e: l1 / (l1 + l2), th }; },
    mis: [{ id: 'round', t: '어느 방향도 특별하지 않은 둥근 구름을 만들어 보세요', ok: (v, o) => o.e < .5001 }, { id: 'line', t: '한 방향이 95% 넘게 설명하도록 만들어 보세요', ok: (v, o) => o.e > .95 }, { id: 'diag', t: '첫 고유벡터를 정확히 45도로 눕혀 보세요', ok: (v, o) => Math.abs(o.th - Math.PI / 4) < .001 && o.e > .501 }] },
  read: [['포트폴리오 분산은 이차형식', R`비중 벡터 $w$ 의 분산은 $w^\top \Sigma w$ 입니다. 분산은 음수가 될 수 없으므로 $\Sigma$ 의 고유값도 모두 0 이상이어야 합니다. 이런 행렬을 양의 준정부호라고 합니다.`], ['대칭행렬의 선물', R`스펙트럼 정리에 따라 $\Sigma = V \Lambda V^\top$ 로 쪼개지고, 고유벡터끼리는 직교합니다. 그래서 주성분들은 서로 상관이 없습니다.`], ['추정한 고유값은 과장됩니다', '표본이 자산 수에 비해 적으면 큰 고유값은 더 크게, 작은 고유값은 더 작게 나옵니다. 가장 안전해 보이는 조합이 사실은 추정 오차일 수 있습니다.']],
  proof: { t: '가장 많이 흔들리는 방향 찾기', s: [
    { f: R`\mathrm{Var}(w^\top x) = \mathbb{E}\big[w^\top (x-\mu)(x-\mu)^\top w\big] = w^\top \Sigma w`, x: R`벡터 $w$ 방향으로 본 분산입니다. $w$ 는 상수라 기댓값 밖으로 나옵니다.` },
    { f: R`\max_w\; w^\top \Sigma w \quad \text{s.t.}\quad w^\top w = 1`, x: '길이를 1로 묶지 않으면 분산을 한없이 키울 수 있어 답이 없습니다.' },
    { f: R`\nabla_w\big[w^\top \Sigma w - \lambda (w^\top w - 1)\big] = 2\Sigma w - 2\lambda w = 0`, x: R`라그랑주 승수를 씁니다. $\Sigma$ 가 대칭이라 미분이 $2\Sigma w$ 입니다.` },
    { f: R`\Sigma w = \lambda w`, x: '고유벡터의 정의가 저절로 나왔습니다.' },
    { f: R`w^\top \Sigma w = \lambda\, w^\top w = \lambda`, x: '그 방향의 분산이 곧 고유값입니다. 그러니 가장 큰 고유값의 고유벡터가 답입니다.' }] },
  pencil: { q: R`변동성이 1로 같고 상관이 $\rho$ 인 두 자산의 고유값과 고유벡터를 구해 보세요.`, a: R`고유값은 $1+\rho$ 와 $1-\rho$, 고유벡터는 $(1,1)/\sqrt2$ 와 $(1,-1)/\sqrt2$ 입니다. 첫째는 시장 전체, 둘째는 롱숏입니다. $\rho$ 가 1에 가까우면 롱숏의 위험은 거의 사라집니다.` },
  quiz: [{ id: 'l1', type: 'num', q: R`$\Sigma = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ 의 가장 큰 고유값은?`, a: 3, tol: .001, unit: '', why: R`$(2-\lambda)^2 - 1 = 0$ 이므로 $\lambda = 3, 1$ 입니다.` }, { id: 'ev', type: 'num', q: '같은 행렬에서 첫 주성분의 설명 비율은 몇 %인가요?', a: 75, tol: .1, unit: '%', why: R`$3 / (3+1) = 75\%$ 입니다.` }, { id: 'neg', q: '손으로 고친 공분산행렬에서 음의 고유값이 나왔습니다. 무슨 뜻인가요?', o: ['수익률이 음수다', '분산이 음수인 조합이 있다는 모순이라 행렬이 잘못됐다', '상관이 0이다'], a: 1, why: '최적화에 넣으면 그 불가능한 조합으로 비중이 쏠립니다.' }] });

Q.lesson({ id: 'm-bayes', part: 'math', added: '2026-12-27', t: '베이즈로 생각 고치기', min: 13, hook: '칼만필터의 이득 K는 두 정보의 신뢰도를 저울질한 값입니다.', use: ['kalman'],
  glyph: '<path d="M30 92C64 92 66 48 86 48S108 92 142 92Z" fill="var(--a)"/><path d="M104 92C134 92 138 40 156 40S178 92 206 92Z" fill="var(--b)" opacity=".85"/><path d="M96 92C116 92 118 18 126 18S136 92 156 92Z" fill="#ffd23f"/>',
  lab: { t: '두 정보를 섞어 보세요', ask: '내 생각은 0 근처입니다. 새 관측이 들어오면 둘을 얼마나 섞어야 할까요?',
    c: [{ id: 'p', t: '내 생각의 불확실성', min: .2, max: 4, step: .1, v: 1, f: x => num(x, 1) }, { id: 'n', t: '관측의 잡음', min: .2, max: 4, step: .1, v: 2, f: x => num(x, 1) }, { id: 'y', t: '관측값', min: -5, max: 5, step: .5, v: 3, f: x => num(x, 1) }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const K = v.p ** 2 / (v.p ** 2 + v.n ** 2), m = K * v.y, s = Math.sqrt((1 - K) * v.p ** 2), X = range(241).map(i => -8 + i / 15), top = Math.max(G(0, 0, v.p), G(0, 0, v.n), G(0, 0, s));
      plot(el('fig'), { x: [-8, 8], y: [0, top * 1.12], s: [{ n: '내 생각', c: 'a', fill: 0, d: X.map(x => [x, G(x, 0, v.p)]) }, { n: '관측', c: 'b', fill: 0, d: X.map(x => [x, G(x, v.y, v.n)]) }, { n: '고친 생각', c: 'ink', w: 3, d: X.map(x => [x, G(x, m, s)]) }], xf: x => num(x, 0), xtf: f2, yf: f2, xl: 'θ', yl: '확률밀도', h: 290, alt: '사전, 관측, 사후 분포' });
      stats(el('st'), [['이득 K', num(K, 2), 1], ['고친 생각', num(m, 2)], ['남은 불확실성', num(s, 2)]]); return { K, m, s }; },
    mis: [{ id: 'mid', t: '고친 생각이 정확히 가운데 오게 해 보세요 (K = 0.5)', ok: (v, o) => Math.abs(o.K - .5) < 1e-9 }, { id: 'data', t: '관측을 95% 넘게 믿는 상황을 만들어 보세요', ok: (v, o) => o.K > .95 }, { id: 'stub', t: '관측이 5인데도 생각이 0.2 넘게 바뀌지 않는 고집쟁이를 만들어 보세요', ok: (v, o) => v.y === 5 && o.m < .2 }] },
  read: [['정밀도를 더합니다', R`분산의 역수를 정밀도라고 합니다. 정규분포끼리 합치면 정밀도가 더해집니다. 그래서 관측은 아무리 시끄러워도 불확실성을 늘리지 않습니다.`], ['칼만필터와의 관계', R`칼만필터는 이 계산을 매일 반복하는 것입니다. 오늘의 고친 생각이 내일의 내 생각이 되고, 밤사이 $W$ 만큼 불확실해집니다.`], ['블랙-리터만도 같은 식입니다', '시장 균형을 내 생각으로, 투자자의 전망을 관측으로 두고 정밀도로 가중평균합니다. 전망에 확신이 없으면 균형 비중 그대로 남습니다.']],
  proof: { t: '칼만 이득 유도하기', s: [
    { f: R`\theta \sim N(m, P), \qquad y \mid \theta \sim N(\theta, V)`, x: R`내 생각과 관측을 정규분포로 적습니다.` },
    { f: R`p(\theta \mid y) \propto \exp\Big[-\frac{(\theta-m)^2}{2P} - \frac{(y-\theta)^2}{2V}\Big]`, x: '베이즈 정리입니다. 곱셈이 지수에서는 덧셈이 됩니다.' },
    { f: R`\frac{1}{P^{+}} = \frac1P + \frac1V, \qquad \frac{m^{+}}{P^{+}} = \frac{m}{P} + \frac{y}{V}`, x: R`$\theta$ 의 이차식을 완전제곱으로 묶고 계수를 비교합니다. 정밀도가 더해지는 것이 보입니다.` },
    { f: R`K = \frac{P}{P+V}`, x: '이름을 하나 붙입니다. 내 불확실성이 전체에서 차지하는 몫입니다.' },
    { f: R`m^{+} = m + K\,(y - m), \qquad P^{+} = (1-K)\,P`, x: R`정리하면 칼만필터의 갱신식입니다. $y - m$ 이 예측 오차 $e$ 입니다.` }] },
  pencil: { q: R`관측식이 $y = x\theta + v$ 로 바뀌면 $K$ 는 어떻게 될까요? 움직이는 헤지비율 문제입니다.`, a: R`$Q = x^2 P + V$ 이고 $K = xP/Q$ 입니다. 칼만필터 수업 코드의 gain = cov @ x / spread_var 와 같습니다. $x$ 가 크면 $\beta$ 를 더 뚜렷하게 볼 수 있어 빨리 배웁니다.` },
  quiz: [{ id: 'k', type: 'num', q: R`$P = 9$, $V = 1$ 이면 이득 $K$ 는?`, a: .9, tol: .001, unit: '', why: R`$9/(9+1) = 0.9$ 입니다. 관측을 90% 믿습니다.` }, { id: 'p2', type: 'num', q: '그때 고친 뒤의 분산은?', a: .9, tol: .001, unit: '', why: R`$(1-0.9) \times 9 = 0.9$ 입니다. 두 분산 9와 1 어느 쪽보다도 작습니다.` }, { id: 'noise', q: '아주 시끄러운 관측 하나를 더 받으면 불확실성은?', o: ['커진다', '조금이라도 줄어든다', '두 배가 된다'], a: 1, why: '정밀도에 작은 양수가 더해집니다. 단, 잡음의 크기를 제대로 알고 있을 때의 이야기입니다.' }] });

Q.lesson({ id: 'm-lagrange', part: 'math', added: '2026-12-27', t: '라그랑주 승수로 비중 정하기', min: 13, hook: '제약이 있는 최적화 문제 하나로 최소분산 포트폴리오가 풀립니다.', use: ['riskparity', 'diversify'],
  glyph: '<path d="M40 26C60 104 150 110 192 34" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/><circle class="b-b" cx="112" cy="87" r="12"/>',
  lab: { t: '가장 낮은 곳을 찾아보세요', ask: '자산 1의 비중을 옮겨 포트폴리오 변동성을 최소로 만드세요. 답은 맞힌 뒤에 보입니다.',
    c: [{ id: 'w', t: '자산 1 비중', min: 0, max: 100, step: 1, v: 60, f: pct() }, { id: 'a', t: '자산 1 변동성', min: 5, max: 40, step: 1, v: 20, f: pct() }, { id: 'b', t: '자산 2 변동성', min: 5, max: 40, step: 1, v: 12, f: pct() }, { id: 'r', t: '상관 ρ', min: -.9, max: 1, step: .1, v: .2, f: x => num(x, 1) }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const s = w => Math.sqrt(Math.max(0, w * w * v.a ** 2 + (1 - w) ** 2 * v.b ** 2 + 2 * w * (1 - w) * v.r * v.a * v.b)), den = v.a ** 2 + v.b ** 2 - 2 * v.r * v.a * v.b, W = den > 1e-9 ? clamp((v.b ** 2 - v.r * v.a * v.b) / den, 0, 1) : null, w = v.w / 100, hit = W !== null && Math.abs(w - W) < .0051;
      plot(el('fig'), { x: [0, 100], y: [0, Math.max(v.a, v.b) * 1.12], s: [{ c: 'a', w: 3, d: range(101).map(i => [i, s(i / 100)]) }], marks: [{ x: v.w, y: s(w), c: 'b', t: (hit ? '최소! ' : '') + num(s(w), 1) + '%' }], hl: [Math.min(v.a, v.b)], xf: pct(), yf: pct(), ytf: pct(2), xl: '자산 1 비중', yl: '포트폴리오 변동성 (점선은 덜 위험한 자산)', h: 290, alt: '비중에 따른 변동성' });
      stats(el('st'), [['변동성', num(s(w), 2) + '%', 1], ['정답 비중', hit ? num(W * 100, 1) + '%' : '찾으면 공개']]); return { hit, s: s(w), W }; },
    mis: [{ id: 'min', t: '최소분산 비중을 찾아보세요', ok: (v, o) => o.hit }, { id: 'low', t: '두 자산 어느 쪽보다도 5%p 넘게 낮은 변동성을 만들어 보세요', ok: (v, o) => o.s < Math.min(v.a, v.b) - 5 }, { id: 'edge', t: '덜 위험한 자산에 100% 넣는 것이 최선인 상황을 만들고, 그 점을 찾아보세요', ok: (v, o) => o.hit && (o.W === 0 || o.W === 1) }] },
  read: [['승수는 가격입니다', R`라그랑주 승수 $\lambda$ 는 제약을 조금 풀었을 때 목적함수가 얼마나 좋아지는지를 알려 줍니다. 경제학에서는 잠재가격이라고 부릅니다.`], ['공매도 금지는 KKT로', R`$w_i \ge 0$ 같은 부등식이 붙으면 KKT 조건을 씁니다. 비중이 0보다 크면 그 제약은 잠들어 있고, 0에 붙으면 제약의 가격이 양수가 됩니다. SciPy의 SLSQP가 이것을 수치로 풉니다.`], ['버그의 다른 얼굴', '상관이 0이면 최소분산 비중은 분산의 역수에 비례합니다. 역변동성을 구하려다 제곱근을 빠뜨리면 바로 이 값이 나옵니다. 쓸모없는 숫자는 아니지만, 이름과 다른 모형을 돌린 것입니다.']],
  proof: { t: '최소분산 포트폴리오', s: [
    { f: R`\min_w\; \tfrac12 w^\top \Sigma w \quad \text{s.t.}\quad \mathbf 1^\top w = 1`, x: '비중의 합이 1이라는 제약 아래 분산을 줄입니다. 앞의 1/2은 미분을 깔끔하게 하려고 붙입니다.' },
    { f: R`\mathcal L = \tfrac12 w^\top \Sigma w - \lambda(\mathbf 1^\top w - 1)`, x: '제약을 목적함수 안으로 넣습니다.' },
    { f: R`\Sigma w = \lambda \mathbf 1 \;\Rightarrow\; w = \lambda\, \Sigma^{-1}\mathbf 1`, x: R`$w$ 로 미분해 0으로 둡니다. 모든 자산의 한계 위험이 같아진다는 뜻입니다.` },
    { f: R`w^* = \frac{\Sigma^{-1}\mathbf 1}{\mathbf 1^\top \Sigma^{-1}\mathbf 1}`, x: R`합이 1이 되도록 $\lambda$ 를 정합니다.` },
    { f: R`w_1^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`, x: R`자산이 둘일 때의 답입니다. $\rho = 0$ 이면 $\sigma_2^2 / (\sigma_1^2 + \sigma_2^2)$ 로 분산의 역수에 비례합니다.` }] },
  pencil: { q: R`효용 $\mu^\top w - \tfrac{\gamma}{2} w^\top \Sigma w$ 를 제약 없이 최대로 만드는 $w$ 를 구해 보세요.`, a: R`$w^* = \tfrac1\gamma \Sigma^{-1}\mu$ 입니다. 자산이 하나면 $\mu/(\gamma\sigma^2)$, 곧 머튼 비중($\mu$ 는 초과수익)입니다. $\gamma = 1$ 이면 켈리 비중과 같습니다.` },
  quiz: [{ id: 'mv', type: 'num', q: '변동성 20%와 10%, 상관 0인 두 자산의 최소분산 포트폴리오에서 20%짜리의 비중은 몇 %인가요?', a: 20, tol: .1, unit: '%', why: R`$100/(400+100) = 20\%$ 입니다.` }, { id: 'iv', type: 'num', q: '같은 두 자산을 역변동성으로 나누면 20%짜리의 비중은 약 몇 %인가요?', a: 33.3, tol: .4, unit: '%', why: R`$\tfrac{1/20}{1/20+1/10} = 1/3$ 입니다. 최소분산과 다른 답입니다.` }, { id: 'foc', q: '최소분산 해에서 모든 자산에 대해 같아지는 것은?', o: ['비중', '한계 위험', '기대수익'], a: 1, why: R`$\Sigma w = \lambda \mathbf 1$ 이 그 뜻입니다. 다르면 위험이 큰 쪽을 줄여 분산을 더 낮출 수 있습니다.` }] });

Q.lesson({ id: 'm-brown', part: 'math', added: '2026-12-27', t: '브라운 운동의 이상한 성질', min: 13, hook: '아무리 확대해도 매끄러워지지 않는 곡선, 그런데 제곱의 합은 딱 정해집니다.', use: ['gbm', 'hedge'],
  glyph: '<path d="M32 70l10-14 8 10 8-24 10 18 9-8 9 26 10-30 9 12 9-22 10 34 8-12 10 20 9-34 9 16 10-26 9 18 10-12" fill="none" stroke="var(--a)" stroke-width="4.500" stroke-linejoin="round"/>',
  lab: { t: '시간을 잘게 쪼개 보세요', ask: '1년을 N칸으로 나눈 같은 브라운 운동입니다. 아래 그림은 변화량의 제곱을 차곡차곡 더한 값입니다.',
    c: [{ id: 'k', t: '쪼갠 칸 수 N', min: 2, max: 13, step: 1, v: 4, f: x => (2 ** x).toLocaleString() + '칸' }, { id: 'r', t: '다른 경로', btn: 1, v: 1 }], html: '<div data-e="f1"></div><div data-e="f2"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(v.r + 60), M = 8192, w = [0]; for (let i = 0; i < M; i++) w.push(w[i] + g.z() / Math.sqrt(M)); const N = 2 ** v.k, st = M / N, P = [], Qv = [[0, 0]]; let q = 0, tv = 0; for (let i = 0; i <= N; i++) { P.push([i / N, w[i * st]]); if (i) { const d = w[i * st] - w[(i - 1) * st]; q += d * d; tv += Math.abs(d); Qv.push([i / N, q]); } }
      const lt = p => p.filter((_, i) => p.length < 1100 || i % Math.ceil(p.length / 1024) === 0 || i === p.length - 1);
      plot(el('f1'), { x: [0, 1], s: [{ c: 'a', w: 1.6, d: lt(P) }], hl: [0], xf: x => num(x, 1), xtf: f2, yf: x => num(x, 1), ytf: f2, yl: '브라운 운동 W(t)', h: 210, alt: '브라운 운동 경로' });
      plot(el('f2'), { x: [0, 1], y: [0, 2], s: [{ n: '제곱의 합', c: 'b', w: 2.5, d: lt(Qv) }, { n: '시간 t', c: 'mut', dash: 1, d: [[0, 0], [1, 1]] }], xf: x => num(x, 1), xtf: f2, yf: x => num(x, 1), ytf: f2, xl: '시간', h: 200, alt: '이차변동' });
      stats(el('st'), [['제곱의 합 Σ(ΔW)²', num(q, 3), 1], ['움직인 거리 Σ|ΔW|', num(tv, 1)]]); return { q, tv }; },
    mis: [{ id: 'conv', t: '제곱의 합을 1에서 0.05 안쪽으로 모아 보세요', ok: (v, o) => v.k >= 9 && Math.abs(o.q - 1) < .05 }, { id: 'long', t: '움직인 거리를 50 넘게 늘려 보세요', ok: (v, o) => o.tv > 50 }, { id: 'bad', t: '칸이 적어서 제곱의 합이 1과 0.3 넘게 다른 경우를 찾아보세요', ok: (v, o) => Math.abs(o.q - 1) > .3 }] },
  read: [['정의는 세 줄입니다', R`$W_0 = 0$ 에서 출발하고, 겹치지 않는 구간의 변화는 서로 독립이며, $W_t - W_s \sim N(0, t-s)$ 입니다. 경로는 연속이지만 어디서도 미분할 수 없습니다.`], ['왜 √t인가', R`독립인 변화의 분산은 시간에 비례해 쌓입니다. 표준편차는 그 제곱근이므로 $\sqrt t$ 입니다. 변동성에 $\sqrt{252}$ 를 곱하는 이유입니다.`], ['평범한 함수와 다른 점', R`매끄러운 함수는 잘게 쪼개면 제곱의 합이 0으로 사라집니다. 브라운 운동은 $t$ 가 남습니다. 이 차이 하나가 이토 미적분을 만듭니다.`]],
  proof: { t: '(dW)² = dt 의 뜻', s: [
    { f: R`\Delta W_i \sim N(0, \Delta t), \qquad \Delta t = T/N`, x: '구간을 N칸으로 나눕니다.' },
    { f: R`\mathbb{E}\big[(\Delta W_i)^2\big] = \Delta t \;\Rightarrow\; \mathbb{E}\Big[\sum_i (\Delta W_i)^2\Big] = T`, x: '제곱의 평균은 분산과 같습니다. 합의 평균은 칸 수와 관계없이 T입니다.' },
    { f: R`\mathrm{Var}\big[(\Delta W_i)^2\big] = 3\Delta t^2 - \Delta t^2 = 2\Delta t^2`, x: R`정규분포의 4차 모멘트가 $3\sigma^4$ 이라는 사실을 씁니다.` },
    { f: R`\mathrm{Var}\Big[\sum_i (\Delta W_i)^2\Big] = N \cdot 2\Delta t^2 = \frac{2T^2}{N} \to 0`, x: '칸을 늘리면 흔들림이 사라집니다. 제곱의 합은 확률적인 값이 아니라 T라는 확정된 숫자로 모입니다.' },
    { f: R`(dW)^2 = dt, \quad dW\,dt = 0, \quad (dt)^2 = 0`, x: '이것을 줄여 쓴 것이 이토의 곱셈표입니다.' }] },
  pencil: { q: R`$\mathbb E|\Delta W| = \sqrt{2\Delta t/\pi}$ 를 써서 움직인 거리 $\sum|\Delta W|$ 가 $N$ 이 커질 때 어떻게 되는지 구해 보세요.`, a: R`$N\sqrt{2T/(\pi N)} = \sqrt{2TN/\pi}$ 이므로 $\sqrt N$ 으로 끝없이 커집니다. 연속으로 델타헤지하면 거래량이 무한해져 비용을 감당할 수 없다는 뜻이기도 합니다.` },
  quiz: [{ id: 'qv', type: 'num', q: '2년 동안의 브라운 운동에서 제곱의 합은 얼마로 모이나요?', a: 2, tol: 0, unit: '', why: '이차변동은 지난 시간 T와 같습니다.' }, { id: 'sd', type: 'num', q: R`$W_9$ 의 표준편차는?`, a: 3, tol: .001, unit: '', why: R`분산이 9이므로 3입니다.` }, { id: 'smooth', q: R`미분 가능한 함수 $f(t)=t^2$ 의 이차변동은?`, o: ['0', 't', '무한대'], a: 0, why: R`변화량이 $\Delta t$ 에 비례하니 제곱하면 $\Delta t^2$ 이고, N개를 더해도 0으로 갑니다.` }] });

Q.lesson({ id: 'm-ito', part: 'math', added: '2026-12-27', t: '이토 보조정리', min: 15, hook: '연쇄법칙에 항이 하나 더 붙습니다. 그 항이 −σ²/2의 정체입니다.', use: ['gbm', 'hedge'],
  glyph: '<path d="M38 90C90 88 140 62 194 18" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/><path d="M38 92C90 94 140 84 194 56" fill="none" stroke="var(--b)" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/><path d="M194 24v26" stroke="var(--ink)" stroke-width="5"/>',
  lab: { t: '보통의 연쇄법칙은 틀립니다', ask: 'W²을 세 가지 방법으로 따라갑니다. 보통의 미적분은 d(W²) = 2W dW라고 말합니다.',
    c: [{ id: 'k', t: '쪼갠 칸 수', min: 3, max: 11, step: 1, v: 8, f: x => (2 ** x).toLocaleString() + '칸' }, { id: 'r', t: '다른 경로', btn: 1, v: 1 }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(v.r + 21), M = 2048, w = [0]; for (let i = 0; i < M; i++) w.push(w[i] + g.z() / Math.sqrt(M)); const N = 2 ** v.k, s = M / N, A = [], B = [], C = []; let I = 0; for (let i = 0; i <= N; i++) { const x = w[i * s], t = i / N; if (i) I += 2 * w[(i - 1) * s] * (x - w[(i - 1) * s]); A.push([t, x * x]); B.push([t, I]); C.push([t, I + t]); }
      plot(el('fig'), { x: [0, 1], s: [{ n: '실제 W²', c: 'a', w: 3, d: A }, { n: '보통의 연쇄법칙', c: 'b', d: B }, { n: '이토 (+t)', c: 'ink', dash: 1, d: C }], hl: [0], xf: x => num(x, 1), xtf: f2, yf: x => num(x, 1), ytf: x => num(x, 3), xl: '시간', h: 310, alt: 'W 제곱의 세 가지 계산' });
      const a = A.at(-1)[1], b = a - B.at(-1)[1], c = a - C.at(-1)[1]; stats(el('st'), [['보통 연쇄법칙의 오차', num(b, 3), 1], ['이토의 오차', num(c, 3)]]); return { b, c }; },
    mis: [{ id: 'ok', t: '이토의 오차를 0.03 안으로 줄여 보세요', ok: (v, o) => Math.abs(o.c) < .03 }, { id: 'gap', t: '칸을 가장 잘게 쪼개도 보통 방법의 오차가 1 근처에 남는지 보세요', ok: (v, o) => v.k === 11 && Math.abs(o.b - 1) < .15 }] },
  read: [['2차 항이 살아남습니다', R`보통 미적분에서는 $dx^2$ 을 버립니다. 하지만 $(dW)^2 = dt$ 는 1차와 같은 크기라 버릴 수 없습니다. 테일러 전개를 2차까지 하면 그것이 이토 보조정리입니다.`], ['직관은 볼록성입니다', R`휘어진 함수는 흔들리기만 해도 평균이 움직입니다. $f'' > 0$ 이면 흔들림이 이득이고, 로그처럼 $f'' < 0$ 이면 손해입니다. 채권 볼록성과 같은 이야기입니다.`]],
  proof: { t: '이토 보조정리와 주가의 로그', s: [
    { f: R`dS = \mu S\,dt + \sigma S\,dW`, x: '주가가 기하 브라운 운동을 따른다고 합시다.' },
    { f: R`df = f_t\,dt + f_S\,dS + \tfrac12 f_{SS}\,(dS)^2`, x: '아무 매끄러운 함수 f(S, t)를 2차까지 전개합니다.' },
    { f: R`(dS)^2 = \sigma^2 S^2 (dW)^2 = \sigma^2 S^2\,dt`, x: R`곱셈표에서 $dt^2$ 과 $dt\,dW$ 는 0이고 $(dW)^2$ 만 남습니다.` },
    { f: R`df = \Big(f_t + \mu S f_S + \tfrac12\sigma^2 S^2 f_{SS}\Big)dt + \sigma S f_S\,dW`, x: '모아 쓰면 이토 보조정리입니다.' },
    { f: R`f = \ln S:\quad f_S = \tfrac1S,\;\; f_{SS} = -\tfrac1{S^2}`, x: '이제 로그를 넣어 봅시다.' },
    { f: R`d\ln S = \Big(\mu - \tfrac12\sigma^2\Big)dt + \sigma\,dW`, x: R`계수가 상수가 되어 바로 적분됩니다. $S_T = S_0\exp[(\mu - \tfrac12\sigma^2)T + \sigma W_T]$ 입니다.` }] },
  pencil: { q: R`$f = W^2$ 에 이토를 적용하고, 양변을 적분해 $\int_0^T W\,dW$ 를 구해 보세요.`, a: R`$d(W^2) = 2W\,dW + dt$ 이므로 $\int_0^T W\,dW = \tfrac12 W_T^2 - \tfrac12 T$ 입니다. 보통 적분이라면 뒤의 $-\tfrac12 T$ 가 없었을 것입니다.` },
  quiz: [{ id: 'w3', q: R`$d(W^3)$ 은?`, o: [R`$3W^2\,dW$`, R`$3W^2\,dW + 3W\,dt$`, R`$3W^2\,dW + 6W\,dt$`], a: 1, why: R`$\tfrac12 f'' = \tfrac12 \cdot 6W = 3W$ 입니다.` }, { id: 'ln', type: 'num', q: R`$\mu = 10\%$, $\sigma = 30\%$ 일 때 $\ln S$ 의 연 성장률은 몇 %인가요?`, a: 5.5, tol: .01, unit: '%', why: R`$10 - 30^2/200 = 10 - 4.5 = 5.5$ 입니다.` }, { id: 'lin', q: R`$f = 3S + 2$ 처럼 1차 함수라면 이토의 추가 항은?`, o: ['0이다', R`$\tfrac12\sigma^2 S^2$`, R`$3\sigma^2$`], a: 0, why: R`$f_{SS} = 0$ 이라 휘어짐이 없습니다. 선물이나 주식처럼 곧은 상품에는 볼록성 이득이 없습니다.` }] });

const call = (S, T, s) => { if (T <= 0) return { p: Math.max(S - 100, 0), g: 0 }; const q = s * Math.sqrt(T), d = Math.log(S / 100) / q + q / 2; return { p: S * ncdf(d) - 100 * ncdf(d - q), g: G(d, 0, 1) / S / q }; };
Q.lesson({ id: 'm-pde', part: 'math', added: '2026-12-27', t: '블랙-숄즈 방정식', min: 16, hook: '주가의 기대수익률이 식에서 사라지는 순간을 직접 봅니다.', use: ['hedge'],
  glyph: '<path d="M36 90h72L194 18" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/><path d="M36 86C84 84 108 72 130 54L190 10" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/><circle cx="112" cy="67" r="9" fill="#ffd23f"/>',
  lab: { t: '시간이 옵션을 눌러 폅니다', ask: '행사가 100, 금리 0인 콜옵션입니다. 만기가 다가올수록 부드러운 곡선이 꺾인 직선으로 변합니다.',
    c: [{ id: 'S', t: '주가', min: 60, max: 140, step: 1, v: 100, f: x => num(x, 0) }, { id: 'T', t: '남은 기간', min: 0, max: 24, step: .5, v: 12, f: x => num(x, 1) + '개월' }, { id: 's', t: '변동성', min: 5, max: 60, step: 5, v: 20, f: pct() }], html: '<div data-e="fig"></div><h3>하루 손익의 두 조각</h3><div data-e="b"></div>',
    draw(v, el) { const T = v.T / 12, s = v.s / 100, o = call(v.S, T, s), X = range(81).map(i => 60 + i), g = .5 * o.g * v.S ** 2 * s * s / 252;
      plot(el('fig'), { x: [60, 140], y: [0, 50], s: [{ n: '지금 가치', c: 'a', w: 3, d: X.map(x => [x, call(x, T, s).p]) }, { n: '만기 때 가치', c: 'ink', dash: 1, d: X.map(x => [x, Math.max(x - 100, 0)]) }], marks: [{ x: v.S, y: o.p, c: 'b', t: num(o.p, 2) }], xf: x => num(x, 0), yf: x => num(x, 0), ytf: f2, xl: '주가', yl: '옵션 가치', h: 290, alt: '콜옵션 가치 곡선' });
      const m = Math.max(g, .005) * 1.1; bars(el('b'), [{ n: '감마로 버는 돈', v: g, t: sgn(g, 3) }, { n: '세타로 잃는 돈', v: -g, t: sgn(-g, 3), c: 'b' }], { lo: -m, hi: m }); return { g, p: o.p }; },
    note: '주가가 딱 내재변동성만큼 움직인 평균적인 하루입니다. 금리가 0이면 두 조각은 정확히 상쇄됩니다.',
    mis: [{ id: 'flat', t: '남은 기간을 0으로 만들어 곡선이 꺾이는 것을 보세요', ok: v => v.T === 0 }, { id: 'hot', t: '하루 감마 이익이 0.08을 넘는 옵션을 찾아보세요', ok: (v, o) => o.g > .08 }, { id: 'cold', t: '값은 20이 넘는데 감마 이익은 거의 0인 옵션을 찾아보세요 (0.002 미만)', ok: (v, o) => v.T > 0 && o.p > 20 && o.g < .002 }] },
  read: [['μ가 사라졌습니다', R`델타헤지가 $dW$ 항을 지우면 $\mu$ 도 함께 지워집니다. 주가가 오를 것이라 믿는 사람과 내릴 것이라 믿는 사람이 같은 옵션 가격에 동의하게 됩니다.`], ['열방정식의 친척입니다', R`변수를 바꾸면 $u_\tau = \tfrac12 u_{xx}$, 곧 열이 퍼지는 방정식이 됩니다. 만기의 뾰족한 모양이 시간을 거슬러 부드럽게 퍼진 것이 지금의 가격 곡선입니다.`], ['두 번째 길: 기댓값', R`파인만-카츠 정리에 따르면 이 방정식의 해는 $e^{-rT}\,\mathbb E^{Q}[\text{만기 손익}]$ 입니다. $Q$ 는 주가의 평균 성장률을 $r$ 로 바꾼 세계입니다. 몬테카를로 가격 계산이 여기에 기댑니다.`]],
  proof: { t: '블랙-숄즈 방정식 유도', s: [
    { f: R`dV = \Big(V_t + \mu S V_S + \tfrac12\sigma^2 S^2 V_{SS}\Big)dt + \sigma S V_S\,dW`, x: '옵션 가치 V(S, t)에 이토 보조정리를 씁니다.' },
    { f: R`\Pi = V - \Delta S, \qquad \Delta = V_S`, x: '옵션 하나를 사고 주식을 델타만큼 팝니다.' },
    { f: R`d\Pi = dV - V_S\,dS = \Big(V_t + \tfrac12\sigma^2 S^2 V_{SS}\Big)dt`, x: R`$dW$ 항이 지워지고 $\mu$ 도 사라졌습니다. 이 순간 포트폴리오에는 위험이 없습니다.` },
    { f: R`d\Pi = r\,\Pi\,dt = r\,(V - S V_S)\,dt`, x: '위험이 없으면 무위험 금리만큼만 벌어야 합니다. 아니면 차익거래가 생깁니다.' },
    { f: R`V_t + \tfrac12\sigma^2 S^2 V_{SS} + r S V_S - r V = 0`, x: '두 식을 같게 놓으면 블랙-숄즈 방정식입니다.' },
    { f: R`r = 0:\quad \Theta = -\tfrac12\,\sigma^2 S^2\,\Gamma`, x: '금리가 0이면 세타와 감마는 동전의 양면입니다. 델타헤지 손익 공식이 여기서 나옵니다.' }] },
  pencil: { q: R`$V = S$ 와 $V = e^{rt}$ 가 각각 블랙-숄즈 방정식을 만족하는지 확인해 보세요.`, a: R`$V = S$ 이면 $0 + 0 + rS - rS = 0$, $V = e^{rt}$ 이면 $re^{rt} - re^{rt} = 0$ 입니다. 주식과 예금도 파생상품의 특별한 경우입니다. 그래서 둘을 섞어 옵션을 복제할 수 있습니다.` },
  quiz: [{ id: 'mu', q: R`같은 주식에 대해 투자자 A는 $\mu = 20\%$, B는 $\mu = -5\%$ 라고 믿습니다. 블랙-숄즈 콜 가격은?`, o: ['A가 더 비싸게 본다', 'B가 더 비싸게 본다', '똑같다'], a: 2, why: '헤지로 방향 위험이 지워지므로 기대수익률은 가격에 들어가지 않습니다.' }, { id: 'th', type: 'num', q: R`금리 0, $S = 100$, $\Gamma = 0.04$, $\sigma = 0.2$ 일 때 연간 세타는? (부호 포함)`, a: -8, tol: .01, unit: '', why: R`$-\tfrac12 \times 0.04 \times 10000 \times 0.04 = -8$ 입니다. 하루로 나누면 약 −0.03입니다.` }] });

Q.lesson({ id: 'm-ou', part: 'math', added: '2026-12-27', t: '되돌아오는 확률과정', min: 13, hook: '금리와 스프레드는 고무줄에 묶여 있습니다. 반감기로 그 세기를 잽니다.', use: ['kalman'],
  glyph: '<path d="M34 60h166" stroke="var(--mut)" stroke-width="4" stroke-dasharray="7 7"/><path d="M34 18C60 30 72 52 100 58l14-8 14 14 16-10 14 12 18-12 20 6" fill="none" stroke="var(--a)" stroke-width="6" stroke-linejoin="round"/><path d="M34 100C62 92 80 70 106 66" fill="none" stroke="var(--b)" stroke-width="6" stroke-linecap="round"/>',
  lab: { t: '고무줄의 세기를 바꿔 보세요', ask: '평균 0으로 돌아오려는 과정입니다. 회색 선 두 개 사이에 경로의 약 95%가 머뭅니다.',
    c: [{ id: 'k', t: '되돌리는 힘 κ', min: 0, max: 10, step: .5, v: 3, f: x => num(x, 1) }, { id: 's', t: '흔드는 힘 σ', min: .1, max: 2, step: .1, v: .6, f: x => num(x, 1) }, { id: 'x', t: '출발점', min: -3, max: 3, step: .5, v: 2, f: x => num(x, 1) }, { id: 'r', t: '다른 경로', btn: 1, v: 1 }], html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(v.r + 8), n = 500, dt = 2 / n, e = Math.exp(-v.k * dt), sd = v.k ? v.s * Math.sqrt((1 - e * e) / 2 / v.k) : v.s * Math.sqrt(dt), P = range(3).map(() => { let x = v.x; return [[0, x], ...range(n).map(i => [(i + 1) * dt, x = x * e + sd * g.z()])]; });
      const T = range(101).map(i => i / 50), m = t => v.x * Math.exp(-v.k * t), S = t => v.k ? v.s * Math.sqrt((1 - Math.exp(-2 * v.k * t)) / 2 / v.k) : v.s * Math.sqrt(t), hl = v.k ? Math.LN2 / v.k : Infinity;
      plot(el('fig'), { x: [0, 2], y: [-4.5, 4.5], s: [{ n: '모의 경로', c: 'a', w: 1.5, d: P[0] }, { c: 'a', w: 1.5, d: P[1] }, { c: 'a', w: 1.5, d: P[2] }, { n: '평균 경로', c: 'b', w: 3, d: T.map(t => [t, m(t)]) }, { n: '95% 범위', c: 'mut', d: T.map(t => [t, m(t) + 1.96 * S(t)]) }, { c: 'mut', d: T.map(t => [t, m(t) - 1.96 * S(t)]) }], hl: [0], vl: hl < 2 ? [hl] : [], xf: x => num(x, 1) + '년', xtf: x => num(x, 2) + '년', yf: x => num(x, 0), ytf: f2, h: 310, alt: '평균회귀 과정 경로' });
      stats(el('st'), [['반감기', hl === Infinity ? '없음' : num(hl * 12, 1) + '개월', 1], ['오래 뒤의 표준편차', v.k ? num(v.s / Math.sqrt(2 * v.k), 2) : '끝없이 커짐']]); return { hl, ls: v.k ? v.s / Math.sqrt(2 * v.k) : Infinity }; },
    mis: [{ id: 'fast', t: '반감기를 한 달보다 짧게 만들어 보세요', ok: (v, o) => o.hl * 12 < 1 }, { id: 'none', t: '고무줄을 끊어 보세요. 어떤 과정이 되나요?', ok: v => v.k === 0 }, { id: 'same', t: 'σ가 1 이상인데 장기 표준편차는 0.3보다 작게 만들어 보세요', ok: (v, o) => v.s >= 1 && o.ls < .3 }] },
  read: [['한 식, 여러 이름', R`$dX = \kappa(\theta - X)dt + \sigma dW$ 를 OU 과정이라고 합니다. 금리에 쓰면 바시첵 모형이고, 흔드는 힘에 $\sqrt{X}$ 를 곱하면 음수가 잘 나오지 않는 CIR 모형입니다. 헤스톤 모형의 분산도 CIR을 따릅니다.`], ['매매에 쓰는 법', '스프레드의 반감기가 10일이면 보유 기간도 그 언저리로 잡습니다. 반감기가 6개월이면 비용보다 기다림이 문제입니다.'], ['추정할 때 조심하세요', R`$\kappa$ 는 표본이 짧을수록 실제보다 크게 추정됩니다. 랜덤워크도 짧게 보면 되돌아오는 것처럼 보입니다.`]],
  proof: { t: '풀고, 이산화하고, 반감기 구하기', s: [
    { f: R`dX = -\kappa X\,dt + \sigma\,dW`, x: R`평균을 0으로 옮겨 놓고 시작합니다.` },
    { f: R`d\big(e^{\kappa t}X\big) = e^{\kappa t}(\kappa X\,dt + dX) = \sigma e^{\kappa t}\,dW`, x: '1계 선형 미분방정식의 적분인자와 같은 방법입니다.' },
    { f: R`X_t = X_0 e^{-\kappa t} + \sigma\int_0^t e^{-\kappa(t-s)}\,dW_s`, x: '출발점의 영향은 지수적으로 잊히고, 최근의 충격일수록 크게 남습니다.' },
    { f: R`\mathrm{Var}(X_t) = \sigma^2\int_0^t e^{-2\kappa(t-s)}ds = \frac{\sigma^2}{2\kappa}\big(1 - e^{-2\kappa t}\big)`, x: R`이토 등거리 성질로 $dW$ 의 제곱을 $ds$ 로 바꿉니다. 시간이 지나면 $\sigma^2/2\kappa$ 에서 멈춥니다.` },
    { f: R`X_{t+\Delta} = \phi X_t + \varepsilon, \qquad \phi = e^{-\kappa\Delta}`, x: '일정한 간격으로 보면 AR(1) 모형입니다. 회귀 한 번으로 φ를 추정할 수 있습니다.' },
    { f: R`e^{-\kappa h} = \tfrac12 \;\Rightarrow\; h = \frac{\ln 2}{\kappa} = -\frac{\Delta \ln 2}{\ln\phi}`, x: '차이가 절반으로 줄어드는 시간이 반감기입니다.' }] },
  pencil: { q: R`CIR 모형 $dr = \kappa(\theta - r)dt + \sigma\sqrt r\,dW$ 의 평균 $\mathbb E[r_t]$ 를 구해 보세요. $dW$ 항의 기댓값은 0입니다.`, a: R`$m' = \kappa(\theta - m)$ 이므로 $m(t) = \theta + (r_0 - \theta)e^{-\kappa t}$ 입니다. 평균만 보면 OU와 똑같습니다. 다른 것은 흔들림의 크기입니다.` },
  quiz: [{ id: 'phi', type: 'num', q: R`일별 회귀에서 $\phi = 0.9$ 가 나왔습니다. 반감기는 약 며칠인가요?`, a: 6.58, tol: .1, unit: '일', why: R`$-\ln 2 / \ln 0.9 = 6.58$ 입니다. 칼만필터 수업의 가상 스프레드가 바로 이 값입니다.` }, { id: 'lv', type: 'num', q: R`$\sigma = 0.4$, $\kappa = 2$ 일 때 장기 분산은?`, a: .04, tol: .0005, unit: '', why: R`$0.16/4 = 0.04$ 이고 표준편차는 0.2입니다.` }] });
}
