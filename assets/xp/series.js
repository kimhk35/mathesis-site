// 체험 · 무한급수가 한 값에 다가가는 모습 (마다바의 급수, 케랄라의 보정항, √12 급수, 라마누잔의 급수)
(() => {
  const root = document.getElementById('sr'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('.sr-cv'), g = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI = Math.PI;
  const PIS = '3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651';
  let mode = 'm', n = 1, corr = false, avg = false, W = 0, H = 0, timer = 0, shown = 1;
  const MM = () => window.MathesisMath; let LAB = null;
  const lay = () => (LAB = LAB || (MM() && MM().overlay(cv)));
  addEventListener('mathesis-math', () => { draw(); read(); race(); });

  // 부분합 (원주율 단위로 바꾼 값)
  function term(k) { return mode === 'm' ? 4 * (k % 2 ? -1 : 1) / (2 * k + 1) : Math.sqrt(12) * (k % 2 ? -1 : 1) / ((2 * k + 1) * 3 ** k); }
  function partial(N, md = mode) { let s = 0; for (let k = N - 1; k >= 0; k--) s += md === 'm' ? 4 * (k % 2 ? -1 : 1) / (2 * k + 1) : Math.sqrt(12) * (k % 2 ? -1 : 1) / ((2 * k + 1) * 3 ** k); return s; }
  const kerala = N => partial(N, 'm') + 4 * (N % 2 ? -1 : 1) * N / (4 * N * N + 1);
  function val(N) { return mode === 'm' && corr ? kerala(N) : partial(N); }
  // 컴퓨터의 보통 계산은 소수 15자리 남짓까지만 믿을 수 있어 14자리에서 멈춘다
  const digits = v => { const e = Math.abs(v - PI); if (e < 1e-14) return 14; return Math.min(14, Math.max(0, Math.floor(-Math.log10(e * 2)))); };
  const fmt = (v, d = 10) => v.toFixed(d);

  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = Math.round(W * 0.62); cv.width = W * r; cv.height = H * r; cv.style.height = H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); draw(); }

  function draw() {
    if (!W) return; g.clearRect(0, 0, W, H); const L = lay(); if (L) L.clear();
    const N = n, pts = []; for (let k = 1; k <= N; k++) pts.push(val(k));
    const raw = []; for (let k = 1; k <= N; k++) raw.push(partial(k));
    // 세로 범위 · 보이는 점의 마지막 몇 개가 화면을 채우도록 확대한다
    const tail = (mode === 'm' && corr ? pts : raw).slice(-Math.min(N, 6));
    let span = Math.max(...tail.map(v => Math.abs(v - PI)), 1e-12) * 1.6; span = Math.min(span, 1.1);
    const padL = 54, padR = 16, padT = 18, padB = 34;
    const X = k => padL + (k - 1) / Math.max(N - 1, 1) * (W - padL - padR) * (N === 1 ? 0 : 1) + (N === 1 ? (W - padL - padR) / 2 : 0);
    const Y = v => padT + (H - padT - padB) / 2 - (v - PI) / span * (H - padT - padB) / 2;
    // 원주율 선과 눈금
    g.strokeStyle = 'rgba(242,195,91,.9)'; g.lineWidth = 1.5; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(padL, Y(PI)); g.lineTo(W - padR, Y(PI)); g.stroke(); g.setLineDash([]);
    if (L) { L.add('$\\pi$', padL - 22, Y(PI), { color: '#f2c35b', size: 17, halo: false }); }
    g.fillStyle = 'rgba(243,234,216,.55)'; g.font = '12px "IBM Plex Mono", monospace'; g.textAlign = 'right'; g.textBaseline = 'middle';
    [1, -1].forEach(s => { const v = PI + s * span * 0.8; g.fillText((s > 0 ? '+' : '−') + (span * 0.8 < 1e-3 ? (span * 0.8).toExponential(1) : (span * 0.8).toPrecision(2)), padL - 6, Y(v)); });
    g.strokeStyle = 'rgba(243,234,216,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(padL, H - padB); g.lineTo(W - padR, H - padB); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'top';
    const step = Math.max(1, Math.ceil(N / 10)); for (let k = 1; k <= N; k += step) g.fillText(k, X(k), H - padB + 8);
    if (L) L.add('항의 수', W - padR - 30, H - 10, { color: 'rgba(243,234,216,.6)', size: 12, halo: false });
    // 보정 없는 부분합 · 지그재그
    const clamp = y => Math.max(4, Math.min(H - padB - 2, y));
    g.strokeStyle = 'rgba(243,234,216,.35)'; g.lineWidth = 1.2; g.beginPath(); raw.forEach((v, i) => { const x = X(i + 1), y = clamp(Y(v)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    raw.forEach((v, i) => { const y = Y(v); if (y < 2 || y > H - padB) return; g.fillStyle = i === N - 1 ? '#fff6dc' : 'rgba(243,234,216,.75)'; g.beginPath(); g.arc(X(i + 1), y, i === N - 1 ? 5 : 3.2, 0, 7); g.fill(); });
    // 앞뒤 평균
    if (avg && N > 1) { g.fillStyle = '#8fd0c4'; for (let k = 2; k <= N; k++) { const v = (partial(k) + partial(k - 1)) / 2, y = Y(v); if (y < 2 || y > H - padB) continue; g.beginPath(); g.arc(X(k), y, 3.4, 0, 7); g.fill(); } }
    // 보정항
    if (mode === 'm' && corr) { pts.forEach((v, i) => { const y = Y(v); if (y < 2 || y > H - padB) return; g.fillStyle = '#f2c35b'; g.beginPath(); g.arc(X(i + 1), y, i === N - 1 ? 6 : 3.8, 0, 7); g.fill(); }); }
    if (L) L.commit();
  }

  // 지금 더한 식 (앞 몇 항은 분수로)
  function sumTex(N) {
    const parts = [];
    const lim = Math.min(N, 5);
    for (let k = 0; k < lim; k++) {
      const s = k % 2 ? '-' : (k ? '+' : '');
      if (mode === 'm') parts.push(k === 0 ? '1' : `${s} \\frac{1}{${2 * k + 1}}`);
      else parts.push(k === 0 ? '1' : `${s} \\frac{1}{${2 * k + 1}\\cdot 3^{${k}}}`);
    }
    let t = parts.join(' ') + (N > 5 ? ' \\cdots' : '');
    t = mode === 'm' ? `\\frac{\\pi}{4} \\approx ${t}` : `\\frac{\\pi}{\\sqrt{12}} \\approx ${t}`;
    if (mode === 'm' && corr) t += ` ${N % 2 ? '-' : '+'} \\frac{${N}}{${4 * N * N + 1}}`;
    return '$' + t + '$';
  }
  function read() {
    const v = val(n), e = v - PI, d = digits(v);
    $('#sr-n').textContent = n + '항' + (mode === 'm' && corr ? ' + 보정항' : '');
    const m = MM(); $('#sr-sum').innerHTML = m ? m.mix(sumTex(n)) : sumTex(n);
    $('#sr-v').textContent = fmt(v, 12);
     const [mt, ex] = Math.abs(e).toExponential(2).split('e'); const et = `${e >= 0 ? '+' : '-'}${mt} \\times 10^{${+ex}}`; $('#sr-e').innerHTML = m ? m.tex(et) : et;
    $('#sr-d').textContent = d + '자리'; $('#sr-nv').textContent = n;
    const msg = $('.xp-msg');
    if (mode === 'm' && !corr) msg.textContent = n % 2 ? '홀수 번째 항에서 멈추면 원주율보다 커요. 한 항 더 하면 아래로 내려가요.' : '짝수 번째 항에서 멈추면 원주율보다 작아요. 점은 선을 사이에 두고 번갈아 뛰며 다가가요.';
    else if (mode === 'm') msg.textContent = `보정항을 붙이니 ${n}항만으로 ${d}자리가 맞아요. 보정 없이 같은 자리 수를 얻으려면 대략 ${Math.round(2 * 10 ** d).toLocaleString()}항이 필요해요.`;
    else msg.textContent = '항마다 분모에 3이 한 번씩 더 곱해져서, 마다바의 처음 급수보다 훨씬 빨리 다가가요.';
  }

  // 라마누잔(1914) · 큰 정수로 소수 120자리 계산
  function ramanujanDigits(K) {
    const D = 130n, S = 10n ** D;
    const isqrt = v => { let x = BigInt(Math.floor(Math.sqrt(Number(v / 10n ** 200n)))) * 10n ** 100n || 1n; for (let i = 0; i < 200; i++) { const y = (x + v / x) / 2n; if (y >= x - 1n && y <= x + 1n) { x = y; break; } x = y; } return x; };
    const sqrt2 = isqrt(2n * S * S);
    let sum = 0n, f4 = 1n, f1 = 1n, p396 = 1n;
    for (let k = 0; k < K; k++) {
      if (k > 0) { for (let j = 4 * k - 3; j <= 4 * k; j++) f4 *= BigInt(j); f1 *= BigInt(k); p396 *= 396n ** 4n; }
      sum += S * f4 * BigInt(1103 + 26390 * k) / (f1 ** 4n * p396);
    }
    const inv = 2n * sqrt2 * sum / (9801n * S);
    const pi = S * S / inv, s = pi.toString(); const ref = PIS.replace('.', '');
    let i = 0; while (i < s.length && i < ref.length && s[i] === ref[i]) i++;
    return Math.max(0, Math.min(i - 1, 120));
  }
  function race() {
    const cols = [1, 2, 3, 5, 10, 100, 1000];
    const row = (name, f, dbl) => `<tr><td>${name}</td>${cols.map(c => { const d = f(c); if (dbl && d >= 14) return `<td><span class='sr-bar' style='--w:12%'></span>14+</td>`; return `<td><span class='sr-bar' style='--w:${Math.min(100, d / 1.2)}%'></span>${d >= 120 ? '120+' : d}</td>`; }).join('')}</tr>`;
    const m = MM(), T = s => m ? m.mix(s) : s;
    $('#sr-tb').innerHTML = row(T('마다바 $1 - \\frac{1}{3} + \\cdots$'), c => digits(partial(c, 'm')))
      + row(T('마다바 + 케랄라 보정항'), c => digits(kerala(c)), 1)
      + row(T('$\\sqrt{12}$ 급수'), c => digits(partial(c, 'r')), 1)
      + row(T('라마누잔 (1914)'), c => c <= 15 ? ramanujanDigits(c) : 120);
  }

  function set(k) { n = Math.max(1, Math.min(+$('#sr-range').max, k)); $('#sr-range').value = n; draw(); read(); }
  function stop() { clearInterval(timer); timer = 0; root.querySelector("[data-sr='auto']").textContent = '저절로'; }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-sr]'); if (!b) return; const a = b.dataset.sr;
    if (a === 'mode') { mode = b.dataset.v; root.querySelectorAll("[data-sr='mode']").forEach(x => x.setAttribute('aria-pressed', x === b)); $('#sr-corr').disabled = mode !== 'm'; $('#sr-range').max = mode === 'm' ? 60 : 30; set(Math.min(n, +$('#sr-range').max)); }
    if (a === 'next') set(n + 1);
    if (a === 'prev') set(n - 1);
    if (a === 'reset') { stop(); set(1); }
    if (a === 'auto') { if (timer) return stop(); b.textContent = '멈추기'; timer = setInterval(() => { if (n >= +$('#sr-range').max) return stop(); set(n + 1); }, reduce ? 900 : 380); }
  });
  $('#sr-range').addEventListener('input', e => set(+e.target.value));
  $('#sr-corr').addEventListener('change', e => { corr = e.target.checked; draw(); read(); });
  $('#sr-avg').addEventListener('change', e => { avg = e.target.checked; draw(); read(); if (avg) $('.xp-msg').textContent = '청록 점은 앞뒤 두 부분합의 평균이에요. 지그재그의 가운데를 지나서 훨씬 빨리 붙어요. 케랄라의 보정항도 이런 「남은 꼬리」를 어림하는 생각이에요.'; });
  addEventListener('resize', size); size(); read(); race();
})();
