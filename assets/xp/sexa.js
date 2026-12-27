// 체험 · 60진법 계산기 (수 바꾸기 · 역수표 · YBC 7289 읽기)
(() => {
  const root = document.getElementById('sx'); if (!root) return;
  const $ = s => root.querySelector(s);
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);

  // 쐐기 그림 · 꺾쇠(10)와 세로 쐐기(1)
  function wedges(n, col = '#3a2412') {
    const t = Math.floor(n / 10), o = n % 10; let x = 4, s = '';
    for (let i = 0; i < t; i++) { s += `<path d='M${x + 12} 10L${x} 22L${x + 12} 34' fill='none' stroke='${col}' stroke-width='3.2' stroke-linejoin='round'/><path d='M${x + 12} 7l-6 3 6 3z' fill='${col}'/>`; x += 11; }
    if (t) x += 6;
    const rows = o <= 3 ? [o] : o <= 6 ? [3, o - 3] : [3, 3, o - 6];
    rows.forEach((r, ri) => { for (let i = 0; i < r; i++) { const cx = x + 6 + i * 11, y = 6 + ri * (o > 3 ? 13 : 0) + (o <= 3 ? 6 : 0); s += `<path d='M${cx - 5} ${y}h10l-5 6z' fill='${col}'/><path d='M${cx} ${y + 5}v${o > 3 ? 8 : 20}' stroke='${col}' stroke-width='2.4'/>`; } });
    const w = Math.max(30, x + (o ? Math.min(o, 3) * 11 + 6 : 0));
    return `<svg viewBox='0 0 ${w} 44' width='${w * 1.3}' height='57' aria-hidden='true'>${s}</svg>`;
  }

  // ── 수 바꾸기
  let ints = [1, 6, 40], fracs = [];   // 4000 = 1·60² + 6·60 + 40
  function fromNumber(v) {
    v = Math.abs(v); let I = Math.floor(v + 1e-12), F = v - I; ints = []; fracs = [];
    if (I === 0) ints = [0]; while (I > 0) { ints.unshift(I % 60); I = Math.floor(I / 60); }
    for (let k = 0; k < 4 && F > 1e-12; k++) { F *= 60; const d = Math.floor(F + 1e-9); fracs.push(d); F -= d; }
    return F > 1e-9;   // 끝나지 않음
  }
  const value = () => ints.reduce((a, d) => a * 60 + d, 0) + fracs.reduce((a, d, i) => a + d / 60 ** (i + 1), 0);
  const sexStr = () => ints.join(',') + (fracs.length ? ' ; ' + fracs.join(',') : '');
  let unfinished = false;
  function drawConv() {
    const cells = [...ints.map((d, i) => ({ d, p: ints.length - 1 - i, f: false })), ...fracs.map((d, i) => ({ d, p: -(i + 1), f: true }))];
    $('#sx-places').innerHTML = cells.map((c, i) => `<div class='sx-place${c.f ? ' frac' : ''}'><small>${T(c.p === 0 ? '$1$ 의 자리' : `$60^{${c.p}}$ 의 자리`)}</small><div class='sx-w'>${c.d ? wedges(c.d) : '<span class=sx-empty>빈자리</span>'}</div><b>${c.d}</b><div class='sx-pm'><button type='button' class='xp-btn' data-sx='dec' data-i='${i}' aria-label='하나 빼기'>−</button><button type='button' class='xp-btn' data-sx='inc' data-i='${i}' aria-label='하나 더하기'>＋</button></div></div>` + (c.p === 0 && fracs.length ? "<div class='sx-semi'>;</div>" : '')).join('')
      + `<div class='sx-place add'><button type='button' class='xp-btn' data-sx='addL'>왼쪽에 자리 더하기</button><button type='button' class='xp-btn' data-sx='addR'>소수 자리 더하기</button></div>`;
    const terms = [...ints.map((d, i) => `${d} \\cdot 60^{${ints.length - 1 - i}}`), ...fracs.map((d, i) => `\\frac{${d}}{60^{${i + 1}}}`)].filter(t => !/^0 /.test(t) && !/^\\frac\{0\}/.test(t));
    const v = value();
    $('#sx-read').innerHTML = T(`<b>${sexStr()}</b> &nbsp;=&nbsp; $${terms.join(' + ') || '0'} = ${+v.toFixed(8)}$`
      + (unfinished ? '<br>소수 넷째 자리에서 끊었어요. 이 수는 60진법으로 끝나지 않아요.' : '')
      + (ints.some(d => d === 0) && ints.length > 1 ? '<br>바빌로니아 서기관에게는 빈자리 기호가 없었어요. 빈자리는 띄어 쓰거나 맥락으로 알아챘어요.' : ''));
  }
  function conv() { const v = parseFloat(String($('#sx-num').value).replace(',', '.')); if (!isFinite(v)) return; unfinished = fromNumber(v); drawConv(); }

  // ── 역수표
  const regular = n => { while (n % 2 === 0) n /= 2; while (n % 3 === 0) n /= 3; while (n % 5 === 0) n /= 5; return n === 1; };
  function recipDigits(n, max = 8) {
    let r = 1 % n === 0 ? 0 : 60, out = [], seen = new Map(), rem = 1;
    for (let k = 0; k < max; k++) { if (rem === 0) break; if (seen.has(rem)) return { d: out, rep: seen.get(rem) }; seen.set(rem, k); rem *= 60; out.push(Math.floor(rem / n)); rem %= n; }
    return { d: out, rep: rem === 0 ? -1 : -2 };
  }
  let rn = 7;
  function drawRecip() {
    let g = ''; for (let n = 2; n <= 81; n++) g += `<button type='button' class='sx-n${regular(n) ? ' reg' : ''}${n === rn ? ' on' : ''}' data-sx='rn' data-v='${n}'>${n}</button>`;
    $('#sx-grid').innerHTML = g;
    const { d, rep } = recipDigits(rn, 10);
    if (regular(rn)) {
      $('#sx-rread').innerHTML = T(`<b>$\\frac{1}{${rn}} = 0 ; ${d.join(',')}$</b> &nbsp;끝나요. 서기관의 역수표에 있는 수예요.<br>`
        + `그래서 $a \\div ${rn}$ 은 $a \\times 0;${d.join(',')}$ 로 바꿔 계산했어요. 예: $${rn * 3} \\div ${rn} = ${rn * 3} \\times 0;${d.join(',')} = 3$`);
    } else {
      const shown = rep >= 0 ? d.slice(0, rep).concat(['(' + d.slice(rep).join(',') + ')']) : d;
      $('#sx-rread').innerHTML = T(`<b>$\\frac{1}{${rn}} = 0 ; ${shown.join(',')}\\ldots$</b> &nbsp;끝나지 않아요` + (rep >= 0 ? ' (괄호 속이 되풀이돼요)' : '') + `.<br>${rn} 에는 2, 3, 5 가 아닌 소인수가 있어서 60진법 역수표에서 빠졌어요. 서기관은 이런 수로 나누는 문제를 피하거나 근삿값을 썼어요.`);
    }
  }

  // ── YBC 7289
  const Y = [1, 24, 51, 10]; let yk = 1;
  function drawYbc() {
    const sum = Y.slice(0, yk).reduce((a, d, i) => a + d / 60 ** i, 0), err = sum - Math.SQRT2;
    // 왼쪽 위에서 오른쪽 아래로 가는 대각선 바로 위에 자리마다 쐐기를 새긴다
    $('#sx-yg').innerHTML = Y.slice(0, yk).map((d, i) => { const t = 0.27 + i * 0.165, x = 50 + 100 * t + 9, y = 50 + 100 * t - 13; return `<g transform='translate(${x} ${y}) rotate(45) scale(.42) translate(-20 -22)'>${wedges(d, '#2a1608').replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`; }).join('')
      + `<text x='100' y='44' text-anchor='middle' font-size='13' fill='#2a1608' font-family='IBM Plex Mono, monospace'>30</text>`;
    const parts = Y.slice(0, yk).map((d, i) => i === 0 ? '1' : `\\frac{${d}}{60^{${i}}}`).join(' + ');
    $('#sx-yread').innerHTML = T(`<b>$${Y.slice(0, yk).join(';').replace(';', ' ; ').replace(/;(?=\d)/g, ',')}$</b><br>$${parts} \\approx ${sum.toFixed(8)}$<br>`
      + `$\\sqrt{2} = 1.41421356\\ldots$ 와의 차이 $${Math.abs(err).toExponential(1).replace(/e([-+]\d+)/, ' \\times 10^{$1}')}$`
      + (yk === 4 ? '<br>네 자리만으로 백만분의 1 보다 작은 차이예요. 점토판 아래쪽에는 한 변 30 일 때의 대각선 $42 ; 25,35$ 도 적혀 있어요. $30 \\times 1;24,51,10 = 42;25,35$' : ''));
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-sx]'); if (!b) return; const a = b.dataset.sx;
    if (a === 'tab') { root.querySelectorAll("[data-sx='tab']").forEach(x => x.setAttribute('aria-pressed', x === b)); root.querySelectorAll('.sx-pane').forEach(p => (p.hidden = p.dataset.pane !== b.dataset.v)); }
    if (a === 'ex') { $('#sx-num').value = b.dataset.v; conv(); }
    if (a === 'inc' || a === 'dec') {
      const i = +b.dataset.i, arr = i < ints.length ? ints : fracs, j = i < ints.length ? i : i - ints.length;
      arr[j] = (arr[j] + (a === 'inc' ? 1 : 59)) % 60; unfinished = false; $('#sx-num').value = +value().toFixed(8); drawConv();
    }
    if (a === 'addL') { ints.unshift(1); unfinished = false; $('#sx-num').value = +value().toFixed(8); drawConv(); }
    if (a === 'addR' && fracs.length < 4) { fracs.push(30); unfinished = false; $('#sx-num').value = +value().toFixed(8); drawConv(); }
    if (a === 'rn') { rn = +b.dataset.v; drawRecip(); }
    if (a === 'ynext' && yk < 4) { yk++; drawYbc(); }
    if (a === 'yprev' && yk > 1) { yk--; drawYbc(); }
  });
  $('#sx-num').addEventListener('input', conv);
  const all = () => { conv(); drawRecip(); drawYbc(); };
  addEventListener('mathesis-math', all); all();
})();
