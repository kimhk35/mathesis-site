// 중앙홀 · 눈의 위치(카메라)를 옮겨 홀 안을 걷는다
// 마우스로 둘러보기 · 휠, ↑↓, 끌기로 걷기 · 문이나 아래 단추를 누르면 그 문 앞으로 걸어가 들어간다
(() => {
  const pz = document.getElementById('pz'); if (!pz) return;
  const view = document.getElementById('pz-view'), world = document.getElementById('pz-world'), fade = document.getElementById('pz-fade');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN = -200, MAX = 2300;
  // 3D(WebGL) 홀이 켜지면 이 판은 쉬고, 모든 조작은 plaza3d.js 가 맡는다
  const GL = () => pz.classList.contains('gl');
  // 문 앞에 섰을 때의 자리와 고개 방향 (왼쪽 벽 = 음수 각)
  const SPOT = {
    stories: { w: 400, yaw: -52 }, handson: { w: 1300, yaw: -52 }, listen: { w: 2200, yaw: -52 },
    paradox: { w: 700, yaw: 52 }, halls: { w: 1800, yaw: 52 },
    pantheon: { w: 2250, yaw: 0 }, edu: { w: 2250, yaw: 14 }
  };
  let walk = reduce ? 160 : -900, tw = 160, yaw = 0, ty = 0, pitch = 0, tp = 0, look = 0, busy = false, scale = 1;

  function fit() {
    const w = pz.clientWidth, h = pz.clientHeight;
    // 화면을 꽉 채우되 너무 좁으면 양옆을 조금 잘라 낸다
    scale = Math.max(w / 1400, h / 820);
    // 확대하지 않고 처음부터 그 크기로 그리도록 · 원근(눈과 화면의 거리)도 같이 늘린다
    view.style.perspective = (1000 * scale).toFixed(1) + 'px';
  }
  addEventListener('resize', fit); fit();

  const moved = () => pz.classList.add('moved');
  ['wheel', 'keydown', 'touchmove'].forEach(ev => pz.addEventListener(ev, moved, { passive: true, once: true }));
  addEventListener('keydown', e => { if (/Arrow/.test(e.key)) moved(); });
  pz.querySelectorAll('.pz-walk').forEach(b => b.addEventListener('click', moved));
  function frame() {
    if (GL()) { requestAnimationFrame(frame); return; }
    const k = busy ? 0.06 : 0.085;
    walk += (tw - walk) * k; yaw += (ty + look - yaw) * k; pitch += (tp - pitch) * 0.08;
    const P = (1000 * scale).toFixed(1);
    world.style.transform = `translateZ(${P}px) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translateZ(-${P}px) scale3d(${scale.toFixed(4)},${scale.toFixed(4)},${scale.toFixed(4)}) translateZ(${walk.toFixed(1)}px)`;
    dust();
    requestAnimationFrame(frame);
  }

  // 둘러보기 · 마우스 위치에 따라 고개를 조금 돌린다
  pz.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || busy || GL()) return;
    const r = pz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    look = x * 26; tp = -y * 6;
  });
  pz.addEventListener('pointerleave', () => { look = 0; tp = 0; });
  // 걷기 · 휠과 화살표
  pz.addEventListener('wheel', e => {
    if (busy || GL()) return;
    const nw = Math.max(MIN, Math.min(MAX, tw - e.deltaY * 1.1));
    if (nw === tw) return; // 끝에 닿으면 페이지가 내려가게 둔다
    e.preventDefault(); tw = nw; ty = 0;
  }, { passive: false });
  addEventListener('keydown', e => {
    if (busy || GL() || e.target.closest('input,textarea,select,[contenteditable]')) return;
    const r = pz.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowUp' || e.key === 'w') { tw = Math.min(MAX, tw + 260); e.preventDefault(); }
    else if (e.key === 'ArrowDown' || e.key === 's') { tw = Math.max(MIN, tw - 260); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'a') { ty = Math.max(-60, ty - 15); e.preventDefault(); }
    else if (e.key === 'ArrowRight' || e.key === 'd') { ty = Math.min(60, ty + 15); e.preventDefault(); }
  });
  pz.querySelectorAll('.pz-walk').forEach(b => b.addEventListener('click', () => { tw = Math.max(MIN, Math.min(MAX, tw + 420 * +b.dataset.walk)); ty = 0; }));
  // 손가락 · 옆으로 끌면 돌아보고, 위아래로 끌면 걷는다
  let tx0 = 0, ty0 = 0, tw0 = 0, yaw0 = 0, drag = false;
  pz.addEventListener('touchstart', e => { if (busy || e.target.closest('a,button')) return; const t = e.touches[0]; tx0 = t.clientX; ty0 = t.clientY; tw0 = tw; yaw0 = ty; drag = true; }, { passive: true });
  pz.addEventListener('touchmove', e => {
    if (!drag) return; const t = e.touches[0], dx = t.clientX - tx0, dy = t.clientY - ty0;
    if (Math.abs(dx) > Math.abs(dy)) { ty = Math.max(-60, Math.min(60, yaw0 - dx * 0.18)); }
    else { tw = Math.max(MIN, Math.min(MAX, tw0 + dy * 3)); }
  }, { passive: true });
  pz.addEventListener('touchend', () => { drag = false; });

  // 문 · 가리키면 빛나고, 누르면 그 앞으로 걸어가 들어간다
  const doors = [...pz.querySelectorAll('.pz-door, .pz-pan')], chips = [...pz.querySelectorAll('.pz-chip')];
  const keyOf = el => el.dataset.k || el.dataset.go || (el.classList.contains('edu') ? 'edu' : 'pantheon');
  function hot(k, on) { doors.concat(chips).forEach(el => { if (keyOf(el) === k) el.classList.toggle('hot', on); }); }
  doors.concat(chips).forEach(el => {
    el.addEventListener('pointerenter', () => hot(keyOf(el), true));
    el.addEventListener('pointerleave', () => hot(keyOf(el), false));
    el.addEventListener('focus', () => { const s = SPOT[keyOf(el)]; if (s && !busy && el.classList.contains('pz-chip')) { tw = s.w - 260; ty = s.yaw * 0.7; } hot(keyOf(el), true); });
    el.addEventListener('blur', () => hot(keyOf(el), false));
    el.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const s = SPOT[keyOf(el)]; if (!s || reduce || GL()) return;
      e.preventDefault(); if (busy) return; busy = true; look = 0; tp = 0;
      tw = s.w; ty = s.yaw; hot(keyOf(el), true);
      const door = doors.find(d => keyOf(d) === keyOf(el));
      fade.style.setProperty('--fc', door ? getComputedStyle(door).getPropertyValue('--c') || '#000' : '#000');
      setTimeout(() => { tw = s.w + 520; }, 900);
      setTimeout(() => pz.classList.add('leave'), 1150);
      setTimeout(() => { location.href = el.href; }, 1800);
    });
  });
  // 뒤로 가기로 돌아왔을 때 다시 홀이 보이게
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; pz.classList.remove('leave'); tw = 160; ty = 0; } });

  // 먼지 · 빛 속에 떠도는 작은 알갱이
  const cv = document.getElementById('pz-dust'), g = cv.getContext('2d'), D = [];
  let W = 0, H = 0;
  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }
  addEventListener('resize', size); size();
  for (let i = 0; i < 70; i++) D.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6.28 });
  let lw = walk;
  function dust() {
    if (reduce) return;
    const dv = (walk - lw) / 900; lw = walk;
    g.clearRect(0, 0, W, H);
    for (const d of D) {
      d.p += 0.01; d.y -= 0.0004 * (0.5 + d.z); d.x += Math.sin(d.p) * 0.0003;
      // 걸어 들어가면 알갱이가 화면 가장자리로 흘러간다
      d.x += (d.x - 0.5) * dv * (0.4 + d.z); d.y += (d.y - 0.45) * dv * (0.4 + d.z);
      if (d.y < -0.02 || d.x < -0.05 || d.x > 1.05 || d.y > 1.05) { d.y = 0.2 + Math.random() * 0.8; d.x = 0.2 + Math.random() * 0.6; }
      const a = 0.25 + 0.35 * Math.sin(d.p * 2) ** 2, r = 0.6 + d.z * 1.8;
      g.fillStyle = `rgba(255,246,222,${a})`; g.beginPath(); g.arc(d.x * W, d.y * H, r, 0, 6.283); g.fill();
    }
  }

  // 들어오기 · 어둠이 걷히며 홀 안으로 몇 걸음 들어선다
  requestAnimationFrame(() => { pz.dataset.state = 'in'; });
  requestAnimationFrame(frame);
})();
