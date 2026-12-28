{
const pct = (d = 0) => x => num(x, d) + '%';
Q.part({ id: 'strategy', t: '전략을 만들고 의심하기', note: '분산하고, 비중을 정하고, 추세를 타고, 마지막에는 내 백테스트를 의심합니다.' });

const mult = (n, r) => Math.sqrt(n / ((n - 1) * r + 1));
Q.lesson({ id: 'diversify', part: 'strategy', added: '2026-12-27', t: '분산은 어디까지 통할까', min: 7, hook: '전략을 100개 모아도 상관이 높으면 2배도 안 좋아집니다.',
  glyph: range(5).map(i => `<circle class="${['b-a', 'b-b', 'b-ink', 'b-a', 'b-b'][i]}" cx="${52 + i * 32}" cy="${60 + (i % 2 ? -14 : 14)}" r="17"/>`).join(''),
  lab: { t: '작은 신호를 모아 큰 전략을 만드세요', ask: '모든 전략의 샤프가 같고 서로의 상관도 같다고 가정합니다.',
    c: [{ id: 'n', t: '전략 개수', min: 1, max: 200, step: 1, v: 10, f: x => x + '개' }, { id: 'r', t: '전략 사이의 상관 ρ', min: 0, max: 1, step: .05, v: .3, f: x => num(x, 2) }, { id: 's', t: '전략 하나의 샤프', min: .1, max: 1, step: .05, v: .3, f: x => num(x, 2) }],
    html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const N = range(200).map(i => i + 1), k = mult(v.n, v.r), lim = v.r ? 1 / Math.sqrt(v.r) : Infinity;
      plot(el('fig'), { x: [1, 200], y: [0, 15], s: [{ n: '상관 0', c: 'mut', dash: 1, d: N.map(n => [n, Math.sqrt(n)]) }, { n: '상관 ' + num(v.r, 2), c: 'a', w: 3, d: N.map(n => [n, mult(n, v.r)]) }], marks: [{ x: v.n, y: k, c: 'b', t: num(k, 2) + '배' }], xf: x => num(x, 0), yf: x => num(x, 0) + '배', ytf: x => num(x, 2) + '배', xl: '전략 개수', yl: '샤프가 커지는 배수', h: 300, alt: '분산 효과 곡선' });
      stats(el('st'), [['합친 샤프', num(k * v.s, 2), 1], ['배수', num(k, 2) + '배'], ['아무리 늘려도', lim === Infinity ? '끝이 없음' : '최대 ' + num(lim, 2) + '배']]); return { k, S: k * v.s }; },
    mis: [{ id: 'five', t: '상관 0에서 배수를 정확히 5배로 만들어 보세요', ok: (v, o) => v.r === 0 && v.n === 25 }, { id: 'wall', t: '전략 200개로도 2배를 못 넘는 상관을 찾아보세요', ok: (v, o) => v.n === 200 && o.k < 2 }, { id: 'one', t: '샤프 0.3짜리 전략을 모아 1.5를 넘겨 보세요', ok: (v, o) => v.s === .3 && o.S > 1.5 }] },
  read: [['분산 승수', '<div class="f">배수 = √( N / ((N−1)·ρ + 1) )</div>상관이 0이면 √N으로 끝없이 커집니다. 상관이 있으면 1/√ρ에서 벽을 만납니다.'],
    ['진짜 위험은 상관이 뛰는 날', '평소 상관 0.1로 계산한 전략도 위기에 0.7이 되면 승수가 무너집니다. 개수보다 서로 다른 이유로 버는지가 중요합니다.'],
    ['신호 하나보다 여러 시장', '신호 하나를 갈고닦아 샤프를 0.30에서 0.33으로 올리는 데는 많은 공이 듭니다. 상관 0.1인 시장 20개에 같은 신호를 쓰면 0.3 × 2.6으로 0.79가 됩니다. 추세 전략이 수십 개 시장을 함께 거래하는 까닭입니다.']],
  quiz: [{ id: 'lim', type: 'num', q: '상관이 0.25로 같다면 전략을 무한히 모아도 샤프는 최대 몇 배인가요?', a: 2, tol: .001, unit: '배', why: '1/√0.25 = 2배입니다.' }, { id: 'pick', q: '지금 전략과 샤프가 같다면 어떤 전략을 추가하는 게 좋을까요?', o: ['상관 0.9인 전략', '상관 0.1인 전략', '차이가 없다'], a: 1, why: '덜 닮은 전략일수록 합쳤을 때 위험이 더 많이 줄어듭니다.' }] });

