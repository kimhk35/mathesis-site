// 체험 · 시의 운율에서 나오는 수열 (핑갈라 · 비라한카 · 메루 프라스타라)
// 짧은 음절 S = 1박, 긴 음절 L = 2박
(() => {
  const root = document.getElementById('pg'); if (!root) return;
  const $ = s => root.querySelector(s);
  const MM = () => window.MathesisMath;
  // 글 속 $…$ 만 조판하고 나머지 HTML 은 그대로 둔다
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  let beats = 5, sylN = 4, sylK = 2, mine = ['L', 'S', 'L'];

  // 박자 수가 b 인 모든 운율 · 짧은 것부터
  const byBeats = b => b === 0 ? [''] : b < 0 ? [] : [...byBeats(b - 1).map(p => p + 'S'), ...byBeats(b - 2).map(p => p + 'L')];
  // 음절 n 개 운율 · 핑갈라의 표 순서 (첫 줄은 모두 긴 음절)
  const bySyl = n => Array.from({ length: 2 ** n }, (_, i) => [...Array(n)].map((_, j) => (i >> j) & 1 ? 'S' : 'L').join(''));
  const fib = b => { const a = [1, 1]; for (let i = 2; i <= b; i++) a.push(a[i - 1] + a[i - 2]); return a[b]; };
  const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const blocks = p => [...p].map(c => `<i class='${c === 'S' ? 's' : 'l'}' title='${c === 'S' ? '짧은 음절 · 1박' : '긴 음절 · 2박'}'></i>`).join('');
  const sym = p => [...p].map(c => (c === 'S' ? '∪' : '—')).join(' ');

  // 소리 · 운율 줄을 북소리로
  let ac = null;
  function play(p, el) {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const beat = 0.24; let t = ac.currentTime + 0.05;
    [...p].forEach(c => {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'sine'; o.frequency.value = c === 'S' ? 330 : 220;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.35, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + (c === 'S' ? 0.18 : 0.42));
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + 0.5); t += beat * (c === 'S' ? 1 : 2);
    });
    if (el) { el.classList.add('on'); setTimeout(() => el.classList.remove('on'), (t - ac.currentTime) * 1000); }
  }
  const row = (p, extra = '') => `<button type='button' class='pg-row' data-p='${p}' aria-label='${sym(p)} 들어 보기'><span class='pg-b'>${blocks(p)}</span><span class='pg-sym'>${sym(p)}</span>${extra}</button>`;

  // ── 박자로 세기
  function drawBeat() {
    $('#pg-bn').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(b => `<button class='xp-btn' type='button' data-pg='beat' data-v='${b}' aria-pressed='${b === beats}'>${b}박</button>`).join('');
    const all = byBeats(beats), endS = all.filter(p => p.endsWith('S')), endL = all.filter(p => p.endsWith('L'));
    $('#pg-seq').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(b => `<span class='${b === beats ? 'on' : b === beats - 1 || b === beats - 2 ? 'src' : ''}'><small>${b}박</small><b>${fib(b)}</b></span>`).join('');
    $('#pg-h1').innerHTML = T(`끝이 짧은 음절 · 앞은 ${beats - 1}박 · $${endS.length}$가지`);
    $('#pg-h2').innerHTML = T(beats >= 2 ? `끝이 긴 음절 · 앞은 ${beats - 2}박 · $${endL.length}$가지` : '끝이 긴 음절 · 1박에는 들어갈 수 없어요');
    $('#pg-l1').innerHTML = endS.map(p => row(p)).join('');
    $('#pg-l2').innerHTML = endL.map(p => row(p)).join('');
    $('#pg-bmsg').innerHTML = T(beats >= 3 ? `${beats}박 운율은 모두 $${all.length}$가지. 끝 음절로 나누면 $${endS.length} + ${endL.length} = ${all.length}$, 곧 ${beats - 1}박의 수와 ${beats - 2}박의 수의 합이에요. $M_{${beats}} = M_{${beats - 1}} + M_{${beats - 2}}$` : `${beats}박 운율은 모두 $${all.length}$가지예요. 박자를 늘리며 수가 어떻게 커지는지 보세요.`);
  }

  // ── 음절로 세기
  function drawSyl() {
    $('#pg-sn').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<button class='xp-btn' type='button' data-pg='syl' data-v='${n}' aria-pressed='${n === sylN}'>${n}음절</button>`).join('');
    let m = '';
    for (let n = 0; n <= 6; n++) m += `<div class='pg-mr'>${[...Array(n + 1)].map((_, k) => `<button type='button' class='pg-cell${n === sylN && k === sylK ? ' on' : ''}${n === sylN - 1 && (k === sylK || k === sylK - 1) ? ' src' : ''}' data-pg='cell' data-n='${n}' data-k='${k}' aria-label='음절 ${n}개 중 긴 음절 ${k}개 · ${C(n, k)}가지'>${C(n, k)}</button>`).join('')}</div>`;
    $('#pg-meru').innerHTML = m;
    const all = bySyl(sylN);
    $('#pg-sl').innerHTML = all.map((p, i) => row(p, `<span class='pg-no'>${i + 1}</span>`).replace("class='pg-row'", `class='pg-row${[...p].filter(c => c === 'L').length === sylK ? ' hit' : ' dim'}'`)).join('');
    const hit = all.filter(p => [...p].filter(c => c === 'L').length === sylK).length;
    $('#pg-smsg').innerHTML = T(`음절 ${sylN}개 운율은 모두 $2^{${sylN}} = ${2 ** sylN}$가지(번호는 핑갈라의 표 순서). 그 가운데 긴 음절이 ${sylK}개인 것은 $\\binom{${sylN}}{${sylK}} = ${hit}$가지로, 메루 프라스타라의 빛나는 칸이에요.` + (sylN > 0 && sylK > 0 && sylK < sylN ? ` 바로 위 두 칸 $${C(sylN - 1, sylK - 1)} + ${C(sylN - 1, sylK)} = ${hit}$ · 마지막 음절이 긴지 짧은지로 나눈 거예요.` : ''));
  }

  // ── 내 운율 · 핑갈라의 표에서 몇 번째인가 (긴 음절 = 0, 짧은 음절 = 1, 왼쪽이 낮은 자리)
  function drawMine() {
    $('#pg-mine').innerHTML = mine.length ? `<span class='pg-b big'>${blocks(mine.join(''))}</span>` : '<span class="pg-empty">음절을 놓아 보세요</span>';
    if (!mine.length) { $('#pg-mread').innerHTML = ''; return; }
    const bits = mine.map(c => (c === 'S' ? 1 : 0)), idx = bits.reduce((a, b, i) => a + b * 2 ** i, 0) + 1;
    const b = mine.reduce((a, c) => a + (c === 'S' ? 1 : 2), 0), L = mine.filter(c => c === 'L').length;
    $('#pg-mread').innerHTML = T(`<b>${sym(mine.join(''))}</b><br>음절 ${mine.length}개 · ${b}박 · 긴 음절 ${L}개<br>`
      + `짧은 음절을 1, 긴 음절을 0으로 바꾸어 왼쪽부터 $1, 2, 4, 8, \\ldots$ 자리로 읽으면 $${bits.map((x, i) => `${x}\\cdot ${2 ** i}`).join(' + ')} = ${idx - 1}$, 여기에 1을 더해 핑갈라의 표에서 <b>${idx}번째</b> 운율이에요. (전체 $2^{${mine.length}} = ${2 ** mine.length}$가지)`);
  }

  root.addEventListener('click', e => {
    const r = e.target.closest('.pg-row'); if (r) { play(r.dataset.p, r); return; }
    const b = e.target.closest('[data-pg]'); if (!b) return; const a = b.dataset.pg, v = b.dataset.v;
    if (a === 'tab') { root.querySelectorAll("[data-pg='tab']").forEach(x => x.setAttribute('aria-pressed', x === b)); root.querySelectorAll('.pg-pane').forEach(p => (p.hidden = p.dataset.pane !== v)); }
    if (a === 'beat') { beats = +v; drawBeat(); }
    if (a === 'syl') { sylN = +v; sylK = Math.min(sylK, sylN); drawSyl(); }
    if (a === 'cell') { sylN = Math.max(1, +b.dataset.n); sylK = Math.min(+b.dataset.k, sylN); drawSyl(); }
    if (a === 'add' && mine.length < 10) { mine.push(v); drawMine(); }
    if (a === 'back') { mine.pop(); drawMine(); }
    if (a === 'rand') { const n = 3 + Math.floor(Math.random() * 5); mine = [...Array(n)].map(() => (Math.random() < 0.5 ? 'S' : 'L')); drawMine(); }
    if (a === 'play' && mine.length) play(mine.join(''), $('#pg-mine'));
  });
  const all = () => { drawBeat(); drawSyl(); drawMine(); };
  addEventListener('mathesis-math', all); all();
})();
