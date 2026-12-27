// 체험 · 원 안 다각형으로 원주율 구하기 (유휘의 할원술)
// 둘레 방식(안·바깥 다각형)과 넓이 방식(유휘의 부등식)으로 원주율을 양쪽에서 조여 간다
// 변을 두 배로 늘릴 때 새 꼭짓점이 원으로 솟아나는 모습, 확대경, 계산 노트, 수렴 그래프, 도전 문제
(() => {
  const root = document.getElementById('pi'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('.pi-cv'), g = cv.getContext('2d'), gv = $('.pi-graph'), gg = gv.getContext('2d');
  const MAXK = 14, ns = Array.from({ length: MAXK + 1 }, (_, k) => 6 * 2 ** k);   // 6 … 98304
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, mode = 'per', grow = 1, from = 0, W = 0, timer = 0, raf = 0;
  // 캔버스 위 수식 이름표 (KaTeX) · 수식 엔진이 늦게 오면 다시 그린다
  const MM = () => window.MathesisMath, LAB = { main: null, graph: null };
  const lay = (k, el) => (LAB[k] = LAB[k] || (MM() && MM().overlay(el)));
  addEventListener('mathesis-math', () => { lastNote = -1; draw(); });
  const plain = s => s.replace(/\$([^$]*)\$/g, (_, t) => t.replace(/\\pi\s*/g, 'π').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2'));
  const HIST = { 96: '아르키메데스 · 기원전 250년 무렵 · 96각형으로 $3.1408 < \\pi < 3.1429$', 192: '유휘 · 263년 · 192각형에서 3.14를 얻었어요', 3072: '유휘 · 3072각형으로 3.1416을 얻었어요', 24576: '조충지 · 5세기 · 이 언저리(24576각형)까지 계산해 $3.1415926 < \\pi < 3.1415927$을 얻었다고 봅니다' };
  let lastNote = -1;
  // 한 변의 길이 · 반지름 1 · 유휘의 방법을 안정한 꼴로: s' = s / √(2 + √(4 − s²))
  const side = [1]; for (let i = 1; i <= MAXK; i++) { const s = side[i - 1]; side.push(s / Math.sqrt(2 + Math.sqrt(4 - s * s))); }
  const area = n => n / 2 * Math.sin(2 * Math.PI / n);
  function bounds(i, m = mode) {
    const n = ns[i];
    if (m === 'per') return [n * side[i] / 2, n * Math.tan(Math.PI / n)];
    return [area(n), 2 * area(2 * n) - area(n)];              // 유휘: Sₙ < π < S₂ₙ + (S₂ₙ − Sₙ)
  }
  const fmt = (x, d = 10) => x.toFixed(d);
  // 원주율과 맞는 자릿수를 금빛으로
  function digits(x) {
    const s = fmt(x), p = fmt(Math.PI); let same = 0; while (same < s.length && s[same] === p[same]) same++;
    return `<span class='pi-ok'>${s.slice(0, same)}</span><span class='pi-no'>${s.slice(same)}</span>`;
  }
  function size() {
    const r = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; cv.width = W * r; cv.height = W * r; g.setTransform(r, 0, 0, r, 0, 0);
    const gw = gv.clientWidth, gh = gv.clientHeight; gv.width = gw * r; gv.height = gh * r; gg.setTransform(r, 0, 0, r, 0, 0);
    draw();
  }
  // 다각형의 꼭짓점 · grow<1 이면 새로 생긴 꼭짓점이 변의 가운데에서 원으로 솟아나는 중
  function verts(n, R, c, out, lim) {
    const pts = [], half = grow < 1 ? n : 0;   // 자라는 중이면 n 은 새 다각형의 변 수
    const step = 2 * Math.PI / n, i0 = lim ? lim[0] : 0, i1 = lim ? lim[1] : n;
    for (let i = i0; i <= i1; i++) {
      const a = -Math.PI / 2 + i * step;
      let r = out ? R / Math.cos(Math.PI / n) : R;
      if (half && !out && (i % 2 + 2) % 2 === 1) { const r0 = R * Math.cos(step); r = r0 + (R - r0) * grow; }
      pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
    }
    return pts;
  }
  function path(ctx, pts, close) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
  function scene(ctx, R, c, lw, lim) {
    const n = ns[k], show = $('#pi-out').checked;
    // 원 · 넓이 방식에선 다각형 밖 조각(활꼴)을 주황으로
    ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, 2 * Math.PI);
    ctx.fillStyle = mode === 'area' ? 'rgba(232,140,60,.28)' : 'rgba(212,162,76,.08)'; ctx.fill();
    ctx.lineWidth = 2 * lw; ctx.strokeStyle = '#8a8070'; ctx.stroke();
    if (show && mode === 'per') { path(ctx, verts(n, R, c, true, lim), !lim); ctx.strokeStyle = '#c8413a'; ctx.lineWidth = 1.8 * lw; ctx.stroke(); }
    const pts = verts(n, R, c, false, lim);
    path(ctx, pts, !lim);
    if (!lim) { ctx.fillStyle = 'rgba(31,107,143,.2)'; ctx.fill(); }
    ctx.strokeStyle = '#1f6b8f'; ctx.lineWidth = 2 * lw; ctx.stroke();
    // 유휘의 직사각형 · 변마다 활꼴을 덮는 직사각형 (넓이 방식의 위 어림)
    if (show && mode === 'area' && n <= 192) {
      const h = R * (1 - Math.cos(Math.PI / n)); ctx.fillStyle = 'rgba(200,65,58,.22)'; ctx.strokeStyle = 'rgba(200,65,58,.7)'; ctx.lineWidth = lw;
      const all = verts(n, R, c, false);
      for (let i = 0; i < n; i++) {
        const p = all[i], q = all[(i + 1) % n], mx = (p[0] + q[0]) / 2 - c[0], my = (p[1] + q[1]) / 2 - c[1], L = Math.hypot(mx, my), ux = mx / L * h, uy = my / L * h;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0] + ux, q[1] + uy); ctx.lineTo(p[0] + ux, p[1] + uy); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    if (!lim && n <= 48 && grow === 1) { ctx.strokeStyle = 'rgba(31,107,143,.28)'; ctx.lineWidth = lw; for (const p of pts) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); } }
    return pts;
  }
  // 확대경 · 첫 변의 가운데를 크게, 그 위에 유휘의 계산 그림(반 변, 중심까지 거리, 남은 높이, 새 변)
  function lens(R, c) {
    const n = ns[k], size = Math.min(W * 0.44, 240), x0 = W - size - 10, y0 = W - size - 10;
    const s = 2 * R * Math.sin(Math.PI / n), mag = Math.max(1, size * 0.62 / s);
    const a0 = -Math.PI / 2, a1 = a0 + 2 * Math.PI / n, am = (a0 + a1) / 2;
    const f = [c[0] + Math.cos(am) * R, c[1] + Math.sin(am) * R + (s / 2) * 0.35];
    const T = p => [x0 + size / 2 + (p[0] - f[0]) * mag, y0 + size / 2 + (p[1] - f[1]) * mag];
    g.save(); g.beginPath(); g.roundRect(x0, y0, size, size, 14); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
    g.translate(x0 + size / 2, y0 + size / 2); g.scale(mag, mag); g.translate(-f[0], -f[1]);
    scene(g, R, c, 1 / mag); 
    g.restore(); g.save(); g.beginPath(); g.roundRect(x0, y0, size, size, 14); g.clip();
    if ($('#pi-help').checked && grow === 1) {
      const P = T([c[0] + Math.cos(a0) * R, c[1] + Math.sin(a0) * R]), Q = T([c[0] + Math.cos(a1) * R, c[1] + Math.sin(a1) * R]);
      const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], C = T([c[0] + Math.cos(am) * R, c[1] + Math.sin(am) * R]), O = T(c);
      const line = (A, B, col, w, dash) => { g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); };
      line(M, O, '#6b4a1e', 1.6, [5, 4]); line(P, M, '#1f6b8f', 4); line(M, C, '#d08a1e', 3); line(P, C, '#2e8b57', 3);
      const dot = (p, col) => { g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 7); g.fill(); }; dot(P, '#1f6b8f'); dot(Q, '#1f6b8f'); dot(C, '#2e8b57');
      const L = lay('main', cv);
      const lab = (t, p, col, o = {}) => { if (L) L.add(t, p[0], p[1], Object.assign({ color: col, size: 16 }, o)); else { g.font = '700 14px Pretendard, sans-serif'; g.fillStyle = col; g.fillText(plain(t), p[0], p[1]); } };
      lab('$\\frac{s}{2}$', [(P[0] + M[0]) / 2 - 6, (P[1] + M[1]) / 2 + 22], '#1f6b8f');
      lab('$h$', [(M[0] + C[0]) / 2 + 12, (M[1] + C[1]) / 2], '#d08a1e');
      lab("$s'$", [(P[0] + C[0]) / 2 - 6, (P[1] + C[1]) / 2 - 14], '#2e8b57');
      lab('$d$ ↓ 중심까지', [M[0] + 8, y0 + size - 26], '#6b4a1e', { anchor: 'left', size: 14 });
    }
    g.restore();
    g.strokeStyle = '#6b5a3a'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x0, y0, size, size, 14); g.stroke();
    g.font = '600 12px Pretendard, sans-serif'; g.fillStyle = '#6b5a3a';
    g.fillText(`확대경 ×${Math.round(mag).toLocaleString('ko-KR')} · 첫 변`, x0 + 10, y0 + 18);
    const gap = R * (1 - Math.cos(Math.PI / n)) * mag;
    if (gap < 1.5) g.fillText('틈이 이제 거의 보이지 않아요', x0 + 10, y0 + size - 10);
  }
  function draw() {
    if (!W) return; const c = [W * 0.4, W * 0.4], R = W * 0.35;
    g.clearRect(0, 0, W, W); const L0 = lay('main', cv); if (L0) L0.clear(); scene(g, R, c, 1); lens(R, c); if (L0) L0.commit();
    const n = ns[k], [lo, hi] = bounds(k), show = $('#pi-out').checked;
    $('#pi-n').textContent = n.toLocaleString('ko-KR') + '각형';
    $('#pi-lo').innerHTML = digits(lo);
    $('#pi-hi').innerHTML = show ? digits(hi) : '<span class="pi-no">「바깥 어림 보기」를 켜 보세요</span>';
    $('#pi-hil').textContent = mode === 'per' ? '바깥 다각형 둘레의 절반' : '유휘의 위 어림 (직사각형까지)';
    $('#pi-lol').textContent = mode === 'per' ? '안쪽 다각형 둘레의 절반' : '안쪽 다각형 넓이';
    let sure = 0; const a = fmt(lo), b = fmt(hi); while (sure < a.length && a[sure] === b[sure]) sure++;
    $('#pi-sure').textContent = show && sure > 2 ? `두 어림이 같은 「${a.slice(0, sure)}」까지는 확실해요` : show ? '아직 두 어림이 첫 자리부터 갈라져요' : '';
    const msg = HIST[n] || ''; const m = $('.xp-msg'); if (m.dataset.src !== msg) { m.dataset.src = msg; m.textContent = msg; } m.className = 'xp-msg' + (msg ? ' ok' : '');
    note(); table(); graph();
  }
  // 유휘의 계산 따라가기 · 지금 다각형의 한 변에서 다음 다각형의 한 변으로
  function note() {
    const n = ns[k], s = side[k], el = $('#pi-note');
    if (lastNote === k) return; lastNote = k;
    if (k === MAXK) { el.innerHTML = `<p>${n.toLocaleString('ko-KR')}각형의 한 변은 $${s.toExponential(3).replace(/e([+-]\d+)/, (_, e) => ` \\times 10^{${+e}}`)}$ 이에요. 여기서 멈춰요 · 조충지보다 네 번 더 나아갔어요.</p>`; return; }
    const d = Math.sqrt(1 - (s / 2) ** 2), h = 1 - d, s2 = side[k + 1];
    const f = x => x < 1e-4 ? x.toExponential(4).replace(/e([+-]\d+)/, (_, e) => ` \\times 10^{${+e}}`) : x.toFixed(6);
    el.innerHTML = `<ol>
      <li><b class='c1'>반 변</b> $\\dfrac{s}{2} = \\dfrac{${f(s)}}{2} = ${f(s / 2)}$</li>
      <li><b class='c2'>중심에서 변까지</b> $d = \\sqrt{1^2 - \\left(\\dfrac{s}{2}\\right)^2} = ${f(d)}$</li>
      <li><b class='c3'>남은 높이</b> $h = 1 - d = ${f(h)}$</li>
      <li><b class='c4'>새 변</b> $s' = \\sqrt{\\left(\\dfrac{s}{2}\\right)^2 + h^2} = ${f(s2)}$ → ${(2 * n).toLocaleString('ko-KR')}각형의 한 변</li></ol>
      <p class='pi-tiny'>반지름은 1이에요. 피타고라스 정리를 두 번 쓰면 다음 다각형의 변이 나와요. 유휘는 이 계산을 산가지로 되풀이했어요.</p>`;
  }
  function table() {
    const rows = ns.slice(0, k + 1).map((n, i) => {
      const [lo, hi] = bounds(i), mark = HIST[n] ? ` class='pi-hist' title='${plain(HIST[n])}'` : '';
      return `<tr${mark}><td>${n.toLocaleString('ko-KR')}</td><td>${side[i] < 1e-3 ? side[i].toExponential(3) : side[i].toFixed(6)}</td><td>${fmt(lo, 7)}</td><td>${fmt(hi, 7)}</td><td>${HIST[n] ? HIST[n].split(' · ')[0] : ''}</td></tr>`;
    }).join('');
    const tb = $('#pi-tb'); tb.innerHTML = rows; const w = tb.closest('.pi-tw'); w.scrollTop = w.scrollHeight;
  }
  // 수렴 그래프 · 원주율과의 차이(로그 눈금)
  function graph() {
    const w = gv.clientWidth, h = gv.clientHeight; if (!w) return; gg.clearRect(0, 0, w, h);
    const L = 44, B = 26, T = 12, Rr = 10, x = i => L + i / MAXK * (w - L - Rr), y = e => T + (-Math.log10(e) - 0) / 11 * (h - T - B);
    gg.font = '11px Pretendard, sans-serif'; gg.fillStyle = '#8a8070'; gg.strokeStyle = 'rgba(138,128,112,.25)'; gg.lineWidth = 1;
    const GL = lay('graph', gv); if (GL) GL.clear();
    for (let p = 0; p <= 10; p += 2) { const yy = y(10 ** -p); gg.beginPath(); gg.moveTo(L, yy); gg.lineTo(w - Rr, yy); gg.stroke(); if (GL) GL.add(p ? `$10^{-${p}}$` : '$1$', 4, yy, { anchor: 'left', size: 12, color: '#8a8070', weight: 400, halo: false }); else gg.fillText(p ? '10^-' + p : '1', 4, yy + 4); }
    if (GL) GL.commit();
    gg.fillText('변의 수 →', w - 70, h - 6); gg.fillText('6', x(0) - 3, h - 8); gg.fillText('192', x(5) - 9, h - 8); gg.fillText('3072', x(9) - 12, h - 8);
    const lines = [[0, '#1f6b8f'], [1, '#c8413a']];
    for (const [j, col] of lines) {
      if (j && !$('#pi-out').checked) continue;
      gg.strokeStyle = col; gg.fillStyle = col; gg.lineWidth = 2; gg.beginPath();
      for (let i = 0; i <= k; i++) { const e = Math.max(1e-11, Math.abs(bounds(i)[j] - Math.PI)), X = x(i), Y = y(e); i ? gg.lineTo(X, Y) : gg.moveTo(X, Y); }
      gg.stroke(); for (let i = 0; i <= k; i++) { const e = Math.max(1e-11, Math.abs(bounds(i)[j] - Math.PI)); gg.beginPath(); gg.arc(x(i), y(e), i === k ? 4.5 : 2.5, 0, 7); gg.fill(); }
    }
    gg.fillStyle = '#6b5a3a'; gg.fillText('원주율과의 차이 · 아래로 갈수록 가까워요', L + 6, T + 10);
  }
  // 움직임
  function setK(nk, animate) {
    nk = Math.max(0, Math.min(MAXK, nk)); cancelAnimationFrame(raf);
    if (animate && nk === k + 1 && !reduce) {
      k = nk; grow = 0; const t0 = performance.now();
      const tick = t => { grow = Math.min(1, (t - t0) / 650); grow = 1 - (1 - grow) ** 3; draw(); if (grow < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    } else { k = nk; grow = 1; draw(); }
  }
  function stop() { clearTimeout(timer); timer = 0; $('[data-pi="auto"]').textContent = '저절로 늘려 보기'; }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-pi]'); if (!b) return; const a = b.dataset.pi;
    if (a !== 'auto') stop();
    if (a === 'dbl') setK(k + 1, true); else if (a === 'half') setK(k - 1); else if (a === 'reset') setK(0);
    else if (a === 'auto') {
      if (timer) return stop();
      b.textContent = '멈추기'; if (k >= MAXK) setK(0);
      const step = () => { if (k >= MAXK) return stop(); setK(k + 1, true); timer = setTimeout(step, 1100); }; timer = setTimeout(step, 200);
    } else if (a === 'jump') setK(ns.indexOf(+b.dataset.n));
    else if (a === 'mode') { mode = b.dataset.m; root.querySelectorAll('[data-pi="mode"]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#pi-sub').textContent = mode === 'per' ? '아르키메데스와 조충지처럼 · 안쪽과 바깥 다각형의 둘레로' : '유휘처럼 · 안쪽 다각형의 넓이와, 활꼴을 덮는 직사각형으로'; draw(); }
    else if (a === 'check') check();
  });
  ['#pi-out', '#pi-help'].forEach(s => $(s).addEventListener('change', draw));
  // 도전 · 소수 □자리를 확실히 하려면 몇 각형?
  const sel = $('#pi-cn'); sel.innerHTML = ns.map(n => `<option value='${n}'>${n.toLocaleString('ko-KR')}각형</option>`).join('');
  function need(dg, m) { for (let i = 0; i <= MAXK; i++) { const [lo, hi] = bounds(i, m), p = 10 ** dg; if (Math.floor(lo * p) === Math.floor(hi * p)) return i; } return -1; }
  function check() {
    const dg = +$('#pi-cd').value, guess = ns.indexOf(+sel.value), ans = need(dg, mode), r = $('#pi-cr');
    if (ans < 0) { r.textContent = '이 체험의 범위를 넘어서요'; return; }
    const target = Math.floor(Math.PI * 10 ** dg) / 10 ** dg;
    if (guess === ans) r.innerHTML = `<b class='ok'>정답!</b> ${ns[ans].toLocaleString('ko-KR')}각형에서 처음으로 두 어림이 ${target.toFixed(dg)}… 로 같아져요.`;
    else r.innerHTML = `<b class='no'>${guess < ans ? '아직 부족해요' : '더 적어도 돼요'}</b> · 답은 ${ns[ans].toLocaleString('ko-KR')}각형 (${mode === 'per' ? '둘레' : '넓이'} 방식). 표에서 확인해 보세요.`;
    $('#pi-out').checked = true; setK(ans);
  }
  addEventListener('resize', size); size();
})();
