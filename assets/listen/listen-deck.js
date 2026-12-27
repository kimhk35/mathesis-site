// 오디오 감상실 · 턴테이블 — 판이 서서히 빨라지고 서서히 멈춤(33⅓ 회전), 살짝 출렁임, 바늘 팔이 곡 진행만큼 안쪽으로, 바늘 끝 불빛, 판 잡음(선택)
(() => {
  'use strict';
  const API = window.ListenAPI; if (!API) return;
  const { audio } = API, $ = s => document.querySelector(s);
  const stage = $('#ls-stage'), wrap = $('.ls-disc-wrap'), disc = $('.ls-disc'), arm = $('.ls-arm'); if (!stage || !wrap || !disc || !arm) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const FULL = 360 * (100 / 3) / 60;   // 33⅓ 회전 · 초당 각도

  // 바늘 팔 · 들어 올렸다 내려놓는 순간 그림자를 길게
  let wasOn = false;
  const cue = () => { arm.classList.add('cue'); clearTimeout(cue.h); cue.h = setTimeout(() => arm.classList.remove('cue'), 1000); };
  audio.addEventListener('play', () => { if (!wasOn) cue(); wasOn = true; });
  audio.addEventListener('pause', () => { if (wasOn) cue(); wasOn = false; });

  // 바늘 끝 위치 · 팔의 회전 중심과 길이에서 계산 (판 크기에 대한 비율)
  function tipAt(deg) {
    const W = wrap.clientWidth || 1;
    // 팔 상자(회전 전 크기) · CSS 의 right:-6%, top:-5%, width:30%, height:62%, transform-origin:72% 12%
    const bw = W * 0.30, bh = W * 0.62, bx = W * 1.06 - bw, by = -W * 0.05;
    const px = bx + bw * 0.72, py = by + bh * 0.12;
    // 바늘 막대 · left:68%, top:12%, 높이 86%, 16° 기울기 → 끝점
    const sx = bx + bw * 0.68, sy = by + bh * 0.12, L = bh * 0.86, r16 = 16 * Math.PI / 180;
    const ex = sx - Math.sin(r16) * L, ey = sy + Math.cos(r16) * L;
    const r = deg * Math.PI / 180, dx = ex - px, dy = ey - py;
    return { x: (px + dx * Math.cos(r) - dy * Math.sin(r)) / W * 100, y: (py + dx * Math.sin(r) + dy * Math.cos(r)) / W * 100 };
  }

  let rot = 0, spd = 0, last = 0, armP = -1, onAt = 0;
  function frame(ts) {
    const dt = Math.max(0, Math.min(0.05, (ts - last) / 1000 || 0)); last = ts;
    const on = !audio.paused && !stage.classList.contains('ls-swap-out');
    if (!on) onAt = 0; else if (!onAt) onAt = ts;
    const target = on ? FULL : 0;
    // 켤 때는 1초 남짓에 제 속도, 끌 때는 2초쯤 미끄러지며 멈춤
    spd += (target - spd) * Math.min(1, dt * (on ? 2.6 : 1.4));
    if (spd < 0.5 && !on) spd = 0;
    rot = (rot + spd * dt) % 360;
    const k = spd / FULL, wob = Math.sin(rot * Math.PI / 180) * 0.7 * k;
    wrap.style.setProperty('--rot', rot.toFixed(2) + 'deg');
    disc.style.setProperty('--wob', wob.toFixed(2) + 'px');
    // 곡 진행 → 바늘 팔 (바깥 홈에서 안쪽 홈으로)
    const p = audio.duration ? Math.min(1, audio.currentTime / audio.duration) : 0;
    if (Math.abs(p - armP) > 0.002) { armP = p; stage.style.setProperty('--arm-p', p.toFixed(3)); }
    const tip = tipAt(4 + p * 24);
    wrap.style.setProperty('--tip-x', tip.x.toFixed(2) + '%'); wrap.style.setProperty('--tip-y', tip.y.toFixed(2) + '%');
    wrap.style.setProperty('--tip-s', on && ts - onAt > 1100 ? '1' : '0');
    noiseLevel(on ? k : 0);
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);
  else audio.addEventListener('timeupdate', () => stage.style.setProperty('--arm-p', audio.duration ? (audio.currentTime / audio.duration).toFixed(3) : 0));

  // ── 판 잡음 · 지지직 소리를 아주 작게 (기본은 꺼짐, 재생 중에만)
  let crackle = store.get('mathesis-listen-crackle') === '1', ctx = null, gain = null;
  function ensureNoise() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const sr = ctx.sampleRate, n = sr * 4, buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      lp = lp * 0.97 + (Math.random() * 2 - 1) * 0.03;            // 낮게 깔리는 쉬익
      let v = lp * 0.5;
      if (Math.random() < 6 / sr) { const amp = 0.25 + Math.random() * 0.6, len = 20 + Math.random() * 90 | 0; for (let j = 0; j < len && i + j < n; j++) d[i + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (len / 4)); }  // 톡 · 지직
      d[i] += v;
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    gain = ctx.createGain(); gain.gain.value = 0;
    src.connect(hp).connect(gain).connect(ctx.destination); src.start();
  }
  let lastLvl = -1;
  function noiseLevel(k) {
    if (!ctx || !gain) return;
    const v = crackle ? 0.05 * k * (audio.muted ? 0 : audio.volume) : 0;
    if (Math.abs(v - lastLvl) < 0.002) return; lastLvl = v;
    gain.gain.setTargetAtTime(v, ctx.currentTime, 0.15);
  }
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ls-lobby ls-crackle'; btn.id = 'ls-crackle';
  const paintBtn = () => { btn.innerHTML = `<span aria-hidden='true'>◉</span> 판 잡음 ${crackle ? '켬' : '끔'}`; btn.setAttribute('aria-pressed', crackle); btn.classList.toggle('on', crackle); btn.title = '옛 LP판처럼 지지직 소리를 아주 작게 섞습니다'; };
  btn.addEventListener('click', () => {
    crackle = !crackle; store.set('mathesis-listen-crackle', crackle ? '1' : '0'); paintBtn();
    if (crackle) { ensureNoise(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => { }); }
    lastLvl = -1; if (reduce) noiseLevel(audio.paused ? 0 : 1);
  });
  audio.addEventListener('play', () => { if (crackle) { ensureNoise(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => { }); } if (reduce) { lastLvl = -1; noiseLevel(1); } });
  audio.addEventListener('pause', () => { if (reduce) { lastLvl = -1; noiseLevel(0); } });
  const lobby = $('#ls-lobby'); (lobby ? lobby.parentNode : $('.ls-bar')).insertBefore(btn, lobby || null); paintBtn();
})();
