// 체험 · 알콰리즈미의 사각형 풀이 (x² + bx = c 를 정사각형 완성으로)
// 다섯 걸음: 정사각형 → 직사각형 반씩 둘로 → 빈 모서리 채우기 → 큰 정사각형 → 답
(() => {
  const root = document.getElementById('kw'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('canvas'), g = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let b = 10, c = 39, step = 0, t = 1, W = 0, raf = 0;
  const MM = () => window.MathesisMath; let LAB = null;
  const lay = () => (LAB = LAB || (MM() && MM().overlay(cv)));
  addEventListener('mathesis-math', () => draw());
  const STEPS = [
    ['정사각형 하나', b => `모르는 변 $x$ 로 정사각형 $x^2$ 을 그립니다. 우리는 $x^2$ 과 $${b}x$ 를 더하면 $${c}$ 이 된다는 것만 압니다.`],
    ['직사각형을 반으로', b => `$${b}x$ 는 가로 $x$, 세로 $${b}$ 인 직사각형입니다. 알콰리즈미는 이것을 반으로 갈라 ($${fmt(b / 2)} \\times x$ 두 개) 정사각형의 오른쪽과 아래에 붙였습니다.`],
    ['빈 모서리', b => `오른쪽 아래에 한 변 $${fmt(b / 2)}$ 인 작은 정사각형 자리가 비어 있습니다. 그 넓이는 $${fmt(b / 2)}^2 = ${fmt(b * b / 4)}$ 입니다.`],
    ['큰 정사각형 완성', b => `빈 모서리를 채우면(자브르 · 완성) 양쪽에 $${fmt(b * b / 4)}$ 을 더한 셈입니다. 큰 정사각형의 넓이는 $${c} + ${fmt(b * b / 4)} = ${fmt(c + b * b / 4)}$ 입니다.`],
    ['답', b => { const R = Math.sqrt(c + b * b / 4); return `큰 정사각형의 한 변은 $\\sqrt{${fmt(c + b * b / 4)}} = ${fmt(R)}$. 처음 정사각형의 변은 $${fmt(R)} - ${fmt(b / 2)} = ${fmt(R - b / 2)}$ 입니다. 그러니 $x = ${fmt(R - b / 2)}$.`; }],
  ];
  function fmt(x) { return Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(3).replace(/0+$/, ''); }
  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; cv.width = W * r; cv.height = W * 0.86 * r; g.setTransform(r, 0, 0, r, 0, 0); draw(); }
  function rect(x, y, w, h, fill, stroke, a = 1) { g.globalAlpha = a; g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeStyle = stroke; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.globalAlpha = 1; }
  function label(s, x, y, col = '#16313f', sz = 16, alpha) { const L = lay(); if (L) { L.add(s, x, y, { color: col, size: sz + 2, halo: false, alpha }); return; } g.font = `700 ${sz}px Pretendard, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s.replace(/\$/g, '').replace('^2', '²').replace(/\\sqrt\{([^}]*)\}/, '√$1'), x, y); }
  function draw() {
    if (!W) return; const H = W * 0.86; g.clearRect(0, 0, W, H); const LL = lay(); if (LL) LL.clear();
    const x = Math.sqrt(c + b * b / 4) - b / 2, R = x + b / 2, unit = Math.min(W, H) * 0.78 / R, o = [W * 0.1, H * 0.08];
    const e = reduce ? 1 : 1 - (1 - t) ** 3;
    // 큰 정사각형의 틀(완성 뒤)
    if (step >= 3) { g.setLineDash([6, 5]); g.strokeStyle = '#a8673a'; g.lineWidth = 2; g.strokeRect(o[0], o[1], R * unit, R * unit); g.setLineDash([]); }
    // x²
    rect(o[0], o[1], x * unit, x * unit, '#cfe0ea', '#1f6b8f'); label('$x^2$', o[0] + x * unit / 2, o[1] + x * unit / 2, '#1f6b8f', 22);
    if (step === 0) {
      // bx 직사각형은 아직 옆에 따로
      const bx = o[0] + x * unit + 30;
      rect(bx, o[1], Math.min(b, (W - bx - 10) / unit) * unit * 0.5, x * unit, '#f2d9a6', '#a8673a');
      label(`$${b}x$`, bx + Math.min(b, (W - bx - 10) / unit) * unit * 0.25, o[1] + x * unit / 2, '#7a4a1e');
    }
    if (step >= 1) {
      const k = step === 1 ? e : 1, h = b / 2 * unit;
      // 오른쪽 · 아래 직사각형이 미끄러져 들어온다
      rect(o[0] + x * unit + (1 - k) * 40, o[1], h, x * unit, '#f2d9a6', '#a8673a', k);
      rect(o[0], o[1] + x * unit + (1 - k) * 40, x * unit, h, '#f2d9a6', '#a8673a', k);
      label(`$${fmt(b / 2)}x$`, o[0] + x * unit + h / 2, o[1] + x * unit / 2, '#7a4a1e', 16, k);
      label(`$${fmt(b / 2)}x$`, o[0] + x * unit / 2, o[1] + x * unit + h / 2, '#7a4a1e', 16, k);
      // 변의 길이 표시
      label('$x$', o[0] + x * unit / 2, o[1] - 11, '#5b6b72', 13); label(`$${fmt(b / 2)}$`, o[0] + x * unit + h / 2, o[1] - 11, '#5b6b72', 13);
      label('$x$', o[0] - 13, o[1] + x * unit / 2, '#5b6b72', 13); label(`$${fmt(b / 2)}$`, o[0] - 13, o[1] + x * unit + h / 2, '#5b6b72', 13);
    }
    if (step >= 2) {
      const h = b / 2 * unit, X = o[0] + x * unit, Y = o[1] + x * unit;
      if (step === 2) { g.setLineDash([5, 4]); g.strokeStyle = '#c8413a'; g.lineWidth = 2.5; g.strokeRect(X, Y, h, h); g.setLineDash([]); label('$?$', X + h / 2, Y + h / 2, '#c8413a', 24); }
      else { const k = step === 3 ? e : 1; g.save(); g.translate(X + h / 2, Y + h / 2); g.scale(k, k); rect(-h / 2, -h / 2, h, h, '#f6c7b8', '#c8413a'); g.restore(); label(`$${fmt(b * b / 4)}$`, X + h / 2, Y + h / 2, '#a33a2a', 18); }
    }
    if (step >= 4) {
      const k = step === 4 ? e : 1; g.globalAlpha = k;
      g.strokeStyle = '#2e8b57'; g.lineWidth = 4; g.beginPath(); g.moveTo(o[0], o[1] + R * unit + 14); g.lineTo(o[0] + R * unit, o[1] + R * unit + 14); g.stroke();
      label(`큰 변 $${fmt(R)}$`, o[0] + R * unit / 2, o[1] + R * unit + 30, '#2e8b57', 15, k);
      g.strokeStyle = '#1f6b8f'; g.beginPath(); g.moveTo(o[0], o[1] + R * unit + 46); g.lineTo(o[0] + x * unit, o[1] + R * unit + 46); g.stroke();
      if (o[1] + R * unit + 62 < H) label(`$x = ${fmt(x)}$`, o[0] + x * unit / 2, o[1] + R * unit + 62, '#1f6b8f', 15, k);
      g.globalAlpha = 1;
    }
    if (LL) LL.commit();
    const eq = `x^2 + ${b}x = ${c}`; if ($('#kw-eq').dataset.tex !== eq) { $('#kw-eq').dataset.tex = eq; $('#kw-eq').innerHTML = MM() && MM().ready() ? MM().tex(eq) : `$${eq}$`; }
    $('#kw-step').textContent = `${step + 1} / ${STEPS.length} · ${STEPS[step][0]}`;
    const say = STEPS[step][1](b); if ($('#kw-say').dataset.src !== say) { $('#kw-say').dataset.src = say; $('#kw-say').innerHTML = MM() && MM().ready() ? MM().mix(say) : say; }
    root.querySelectorAll('.kw-dots i').forEach((d, i) => d.classList.toggle('on', i <= step));
    $('[data-kw="prev"]').disabled = step === 0; $('[data-kw="next"]').disabled = step === STEPS.length - 1;
  }
  function go(s) {
    step = Math.max(0, Math.min(STEPS.length - 1, s)); cancelAnimationFrame(raf); t = 0; const t0 = performance.now();
    const tick = n => { t = Math.min(1, (n - t0) / 600); draw(); if (t < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    const m = $('.xp-msg'); m.textContent = ''; m.className = 'xp-msg';
  }
  function setEq(nb, nc) { b = nb; c = nc; $('#kw-b').value = b; $('#kw-c').value = c; $('#kw-bv').textContent = b; $('#kw-cv').textContent = c; go(0); }
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-kw]'); if (!el) return; const a = el.dataset.kw;
    if (a === 'next') go(step + 1); else if (a === 'prev') go(step - 1); else if (a === 'reset') go(0);
    else if (a === 'preset') setEq(+el.dataset.b, +el.dataset.c);
    else if (a === 'random') { const xs = 1 + Math.floor(Math.random() * 9), bs = 2 * (1 + Math.floor(Math.random() * 8)); setEq(bs, xs * xs + bs * xs); }
    else if (a === 'check') {
      const v = parseFloat($('#kw-ans').value), x = Math.sqrt(c + b * b / 4) - b / 2, m = $('.xp-msg');
      if (isNaN(v)) { m.textContent = '수를 적어 보세요'; m.className = 'xp-msg no'; return; }
      if (Math.abs(v - x) < 0.01) { go(4); m.textContent = `맞았어요! $${fmt(v)}^2 + ${b} \\cdot ${fmt(v)} = ${fmt(v * v + b * v)}$`; m.className = 'xp-msg ok'; }
      else { m.textContent = `$${fmt(v)}^2 + ${b} \\cdot ${fmt(v)} = ${fmt(v * v + b * v)}$ 이라 $${c}$ 과 달라요. 그림을 한 걸음씩 따라가 보세요.`; m.className = 'xp-msg no'; }
    }
  });
  $('#kw-b').addEventListener('input', e => { b = +e.target.value; $('#kw-bv').textContent = b; draw(); });
  $('#kw-c').addEventListener('input', e => { c = +e.target.value; $('#kw-cv').textContent = c; draw(); });
  addEventListener('resize', size); size();
})();
