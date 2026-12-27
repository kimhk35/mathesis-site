// 체험 · 앙부일구 그림자 읽기
// 솥 모양 해시계를 위에서 내려다본다 · 바늘 끝(솥의 중심)의 그림자는 해가 있는 방향의 정반대 쪽 솥 안에 떨어진다
// 세로줄 = 시각선(한 시간마다), 가로줄 = 절기선 13줄 · 한양(북위 37.57°) 기준, 해시계가 가리키는 시각(진태양시)
(() => {
  const root = document.getElementById('ab'); if (!root) return;
  const cv = root.querySelector('.ab-cv'), g = cv.getContext('2d');
  const LAT = 37.57 * Math.PI / 180, EPS = 23.44;
  const TERMS = ['춘분', '청명', '곡우', '입하', '소만', '망종', '하지', '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지', '소한', '대한', '입춘', '우수', '경칩'];
  const decl = k => Math.asin(Math.sin(EPS * Math.PI / 180) * Math.sin(k * 15 * Math.PI / 180)); // 절기 k(춘분 0) 의 적위
  const SIJIN = [['묘', 5], ['진', 7], ['사', 9], ['오', 11], ['미', 13], ['신', 15], ['유', 17]];
  const $ = s => root.querySelector(s);
  let hour = 10.5, term = 6, quiz = null, W = 0;

  // 해의 방향 (동, 북, 위) · H = 시각각(정오 0, 한 시간 15°)
  function sun(Hh, d) {
    const H = (Hh - 12) * 15 * Math.PI / 180;
    return [-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.cos(H) * Math.sin(LAT), Math.sin(d) * Math.sin(LAT) + Math.cos(d) * Math.cos(H) * Math.cos(LAT)];
  }
  // 그림자 점 = 해 방향의 반대 · 위에서 본 화면 좌표 (위쪽 = 북)
  const R = () => W * 0.42;
  const proj = v => [W / 2 + v[0] * R(), W / 2 - v[1] * R()];
  const shadow = (Hh, d) => { const s = sun(Hh, d); return s[2] > 0 ? proj([-s[0], -s[1], -s[2]]) : null; };

  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; cv.width = W * r; cv.height = W * r; g.setTransform(r, 0, 0, r, 0, 0); draw(); }
  function draw() {
    if (!W) return;
    g.clearRect(0, 0, W, W);
    // 솥 · 안쪽이 오목하게 보이도록 둥근 그늘
    const c = W / 2, rr = R();
    const bowl = g.createRadialGradient(c, c * 0.92, rr * 0.1, c, c, rr);
    bowl.addColorStop(0, '#5b4a33'); bowl.addColorStop(0.8, '#3a2d1c'); bowl.addColorStop(1, '#241a0f');
    g.fillStyle = bowl; g.beginPath(); g.arc(c, c, rr, 0, 6.283); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#b8955a'; g.stroke();
    g.lineWidth = 1;
    // 절기선 13줄
    for (let k = 0; k <= 12; k++) {
      const d = decl(k * 1 + 18 > 23 ? k + 18 - 24 : k + 18); // 동지(18) 부터 하지 쪽으로
      g.beginPath(); let on = false;
      for (let h = 4; h <= 20; h += 0.1) { const p = shadow(h, d); if (!p) { on = false; continue; } if (!on) { g.moveTo(p[0], p[1]); on = true; } else g.lineTo(p[0], p[1]); }
      g.strokeStyle = k === 0 || k === 12 ? 'rgba(243,207,134,.9)' : k === 6 ? 'rgba(243,207,134,.75)' : 'rgba(243,207,134,.35)'; g.stroke();
    }
    // 시각선 (한 시간마다, 묘시~유시)
    for (let h = 5; h <= 19; h++) {
      g.beginPath(); let on = false;
      for (let dd = -EPS; dd <= EPS; dd += 0.5) { const p = shadow(h, dd * Math.PI / 180); if (!p) { on = false; continue; } if (!on) { g.moveTo(p[0], p[1]); on = true; } else g.lineTo(p[0], p[1]); }
      g.strokeStyle = h % 2 === 1 ? 'rgba(255,240,210,.85)' : 'rgba(255,240,210,.35)'; g.lineWidth = h % 2 === 1 ? 1.6 : 1; g.stroke(); g.lineWidth = 1;
      const tip = shadow(h, -EPS * Math.PI / 180) || shadow(h, 0);
      if (tip && h % 2 === 1) { const sj = SIJIN.find(x => x[1] === h); g.fillStyle = '#f6e7c8'; g.font = `600 ${Math.max(12, W / 40)}px "Noto Serif KR", serif`; g.textAlign = 'center'; if (sj) g.fillText(sj[0] + '시', tip[0], tip[1] + (W / 26)); }
    }
    // 동지·하지 이름
    g.fillStyle = 'rgba(243,207,134,.9)'; g.font = `${Math.max(11, W / 48)}px "Noto Sans KR", sans-serif`; g.textAlign = 'left';
    const pw = shadow(12, decl(18)), ps = shadow(12, decl(6));
    if (pw) g.fillText('동지', pw[0] + 6, pw[1] - 4); if (ps) g.fillText('하지', ps[0] + 6, ps[1] + 14);
    // 영침(바늘) · 북쪽 가장자리에서 솥의 중심까지, 끝이 북극을 향한다
    g.strokeStyle = '#e8d4a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(c, c - rr * 0.98); g.lineTo(c, c); g.stroke(); g.lineWidth = 1;
    // 그림자
    const d = decl(term), p = shadow(hour, d);
    if (p) {
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(c, c); g.lineTo(p[0], p[1]); g.stroke(); g.lineWidth = 1;
      g.fillStyle = '#ffdd7a'; g.shadowColor = '#ffcc55'; g.shadowBlur = 14; g.beginPath(); g.arc(p[0], p[1], 7, 0, 6.283); g.fill(); g.shadowBlur = 0;
    }
    // 방위
    g.fillStyle = '#d9c79a'; g.font = `600 ${Math.max(12, W / 36)}px "Noto Sans KR", sans-serif`; g.textAlign = 'center';
    g.fillText('북', c, W * 0.05); g.fillText('남', c, W * 0.985); g.fillText('동', W * 0.97, c + 5); g.fillText('서', W * 0.03, c + 5);
    read();
  }
  const fmt = h => `${Math.floor(h)}시 ${String(Math.round((h % 1) * 60)).padStart(2, '0')}분`;
  const sijin = h => { const x = SIJIN.find(([, s]) => h >= s && h < s + 2); return x ? x[0] + '시' : (h < 5 ? '인시' : '술시'); };
  function read() {
    const s = sun(hour, decl(term)), alt = Math.asin(s[2]) * 180 / Math.PI;
    $('.ab-read').innerHTML = quiz ? `그림자 끝을 보고 시각과 절기를 맞혀 보세요.` :
      (alt > 0 ? `<b>${fmt(hour)} · ${sijin(hour)}</b><br>절기: ${TERMS[term]} · 해의 높이 ${alt.toFixed(1)}°<br><small>그림자 끝이 세로줄(시각)과 가로줄(절기)이 만나는 곳을 읽습니다.</small>` : `<b>해가 지평선 아래에 있어요</b><br>그림자가 생기지 않습니다. 시각을 바꿔 보세요.`);
  }
  $('#ab-h').addEventListener('input', e => { hour = +e.target.value; $('#ab-hv').textContent = fmt(hour); draw(); });
  $('#ab-t').addEventListener('change', e => { term = +e.target.value; draw(); });
  $('#ab-play').addEventListener('click', () => {
    // 하루 동안 그림자가 움직이는 모습
    let h = 5.5; const step = () => { h += 0.06; if (h > 18.5) return; hour = h; $('#ab-h').value = h; $('#ab-hv').textContent = fmt(h); draw(); requestAnimationFrame(step); }; step();
  });
  $('#ab-quiz').addEventListener('click', () => {
    quiz = { h: 7 + Math.floor(Math.random() * 10) + 0.5 * Math.round(Math.random()), t: [18, 21, 0, 3, 6, 9, 12, 15][Math.floor(Math.random() * 8)] };
    hour = quiz.h; term = quiz.t; $('#ab-qbox').hidden = false; $('#ab-ctl').hidden = true; $('.xp-msg').textContent = ''; draw();
  });
  $('#ab-qcheck').addEventListener('click', () => {
    const gs = $('#ab-qs').value, gt = +$('#ab-qt').value, okS = gs === sijin(quiz.h), dT = decl(gt) - decl(quiz.t), okT = Math.abs(dT) < 0.02;
    const m = $('.xp-msg'); m.className = 'xp-msg ' + (okS && okT ? 'ok' : 'no');
    m.textContent = (okS ? '시각 ✓ ' : `시각은 ${sijin(quiz.h)} (${fmt(quiz.h)}) `) + (okT ? '· 절기 ✓' : `· 절기는 ${TERMS[quiz.t]} 줄이었어요 (같은 줄에 놓이는 절기가 둘씩 있어요)`);
    quiz = null; $('#ab-qbox').hidden = true; $('#ab-ctl').hidden = false; $('#ab-h').value = hour; $('#ab-hv').textContent = fmt(hour); $('#ab-t').value = term; draw();
  });
  addEventListener('resize', size); size();
})();
