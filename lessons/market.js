{
const pct = (d = 0) => x => num(x, d) + '%';
Q.part({ id: 'market', t: '시장은 어떻게 움직이나', note: '수익률의 버릇을 눈으로 익히고, 그 버릇을 식으로 옮깁니다.' });

const fake = (seed, real) => { const g = rng(seed), o = []; let h = 1; const df = 5;
  for (let i = 0; i < 1000; i++) { if (!real) { o.push(g.z() * .012); continue; }
    let c = 0; for (let k = 0; k < df; k++) c += g.z() ** 2; const e = g.z() / Math.sqrt(c / df) * Math.sqrt((df - 2) / df);
    o.push(.012 * Math.sqrt(h) * e); h = .03 + .11 * h * e * e + .86 * h; } return o; };
const kurt = a => { const m = mean(a), s = mean(a.map(x => (x - m) ** 2)); return mean(a.map(x => (x - m) ** 4)) / s / s - 3; };
const ac = a => { const m = mean(a); let u = 0, d = 0; a.forEach((x, i) => { d += (x - m) ** 2; if (i) u += (x - m) * (a[i - 1] - m); }); return u / d; };

Q.lesson({ id: 'facts', part: 'market', added: '2026-12-27', t: '진짜 시장 알아맞히기', min: 8, hook: '둘 중 하나는 순수한 우연입니다. 시장을 닮은 쪽을 고를 수 있나요?',
  glyph: '<path d="M34 60' + range(40).map(i => `l4 ${(i % 2 ? 1 : -1) * (i > 14 && i < 26 ? 34 - Math.abs(i - 20) * 2 : 8) * (i ? 1 : .5)}`).join('') + '" fill="none" stroke="var(--a)" stroke-width="3.500" stroke-linejoin="round"/>',
  lab: { t: '어느 쪽이 시장을 닮았나요?', ask: '둘 다 1,000일 치 모의 수익률입니다. 고르면 정답과 통계가 나타납니다.',
    c: [{ id: 'p', t: '시장을 닮은 쪽', opts: [[1, '위쪽'], [2, '아래쪽']], v: 0 }, { id: 'r', t: '다음 문제', btn: 1, v: 1, clear: 'p' }],
    html: '<div data-e="f1"></div><div data-e="f2"></div><div data-e="st"></div>', mem: { win: 0, seen: 0 },
    draw(v, el) { const real = rng(v.r + 77).u() < .5 ? 1 : 2, S = [1, 2].map(i => fake(v.r * 10 + i, i === real)), M = Math.max(...S.flat().map(Math.abs)) * 105;
      S.forEach((s, i) => plot(el('f' + (i + 1)), { x: [0, 1000], y: [-M, M], s: [{ c: v.p ? (i + 1 === real ? 'b' : 'mut') : 'a', w: 1, d: s.map((x, k) => [k, x * 100]) }], yf: pct(), ytf: pct(2), xl: '일', yl: (i ? '아래쪽' : '위쪽') + ' 일별 수익률', h: 180, alt: '모의 수익률' }));
      const m = this.mem; if (v.p && m.seen !== v.r) { m.seen = v.r; m.win = v.p === real ? m.win + 1 : 0; }
      if (v.p) { const k = S[real - 1], n = S[2 - real]; stats(el('st'), [[v.p === real ? '정답' : '아쉬워요', real === 1 ? '위쪽' : '아래쪽', 1], ['초과첨도 (시장형 / 우연)', num(kurt(k), 1) + ' / ' + num(kurt(n), 1)], ['가장 큰 하루', num(Math.max(...k.map(Math.abs)) * 100, 1) + '% / ' + num(Math.max(...n.map(Math.abs)) * 100, 1) + '%'], ['연속 정답', m.win + '번']]); } else el('st').innerHTML = '<p class="note">크게 흔들리는 날이 몰려 있는지, 유난히 튀는 날이 있는지 보세요.</p>';
      return { win: m.win }; },
    mis: [{ id: 'one', t: '한 번 맞혀 보세요', ok: (v, o) => o.win >= 1 }, { id: 'three', t: '세 번 연속으로 맞혀 보세요', ok: (v, o) => o.win >= 3 }] },
  read: [['방향은 어렵고, 크기는 보입니다', '어제 올랐다고 오늘 오르지는 않습니다. 하지만 어제 크게 흔들렸다면 오늘도 흔들릴 가능성이 큽니다. 이것이 변동성 군집입니다.'],
    ['꼬리가 두껍습니다', '수익률이 정규분포라면 표준편차의 4배를 넘는 날은 23년(약 5,800일)에 0.4일입니다. 자유도 4인 t분포라면 28일입니다. 실제 주가지수는 뒤쪽에 훨씬 가깝습니다.'],
    ['그래서 무엇이 달라지나', '정규분포로 잰 위험은 최악의 날을 과소평가합니다. 자유도 4인 t분포에서는 100일에 하루 넘는 선이 표준편차의 2.6배인데, 그 선을 넘은 날의 평균 손실은 3.7배입니다. 정규분포라면 2.3배와 2.7배입니다.']],
  code: { t: '방향과 크기의 자기상관', src: `r = np.log(prices / prices.shift(1))

r.corr(r.shift(1))
r.abs().corr(r.abs().shift(1))`,
    s: [{ l: [1, 1], x: '오늘 가격을 어제 가격으로 나누고 로그를 씌운 것이 로그 수익률입니다. 여러 날을 그냥 더할 수 있어 편리합니다.', v: [['100 → 101', num(Math.log(1.01), 5)]] },
      { l: [3, 3], x: '오늘과 어제의 상관입니다. 대개 0에 가깝습니다. 방향을 맞히기 어렵다는 뜻입니다.', v: [['모의 시장 1개', num(ac(fake(11, true)), 2)]] },
      { l: [4, 4], x: 'abs로 부호를 떼면 크기만 남습니다. 크기의 자기상관은 더 큰 양수로 나타납니다.', v: [['모의 시장 1개', num(ac(fake(11, true).map(Math.abs)), 2)]] }] },
  quiz: [{ id: 'clus', q: '변동성 군집의 뜻으로 맞는 것은?', o: ['오른 다음 날은 또 오른다', '크게 흔들린 뒤에는 크게 흔들리기 쉽다', '모든 종목의 변동성이 같다'], a: 1, why: '방향이 아니라 크기가 이어집니다. 변동성 타기팅이 통하는 근거입니다.' },
    { id: 'kurt', q: '초과첨도가 크면 어떤 뜻인가요?', o: ['평균 수익이 높다', '극단적인 날이 정규분포보다 잦다', '수익률이 한쪽으로만 치우친다'], a: 1, why: '한쪽으로 치우친 정도는 왜도입니다.' }] });

const Y0 = [4.3, 4.2, 4.0, 3.8, 3.8, 3.9, 4.0, 4.2, 4.6, 4.6], TN = ['3개월', '6개월', '1년', '2년', '3년', '5년', '7년', '10년', '20년', '30년'],
  LD = [range(10).map(() => 1 / Math.sqrt(10)), range(10).map(i => (i - 4.5) / Math.sqrt(82.5)), range(10).map(i => (8.25 - (i - 4.5) ** 2) / Math.sqrt(528))];
Q.lesson({ id: 'pca', part: 'market', added: '2026-12-27', t: '금리 곡선의 손잡이 셋', min: 8, hook: '만기 10개가 움직이는데, 손잡이는 사실 3개뿐입니다.',
  glyph: '<path d="M38 80C70 40 120 34 196 30" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/>' + [70, 116, 162].map((x, i) => `<path d="M${x} 48v50" stroke="var(--mut)" stroke-width="4"/><circle class="${i === 1 ? 'b-b' : 'b-ink'}" cx="${x}" cy="${[86, 66, 78][i]}" r="9"/>`).join(''),
  lab: { t: '손잡이를 돌려 곡선을 빚어 보세요', ask: '수준, 기울기, 곡률을 가장 단순한 모양(일정한 값, 직선, 포물선)으로 만든 손잡이입니다. 실제 PCA에서도 비슷한 모양이 나옵니다. 출발 곡선은 예시입니다.',
    c: [['l', '수준'], ['s', '기울기'], ['u', '곡률']].map(([id, t]) => ({ id, t, min: -6, max: 6, step: .2, v: 0, f: x => sgn(x, 1) })),
    draw(v, el) { const y = Y0.map((b, i) => b + v.l * LD[0][i] + v.s * LD[1][i] + v.u * LD[2][i]);
      plot(el('fig'), { x: [0, 9], y: [-1, 9], xt: range(10), s: [{ n: '출발 곡선', c: 'mut', dash: 1, d: Y0.map((q, i) => [i, q]) }, { n: '지금 곡선', c: 'a', w: 3, d: y.map((q, i) => [i, q]) }], xf: i => el('fig').clientWidth < 560 && i % 3 ? '' : TN[Math.round(i)] || '', xtf: i => TN[Math.round(i)], yf: pct(), ytf: pct(2), xl: '만기', yl: '국채 금리', h: 310, hl: [0], alt: '국채 수익률곡선' }); return { y }; },
    mis: [{ id: 'par', t: '수준 손잡이만 써서 10년 금리를 5% 위로 올려 보세요', ok: (v, o) => !v.s && !v.u && o.y[7] > 5 }, { id: 'inv', t: '3개월 금리가 10년보다 1%p 넘게 높은 역전 곡선을 만들어 보세요', ok: (v, o) => o.y[0] - o.y[7] > 1 }, { id: 'hump', t: '3년 금리가 양 끝보다 0.5%p 넘게 높은 언덕을 만들어 보세요', ok: (v, o) => o.y[4] - Math.max(o.y[0], o.y[9]) > .5 }] },
  read: [['주성분분석(PCA)이 하는 일', '함께 움직이는 변수 여러 개를 서로 겹치지 않는 몇 개의 방향으로 다시 정리합니다. 많이 설명하는 방향부터 차례로 나옵니다.'],
    ['세 방향의 이름', '모두 같은 쪽으로 가면 수준, 장단기가 반대로 가면 기울기, 가운데만 불룩해지면 곡률입니다. 국채 금리에서는 이 셋이 움직임의 거의 전부를 설명한다는 것이 1991년 리터먼과 샤인크만의 연구 뒤로 널리 확인된 사실입니다.'],
    ['금리로 구할까, 변화로 구할까', '금리 수준 자체로 구하면 오래 이어진 오르내림이 첫 요인에 몰려 수준의 몫이 더 커 보입니다. 헤지처럼 하루 위험을 볼 때는 하루하루의 금리 변화로 구하는 편이 맞습니다.']],
  code: { t: '손잡이를 찾고 곡선을 되살리기', src: `move = yields.diff().dropna()
cov = np.cov(move.T)

size, shape = np.linalg.eigh(cov)
size, shape = size[::-1], shape[:, ::-1]

knob = shape[:, :3]
turn = move.to_numpy() @ knob
again = turn @ knob.T`,
    s: [{ l: [1, 2], x: '하루 금리 변화로 만기끼리의 공분산을 구합니다. 만기가 10개면 10 × 10 표입니다.', v: [['cov 모양', '(10, 10)']] },
      { l: [4, 5], x: 'eigh는 작은 것부터 돌려주므로 뒤집어서 큰 것부터 놓습니다. size는 설명하는 양, shape는 손잡이의 모양입니다.', v: [['size[0]', '가장 큼 (수준)']] },
      { l: [7, 7], x: '앞의 세 개만 남깁니다. 위 실험의 손잡이 셋에 해당합니다.', v: [['knob 모양', '(만기 10, 손잡이 3)']] },
      { l: [8, 8], x: '@는 행렬 곱입니다. 날마다 손잡이를 얼마나 돌렸는지가 나옵니다.', v: [['turn 모양', '(날짜, 3)']] },
      { l: [9, 9], x: '손잡이 세 개로 만기 10개의 움직임을 되살립니다. move와의 차이가 버린 정보입니다.', v: [['again 모양', '(날짜, 10)']] }] },
  quiz: [{ id: 'slope', q: '단기 금리는 오르고 장기 금리는 내렸습니다. 어떤 요인이 움직였나요?', o: ['수준', '기울기', '곡률'], a: 1, why: '양 끝이 반대로 가면 기울기입니다.' }, { id: 'shape', type: 'code', q: '행렬 곱을 뜻하는 파이썬 기호를 쓰세요.  turn = move ____ knob', a: ['@'], why: '@는 np.dot과 같은 행렬 곱입니다.' }] });

Q.lesson({ id: 'gbm', part: 'market', added: '2026-12-27', t: '주가 만드는 기계', min: 9, hook: '평균은 오르는데 절반은 그보다 못 법니다. 어떻게 된 걸까요?',
  glyph: '<path d="M34 78l18-8 14 6 18-16 16 7 18-20 16 6 20-22 20 4 18-14" fill="none" stroke="var(--a)" stroke-width="5" stroke-linejoin="round"/><path d="M34 78l18 4 14-6 18 12 16-9 18 14 16-6 20 8 20-10 18 8" fill="none" stroke="var(--b)" stroke-width="5" stroke-linejoin="round"/>',
  lab: { t: '1년 뒤 주가 4,000개를 만들어 보세요', ask: '출발은 100입니다. 가는 선은 경로 12개, 아래 막대는 4,000개 경로가 끝난 자리입니다.',
    c: [{ id: 'mu', t: '연 기대수익률 μ', min: -10, max: 30, step: 1, v: 8, f: pct() }, { id: 's', t: '연 변동성 σ', min: 0, max: 80, step: 5, v: 20, f: pct() }, { id: 'l', t: '1년 평균 점프 횟수 λ', min: 0, max: 5, step: 1, v: 0, f: x => x + '번' }, { id: 'r', t: '다시 뽑기', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="h"></div><div data-e="st"></div><p class="note">점프는 한 번에 평균 약 −9.4%이고, 드리프트에서 λκ를 빼 평균은 그대로 유지합니다. 막대의 양 끝에는 범위를 벗어난 값도 모았습니다.</p>',
    draw(v, el) { const g = rng(v.r + 3), mu = v.mu / 100, s = v.s / 100, m = -.10, dl = .05, kp = Math.exp(m + dl * dl / 2) - 1, dt = 1 / 126, P = [], pois = l => { let k = 0, p = g.u(), e = Math.exp(-l); while (p > e) { p *= g.u(); k++; } return k; };
      for (let j = 0; j < 12; j++) { let x = 0; const d = [[0, 100]]; for (let i = 1; i <= 126; i++) { const n = v.l ? pois(v.l * dt) : 0; x += (mu - v.l * kp - s * s / 2) * dt + s * Math.sqrt(dt) * g.z() + n * m + Math.sqrt(n) * dl * g.z(); d.push([i / 126 * 12, 100 * Math.exp(x)]); } P.push(d); }
      const T = range(4000).map(() => { const n = v.l ? pois(v.l) : 0; return 100 * Math.exp(mu - v.l * kp - s * s / 2 + s * g.z() + n * m + Math.sqrt(n) * dl * g.z()); }).sort((a, b) => a - b), md = T[2000], av = mean(T);
      plot(el('fig'), { x: [0, 12], s: P.map((d, i) => ({ c: i ? 'mut' : 'a', w: i ? 1.3 : 2.5, d })), tip: false, xf: x => num(x, 0) + '월', yf: x => num(x, 0), yl: '모의 주가', h: 230, alt: '모의 주가 경로 12개' });
      const H = range(30).map(() => 0); T.forEach(x => H[clamp(Math.floor(x / 10), 0, 29)]++); const mx = Math.max(...H) / 40;
      plot(el('h'), { x: [0, 300], y: [0, mx * 1.18], s: [], bars: H.map((n, i) => ({ x0: i * 10, x1: i * 10 + 10, y: n / 40, c: i < 10 ? 'b' : 'a' })), vl: [av, md], xf: x => num(x, 0), yf: pct(), xl: '1년 뒤 주가', yl: '경로의 비율 (빨강은 손실)', h: 190, alt: '1년 뒤 주가 분포' });
      stats(el('st'), [['평균', num(av, 1)], ['중앙값', num(md, 1), 1], ['20% 넘게 잃을 확률', num(T.filter(x => x < 80).length / 40, 1) + '%']]); return { av, md, T }; },
    mis: [{ id: 'flat', t: '위험을 완전히 없애 보세요', ok: v => v.s === 0 && v.l === 0 }, { id: 'gap', t: '평균이 중앙값보다 15 넘게 높은 시장을 만들어 보세요', ok: (v, o) => o.av - o.md > 15 }, { id: 'lose', t: '기대수익률은 플러스인데 중앙값은 100 아래인 시장을 만들어 보세요', ok: (v, o) => v.mu > 0 && o.md < 99 }] },
  read: [['기하 브라운 운동', '<div class="f">수익률 = μ·dt + σ·√dt·난수</div>하루하루를 추세와 운으로 나눕니다. 운의 크기는 시간이 아니라 시간의 제곱근에 비례합니다.'],
    ['변동성이 갉아먹는 것', '50% 오르고 50% 내리면 제자리가 아니라 75가 됩니다. 그래서 중앙값의 성장률은 μ가 아니라 <code>μ − σ²/2</code>입니다.'],
    ['점프는 꼬리를 만듭니다', '매끄러운 운만으로는 블랙먼데이가 나오지 않습니다. 가끔 뚝 떨어지는 점프를 더한 것이 머튼 모형입니다.']],
  code: { t: '반복문 없이 경로 열 개', src: `noise = rng.normal(size=(252, 10))
growth = 1 + mu / 252 + sigma / 252 ** 0.5 * noise
paths = 100 * growth.cumprod(axis=0)`,
    s: [{ l: [1, 1], x: '평균 0, 표준편차 1인 난수를 날짜 수 × 경로 수만큼 한 번에 뽑습니다.', v: [['noise 모양', '(252, 10)']] },
      { l: [2, 2], x: '하루의 성장 배수입니다. μ 8%, σ 20%라면 하루 추세는 아주 작고 운이 훨씬 큽니다.', v: [['추세', num(8 / 252, 3) + '%'], ['운의 크기', '±' + num(20 / Math.sqrt(252), 2) + '%']] },
      { l: [3, 3], x: 'axis=0은 아래로, 곧 날짜 방향으로 곱해 쌓으라는 뜻입니다. 경로마다 따로 쌓입니다.', v: [['1.01, 0.99, …', '101, 99.99, …']] }] },
  quiz: [{ id: 'med', type: 'num', q: 'μ = 8%, σ = 20%일 때 중앙값의 연 로그 성장률은 몇 %인가요?', a: 6, tol: .01, unit: '%', why: '8% − 20%²/2 = 8% − 2% = 6%입니다.' }, { id: 'sqrt', q: '하루 변동성이 1%일 때 100일 변동성은 대략?', o: ['100%', '10%', '1%'], a: 1, why: '√100 = 10배입니다.' }] });

Q.lesson({ id: 'kalman', part: 'market', added: '2026-12-27', t: '움직이는 과녁 좇기', min: 10, hook: '두 자산의 관계가 계속 변한다면, 얼마나 빨리 생각을 바꿔야 할까요?',
  glyph: '<path d="M36 82C84 80 100 74 116 60S150 30 196 28" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M36 86C90 86 116 78 134 58S166 34 196 32" fill="none" stroke="var(--b)" stroke-width="6" stroke-dasharray="1 11" stroke-linecap="round"/>',
  lab: { t: '고집과 변덕 사이를 찾아보세요', ask: "'정답'이라고 적힌 선이 진짜 관계입니다. 중간에 관계가 갑자기 뜁니다. δ는 매일 생각을 얼마나 바꿀 수 있는지를 정합니다.",
    c: [{ id: 'd', t: '적응 속도 δ', min: -10, max: -1, step: .5, v: -6, f: x => '10^' + num(x, 1) }, { id: 'r', t: '다른 데이터', btn: 1, v: 1 }],
    html: '<div data-e="fig"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(v.r + 40), n = 1000, x = [], y = [], t = []; let p = 20, e = 0;
      for (let i = 0; i < n; i++) { p = Math.max(5, p + g.z() * .25); e = .9 * e + g.z() * .15; const b = .8 + .4 * i / n + (i >= n / 2 ? .3 : 0); x.push(p); t.push(b); y.push(b * p + 2 + e); }
      const q = 10 ** v.d, W = q / (1 - q), K = []; let b = 0, a = 0, P = [1, 0, 0, 1];
      for (let i = 0; i < n; i++) { P = [P[0] + W, P[1], P[2], P[3] + W]; const f0 = P[0] * x[i] + P[1], f1 = P[2] * x[i] + P[3], Qv = x[i] * f0 + f1 + .001, k0 = f0 / Qv, k1 = f1 / Qv, er = y[i] - b * x[i] - a; b += k0 * er; a += k1 * er; P = [P[0] - k0 * f0, P[1] - k0 * f1, P[2] - k1 * f0, P[3] - k1 * f1]; K.push(b); }
      const R = i => { const X = x.slice(i - 59, i + 1), Y = y.slice(i - 59, i + 1), mx = mean(X), my = mean(Y); let c = 0, d = 0; X.forEach((u, k) => { c += (u - mx) * (Y[k] - my); d += (u - mx) ** 2; }); return c / d; };
      const J = range(n).slice(60), ro = J.map(R), rm = f => Math.sqrt(mean(J.map((i, k) => (f(i, k) - t[i]) ** 2))), kf = rm(i => K[i]), rr = rm((i, k) => ro[k]);
      plot(el('fig'), { x: [60, n], y: [.2, 2.2], s: [{ n: '60일 회귀', c: 'a', w: 1.3, d: J.map((i, k) => [i, ro[k]]) }, { n: '칼만필터', c: 'b', w: 2.5, d: J.map(i => [i, K[i]]) }, { n: '정답', c: 'ink', d: J.map(i => [i, t[i]]) }], xf: x => num(x, 0), yf: x => num(x, 1), ytf: x => num(x, 3), xl: '일', yl: '헤지비율 β (모의 데이터)', h: 310, alt: '헤지비율 추정 비교' });
      stats(el('st'), [['칼만 평균 오차', num(kf, 3), 1], ['60일 회귀 평균 오차', num(rr, 3)]]); return { kf, rr }; },
    mis: [{ id: 'slow', t: '갑작스러운 변화를 거의 못 따라가는 고집쟁이를 만들어 보세요', ok: (v, o) => o.kf > .13 }, { id: 'good', t: '평균 오차를 0.06 아래로 줄여 보세요', ok: (v, o) => o.kf < .06 }, { id: 'wild', t: '너무 빨리 적응하는 변덕쟁이도 만들어 보세요 (δ를 0.01 이상으로)', ok: v => v.d >= -2 }] },
  read: [['예측하고, 틀리고, 고칩니다', '어제의 생각으로 오늘을 예측하고, 틀린 만큼 생각을 고칩니다. 얼마나 고칠지는 칼만 이득이 정합니다. 내 생각이 불확실할수록 새 데이터를 더 믿습니다.'],
    ['틀린 정도가 곧 신호', '페어 트레이딩에서는 예측 오차가 스프레드입니다. 평소보다 너무 싸면 사고, 너무 비싸면 팝니다.'],
    ['그러나 비용이 있습니다', '되돌아오기를 노리는 전략은 자주 사고팝니다. 한 번에 버는 폭이 작아서, 호가 한 칸만 불리하게 체결돼도 이익의 대부분이 사라질 수 있습니다. 뒤의 백테스트 수업에서 숫자로 확인합니다.']],
  code: { t: '칼만필터의 여섯 줄', src: `cov = cov + drift * np.eye(2)
x = np.array([price_x[t], 1.0])
miss = price_y[t] - x @ state
spread_var = x @ cov @ x + noise
gain = cov @ x / spread_var
state = state + gain * miss
cov = cov - np.outer(gain, x @ cov)`,
    s: [{ l: [1, 1], x: '하루가 지났으니 내 생각이 조금 더 불확실해집니다. δ가 크면 drift도 커집니다.', v: [['drift', 'δ / (1 − δ)']] },
      { l: [2, 3], x: '오늘 실제 값에서 어제 생각으로 예측한 값을 뺍니다. state에는 기울기 β와 절편이 들어 있습니다. 이 오차가 트레이딩 신호가 됩니다.', v: [['실제 25.0, 예측 24.6', 'miss = 0.4']] },
      { l: [4, 4], x: '오차가 평소 얼마나 클지를 분산으로 잽니다. 내 불확실성에 관측 잡음을 더합니다.', v: [['z 점수', 'miss / √spread_var']] },
      { l: [5, 5], x: '칼만 이득입니다. 내가 불확실하면 커지고, 관측이 시끄러우면 작아집니다.', v: [] },
      { l: [6, 7], x: '이득만큼 생각을 고치고, 새 정보를 얻었으니 불확실성을 줄입니다.', v: [] }] },
  quiz: [{ id: 'delta', q: 'δ를 아주 크게 하면 트레이딩 신호는 어떻게 되나요?', o: ['더 뚜렷해진다', 'β가 오차를 바로 흡수해 신호가 약해진다', '변하지 않는다'], a: 1, why: '벌어진 틈을 모형이 곧바로 정상으로 받아들여, 사고팔 오차가 남지 않습니다.' }, { id: 'look', q: '전체 기간 회귀로 구한 β 하나로 과거를 매매하면?', o: ['미래 정보를 미리 쓴 백테스트가 된다', '가장 정확한 백테스트가 된다', '비용이 줄어든다'], a: 0, why: '그 시점에는 알 수 없던 뒷날의 데이터가 β에 들어 있습니다.' }] });

const bs = (S, K, T, s) => { if (T <= 0) return { p: Math.max(S - K, 0), d: S > K ? 1 : 0 }; const q = s * Math.sqrt(T), d = Math.log(S / K) / q + q / 2; return { p: S * ncdf(d) - K * ncdf(d - q), d: ncdf(d) }; };
Q.lesson({ id: 'hedge', part: 'deriv', added: '2026-12-27', t: '방향을 지우고 변동성 사기', min: 10, hook: '주가가 오를지 내릴지 몰라도 돈을 버는 방법이 있습니다.',
  glyph: '<path d="M38 88C80 86 100 74 124 54L194 20" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round"/><path d="M70 96L184 30" stroke="var(--b)" stroke-width="5"/><circle cx="127" cy="58" r="10" fill="#ffd23f"/>',
  lab: { t: '콜옵션을 사고 매일 헤지해 보세요', ask: '3개월 옵션을 내재변동성 값에 사서 매일 주식으로 방향 위험을 지웁니다. 모의 경로 400개의 최종 손익입니다.',
    c: [{ id: 'i', t: '내재변동성 (산 값)', min: 10, max: 50, step: 1, v: 20, f: pct() }, { id: 's', t: '실현변동성 (실제)', min: 5, max: 60, step: 1, v: 20, f: pct() }, { id: 'n', t: '헤지 주기', opts: [[1, '매일'], [5, '매주'], [21, '매달']], v: 1 }],
    html: '<div data-e="h"></div><div data-e="st"></div>',
    draw(v, el) { const g = rng(5), I = v.i / 100, s = v.s / 100, dt = 1 / 252, P = range(400).map(() => { let S = 100, o = bs(S, 100, .25, I), h = o.d, pl = -o.p; for (let k = 1; k <= 63; k++) { const S1 = S * Math.exp(-s * s / 2 * dt + s * Math.sqrt(dt) * g.z()); pl -= h * (S1 - S); S = S1; if (k % v.n === 0 && k < 63) h = bs(S, 100, .25 - k * dt, I).d; } return pl + Math.max(S - 100, 0); });
      const m = mean(P), sd = std(P), H = range(32).map(() => 0); P.forEach(x => H[clamp(Math.floor((x + 8) * 2), 0, 31)]++);
      plot(el('h'), { x: [-8, 8], y: [0, Math.max(...H) / 4 * 1.15], s: [], bars: H.map((n, i) => ({ x0: i / 2 - 8, x1: i / 2 - 7.5, y: n / 4, c: i < 16 ? 'b' : 'a' })), vl: [m], xf: x => sgn(x, 0), yf: pct(), xl: '최종 손익 (주가 100 기준)', yl: '경로의 비율', h: 290, alt: '델타헤지 손익 분포' });
      stats(el('st'), [['평균 손익', sgn(m, 2), 1], ['들쭉날쭉한 정도', num(sd, 2)], ['낸 옵션값', num(bs(100, 100, .25, I).p, 2)]]); return { m, sd }; },
    mis: [{ id: 'win', t: '평균 손익을 +2 넘게 만들어 보세요', ok: (v, o) => o.m > 2 }, { id: 'zero', t: '변동성을 제값에 사서 평균 손익을 0 근처(±0.15)로 만들어 보세요', ok: (v, o) => v.i === v.s && Math.abs(o.m) < .15 }, { id: 'rough', t: '헤지를 게을리해서 들쭉날쭉한 정도를 키워 보세요 (1.5 초과)', ok: (v, o) => v.n > 1 && o.sd > 1.5 }] },
  read: [['델타와 감마', '델타는 주가가 1 움직일 때 옵션값의 변화입니다. 그만큼 주식을 반대로 들면 방향이 지워집니다. 감마는 델타가 변하는 속도이고, 남는 이익의 원천입니다.'],
    ['무엇을 산 걸까요', '<div class="f">손익 ≈ ½ · Γ · S² · (실현분산 − 내재분산) · dt</div>헤지를 마친 옵션 매수자는 변동성을 산 사람입니다. 산 값보다 실제로 더 흔들리면 법니다.'],
    ['평균이 0이어도 매번 0은 아닙니다', '하루에 한 번만 헤지하므로 빈틈이 생깁니다. 어느 가격대에서 흔들렸는지에 따라서도 손익이 갈립니다.']],
  quiz: [{ id: 'long', q: '콜을 사고 델타헤지를 했습니다. 언제 돈을 버나요?', o: ['주가가 오를 때만', '실현변동성이 내재변동성보다 높을 때', '아무 움직임이 없을 때'], a: 1, why: '방향은 지웠으니 남은 것은 흔들림의 크기입니다. 조용하면 시간가치만 잃습니다.' }, { id: 'side', q: '델타 0.6인 콜 1주분을 샀다면 헤지는?', o: ['주식 0.6주 매수', '주식 0.6주 매도', '주식 1주 매도'], a: 1, why: '콜은 주가가 오르면 이익이므로 반대로 팔아 둡니다.' }] });
}
