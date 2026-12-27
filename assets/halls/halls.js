// 세계 수학관 · 관 표지의 풍경이 관 음악에 맞춰 숨 쉰다
// 음악의 크기(--lvl)로 달·해·불빛이 밝아지고, 박자에 맞춰 관마다 다른 입자(반딧불·꽃잎·별똥별·풍등 …)가 피어난다
// 방사형 빛살은 쓰지 않는다 · 퍼지는 것은 둥근 고리와 입자뿐
(() => {
  // 움직임 줄이기를 고른 사람에게는 전시실 그림을 멈춰 둔다
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.hl-vg').forEach(s => s.pauseAnimations && s.pauseAnimations());
  // 전시실 · 내려가며 전시물에 하나씩 불이 켜진다
  const exs = document.querySelectorAll('.rm-ex');
  if (exs.length) {
    if (!('IntersectionObserver' in window)) exs.forEach(e => e.classList.add('in'));
    else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); exs.forEach(e => io.observe(e)); }
  }
  // 로비 세계지도 · 점을 가리키거나 누르면 그 문명의 지역이 칠해지고 소개 카드가 뜬다 · 같은 점을 한 번 더 누르면 들어간다
  const wm = document.querySelector('.wm');
  if (wm) {
    const cards = [...wm.querySelectorAll('.wm-card')], hint = wm.querySelector('.wm-hint');
    let picked = null;
    const showK = k => {
      cards.forEach(c => { c.hidden = c.dataset.k !== k; }); if (hint) hint.hidden = !!k;
      wm.querySelectorAll('.wm-pin').forEach(p => p.classList.toggle('on', p.dataset.k === k));
      wm.querySelectorAll('.wm-reg').forEach(r => r.classList.toggle('on', r.dataset.k === k));
      wm.classList.toggle('road-on', k === 'silk-road');
    };
    // 마우스로 가리킨 관은 카드를 그대로 남겨 둔다 · 카드의 「들어가기」까지 마우스를 옮겨도 사라지지 않게
    // 손가락으로 누르면 첫 번째는 고르기, 카드가 화면 아래 떠 있는 단추에 가리지 않게 보이는 곳으로 옮긴다
    const reveal = k => {
      const c = cards.find(x => x.dataset.k === k); if (!c) return;
      requestAnimationFrame(() => { const r = c.getBoundingClientRect(); if (r.bottom > innerHeight - 110 || r.top < 70) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    };
    wm.querySelectorAll('.wm-pin').forEach(p => {
      p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { picked = p.dataset.k; showK(picked); } });
      // 키보드(Tab)로 온 경우에만 고른 것으로 친다 · 손가락으로 누를 때 생기는 focus 는 보여 주기만
      p.addEventListener('focus', () => { showK(p.dataset.k); if (p.matches(':focus-visible')) picked = p.dataset.k; });
      p.addEventListener('click', e => { if (picked !== p.dataset.k) { e.preventDefault(); picked = p.dataset.k; showK(picked); reveal(picked); } });
    });
    // 카드 전체를 눌러도 들어간다 (단추가 작아 놓치기 쉬우므로)
    cards.forEach(c => c.addEventListener('click', e => { if (e.target.closest('a')) return; const a = c.querySelector('.wm-go'); if (a) location.href = a.href; }));
  }
  const hero = document.querySelector('.hl-hero[data-hall]');
  if (!hero) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hall = hero.dataset.hall;
  const cv = document.createElement('canvas'); cv.className = 'hl-fx'; cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.querySelector('.hl-hero-arch'));
  const g = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, orb = null;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const o = hero.querySelector('.s-moon, .s-sun'), hb = hero.getBoundingClientRect();
    if (o) { const r = o.getBoundingClientRect(); orb = { x: r.left - hb.left + r.width / 2, y: r.top - hb.top + r.height / 2, r: r.width / 2 }; } else orb = null;
  }
  addEventListener('resize', size); size();

  // 관마다 입자의 성격
  const KIND = {
    korea: { p: 'mote', col: [255, 214, 140], n: 26, ring: true },
    'east-asia': { p: 'petal', col: [255, 214, 222], n: 22, ring: true },
    islam: { p: 'spark', col: [255, 236, 190], n: 24, meteor: true },
    india: { p: 'lantern', col: [255, 176, 80], n: 12, extra: 'petal', col2: [255, 170, 60] },
    orient: { p: 'dust', col: [255, 222, 170], n: 40 },
    africa: { p: 'ember', col: [255, 150, 70], n: 30, ring: true },
    americas: { p: 'mote', col: [200, 255, 150], n: 30 },
    'silk-road': { p: 'spark', col: [230, 215, 255], n: 22, meteor: true }
  }[hall] || { p: 'mote', col: [255, 230, 180], n: 20 };

  const P = [], R = [], MET = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function spawn(kind, burst) {
    const k = kind || KIND.p;
    const q = { k, x: rnd(0, W), y: rnd(0, H), a: 0, life: 0, max: rnd(5, 11), s: rnd(0.6, 1.4), ph: rnd(0, 6.28), col: k === KIND.extra ? KIND.col2 : KIND.col };
    if (k === 'petal') { q.y = rnd(-20, H * 0.3); q.vx = rnd(8, 26); q.vy = rnd(14, 30); q.rot = rnd(0, 6.28); q.vr = rnd(-1.5, 1.5); }
    else if (k === 'lantern') { q.y = H + 20; q.x = rnd(W * 0.35, W); q.vx = rnd(-4, 4); q.vy = -rnd(10, 22); q.max = rnd(14, 22); }
    else if (k === 'ember') { q.y = H - rnd(0, 40); q.vx = rnd(-6, 10); q.vy = -rnd(16, 40); q.max = rnd(4, 8); }
    else if (k === 'dust') { q.vx = rnd(20, 60); q.vy = rnd(-6, 4); q.y = rnd(H * 0.4, H); }
    else if (k === 'spark') { q.y = rnd(0, H * 0.55); q.vx = 0; q.vy = 0; q.max = rnd(2, 4.5); }
    else { q.y = rnd(H * 0.35, H); q.vx = rnd(-8, 8); q.vy = rnd(-8, 4); }
    if (burst) { q.s *= 1.3; q.max *= 0.7; }
    P.push(q);
  }
  for (let i = 0; i < KIND.n; i++) { spawn(); P[i].life = rnd(0, P[i].max); }

  let last = performance.now(), lvl = 0, avg = 0.05, cool = 0;
  const buf = new Uint8Array(256);
  function level() {
    const an = window.Mathesis && window.Mathesis.hallAnalyser ? window.Mathesis.hallAnalyser() : null;
    if (!an) return [0, 0];
    an.getByteFrequencyData(buf);
    let lo = 0, all = 0;
    for (let i = 1; i < 12; i++) lo += buf[i];
    for (let i = 1; i < 120; i++) all += buf[i];
    // 배경 음악은 조용하므로 크기를 넓혀 0~1 로 맞춘다
    return [Math.min(1, all / (119 * 255) * 7), Math.min(1, lo / (11 * 255) * 2.5)];
  }
  function beat(strong) {
    if (KIND.ring && orb) R.push({ r: orb.r, a: strong ? 0.5 : 0.3 });
    for (let i = 0; i < (strong ? 4 : 2); i++) spawn(KIND.extra && Math.random() < 0.5 ? KIND.extra : null, true);
    if (KIND.meteor && strong && MET.length < 2) MET.push({ x: rnd(W * 0.35, W), y: rnd(0, H * 0.25), vx: -rnd(380, 560), vy: rnd(120, 200), life: 0 });
  }

  function draw(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    const [l, lo] = level();
    lvl += (l - lvl) * 0.15;
    hero.style.setProperty('--lvl', lvl.toFixed(3));
    avg += (lo - avg) * 0.04; cool -= dt;
    if (lo > avg * 1.35 && lo > 0.18 && cool <= 0) { beat(lo > avg * 1.7); cool = 0.28; }
    const live = lvl > 0.02, boost = 1 + lvl * 2.2;
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    // 달·해 둘레의 은은한 빛 (둥글게만)
    if (orb) {
      const gr = g.createRadialGradient(orb.x, orb.y, orb.r * 0.6, orb.x, orb.y, orb.r * (2.4 + lvl * 3));
      gr.addColorStop(0, `rgba(255,236,190,${0.12 + lvl * 0.35})`); gr.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(orb.x, orb.y, orb.r * (2.4 + lvl * 3), 0, 6.283); g.fill();
    }
    // 박자에 퍼지는 고리
    for (let i = R.length - 1; i >= 0; i--) {
      const q = R[i]; q.r += dt * 70; q.a -= dt * 0.32;
      if (q.a <= 0) { R.splice(i, 1); continue; }
      g.strokeStyle = `rgba(255,236,200,${q.a})`; g.lineWidth = 1.4; g.beginPath(); g.arc(orb.x, orb.y, q.r, 0, 6.283); g.stroke();
    }
    // 입자
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life += dt;
      if (q.life > q.max || q.x > W + 40 || q.y < -60 || q.y > H + 40) { P.splice(i, 1); if (P.length < KIND.n) spawn(); continue; }
      const t = q.life / q.max, fade = Math.min(1, t * 4, (1 - t) * 3), [r, gg, b] = q.col;
      const sp = live ? boost : 1;
      q.x += (q.vx || 0) * dt * sp + Math.sin(now / 900 + q.ph) * 0.15; q.y += (q.vy || 0) * dt * sp;
      if (q.k === 'petal') {
        q.rot += q.vr * dt; g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.globalCompositeOperation = 'source-over';
        g.fillStyle = `rgba(${r},${gg},${b},${0.75 * fade})`; g.beginPath(); g.ellipse(0, 0, 4.5 * q.s, 2.4 * q.s, 0, 0, 6.283); g.fill(); g.restore();
      } else if (q.k === 'lantern') {
        const fl = 0.75 + Math.sin(now / 160 + q.ph) * 0.12 + lvl * 0.5, w = 9 * q.s, h = 12 * q.s;
        const gl = g.createRadialGradient(q.x, q.y, 1, q.x, q.y, h * 2.2); gl.addColorStop(0, `rgba(${r},${gg},${b},${0.45 * fade * fl})`); gl.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, h * 2.2, 0, 6.283); g.fill();
        g.fillStyle = `rgba(255,${190 + lvl * 50 | 0},120,${0.9 * fade})`; g.beginPath(); g.roundRect ? g.roundRect(q.x - w / 2, q.y - h / 2, w, h, 3) : g.rect(q.x - w / 2, q.y - h / 2, w, h); g.fill();
      } else if (q.k === 'spark') {
        const tw = (0.5 + 0.5 * Math.sin(now / 300 + q.ph)) * fade * (0.6 + lvl * 1.4), s = 3 * q.s * (1 + lvl);
        g.strokeStyle = `rgba(${r},${gg},${b},${Math.min(1, tw)})`; g.lineWidth = 1;
        g.beginPath(); g.moveTo(q.x - s, q.y); g.lineTo(q.x + s, q.y); g.moveTo(q.x, q.y - s); g.lineTo(q.x, q.y + s); g.stroke();
        g.fillStyle = `rgba(255,255,255,${Math.min(1, tw)})`; g.beginPath(); g.arc(q.x, q.y, 1.1, 0, 6.283); g.fill();
      } else {
        const rad = (q.k === 'dust' ? 1.2 : q.k === 'ember' ? 1.6 : 2) * q.s * (1 + lvl * 0.8);
        const a = fade * (q.k === 'mote' ? 0.5 + 0.5 * Math.sin(now / 420 + q.ph) : 0.8) * (0.55 + lvl);
        const gl = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, rad * 5); gl.addColorStop(0, `rgba(${r},${gg},${b},${Math.min(1, a)})`); gl.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, rad * 5, 0, 6.283); g.fill();
      }
    }
    // 별똥별 · 꼬리는 진행 방향 한 줄
    for (let i = MET.length - 1; i >= 0; i--) {
      const m = MET[i]; m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.life > 1.2) { MET.splice(i, 1); continue; }
      const a = Math.min(1, (1.2 - m.life) * 1.5), tx = m.x - m.vx * 0.12, ty = m.y - m.vy * 0.12;
      const lg = g.createLinearGradient(m.x, m.y, tx, ty); lg.addColorStop(0, `rgba(255,255,255,${a})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = lg; g.lineWidth = 1.6; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(tx, ty); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(draw);
  }
  let raf = 0, seen = true;
  if (reduce) return;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; cancelAnimationFrame(raf); if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }).observe(hero);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } });
})();
