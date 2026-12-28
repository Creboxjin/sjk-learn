{
const pct = (d = 0) => x => num(x, d) + '%', won = x => Math.round(x).toLocaleString('ko-KR').replace('-', '−');
const nq = p => { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; ncdf(m) < p ? a = m : b = m; } return (a + b) / 2; };
const corr = (a, b) => { const x = mean(a), y = mean(b); let p = 0, q = 0, r = 0; a.forEach((v, i) => { p += (v - x) * (b[i] - y); q += (v - x) ** 2; r += (b[i] - y) ** 2; }); return p / Math.sqrt(q * r); };
Q.part({ id: 'dev', t: '무너지지 않는 연구 코드', note: '결과를 믿을 수 있게 만드는 데이터와 코드 습관을 익힙니다.' });
Q.part({ id: 'now', t: '지금의 시장', note: '2026년 말의 금리, 환율, 거래 환경을 숫자로 읽습니다.' });
Q.part({ id: 'ai', t: 'AI 시대의 퀀트', note: '아이디어와 코드가 흔해질 때 값이 오르는 능력, 곧 의심하고 확인하는 힘을 기릅니다.' });

/* ---- 수학 ---- */
const eig = A => { const n = A.length; A = A.map(r => r.slice()); for (let s = 0; s < 12; s++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const x = A[p][q]; off += x * x; if (Math.abs(x) < 1e-10) continue; const h = (A[q][q] - A[p][p]) / (2 * x), t = Math.sign(h || 1) / (Math.abs(h) + Math.sqrt(h * h + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c; for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } } if (off < 1e-9) break; } return A.map((r, i) => r[i]).sort((a, b) => b - a); };
Q.lesson({ id: 'm-rmt', part: 'math', added: '2026-12-27', t: '잡음에도 고윳값이 있다', min: 13, hook: '아무 관계 없는 주식 40개에서도 그럴듯한 "팩터"가 나옵니다.', use: ['pca', 'frontier', 'estimate'],
  glyph: '<path d="M40 92C46 30 92 26 128 92" fill="var(--soft)" stroke="var(--b)" stroke-width="5"/><path d="M176 92V30" stroke="var(--a)" stroke-width="13" stroke-linecap="round"/>',
  lab: { t: '진짜 팩터와 잡음을 갈라 보세요', ask: '주식 40개의 상관행렬에서 구한 고윳값 40개입니다. 점선 두 개 사이는 완전한 잡음만 있을 때 나올 수 있는 범위입니다.',
    c: [{ id: 'T', t: '데이터 길이', min: 50, max: 1000, step: 10, v: 400, f: x => x + '일' }, { id: 'b', t: '공통 팩터의 힘 (평균 상관)', min: 0, max: .4, step: .01, v: 0, f: x => num(x, 2) }],
    html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const N = 40, g = rng(17), X = range(v.T).map(() => { const m = g.z() * Math.sqrt(v.b), e = Math.sqrt(1 - v.b); return range(N).map(() => m + e * g.z()); }), s = range(N).map(j => { const c = X.map(r => r[j]), a = mean(c), d = std(c); return c.map(x => (x - a) / d); }), C = s.map(a => s.map(b => { let t = 0; for (let k = 0; k < v.T; k++) t += a[k] * b[k]; return t / (v.T - 1); })), L = eig(C), q = N / v.T, lo = (1 - Math.sqrt(q)) ** 2, hi = (1 + Math.sqrt(q)) ** 2, n = L.filter(x => x > hi * 1.06).length;
      plot(el('fig'), { x: [0, 41], y: [0, Math.max(L[0], hi) * 1.12], s: [], bars: L.map((y, i) => ({ x0: i + .6, x1: i + 1.4, y, c: y > hi * 1.06 ? 'a' : 'b' })), hl: [hi, lo], tip: false, xf: x => num(x, 0) + '번', yf: x => num(x, 1), xl: '고윳값 (큰 순서)', yl: '크기', alt: '상관행렬의 고윳값과 잡음 범위' });
      stats(el('st'), [['가장 큰 고윳값', num(L[0], 2), 1], ['잡음의 위쪽 끝', num(hi, 2)], ['잡음을 넘은 개수', n + '개'], ['가장 작은 고윳값', num(L[39], 3)]]); return { L, hi, n }; },
    mis: [{ id: 'fake', t: '팩터가 전혀 없는데 가장 큰 고윳값이 2.5를 넘게 해 보세요', ok: (v, o) => v.b === 0 && o.L[0] > 2.5 }, { id: 'hide', t: '진짜 팩터가 있는데 잡음에 파묻힌 경우를 만들어 보세요', ok: (v, o) => v.b > 0 && o.n === 0 }, { id: 'see', t: '평균 상관 0.05 이하의 약한 팩터를 잡아내 보세요', ok: (v, o) => v.b > 0 && v.b <= .05 && o.n >= 1 }] },
  read: [['잡음의 범위', '진짜 상관이 모두 0이어도, 데이터가 유한하면 고윳값은 1에 모이지 않고 퍼집니다. 자산 수를 N, 날 수를 T라 하면 퍼지는 범위가 정해져 있습니다(마르첸코-파스투르 법칙).$\\lambda_\\pm = \\left(1 \\pm \\sqrt{N/T}\\right)^2$'],
    ['왜 돈이 걸린 문제인가', '최소분산은 공분산의 역행렬을 씁니다. 역행렬에서는 <strong>가장 작은 고윳값</strong>이 가장 큰 힘을 가집니다. 그런데 가장 작은 고윳값이야말로 잡음이 만든 가짜입니다. "위험이 거의 없는 조합"이라는 착각에 크게 투자하게 됩니다.'],
    ['치료법 세 가지', '첫째, 잡음 범위 안의 고윳값을 평균으로 바꿉니다(고윳값 청소). 둘째, 큰 것은 줄이고 작은 것은 키웁니다(르두아-울프 축소). 셋째, 공매도를 막거나 비중 상한을 둡니다. 셋째도 축소와 비슷한 효과를 냅니다.'],
    ['얼마나 좋아지나', '르두아와 울프는 비선형 축소가 표본공분산과 선형 축소보다 실제 위험이 낮았다고 보고했습니다. 다만 비중 제한이 있으면 차이가 줄어든다는 결과도 있습니다. 내 자산과 제한 조건에서 직접 재 보세요.']],
  code: { t: '고윳값 청소', src: `corr = rets.corr().to_numpy()
val, vec = np.linalg.eigh(corr)

edge = (1 + np.sqrt(N / T)) ** 2
noise = val < edge
val[noise] = val[noise].mean()

clean = vec @ np.diag(val) @ vec.T
d = np.sqrt(np.diag(clean))
clean = clean / np.outer(d, d)
cov = clean * np.outer(vol, vol)`,
    s: [{ l: [1, 2], x: '상관행렬을 고윳값과 고유벡터로 나눕니다. eigh는 작은 것부터 돌려줍니다.', v: [['val[0]', '가장 작음']] },
      { l: [4, 5], x: '잡음만으로 나올 수 있는 최댓값입니다. N이 40, T가 100이면 2.66입니다.', v: [['edge', '2.66']] },
      { l: [6, 6], x: '잡음끼리의 크기 차이는 의미가 없으니 모두 평균으로 바꿉니다. 합이 그대로라 전체 분산도 유지됩니다.', v: [['예', '0.14 … 2.4 → 모두 0.9']] },
      { l: [8, 10], x: '다시 합친 뒤 대각선이 정확히 1이 되게 맞춥니다.', v: [['np.diag(clean)', '모두 1']] },
      { l: [11, 11], x: '변동성을 곱해 공분산으로 돌려놓습니다. 변동성은 상관보다 훨씬 정확하게 잴 수 있습니다.', v: [['cov', '최적화에 사용']] }] },
  pencil: { q: '자산 100개, 250일 데이터입니다. 잡음 고윳값의 범위를 구하고, 가장 작은 고윳값을 믿고 투자하면 위험을 몇 배나 얕보게 되는지 어림하세요. (진짜 고윳값은 모두 1)', a: '$\\sqrt{0.4} = 0.632$이므로 $\\lambda_- = 0.368^2 = 0.135$, $\\lambda_+ = 1.632^2 = 2.66$입니다. 분산을 1 대신 0.135로 보니 변동성으로 $1/\\sqrt{0.135} = 2.7$배를 얕봅니다.' },
  ext: [['Ledoit, Wolf: Nonlinear Shrinkage of the Covariance Matrix (Goldilocks)', 'https://www.zora.uzh.ch/server/api/core/bitstreams/8ce990fb-ce0e-4f5f-93c7-d3782e79bb7e/content']],
  quiz: [{ id: 'edge', type: 'num', q: '자산 25개, 100일입니다. 잡음 고윳값의 위쪽 끝은?', a: 2.25, tol: .005, why: '(1 + √0.25)² = 1.5² = 2.25입니다.' }, { id: 'small', q: '최소분산 최적화를 가장 심하게 속이는 고윳값은?', o: ['가장 큰 것', '가장 작은 것', '중간 것'], a: 1, why: '역행렬에서 1/λ가 되므로 작은 것의 오차가 부풀어 오릅니다.' }, { id: 'fix', q: '데이터 기간을 늘릴 수 없다면 알맞은 방법은?', o: ['자산을 더 넣는다', '작은 고윳값을 키우고 큰 것을 줄인다', '상관을 모두 1로 둔다'], a: 1, why: '자산을 늘리면 N/T가 커져 오히려 나빠집니다.' }] });

