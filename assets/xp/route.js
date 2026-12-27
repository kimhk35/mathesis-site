// 체험 · 지도 위에서 길 따라가기 (숫자 · 『원론』 · 종이 · 동쪽으로 온 수학)
(() => {
  const root = document.getElementById('rt'); if (!root) return;
  const $ = s => root.querySelector(s), svg = $('#rt-svg');
  if (typeof GEO_MAP === 'undefined' || typeof geoXY !== 'function') return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MM = () => window.MathesisMath;
  const T = s => (MM() ? String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? MM().tex(p.slice(1, -1)) : p).join('') : s);
  // [이름, 경도, 위도, 해(음수는 기원전), 설명]
  const PATHS = {
    num: { name: '숫자의 여행', col: '#f2c35b', stops: [
      ['우자인', 75.8, 23.2, 628, '브라마굽타가 0 을 셈하는 수로 다룬 『브라마스푸타싯단타』를 썼습니다. 인도의 천문 계산 중심지였습니다.'],
      ['바그다드', 44.4, 33.3, 825, '알콰리즈미가 인도 숫자로 셈하는 법을 책으로 썼습니다. 「알고리즘」이라는 말의 출발점입니다.'],
      ['알벨다', -2.45, 42.36, 976, '스페인 북부의 수도원에서 베낀 필사본에 유럽에서 가장 이른 것으로 알려진 인도–아라비아 숫자 1 ~ 9 가 적혀 있습니다.'],
      ['톨레도', -4.0, 39.86, 1140, '아랍어 책들이 라틴어로 옮겨지던 번역의 도시. 알콰리즈미의 셈법 책도 12세기에 라틴어가 되었습니다.'],
      ['피사', 10.4, 43.72, 1202, '피보나치가 『산반서』를 펴내 상인들에게 새 숫자와 0 으로 셈하는 법을 알렸습니다.'],
      ['피렌체', 11.25, 43.77, 1299, '환전상 조합이 장부에 새 숫자를 쓰지 못하게 했습니다. 새 숫자가 자리 잡기까지는 그 뒤로도 시간이 걸렸습니다.']] },
    euclid: { name: '『원론』의 번역', col: '#8fd0c4', stops: [
      ['알렉산드리아', 29.92, 31.2, -300, '유클리드가 『원론』 열세 권을 썼습니다. 정의와 공준에서 시작해 증명으로 쌓은 책입니다.'],
      ['바그다드', 44.4, 33.3, 830, '알하자즈, 이샤크 이븐 후나인, 타비트 이븐 쿠라가 『원론』을 아랍어로 옮기고 다듬었습니다.'],
      ['바스', -2.36, 51.38, 1120, '바스의 아델라르가 아랍어 『원론』을 라틴어로 옮긴 것으로 알려져 있습니다(여러 판본이 그의 이름으로 전합니다).'],
      ['베네치아', 12.33, 45.44, 1482, '라트돌트가 『원론』을 처음으로 인쇄했습니다. 도형까지 함께 찍은 책입니다.'],
      ['베이징', 116.4, 39.9, 1607, '마테오 리치와 서광계가 앞 여섯 권을 한문으로 옮겨 『기하원본』을 펴냈습니다.'],
      ['한양', 126.98, 37.57, 1700, '『기하원본』과 서양 수학책이 사신을 통해 조선에 전해져 산학자들이 읽었습니다(17 ~ 18세기).']] },
    paper: { name: '종이와 인쇄', col: '#e2775a', stops: [
      ['뤄양', 112.45, 34.62, 105, '채륜이 종이 만드는 법을 개량해 황제에게 올렸다고 전합니다.'],
      ['사마르칸트', 66.97, 39.65, 751, '8세기 중엽 종이 공방이 생겼습니다. 탈라스 전투의 포로가 기술을 전했다는 이야기가 유명합니다.'],
      ['바그다드', 44.4, 33.3, 794, '제지소가 세워지며 책이 크게 늘었습니다. 지혜의 집의 번역도 종이 위에서 이루어졌습니다.'],
      ['샤티바', -0.52, 38.99, 1056, '이베리아반도의 이 도시는 유럽에서 손꼽히게 이른 제지 중심지였습니다.'],
      ['파브리아노', 12.9, 43.34, 1276, '이탈리아의 제지 도시. 물레방아로 망치를 돌리고 물자국(워터마크)을 넣는 기술이 발달했습니다.'],
      ['마인츠', 8.27, 50.0, 1455, '구텐베르크가 금속 활자로 성경을 찍었습니다. 고려의 『직지』(1377)보다 70여 년 뒤입니다.']] },
    east: { name: '동쪽으로 온 수학', col: '#a5a7ff', stops: [
      ['마라가', 46.24, 37.39, 1259, '알투시가 천문대를 세우고 학자들을 모았습니다. 이슬람 천문학의 큰 중심이었습니다.'],
      ['난징', 118.8, 32.06, 1383, '명나라가 이슬람 천문표를 한문으로 옮겨 「회회력」을 펴냈습니다.'],
      ['한양', 126.98, 37.57, 1444, '세종 때 학자들이 회회력을 연구해 『칠정산 외편』을 펴냈습니다.'],
      ['베이징', 116.4, 39.9, 1602, '마테오 리치와 이지조가 세계 지도 「곤여만국전도」를 펴냈습니다.'],
      ['한양 ', 126.98, 37.57, 1603, '이듬해 사신들이 곤여만국전도를 조선에 들여왔습니다. 둥근 지구의 생각이 조선의 학자들에게 닿았습니다.']] },
  };
  let key = 'num', pick = 0, raf = 0;
  const yr = y => (y < 0 ? `기원전 ${-y}` : `${y}`) + '년';
  // 대권 거리 (지구 반지름 6371 km)
  function dist(a, b) {
    const R = 6371, rad = d => d * Math.PI / 180, dl = rad(b[1] - a[1]), dp = rad(b[2] - a[2]);
    const h = Math.sin(dp / 2) ** 2 + Math.cos(rad(a[2])) * Math.cos(rad(b[2])) * Math.sin(dl / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function curve(P) {
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function draw(anim) {
    cancelAnimationFrame(raf);
    const R = PATHS[key], P = R.stops.map(s => geoXY(s[1], s[2]));
    const others = Object.entries(PATHS).filter(([k]) => k !== key).map(([, r]) => `<path d='${curve(r.stops.map(s => geoXY(s[1], s[2])))}' class='rt-other' style='stroke:${r.col}'/>`).join('');
    svg.innerHTML = `<path d='${GEO_MAP.sphere || ''}' class='rt-sea'/><path d='${GEO_MAP.land}' class='rt-land'/>${others}`
      + `<path id='rt-line' d='${curve(P)}' class='rt-line' style='stroke:${R.col}'/>`
      + R.stops.map((s, i) => `<g class='rt-stop${i === pick ? ' on' : ''}' data-i='${i}' tabindex='0' role='button' aria-label='${s[0]} · ${yr(s[3])}'><circle cx='${P[i][0].toFixed(1)}' cy='${P[i][1].toFixed(1)}' r='7' style='fill:${R.col}'/><text x='${P[i][0].toFixed(1)}' y='${(P[i][1] - 12).toFixed(1)}' text-anchor='middle'>${s[0].trim()}</text></g>`).join('')
      + `<circle id='rt-dot' r='6' class='rt-dot' cx='${P[0][0]}' cy='${P[0][1]}'/>`;
    // 길에 맞추어 지도를 확대한다 (가로세로 비율 2 : 1 유지)
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]); let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = Math.max(220, (x1 - x0) * 1.3), h = Math.max(w / 2, (y1 - y0) * 1.5); w = Math.max(w, h * 2); h = w / 2;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
    svg.style.setProperty('--k', (w / 1000).toFixed(3));
    const line = svg.querySelector('#rt-line'), L = line.getTotalLength();
    if (anim && !reduce) {
      line.style.strokeDasharray = L; line.style.strokeDashoffset = L; const t0 = performance.now(), dur = 900 * R.stops.length, dot = svg.querySelector('#rt-dot');
      const step = now => { const p = Math.min(1, (now - t0) / dur); line.style.strokeDashoffset = L * (1 - p); const q = line.getPointAtLength(L * p); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
        const k = Math.min(R.stops.length - 1, Math.floor(p * (R.stops.length - 1) + 0.15)); if (k !== pick) { pick = k; mark(); read(); } if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    table(); read();
  }
  function mark() { svg.querySelectorAll('.rt-stop').forEach(g => g.classList.toggle('on', +g.dataset.i === pick)); }
  function read() { const s = PATHS[key].stops[pick]; $('#rt-read').innerHTML = `<p class='k'>${PATHS[key].name} · ${pick + 1} / ${PATHS[key].stops.length}</p><b>${s[0].trim()} · ${yr(s[3])}</b><p>${s[4]}</p>`; }
  function table() {
    const S = PATHS[key].stops; let tot = 0;
    const rows = S.slice(1).map((s, i) => { const d = dist(S[i], s); tot += d; return `<tr${i + 1 === pick ? " class='now'" : ''}><td>${S[i][0].trim()} → ${s[0].trim()}</td><td>${Math.round(d).toLocaleString()} km</td><td>${s[3] - S[i][3]}년</td></tr>`; }).join('');
    $('#rt-tb').innerHTML = rows + `<tr class='sum'><td>모두</td><td>${Math.round(tot).toLocaleString()} km</td><td>${S[S.length - 1][3] - S[0][3]}년</td></tr>`;
  }
  root.addEventListener('click', e => {
    const st = e.target.closest('.rt-stop'); if (st) { pick = +st.dataset.i; mark(); read(); table(); return; }
    const b = e.target.closest('[data-rt]'); if (!b) return;
    if (b.dataset.rt === 'path') { key = b.dataset.v; pick = 0; root.querySelectorAll("[data-rt='path']").forEach(x => x.setAttribute('aria-pressed', x === b)); draw(false); }
    if (b.dataset.rt === 'play') { pick = 0; draw(true); }
  });
  root.addEventListener('keydown', e => { const st = e.target.closest('.rt-stop'); if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); st.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  draw(false);
})();
