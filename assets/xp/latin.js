// 체험 · 직교 라틴 방진 만들기
// 방진 A(수)와 방진 B(색)를 칸을 눌러 채운다 · 줄마다 겹치는 칸은 붉게, 두 방진을 겹친 짝이 모두 다르면 「직교」
// 예시: 3차 · 4차 · 5차 · 9차(최석정의 방진과 같은 크기) · 6차는 오일러의 36 장교 문제로 만들 수 없다
(() => {
  const root = document.getElementById('lt'); if (!root) return;
  const COL = ['#c8413a', '#2e7d5b', '#1f6b8f', '#e4b84a', '#7a4fa0', '#d9772b', '#3f9aa8', '#9b5a3c', '#5a6b2e'];
  const CN = ['빨강', '초록', '파랑', '노랑', '보라', '주황', '청록', '갈색', '올리브'];
  let n = 3, A = [], B = [], ro = false;
  const $ = s => root.querySelector(s);
  const blank = () => Array.from({ length: n }, () => Array(n).fill(0));
  function isLatin(M) { const bad = new Set(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const v = M[r][c]; if (!v) continue; for (let k = 0; k < n; k++) { if (k !== c && M[r][k] === v) bad.add(r + ',' + c); if (k !== r && M[k][c] === v) bad.add(r + ',' + c); } } return bad; }
  const full = M => M.every(r => r.every(Boolean));
  function paint() {
    const bA = isLatin(A), bB = isLatin(B), seen = {};
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (A[r][c] && B[r][c]) { const k = A[r][c] + ',' + B[r][c]; seen[k] = (seen[k] || 0) + 1; }
    const cell = (M, r, c, which, bad) => {
      const v = M[r][c];
      const st = which === 'B' && v ? `background:${COL[v - 1]};border-color:${COL[v - 1]}` : '';
      return `<button type='button' class='lt-cell${bad.has(r + ',' + c) ? ' bad' : ''}${ro ? ' ro' : ''}' data-m='${which}' data-r='${r}' data-c='${c}' style='${st}' aria-label='${which} 방진 ${r + 1}행 ${c + 1}열 ${v ? (which === 'A' ? v : CN[v - 1]) : '빈칸'}'>${which === 'A' && v ? v : ''}</button>`;
    };
    const grid = (M, which, bad, title) => `<div class='lt-grid' style='grid-template-columns:repeat(${n}, auto)'><b>${title}</b>${M.map((row, r) => row.map((_, c) => cell(M, r, c, which, bad)).join('')).join('')}</div>`;
    const over = `<div class='lt-grid' style='grid-template-columns:repeat(${n}, auto)'><b>겹치면 (수, 색)</b>${A.map((row, r) => row.map((a, c) => { const b = B[r][c], dup = a && b && seen[a + ',' + b] > 1; return `<span class='lt-cell ro${dup ? ' dup' : ''}' style='${b ? `background:${COL[b - 1]};border-color:${COL[b - 1]}` : ''}'><span class='lt-pair' style='${b ? '' : 'color:var(--ink)'}'>${a || '·'}</span></span>`; }).join('')).join('')}</div>`;
    $('.lt-wrap').innerHTML = grid(A, 'A', bA, '방진 A · 수') + grid(B, 'B', bB, '방진 B · 색') + over;
    const okA = full(A) && !bA.size, okB = full(B) && !bB.size, pairs = Object.keys(seen).length, allPairs = full(A) && full(B);
    let t = '', cls = '';
    if (okA && okB && allPairs && pairs === n * n) { t = `직교합니다! ${n * n}개의 (수, 색) 짝이 모두 다릅니다.`; cls = 'ok'; }
    else if (okA && okB && allPairs) { t = `두 방진 모두 라틴 방진이지만, 같은 짝이 ${n * n - pairs}개 겹쳐요 (붉은 테두리). 직교하지 않습니다.`; cls = 'no'; }
    else if (bA.size || bB.size) { t = '같은 줄(가로·세로)에 같은 수나 색이 있어요 · 붉은 칸을 고쳐 보세요.'; cls = 'no'; }
    else t = `A는 ${okA ? '완성 ✓' : '채우는 중'}, B는 ${okB ? '완성 ✓' : '채우는 중'} · 칸을 누르면 1 → 2 → … 로 바뀝니다.`;
    const m = $('.xp-msg'); m.textContent = t; m.className = 'xp-msg ' + cls;
  }
  root.addEventListener('click', e => {
    const c = e.target.closest('button.lt-cell'); if (c && !ro) { const M = c.dataset.m === 'A' ? A : B, r = +c.dataset.r, k = +c.dataset.c; M[r][k] = (M[r][k] + 1) % (n + 1); paint(); return; }
    const s = e.target.closest('[data-n]'); if (s) { n = +s.dataset.n; A = blank(); B = blank(); ro = false; mark(); paint(); }
    const x = e.target.closest('[data-ex]'); if (x) example(+x.dataset.ex);
    if (e.target.closest('#lt-clear')) { A = blank(); B = blank(); ro = false; paint(); }
    if (e.target.closest('#lt-edit')) { ro = false; paint(); }
  });
  function mark() { root.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n ? 'true' : 'false')); }
  // 예시 · 홀수 차수는 (i+j, i+2j) 를 n 으로 나눈 나머지 · 4차는 원소 넷인 유한체의 곱셈표로 만든다
  function example(k) {
    n = k; ro = true; mark();
    if (k === 4) {
      const mul = [[0, 0, 0, 0], [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2]];
      A = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (i ^ j) + 1));
      B = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (i ^ mul[2][j]) + 1));
    } else {
      A = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i + j) % k + 1));
      B = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i + 2 * j) % k + 1));
    }
    paint();
    const m = $('.xp-msg');
    if (k === 9) m.textContent += ' · 최석정의 『구수략』에 있는 방진과 같은 9차 크기의 예입니다 (배열은 다를 수 있어요).';
  }
  n = 3; A = blank(); B = blank(); mark(); paint();
})();
