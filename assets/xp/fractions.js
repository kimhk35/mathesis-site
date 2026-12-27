// 체험 · 이집트 서기관의 계산 (빵을 단위분수로 나누기 · 두 배 곱셈)
(() => {
  const root = document.getElementById('fr'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('.fr-cv'), g = cv.getContext('2d');
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  let L = 6, P = 10, W = 0, H = 0;
  // 린드 파피루스 문제 1 ~ 6 · 빵 n 개를 열 사람에게 (분모 목록, 3 은 2/3)
  const RHIND = { 1: [10], 2: [5], 6: [2, 10], 7: ['2/3', 30], 8: ['2/3', 10, 30], 9: ['2/3', 5, 30] };
  const PROB = { 1: 1, 2: 2, 6: 3, 7: 4, 8: 5, 9: 6 };
  // 큰 단위분수부터 떼어 내기
  function greedy(a, b) { const out = []; while (a > 0) { const d = Math.ceil(b / a); out.push(d); [a, b] = [a * d - b, b * d]; const k = gcd(a, b); a /= k; b /= k; if (out.length > 8) break; } return out; }
  const frac = x => (x === '2/3' ? '\\frac{2}{3}' : `\\frac{1}{${x}}`);
  const size = x => (x === '2/3' ? 2 / 3 : 1 / x);
  const COL = ['#c8413a', '#d98c2b', '#e4b84a', '#7aa84a', '#2e8b6f', '#2f7fa8', '#4a5fb0', '#7a4fa8', '#b04a8a', '#8a6a4a'];

  function sizeCv() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = 26 + Math.ceil(L / 5) * 76; cv.width = W * r; cv.height = H * r; cv.style.height = H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); drawBread(); }
  function drawBread() {
    $('#fr-l').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class='xp-btn' type='button' data-fr='l' data-v='${n}' aria-pressed='${n === L}'>${n}</button>`).join('');
    $('#fr-p').innerHTML = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class='xp-btn' type='button' data-fr='p' data-v='${n}' aria-pressed='${n === P}'>${n}</button>`).join('');
    if (!W) return;
    const k = gcd(L, P), a = L / k, b = P / k;
    const rh = P === 10 && RHIND[L], parts = L % P === 0 ? [] : (rh || greedy(L % P, P));
    const whole = Math.floor(L / P);
    // 빵 막대 · 한 줄에 다섯 개까지
    g.clearRect(0, 0, W, H);
    const per = Math.min(5, L), bw = (W - 24 - (per - 1) * 12) / per, bh = 46;
    const pos = i => [12 + (i % 5) * (bw + 12), 14 + Math.floor(i / 5) * (bh + 30)];
    for (let i = 0; i < L; i++) { const [x, y] = pos(i); g.fillStyle = '#f1dcb0'; g.strokeStyle = '#8a5a2b'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.fill(); g.stroke(); }
    // 조각을 차례로 깔기 · 조각마다 그 사람 색
    let t = 0; const pieces = [];
    for (let w = 0; w < whole; w++) for (let p = 0; p < P; p++) { pieces.push([t, 1, p, 1]); t += 1; }
    parts.forEach(u => { const s = size(u); for (let p = 0; p < P; p++) { pieces.push([t, s, p, u]); t += s; } });
    pieces.forEach(([st, s, p]) => {
      let a0 = st, rem = s;
      while (rem > 1e-9) {
        const i = Math.floor(a0 + 1e-9), off = a0 - i, take = Math.min(rem, 1 - off); if (i >= L) break;
        const [x, y] = pos(i);
        g.save(); g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.clip();
        g.fillStyle = COL[p % COL.length]; g.globalAlpha = 0.78; g.fillRect(x + off * bw, y, take * bw, bh); g.globalAlpha = 1;
        g.strokeStyle = '#fff8ea'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + (off + take) * bw, y); g.lineTo(x + (off + take) * bw, y + bh); g.stroke(); g.restore();
        a0 += take; rem -= take;
      }
    });
    for (let i = 0; i < L; i++) { const [x, y] = pos(i); g.strokeStyle = '#8a5a2b'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.stroke(); g.fillStyle = '#5b3a1a'; g.font = '13px Pretendard, sans-serif'; g.textAlign = 'center'; g.fillText(`빵 ${i + 1}`, x + bw / 2, y + bh + 16); }
    $('#fr-legend').innerHTML = [...Array(P)].map((_, p) => `<span><i style='background:${COL[p % COL.length]}'></i>${p + 1}번</span>`).join('');
    // 읽기
    const share = [whole ? String(whole) : null, ...parts.map(frac)].filter(Boolean).join(' + ');
    let msg = `<b>${T(`$\\frac{${L}}{${P}}${k > 1 ? ` = \\frac{${a}}{${b}}` : ''} = ${share || '0'}$`)}</b><br>`;
    msg += T(`한 사람 몫을 ${parts.length ? '서로 다른 단위분수' : '온 빵'}로 나타냈어요. 색 하나가 한 사람의 몫이에요.`);
    if (rh) msg += '<br>' + T(`린드 파피루스 문제 ${PROB[L]} 에 이 답이 그대로 있어요. 서기관은 열 사람 몫을 더해 처음 빵 $${L}$ 개가 되는지 검산까지 적었어요.`);
    else if (parts.length) msg += '<br>' + T('큰 단위분수부터 차례로 떼어 낸 답이에요. 같은 분수를 다른 단위분수들로 나누는 방법도 있어요.');
    const sumCheck = parts.length ? `$${P} \\times \\left(${share}\\right) = ${L}$` : '';
    if (sumCheck) msg += '<br>' + T('검산 · ' + sumCheck);
    $('#fr-read').innerHTML = msg;
  }

  // ── 두 배 곱셈
  let sel = new Set();
  function rowsFor(a, b) { const r = []; for (let k = 1; k <= a; k *= 2) r.push([k, b * k]); return r; }
  function drawDbl() {
    const a = Math.max(1, Math.min(9999, parseInt($('#fr-a').value) || 1)), b = Math.max(1, Math.min(9999, parseInt($('#fr-b').value) || 1));
    const R = rowsFor(a, b);
    $('#fr-dbl').innerHTML = R.map(([k, v], i) => `<button type='button' class='fr-row${sel.has(i) ? ' on' : ''}' data-fr='row' data-i='${i}'><span>${sel.has(i) ? '✓' : ''}</span><b>${k}</b><b>${v}</b></button>`).join('');
    const sk = [...sel].reduce((s, i) => s + (R[i] ? R[i][0] : 0), 0), sv = [...sel].reduce((s, i) => s + (R[i] ? R[i][1] : 0), 0);
    const picked = [...sel].filter(i => R[i]).sort((x, y) => x - y);
    let m = T(`고른 줄 · 왼쪽 합 $${sk}$ / 오른쪽 합 $${sv}$`);
    if (sk === a) m += '<br><b>' + T(`$${a} \\times ${b} = ${picked.map(i => R[i][1]).join(' + ')} = ${sv}$`) + '</b> · 맞았어요!';
    else if (sk > a) m += '<br>' + T(`왼쪽 합이 $${a}$ 보다 커졌어요. 큰 줄부터 다시 골라 보세요.`);
    else m += '<br>' + T(`왼쪽 합을 $${a}$ 로 만들려면 $${a - sk}$ 가 더 필요해요.`);
    $('#fr-dread').innerHTML = m;
  }

  root.addEventListener('click', e => {
    const bt = e.target.closest('[data-fr]'); if (!bt) return; const a = bt.dataset.fr;
    if (a === 'tab') { root.querySelectorAll("[data-fr='tab']").forEach(x => x.setAttribute('aria-pressed', x === bt)); root.querySelectorAll('.fr-pane').forEach(p => (p.hidden = p.dataset.pane !== bt.dataset.v)); if (bt.dataset.v === 'bread') sizeCv(); }
    if (a === 'l') { L = +bt.dataset.v; sizeCv(); }
    if (a === 'p') { P = +bt.dataset.v; sizeCv(); }
    if (a === 'row') { const i = +bt.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); drawDbl(); }
    if (a === 'clear') { sel.clear(); drawDbl(); }
    if (a === 'auto') { const n = Math.max(1, parseInt($('#fr-a').value) || 1); sel = new Set(); rowsFor(n, 1).forEach(([k], i) => { if (n & k) sel.add(i); }); drawDbl(); }
  });
  ['#fr-a', '#fr-b'].forEach(s => $(s).addEventListener('input', () => { sel.clear(); drawDbl(); }));
  addEventListener('resize', sizeCv);
  addEventListener('mathesis-math', () => { drawBread(); drawDbl(); });
  sizeCv(); drawDbl();
})();
