// 체험 · 프랙털 무늬 만들기 (고리 마을 · 삼각형 조각 · 가지 뻗는 나무 · 십자 무늬)
(() => {
  const root = document.getElementById('fx'); if (!root) return;
  const $ = s => root.querySelector(s), cv = $('.fx-cv'), g = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  const PAL = { earth: ['#3a2414', '#c9773a', '#e9c27a', '#f6e6c4'], kente: ['#1f3f6a', '#e0b040', '#2f7a4a', '#c8413a'], night: ['#0c1424', '#5fc4b2', '#f2c35b', '#c9d6ff'] };
  let shape = 'village', K = 2, pal = 'earth', W = 0, H = 0, timer = 0;
  // 모양마다 · 조각 수 a, 줄어드는 비율 r, 「전체」의 이름과 값
  const INFO = {
    village: { a: 8, r: '\\frac{1}{5}', rv: 0.2, what: '가장 작은 집', tot: k => `$${8 ** k}$ 채`, th: '가장 작은 집', say: '큰 고리 둘레에 작은 고리 여덟 개, 그 고리 둘레에 또 여덟 개. 바일라 마을의 「고리 안의 고리」를 단순하게 만든 모형이에요.' },
    tri: { a: 3, r: '\\frac{1}{2}', rv: 0.5, tot: k => k ? `$\\left(\\frac{3}{4}\\right)^{${k}} \\approx ${(0.75 ** k).toFixed(3)}$` : '$1$', th: '남은 넓이', say: '삼각형을 절반 크기 넷으로 나누고 가운데를 비워요. 조각은 3 배, 넓이는 $\\frac{3}{4}$ 배씩 줄어요.' },
    tree: { a: 2, r: '\\frac{7}{10}', rv: 0.7, tot: k => `$${(Array.from({ length: k + 1 }, (_, i) => 2 ** i * 0.7 ** i).reduce((s, v) => s + v, 0)).toFixed(2)}$ 배`, th: '가지 길이의 합', say: '가지 끝마다 두 갈래로 나뉘고, 새 가지는 70 % 길이예요. 끝의 수는 2 배씩 늘어요.' },
    cross: { a: 5, r: '\\frac{1}{3}', rv: 1 / 3, tot: k => k ? `$\\left(\\frac{5}{9}\\right)^{${k}} \\approx ${((5 / 9) ** k).toFixed(3)}$` : '$1$', th: '남은 넓이', say: '정사각형을 아홉 칸으로 나누어 가운데와 십자 네 칸만 남겨요. 직물과 조각 무늬에서 자주 보이는 반복이에요.' },
  };
  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = Math.round(W * 0.9); cv.width = W * r; cv.height = H * r; cv.style.height = H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); draw(); }
  function draw() {
    if (!W) return; const [bg, c1, c2, c3] = PAL[pal];
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const S = Math.min(W, H) * 0.88, cx = W / 2, cy = H / 2;
    if (shape === 'village') {
      const ring = (x, y, r, d) => {
        g.strokeStyle = [c2, c1, c3][d % 3]; g.lineWidth = Math.max(0.6, r * 0.09); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
        if (d >= K) { g.fillStyle = c1; g.beginPath(); g.arc(x, y, r * 0.35, 0, 7); g.fill(); return; }
        for (let k = 0; k < 8; k++) { const a = Math.PI / 2 + k * Math.PI / 4; ring(x + r * 0.72 * Math.cos(a), y + r * 0.72 * Math.sin(a), r * 0.2, d + 1); }
        // 입구 쪽(아래)의 큰 집 · 족장의 고리
        g.fillStyle = c3; g.globalAlpha = 0.25; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.22, 0, 7); g.fill(); g.globalAlpha = 1;
      };
      ring(cx, cy, S / 2, 0);
    }
    if (shape === 'tri') {
      const tri = (x, y, s, d) => {
        if (d >= K) { g.fillStyle = [c1, c2, c3][d % 3]; g.beginPath(); g.moveTo(x, y - s * 0.866 / 2); g.lineTo(x - s / 2, y + s * 0.866 / 2); g.lineTo(x + s / 2, y + s * 0.866 / 2); g.closePath(); g.fill(); return; }
        const h = s * 0.866;
        tri(x, y - h / 4, s / 2, d + 1); tri(x - s / 4, y + h / 4, s / 2, d + 1); tri(x + s / 4, y + h / 4, s / 2, d + 1);
      };
      tri(cx, cy + S * 0.04, S, 0);
    }
    if (shape === 'tree') {
      const br = (x, y, len, ang, d) => {
        const x2 = x + len * Math.cos(ang), y2 = y + len * Math.sin(ang);
        g.strokeStyle = d === K ? c3 : d % 2 ? c2 : c1; g.lineWidth = Math.max(1, 10 * 0.68 ** d); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
        if (d >= K) { g.fillStyle = c3; g.beginPath(); g.arc(x2, y2, 3, 0, 7); g.fill(); return; }
        br(x2, y2, len * 0.7, ang - 0.5, d + 1); br(x2, y2, len * 0.7, ang + 0.5, d + 1);
      };
      br(cx, cy + S * 0.46, S * 0.3, -Math.PI / 2, 0);
    }
    if (shape === 'cross') {
      const cr = (x, y, s, d) => {
        if (d >= K) { g.fillStyle = [c1, c2, c3][(d + Math.round(x + y)) % 3]; g.fillRect(x - s / 2, y - s / 2, s, s); return; }
        const t = s / 3; [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([i, j]) => cr(x + i * t, y + j * t, t, d + 1));
      };
      cr(cx, cy, S, 0);
    }
  }
  function read() {
    const I = INFO[shape];
    $('#fx-kv').textContent = K; $('#fx-th').textContent = I.th;
    $('#fx-tb').innerHTML = Array.from({ length: K + 1 }, (_, k) => `<tr${k === K ? " class='now'" : ''}><td>${k}</td><td>${T(`$${I.a}^{${k}} = ${I.a ** k}$`)}</td><td>${T(k ? `$\\left(${I.r}\\right)^{${k}}$` : '$1$')}</td><td>${T(I.tot(k))}</td></tr>`).join('');
    const dim = Math.log(I.a) / Math.log(1 / I.rv);
    $('#fx-read').innerHTML = T(I.say + (shape === 'tree' ? '' : `<br>조각이 $${I.a}$ 배, 크기가 $${I.r}$ 배가 되므로 $${I.a} = \\left(${I.r}\\right)^{-d}$ 를 풀면 $d \\approx ${dim.toFixed(3)}$ · 이 모양의 「차원」이라 부르기도 해요.`));
  }
  function stop() { clearInterval(timer); timer = 0; const b = root.querySelector("[data-fx='play']"); if (b) b.textContent = '단계 따라가기'; }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-fx]'); if (!b) return; const a = b.dataset.fx;
    if (a === 'shape') { shape = b.dataset.v; root.querySelectorAll("[data-fx='shape']").forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fx-k').max = shape === 'village' ? 3 : shape === 'cross' ? 5 : shape === 'tree' ? 10 : 6; K = Math.min(K, +$('#fx-k').max); $('#fx-k').value = K; draw(); read(); }
    if (a === 'pal') { pal = b.dataset.v; root.querySelectorAll("[data-fx='pal']").forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }
    if (a === 'play') { if (timer) return stop(); b.textContent = '멈추기'; K = 0; $('#fx-k').value = 0; draw(); read(); timer = setInterval(() => { if (K >= +$('#fx-k').max) return stop(); K++; $('#fx-k').value = K; draw(); read(); }, reduce ? 1400 : 900); }
    if (a === 'save') { const l = document.createElement('a'); l.download = `MATHESIS-fractal-${shape}-${K}.png`; l.href = cv.toDataURL('image/png'); l.click(); }
  });
  $('#fx-k').addEventListener('input', e => { K = +e.target.value; draw(); read(); });
  $('#fx-k').max = 3;
  addEventListener('resize', size);
  addEventListener('mathesis-math', read);
  size(); read();
})();