const A = ['주식', '채권', '금'], R = [[1, .1, .1], [.1, 1, .2], [.1, .2, 1]];
const risk = (w, s) => { const c = i => w[i] * s[i] * range(3).reduce((a, j) => a + w[j] * s[j] * R[i][j], 0), x = range(3).map(c), t = x.reduce((a, b) => a + b); return x.map(q => q / t); };
const nm = w => { const t = w.reduce((a, b) => a + b); return w.map(x => x / t); };
const weigh = { ew: () => [1 / 3, 1 / 3, 1 / 3], iv: s => nm(s.map(x => 1 / x)), bug: s => nm(s.map(x => 1 / x / x)), rp: s => { let w = nm(s.map(x => 1 / x)); for (let i = 0; i < 300; i++) { const r = risk(w, s); w = nm(w.map((x, k) => x * Math.sqrt(1 / 3 / r[k]))); } return w; } };
Q.lesson({ id: 'riskparity', part: 'strategy', added: '2026-12-27', t: '돈이 아니라 위험을 나누기', min: 9, hook: '돈을 똑같이 나눴는데 위험은 한 자산이 거의 다 가져갑니다.',
  glyph: '<rect class="b-a" x="46" y="26" width="54" height="66" rx="6"/><rect class="b-b" x="104" y="46" width="42" height="46" rx="6"/><rect x="150" y="62" width="36" height="30" rx="6" fill="#ffd23f"/>',
  lab: { t: '위험을 고르게 나눠 보세요', ask: '자산 세 개의 변동성을 바꾸고 배분 방법을 골라 보세요. 상관은 0.1~0.2로 고정했습니다.',
    c: [{ id: 'k', t: '배분 방법', opts: [['ew', '동일비중'], ['iv', '역변동성'], ['rp', '리스크 패리티'], ['bug', '분산을 쓴 버그']], v: 'ew' }, ...A.map((t, i) => ({ id: 'v' + i, t: t + ' 변동성', min: 2, max: 40, step: 1, v: [18, 6, 14][i], f: pct() }))],
    html: '<h3>돈의 비중</h3><div data-e="w"></div><h3>위험의 비중</h3><div data-e="r"></div>',
    draw(v, el) { const s = [v.v0, v.v1, v.v2], w = weigh[v.k](s), r = risk(w, s), row = (x, c) => x.map((q, i) => ({ n: A[i], v: q * 100, c, t: num(q * 100, 1) + '%' })); bars(el('w'), row(w, 'a'), { hi: 100 }); bars(el('r'), row(r, 'b'), { hi: 100 }); return { w, r }; },
    mis: [{ id: 'eat', t: '동일비중에서 주식이 위험의 80% 넘게 차지하게 해 보세요', ok: (v, o) => v.k === 'ew' && o.r[0] > .8 }, { id: 'even', t: '세 자산의 위험을 똑같이 33.3%로 맞춰 보세요', ok: (v, o) => v.k !== 'ew' && o.r.every(x => Math.abs(x - 1 / 3) < .0005) }, { id: 'bug', t: '버그 버전에서 채권이 돈의 75%를 넘기는 것을 확인해 보세요', ok: (v, o) => v.k === 'bug' && o.w[1] > .75 }] },
  read: [['동일비중의 함정', '주식은 채권보다 몇 배 더 흔들립니다. 돈을 3분의 1씩 나눠도 포트폴리오의 운명은 주식이 정합니다.'],
    ['역변동성과 리스크 패리티', '역변동성은 덜 흔들리는 자산에 더 담습니다. 리스크 패리티는 상관까지 고려해 위험 기여도를 똑같이 맞춥니다. 상관이 모두 같으면 둘은 같은 답을 냅니다.'],
    ['아주 흔한 버그', '공분산행렬의 대각선은 변동성이 아니라 <strong>분산</strong>입니다. 여기에 제곱근을 씌우지 않고 역수를 취하는 실수가 흔합니다. 코드는 멈추지 않고, 안정적인 자산에 지나치게 쏠린 비중이 조용히 나옵니다.']],
  code: { t: '제곱근 하나의 차이', src: `spread = np.diag(cov)

wrong = 1 / spread
wrong = wrong / wrong.sum()

right = 1 / spread ** 0.5
right = right / right.sum()`,
    s: [{ l: [1, 1], x: 'diag는 공분산행렬의 대각선을 꺼냅니다. 변동성이 주식 18%, 채권 6%라면 나오는 값은 그 제곱인 분산입니다.', v: [['spread', '[0.0324, 0.0036]']] },
      { l: [3, 4], x: '분산의 역수를 쓰면 변동성 차이는 3배인데 비중 차이는 9배가 됩니다.', v: [['wrong', '[10%, 90%]']] },
      { l: [6, 7], x: '0.5제곱은 제곱근입니다. 진짜 변동성으로 나누니 비중 차이도 3배가 됩니다.', v: [['right', '[25%, 75%]']] }] },
  quiz: [{ id: 'iv', type: 'num', q: '변동성이 20%와 5%인 두 자산을 역변동성으로 나누면 20%짜리의 비중은 몇 %인가요?', a: 20, tol: .1, unit: '%', why: '1/20 대 1/5은 1 대 4이므로 20%입니다.' }, { id: 'fix', type: 'code', q: '분산을 변동성으로 고칩니다.  vol = ____(np.diag(cov))', a: ['np.sqrt', 'numpy.sqrt', 'sqrt'], why: '분산의 제곱근이 표준편차, 곧 변동성입니다.' }] });

