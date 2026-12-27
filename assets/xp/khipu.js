// 체험 · 키푸 매듭 읽기 (매듭 짓기 · 읽기 · 합계 끈이 있는 창고 장부)
(() => {
  const root = document.getElementById('kp'); if (!root) return;
  const $ = s => root.querySelector(s);
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  const CORD = ['#b5523b', '#c9973f', '#5c7d4a', '#3f6f8f', '#8a5a8a', '#a07a4a'];
  const PLACE_Y = [300, 220, 150, 80];   // 일 · 십 · 백 · 천의 자리 (주 끈에서 멀수록 작은 자리)

  // 끈 하나 · x 위치, 수 v, 색 · 십 이상은 단순 매듭(동그라미)을 그 수만큼, 일의 자리는 긴 매듭(감은 횟수), 1 은 8 자 매듭
  function cord(x, v, col, top = 40, len = 300, hide = false) {
    let s = `<path d='M${x} ${top}C${x - 3} ${top + len * 0.4} ${x + 3} ${top + len * 0.7} ${x} ${top + len}' stroke='${col}' stroke-width='5' fill='none' stroke-linecap='round'/>`;
    if (hide) return s + `<text x='${x}' y='${top + len / 2}' text-anchor='middle' class='kp-q'>?</text>`;
    const d = [v % 10, Math.floor(v / 10) % 10, Math.floor(v / 100) % 10, Math.floor(v / 1000) % 10];
    d.forEach((n, p) => {
      const y = top + (PLACE_Y[p] - 40) * len / 300;
      if (!n) return;
      if (p === 0) {
        if (n === 1) s += `<path d='M${x - 6} ${y - 8}c12 0 12 8 0 8s-12 8 0 8' stroke='#2a1a0e' stroke-width='4' fill='none'/>`;
        else { s += `<rect x='${x - 7}' y='${y - n * 3.2}' width='14' height='${n * 6.4}' rx='7' fill='#2a1a0e'/>`; for (let k = 1; k < n; k++) s += `<path d='M${x - 7} ${y - n * 3.2 + k * 6.4}h14' stroke='#f3e3c0' stroke-opacity='.45'/>`; }
      } else { const sp = Math.min(14, 54 / n) * len / 300, r = Math.min(6, sp * 0.46 + 1.2); for (let k = 0; k < n; k++) s += `<circle cx='${x}' cy='${(y - (n - 1) * sp / 2 + k * sp).toFixed(1)}' r='${r.toFixed(1)}' fill='#2a1a0e'/>`; }
    });
    return s;
  }
  const mainCord = (w) => `<path d='M10 32H${w - 10}' stroke='#7a5a3a' stroke-width='9' stroke-linecap='round'/>`;
  const guides = (w) => ['일', '십', '백', '천'].map((n, p) => `<text x='${w - 8}' y='${PLACE_Y[p] + 4}' text-anchor='end' class='kp-g'>${n}</text><path d='M14 ${PLACE_Y[p]}H${w - 30}' class='kp-gl'/>`).join('');

  // ── 매듭 짓기
  function tie() {
    const v = Math.max(0, Math.min(9999, parseInt(String($('#kp-num').value).replace(/\D/g, '')) || 0));
    $('#kp-tie').innerHTML = mainCord(240) + guides(240) + cord(110, v, CORD[1]);
    const d = [Math.floor(v / 1000) % 10, Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10], nm = ['천', '백', '십', '일'];
    $('#kp-tread').innerHTML = T(`<b>${v}</b><br>` + d.map((n, i) => `${nm[i]}의 자리 ${n} · ${n === 0 ? '매듭 없음 (0)' : i === 3 ? (n === 1 ? '8 자 매듭' : `${n} 번 감은 긴 매듭`) : `단순 매듭 ${n} 개`}`).join('<br>'));
  }
  // ── 읽기
  let rv = 0;
  function newRead() { rv = Math.floor(Math.random() * (Math.random() < 0.4 ? 999 : 9999)) + 1; $('#kp-rd').innerHTML = mainCord(240) + guides(240) + cord(110, rv, CORD[Math.floor(Math.random() * CORD.length)]); $('#kp-ans').value = ''; $('#kp-rread').innerHTML = '매듭의 자리와 모양을 보고 수를 적어 보세요.'; }
  function check() {
    const a = parseInt($('#kp-ans').value); if (!Number.isFinite(a)) return;
    $('#kp-rread').innerHTML = a === rv ? `<b>맞았어요! ${rv}</b> · 「다른 끈」으로 또 읽어 보세요.` : `아쉬워요. 다시 볼까요? 맨 아래(일의 자리)는 긴 매듭의 감은 횟수, 위로 갈수록 단순 매듭 수예요.` + (a > 0 ? `<br><small>(${a} 이 아니에요)</small>` : '');
  }
  // ── 창고 장부 · 아래 끈 넷 + 위로 올린 합계 끈
  let L = [], hidden = -1, shown = false;
  function newLedger(broken) {
    L = Array.from({ length: 4 }, () => 10 + Math.floor(Math.random() * 290)); hidden = broken ? Math.floor(Math.random() * 4) : -1; shown = false; ledger();
  }
  function ledger() {
    const sum = L.reduce((a, b) => a + b, 0);
    let s = mainCord(520) + guides(520);
    L.forEach((v, i) => { s += cord(80 + i * 90, v, CORD[i], 40, 300, i === hidden && !shown) + `<text x='${80 + i * 90}' y='352' text-anchor='middle' class='kp-n'>${i === hidden && !shown ? '끊김' : shown ? v : '끈 ' + (i + 1)}</text>`; });
    // 합계 끈은 위로 올려 단다 · 작게 그려 길이를 줄인다
    s += `<g transform='translate(450 0)'>${cord(0, sum, '#e0b040', 40, 300)}</g><text x='450' y='352' text-anchor='middle' class='kp-n'>합계 끈</text>`;
    $('#kp-ld').innerHTML = s;
    $('#kp-lread').innerHTML = T(hidden >= 0
      ? (shown ? `끊긴 끈 ${hidden + 1} 의 수는 합계에서 나머지를 빼면 돼요. $${sum} - (${L.filter((_, i) => i !== hidden).join(' + ')}) = ${L[hidden]}$` : `끈 ${hidden + 1} 이 끊겨 매듭을 읽을 수 없어요. 노란 합계 끈을 이용해 끊긴 끈의 수를 되찾아 보세요.`)
      : (shown ? `$${L.join(' + ')} = ${sum}$ · 합계 끈과 꼭 맞아요. 이런 구조 덕분에 연구자들은 매듭이 수라는 것을 확신했어요.` : '네 끈의 수를 읽어 더하고, 노란 합계 끈의 수와 같은지 확인해 보세요.'));
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-kp]'); if (!b) return; const a = b.dataset.kp;
    if (a === 'tab') { root.querySelectorAll("[data-kp='tab']").forEach(x => x.setAttribute('aria-pressed', x === b)); root.querySelectorAll('.kp-pane').forEach(p => (p.hidden = p.dataset.pane !== b.dataset.v)); }
    if (a === 'ex') { $('#kp-num').value = b.dataset.v; tie(); }
    if (a === 'check') check();
    if (a === 'new') newRead();
    if (a === 'lnew') newLedger(false);
    if (a === 'broken') newLedger(true);
    if (a === 'lshow') { shown = true; ledger(); }
  });
  $('#kp-num').addEventListener('input', tie);
  $('#kp-ans').addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  addEventListener('mathesis-math', ledger);
  tie(); newRead(); newLedger(false);
})();