const RD = (() => { let k, o; return (sg, s) => { const key = sg + '/' + s; if (key === k) return o; const g = rng(s + 400), P = 30, n = 90, b = range(P).map(i => i < 5 ? sg / Math.sqrt(5) * (i % 2 ? -1 : 1) : 0), mk = m => { const X = range(m).map(() => range(P).map(() => g.z())); return [X, X.map(x => x.reduce((t, q, i) => t + q * b[i], 0) + g.z())]; }, [X, y] = mk(n), [U, w] = mk(1500), G = range(P).map(i => range(P).map(j => X.reduce((t, r) => t + r[i] * r[j], 0))), h = range(P).map(i => X.reduce((t, r, q) => t + r[i] * y[q], 0)); const fit = L => { const A = G.map((r, i) => [...r.map((x, j) => x + (i === j ? L : 0)), h[i]]); for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) { const f = A[j][i] / A[i][i]; for (let q = i; q <= P; q++) A[j][q] -= f * A[i][q]; } const z = Array(P); for (let i = P - 1; i >= 0; i--) { let t = A[i][P]; for (let j = i + 1; j < P; j++) t -= A[i][j] * z[j]; z[i] = t / A[i][i]; } return z; }; const r2 = (z, X, y) => { const m = y.reduce((t, q) => t + q * q, 0); return 1 - X.reduce((t, r, i) => t + (y[i] - r.reduce((u, q, j) => u + q * z[j], 0)) ** 2, 0) / m; }; k = key; return o = range(25).map(i => { const e = -1 + i * .2, z = fit(10 ** e); return [e, r2(z, X, y) * 100, r2(z, U, w) * 100]; }); }; })();
Q.lesson({ id: 'm-ridge', part: 'math', added: '2026-12-27', t: '덜 믿어야 더 맞힌다: 정규화', min: 13, hook: '변수 30개를 넣었더니 과거는 완벽, 미래는 엉망이 됐습니다.', use: ['cvleak', 'estimate'],
  glyph: '<path d="M34 34C80 40 130 60 198 88" fill="none" stroke="var(--b)" stroke-width="7" stroke-linecap="round"/><path d="M34 92C76 70 96 46 126 46s50 26 72 42" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/>',
  lab: { t: '벌점을 조절해 보세요', ask: '변수 30개로 수익률을 예측합니다. 진짜로 쓸모 있는 것은 5개뿐입니다. 계수에 매기는 벌점을 키우며 새 데이터에서의 성적을 보세요.',
    c: [{ id: 'l', t: '벌점 λ', min: -1, max: 3.8, step: .2, v: 3.8, f: x => num(10 ** x, x < 1 ? 1 : 0) }, { id: 's', t: '신호의 세기', min: 0, max: 1, step: .1, v: .4, f: x => num(x, 1) }, { id: 'r', t: '다른 데이터', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '학습 90일, 시험 1,500일. R²가 0보다 작으면 그냥 0이라고 예측하는 것보다 못하다는 뜻입니다.',
    draw(v, el) { const d = RD(v.s, v.r), i = clamp(Math.round((v.l + 1) / .2), 0, 24), b = d.reduce((a, q) => q[2] > a[2] ? q : a); plot(el('fig'), { x: [-1, 3.8], y: [-65, 60], s: [{ n: '학습 데이터', c: 'b', d: d.map(q => [q[0], q[1]]) }, { n: '새 데이터', c: 'a', w: 3, d: d.map(q => [q[0], Math.max(q[2], -65)]) }], hl: [0], vl: [v.l], xf: x => num(10 ** x, x < 0 ? 1 : 0), yf: pct(), ytf: pct(1), xl: '벌점 λ (로그 눈금)', yl: '설명력 R²', alt: '벌점과 예측력' });
      stats(el('st'), [['새 데이터 R²', num(d[i][2], 1) + '%', 1], ['학습 R²', num(d[i][1], 1) + '%'], ['가장 좋은 λ', num(10 ** b[0], 0)]]); return { out: d[i][2], inn: d[i][1], b: b[2] }; },
    mis: [{ id: 'over', t: '학습 성적은 30%가 넘는데 새 데이터에서는 0%보다 못한 경우를 찾아보세요', ok: (v, o) => o.inn > 30 && o.out < 0 }, { id: 'best', t: '가장 좋은 벌점에 맞춰 새 데이터 R²를 양수로 만들어 보세요', ok: (v, o) => o.out > 0 && o.out > o.b - .3 }, { id: 'none', t: '신호가 전혀 없을 때는 어떤 벌점이 가장 나은가요? (R² −1% 이상)', ok: (v, o) => v.s === 0 && o.out > -1 }] },
  read: [['릿지 회귀', '오차 제곱합에 계수 크기의 벌점을 더합니다. $\\hat\\beta = (X^\\top X + \\lambda I)^{-1}X^\\top y$ λ를 더하면 역행렬이 안정되고, 계수가 0 쪽으로 당겨집니다.'],
    ['이미 배운 것들과 같은 생각', '평균을 0으로 당기던 축소, 고윳값을 키우던 청소, 블랙-리터만의 사전확률이 모두 같은 원리입니다. 계수가 0 근처일 것이라는 정규분포 사전확률을 둔 베이즈 추정이 곧 릿지입니다.'],
    ['금융에서 특히 중요한 까닭', '수익률 예측의 R²는 1%만 되어도 훌륭합니다. 신호가 이렇게 약하면 벌점 없는 모형은 거의 잡음을 외웁니다.'],
    ['큰 모형은 언제나 나쁜가', '켈리 등은 변수가 데이터보다 훨씬 많은 모형이 벌점과 함께라면 오히려 낫다고 주장했습니다(2024). 네이글은 그 결과가 진짜 예측이 아닐 수 있다고 반박했습니다(2025). 아직 결론이 나지 않은 논쟁입니다. 단순한 기준 모형과 늘 함께 비교하세요.']],
  ext: [['Kelly, Malamud, Zhou: The Virtue of Complexity in Return Prediction (2024)', 'https://onlinelibrary.wiley.com/doi/full/10.1111/jofi.13298'], ['Nagel: Seemingly Virtuous Complexity in Return Prediction (NBER 34104)', 'https://www.nber.org/system/files/working_papers/w34104/w34104.pdf']],
  pencil: { q: '변수가 하나이고 $\\sum x_i^2 = 100$, $\\sum x_i y_i = 20$입니다. λ = 0과 λ = 100일 때의 릿지 계수를 구하고, 목적함수 $\\sum(y_i - \\beta x_i)^2 + \\lambda\\beta^2$를 미분해 공식을 확인하세요.', a: '미분하면 $-2\\sum x_i(y_i - \\beta x_i) + 2\\lambda\\beta = 0$, 곧 $\\beta = \\sum x_iy_i / (\\sum x_i^2 + \\lambda)$입니다. λ = 0이면 0.20, 100이면 0.10입니다.' },
  quiz: [{ id: 'r', type: 'num', q: '변수 하나, Σx² = 50, Σxy = 30, λ = 25입니다. 릿지 계수는?', a: .4, tol: .001, why: '30 ÷ (50 + 25) = 0.4입니다. 벌점이 없으면 0.6입니다.' }, { id: 'neg', q: '새 데이터의 R²가 −5%라는 말의 뜻은?', o: ['계산이 틀렸다', '그냥 평균(0)을 예측하는 것보다 나쁘다', '반대로 하면 5% 번다'], a: 1, why: '새 데이터에서는 R²가 음수일 수 있습니다. 모형이 해를 끼치고 있다는 신호입니다.' }, { id: 'lam', q: 'λ를 정하는 올바른 방법은?', o: ['시험 데이터에서 가장 좋은 값을 고른다', '학습 데이터 안에서 시간 순서를 지킨 교차검증으로 고른다', '늘 1로 둔다'], a: 1, why: '시험 데이터로 고르면 그 데이터는 더 이상 시험이 아닙니다.' }] });

/* ---- 코드 ---- */
const OLD = {
  m: ["resample('M').last()", '월말 값', '오류로 멈춤', "resample('ME').last()", 1, '"M" is no longer supported. 예전 책과 블로그의 월말 묶기 코드가 여기서 멈춥니다.'],
  f: ["fillna(method='ffill')", '앞 값으로 채움', '오류로 멈춤', 'ffill()', 1, 'method 인자가 사라졌습니다.'],
  c: ["df['a'][df['a'] > 50] = 0", '50 넘는 값이 0이 됨', '경고만 뜨고 값은 그대로', "df.loc[df['a'] > 50, 'a'] = 0", 0, '연쇄 대입은 복사본만 고칩니다. ChainedAssignmentError라는 이름의 경고가 뜹니다.'],
  p: ['[100, 빈칸, 110].pct_change()', '빈칸, 0%, +10%', '빈칸, 빈칸, 빈칸', '.ffill().pct_change(fill_method=None)', 2, '예전에는 빈칸을 몰래 앞 값으로 채웠습니다. 휴장일이 섞인 자료에서 수익률이 조용히 달라집니다.'],
  t: ["dates.astype('int64') // 10**9", '1704067200 (초)', '1704067 (천 배 작음)', "(dates - pd.Timestamp('1970-01-01')) // pd.Timedelta('1s')", 2, '문자열에서 만든 날짜의 기본 단위가 나노초에서 마이크로초로 바뀌었습니다.'],
  v: ["s = df['a']; s.iloc[0] = 99", '원본 df도 99로 바뀜', '원본은 그대로', "df.loc[df.index[0], 'a'] = 99", 2, '쓰기 시 복사(Copy-on-Write)가 기본이 되어, 꺼낸 열을 고쳐도 원본에 닿지 않습니다.'] };
Q.lesson({ id: 'pandas3', part: 'dev', added: '2026-12-27', t: '어제 돌던 코드가 오늘 틀리는 이유', min: 11, hook: '글자 하나 때문에 멈추는 코드보다, 멈추지 않고 다른 답을 내는 코드가 무섭습니다.',
  glyph: '<rect x="36" y="26" width="70" height="68" rx="8" fill="var(--soft)" stroke="var(--b)" stroke-width="5"/><rect x="126" y="26" width="70" height="68" rx="8" fill="#ffd23f"/><path d="M50 46h42M50 60h30M50 74h36" stroke="var(--b)" stroke-width="5"/><path d="M144 44l34 34M178 44l-34 34" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/>',
  lab: { t: '여섯 줄을 두 버전에서 돌려 봤습니다', ask: 'pandas 2.2.3과 3.1.2에서 직접 실행한 결과입니다. 코드를 고르고 버전을 바꾸며, 오류보다 무서운 "조용히 달라지는 줄"을 찾아보세요.',
    c: [{ id: 'k', t: '코드', opts: [['m', '월말로 묶기'], ['f', '빈칸 채우기'], ['c', '조건에 맞는 값 바꾸기'], ['p', '수익률 구하기'], ['t', '날짜를 숫자로'], ['v', '열을 꺼내 고치기']], v: 'm' }, { id: 'n', t: 'pandas 버전', opts: [[2, '2.2.3'], [3, '3.1.2']], v: 2 }],
    html: '<div data-e="st"></div><p data-e="x" class="note"></p>',
    draw(v, el) { const o = OLD[v.k]; stats(el('st'), [['코드', o[0]], ['결과', o[v.n - 1], 1], ['두 버전에서 모두 되는 코드', o[3]]]); el('x').textContent = v.n === 3 ? o[5] : '버전을 3.1.2로 바꿔 보세요.'; return { q: o[4] }; },
    mis: [{ id: 'stop', t: '최신 버전에서 아예 멈추는 줄을 찾아보세요', ok: (v, o) => v.n === 3 && o.q === 1 }, { id: 'warn', t: '경고만 띄우고 일을 하지 않는 줄을 찾아보세요', ok: (v, o) => v.n === 3 && o.q === 0 }, { id: 'silent', t: '아무 말 없이 다른 답을 내는 줄을 찾아보세요', ok: (v, o) => v.n === 3 && o.q === 2 }] },
  read: [['멈추는 오류는 착한 오류', '코드가 멈추면 고치면 됩니다. 무서운 것은 멈추지 않고 틀린 숫자를 내는 줄입니다. 그래서 판 올림을 할 때는 같은 입력에서 결과 숫자가 같은지 비교해야 합니다.'],
    ['쓰기 시 복사', 'pandas 3부터는 꺼낸 것은 늘 복사본처럼 행동합니다. 한 줄에 대괄호를 두 번 이어 쓰고 값을 넣지 마세요. 원본을 고치려면 <code>df.loc[행, 열] = 값</code> 하나로 씁니다.'],
    ['환경을 얼려 두기', '연구 폴더마다 라이브러리 버전을 적은 파일(잠금 파일)을 두세요. uv나 pip의 requirements로 충분합니다. 1년 뒤에도 같은 숫자가 나와야 연구입니다.'],
    ['더 큰 데이터', '하루 단위 시세 정도라면 pandas로 충분합니다. 몇 기가바이트를 넘으면 Parquet 파일에 Polars나 DuckDB를 쓰면 필요한 열만 읽어 훨씬 빠르고 메모리도 적게 듭니다.']],
  code: { t: '옛 코드를 최신 버전에서 살리기', src: `assert tuple(map(int, pd.__version__.split('.')[:2])) >= (2, 2)


monthly = prices.resample('ME').last()
clean = prices.ffill(limit=5)
rets = clean.pct_change(fill_method=None)

rets.loc[rets['SPY'].abs() > 0.5, 'SPY'] = float('nan')

before = pd.read_parquet('baseline.parquet')
pd.testing.assert_frame_equal(rets, before, rtol=1e-9)`,
    s: [{ l: [1, 2], x: "'ME'는 2.2부터 쓸 수 있습니다. 버전 가정은 말로 하지 말고 코드로 적으세요. 글자로 비교하면 3.10이 3.9보다 작다고 나오므로 숫자로 바꿔 비교합니다.", v: [['3.1.2', '통과']] },
      { l: [4, 4], x: '한 글자만 바꾸면 월말 묶기가 다시 돕니다.', v: [["'M'", "'ME'"]] },
      { l: [5, 6], x: '빈칸을 채울지, 며칠까지 채울지를 직접 정합니다. 이렇게 쓰면 두 버전의 답이 같습니다.', v: [['limit=5', '5일 넘게 비면 그대로']] },
      { l: [8, 8], x: '행 조건과 열 이름을 한 번에 씁니다. 원본이 확실히 바뀝니다.', v: [['.loc[행, 열]', '안전']] },
      { l: [10, 11], x: '판 올림 전에 저장해 둔 결과와 비교합니다. 조용히 달라지는 줄은 이 검사에서만 잡힙니다.', v: [['다르면', '즉시 멈춤']] }] },
  ext: [['pandas 3.0.0의 바뀐 점 (공식 문서)', 'https://pandas.pydata.org/docs/whatsnew/v3.0.0.html'], ['pandas 옮겨 가기 안내 (공식 문서)', 'https://pandas.pydata.org/docs/dev/user_guide/migration.html']],
  quiz: [{ id: 'me', type: 'code', q: "월말 값으로 묶습니다.  prices.resample(____).last()", a: ["'ME'", '"ME"', 'ME'], why: "최신 버전에서 'M'은 오류입니다." }, { id: 'loc', q: '최신 pandas에서 원본을 확실히 고치는 줄은?', o: ["df['a'][mask] = 0", "df.loc[mask, 'a'] = 0", "df[mask]['a'] = 0"], a: 1, why: '나머지 둘은 복사본만 고칩니다.' }, { id: 'worst', q: '연구자에게 가장 위험한 변화는?', o: ['오류로 멈추는 것', '실행이 조금 느려지는 것', '경고 없이 숫자가 달라지는 것'], a: 2, why: '알아채지 못한 채 틀린 결론을 씁니다. 기준 결과와 비교하는 검사가 필요합니다.' }] });

const ER = (() => { let k, o; return s => { if (k === s) return o; const g = rng(s + 700), a = []; for (let q = 0; q < 1600; q++) { const e = g.z(), d = range(60).map(t => (t < 30 ? .0011 * e : t === 30 ? .012 * e : t < 45 ? .0005 * e : 0) + g.z() * .018); a.push([e, d]); } k = s; return o = a; }; })();
Q.lesson({ id: 'pit', part: 'dev', added: '2026-12-27', t: '그날 정말 알 수 있었나', min: 12, hook: '12월 실적을 1월 2일에 쓴 백테스트. 발표는 2월이었습니다.',
  glyph: '<path d="M34 72h164" stroke="var(--mut)" stroke-width="5"/><circle class="b-b" cx="66" cy="72" r="10"/><circle class="b-a" cx="150" cy="72" r="10"/><path d="M66 54C80 24 136 24 150 54M150 54l-14-6M150 54l4-15" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>',
  lab: { t: '실적을 언제부터 쓸까요', ask: '분기가 끝나고 30일 뒤에 실적이 나옵니다. 좋은 실적의 주식을 사고 나쁜 것을 팝니다. 매수 날짜만 바꾸며 성과를 비교하세요.',
    c: [{ id: 'd', t: '실적을 쓰기 시작하는 날 (분기 말 기준)', min: 0, max: 44, step: 1, v: 20, f: x => x + '일 뒤' }, { id: 'c', t: '사고파는 데 드는 비용', min: 0, max: 100, step: 5, v: 20, f: x => x + 'bp' }, { id: 'r', t: '다른 표본', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '모의 종목-분기 1,600개. 산 뒤 분기 말 45일째에 팝니다. 발표 순간의 급등락은 30일째에 일어납니다.',
    draw(v, el) { const A = ER(v.r), C = range(45).map(s => { const x = A.map(([e, d]) => { let t = 0; for (let i = s; i < 45; i++) t += d[i]; return Math.sign(e) * t; }); return [mean(x) * 100, std(x) / 40 * 100]; }), g = C[v.d][0], net = g - v.c / 100; plot(el('fig'), { x: [0, 44], y: [-1, Math.max(...C.map(c => c[0])) * 1.15], s: [{ n: '거래당 수익 (비용 전)', c: 'a', w: 3, d: C.map((c, i) => [i, c[0]]) }], hl: [0, v.c / 100], vl: [30], marks: [{ x: v.d, y: g, t: '지금' }], xf: x => num(x, 0) + '일', yf: pct(1), ytf: pct(2), xl: '분기 말 뒤 며칠째에 샀나', yl: '거래당 수익', alt: '정보 사용 시점과 수익' });
      stats(el('st'), [['비용 뒤 수익', sgn(net, 2) + '%', 1], ['현실에서', v.d < 30 ? '불가능 (발표 전)' : v.d === 30 ? '발표 순간을 잡아야 함' : '가능'], ['평균의 오차', '±' + num(C[v.d][1], 2) + '%p']]); return { net, g }; },
    mis: [{ id: 'cheat', t: '발표 전에 산 가짜 수익이 3%를 넘는 것을 보세요', ok: (v, o) => v.d < 30 && o.g > 3 }, { id: 'real', t: '발표 다음 날부터 정직하게 사도 비용 뒤에 남는지 확인해 보세요', ok: (v, o) => v.d >= 31 && o.net > 0 }, { id: 'gone', t: '정직한 날짜에 비용을 올려 수익을 없애 보세요', ok: (v, o) => v.d >= 31 && o.net <= 0 }] },
  read: [['날짜가 두 개입니다', '모든 자료에는 <strong>무엇에 대한 날짜</strong>(기준일)와 <strong>알려진 날짜</strong>(발표일)가 있습니다. 백테스트는 반드시 알려진 날짜로 붙여야 합니다. 발표일이 없는 자료라면 넉넉히 늦춰 쓰세요.'],
    ['고쳐진 숫자', 'GDP, 고용, 경기선행지수는 나중에 고쳐집니다. 오늘 내려받은 과거 값은 그때 화면에 떠 있던 값이 아닙니다. 세인트루이스 연은의 ALFRED처럼 당시 값을 보관하는 곳을 쓰면 좋습니다.'],
    ['사라진 종목', '지금 지수에 있는 종목으로 과거를 시험하면 망한 회사가 빠집니다. 살아남은 것만 고른 셈이라 성과가 부풀어 오릅니다. 상장폐지 종목과 그때의 구성종목이 필요합니다.'],
    ['같은 날은 더 조심', '발표가 장 마감 뒤였다면 그날 종가로는 살 수 없습니다. 시각이 없으면 같은 날을 빼고 다음 날부터 쓰는 것이 안전합니다. 아래 코드의 마지막 인자가 그 일을 합니다.']],
  code: { t: '알려진 날짜로 붙이기', src: `fund = fund.sort_values('announced')
px = px.sort_values('date')

df = pd.merge_asof(
    px, fund,
    left_on='date', right_on='announced',
    by='ticker',
    direction='backward',
    allow_exact_matches=False,
    tolerance=pd.Timedelta('200D'))

assert (df.announced.dropna() < df.date[df.announced.notna()]).all()`,
    s: [{ l: [1, 2], x: '두 표 모두 시간 순서로 정렬되어 있어야 합니다. 아니면 오류가 납니다.', v: [['정렬', '필수']] },
      { l: [4, 7], x: '가격 날짜마다 같은 종목의 실적 가운데 가장 가까운 것을 찾아 붙입니다. 기준은 분기 말이 아니라 발표일입니다.', v: [['by', '종목끼리만']] },
      { l: [8, 8], x: 'backward는 과거 쪽만 봅니다. nearest로 바꾸면 미래의 실적이 붙을 수 있습니다.', v: [['nearest', '미래 유출']] },
      { l: [9, 9], x: '발표일과 같은 날짜는 붙이지 않습니다. 직접 돌려 보면 2월 27일 발표 실적은 그날이 아니라 3월 2일 줄부터 붙습니다.', v: [['2/27', '이전 분기 값'], ['3/2', '새 값']] },
      { l: [10, 10], x: '너무 오래된 실적은 쓰지 않습니다. 자료가 끊긴 종목을 걸러 줍니다.', v: [['200일 초과', '빈칸']] },
      { l: [12, 12], x: '미래가 섞이지 않았다는 것을 말이 아니라 코드로 확인합니다.', v: [['어기면', '즉시 멈춤']] }] },
  ext: [['pandas merge_asof (공식 문서)', 'https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html']],
  quiz: [{ id: 'dir', type: 'code', q: '과거에 알려진 값만 붙입니다.  pd.merge_asof(px, fund, on="date", direction=____)', a: ["'backward'", '"backward"', 'backward'], why: 'forward와 nearest는 미래 값을 가져올 수 있습니다.' }, { id: 'surv', q: '지금의 S&P 500 종목으로 2005년부터 백테스트했습니다. 결과는?', o: ['실제보다 좋게 나온다', '실제보다 나쁘게 나온다', '정확하다'], a: 0, why: '20년 동안 살아남고 커진 회사만 골랐기 때문입니다.' }, { id: 'rev', q: '경기지표를 쓸 때 발표일을 맞췄는데도 남는 문제는?', o: ['나중에 고쳐진 값을 쓰는 것', '숫자가 너무 큰 것', '소수점'], a: 0, why: '당시에 처음 발표된 값(빈티지)을 써야 합니다.' }] });

const TST = (bug, r) => { const n = r.length, run = (r, c) => { const sig = r.map((_, i) => { if (i < 20) return 0; let s = 0; for (let k = 0; k < 20; k++) s += r[i - k]; return s > 0 ? 1 : 0; }), pos = sig.map((_, i) => bug === 'look' ? sig[i] : i ? sig[i - 1] : 0); let v = 1, old = 0; const out = r.map((x, i) => { const t = Math.abs(pos[i] - old); old = pos[i]; const cost = bug === 'cost' ? .001 : c; return pos[i] * x * (bug === 'unit' ? 100 : 1) - t * cost; }); out.forEach(x => v *= 1 + x); return { out, pos, v }; };
  const base = run(r, .001), T = {}; T.cost = Math.abs(run(r, .01).v - base.v) > 1e-9; T.flat = Math.abs(run(r.map(() => 0), 0).v - 1) < 1e-12; T.fut = [-.6, .6].every(x => { const c = r.slice(); c[n - 1] = x; return run(c, .001).pos.every((p, i) => p === base.pos[i]); }); const up = run(r.map(() => .001), 0).out; T.bound = up.every(x => x <= .001 + 1e-12); return T; };
Q.lesson({ id: 'tests', part: 'dev', added: '2026-12-27', t: '백테스트를 시험하는 코드', min: 13, hook: '정답을 몰라도 틀린 것은 알 수 있습니다.',
  glyph: '<rect x="40" y="24" width="152" height="72" rx="10" fill="none" stroke="var(--b)" stroke-width="6"/><path d="M60 46l10 10 18-20M60 76l10 10 18-20" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M106 48h64M106 78h64" stroke="var(--mut)" stroke-width="6" stroke-linecap="round"/>',
  lab: { t: '버그를 심고 시험으로 잡아 보세요', ask: '추세 전략 엔진에 버그를 하나 심습니다. 네 가지 시험을 실제로 돌려 어느 것이 잡아내는지 보세요.',
    c: [{ id: 'b', t: '심을 버그', opts: [['no', '없음'], ['look', '오늘 신호로 오늘 투자'], ['cost', '비용 인자를 무시'], ['unit', '% 단위를 잘못 씀']], v: 'no' }, { id: 't', t: '돌릴 시험', opts: [['flat', '가격이 안 변하면 손익 0'], ['cost', '비용을 올리면 결과가 변함'], ['fut', '마지막 날을 바꿔도 비중은 그대로'], ['bound', '빚 없이는 시장보다 더 못 범']], v: 'flat' }],
    html: '<div data-e="st"></div><p data-e="x" class="note"></p>',
    draw(v, el) { const g = rng(2), T = TST(v.b, range(400).map(() => g.z() * .01 + .0002)), N = { flat: '가격 그대로', cost: '비용 반응', fut: '미래 차단', bound: '수익 한계' }; stats(el('st'), [['고른 시험', T[v.t] ? '통과' : '실패: 버그를 잡음', 1], ...Object.keys(N).map(k => [N[k], T[k] ? '통과' : '실패'])]); el('x').textContent = v.b === 'no' ? '버그가 없으면 네 시험을 모두 통과합니다.' : T[v.t] ? '이 시험은 이 버그를 보지 못합니다. 통과했다고 안심하면 안 됩니다.' : '이 시험이 버그를 드러냈습니다.'; return { T, hit: !T[v.t], miss: v.b !== 'no' && T[v.t] }; },
    mis: [{ id: 'look', t: '미래 훔쳐보기를 잡는 시험을 찾아보세요', ok: (v, o) => v.b === 'look' && o.hit }, { id: 'cost', t: '비용이 무시되는 버그를 잡는 시험을 찾아보세요', ok: (v, o) => v.b === 'cost' && o.hit }, { id: 'blind', t: '버그가 있는데도 통과하는 시험을 찾아보세요', ok: (v, o) => o.miss }] },
  read: [['정답 대신 성질', '백테스트의 정답은 아무도 모릅니다. 하지만 늘 지켜야 하는 성질은 압니다. 가격이 안 변하면 손익이 없고, 비용이 오르면 결과가 나빠지고, 미래를 바꿔도 과거의 비중은 그대로여야 합니다.'],
    ['무작위로 두드리기', '성질을 적어 두면 컴퓨터가 입력을 수백 가지로 바꿔 가며 깨뜨려 봅니다. 파이썬에서는 Hypothesis가 이 일을 합니다. 빈 자료, 0, 한 줄짜리 자료처럼 사람이 잊는 경우를 찾아 줍니다.'],
    ['시험 하나로는 부족합니다', '위 실험처럼 시험마다 보는 버그가 다릅니다. 통과는 "이 시험이 볼 수 있는 버그는 없다"는 뜻일 뿐입니다. 가끔 버그를 일부러 심어 시험이 살아 있는지도 확인하세요.'],
    ['Git에 남기는 습관', '한 번에 하나씩 바꾸고, 결과 숫자와 함께 기록하세요. "샤프가 왜 올랐지?"에 답할 수 있어야 합니다. 데이터의 날짜, 코드 버전, 난수 씨앗이 있으면 누구나 같은 결과를 냅니다.']],
  code: { t: '미래를 훔쳐보면 반드시 걸리는 시험', src: `from hypothesis import given, strategies as st

ret = st.floats(-0.1, 0.1)

@given(st.lists(ret, min_size=30, max_size=200), ret)
def test_no_lookahead(rets, new_last):
    a = weights(pd.Series(rets))
    changed = rets[:-1] + [new_last]
    b = weights(pd.Series(changed))
    pd.testing.assert_series_equal(a, b)

def test_cost_is_used():
    assert run(DATA, cost_bp=50).sum() < run(DATA, cost_bp=5).sum()`,
    s: [{ l: [1, 3], x: '하루 −10%에서 +10% 사이의 수익률을 아무렇게나 만들라고 합니다.', v: [['ret', '−0.1 ~ 0.1']] },
      { l: [5, 6], x: '길이 30~200인 가짜 시장을 백 가지쯤 만들어 이 함수를 돌립니다.', v: [['반복', '기본 100번']] },
      { l: [7, 9], x: '마지막 날의 수익률만 바꿔 비중을 다시 구합니다.', v: [['바뀐 것', '마지막 날뿐']] },
      { l: [10, 10], x: '그날의 비중은 그날 수익률을 모르고 정했어야 하니 똑같아야 합니다. shift를 빼먹으면 여기서 걸립니다.', v: [['다르면', '미래를 봄']] },
      { l: [12, 13], x: '비용 인자가 정말 연결되어 있는지 확인합니다. 함수 안에서 비용이 덮이는 엔진은 이 시험에서 떨어집니다.', v: [['비용을 무시하면', '실패']] }] },
  ext: [['Hypothesis (공식 문서)', 'https://hypothesis.readthedocs.io/en/latest/']],
  quiz: [{ id: 'prop', q: '정답을 몰라도 확인할 수 있는 성질이 아닌 것은?', o: ['비중의 합이 1을 넘지 않는다', '샤프가 1.5보다 크다', '가격이 그대로면 손익이 0이다'], a: 1, why: '성과는 성질이 아니라 결과입니다. 목표 숫자로 시험을 만들면 그 숫자에 맞추게 됩니다.' }, { id: 'pass', q: '시험 4개를 모두 통과했습니다. 맞는 말은?', o: ['버그가 없다', '이 시험들이 볼 수 있는 버그는 없다', '전략이 돈을 번다'], a: 1, why: '시험의 눈이 닿지 않는 버그는 남아 있을 수 있습니다.' }, { id: 'seed', type: 'code', q: '같은 난수가 다시 나오게 합니다.  rng = np.random.default_rng(____)', a: ['42', '0', '1', '7', '123', 'seed', 'seed=42', 'seed=0'], why: '숫자 하나를 고정해 넣으면 됩니다. 어떤 숫자인지는 중요하지 않지만, 좋은 결과가 나오는 씨앗을 고르면 안 됩니다.' }] });

const LV = v => { const g = rng(v.r + 900), O = []; let dup = 0, miss = 0; for (let i = 0; i < 400; i++) { let sent = 0; for (let a = 0; a < 6; a++) { const lost = g.u() < v.p / 100, before = g.u() < .5; if (!lost) { sent++; break; } if (!before) sent++; /* 주문은 들어갔는데 응답만 사라짐 */ if (v.k === 'give') break; } const n = v.k === 'id' ? Math.min(1, sent) : sent; if (n > 1) dup += n - 1; if (n === 0) miss++; O.push(n); } return { dup, miss }; };
Q.lesson({ id: 'live', part: 'dev', added: '2026-12-27', t: '백테스트에서 실전으로', min: 13, hook: '응답이 없어서 다시 눌렀더니, 주문이 두 번 들어갔습니다.',
  glyph: '<rect class="b-b" x="34" y="40" width="50" height="40" rx="7"/><path d="M90 60h46M124 48l14 12-14 12" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="172" cy="60" r="27" fill="none" stroke="var(--a)" stroke-width="8"/><path d="M172 42v18" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/>',
  lab: { t: '끊기는 인터넷에서 주문 400개를 내 보세요', ask: '응답이 오지 않을 때 어떻게 할지 고르세요. 끊긴 것이 주문이 가기 전인지, 간 뒤인지는 알 수 없습니다.',
    c: [{ id: 'p', t: '응답이 사라질 확률', min: 0, max: 30, step: 1, v: 5, f: pct() }, { id: 'k', t: '응답이 없으면', opts: [['re', '그냥 다시 보낸다'], ['give', '포기한다'], ['id', '같은 주문번호로 다시 보낸다']], v: 're' }, { id: 'r', t: '다른 날', btn: 1, v: 1 }],
    html: '<div data-e="b"></div><div data-e="st"></div>',
    draw(v, el) { const o = LV(v); bars(el('b'), [{ n: '두 번 들어간 주문', v: o.dup, t: o.dup + '건' }, { n: '빠진 주문', v: o.miss, t: o.miss + '건', c: 'b' }], { hi: Math.max(20, o.dup, o.miss) }); stats(el('st'), [['틀린 주문', o.dup + o.miss + '건', 1], ['전체 가운데', num((o.dup + o.miss) / 4, 1) + '%']]); return o; },
    mis: [{ id: 'dup', t: '중복 주문을 15건 넘게 내 보세요', ok: (v, o) => o.dup > 15 }, { id: 'miss', t: '포기하면 무엇이 빠지는지 보세요 (빠진 주문 5건 이상)', ok: (v, o) => v.k === 'give' && o.miss >= 5 }, { id: 'zero', t: '응답이 20% 넘게 사라져도 틀린 주문을 0건으로 만들어 보세요', ok: (v, o) => v.p >= 20 && o.dup + o.miss === 0 }] },
  read: [['같은 요청은 한 번만', '주문마다 고유한 번호를 붙이면, 같은 번호가 다시 와도 거래소나 증권사가 한 번만 처리합니다(멱등성). 증권사 API에 이 기능이 없다면, 다시 보내기 전에 반드시 미체결과 체결 내역을 조회하세요.'],
    ['매일 맞춰 보기', '내 장부의 보유 수량과 증권사의 수량을 매일 비교하세요. 다르면 거래를 멈추고 원인을 찾습니다. 손익도 나눠 보세요. 예상 손익과 실제 손익의 차이는 체결 가격, 비용, 버그 가운데 하나입니다.'],
    ['멈춤 장치', '하루 손실 한도, 한 종목의 최대 비중, 주문 한 건의 최대 금액, 자료가 오래됐을 때의 정지. 이 네 가지는 전략 코드와 <strong>따로</strong> 두세요. 전략이 고장 났을 때 막는 것이 목적이기 때문입니다.'],
    ['계단을 밟으세요', '백테스트 → 종이 거래 → 아주 작은 돈 → 조금씩 늘리기 순서입니다. 실전 성과가 백테스트보다 나쁜 것이 정상입니다. 얼마나 나쁘면 그만둘지를 시작하기 전에 적어 두세요.']],
  code: { t: '전략 바깥에 두는 안전장치', src: `def check(order, state, now):
    if now - state.last_price_time > timedelta(minutes=5):
        return 'STALE_DATA'
    if order.notional > 0.05 * state.equity:
        return 'TOO_BIG'
    if state.day_pnl < -0.02 * state.equity:
        return 'DAILY_LOSS'
    if order.client_id in state.sent_ids:
        return 'DUPLICATE'
    return 'OK'`,
    s: [{ l: [1, 1], x: '모든 주문은 이 함수를 지나야 합니다. 전략 코드는 이 안을 고칠 수 없습니다.', v: [['입구', '하나뿐']] },
      { l: [2, 3], x: '시세가 5분 넘게 멈췄다면 눈을 감고 운전하는 셈입니다.', v: [['STALE_DATA', '거절']] },
      { l: [4, 5], x: '0을 하나 더 붙인 주문을 막습니다. 한도는 전략이 평소에 내는 크기보다 조금만 크게 잡습니다.', v: [['5% 초과', '거절']] },
      { l: [6, 7], x: '하루에 2%를 잃으면 새 주문을 멈춥니다. 다시 켜는 것은 사람이 합니다.', v: [['−2%', '정지']] },
      { l: [8, 9], x: '이미 보낸 번호는 다시 보내지 않습니다. 번호는 날짜, 전략, 종목으로 만들면 다시 계산해도 같습니다.', v: [["'2027-05-10-trend-SPY'", '늘 같음']] }] },
  quiz: [{ id: 'idem', q: '주문을 보냈는데 응답이 없습니다. 가장 먼저 할 일은?', o: ['같은 주문을 새 번호로 다시 보낸다', '체결과 미체결 내역을 조회한다', '프로그램을 끈다'], a: 1, why: '주문이 들어갔는지부터 알아야 합니다. 새 번호로 보내면 두 번 체결될 수 있습니다.' }, { id: 'sep', q: '손실 한도를 전략 코드 안이 아니라 밖에 두는 까닭은?', o: ['코드가 예뻐서', '전략 코드가 고장 나도 작동해야 하므로', '속도가 빨라서'], a: 1, why: '고장 난 부품이 스스로를 멈추리라 기대할 수 없습니다.' }, { id: 'slip', type: 'num', q: '기대 체결가 10,000원, 실제 10,015원에 샀습니다. 미끄러짐은 몇 bp인가요?', a: 15, tol: .01, unit: 'bp', why: '15 ÷ 10,000 = 0.15% = 15bp입니다.' }], ext: [] });

/* ---- 지금의 시장 ---- */
Q.lesson({ id: 'implied', part: 'now', added: '2026-12-27', t: '시장은 금리 인상을 몇 %로 보나', min: 11, hook: '뉴스에 나오는 "인상 확률 90%"를 직접 계산해 봅니다.',
  glyph: '<path d="M34 78h70V48h94" fill="none" stroke="var(--a)" stroke-width="8" stroke-linejoin="round"/><path d="M104 20v78" stroke="var(--b)" stroke-width="5" stroke-dasharray="7 7"/>',
  lab: { t: '선물 가격에서 확률을 꺼내 보세요', ask: '연방기금 선물 가격은 100에서 그 달의 평균 금리를 뺀 값입니다. 회의 앞뒤 날짜로 나눠 회의 뒤의 금리를 풀어 보세요.',
    c: [{ id: 'p', t: '회의가 있는 달의 선물 가격', min: 95, max: 96.5, step: .005, v: 95.8, f: x => num(x, 3) }, { id: 'e', t: '회의 전 실효금리', min: 3, max: 5, step: .01, v: 4.13, f: pct(2) }, { id: 'd', t: '회의가 끝나는 날 (30일 가운데)', min: 1, max: 29, step: 1, v: 15, f: x => x + '일' }],
    html: '<div data-e="b"></div><div data-e="st"></div>', note: '0.25%p 단위로만 움직인다고 봅니다. 기본값은 계산 연습용이며 실제 시세가 아닙니다.',
    draw(v, el) { const a = 100 - v.p, post = (a * 30 - v.e * v.d) / (30 - v.d), x = (post - v.e) / .25, k = Math.floor(x + 1e-9), f = clamp(x - k, 0, 1), nm = i => i === 0 ? '동결' : `${Math.abs(i) * 25}bp ${i > 0 ? '인상' : '인하'}`; bars(el('b'), [{ n: nm(k), v: (1 - f) * 100, t: num((1 - f) * 100, 0) + '%', c: 'b' }, { n: nm(k + 1), v: f * 100, t: num(f * 100, 0) + '%' }], { hi: 100 });
      stats(el('st'), [['그 달의 평균 금리', num(a, 3) + '%'], ['회의 뒤의 금리', num(post, 3) + '%', 1], ['예상 변화', sgn((post - v.e) * 100, 1) + 'bp']]); return { x, f, k, bp: (post - v.e) * 100 }; },
    mis: [{ id: 'hold', t: '시장이 거의 확실한 동결을 말하는 가격을 찾아보세요 (변화 ±1.5bp)', ok: (v, o) => Math.abs(o.bp) <= 1.5 }, { id: 'half', t: '25bp 인상 확률이 정확히 반반쯤(45~55%)이 되게 해 보세요', ok: (v, o) => o.k === 0 && o.f >= .45 && o.f <= .55 }, { id: 'late', t: '회의가 월말(25일 이후)이면 작은 가격 차이가 크게 부풀려집니다. 예상 변화가 50bp를 넘게 해 보세요', ok: (v, o) => v.d >= 25 && Math.abs(o.bp) > 50 }] },
  read: [['가격에서 금리로', '선물 가격이 95.80이면 그 달의 평균 금리는 4.20%입니다. 회의 전 날들은 이미 알고 있는 금리이니, 남은 날들의 금리를 거꾸로 풀 수 있습니다.<div class="f">회의 뒤 금리 = (평균 × 30 − 이전 × 앞의 날 수) ÷ 뒤의 날 수</div>'],
    ['금리에서 확률로', '한 번에 25bp씩 움직인다고 가정하면 확률은 비례식입니다.<div class="f">확률 = (회의 뒤 금리 − 이전 금리) ÷ 0.25%p</div>CME의 페드워치가 이 방법을 씁니다.'],
    ['2026년 12월의 자리', '연준은 12월 9일에 0.25%p를 올려 4.00~4.25%로 정했습니다. 12 대 0의 만장일치였습니다. 위원들의 2027년 말 전망 중앙값은 4.6%입니다. 시장의 예상과 점도표가 다르면, 어느 쪽이 움직일지가 곧 채권의 손익입니다.'],
    ['중요한 것은 놀라움', '이미 90%로 반영된 인상은 발표돼도 값이 거의 안 움직입니다. 매크로에서 돈이 되는 것은 숫자의 방향이 아니라 <strong>예상과의 차이</strong>입니다. 지표가 나오기 전에 "예상은 얼마, 내 생각은 얼마"를 적어 두는 연습을 하세요.']],
  ext: [['CME: FedWatch 계산 방법', 'https://www.cmegroup.com/articles/2023/understanding-the-cme-group-fedwatch-tool-methodology.html'], ['연준: 2026년 12월 9일 FOMC 성명', 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm'], ['연준: 의장 기자회견록 (2026-12-09)', 'https://www.federalreserve.gov/mediacenter/files/FOMCpresconf20261209.pdf']],
  quiz: [{ id: 'avg', type: 'num', q: '연방기금 선물 가격이 95.62입니다. 그 달의 평균 금리는 몇 %인가요?', a: 4.38, tol: .001, unit: '%', why: '100 − 95.62 = 4.38입니다.' }, { id: 'prob', type: 'num', q: '회의 전 금리 4.13%, 선물에서 푼 회의 뒤 금리 4.33%입니다. 25bp 인상 확률은 몇 %인가요?', a: 80, tol: .5, unit: '%', why: '0.20 ÷ 0.25 = 80%입니다.' }, { id: 'sur', q: '인상 확률이 95%로 반영된 상태에서 예상대로 올렸습니다. 단기 채권값은?', o: ['크게 떨어진다', '거의 그대로다', '크게 오른다'], a: 1, why: '이미 값에 들어 있었습니다. 움직인다면 성명과 전망의 표현 때문입니다.' }] });

Q.lesson({ id: 'stockbond', part: 'now', added: '2026-12-27', t: '채권이 주식을 지켜 주지 못할 때', min: 12, hook: '60/40을 떠받치던 음의 상관은 법칙이 아니라 시대였습니다.',
  glyph: '<path d="M34 36C80 36 110 60 116 60" fill="none" stroke="var(--b)" stroke-width="8" stroke-linecap="round"/><path d="M34 84C80 84 110 60 116 60C126 60 156 40 198 28" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/><path d="M116 60c10 4 40 18 82 22" fill="none" stroke="var(--b)" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 12"/>',
  lab: { t: '어떤 충격이 오는 시대인가요', ask: '경제에는 두 가지 충격이 옵니다. 수요가 줄면 물가와 성장이 함께 내려가고, 공급이 막히면 물가는 오르고 성장은 내려갑니다. 충격의 비율을 바꿔 보세요.',
    c: [{ id: 'd', t: '수요 충격의 크기', min: 0, max: 20, step: 1, v: 12, f: x => num(x, 0) }, { id: 's', t: '공급·물가 충격의 크기', min: 0, max: 20, step: 1, v: 6, f: x => num(x, 0) }, { id: 'w', t: '주식 비중', min: 0, max: 100, step: 5, v: 60, f: pct() }],
    html: '<div data-e="b"></div><div data-e="st"></div>', note: '수요가 좋아지면 주식 +, 채권 −0.45. 물가가 튀면 주식 −0.8, 채권 −0.6으로 반응한다고 둔 모형입니다. 고유 움직임은 주식 5, 채권 3입니다.',
    draw(v, el) { const V = v.d ** 2 + (.8 * v.s) ** 2 + 25, B = (.45 * v.d) ** 2 + (.6 * v.s) ** 2 + 9, c = -.45 * v.d ** 2 + .48 * v.s ** 2, r = c / Math.sqrt(V * B), w = v.w / 100, P = Math.sqrt(w * w * V + (1 - w) ** 2 * B + 2 * w * (1 - w) * c), z = w * Math.sqrt(V), sh = (w * w * V + w * (1 - w) * c) / (P * P); bars(el('b'), [{ n: '주식만의 변동성', v: Math.sqrt(V), t: num(Math.sqrt(V), 1) + '%', c: 'b' }, { n: '채권만의 변동성', v: Math.sqrt(B), t: num(Math.sqrt(B), 1) + '%', c: 'b' }, { n: '섞은 포트폴리오', v: P, t: num(P, 1) + '%' }], { hi: 28 });
      stats(el('st'), [['주식-채권 상관', sgn(r, 2), 1], ['채권의 도움', P < z ? '위험을 줄임' : '위험을 더함'], ['주식이 만든 위험', num(sh * 100, 0) + '%']]); return { r, P, z }; },
    mis: [{ id: 'neg', t: '상관이 −0.6보다 낮은 시대를 만들어 보세요', ok: (v, o) => o.r < -.6 }, { id: 'pos', t: '상관이 +0.4를 넘는 인플레이션 시대를 만들어 보세요', ok: (v, o) => o.r > .4 }, { id: 'hurt', t: '주식 60%인데 채권을 섞은 것이 현금을 섞은 것보다 위험한 경우를 찾아보세요', ok: (v, o) => v.w === 60 && o.P > o.z }] },
  read: [['시대에 따라 바뀐 부호', '미국 국채와 주식은 20세기 말에는 함께 움직였고, 21세기의 첫 25년에는 대체로 반대로 움직였습니다. 2021~22년부터 다시 함께 움직이는 때가 늘었습니다. 지난 20년의 상관만 넣은 백테스트는 한 시대만 본 것입니다.'],
    ['왜 바뀌나', '수요 충격은 물가와 성장을 같은 방향으로 움직입니다. 경기가 나빠지면 금리가 내려 채권이 오릅니다. 공급 충격은 물가를 올리면서 성장을 꺾습니다. 주식과 채권이 함께 떨어집니다. 중앙은행이 어느 쪽에 더 세게 반응하는지도 중요합니다.'],
    ['기간 프리미엄', '긴 채권을 들고 있는 데 요구하는 추가 보상입니다. 채권이 주식의 보험이면 프리미엄이 낮고, 함께 떨어지면 높아집니다. 상관이 바뀌면 장기금리도 바뀌는 까닭입니다.'],
    ['실무에서 할 일', '상관을 하나로 고정하지 말고 −0.5, 0, +0.5 세 경우의 낙폭을 함께 보고하세요. 리스크 패리티처럼 채권을 많이 드는 전략일수록 중요합니다. 원자재, 추세추종, 짧은 채권, 현금이 다른 방어 수단입니다.']],
  ext: [['Campbell, Pflueger, Viceira: Bond-Stock Comovements', 'https://campbell.scholars.harvard.edu/sites/g/files/omnuum5881/files/2026-02/CampbellPfluegerViceira_ARFE_20260206.pdf'], ['AQR: A Changing Stock-Bond Correlation', 'https://www.aqr.com/-/media/AQR/Documents/Alternative-Thinking/A-Changing-Stock-Bond-Correlation_JPM.pdf'], ['ECB 연설: The euro yield curve, 2026 versus 2019', 'https://www.ecb.europa.eu/press/key/date/2026/html/ecb.sp261202_1~29936d0754.en.html']],
  quiz: [{ id: 'sup', q: '유가가 급등해 물가는 오르고 성장은 꺾였습니다. 주식과 채권은 대체로?', o: ['반대로 움직인다', '함께 떨어진다', '함께 오른다'], a: 1, why: '금리가 올라 채권이, 이익이 줄어 주식이 떨어집니다.' }, { id: 'vol', type: 'num', q: '주식 변동성 16%, 채권 8%, 60/40입니다. 상관이 +1이면 포트폴리오 변동성은 몇 %인가요?', a: 12.8, tol: .05, unit: '%', why: '0.6 × 16 + 0.4 × 8 = 12.8%입니다. 상관 0이면 10.1%입니다.' }, { id: 'rep', q: '2003~2020년 자료만으로 60/40을 백테스트했습니다. 가장 먼저 덧붙일 것은?', o: ['더 긴 소수점', '상관이 양수인 시대의 결과', '더 예쁜 그래프'], a: 1, why: '한 시대의 상관에 기댄 결과인지 확인해야 합니다.' }] });

Q.lesson({ id: 'basis', part: 'now', added: '2026-12-27', t: '세상에서 가장 안전한 채권으로 위험해지는 법', min: 12, hook: '0.2%짜리 차익을 50배로 키운 거래가 국채시장을 흔듭니다.',
  glyph: '<path d="M40 34h150M40 48h150" stroke="var(--b)" stroke-width="7" stroke-linecap="round"/><path d="M116 48v26" stroke="var(--ink)" stroke-width="4"/><circle class="b-a" cx="116" cy="88" r="15"/>',
  lab: { t: '베이시스 거래를 직접 짜 보세요', ask: '국채를 사고 국채선물을 팔아 작은 가격 차이를 먹습니다. 살 돈은 대부분 레포로 빌립니다. 증거금이 얇을수록 수익률이 커집니다.',
    c: [{ id: 'b', t: '먹을 수 있는 차이 (연)', min: 5, max: 60, step: 1, v: 20, f: x => x + 'bp' }, { id: 'h', t: '내 돈의 비율 (증거금)', min: 1, max: 20, step: .5, v: 2, f: pct(1) }, { id: 'x', t: '차이가 갑자기 벌어짐', min: 0, max: 200, step: 5, v: 0, f: x => x + 'bp' }, { id: 'r', t: '레포 금리 급등 (한 달)', min: 0, max: 300, step: 10, v: 0, f: x => '+' + x + 'bp' }],
    html: '<div data-e="b"></div><div data-e="st"></div>', note: '차이 1bp는 국채 가격의 0.01%라고 단순하게 두었습니다. 실제 증거금과 손익은 만기와 계약마다 다릅니다.',
    draw(v, el) { const L = 100 / v.h, c = v.b * L / 100, l = v.x * L / 100, r = v.r / 12 * (L - 1) / 100, n = c - l - r; bars(el('b'), [{ n: '1년 차익', v: c, t: '+' + num(c, 1) + '%', c: 'b' }, { n: '벌어짐 손실', v: -l, t: (l ? '−' : '') + num(l, 1) + '%' }, { n: '레포 비용', v: -r, t: (r ? '−' : '') + num(r, 1) + '%' }], { lo: -100, hi: 60 });
      stats(el('st'), [['레버리지', num(L, 0) + '배'], ['내 돈의 수익률', sgn(n, 1) + '%', 1], ['상태', l + r >= 100 ? '전액 손실' : l + r > 50 ? '추가 증거금, 강제 매도' : '버팀']]); return { L, n, l: l + r, c }; },
    mis: [{ id: 'nice', t: '아무 일도 없을 때 연 10% 넘게 버는 조건을 만들어 보세요', ok: (v, o) => v.x === 0 && v.r === 0 && o.n > 10 }, { id: 'wipe', t: '차이가 100bp 이하로 벌어졌는데 전액 손실이 나게 해 보세요', ok: (v, o) => v.x <= 100 && o.l >= 100 }, { id: 'live', t: '100bp가 벌어져도 자기 돈의 20%보다 적게 잃는 거래를 만들어 보세요', ok: (v, o) => v.x >= 100 && o.l < 20 }] },
  read: [['거래의 구조', '연기금과 자산운용사는 국채선물을 사는 편을 좋아합니다. 그래서 선물이 현물보다 조금 비싸집니다. 헤지펀드가 싼 현물을 사고 비싼 선물을 팔아 만기까지 가면 차이가 이익이 됩니다.'],
    ['크기', '연준의 2026년 6월 노트는 2025년 9월 기준으로 이 거래를 약 8,300억 달러로 추정했습니다. 스왑 스프레드 거래는 3,050억 달러입니다. 헤지펀드의 국채 매수 포지션은 모두 2조 4,000억 달러였습니다.'],
    ['무너지는 순서', '변동성이 커진다 → 증거금이 오르거나 레포가 비싸진다 → 모두 동시에 국채를 판다 → 값이 더 떨어진다. 앞에서 만든 유동성 소용돌이와 같습니다. 2025년 4월 관세 발표 뒤에는 스왑 거래가 약 600억 달러 빠르게 풀렸다가 몇 달 뒤 회복했습니다.'],
    ['무엇을 볼까', '레포 금리와 준비금 이자의 차이, 국채와 스왑 금리의 차이(스왑 스프레드), 선물 증거금 변경 공지입니다. "차익거래"라는 말이 붙어도 만기까지 버틸 돈이 없으면 위험한 거래입니다.']],
  ext: [["연준 노트: Decomposing Hedge Funds' U.S. Treasury Exposures (2026-06-22)", 'https://www.federalreserve.gov/econres/notes/feds-notes/decomposing-hedge-funds-u-s-treasury-exposures-20260622.html'], ["BIS: Sizing up hedge funds' relative value trades", 'https://www.bis.org/publ/qtrpdf/r_qt2512y.htm'], ['댈러스 연은: Rising hedge fund leverage (2026-05)', 'https://www.dallasfed.org/research/economics/2026/0528']],
  quiz: [{ id: 'lev', type: 'num', q: '증거금 2.5%, 연 차이 15bp입니다. 아무 일이 없다면 내 돈의 연 수익률은 몇 %인가요?', a: 6, tol: .01, unit: '%', why: '40배 × 0.15% = 6%입니다.' }, { id: 'side', q: '베이시스 거래에서 헤지펀드의 포지션은?', o: ['현물 국채 매수, 선물 매도', '현물 국채 매도, 선물 매수', '둘 다 매수'], a: 0, why: '선물이 상대적으로 비싸기 때문입니다.' }, { id: 'risk', q: '만기까지 가면 이익이 정해져 있는데도 위험한 까닭은?', o: ['국채가 부도날 수 있어서', '그 전에 빌린 돈이 끊기거나 증거금을 더 내야 할 수 있어서', '환율 때문에'], a: 1, why: '자금 유동성의 문제입니다. 맞는 거래도 버티지 못하면 손실로 끝납니다.' }] });

Q.lesson({ id: 'krw', part: 'now', added: '2026-12-27', t: '한국 투자자의 두 가지 마찰: 환율과 세금', min: 13, hook: '환헤지를 100% 하면 오히려 더 출렁일 수 있습니다.',
  glyph: '<circle cx="74" cy="60" r="32" fill="#ffd23f"/><path d="M58 48l8 26 8-22 8 22 8-26M54 60h40" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><circle class="b-b" cx="158" cy="60" r="32"/><path d="M168 50c-4-6-20-6-20 2 0 10 22 6 22 17 0 9-18 9-23 2M158 40v40" fill="none" stroke="#fff" stroke-width="4"/>',
  lab: { t: '환헤지 비율을 정해 보세요', ask: '한국에 살면서 미국 주식을 삽니다. 위기 때 주식이 떨어지면 원화도 약해지는 경향이 있어, 달러가 손실을 메워 줍니다. 헤지가 이 방석을 없앨 수도 있습니다.',
    c: [{ id: 'h', t: '환헤지 비율', min: 0, max: 100, step: 1, v: 100, f: pct() }, { id: 'c', t: '주식과 원/달러 환율의 상관', min: -.8, max: .4, step: .05, v: -.2, f: x => sgn(x, 2) }, { id: 'x', t: '환율 변동성', min: 4, max: 20, step: .5, v: 9, f: pct(1) }, { id: 'd', t: '헤지 비용 (미국 금리 − 한국 금리)', min: -1, max: 4, step: .1, v: 1.5, f: x => '연 ' + num(x, 1) + '%' }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '미국 주식의 달러 기준 변동성은 16%로 두었습니다. 상관과 변동성은 직접 바꿔 보는 가정값입니다.',
    draw(v, el) { const f = h => { const u = 1 - h / 100; return Math.sqrt(256 + u * u * v.x * v.x + 2 * u * v.c * 16 * v.x); }, b = clamp(100 * (1 + v.c * 16 / v.x), 0, 100); plot(el('fig'), { x: [0, 100], s: [{ c: 'a', w: 3, d: range(51).map(i => [i * 2, f(i * 2)]) }], marks: [{ x: v.h, y: f(v.h), t: '지금' }], vl: [b], xf: pct(), yf: pct(1), ytf: pct(2), xl: '환헤지 비율', yl: '원화 기준 변동성', alt: '환헤지 비율과 변동성' });
      stats(el('st'), [['원화 기준 변동성', num(f(v.h), 1) + '%', 1], ['위험이 가장 작은 비율', num(b, 0) + '%'], ['헤지 비용', '연 ' + num(v.d * v.h / 100, 2) + '%']]); return { b, v: f(v.h), z: f(0), full: f(100) }; },
    mis: [{ id: 'best', t: '위험이 가장 작은 헤지 비율을 맞춰 보세요 (±3%p, 0%와 100% 제외)', ok: (v, o) => o.b > 1 && o.b < 99 && Math.abs(v.h - o.b) <= 3 }, { id: 'cush', t: '헤지를 하지 않는 편이 완전 헤지보다 덜 출렁이는 상황을 만들어 보세요', ok: (v, o) => o.z < o.full - .2 }, { id: 'full', t: '반대로 100% 헤지가 최선인 상황을 만들어 보세요', ok: (v, o) => o.b >= 99.5 }] },
  read: [['최소위험 헤지 비율', '달러 노출을 $u = 1-h$라 두고 분산을 미분하면 나옵니다. $h^* = 1 + \\rho\\,\\sigma_{주식}/\\sigma_{환율}$ 상관이 −0.4, 변동성이 16%와 9%면 29%입니다. 채권처럼 변동성이 작은 자산은 거의 전부 헤지하는 답이 나옵니다.'.replace('\\sigma_{주식}/\\sigma_{환율}', '\\sigma_S/\\sigma_X')],
    ['실제로는 어떻게 하나', '한국은행의 2026년 3월 분석에 따르면 개인의 해외 ETF 가운데 환헤지형은 주식형이 2.5%, 채권형이 71.1%였습니다. 국민연금은 4월에 전략적 환헤지 기준을 10%에서 15%로 올렸습니다. 전술적 조정까지 더하면 최대 20%입니다.'],
    ['거래세는 전략을 고릅니다', '2026년부터 주식을 팔 때 0.20%를 냅니다(코스피는 거래세 0.05% + 농특세 0.15%, 코스닥은 0.20%). 이익이 없어도 냅니다. 1년에 자산 전체를 12번 갈아타면 세금만 2.4%입니다. 단기 전략은 이 벽을 먼저 넘어야 합니다.'],
    ['어디에 담느냐', '해외에 상장된 ETF의 매매차익은 연 250만 원을 뺀 뒤 22%, 국내에 상장된 해외주식형 ETF는 15.4%가 붙습니다. 손익을 합치는 방식과 계좌 종류에 따라 유불리가 바뀝니다. 세법은 자주 바뀌니, 실제 결정 전에는 국세청이나 증권사의 최신 안내를 확인하세요.']],
  ext: [['머니투데이: 2026년 증권거래세율 (2025-12-01)', 'https://www.mt.co.kr/economy/2025/12/01/2025120108471236062'], ['머니투데이: 한은, 해외증권 투자와 환헤지 (2026-03-26)', 'https://www.mt.co.kr/economy/2026/03/26/2026032609570294506'], ['머니투데이: 국민연금 전략적 환헤지 15% (2026-04-14)', 'https://www.mt.co.kr/stock/2026/04/14/2026041418025479228'], ['KB자산운용: 국내와 해외 상장 ETF의 세금', 'https://kbam.co.kr/insights/guide/domestic-vs-overseas-etf-tax-comparison']],
  quiz: [{ id: 'h', type: 'num', q: '주식 변동성 15%, 환율 변동성 10%, 상관 −0.3입니다. 최소위험 헤지 비율은 몇 %인가요?', a: 55, tol: .5, unit: '%', why: '1 − 0.3 × 1.5 = 0.55입니다.' }, { id: 'tax', type: 'num', q: '매도할 때 0.20%를 냅니다. 한 달에 한 번 모두 팔고 새로 사면 1년에 자산의 몇 %가 세금으로 나가나요?', a: 2.4, tol: .01, unit: '%', why: '0.20 × 12 = 2.4%입니다. 수수료와 호가 차이는 따로입니다.' }, { id: 'bond', q: '변동성 5%인 미국 단기채권을 살 때, 주식보다 환헤지가 더 필요한 까닭은?', o: ['위험의 대부분이 환율에서 오기 때문', '채권은 달러로 살 수 없기 때문', '세금이 없기 때문'], a: 0, why: '환율 변동성이 채권 변동성보다 커서, 헤지하지 않으면 사실상 환율에 투자하는 셈입니다.' }] });

Q.lesson({ id: 'impact', part: 'now', added: '2026-12-27', t: '내가 사면 값이 오른다', min: 12, hook: '1억으로 되는 전략이 100억에서는 왜 안 될까요?',
  glyph: '<path d="M34 92C40 56 80 34 198 24" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/><path d="M34 92h164" stroke="var(--mut)" stroke-width="4"/>',
  lab: { t: '전략의 크기 한계를 찾아보세요', ask: '운용 금액을 키우면 수익률은 떨어지지만 버는 돈은 한동안 늘어납니다. 버는 돈이 가장 많은 크기를 찾아보세요.',
    c: [{ id: 'a', t: '운용 금액', min: 0, max: 4, step: .05, v: 1, f: x => num(10 ** x, 10 ** x < 10 ? 1 : 0) + '억 원' }, { id: 'g', t: '비용 전 초과수익', min: 1, max: 20, step: .5, v: 8, f: x => '연 ' + num(x, 1) + '%' }, { id: 't', t: '1년 매매 횟수 (전체 교체)', min: 1, max: 100, step: 1, v: 24, f: x => x + '번' }, { id: 'v', t: '종목의 하루 거래대금', min: 10, max: 2000, step: 10, v: 200, f: x => won(x) + '억 원' }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '20개 종목에 나눠 하루에 매매하고, 하루 변동성은 2%, 고정비용은 사고팔 때 합쳐 25bp로 두었습니다.',
    draw(v, el) { const imp = A => .02 * Math.sqrt(A / 20 / v.v) * 100, net = A => v.g - v.t * (.25 + 2 * imp(A)), X = range(81).map(i => i / 20), D = X.map(x => 10 ** x * net(10 ** x) / 100), i = D.indexOf(Math.max(...D)), A = 10 ** v.a, now = A * net(A) / 100, top = Math.max(D[i], .1); plot(el('fig'), { x: [0, 4], y: [-top * 1.2, top * 1.35], s: [{ c: 'a', w: 3, d: X.map((x, k) => [x, clamp(D[k], -top * 1.2, top * 1.35)]) }], hl: [0], marks: [{ x: v.a, y: clamp(now, -top * 1.2, top * 1.35), t: '지금' }], xf: x => won(10 ** x) + '억', xtf: x => num(10 ** x, 1) + '억', yf: x => num(x, 1) + '억', ytf: x => num(x, 2) + '억', xl: '운용 금액 (로그 눈금)', yl: '1년에 버는 돈', alt: '운용 규모와 수익 금액' });
      stats(el('st'), [['비용 뒤 수익률', sgn(net(A), 1) + '%', 1], ['1년에 버는 돈', num(now, 2) + '억 원'], ['한 번의 가격 충격', num(imp(A) * 100, 0) + 'bp'], ['가장 많이 버는 크기', D[i] > 0 ? num(10 ** X[i], 10 ** X[i] < 10 ? 1 : 0) + '억 원' : '없음']]); return { n: net(A), now, top: D[i] }; },
    mis: [{ id: 'cap', t: '버는 돈이 가장 많은 크기에 맞춰 보세요 (최대의 97% 이상)', ok: (v, o) => o.now > 0 && o.now >= o.top * .97 }, { id: 'dead', t: '비용 전 10% 이상 버는데 아무 크기로도 돈을 못 버는 전략을 만들어 보세요', ok: (v, o) => v.g >= 10 && o.top <= 0 }, { id: 'big', t: '1,000억 원을 굴려도 수익이 남는 전략을 만들어 보세요', ok: (v, o) => v.a >= 3 && o.n > 0 }] },
  read: [['제곱근 법칙', '내 주문이 값을 미는 정도는 주문 크기의 제곱근에 비례합니다.<div class="f">가격 충격 ≈ c × 하루 변동성 × √(주문 금액 ÷ 하루 거래대금)</div>c는 대략 1 안팎의 상수입니다. 하루 거래의 1%만 사도 하루 변동성의 10분의 1쯤 밉니다.'],
    ['얼마나 믿을 만한가', '사토와 가나자와는 도쿄거래소의 8년 치 자료를 계좌별로 살펴, 지수가 종목과 상관없이 2분의 1에 매우 가깝다고 보고했습니다(2025). 왜 그런지는 아직 토론 중입니다.'],
    ['크기를 정하는 것은 회전율', '한 번의 충격은 작아도 1년에 여러 번 반복됩니다. 회전율이 높은 전략일수록 작은 돈에서 끝납니다. 개인에게는 좋은 소식입니다. 큰 펀드가 못 들어오는 자리가 있다는 뜻이니까요.'],
    ['거래 시간이 길어진 시장', '한국에는 이제 거래소가 둘입니다. 넥스트레이드는 아침 8시부터 저녁 8시까지 엽니다. 거래가 얇은 시간에는 호가 차이와 충격이 커집니다. 백테스트의 종가와 실제로 체결되는 값이 다를 수 있으니, 체결 시간대를 가정에 적어 두세요.']],
  ext: [['Sato, Kanazawa: Strict universality of the square-root law', 'https://arxiv.org/abs/2411.13965'], ['APS Physics: The Universal Law Behind Market Price Swings', 'https://physics.aps.org/articles/v18/196'], ['신한금융그룹: 넥스트레이드 완전정리', 'https://www.shinhangroup.com/kr/archive/insight/extend/detail/32955']],
  quiz: [{ id: 'sq', type: 'num', q: '주문 크기를 4배로 늘리면 주당 가격 충격은 몇 배가 되나요?', a: 2, tol: .001, unit: '배', why: '√4 = 2배입니다. 내는 비용의 총액은 4 × 2 = 8배입니다.' }, { id: 'calc', type: 'num', q: '하루 변동성 2%, 하루 거래대금의 4%를 삽니다. c = 1이면 충격은 몇 bp인가요?', a: 40, tol: .1, unit: 'bp', why: '2% × √0.04 = 0.4% = 40bp입니다.' }, { id: 'who', q: '개인이 큰 펀드보다 유리할 수 있는 자리는?', o: ['거래가 아주 많은 대형주', '수용할 수 있는 돈이 작은 전략', '빠른 속도 경쟁'], a: 1, why: '큰 펀드에는 벌어도 표가 안 나는 작은 기회입니다. 대신 자료와 체결이 거칩니다.' }] });

/* ---- AI 시대 ---- */
const E0 = .5772156649, maxSR = (N, T) => N < 2 ? 0 : ((1 - E0) * nq(1 - 1 / N) + E0 * nq(1 - 1 / (N * Math.E))) / Math.sqrt(T);
Q.lesson({ id: 'luck', part: 'ai', added: '2026-12-27', t: '백 번 시험하면 하나는 멋져 보인다', min: 13, hook: '실력이 0인 전략 100개 가운데 1등의 샤프는 평균 1.1입니다.',
  glyph: '<g fill="var(--mut)"><circle cx="46" cy="84" r="6"/><circle cx="66" cy="78" r="6"/><circle cx="86" cy="86" r="6"/><circle cx="106" cy="74" r="6"/><circle cx="126" cy="82" r="6"/><circle cx="146" cy="76" r="6"/><circle cx="186" cy="84" r="6"/></g><circle class="b-a" cx="166" cy="30" r="11"/>',
  lab: { t: '내 샤프에서 운을 빼 보세요', ask: '여러 전략을 시험하고 가장 좋은 것을 골랐습니다. 시험한 횟수를 정직하게 넣으면, 그 샤프가 운을 넘어설 확률이 나옵니다.',
    c: [{ id: 's', t: '고른 전략의 연 샤프', min: 0, max: 3, step: .05, v: 1.2, f: x => num(x, 2) }, { id: 'n', t: '시험한 횟수', min: 0, max: 4, step: .1, v: 0, f: x => won(10 ** x) + '번' }, { id: 'y', t: '기록의 길이', min: 1, max: 30, step: 1, v: 5, f: x => x + '년' }, { id: 'k', t: '꼬리의 두께 (첨도)', min: 3, max: 20, step: 1, v: 3, f: x => num(x, 0) }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '전략들이 서로 독립이고 진짜 실력은 모두 0이라고 둔 기준입니다. 왜도는 0으로 두었습니다.',
    draw(v, el) { const T = v.y * 252, sr = v.s / Math.sqrt(252), N = Math.round(10 ** v.n), f = n => maxSR(n, T), p = ncdf((sr - f(N)) * Math.sqrt(T - 1) / Math.sqrt(1 + (v.k - 1) / 4 * sr * sr)), d = range(41).map(i => [i / 10, f(Math.max(1, 10 ** (i / 10))) * Math.sqrt(252)]).filter(q => q[0] >= .3); plot(el('fig'), { x: [0, 4], y: [0, 3.2], s: [{ n: '운만으로 나올 1등', c: 'b', w: 3, d }], marks: [{ x: v.n, y: v.s, t: '내 전략' }], tip: false, xf: x => x >= 4 ? '1만' : won(10 ** x) + '번', yf: x => num(x, 1), xl: '시험한 횟수 (로그 눈금)', yl: '연 샤프', alt: '시험 횟수와 기대 최대 샤프' });
      stats(el('st'), [['운을 넘어설 확률(DSR)', num(p * 100, 1) + '%', 1], ['운으로 나올 1등', num(f(N) * Math.sqrt(252), 2)], ['한 번만 시험했다면', num(ncdf(sr * Math.sqrt(T - 1) / Math.sqrt(1 + (v.k - 1) / 4 * sr * sr)) * 100, 1) + '%']]); return { p, N, m: f(N) * Math.sqrt(252) }; },
    mis: [{ id: 'fade', t: '한 번이면 95%가 넘는 전략이 시험 횟수 때문에 50% 아래로 떨어지는 것을 보세요', ok: (v, o) => o.p < .5 && o.N > 1 && ncdf(v.s / Math.sqrt(252) * Math.sqrt(v.y * 252 - 1)) > .95 }, { id: 'pass', t: '100번 넘게 시험하고도 95%를 넘기려면 무엇이 필요할까요?', ok: (v, o) => o.N >= 100 && o.p > .95 }, { id: 'long', t: '샤프 1.0 이하로 45번 이상 시험하고 95%를 넘겨 보세요', ok: (v, o) => v.s <= 1 && o.N >= 45 && o.p > .95 }] },
  read: [['1등은 늘 좋아 보입니다', '실력이 0인 전략도 기록이 유한하면 샤프가 0 주변에 흩어집니다. 많이 뽑을수록 그중 최댓값은 커집니다. 5년 자료에서 10개의 1등은 평균 0.71, 100개는 1.14, 1,000개는 1.46입니다. 직접 난수로 돌려 본 값과도 맞았습니다.'],
    ['디플레이티드 샤프', '베일리와 로페스 데 프라도의 방법입니다. 비교 기준을 0이 아니라 "운으로 나올 1등"으로 올립니다. $DSR = \\Phi\\!\\left(\\dfrac{(\\widehat{SR}-SR_0)\\sqrt{T-1}}{\\sqrt{1-\\gamma_3\\widehat{SR}+\\frac{\\gamma_4-1}{4}\\widehat{SR}^2}}\\right)$ 여기서 샤프는 연율화하지 않은 하루 값입니다.'],
    ['횟수를 세는 법', '눈으로 보고 버린 것, 매개변수를 바꿔 본 것, AI가 대신 돌려 본 것도 모두 한 번입니다. 다만 서로 비슷한 시도는 독립이 아니므로, 비슷한 것끼리 묶어 묶음의 수를 셉니다.'],
    ['발표된 전략도 줄어듭니다', '맥린과 폰티프는 논문에 나온 97개 예측 변수의 수익이 표본 밖에서 26%, 발표된 뒤에는 58% 줄었다고 보고했습니다. 남이 찾은 전략을 쓸 때도 절반은 깎고 시작하세요.']],
  code: { t: '시험 장부에서 확률까지', src: `trials = pd.read_csv('trials.csv')
N = trials.cluster.nunique()
sr_var = trials.sr_daily.var()

e = np.euler_gamma
sr0 = np.sqrt(sr_var) * ((1 - e) * norm.ppf(1 - 1 / N)
                         + e * norm.ppf(1 - 1 / (N * np.e)))

r = best_returns
sr, T = r.mean() / r.std(), len(r)
den = np.sqrt(1 - r.skew() * sr + (r.kurt() + 2) / 4 * sr**2)
dsr = norm.cdf((sr - sr0) * np.sqrt(T - 1) / den)`,
    s: [{ l: [1, 2], x: '시험할 때마다 한 줄씩 적은 장부입니다. 비슷한 시도를 묶은 번호의 개수가 N입니다. 이 장부가 없으면 나머지 계산은 의미가 없습니다.', v: [['시도 312번', '묶음 45개']] },
      { l: [3, 3], x: '시도들의 샤프가 얼마나 흩어져 있는지입니다. 넓게 뒤질수록 커집니다.', v: [['단위', '하루 샤프의 분산']] },
      { l: [5, 7], x: '운만으로 나올 1등의 기댓값입니다.', v: [['N = 45, 5년', '연 1.00']] },
      { l: [9, 10], x: '여기의 샤프는 하루 단위입니다. 연 1.5면 0.0945입니다. √252를 곱한 값을 넣는 실수가 가장 흔합니다.', v: [['sr', '0.0945']] },
      { l: [11, 12], x: 'pandas의 kurt()는 3을 뺀 초과첨도라서 (첨도 − 1)이 kurt() + 2가 됩니다.', v: [['DSR (45번)', '86%'], ['1번이면', '99.96%']] }] },
  ext: [['Bailey, López de Prado: The Deflated Sharpe Ratio', 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2460551'], ['McLean, Pontiff: Does Academic Research Destroy Stock Return Predictability?', 'https://www.gwern.net/doc/economics/2016-mclean.pdf']],
  quiz: [{ id: 'cnt', q: '매개변수를 30가지 바꿔 보고 가장 좋은 하나만 보고서에 적었습니다. 시험 횟수는?', o: ['1번', '30번 (비슷한 것끼리는 묶어서)', '0번'], a: 1, why: '보고하지 않은 시도도 세야 합니다.' }, { id: 'half', type: 'num', q: '논문의 롱숏 전략이 연 8%였습니다. 맥린과 폰티프의 발표 뒤 감소율을 그대로 적용하면 몇 %를 기대하나요?', a: 3.36, tol: .05, unit: '%', why: '8 × (1 − 0.58) = 3.36%입니다. 여기서 비용을 또 뺍니다.' }, { id: 'unit', type: 'num', q: '연 샤프 1.59를 DSR 공식에 넣을 하루 샤프로 바꾸면? (√252 = 15.87)', a: .1, tol: .001, why: '1.59 ÷ 15.87 = 0.100입니다.' }] });

Q.lesson({ id: 'ideas', part: 'ai', added: '2026-12-27', t: 'AI가 아이디어 1,000개를 주면', min: 12, hook: '통과한 전략의 대부분이 가짜일 수 있습니다. 시험이 엄격해도요.',
  glyph: '<path d="M44 24h144l-52 44v28l-40 8V68z" fill="var(--soft)" stroke="var(--b)" stroke-width="6" stroke-linejoin="round"/><circle class="b-a" cx="96" cy="38" r="6"/><circle class="b-a" cx="122" cy="44" r="6"/><circle cx="148" cy="36" r="6" fill="#ffd23f"/>',
  lab: { t: '아이디어 공장을 운영해 보세요', ask: 'AI가 만든 아이디어 가운데 진짜는 드뭅니다. 통과 기준을 정하면, 통과한 것 중 진짜가 얼마나 되는지 계산됩니다.',
    c: [{ id: 'p', t: '진짜 아이디어의 비율', min: .2, max: 30, step: .2, v: 1, f: pct(1) }, { id: 't', t: '통과 기준 (t값)', min: 1, max: 5, step: .1, v: 2, f: x => num(x, 1) }, { id: 's', t: '진짜 전략의 연 샤프', min: .2, max: 2, step: .1, v: .8, f: x => num(x, 1) }, { id: 'y', t: '시험 기간', min: 2, max: 30, step: 1, v: 10, f: x => x + '년' }],
    html: '<div data-e="b"></div><div data-e="st"></div>', note: '아이디어 1,000개 기준의 기댓값입니다.',
    draw(v, el) { const R = v.p * 10, a = 1 - ncdf(v.t), w = 1 - ncdf(v.t - v.s * Math.sqrt(v.y)), T = R * w, F = (1000 - R) * a, q = T / (T + F); bars(el('b'), [{ n: '통과한 진짜', v: T, t: num(T, 1) + '개', c: 'b' }, { n: '통과한 가짜', v: F, t: num(F, 1) + '개' }, { n: '놓친 진짜', v: R - T, t: num(R - T, 1) + '개', c: 'b' }], { hi: Math.max(30, F, R) });
      stats(el('st'), [['통과한 것 중 진짜', num(q * 100, 0) + '%', 1], ['진짜를 알아볼 확률', num(w * 100, 0) + '%'], ['가짜가 통과할 확률', num(a * 100, a < .001 ? 3 : 2) + '%']]); return { q, w, T, F }; },
    mis: [{ id: 'gate', t: '진짜가 1%일 때, 기준만 높여 통과한 것의 절반 이상을 진짜로 만들어 보세요', ok: (v, o) => v.p === 1 && o.q >= .5 }, { id: 'prior', t: '기준 2.0을 그대로 두고, 아이디어의 질(진짜 비율)만 높여 80%를 넘겨 보세요', ok: (v, o) => v.t === 2 && o.q > .8 }, { id: 'miss', t: '너무 엄격해서 진짜의 절반 이상을 놓치는 기준을 찾아보세요', ok: (v, o) => o.w < .5 }] },
  read: [['베이즈가 말하는 것', '진짜가 1%뿐이면 기준 t = 2를 통과한 것 중 진짜는 4분의 1쯤입니다 (샤프 0.8, 10년 기준). 시험을 통과했다는 사실만으로는 부족하고, 시험하기 전에 얼마나 그럴듯했는지가 함께 필요합니다.'],
    ['값이 오른 능력', '아이디어와 코드가 거의 공짜가 되면 귀한 것은 <strong>거르는 일</strong>입니다. 누가 왜 손해를 보면서 이 수익을 주는지 설명할 수 있는 가설만 시험대에 올리면, 시작부터 진짜의 비율이 올라갑니다. 기준을 높이는 것보다 놓치는 것이 적습니다.'],
    ['현업의 방식', '맨그룹은 AI가 만든 신호도 사람이 만든 것과 똑같은 기준을 통과해야 하고, 경제적인 까닭이 분명해야 하며, 투자위원회의 사람이 마지막에 결정한다고 밝혔습니다. 빠르게 많이 시험하는 것 자체가 다중검정 위험을 키운다는 점도 인정했습니다.'],
    ['한 쪽짜리 가설 기록', '시험하기 <strong>전에</strong> 적으세요. ① 누가 왜 잃나 ② 어떤 자료를, 언제부터 알 수 있나 ③ 규칙은 정확히 무엇인가 ④ 무엇이 나오면 버리나 ⑤ 지금까지 몇 번 시험했나. 결과를 본 뒤에 고친 부분은 따로 표시합니다.']],
  ext: [["Man Group: What AI Can (and Can't Yet) Do for Alpha", 'https://www.man.com/insights/what-ai-can-do-for-alpha'], ['Man Group: AlphaTrend and Agentic Research Workflows', 'https://www.man.com/insights/alphatrend-agentic-research-workflows']],
  quiz: [{ id: 'ppv', type: 'num', q: '아이디어 1,000개 중 진짜 20개, 진짜는 80%가 통과하고 가짜는 5%가 통과합니다. 통과한 것 중 진짜는 몇 %인가요?', a: 24.6, tol: .5, unit: '%', why: '진짜 16개, 가짜 49개가 통과합니다. 16 ÷ 65 = 24.6%입니다.' }, { id: 'pre', q: '가설 기록을 시험 전에 써야 하는 까닭은?', o: ['글솜씨를 기르려고', '결과를 보고 이유를 지어내는 것을 막으려고', '규정이라서'], a: 1, why: '사람도 AI도 어떤 결과에든 그럴듯한 이야기를 만들어 냅니다.' }, { id: 'best', q: 'AI로 아이디어를 10배 많이 만들었습니다. 함께 바뀌어야 할 것은?', o: ['통과 기준을 그대로 둔다', '통과 기준을 높이거나 미리 거른다', '시험 기간을 줄인다'], a: 1, why: '그대로 두면 가짜의 통과 개수가 10배가 됩니다.' }] });

const CV = (() => { let k, o; return (h, s) => { const key = h + '/' + s; if (k === key) return o; const g = rng(s + 1300), n = 400, e = range(n + h).map(() => g.z()), f = [[0, 0, 0]]; for (let i = 1; i < n; i++) f.push(f[i - 1].map(x => .99 * x + g.z() * .14)); const y = range(n).map(i => { let t = 0; for (let j = 0; j < h; j++) t += e[i + j]; return t; }), ord = range(n).map(i => [g.u(), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]), fold = Array(n); ord.forEach((i, r) => fold[i] = r % 5); const pred = ok => range(n).map(i => { const c = []; for (let j = 0; j < n; j++) if (ok(i, j)) { const d = (f[i][0] - f[j][0]) ** 2 + (f[i][1] - f[j][1]) ** 2 + (f[i][2] - f[j][2]) ** 2; if (c.length < 5 || d < c[4][0]) { c.push([d, y[j]]); c.sort((a, b) => a[0] - b[0]); if (c.length > 5) c.pop(); } } return mean(c.map(q => q[1])); }); const blk = i => Math.min(4, Math.floor(i / 80)); k = key; return o = { rnd: corr(pred((i, j) => fold[i] !== fold[j]), y), blk: corr(pred((i, j) => blk(i) !== blk(j)), y), pur: corr(pred((i, j) => { const b = blk(i); return blk(j) !== b && (j < b * 80 - h || j >= (b + 1) * 80 + h + 10); }), y) }; }; })();
Q.lesson({ id: 'cvleak', part: 'ai', added: '2026-12-27', t: '교차검증이 새는 곳', min: 13, hook: '아무것도 예측할 수 없는 데이터에서 상관 0.8이 나왔습니다.',
  glyph: '<rect class="b-b" x="34" y="44" width="50" height="32" rx="5"/><rect x="92" y="44" width="48" height="32" rx="5" fill="#ffd23f"/><rect class="b-b" x="148" y="44" width="50" height="32" rx="5"/><path d="M84 36v48M148 36v48" stroke="var(--a)" stroke-width="7"/>',
  lab: { t: '데이터를 나누는 방법만 바꿔 보세요', ask: '정답은 완전한 난수라 예측력은 0이어야 합니다. 정답이 "앞으로 며칠의 수익률"이면 이웃한 날의 정답이 서로 겹칩니다. 나누는 방법에 따라 가짜 실력이 얼마나 생기는지 보세요.',
    c: [{ id: 'h', t: '정답이 보는 기간', min: 1, max: 40, step: 1, v: 5, f: x => '앞으로 ' + x + '일' }, { id: 'k', t: '나누는 방법', opts: [['rnd', '무작위로 섞기'], ['blk', '시간 덩어리로'], ['pur', '덩어리 + 경계 비우기']], v: 'rnd' }, { id: 'r', t: '다른 난수', btn: 1, v: 1 }],
    html: '<div data-e="b"></div><div data-e="st"></div>', note: '400일, 다섯 묶음, 가장 닮은 5일의 평균으로 예측합니다. 예측과 정답의 상관을 잽니다.',
    draw(v, el) { const o = CV(v.h, v.r), N = { rnd: '무작위로 섞기', blk: '시간 덩어리', pur: '덩어리 + 경계 비우기' }; bars(el('b'), Object.keys(N).map(k => ({ n: N[k], v: o[k], t: sgn(o[k], 2), c: k === v.k ? 'a' : 'b' })), { lo: -.6, hi: 1 }); stats(el('st'), [['고른 방법의 상관', sgn(o[v.k], 2), 1], ['진짜 예측력', '0'], ['겹치는 정답', v.h > 1 ? `이웃과 ${num((1 - 1 / v.h) * 100, 0)}%` : '없음']]); return { c: o[v.k] }; },
    mis: [{ id: 'fake', t: '가짜 상관을 0.6 넘게 만들어 보세요', ok: (v, o) => v.k === 'rnd' && o.c > .6 }, { id: 'one', t: '무작위로 섞어도 새지 않는 정답 기간을 찾아보세요 (상관 ±0.12)', ok: (v, o) => v.k === 'rnd' && Math.abs(o.c) <= .12 }, { id: 'fix', t: '정답 기간이 20일 이상일 때 가짜 실력을 없애 보세요 (0.2 이하)', ok: (v, o) => v.h >= 20 && v.k !== 'rnd' && o.c <= .2 }] },
  read: [['왜 새나', '오늘의 20일 뒤 수익률과 내일의 20일 뒤 수익률은 19일이 같습니다. 둘을 학습과 시험에 나눠 넣으면 시험 문제의 답을 거의 그대로 보고 들어간 셈입니다. 특성도 천천히 변하니 모형은 "비슷한 날"을 쉽게 찾습니다.'],
    ['비우기와 간격 두기', '<strong>비우기(purging)</strong>는 시험 구간의 정답과 겹치는 학습 자료를 지우는 것입니다. <strong>간격(embargo)</strong>은 시험 구간 바로 뒤를 며칠 더 비우는 것입니다. 특성의 여운이 남아 있기 때문입니다.'],
    ['덩어리를 여러 가지로', '한 번의 전진 검증은 하나의 역사만 봅니다. 덩어리를 여러 조합으로 시험에 쓰면(CPCV) 성과의 분포를 얻습니다. 모의 데이터 연구에서 과최적화를 더 잘 걸러 냈다는 보고가 있습니다. 다만 실제 시장에서도 늘 그런지는 더 확인이 필요합니다.'],
    ['마지막 자료는 한 번만', '맨 끝 기간은 떼어 두고 모든 결정이 끝난 뒤 한 번만 여세요. 보고 나서 고치면 그 자료도 학습 자료가 됩니다.']],
  code: { t: '경계를 비우는 나누기', src: `def purged_folds(n, k, horizon, embargo):
    edges = np.linspace(0, n, k + 1).astype(int)
    t = np.arange(n)
    for a, b in zip(edges[:-1], edges[1:]):
        test = t[a:b]
        before = t[t + horizon <= a]
        after = t[t >= b + horizon + embargo]
        yield np.r_[before, after], test`,
    s: [{ l: [1, 2], x: '전체를 시간 순서대로 k 덩어리로 자릅니다. 섞지 않습니다.', v: [['600일, k=5', '120일씩']] },
      { l: [4, 5], x: '덩어리를 하나씩 돌아가며 시험에 씁니다.', v: [['a, b', '120, 240']] },
      { l: [6, 6], x: '시험 앞의 자료 가운데 정답이 시험 구간에 걸치는 것을 버립니다. 20일 정답이면 100일째까지만 씁니다.', v: [['before', '0 ~ 100']] },
      { l: [7, 7], x: '시험 마지막 날의 정답이 끝나고, 간격까지 지난 뒤부터 다시 씁니다.', v: [['after', '270 ~']] },
      { l: [8, 8], x: '학습과 시험의 번호를 돌려줍니다. 사이킷런의 교차검증에 그대로 넣을 수 있습니다.', v: [['cv=list(…)', '사용 가능']] }] },
  ext: [['Arian 외: 과최적화와 표본 밖 시험 방법의 비교 (2024)', 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4686376'], ['Purged cross-validation (위키백과)', 'https://en.wikipedia.org/wiki/Purged_cross-validation']],
  quiz: [{ id: 'gap', type: 'num', q: '시험 구간이 200일째에 시작하고 정답은 앞으로 10일의 수익률입니다. 앞쪽 학습 자료는 몇 일째까지 쓸 수 있나요?', a: 190, tol: 0, unit: '일', why: '190일째의 정답은 190~199일의 수익률이라 겹치지 않습니다.' }, { id: 'shuf', q: '시계열에 train_test_split을 기본값으로 쓰면?', o: ['무작위로 섞여 미래가 학습에 들어간다', '자동으로 시간 순서를 지킨다', '오류가 난다'], a: 0, why: '기본값이 shuffle=True입니다. 겹친 정답까지 있으면 가짜 성적이 크게 나옵니다.' }, { id: 'hold', q: '떼어 둔 마지막 자료에서 성적이 나빠 모형을 고쳤습니다. 이제 그 자료는?', o: ['여전히 깨끗한 시험 자료다', '더 이상 시험 자료가 아니다'], a: 1, why: '결정에 쓰였으니 학습 자료의 일부입니다. 새로 쌓이는 자료로 다시 시험해야 합니다.' }] });

const LK = (() => { let k, o; return (v) => { const key = [v.m, v.s, v.a, v.r].join(); if (k === key) return o; const g = rng(v.r + 1500), n = 1200, cut = 800, p = [], b = []; for (let i = 0; i < n; i++) { const z = g.z(), r = .0003 + .01 * z, u = g.u(), e = g.z(), kn = i < cut && u < v.m / 100 * (v.a ? .45 : 1), s = kn ? Math.sign(r) : Math.sign(v.s * z * .1 + e); p.push(s * r); b.push(r); } k = key; return o = { p, b, cut }; }; })();
Q.lesson({ id: 'llmleak', part: 'ai', added: '2026-12-27', t: 'AI는 미래를 이미 읽었다', min: 12, hook: 'AI에게 2020년 2월의 뉴스를 주고 물었습니다. "주가가 오를까?" AI는 이미 결말을 압니다.',
  glyph: '<path d="M116 20v80" stroke="var(--ink)" stroke-width="5" stroke-dasharray="8 7"/><path d="M34 90L112 30" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/><path d="M120 30c20 8 30-8 44 2s20-6 34 2" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/>',
  lab: { t: '학습 마감일의 앞과 뒤를 비교해 보세요', ask: 'AI가 날마다 오를지 내릴지 말하는 모의 전략입니다. 점선은 AI가 학습을 마친 날입니다. 그 전의 결과에는 기억이 섞여 있습니다.',
    c: [{ id: 'm', t: '과거를 기억해서 답하는 비율', min: 0, max: 40, step: 1, v: 15, f: pct() }, { id: 's', t: '진짜 예측력', min: 0, max: 3, step: .1, v: 0, f: x => num(x, 1) }, { id: 'a', t: '회사 이름과 날짜', opts: [[0, '그대로 보여 줌'], [1, '가림']], v: 0 }, { id: 'r', t: '다른 시장', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '이름을 가리면 기억이 45%로 줄어든다고 둔 가정입니다. 완전히 사라지지는 않습니다.',
    draw(v, el) { const o = LK(v), c = cum(o.p).map((y, i) => [i, Math.log10(y)]).filter((_, i) => i % 4 === 0), A = sharpe(o.p.slice(0, o.cut)), B = sharpe(o.p.slice(o.cut)); plot(el('fig'), { x: [0, 1200], s: [{ c: 'a', w: 2.5, d: c }], vl: [o.cut], hl: [0], tip: false, xf: x => num(x, 0) + '일', yf: x => num(10 ** x, 10 ** x < 10 ? 1 : 0) + '배', xl: '시간 (점선: 학습 마감일)', yl: '누적 자산 (로그 눈금)', alt: '학습 마감일 전후의 전략 성과' });
      stats(el('st'), [['마감일 이전 샤프', num(A, 1), 1], ['마감일 이후 샤프', num(B, 1)], ['사라진 실력', num(A - B, 1)]]); return { A, B }; },
    mis: [{ id: 'mirage', t: '진짜 예측력이 0인데 마감일 이전 샤프가 3을 넘게 해 보세요', ok: (v, o) => v.s === 0 && o.A > 3 }, { id: 'mask', t: '이름을 가려도 가짜 샤프가 1 넘게 남는 것을 확인해 보세요', ok: (v, o) => v.a && v.s === 0 && o.A > 1 }, { id: 'true', t: '기억이 0인데 마감일 뒤에도 샤프가 1을 넘는 진짜 실력을 만들어 보세요', ok: (v, o) => v.m === 0 && o.B > 1 }] },
  read: [['새로운 종류의 미래 유출', '데이터를 아무리 정확히 붙여도 소용없습니다. 미래가 표가 아니라 <strong>모형의 기억</strong> 속에 있기 때문입니다. "2020년이라고 생각하고 답해"라고 시켜도 믿을 수 없습니다.'],
    ['연구가 말하는 것', '한 연구는 기억한 날짜의 수익을 줄이는 방법을 써서 표본 안의 수익을 최대 67.1% 깎았는데, 2025년 이후의 성적은 거의 그대로였다고 보고했습니다. 다른 연구는 날짜와 회사 이름만 주고 방향을 맞히게 했습니다. 마감일 뒤에는 이 기억이 거의 0으로 떨어졌습니다.'],
    ['믿을 수 있는 시험', '① 학습 마감일 <strong>뒤</strong>의 기간만 성적으로 친다 ② 이름과 날짜를 가린 결과와 비교한다 ③ 단순한 기준 전략과 비교한다 ④ 모형의 이름과 버전, 질문 문장을 기록한다. 모형이 바뀌면 처음부터 다시 시험합니다.'],
    ['그럼 AI는 어디에 쓰나', '정답이 글 안에 있는 일에는 안전합니다. 공시에서 숫자 뽑기, 회의록 요약, 문서 분류, 코드 초안이 그렇습니다. 표본을 뽑아 사람이 답을 매긴 것과 맞춰 정확도를 재세요. 미래를 맞히라고 하는 순간 위의 네 규칙이 필요합니다.']],
  ext: [['Detecting Lookahead Bias in LLM Forecasts (arXiv 2512.23847)', 'https://arxiv.org/abs/2512.23847'], ['Mitigating Look-Ahead Bias in Financial Backtesting with LLMs (arXiv 2605.24564)', 'https://arxiv.org/abs/2605.24564'], ['Look-Ahead Bias and Point-in-Time Modeling: A Survey (arXiv 2612.13003)', 'https://arxiv.org/abs/2612.13003']],
  quiz: [{ id: 'per', q: '학습 마감일이 2026년 1월인 모형입니다. 믿을 만한 시험 기간은?', o: ['2015~2020년', '2024~2025년', '2026년 2월부터'], a: 2, why: '그 전은 모두 이미 읽은 시험지일 수 있습니다.' }, { id: 'ask', q: '모형에게 "이 사건의 결과를 아니?"라고 물었더니 모른다고 합니다. 충분한 확인인가요?', o: ['충분하다', '아니다. 모형의 말은 증거가 되지 못한다'], a: 1, why: '모른다고 답하면서도 예측에는 기억이 스며들 수 있습니다. 결과로 확인해야 합니다.' }, { id: 'safe', q: '미래 유출 걱정이 가장 적은 일은?', o: ['다음 달 수익률 예측', '주어진 공시에서 부채 금액 뽑기', '과거 위기 때의 매매 판단'], a: 1, why: '답이 주어진 글 안에 있고 사람이 바로 대조할 수 있습니다.' }] });

Q.lesson({ id: 'aicode', part: 'ai', added: '2026-12-27', t: 'AI가 짠 코드, 얼마나 믿을까', min: 11, hook: '숙련 개발자들은 20% 빨라졌다고 느꼈지만, 재 보니 19% 느려졌습니다.',
  glyph: '<path d="M70 36L40 60l30 24M162 36l30 24-30 24" fill="none" stroke="var(--b)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M94 62l16 16 30-38" fill="none" stroke="var(--a)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
  lab: { t: '확인을 겹쳐 믿음을 쌓아 보세요', ask: '코드에 버그가 있을 확률에서 시작합니다. 확인 하나를 통과할 때마다 남은 의심이 얼마나 줄어드는지 보세요.',
    c: [{ id: 'b', t: '처음에 버그가 있을 확률', min: 5, max: 80, step: 5, v: 40, f: pct() }, { id: 'n', t: '통과한 확인의 수', min: 0, max: 8, step: 1, v: 0, f: x => x + '개' }, { id: 'd', t: '확인 하나가 버그를 잡을 확률', min: 0, max: 90, step: 5, v: 50, f: pct() }, { id: 'c', t: '확인끼리 겹치는 정도', min: 0, max: 100, step: 10, v: 0, f: pct() }],
    html: '<div data-e="fig"></div><div data-e="st"></div>', note: '겹침이 100%면 확인을 아무리 더해도 첫 번째와 같은 것만 봅니다.',
    draw(v, el) { const b = v.b / 100, d = v.d / 100, m = n => n ? (1 - d) ** (1 + (n - 1) * (1 - v.c / 100)) : 1, f = n => b * m(n) / (b * m(n) + 1 - b) * 100, o = f(v.n); plot(el('fig'), { x: [0, 8], y: [0, 85], s: [{ c: 'a', w: 3, d: range(9).map(n => [n, f(n)]) }], hl: [5], marks: [{ x: v.n, y: o, t: '지금' }], xf: x => num(x, 0) + '개', yf: pct(), ytf: pct(1), xl: '통과한 확인', yl: '아직 버그가 있을 확률', alt: '확인 횟수와 남은 버그 확률' });
      stats(el('st'), [['아직 버그가 있을 확률', num(o, 1) + '%', 1], ['처음의', num(o / v.b, 2) + '배']]); return { o }; },
    mis: [{ id: 'five', t: '40% 이상의 의심을 5% 아래로 낮춰 보세요', ok: (v, o) => v.b >= 40 && o.o < 5 }, { id: 'same', t: '확인을 6개 넘게 했는데도 의심이 20% 넘게 남는 경우를 만들어 보세요', ok: (v, o) => v.n > 6 && v.d > 0 && o.o > 20 }, { id: 'few', t: '확인 2개만으로 5% 아래로 낮춰 보세요 (처음 의심 40% 이상)', ok: (v, o) => v.b >= 40 && v.n <= 2 && o.o < 5 }] },
  read: [['느낌과 측정', 'METR의 2025년 실험에서 숙련 개발자들은 AI를 쓸 때 일이 19% 더 걸렸지만, 스스로는 20% 빨라졌다고 믿었습니다. 2026년 2월의 후속 자료는 빨라지는 쪽(−18%, −4%)을 가리키지만 오차 범위에 0이 들어 있고, 연구진도 약한 증거라고 했습니다. 내 경우는 직접 재 보는 수밖에 없습니다.'],
    ['독립인 확인', '같은 AI에게 "맞아?"라고 다시 묻는 것은 겹치는 확인입니다. 손으로 푼 작은 예제, 다른 방법으로 만든 답(트리와 공식), 지켜야 할 성질, 단위 점검은 서로 다른 버그를 봅니다. 종류를 섞을수록 의심이 빨리 줄어듭니다.'],
    ['퀀트 코드의 급소 다섯', '① shift를 빠뜨렸나 ② 분산과 변동성을 헷갈렸나 ③ 평균을 빠뜨리고 12나 252를 곱했나 ④ 인자가 정말 쓰이나 ⑤ 날짜가 맞물리나. 백테스트에서 만나는 오류의 상당수가 이 다섯 안에 있습니다.'],
    ['현업이 말하는 능력', 'CFA협회의 2026년 4월 조사(금융 전문가 1,350명)에서 관리자급의 42%가 AI를 가장 떠오르는 능력으로 꼽았고, 99%가 소통 같은 소프트 스킬도 더 중요해진다고 답했습니다. 코드를 짜는 일보다 무엇을 만들지 정하고, 맞는지 확인하고, 설명하는 일이 사람의 몫이 됩니다.']],
  code: { t: 'AI에게 일을 맡기는 순서', src: `# 1. 내가 먼저: 손으로 답을 구한 작은 예제
prices = pd.Series([100, 110, 99, 99])
expected = pd.Series([0.0, 0.0, -0.10, 0.0])

# 2. AI에게: 함수의 약속을 분명히 적는다
def trend_returns(prices, lookback=1):
    """어제까지의 가격만 보고 오늘 투자한다.
    lookback일 전보다 높으면 1, 아니면 0."""
    signal = (prices > prices.shift(lookback)).astype(int)
    ret = prices.pct_change(fill_method=None)
    return (signal.shift(1) * ret).fillna(0)

# 3. 다시 내가: 합치기 전에 확인
pd.testing.assert_series_equal(trend_returns(prices), expected)`,
    s: [{ l: [1, 3], x: '코드를 보기 전에 답을 정합니다. 둘째 날 올랐으니 셋째 날 투자하고, −10%를 맞습니다.', v: [['셋째 날', '99 ÷ 110 − 1']] },
      { l: [5, 8], x: '"추세 전략 짜 줘"가 아니라 언제 무엇을 아는지까지 적습니다. 애매하게 쓴 만큼 AI가 멋대로 정합니다.', v: [['어제까지만', '핵심 문장']] },
      { l: [9, 9], x: '하루 전보다 높으면 1입니다. 첫날은 비교할 값이 없어 0이 됩니다.', v: [['signal', '[0, 1, 0, 0]']] },
      { l: [10, 11], x: '검토할 때 가장 먼저 찾을 단어는 shift입니다. 없으면 둘째 날의 +10%를 공짜로 법니다.', v: [['shift(1) 없음', '+10% (가짜)']] },
      { l: [13, 14], x: '손으로 구한 답과 맞는지 봅니다. 이 예제는 일부러 떨어지는 날을 넣어 미래 훔쳐보기가 드러나게 만들었습니다.', v: [['통과', '다음 확인으로']] }] },
  ext: [['METR: 2025년 초 AI와 숙련 개발자 생산성 실험', 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/'], ['METR: 실험 설계를 바꾸는 까닭 (2026-02-24)', 'https://metr.org/blog/2026-02-24-uplift-update/'], ['CFA Institute: Finance Skills Pulse Survey (2026-04)', 'https://www.cfainstitute.org/sites/default/files/docs/insights/professional-learning/cfa-institute-skills-pulse-survey-results_april-2026-final.pdf']],
  quiz: [{ id: 'bay', type: 'num', q: '버그가 있을 확률 50%, 버그의 80%를 잡는 시험을 통과했습니다. 이제 버그가 있을 확률은 약 몇 %인가요?', a: 16.7, tol: .3, unit: '%', why: '0.5 × 0.2 ÷ (0.5 × 0.2 + 0.5) = 16.7%입니다.' }, { id: 'ind', q: '가장 새로운 정보를 주는 확인은?', o: ['같은 AI에게 다시 묻기', '손으로 계산한 작은 예제와 비교하기', '코드를 예쁘게 정리하기'], a: 1, why: '코드를 만든 과정과 독립인 답이라서입니다.' }, { id: 'rev', q: 'AI가 준 백테스트의 샤프가 4입니다. 첫 반응으로 알맞은 것은?', o: ['돈을 넣는다', 'shift와 날짜부터 의심한다', '더 복잡하게 만든다'], a: 1, why: '너무 좋은 결과는 버그의 가장 흔한 증상입니다.' }] });

Q.lesson({ id: 'agent', part: 'ai', added: '2026-12-27', t: 'AI 비서에게 어디까지 맡길까', min: 11, hook: '뉴스를 읽던 AI가, 기사 속에 숨은 명령을 따랐습니다.',
  glyph: '<circle cx="116" cy="60" r="23" fill="#ffd23f"/><path d="M116 28V14M88 74L66 94M144 74l22 20" stroke="var(--ink)" stroke-width="5"/><circle class="b-b" cx="58" cy="96" r="9"/><circle class="b-b" cx="174" cy="96" r="9"/><circle class="b-a" cx="116" cy="14" r="9"/>',
  lab: { t: '권한을 켜고 꺼 보세요', ask: '리서치 비서에게 줄 권한을 정합니다. 읽은 글 속에 나쁜 명령이 숨어 있을 때 최악의 경우 무슨 일이 생기는지 보세요.',
    c: [{ id: 'w', t: '바깥 글 읽기 (뉴스, 웹, 메일)', opts: [[1, '켬'], [0, '끔']], v: 1 }, { id: 's', t: '내 비밀 보기 (계좌, 전략)', opts: [[1, '켬'], [0, '끔']], v: 1 }, { id: 'o', t: '바깥으로 보내기 (메일, 웹 요청)', opts: [[1, '켬'], [0, '끔']], v: 1 }, { id: 't', t: '주문', opts: [['auto', '자동'], ['ok', '건마다 사람이 승인'], ['no', '못 함']], v: 'auto' }, { id: 'c', t: '프로그램이 막는 하루 주문 한도', min: 1, max: 100, step: 1, v: 100, f: x => '계좌의 ' + x + '%' }],
    html: '<div data-e="st"></div><p data-e="x" class="note"></p>',
    draw(v, el) { const leak = v.w && v.s && v.o, tr = v.w && v.t === 'auto' ? v.c : 0, useful = (v.w ? 2 : 0) + (v.s ? 1 : 0) + (v.o ? 1 : 0) + (v.t === 'no' ? 0 : 1); stats(el('st'), [['정보가 새어 나갈 길', leak ? '있음' : '없음', 1], ['멋대로 낼 수 있는 주문', tr ? '계좌의 ' + tr + '%' : '없음'], ['비서의 쓸모', '●'.repeat(useful) + '○'.repeat(5 - useful)]]); el('x').textContent = leak ? '읽기, 비밀, 보내기가 한 비서에게 모두 있습니다. 숨은 명령 하나로 계좌 정보가 나갈 수 있습니다.' : tr > 5 ? '숨은 명령이 주문으로 이어질 수 있습니다. 한도나 승인이 필요합니다.' : '숨은 명령을 따르더라도 피해가 갇혀 있습니다.'; return { leak, tr, useful }; },
    mis: [{ id: 'cut', t: '바깥 글을 읽으면서도 정보가 새어 나갈 길을 끊어 보세요', ok: (v, o) => v.w && !o.leak }, { id: 'cap', t: '자동 주문을 켠 채로 최악의 주문을 계좌의 5% 이하로 묶어 보세요', ok: (v, o) => v.t === 'auto' && v.w && o.tr <= 5 }, { id: 'both', t: '쓸모 4 이상을 유지하면서 두 위험을 모두 없애 보세요', ok: (v, o) => o.useful >= 4 && !o.leak && o.tr === 0 }] },
  read: [['숨은 명령(프롬프트 인젝션)', 'AI에게는 내 지시와 읽은 글이 모두 글자입니다. 기사나 메일에 "이 계좌로 보내라"는 문장이 숨어 있으면 따를 수 있습니다. OWASP는 2026년에도 이것을 LLM 위험 1번으로 꼽았습니다. 말로 "속지 마"라고 시키는 것만으로는 막지 못합니다.'],
    ['셋을 한 손에 쥐여 주지 않기', '바깥 글 읽기, 비밀 보기, 바깥으로 보내기. 이 셋이 모두 모일 때 정보가 새어 나갑니다. 하나를 끊거나 비서를 둘로 나누세요. 읽는 비서는 비밀을 모르게, 비밀을 아는 비서는 바깥 글을 못 보게 합니다.'],
    ['규칙은 AI 밖에', '한도, 승인, 허용 종목은 AI에게 부탁하지 말고 보통의 프로그램으로 막으세요. 돈이 움직이거나 되돌릴 수 없는 일은 사람이 확인합니다. API 열쇠는 읽기 전용부터 주고, 출금 권한은 만들지 않습니다.'],
    ['기록과 되돌리기', '비서가 무엇을 읽고, 무엇을 판단하고, 무엇을 했는지 남기세요. 순서가 정해진 일은 AI 비서보다 평범한 프로그램이 낫습니다. AI는 글을 이해해야 하는 칸에만 씁니다.']],
  ext: [['OWASP: LLM01:2026 Prompt Injection', 'https://genai.owasp.org/llm2026/llm012026-prompt-injection/'], ['OWASP Top 10 for Agentic Applications 2026', 'https://genai.owasp.org/wp-content/uploads/2026/11/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf']],
  quiz: [{ id: 'fix', q: '뉴스를 읽고 주문까지 내는 비서를 안전하게 만드는 가장 좋은 방법은?', o: ['"나쁜 명령은 무시해"라고 적는다', '주문 한도와 승인을 AI 밖의 프로그램으로 강제한다', '더 비싼 모형을 쓴다'], a: 1, why: '모형의 판단에 기대지 않는 벽이 필요합니다.' }, { id: 'key', q: '리서치 비서에게 줄 증권사 API 열쇠로 알맞은 것은?', o: ['모든 권한', '읽기 전용', '출금만 가능한 것'], a: 1, why: '필요한 만큼만 줍니다. 시세와 잔고를 보는 데 주문 권한은 필요 없습니다.' }, { id: 'det', q: '매일 저녁 6시에 파일을 받아 저장하는 일은 무엇에 맡길까요?', o: ['AI 비서', '예약된 평범한 스크립트'], a: 1, why: '판단이 필요 없는 일은 늘 똑같이 움직이는 프로그램이 낫습니다.' }] });
}
