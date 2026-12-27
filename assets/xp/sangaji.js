// 체험 · 산가지로 셈하기
// 다섯 자리 셈판 · 일·백·만의 자리는 세로꼴, 십·천의 자리는 가로꼴 · 0 은 빈칸
// 놀이: 자유롭게 놓기 / 이 수를 놓아 보세요 / 이 산가지는 얼마일까요 / 덧셈 (열 개가 되면 왼쪽 자리로 올린다)
(() => {
  const root = document.getElementById('sg'); if (!root) return;
  const PLACES = ['만', '천', '백', '십', '일'];
  let val = [0, 0, 0, 0, 0], mode = 'free', target = null, add = null;
  const $ = s => root.querySelector(s);
  const vertical = i => (4 - i) % 2 === 0; // 일(4)·백(2)·만(0) = 세로꼴

  function rodSvg(d, vert) {
    const S = 100, t = 9, gap = S / 5.2, col = '#f3cf86', out = [];
    if (d === 0) return `<svg viewBox='0 0 100 100' aria-hidden='true'><rect x='6' y='6' width='88' height='88' rx='8' fill='none' stroke='rgba(255,230,180,.25)' stroke-dasharray='6 6'/></svg>`;
    const n = d <= 5 ? d : d - 5;
    if (vert) {
      const top = d > 5 ? 28 : 0, x0 = (S - (n - 1) * gap) / 2 - t / 2;
      for (let k = 0; k < n; k++) out.push(`<rect x='${x0 + k * gap}' y='${top}' width='${t}' height='${S - top}' rx='3' fill='${col}'/>`);
      if (d > 5) out.push(`<rect x='5' y='0' width='90' height='${t}' rx='3' fill='${col}'/>`);
    } else {
      const y0 = (S - (n - 1) * gap) / 2 - t / 2 + (d > 5 ? 14 : 0);
      for (let k = 0; k < n; k++) out.push(`<rect x='0' y='${y0 + k * gap}' width='${S}' height='${t}' rx='3' fill='${col}'/>`);
      if (d > 5) out.push(`<rect x='${S / 2 - t / 2}' y='0' width='${t}' height='50' rx='3' fill='${col}'/>`);
    }
    return `<svg viewBox='-4 -4 108 108' aria-hidden='true'><g filter='drop-shadow(0 3px 2px rgba(0,0,0,.45))'>${out.join('')}</g></svg>`;
  }
  const num = v => +v.join('');
  function paint() {
    const b = $('.sg-board');
    b.innerHTML = PLACES.map((p, i) => `<div class='sg-col'><small>${p}의 자리 · ${vertical(i) ? '세로꼴' : '가로꼴'}</small>${rodSvg(val[i], vertical(i))}
      <div class='xp-row'><button class='xp-btn' type='button' data-i='${i}' data-d='-1' aria-label='${p}의 자리 막대 빼기'>−</button><button class='xp-btn' type='button' data-i='${i}' data-d='1' aria-label='${p}의 자리 막대 더하기'>＋</button></div></div>`).join('');
    $('.sg-val').textContent = mode === 'read' ? '?' : num(val).toLocaleString('ko-KR');
  }
  function say(t, cls) { const m = $('.xp-msg'); m.textContent = t; m.className = 'xp-msg' + (cls ? ' ' + cls : ''); }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (b) {
      const i = +b.dataset.i, d = +b.dataset.d;
      if (mode === 'read') return;
      let v = val[i] + d;
      if (v > 9) { // 열 개가 되면 왼쪽 자리 막대 하나로 바꾼다
        if (i === 0) { say('만의 자리가 가득 찼어요.', 'no'); return; }
        val[i] = 0; let j = i - 1; while (j >= 0 && val[j] === 9) { val[j] = 0; j--; }
        if (j < 0) { say('셈판이 가득 찼어요.', 'no'); return; } val[j]++;
        say(`${PLACES[i]}의 자리 막대가 열 개가 되어 ${PLACES[i - 1]}의 자리 막대 하나로 올렸어요 (받아올림).`, '');
      } else if (v < 0) { say('더 뺄 막대가 없어요.', 'no'); return; }
      else { val[i] = v; if (mode === 'free') say(''); }
      paint(); return;
    }
    const m = e.target.closest('[data-mode]'); if (m) setMode(m.dataset.mode);
    if (e.target.closest('#sg-check')) check();
    if (e.target.closest('#sg-clear')) { val = [0, 0, 0, 0, 0]; paint(); say(''); }
    if (e.target.closest('#sg-next')) setMode(mode);
  });
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function makeTarget() {
    // 0 이 끼어 있는 수를 자주 내서 빈칸 규칙을 연습한다
    const pool = [rnd(10, 99), rnd(100, 999), rnd(1000, 9999), rnd(1, 9) * 1000 + rnd(0, 9) * 10 + rnd(1, 9), rnd(1, 9) * 100 + rnd(1, 9), 1713, 1442, 4058, rnd(10000, 99999)];
    return pool[rnd(0, pool.length - 1)];
  }
  function setMode(md) {
    mode = md; say('');
    root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === md ? 'true' : 'false'));
    const task = $('.sg-task'), ans = $('#sg-ans');
    ans.hidden = md !== 'read';
    $('#sg-check').hidden = md === 'free'; $('#sg-next').hidden = md === 'free';
    if (md === 'free') { task.textContent = '＋ − 단추로 자리마다 막대를 놓아 보세요. 열 개가 되면 왼쪽 자리로 올라갑니다.'; }
    if (md === 'put') { target = makeTarget(); val = [0, 0, 0, 0, 0]; task.textContent = `이 수를 산가지로 놓아 보세요 → ${target.toLocaleString('ko-KR')}`; }
    if (md === 'read') { target = makeTarget(); val = String(target).padStart(5, '0').split('').map(Number); task.textContent = '이 산가지는 얼마일까요? 아래 칸에 수를 적어 보세요.'; ans.value = ''; setTimeout(() => ans.focus(), 50); }
    if (md === 'add') { add = [rnd(100, 4999), rnd(100, 4999)]; val = String(add[0]).padStart(5, '0').split('').map(Number); target = add[0] + add[1]; task.textContent = `셈판에 ${add[0]}이 놓여 있어요. 여기에 ${add[1]}을 더해 보세요 (자리마다 막대를 더하고, 열 개가 되면 올리기).`; }
    paint();
  }
  function check() {
    if (mode === 'read') { const g = +($('#sg-ans').value.replace(/[^0-9]/g, '')); if (g === target) say(`맞아요! ${target.toLocaleString('ko-KR')}입니다.`, 'ok'); else say('다시 세어 볼까요? 가로꼴과 세로꼴을 번갈아 읽고, 빈칸은 0입니다.', 'no'); paint(); return; }
    if (num(val) === target) say(`정확해요! ${target.toLocaleString('ko-KR')}`, 'ok');
    else say(`지금 셈판은 ${num(val).toLocaleString('ko-KR')}이에요. 목표는 ${target.toLocaleString('ko-KR')}입니다.`, 'no');
  }
  $('#sg-ans').addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  setMode('free');
})();
