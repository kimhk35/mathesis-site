// 체험 · 소나 한붓그리기 (점 격자를 감아 도는 선 · 오일러의 한붓그리기 조건)
(() => {
  const root = document.getElementById('sn'); if (!root) return;
  const $ = s => root.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const COL = ['#f2c35b', '#e2775a', '#5fc4b2', '#8a9cff', '#d68ad0', '#9bd36a', '#f39a5b', '#6fb3e8', '#e0d08a'];

  // ── 소나 그리기 · 점은 홀수 좌표 (2i+1, 2j+1), 선은 x+y 가 홀수인 틈을 대각선으로 지나며 테두리에서 꺾인다
  const cv = $('.sn-cv'), g = cv.getContext('2d');
  let m = 3, n = 4, loops = [], W = 0, H = 0, raf = 0, t0 = 0;
  const seen = [];
  function trace() {
    // 선분(이웃한 두 틈 사이)마다 한 줄에만 속하므로, 아직 안 그린 선분에서 출발해 한 바퀴씩 따라간다
    const X = 2 * m, Y = 2 * n, done = new Set(); loops = [];
    const seg = (a, b, c, d) => (a < c || (a === c && b < d)) ? `${a},${b}-${c},${d}` : `${c},${d}-${a},${b}`;
    for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) {
      if ((x + y) % 2 === 0) continue;
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        if (x + sx < 0 || x + sx > X || y + sy < 0 || y + sy > Y || done.has(seg(x, y, x + sx, y + sy))) continue;
        let dx = sx, dy = sy, px = x, py = y; const pts = [[px, py]], key0 = `${px},${py},${dx},${dy}`;
        for (let guard = 0; guard < 8 * (X + 1) * (Y + 1); guard++) {
          done.add(seg(px, py, px + dx, py + dy)); px += dx; py += dy;
          if (px <= 0 || px >= X) dx = -dx;
          if (py <= 0 || py >= Y) dy = -dy;
          if (`${px},${py},${dx},${dy}` === key0) break;
          pts.push([px, py]);
        }
        loops.push(pts);
      }
    }
  }
  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = Math.round(W * 0.78); cv.width = W * r; cv.height = H * r; cv.style.height = H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); paint(1); }
  function geom() { const u = Math.min((W - 30) / (2 * m), (H - 30) / (2 * n)); return { u, ox: (W - 2 * m * u) / 2, oy: (H - 2 * n * u) / 2 }; }
  function paint(prog) {
    if (!W) return; const { u, ox, oy } = geom(); g.clearRect(0, 0, W, H);
    // 모래 · 점
    g.fillStyle = '#efe0bf'; g.beginPath(); g.roundRect(ox - 8, oy - 8, 2 * m * u + 16, 2 * n * u + 16, 16); g.fill();
    g.fillStyle = '#5a3a1a'; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { g.beginPath(); g.arc(ox + (2 * i + 1) * u, oy + (2 * j + 1) * u, Math.max(2.5, u * 0.16), 0, 7); g.fill(); }
    // 선 · 꺾이는 점은 둥글게 (꼭짓점 사이의 중점을 이은 2차 곡선)
    const total = loops.reduce((s, L) => s + L.length, 0); let left = prog * total;
    loops.forEach((L, k) => {
      const cnt = Math.min(L.length, Math.max(0, left)); left -= L.length; if (cnt <= 1) return;
      const P = L.map(([x, y]) => [ox + x * u, oy + y * u]), N = L.length, mid = i => { const a = P[i % N], b = P[(i + 1) % N]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      g.strokeStyle = COL[k % COL.length]; g.lineWidth = Math.max(2.4, u * 0.18); g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); let s = mid(0); g.moveTo(s[0], s[1]);
      const steps = cnt >= N ? N : Math.floor(cnt);
      for (let i = 1; i <= steps; i++) { const c = P[i % N], e = mid(i); g.quadraticCurveTo(c[0], c[1], e[0], e[1]); }
      g.stroke();
    });
  }
  function read() {
    const k = loops.length, d = gcd(m, n);
    $('#sn-read').innerHTML = T(`<b>${m} × ${n} 격자 · 선 ${k} 줄</b><br>` + (k === 1 ? '손가락을 한 번도 떼지 않고 모든 점을 감았어요. 처음 자리로 돌아와 닫혀요.' : `선이 ${k} 줄로 나뉘었어요. 한 줄로 그리려면 가로와 세로가 서로소가 되게 골라 보세요.`)
      + `<br>$\\gcd(${m}, ${n}) = ${d}$` + (d === k ? ' · 선의 수와 같아요' : ''));
    const key = `${m}×${n}`;
    if (!seen.some(r => r[0] === key)) { seen.unshift([key, k, d]); if (seen.length > 8) seen.pop(); }
    $('#sn-tb').innerHTML = seen.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('');
  }
  function draw(anim) {
    m = +$('#sn-m').value; n = +$('#sn-n').value; $('#sn-mv').textContent = m; $('#sn-nv').textContent = n;
    trace(); cancelAnimationFrame(raf);
    if (!anim || reduce) { paint(1); read(); return; }
    t0 = performance.now(); const dur = 1800 + 120 * (m + n);
    const step = now => { const p = Math.min(1, (now - t0) / dur); paint(p); if (p < 1) raf = requestAnimationFrame(step); else read(); };
    raf = requestAnimationFrame(step);
  }

  // ── 한붓그리기 · 점을 차례로 눌러 모든 선을 한 번씩
  const GR = {
    house: { v: [[200, 40], [110, 120], [290, 120], [110, 260], [290, 260]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]], name: '열린 집' },
    star: { v: [0, 1, 2, 3, 4].map(k => [200 + 120 * Math.cos(-Math.PI / 2 + k * 2 * Math.PI / 5), 155 + 120 * Math.sin(-Math.PI / 2 + k * 2 * Math.PI / 5)]), e: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]], name: '별' },
    k7: { v: [[200, 50], [200, 250], [80, 150], [330, 150]], e: [[0, 2], [0, 2], [1, 2], [1, 2], [0, 3], [1, 3], [2, 3]], name: '쾨니히스베르크 다리' },
    k8: { v: [[200, 50], [200, 250], [80, 150], [330, 150]], e: [[0, 2], [0, 2], [1, 2], [1, 2], [0, 3], [1, 3], [2, 3], [0, 1]], name: '다리 하나 더' },
  };
  let gk = 'house', path = [], used = [];
  const deg = G => G.v.map((_, i) => G.e.filter(([a, b]) => a === i || b === i).length);
  function edgePath(G, k) {
    const [a, b] = G.e[k], twin = G.e.map((e, j) => j).filter(j => (G.e[j][0] === a && G.e[j][1] === b) || (G.e[j][0] === b && G.e[j][1] === a));
    const [x1, y1] = G.v[a], [x2, y2] = G.v[b], idx = twin.indexOf(k), bend = twin.length > 1 ? (idx === 0 ? -40 : 40) : 0;
    const mx = (x1 + x2) / 2 - bend * (y2 - y1) / Math.hypot(x2 - x1, y2 - y1), my = (y1 + y2) / 2 + bend * (x2 - x1) / Math.hypot(x2 - x1, y2 - y1);
    return `M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
  }
  function paintG() {
    const G = GR[gk], D = deg(G), odd = D.filter(d => d % 2).length, cur = path[path.length - 1];
    $('#sn-g').innerHTML = G.e.map((_, k) => `<path d='${edgePath(G, k)}' class='sn-e${used.includes(k) ? ' used' : ''}'/>`).join('')
      + G.v.map(([x, y], i) => `<g class='sn-v${D[i] % 2 ? ' odd' : ''}${i === cur ? ' cur' : ''}' data-v='${i}' tabindex='0' role='button' aria-label='점 ${i + 1} · 선 ${D[i]}개'><circle cx='${x}' cy='${y}' r='17'/><text x='${x}' y='${y + 5}' text-anchor='middle'>${D[i]}</text></g>`).join('');
    let msg = `<b>${G.name}</b> · 점 안의 수는 그 점에 모이는 선의 수예요. 홀수인 점(주황)은 <b>${odd}개</b>.<br>`;
    msg += odd === 0 ? '홀수 점이 없으니 어디서 시작해도 한붓그리기가 되고, 시작한 점으로 돌아와요.' : odd === 2 ? '홀수 점이 2 개이니 한붓그리기가 돼요. 한쪽 홀수 점에서 시작해 다른 쪽에서 끝나요.' : `홀수 점이 ${odd} 개라 한붓그리기는 불가능해요. 그래도 해 보면 어디서 막히는지 알 수 있어요.`;
    if (used.length === G.e.length) msg += '<br><b>모든 선을 한 번씩 지났어요!</b>';
    else if (path.length) {
      const can = G.e.some(([a, b], k) => !used.includes(k) && (a === cur || b === cur));
      msg += `<br>지난 선 ${used.length} / ${G.e.length}` + (can ? '' : ' · <b>더 갈 길이 없어요.</b> 「한 걸음 무르기」로 다른 길을 골라 보세요.');
    } else msg += '<br>시작할 점을 누르세요.';
    $('#sn-eread').innerHTML = msg;
  }
  function tapV(i) {
    const G = GR[gk]; if (!path.length) { path = [i]; paintG(); return; }
    const cur = path[path.length - 1], k = G.e.findIndex(([a, b], j) => !used.includes(j) && ((a === cur && b === i) || (b === cur && a === i)));
    if (k < 0) return; used.push(k); path.push(i); paintG();
  }

  root.addEventListener('click', e => {
    const v = e.target.closest('.sn-v'); if (v) { tapV(+v.dataset.v); return; }
    const b = e.target.closest('[data-sn]'); if (!b) return; const a = b.dataset.sn;
    if (a === 'tab') { root.querySelectorAll("[data-sn='tab']").forEach(x => x.setAttribute('aria-pressed', x === b)); root.querySelectorAll('.sn-pane').forEach(p => (p.hidden = p.dataset.pane !== b.dataset.v)); if (b.dataset.v === 'draw') size(); }
    if (a === 'go') draw(true);
    if (a === 'quick') draw(false);
    if (a === 'g') { gk = b.dataset.v; path = []; used = []; root.querySelectorAll("[data-sn='g']").forEach(x => x.setAttribute('aria-pressed', x === b)); paintG(); }
    if (a === 'undo') { if (used.length) { used.pop(); path.pop(); } else path = []; paintG(); }
    if (a === 'reset') { path = []; used = []; paintG(); }
  });
  root.addEventListener('keydown', e => { const v = e.target.closest('.sn-v'); if (v && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapV(+v.dataset.v); } });
  ['#sn-m', '#sn-n'].forEach(s => $(s).addEventListener('input', () => draw(false)));
  addEventListener('resize', size);
  addEventListener('mathesis-math', () => { read(); paintG(); });
  draw(false); size(); paintG();
})();