const trend = (seed, k, n) => { const g = rng(seed), o = []; let d = 0; for (let i = 0; i < n; i++) { d = .985 * d + g.z() * .00035 * k; o.push(d + g.z() * .01); } return o; };
const tsm = (r, L) => { const c = [0]; r.forEach(x => c.push(c.at(-1) + x)); return r.map((x, i) => i < L ? 0 : Math.sign(c[i] - c[i - L]) * x); };
Q.lesson({ id: 'momentum', part: 'strategy', added: '2026-12-27', t: '추세에 올라타기', min: 9, hook: '지난 몇 달의 방향만 보고도 돈을 벌 수 있을까요?',
  glyph: '<path d="M36 88L82 66l18 10 40-34 14 10 40-32" fill="none" stroke="var(--a)" stroke-width="7" stroke-linejoin="round"/><path class="b-b" d="M202 12l-6 26-18-18z"/>',
  lab: { t: '돌아볼 기간을 정해 보세요', ask: '지난 기간에 올랐으면 사고, 내렸으면 팝니다. 추세가 없는 시장에서도 시험해 보세요.',
    c: [{ id: 'k', t: '추세의 세기', min: 0, max: 4, step: .5, v: 2, f: x => num(x, 1) }, { id: 'L', t: '돌아보는 기간', min: 5, max: 250, step: 5, v: 60, f: x => x + '일' }, { id: 'r', t: '다른 시장', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const r = trend(v.r, v.k, 1000), a = tsm(r, v.L), S = mean(range(60).map(i => sharpe(tsm(trend(500 + i, v.k, 1000), v.L).slice(v.L)))), P = x => { let c = 0; return [[0, 100], ...x.map((q, i) => [i + 1, 100 * Math.exp(c += q)])]; };
      plot(el('fig'), { x: [0, 1000], s: [{ n: '시장', c: 'mut', d: P(r) }, { n: '추세 전략', c: 'a', w: 2.5, d: P(a) }], hl: [100], xf: x => num(x, 0), yf: x => num(x, 0), xl: '일', yl: '100으로 시작한 모의 자산 (비용 전)', h: 300, alt: '시장과 추세 전략의 누적 성과' });
      stats(el('st'), [['이 시장의 샤프', num(sharpe(a.slice(v.L)), 2)], ['시장 60개 평균 샤프', num(S, 2), 1]]); return { S }; },
    mis: [{ id: 'none', t: '추세가 없는 시장에서 평균 샤프가 어떻게 되는지 보세요', ok: v => v.k === 0 }, { id: 'good', t: '60개 평균 샤프를 1 넘게 만들어 보세요', ok: (v, o) => o.S > 1 }, { id: 'long', t: '추세 세기 2에서 기간을 너무 길게 잡아 성과를 떨어뜨려 보세요 (200일 이상)', ok: v => v.k === 2 && v.L >= 200 }] },
  read: [['시계열 모멘텀', '다른 자산과 비교하지 않고 자기 과거만 봅니다. 추세가 이어지는 만큼 벌고, 방향이 자주 바뀌면 잃습니다.'],
    ['크게 움직일 때 강합니다', '위든 아래든 크게 가는 시장에서 이익이 납니다. 손익 모양이 옵션 스트래들과 닮아서, 주식이 무너지는 긴 하락장에서 버팀목이 되기도 합니다.'],
    ['한 시장의 성적표는 믿지 마세요', '다른 시장 버튼을 눌러 보면 같은 규칙도 결과가 크게 흔들립니다. 평균 샤프를 따로 보여 드린 이유입니다. 널리 알려진 규칙은 시간이 지나며 약해지는 경우도 많습니다.']],
  code: { t: '신호를 하루 늦추기', src: `past = prices.pct_change(60)
signal = np.sign(past)

ret = signal.shift(1) * prices.pct_change()`,
    s: [{ l: [1, 1], x: '60일 전과 비교한 수익률입니다.', v: [['100 → 108', '+8%']] },
      { l: [2, 2], x: 'sign은 부호만 남깁니다. 올랐으면 사고 내렸으면 팝니다.', v: [['signal', '+1']] },
      { l: [4, 4], x: '오늘 종가로 만든 신호는 내일부터 쓸 수 있습니다. shift(1)이 백테스트를 정직하게 만듭니다.', v: [['오늘 신호', '내일 수익률에 곱함']] }] },
  quiz: [{ id: 'lag', type: 'code', q: '오늘 신호를 내일 수익률에 적용합니다.  signal.____ * returns', a: ['shift(1)', 'shift()', '.shift(1)'], why: '한 칸 밀지 않으면 이미 지나간 오늘 수익을 가져가게 됩니다.' }, { id: 'when', q: '추세추종이 가장 힘든 시장은?', o: ['길게 오르는 시장', '길게 내리는 시장', '방향이 자주 뒤집히는 시장'], a: 2, why: '사면 내리고 팔면 오르는 일이 반복됩니다.' }] });

Q.lesson({ id: 'traps', part: 'strategy', added: '2026-12-27', t: '내 백테스트를 의심하기', min: 11, hook: '동전 던지기 전략 100개 중 1등은 천재처럼 보입니다.',
  glyph: '<path d="M36 84L74 66 104 52 128 24" fill="none" stroke="var(--b)" stroke-width="7" stroke-linejoin="round"/><path d="M128 24l22 26 20-6 26 30" fill="none" stroke="var(--mut)" stroke-width="7" stroke-linejoin="round"/><path d="M128 14v82" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 6"/>',
  lab: { t: '우연 속에서 1등을 뽑아 보세요', ask: '실력이 전혀 없는 전략들입니다. 앞 2년 성적으로 1등을 뽑고, 뒤 2년을 지켜봅니다.',
    c: [{ id: 'n', t: '시험한 전략 수', min: 1, max: 300, step: 1, v: 1, f: x => x + '개' }, { id: 'r', t: '다시 뽑기', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(v.r + 900); let best = -9, B; for (let k = 0; k < v.n; k++) { const r = range(1008).map(() => g.z() * .006), s = sharpe(r.slice(0, 504)); if (s > best) { best = s; B = r; } }
      const c = cum(B).map((x, i) => [i / 252, x * 100]), out = sharpe(B.slice(504));
      plot(el('fig'), { x: [0, 4], s: [{ n: '1등을 뽑은 기간', c: 'b', w: 2.5, d: c.slice(0, 505) }, { n: '뽑은 뒤', c: 'a', w: 2.5, d: c.slice(504) }], hl: [100], vl: [2], tip: false, xf: x => num(x, 0) + '년', yf: x => num(x, 0), yl: '100으로 시작한 모의 자산', h: 290, alt: '1등 전략의 앞뒤 성과' });
      stats(el('st'), [['뽑을 때 샤프', num(best, 2), 1], ['뽑은 뒤 샤프', num(out, 2)]]); return { best, out }; },
    mis: [{ id: 'star', t: '실력 0에서 샤프 1.5가 넘는 스타를 뽑아 보세요', ok: (v, o) => o.best > 1.5 }, { id: 'fall', t: '그 스타가 뒤 2년에 마이너스가 되는 경우를 찾아보세요', ok: (v, o) => o.best > 1.5 && o.out < 0 }] },
  read: [['고르는 순간 부풀려집니다', '많이 시험할수록 우연히 좋은 결과가 섞입니다. 파라미터를 고른 기간과 성적을 매기는 기간을 반드시 나누세요. 몇 개를 시험했는지도 함께 적어 두세요.'],
    ['하루만 늦어도', '신호의 힘이 하루마다 절반으로 준다고 해 봅시다. 다음 날 체결하면 샤프가 1.0인 전략입니다.<div data-static="tail"></div>신호를 낸 날의 수익까지 가져가면 두 배로 부풀지만, 이미 지나간 값이라 살 수 없습니다. 이틀만 늦어도 절반이 사라집니다.'],
    ['조금만 불리하게 체결돼도', '비용 전 연수익 12%, 변동성 8%이고 1년에 200번 매매하는 전략을 계산해 보면 이렇습니다.<div data-static="tick"></div>2bp는 1만 원에 2원입니다. 자주 거래하는 전략은 비용이 곧 성적입니다.']],
  st: { tail: [['신호 낸 날 (반칙)', 2, 'mut'], ['다음 날', 1, 'a'], ['이틀 뒤', .5, 'b'], ['사흘 뒤', .25, 'b']].map(([n, v, c]) => ({ n, v, c, t: num(v, 2) })), tick: [0, 2, 4, 6, 8].map(k => ({ n: k ? '한 번에 ' + k + 'bp' : '비용 없음', v: (12 - 2 * k) / 8, t: num((12 - 2 * k) / 8, 2), c: 12 - 2 * k > 0 ? 'a' : 'b' })) },
  quiz: [{ id: 'many', q: '파라미터 200개를 시험해 샤프 2짜리를 찾았습니다. 다음에 할 일은?', o: ['바로 실전에 넣는다', '고를 때 쓰지 않은 기간에서 다시 시험한다', '샤프 3이 나올 때까지 더 찾는다'], a: 1, why: '200개 중 1등은 실력이 없어도 좋아 보일 수 있습니다.' }, { id: 'cost', q: '백테스팅 엔진에서 cost 값을 바꿔도 결과가 같았습니다. 가장 의심되는 것은?', o: ['거래가 없었다', '넘긴 값이 실제 계산에 전달되지 않는다', '비용은 원래 영향이 없다'], a: 1, why: '함수 안에서 기본값으로 덮이거나, 비용 계산 함수에 넘기는 것을 빠뜨리는 일이 흔합니다.' }, { id: 'delay', q: '체결을 하루 늦췄더니 전략 성과가 사라졌습니다. 무엇을 뜻하나요?', o: ['빠른 체결이 성과의 핵심이다', '전략이 매우 튼튼하다', '데이터가 부족하다'], a: 0, why: '현실에서 그 속도로 체결할 수 있는지부터 확인해야 합니다.' }] });
}
