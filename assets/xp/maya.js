// 체험 · 마야 숫자 변환기 (수 바꾸기 · 직접 쌓기 · 장기력과 두 달력)
(() => {
  const root = document.getElementById('my'); if (!root) return;
  const $ = s => root.querySelector(s);
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  const INK = '#2a1a0e', GOLD = '#c48a2a';

  // 한 자리 · 점(1) 위, 막대(5) 아래, 0 은 조개
  function glyph(n, w = 120, h = 64) {
    let s = '';
    if (n === 0) {
      s = `<ellipse cx='${w / 2}' cy='${h / 2}' rx='26' ry='14' fill='#f3e3c0' stroke='${GOLD}' stroke-width='3'/><path d='M${w / 2 - 18} ${h / 2}q18 -12 36 0M${w / 2 - 12} ${h / 2 + 6}q12 -8 24 0' fill='none' stroke='${GOLD}' stroke-width='2'/>`;
    } else {
      const bars = Math.floor(n / 5), dots = n % 5, bh = 9, gap = 5, tot = bars * (bh + gap) + (dots ? 14 + gap : 0);
      let y = h / 2 + tot / 2;
      for (let b = 0; b < bars; b++) { y -= bh; s += `<rect x='${w / 2 - 40}' y='${y}' width='80' height='${bh}' rx='3' fill='${INK}'/>`; y -= gap; }
      if (dots) { y -= 7; for (let d = 0; d < dots; d++) s += `<circle cx='${w / 2 + (d - (dots - 1) / 2) * 17}' cy='${y}' r='6.2' fill='${INK}'/>`; }
    }
    return `<svg viewBox='0 0 ${w} ${h}' width='${w}' height='${h}' aria-hidden='true'>${s}</svg>`;
  }
  const toDigits = (v, base = 20) => { const d = []; do { d.unshift(v % base); v = Math.floor(v / base); } while (v > 0); return d; };

  // ── 수 바꾸기
  function conv() {
    let v = Math.max(0, Math.min(63999999, parseInt(String($('#my-num').value).replace(/\D/g, '')) || 0));
    const d = toDigits(v), n = d.length;
    $('#my-stack').innerHTML = d.map((x, i) => `<div class='my-place'><small>${T(n - 1 - i === 0 ? '$1$ 의 자리' : `$20^{${n - 1 - i}} = ${(20 ** (n - 1 - i)).toLocaleString()}$`)}</small>${glyph(x)}<b>${x}</b></div>`).join('');
    const terms = d.map((x, i) => [x, n - 1 - i]).filter(([x]) => x).map(([x, p]) => p ? `${x} \\times 20^{${p}}` : `${x}`);
    $('#my-read').innerHTML = T(`<b>${v.toLocaleString()}</b> = $${terms.join(' + ') || '0'}$<br>위에서 아래로 ${d.join(' · ')} · 맨 아래가 1 의 자리예요.`
      + (d.includes(0) ? '<br>빈 자리에는 조개(0)를 놓아 자리를 지켜요.' : ''));
  }

  // ── 직접 쌓기 · 자리 넷
  let B = [0, 0, 0, 0];   // 위에서 아래로
  function norm() { for (let i = B.length - 1; i > 0; i--) { if (B[i] >= 20) { B[i - 1] += Math.floor(B[i] / 20); B[i] %= 20; } } B[0] = Math.min(B[0], 19); }
  function build() {
    $('#my-build').innerHTML = B.map((x, i) => `<div class='my-place'><small>${T(3 - i === 0 ? '$1$ 의 자리' : `$20^{${3 - i}}$`)}</small>${glyph(x)}<div class='my-pm'><button type='button' class='xp-btn' data-my='dot' data-i='${i}'>＋ 점</button><button type='button' class='xp-btn' data-my='bar' data-i='${i}'>＋ 막대</button><button type='button' class='xp-btn' data-my='clr' data-i='${i}'>비우기</button></div></div>`).join('');
    const v = B.reduce((a, x) => a * 20 + x, 0);
    $('#my-bread').innerHTML = T(`<b>${v.toLocaleString()}</b> = $${B.map((x, i) => `${x} \\cdot 20^{${3 - i}}`).join(' + ')}$`);
  }

  // ── 장기력 · 일수 · 촐킨 · 하브 · 서력 (GMT 대응 584283)
  const UNIT = [144000, 7200, 360, 20, 1], NAME = ['박툰', '카툰', '툰', '위날', '킨'], MAXV = [19, 19, 19, 17, 19];
  const TZ = ['이믹스', '이크', '아크발', '칸', '치칵찬', '키미', '마닉', '라맛', '물룩', '오크', '추웬', '에브', '벤', '익스', '멘', '키브', '카반', '에츠납', '카와크', '아하우'];
  const HB = ['포프', '워', '시프', '소츠', '세크', '술', '약킨', '몰', '첸', '약스', '삭', '케흐', '마크', '칸킨', '무완', '팍스', '카야브', '쿰쿠', '와예브'];
  let LC = [9, 12, 11, 5, 18];
  function jdnToDate(J) {
    const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
  }
  const dateToJdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
  function lc() {
    $('#my-lc').innerHTML = LC.map((x, i) => `<div class='my-place'><small>${NAME[i]} · ${UNIT[i].toLocaleString()}일</small>${glyph(x, 100, 54)}<div class='my-pm'><button type='button' class='xp-btn' data-my='lcm' data-i='${i}' aria-label='${NAME[i]} 하나 빼기'>−</button><b>${x}</b><button type='button' class='xp-btn' data-my='lcp' data-i='${i}' aria-label='${NAME[i]} 하나 더하기'>＋</button></div></div>`).join('');
    const days = LC.reduce((s, x, i) => s + x * UNIT[i], 0), J = days + 584283, g = jdnToDate(J);
    const tzn = ((days + 3) % 13) + 1, tzd = TZ[(days + 19) % 20], hp = (days + 348) % 365, hm = Math.floor(hp / 20), hd = hp % 20;
    const yr = g.y <= 0 ? `기원전 ${1 - g.y}년` : `${g.y}년`;
    $('#my-lread').innerHTML = T(`<b>${LC.join('.')}</b><br>기준일부터 $${LC.map((x, i) => `${x} \\cdot ${UNIT[i]}`).join(' + ')} = ${days.toLocaleString()}$ 일<br>`
      + `촐킨 <b>${tzn} ${tzd}</b> · 하브 <b>${hd} ${HB[hm]}</b><br>오늘의 달력으로 <b>${yr} ${g.m}월 ${g.d}일</b> <small>(GMT 대응 · 날짜 계산은 그레고리력을 과거로 늘린 것)</small>`);
  }
  function today() {
    const t = new Date(), days = dateToJdn(t.getFullYear(), t.getMonth() + 1, t.getDate()) - 584283; let r = days;
    LC = UNIT.map(u => { const q = Math.floor(r / u); r -= q * u; return q; }); lc();
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-my]'); if (!b) return; const a = b.dataset.my, i = +b.dataset.i;
    if (a === 'tab') { root.querySelectorAll("[data-my='tab']").forEach(x => x.setAttribute('aria-pressed', x === b)); root.querySelectorAll('.my-pane').forEach(p => (p.hidden = p.dataset.pane !== b.dataset.v)); }
    if (a === 'ex') { $('#my-num').value = b.dataset.v; conv(); }
    if (a === 'dot') { B[i] += 1; norm(); build(); }
    if (a === 'bar') { B[i] += 5; norm(); build(); }
    if (a === 'clr') { B[i] = 0; build(); }
    if (a === 'lcp' || a === 'lcm') { LC[i] = Math.max(0, Math.min(MAXV[i], LC[i] + (a === 'lcp' ? 1 : -1))); lc(); }
    if (a === 'lcex') { if (b.dataset.v === 'today') today(); else { LC = b.dataset.v.split('.').map(Number); lc(); } }
  });
  $('#my-num').addEventListener('input', conv);
  const all = () => { conv(); build(); lc(); };
  addEventListener('mathesis-math', all); all();
})();
