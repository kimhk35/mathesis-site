// 체험 · 기하 타일 무늬 만들기
// 한 칸(정사각형) 안에 선을 그리면, 고른 대칭 규칙대로 돌리고 뒤집고 옮겨 평면 전체를 덮는다
(() => {
  const root = document.getElementById('tl'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('.tl-cv'), g = cv.getContext('2d'), pv = $('.tl-cell'), pg = pv.getContext('2d');
  // 대칭 규칙 · 칸 가운데(0.5,0.5)를 기준으로 [x, y] → [x', y'] (칸 좌표 0~1)
  const R = p => [1 - p[1], p[0]], M = p => [1 - p[0], p[1]];
  const ops = {
    p1: [p => p],
    p4: [p => p, R, p => R(R(p)), p => R(R(R(p)))],
    p4m: [p => p, R, p => R(R(p)), p => R(R(R(p))), M, p => R(M(p)), p => R(R(M(p))), p => R(R(R(M(p))))],
  };
  const INFO = { p1: '옮기기만 · 같은 조각이 줄지어 반복돼요', p4: '네 번 돌리기 · 90°씩 돌려 겹쳐요 (거울 없음)', p4m: '돌리기 + 거울 · 이슬람 별 무늬에 가장 많이 쓰인 대칭이에요' };
  const PAL = { lapis: ['#0f2a4a', '#e8c46a', '#2f7fb0'], turq: ['#f4ead2', '#127a7a', '#c8413a'], night: ['#16121f', '#d9b25a', '#7fc4d8'] };
  let sym = 'p4m', pal = 'lapis', n = 4, strokes = [], cur = null, W = 0, H = 0, lw = 3;
  const PRE = {
    // 팔각 별 · 두 정사각형(0°, 45°)의 한 변씩과 이웃 칸으로 잇는 선 · 대칭이 나머지를 채운다
    star8: () => { const r = .4, d = r / Math.SQRT2; return [[[.5 + r, .5], [.5, .5 - r]], [[.5 + d, .5 + d], [.5 - d, .5 + d]], [[.5 + r, .5], [1, .5]]]; },
    knot: () => [[[0, .25], [.25, 0]], [[.25, 1], [0, .75]], [[.15, .5], [.5, .15], [.85, .5], [.5, .85], [.15, .5]], [[.5, .15], [.5, 0]]],
    leaf: () => [[[.5, .5], [.62, .3], [.5, .08], [.38, .3], [.5, .5]], [[.5, .5], [.95, .5]]],
  };
  function size() {
    const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = Math.round(W * 0.62);
    cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    const pw = pv.clientWidth; pv.width = pw * r; pv.height = pw * r; pg.setTransform(r, 0, 0, r, 0, 0); draw();
  }
  function line(ctx, pts, ox, oy, s, f) { ctx.beginPath(); pts.forEach((p, i) => { const q = f(p); i ? ctx.lineTo(ox + q[0] * s, oy + q[1] * s) : ctx.moveTo(ox + q[0] * s, oy + q[1] * s); }); ctx.stroke(); }
  function draw() {
    if (!W) return; const [bg, fg, ac] = PAL[pal], cell = W / n;
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const all = cur ? strokes.concat([cur]) : strokes;
    for (let j = 0; j * cell < H + cell; j++) for (let i = 0; i < n + 1; i++) {
      const ox = i * cell, oy = j * cell;
      ops[sym].forEach(f => { g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; all.forEach((s, i) => { g.strokeStyle = i % 2 ? ac : fg; line(g, s, ox, oy, cell, f); }); });
    }
    if ($('#tl-grid').checked) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.setLineDash([4, 4]); for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, H); g.stroke(); } for (let j = 1; j * cell < H; j++) { g.beginPath(); g.moveTo(0, j * cell); g.lineTo(W, j * cell); g.stroke(); } g.setLineDash([]); }
    // 그리는 칸
    const P = pv.clientWidth; pg.fillStyle = bg; pg.fillRect(0, 0, P, P);
    if (sym === 'p4m') { pg.fillStyle = 'rgba(255,255,255,.08)'; pg.beginPath(); pg.moveTo(P / 2, P / 2); pg.lineTo(P, 0); pg.lineTo(P, P / 2); pg.closePath(); pg.fill(); }
    pg.strokeStyle = 'rgba(255,255,255,.18)'; pg.lineWidth = 1; pg.beginPath(); pg.moveTo(P / 2, 0); pg.lineTo(P / 2, P); pg.moveTo(0, P / 2); pg.lineTo(P, P / 2); if (sym === 'p4m') { pg.moveTo(0, 0); pg.lineTo(P, P); pg.moveTo(P, 0); pg.lineTo(0, P); } pg.stroke();
    ops[sym].forEach((f, k) => { pg.strokeStyle = k ? 'rgba(232,196,106,.35)' : fg; pg.lineWidth = Math.max(2, lw * .8); pg.lineCap = pg.lineJoin = 'round'; for (const s of all) line(pg, s, 0, 0, P, f); });
    $('#tl-info').textContent = INFO[sym];
    $('#tl-count').textContent = `조각 ${strokes.length}개 · 칸 하나에 ${ops[sym].length}번씩 되풀이`;
  }
  // 칸에 그리기
  const pos = e => { const r = pv.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  pv.addEventListener('pointerdown', e => { pv.setPointerCapture(e.pointerId); cur = [pos(e)]; draw(); e.preventDefault(); });
  pv.addEventListener('pointermove', e => { if (!cur) return; const p = pos(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .01) { cur.push(p); draw(); } });
  const end = () => { if (cur && cur.length > 1) strokes.push(cur); cur = null; draw(); };
  pv.addEventListener('pointerup', end); pv.addEventListener('pointercancel', end);
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-tl]'); if (!b) return; const a = b.dataset.tl;
    if (a === 'sym') { sym = b.dataset.v; root.querySelectorAll('[data-tl="sym"]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (a === 'pal') { pal = b.dataset.v; root.querySelectorAll('[data-tl="pal"]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (a === 'pre') { strokes = PRE[b.dataset.v](); }
    else if (a === 'undo') strokes.pop(); else if (a === 'clear') strokes = [];
    else if (a === 'save') { const l = document.createElement('a'); l.download = 'MATHESIS-타일무늬.png'; l.href = cv.toDataURL('image/png'); l.click(); }
    draw();
  });
  $('#tl-n').addEventListener('input', e => { n = +e.target.value; draw(); });
  $('#tl-w').addEventListener('input', e => { lw = +e.target.value; draw(); });
  $('#tl-grid').addEventListener('change', draw);
  strokes = PRE.star8();
  addEventListener('resize', size); size();
})();
