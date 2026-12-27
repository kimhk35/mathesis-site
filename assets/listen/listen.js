// 오디오 감상실 · 곡 고르기, 재생, 노래를 따라 흐르는 가사, 소리에 맞춰 반짝이는 밤하늘
(() => {
  'use strict';
  const SONGS = window.LISTEN_SONGS, A = window.Mathesis || {};
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const stage = $('#ls-stage'), audio = $('#ls-audio');
  if (!SONGS || !stage || !audio) return;
  const root = A.root || '../';
  const lyrBox = $('#ls-lyr'), seek = $('#ls-seek'), vol = $('#ls-vol'), list = $('#ls-list');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } } };

  let cur = -1, lines = [], nowIdx = -2;

  // ── 사이트 배경 음악 · 노래를 트는 동안만 끄고, 페이지를 떠날 때 원래 설정으로 돌려 둔다
  const musicWas = store.get('mathesis-music');
  let silenced = false;
  function quietSite() { if (silenced) return; silenced = true; try { A.stopSound && A.stopSound(); } catch (e) { /* 무시 */ } }
  addEventListener('pagehide', () => { if (silenced && musicWas !== '0') store.set('mathesis-music', musicWas == null ? '1' : musicWas); });

  // ── 지금 듣는 목록 · 앨범을 고르면 그 앨범의 곡 번호들, 없으면 전체 순서
  let queue = null;
  const order = () => (queue && queue.length ? queue : SONGS.map((_, k) => k));
  function step(d, play) {
    const q = order(), k = q.indexOf(cur);
    load(q[((k < 0 ? 0 : k + d) % q.length + q.length) % q.length], play);
  }
  // ── 곡 고르기
  function load(i, play) {
    i = (i + SONGS.length) % SONGS.length;
    const s = SONGS[i];
    if (i !== cur) {
      cur = i; stage.dataset.track = i; stage.dataset.song = s.id; stage.dataset.album = s.album || '';
      audio.src = window.MXFiles.url(root + 'assets/listen/audio/' + s.file);
      $('#ls-no').textContent = 'TRACK ' + String(i + 1).padStart(2, '0') + ' / ' + String(SONGS.length).padStart(2, '0');
      $('#ls-title').textContent = s.title;
      $('#ls-sub').textContent = s.sub;
      $('#ls-glyph').innerHTML = s.glyph;
      $('#ls-dur').textContent = fmt(s.dur);
      $$('.ls-card').forEach(c => c.setAttribute('aria-current', +c.dataset.i === i ? 'true' : 'false'));
      $$('.ls-note[data-id]').forEach(n => { n.hidden = n.dataset.id !== s.id; });
      buildLyrics(s);
      const full = $('#ls-fulltext');
      if (full) full.textContent = s.lyr.map(r => r.length === 1 ? '\n[' + r[0] + ']' : r[1] || '').filter(x => x !== '').join('\n').trim();
      paintSeek(0);
      if ('mediaSession' in navigator) {
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: 'MATHESIS 오디오 감상실', album: s.kind }); } catch (e) { /* 무시 */ }
      }
      try { history.replaceState(null, '', '#' + s.id); } catch (e) { /* 무시 */ }
      dispatchEvent(new CustomEvent('listen-load', { detail: i }));
    }
    if (play) start();
  }

  function buildLyrics(s) {
    lines = []; nowIdx = -2;
    const inner = document.createElement('div'); inner.className = 'ls-lyr-in';
    s.lyr.forEach((row, k) => {
      if (row.length === 1) { const p = document.createElement('p'); p.className = 'ls-ln sec'; p.textContent = row[0]; inner.append(p); return; }
      if (row[1] == null) return;
      const p = document.createElement('p'); p.className = 'ls-ln'; p.textContent = row[1]; p.tabIndex = -1;
      const next = s.lyr.slice(k + 1).find(r => r.length > 1);
      const t = row[0], u = Math.min(next ? next[0] : s.dur, t + 9);
      p.addEventListener('click', () => { audio.currentTime = Math.max(0, t - 0.1); if (audio.paused) start(); });
      lines.push({ t, u, el: p, kp: row[2] }); inner.append(p);
    });
    lyrBox.innerHTML = ''; lyrBox.append(inner);
    lyrBox.insertAdjacentHTML('beforeend', `<p class='ls-idle'>${s.idle || '곡을 고르거나 ▶ 를 누르면 노래가 시작됩니다'}</p>`);
    inner.hidden = true;
  }

  function paintLyrics(t) {
    const inner = lyrBox.firstElementChild; if (!inner) return;
    let k = -1; for (let j = 0; j < lines.length; j++) { if (lines[j].t <= t + 0.15) k = j; else break; }
    const started = t > 0.5 || !audio.paused;
    const active = k >= 0 && t <= lines[k].u + 1.0 && !audio.ended;
    if (k >= 0) lines[k].el.classList.toggle('now', active);
    inner.hidden = !started; const idle = lyrBox.querySelector('.ls-idle'); if (idle) idle.hidden = started;
    if (k !== nowIdx) {
      nowIdx = k;
      lines.forEach((L, j) => { L.el.classList.toggle('now', active && j === k); L.el.classList.toggle('past', j < k); if (j !== k) L.el.style.removeProperty('--p'); });
      const target = k >= 0 ? lines[k].el : inner.firstElementChild;
      const y = target.offsetTop - lyrBox.clientHeight * 0.38 + target.offsetHeight / 2;
      inner.style.transform = `translateY(${-y}px)`;
    }
    if (active) {
      const L = lines[k]; let p;
      if (L.kp && L.kp.length) { const kp = L.kp; p = 0; for (let j = 0; j < kp.length; j++) { const [a, f] = kp[j], [b, g2] = kp[j + 1] || [kp[j][0] + 0.6, 1]; if (t >= a) p = t >= b ? g2 : f + (g2 - f) * (t - a) / Math.max(0.05, b - a); } }
      else p = Math.max(0, Math.min(1, (t - L.t) / Math.max(0.8, L.u - L.t - 0.2)));
      L.el.style.setProperty('--p', (Math.max(0, Math.min(1, p)) * 100).toFixed(1) + '%');
    }
  }

  // ── 재생
  let ctx = null, an = null, bins = null;
  function wire() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); const src = ctx.createMediaElementSource(audio); an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.8; src.connect(an); an.connect(ctx.destination); bins = new Uint8Array(an.frequencyBinCount); } catch (e) { ctx = null; an = null; }
  }
  function start() {
    quietSite(); wire(); Lobby.stop();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    const p = audio.play(); if (p && p.catch) p.catch(() => paintPlay());
  }
  function toggle() { if (audio.paused) start(); else audio.pause(); }

  // ── 로비 음악 · 곡을 고르기 전까지 흐르는 잔잔한 음악 (브라우저에서 바로 연주한다)
  // 따뜻한 화음(패드) + 오르골 같은 아르페지오 + 낮은 베이스 · Cmaj7 → Am7 → Fmaj7 → G6, 한 마디 약 3.6초
  const Lobby = (() => {
    let out = null, timer = 0, bar = 0, next = 0, on = false;
    const BPM = 66, BEAT = 60 / BPM, BARLEN = BEAT * 4;
    const CH = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]];
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function setup() {
      wire(); if (!ctx) return false; if (out) return true;
      out = ctx.createGain(); out.gain.value = 0;
      // 잔향 · 짧게 잦아드는 잡음으로 만든 공간
      const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const rev = ctx.createConvolver(); rev.buffer = ir; const wet = ctx.createGain(); wet.gain.value = 0.55;
      const dest = an || ctx.destination;
      out.connect(dest); out.connect(rev); rev.connect(wet); wet.connect(dest);
      return true;
    }
    function pad(m, t, dur) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.4;
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.028, t + 1.4); g2.gain.setValueAtTime(0.028, t + dur - 0.2); g2.gain.linearRampToValueAtTime(0, t + dur + 1.8);
      for (const det of [-7, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 2); }
      f.connect(g2); g2.connect(out);
    }
    function bell(m, t, v) {
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(v, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m);
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = hz(m) * 4.01; const g3 = ctx.createGain(); g3.gain.value = 0.18;
      o.connect(g2); o2.connect(g3); g3.connect(g2); g2.connect(out); o.start(t); o2.start(t); o.stop(t + 2.3); o2.stop(t + 2.3);
    }
    function bass(m, t) {
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.06, t + 0.08); g2.gain.exponentialRampToValueAtTime(0.0001, t + BARLEN);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m - 12); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + BARLEN + 0.1);
    }
    function schedule() {
      while (next < ctx.currentTime + 1.5) {
        const c = CH[bar % 4], t = next;
        c.forEach(m => pad(m, t, BARLEN));
        bass(c[0], t);
        const notes = [c[0] + 24, c[2] + 12, c[3] + 12, c[1] + 24, c[3] + 12, c[2] + 24, c[1] + 24, c[3] + 24];
        notes.forEach((m, k) => { if (k === 0 || Math.random() > 0.28) bell(m, t + k * BEAT / 2 + (Math.random() - 0.5) * 0.02, 0.035 + Math.random() * 0.02); });
        bar++; next += BARLEN;
      }
    }
    function startLobby() {
      if (on || !setup()) return; on = true;
      if (ctx.state === 'suspended') ctx.resume();
      next = Math.max(next, ctx.currentTime + 0.1); schedule(); timer = setInterval(schedule, 250);
      const n = ctx.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.linearRampToValueAtTime(0.9, n + 2.5);
      paintLobby();
    }
    function stopLobby() {
      if (!on) return; on = false;
      const n = ctx.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.linearRampToValueAtTime(0, n + 1.2);
      clearInterval(timer); paintLobby();
    }
    return { start: startLobby, stop: stopLobby, get on() { return on; } };
  })();
  function paintLobby() { const b = $('#ls-lobby'); if (b) { b.setAttribute('aria-pressed', Lobby.on ? 'true' : 'false'); b.classList.toggle('on', Lobby.on); } }
  document.addEventListener('visibilitychange', () => { if (!Lobby.on || !ctx) return; if (document.hidden && audio.paused) ctx.suspend().catch(() => {}); else if (!document.hidden) ctx.resume().catch(() => {}); });
  function paintPlay() {
    const on = !audio.paused;
    stage.classList.toggle('ls-playing', on); list.classList.toggle('on', on);
    const b = $('#ls-play'); b.innerHTML = on ? ICON.pause : ICON.play; b.setAttribute('aria-label', on ? '일시정지' : '재생');
  }
  function paintSeek(t) {
    const d = audio.duration || SONGS[cur].dur;
    seek.value = d ? (t / d) * 1000 : 0; seek.style.setProperty('--v', (seek.value / 10) + '%');
    $('#ls-cur').textContent = fmt(t); if (audio.duration) $('#ls-dur').textContent = fmt(audio.duration);
  }
  const ICON = {
    play: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z'/></svg>",
    pause: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='6' y='5' width='4.2' height='14' rx='1.2'/><rect x='13.8' y='5' width='4.2' height='14' rx='1.2'/></svg>"
  };

  // 사이트는 화면이 가려지면 영상·소리를 멈춘다 · 감상실 노래는 휴대폰 화면을 꺼도 이어 듣도록 다시 튼다
  let listening = false;
  audio.addEventListener('play', () => { listening = true; paintPlay(); });
  audio.addEventListener('pause', () => { if (!document.hidden) listening = false; paintPlay(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && listening && audio.paused) audio.play().catch(() => { listening = false; }); });
  audio.addEventListener('timeupdate', () => { if (!dragging) paintSeek(audio.currentTime); });
  audio.addEventListener('loadedmetadata', () => paintSeek(audio.currentTime));
  audio.addEventListener('ended', () => { if (API.onEnded && API.onEnded(cur)) return; const q = order(), k = q.indexOf(cur); if (k >= 0 && k < q.length - 1) load(q[k + 1], true); else { load(q[0], false); paintPlay(); } });
  // 더하기(listen-plus.js)에서 쓰는 연결 고리
  const API = window.ListenAPI = { audio, SONGS, load: (i, p) => load(i, p), start: () => start(), cur: () => cur, onEnded: null, step: (d, p) => step(d, p), order, setQueue: q => { queue = q && q.length ? q.slice() : null; } };

  let dragging = false;
  seek.addEventListener('input', () => { dragging = true; const d = audio.duration || SONGS[cur].dur; const t = seek.value / 1000 * d; seek.style.setProperty('--v', (seek.value / 10) + '%'); $('#ls-cur').textContent = fmt(t); });
  seek.addEventListener('change', () => { const d = audio.duration || SONGS[cur].dur; audio.currentTime = seek.value / 1000 * d; dragging = false; });
  const v0 = parseFloat(store.get('mathesis-listen-vol')); audio.volume = Number.isFinite(v0) ? v0 : 0.9;
  vol.value = audio.volume * 100; vol.style.setProperty('--v', vol.value + '%');
  vol.addEventListener('input', () => { audio.volume = vol.value / 100; vol.style.setProperty('--v', vol.value + '%'); store.set('mathesis-listen-vol', String(audio.volume)); });

  $('#ls-play').addEventListener('click', toggle);
  const lb = $('#ls-lobby'); if (lb) lb.addEventListener('click', () => { if (Lobby.on) Lobby.stop(); else { audio.pause(); Lobby.start(); } });
  $('#ls-prev').addEventListener('click', () => { if (audio.currentTime > 4) audio.currentTime = 0; else step(-1, !audio.paused); });
  $('#ls-next').addEventListener('click', () => step(1, !audio.paused));
  $$('.ls-card').forEach(c => c.addEventListener('click', () => { const i = +c.dataset.i; if (i === cur) toggle(); else load(i, true); }));
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && !e.target.closest('button, a, summary')) { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight' && e.shiftKey) step(1, !audio.paused);
    else if (e.key === 'ArrowLeft' && e.shiftKey) step(-1, !audio.paused);
  });
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', start);
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => step(-1, true));
      navigator.mediaSession.setActionHandler('nexttrack', () => step(1, true));
    } catch (e) { /* 무시 */ }
  }

  // ── 밤하늘 · 별은 저음에 맞춰 숨 쉬고, 이름이 불리면 별자리가 이어진다
  const cv = $('#ls-sky'), g = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, stars = [];
  let disc = { x: 0, y: 0, R: 0 }, bokeh = [];
  function size() {
    const r = stage.getBoundingClientRect(); DPR = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const n = Math.round(W * H / 2600);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() ** 2.2 * 1.6 + 0.3, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.2, band: Math.random(), z: 0.3 + Math.random() * 0.7 }));
    bokeh = Array.from({ length: W > 760 ? 14 : 8 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 30 + Math.random() * 70, vx: (Math.random() - 0.5) * 8, vy: -4 - Math.random() * 6, ph: Math.random() * 6.28, c: Math.random() < 0.5 }));
    const d = $('.ls-disc-wrap').getBoundingClientRect(); disc = { x: d.left - r.left + d.width / 2, y: d.top - r.top + d.height / 2, R: d.width / 2 };
    if (reduce) draw(0);
  }
  new ResizeObserver(size).observe(stage);
  let energy = 0, high = 0, last = 0, avg = 0, lastBeat = 0, flash = 0, ripples = [], spec = new Float32Array(72), aur = 0;
  let mx = 0, my = 0; // 마우스를 따라 별이 살짝 움직인다 (깊이감)
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });
  function hex(c) { const m = /#?(..)(..)(..)/.exec(c.trim()); return m ? m.slice(1).map(h => parseInt(h, 16)) : [255, 255, 255]; }
  function draw(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    const t = ts / 1000, on = an && (!audio.paused || Lobby.on);
    let beat = false;
    if (on) {
      an.getByteFrequencyData(bins);
      let lo = 0, hi = 0; for (let k = 1; k < 8; k++) lo += bins[k]; for (let k = 30; k < 90; k++) hi += bins[k];
      lo /= 7 * 255; hi /= 60 * 255;
      energy += (lo - energy) * 0.35; high += (hi - high) * 0.2;
      // 박자 찾기 · 저음이 최근 평균보다 확 커지는 순간
      avg += (lo - avg) * 0.05;
      if (lo > avg * 1.18 && lo > 0.42 && t - lastBeat > 0.3) { beat = true; lastBeat = t; }
      for (let k = 0; k < spec.length; k++) { const i = Math.floor(2 + Math.pow(k / spec.length, 1.6) * 90); spec[k] += (bins[i] / 255 - spec[k]) * 0.5; }
    } else { energy *= 0.94; high *= 0.94; for (let k = 0; k < spec.length; k++) spec[k] *= 0.9; }
    if (beat) { flash = 1; ripples.push({ r: disc.R * 1.02, a: 0.55 }); }
    flash *= Math.pow(0.02, dt);
    stage.style.setProperty('--beat', flash.toFixed(3)); stage.style.setProperty('--lvl', energy.toFixed(3));
    const cs = getComputedStyle(stage), c1 = hex(cs.getPropertyValue('--hue2') || '#ffffff'), c0 = hex(cs.getPropertyValue('--hue') || '#ffffff');
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    const sec = SONGS[cur] ? section(audio.currentTime) : '', big = /후렴/.test(sec) && !audio.paused;
    // 오로라 · 무대 위쪽에서 일렁인다, 후렴이면 짙어진다
    aur += ((big ? 1 : audio.paused ? 0.25 : 0.55) - aur) * Math.min(1, dt * 0.8);
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const col = k === 1 ? c1 : c0, base = H * (0.1 + k * 0.07), amp = H * 0.05;
      const gr = g.createLinearGradient(0, base - amp * 2, 0, base + amp * 3);
      gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0)`); gr.addColorStop(0.45, `rgba(${col[0]},${col[1]},${col[2]},${(0.07 + energy * 0.06) * aur})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, H * 0.5);
      for (let x = 0; x <= W; x += 20) g.lineTo(x, base + Math.sin(x / W * 4 + t * (0.25 + k * 0.1) + k * 2) * amp + Math.sin(x / W * 9 - t * 0.4) * amp * 0.4);
      g.lineTo(W, H * 0.5); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    }
    // 빛망울
    for (const b of bokeh) {
      if (!reduce) { b.x += b.vx * dt; b.y += b.vy * dt * (1 + energy * 2); if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; } }
      const col = b.c ? c0 : c1, a = (0.035 + 0.05 * energy) * (0.6 + 0.4 * Math.sin(t * 0.7 + b.ph));
      const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); gr.addColorStop(0.7, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.6})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.283); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    const pulse = Math.max(0, energy - 0.35) * 2.2 + flash * 0.5;
    for (const s of stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
      const boost = s.band < 0.5 ? pulse : high * 1.6;
      const a = Math.min(1, 0.25 + tw * 0.55 + boost * 0.7), rr = s.r * (1 + boost * 0.9);
      const px = s.x - mx * 18 * s.z, py = s.y - my * 12 * s.z + (reduce ? 0 : Math.sin(t * 0.05 + s.ph) * 3);
      g.fillStyle = s.band > 0.86 ? `rgba(${c1[0]},${c1[1]},${c1[2]},${a})` : `rgba(235,238,255,${a})`;
      g.beginPath(); g.arc(px, py, rr, 0, 6.283); g.fill();
      if (s.r > 1.4 && a > 0.8) { g.strokeStyle = `rgba(255,255,255,${(a - 0.8) * 1.5})`; g.lineWidth = 0.6; g.beginPath(); g.moveTo(px - rr * 4, py); g.lineTo(px + rr * 4, py); g.moveTo(px, py - rr * 4); g.lineTo(px, py + rr * 4); g.stroke(); }
    }
    constellation(t, dt, c1);
    try { (SCENE[SONGS[cur] && SONGS[cur].id] || (() => {}))(t, dt, c1); } catch (e) { /* 그림 하나가 틀려도 노래는 계속 */ }
    discFx(t, dt, c0, c1);
    if (!reduce) requestAnimationFrame(draw);
  }
  // 음반 둘레 · 소리 고리(주파수 막대)와 박자마다 퍼지는 빛의 물결
  function discFx(t, dt, c0, c1) {
    const { x, y, R } = disc; if (!R) return;
    g.globalCompositeOperation = 'lighter';
    halo(x, y, R * (1.25 + flash * 0.25), c0, 0.10 + flash * 0.22 + energy * 0.12);
    const n = spec.length, rot = t * 0.08;
    g.lineCap = 'round'; g.lineWidth = Math.max(1.6, R * 0.015);
    for (let side = 0; side < 2; side++) for (let k = 0; k < n; k++) {
      const v = spec[k], idle = audio.paused ? 0.03 + 0.02 * Math.sin(t * 1.5 + k * 0.4) : 0;
      const len = R * (0.025 + Math.pow(Math.max(v, idle), 2.6) * 0.2);
      const ang = rot + (side ? -1 : 1) * (k / n) * Math.PI - Math.PI / 2;
      const r0 = R * 1.04, ca = Math.cos(ang), sa = Math.sin(ang), f = k / n;
      const col = [0, 1, 2].map(i => Math.round(c1[i] + (c0[i] - c1[i]) * f));
      g.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.25 + Math.pow(v, 2) * 0.65})`;
      g.beginPath(); g.moveTo(x + ca * r0, y + sa * r0); g.lineTo(x + ca * (r0 + len), y + sa * (r0 + len)); g.stroke();
    }
    ripples = ripples.filter(rp => (rp.a -= dt * 0.55) > 0);
    for (const rp of ripples) { rp.r += dt * R * 0.9; g.strokeStyle = `rgba(${c1[0]},${c1[1]},${c1[2]},${rp.a})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rp.r, 0, 6.283); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  // 이름이 불리는 줄에서 별자리를 그린다 · 각 곡의 names = { at: 시작 초, step: 이름 사이 초, list: [[이름, x, y]] }
  let cAlpha = 0;
  function constellation(t, dt, c1) {
    const s = SONGS[cur]; if (!s || !s.names) return;
    const N = s.names, now = audio.currentTime, on = !audio.paused || now > 0;
    const inWin = on && now >= N.at - 0.2 && now <= N.at + N.hold;
    cAlpha += ((inWin ? 1 : 0) - cAlpha) * Math.min(1, dt * (inWin ? 2.5 : 1.2));
    if (cAlpha < 0.01) return;
    // 넓은 화면은 가사 오른쪽 빈 하늘, 좁은 화면은 음반 위쪽 띠
    const wide = W > 760, L0 = wide ? W * 0.68 : W * 0.1, LW = wide ? W * 0.27 : W * 0.8, T0 = wide ? H * 0.16 : H * 0.02, TH = wide ? H * 0.42 : H * 0.1;
    const pts = N.list.map(([n, x, y], k) => ({ n, x: L0 + x * LW, y: T0 + (wide ? (k / (N.list.length - 1)) * 0.8 + y * 0.2 : y) * TH, on: Math.max(0, Math.min(1, (now - (N.at + k * N.step)) / 0.6)) }));
    g.lineWidth = 1; g.font = "600 13px 'Noto Serif KR', serif"; g.textAlign = 'center';
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], f = b.on; if (f <= 0) continue;
      g.strokeStyle = `rgba(${c1[0]},${c1[1]},${c1[2]},${0.55 * cAlpha})`;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); g.stroke();
    }
    for (const p of pts) {
      if (p.on <= 0) continue; const a = p.on * cAlpha;
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 16); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.25, `rgba(${c1[0]},${c1[1]},${c1[2]},${0.6 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, 16, 0, 6.283); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.92 * a})`; g.fillText(p.n, p.x, p.y + 30);
    }
  }

  // ── 곡마다 다른 그림 · 넓은 화면은 가사 오른쪽 빈 하늘(무대 상자 B), 좁은 화면은 음반 둘레에 옅게
  const lerp = (a, b, f) => a + (b - a) * f, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = f => f * f * (3 - 2 * f);
  function box() { const wide = W > 760; return wide ? { wide, x: W * 0.64, y: H * 0.05, w: W * 0.33, h: H * 0.74, a: 1 } : { wide, x: 0, y: 0, w: W, h: H * 0.42, a: 0.6 }; }
  // 지금 시각이 속한 구간 이름 ('1절' '후렴' '브리지' …) · 구간의 첫 줄 2초 전부터 그 구간으로 본다
  function section(now) {
    const s = SONGS[cur]; let lab = '', cand = '';
    for (const r of s.lyr) { if (r.length === 1) { cand = r[0]; continue; } if (r[0] - 2 <= now) lab = cand; else break; }
    return lab;
  }
  function firstLine(label) { const s = SONGS[cur]; let hit = false; for (const r of s.lyr) { if (r.length === 1) { hit = r[0] === label; continue; } if (hit) return r[0]; } return Infinity; }
  function halo(x, y, r, c, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  const ST = {}; // 곡마다 움직이는 것들
  const playing = () => !audio.paused;

  const SCENE = {
    // 새벽을 기다리는 물음 · 일곱 개의 문 가운데 하나만 열려 빛이 새고, 마지막에 지평선이 밝아 온다
    dawn(t, dt) {
      const B = box(), A = B.a, now = audio.currentTime, s = SONGS[cur], k = clamp(now / s.dur), sec = section(now);
      const base = B.y + B.h * 0.82, dw = B.w / 8.2, dh = dw * 1.9;
      // 새벽 · 끝으로 갈수록 지평선이 밝아진다 (둥근 빛 띠, 빛살 없이)
      const dawnK = ease(clamp((k - 0.55) / 0.45)), gr = g.createLinearGradient(0, base - H * 0.5, 0, base + 10);
      gr.addColorStop(0, 'rgba(255,190,120,0)'); gr.addColorStop(1, `rgba(255,190,120,${(0.05 + 0.32 * dawnK) * A})`);
      g.save(); g.translate(B.x + B.w / 2, base); g.scale(1, 0.32); const eg = g.createRadialGradient(0, 0, 0, 0, 0, B.w * 0.6); eg.addColorStop(0, `rgba(255,190,120,${(0.08 + 0.4 * dawnK) * A})`); eg.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = eg; g.beginPath(); g.arc(0, 0, B.w * 0.6, Math.PI, 0); g.fill(); g.restore();
      for (let i = 0; i < 7; i++) {
        const x = B.x + dw * (0.6 + i * 1.08), open = i === 3, lit = open ? 1 : clamp((k - 0.88) * 8) * (i % 2 ? 0.4 : 0.25);
        g.save(); g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - dh + dw / 2); g.arc(x + dw / 2, base - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(x + dw, base); g.closePath();
        g.fillStyle = open ? `rgba(255,224,160,${(0.35 + energy * 0.5) * A})` : `rgba(20,24,40,${0.55 * A})`; g.fill();
        g.lineWidth = 1.5; g.strokeStyle = `rgba(230,210,160,${(0.35 + lit * 0.6) * A})`; g.stroke(); g.restore();
        if (open) halo(x + dw / 2, base - dh * 0.4, dw * (1.4 + energy), [255, 220, 150], 0.35 * A);
        // 열쇠 구멍
        g.fillStyle = `rgba(230,210,160,${0.5 * A})`; g.beginPath(); g.arc(x + dw / 2, base - dh * 0.42, 2.2, 0, 6.283); g.fill();
      }
      // 째깍이는 시계 · 박자마다 바늘이 한 칸
      const cx = B.x + B.w * 0.5, cy = B.y + B.h * 0.18, cr = Math.min(B.w, B.h) * 0.09, tick = Math.floor(now * 1.42) / 60 * 6.283;
      g.strokeStyle = `rgba(230,210,160,${0.55 * A})`; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, cr, 0, 6.283); g.stroke();
      if (/브리지/.test(sec)) { g.globalAlpha = 0.35; }
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(tick) * cr * 0.85, cy - Math.cos(tick) * cr * 0.85); g.stroke(); g.globalAlpha = 1;
    },
    // Unsolved Nights · 밤하늘에 물음표들이 떠오르고, 가끔 두 별이 선으로 이어진다
    unsolved(t, dt) {
      const B = box(), A = B.a, st = ST.unsolved || (ST.unsolved = { q: [], acc: 0, links: [] });
      if (playing()) { st.acc += dt * (0.6 + energy * 2.2); while (st.acc > 1) { st.acc--; st.q.push({ x: B.x + Math.random() * B.w, y: B.y + B.h, v: 14 + Math.random() * 22, s: 22 + Math.random() * 26, r: (Math.random() - 0.5) * 0.6, life: 0 }); } }
      g.textAlign = 'center';
      st.q = st.q.filter(q => (q.life += dt) < 9 && q.y > B.y - 30);
      for (const q of st.q) { q.y -= q.v * dt; const a = Math.sin(Math.PI * Math.min(1, q.life / 9)) * A;
        g.save(); g.translate(q.x, q.y); g.rotate(q.r + Math.sin(t + q.x) * 0.1); g.font = `700 ${q.s}px 'Noto Serif KR', serif`; g.fillStyle = `rgba(200,210,255,${0.55 * a})`; g.fillText('?', 0, 0); g.restore(); }
      // 달
      const mx = B.x + B.w * 0.78, my = B.y + B.h * 0.16; halo(mx, my, 40 + energy * 20, [220, 225, 255], 0.35 * A);
      g.fillStyle = `rgba(235,238,255,${0.85 * A})`; g.beginPath(); g.arc(mx, my, 14, 0, 6.283); g.fill();
      // 박자에 두 물음표를 잇는 선 (풀리는 순간처럼)
      if (playing() && flash > 0.6 && st.q.length > 4 && Math.random() < 0.3) { const a = st.q[Math.floor(Math.random() * st.q.length)], b = st.q[Math.floor(Math.random() * st.q.length)]; if (a !== b) st.links.push({ a, b, life: 0 }); }
      st.links = st.links.filter(l => (l.life += dt) < 1.4);
      for (const l of st.links) { g.strokeStyle = `rgba(255,220,150,${(1 - l.life / 1.4) * 0.7 * A})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(l.a.x, l.a.y - 6); g.lineTo(l.b.x, l.b.y - 6); g.stroke(); }
    },
    // Passing the Light · 등불이 손에서 손으로 · 줄지어 선 등이 하나씩 켜지며 빛이 오른쪽으로 건너간다
    passing(t, dt) {
      const B = box(), A = B.a, now = audio.currentTime, k = clamp(now / SONGS[cur].dur), n = 9;
      const y0 = B.y + B.h * 0.72, pts = [];
      for (let i = 0; i < n; i++) { const f = i / (n - 1); pts.push([B.x + B.w * (0.06 + 0.88 * f), y0 - Math.sin(f * Math.PI) * B.h * 0.32]); }
      g.strokeStyle = `rgba(255,220,160,${0.18 * A})`; g.setLineDash([3, 6]); g.lineWidth = 1.2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
      const head = k * (n - 1) * 1.15;
      pts.forEach(([x, y], i) => {
        const on = clamp(head - i + 1), fl = 0.85 + Math.sin(t * 7 + i) * 0.08;
        g.strokeStyle = `rgba(230,200,140,${0.6 * A})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y + 26); g.stroke();
        g.fillStyle = `rgba(60,44,24,${0.9 * A})`; g.fillRect(x - 6, y - 8, 12, 14);
        if (on > 0) { halo(x, y - 1, 26 + energy * 18, [255, 200, 110], 0.55 * on * fl * A); g.fillStyle = `rgba(255,210,120,${on * A})`; g.fillRect(x - 4, y - 6, 8, 10); }
      });
      // 건너가는 불씨
      const hi = Math.min(n - 2, Math.floor(head)), f = head - Math.floor(head);
      if (playing() && head < n - 1) { const [ax, ay] = pts[hi], [bx, by] = pts[hi + 1]; const x = lerp(ax, bx, f), y = lerp(ay, by, f) - Math.sin(f * Math.PI) * 18; halo(x, y, 12, [255, 230, 170], 0.9 * A); }
    },
    // 손을 내민 사람들 · 펼친 책에서 빛의 나무가 자라고, 가지 끝에 작은 빛(배우는 사람들)이 맺힌다
    magistri(t, dt) {
      const B = box(), A = B.a, now = audio.currentTime, k = clamp(now / SONGS[cur].dur);
      const bx = B.x + B.w * 0.5, by = B.y + B.h * 0.86;
      // 책
      g.fillStyle = `rgba(245,236,214,${0.85 * A})`; g.beginPath(); g.moveTo(bx, by - 4); g.quadraticCurveTo(bx - B.w * 0.18, by - 18, bx - B.w * 0.3, by - 8); g.lineTo(bx - B.w * 0.3, by + 8); g.quadraticCurveTo(bx - B.w * 0.18, by - 2, bx, by + 10); g.quadraticCurveTo(bx + B.w * 0.18, by - 2, bx + B.w * 0.3, by + 8); g.lineTo(bx + B.w * 0.3, by - 8); g.quadraticCurveTo(bx + B.w * 0.18, by - 18, bx, by - 4); g.fill();
      // 나무 · 자라는 정도는 곡의 진행
      const grow = ease(clamp(k * 1.25)), L0 = B.h * 0.2;
      const tips = [];
      (function br(x, y, ang, len, d) {
        if (d > 6) return; const lim = grow * 7 - d; if (lim <= 0) return; const f = clamp(lim);
        const x2 = x + Math.sin(ang) * len * f, y2 = y - Math.cos(ang) * len * f;
        g.strokeStyle = `rgba(230,205,150,${(0.75 - d * 0.08) * A})`; g.lineWidth = Math.max(0.8, 5 - d * 0.75); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
        if (f < 1 || d === 6) { tips.push([x2, y2, d]); return; }
        const sway = Math.sin(t * 0.8 + d) * 0.04;
        br(x2, y2, ang - 0.42 + sway, len * 0.74, d + 1); br(x2, y2, ang + 0.38 + sway, len * 0.72, d + 1);
      })(bx, by - 6, 0, L0, 0);
      for (const [x, y, d] of tips) { if (d < 3) continue; halo(x, y, 8 + energy * 10, [255, 225, 160], (0.5 + flash * 0.4) * A); }
    },
    // 판테온 · 일곱 개의 별 · 신전의 일곱 기둥 위로 별이 차례로 떠오르고, 후렴마다 별자리로 이어진다
    septem(t, dt) {
      const B = box(), A = B.a, now = audio.currentTime, k = clamp(now / SONGS[cur].dur), sec = section(now);
      const base = B.y + B.h * 0.86, top = B.y + B.h * 0.5, x0 = B.x + B.w * (B.wide ? 0.24 : 0.08), x1 = B.x + B.w * 0.95, cw = (x1 - x0) / 7;
      g.strokeStyle = `rgba(230,210,160,${0.55 * A})`; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x0 - 8, top); g.lineTo((x0 + x1) / 2, top - B.h * 0.12); g.lineTo(x1 + 8, top); g.closePath(); g.stroke();
      g.strokeRect(x0 - 8, top, x1 - x0 + 16, 8); g.strokeRect(x0 - 14, base, x1 - x0 + 28, 6);
      const stars = [];
      for (let i = 0; i < 7; i++) {
        const cx = x0 + cw * (i + 0.5); g.strokeRect(cx - cw * 0.16, top + 10, cw * 0.32, base - top - 10);
        const on = clamp((k * 1.4 - i * 0.12) * 4), sy = B.y + B.h * (0.12 + (i % 2) * 0.08 + Math.sin(i * 1.7) * 0.04);
        stars.push([cx, sy, on]);
        if (on > 0) { halo(cx, sy, 18 + energy * 14, [255, 230, 170], (0.55 + 0.3 * Math.sin(t * 2 + i)) * on * A); g.fillStyle = `rgba(255,248,225,${on * A})`; g.beginPath(); g.arc(cx, sy, 2.6, 0, 6.283); g.fill();
          g.strokeStyle = `rgba(255,230,170,${0.25 * on * A})`; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx, sy + 6); g.lineTo(cx, top - 4); g.stroke(); g.setLineDash([]); }
      }
      if (/후렴/.test(sec)) { g.strokeStyle = `rgba(255,230,170,${(0.35 + flash * 0.4) * A})`; g.lineWidth = 1; g.beginPath(); stars.filter(s => s[2] > 0.5).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    },
    // 별이 된 이름들 · 후렴(Shine on)마다 별똥별이 흐른다
    stars(t, dt) {
      const st = ST.stars || (ST.stars = { m: [], acc: 0 }), now = audio.currentTime, sec = section(now);
      if (playing() && /후렴/.test(sec)) { st.acc += dt * (1.1 + energy * 1.5); while (st.acc > 1) { st.acc--; st.m.push({ x: W * (0.3 + Math.random() * 0.7), y: Math.random() * H * 0.35, v: 420 + Math.random() * 260, life: 0 }); } }
      g.lineCap = 'round';
      st.m = st.m.filter(m => (m.life += dt) < 1.1);
      for (const m of st.m) {
        const x = m.x - m.v * m.life, y = m.y + m.v * 0.45 * m.life, a = Math.sin(Math.PI * m.life / 1.1);
        const gr = g.createLinearGradient(x, y, x + 120, y - 54); gr.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = gr; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 160, y - 72); g.stroke();
        halo(x, y, 14, [255, 255, 255], 0.8 * a);
      }
    },
    // 그 빛을 따라 · 등불 하나가 길을 비추고 반딧불이 피어오른다 · 브리지부터 작은 등불이 하나씩 켜진다
    light(t, dt) {
      const B = box(), st = ST.light || (ST.light = { f: [], acc: 0 }), now = audio.currentTime, sec = section(now);
      const warm = [255, 196, 112], A = B.a, e = energy;
      const cx = B.x + B.w * 0.5, cy = B.y + B.h * (B.wide ? 0.24 : 0.2) + Math.sin(t * 0.9) * 5;
      // 빛줄기
      const bot = B.y + B.h * (B.wide ? 1 : 1.25), spread = B.w * (B.wide ? 0.4 : 0.3);
      const gr = g.createLinearGradient(cx, cy, cx, bot); gr.addColorStop(0, `rgba(255,205,130,${0.2 * A})`); gr.addColorStop(1, 'rgba(255,205,130,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 7, cy + 14); g.lineTo(cx + 7, cy + 14); g.lineTo(cx + spread, bot); g.lineTo(cx - spread, bot); g.closePath(); g.fill();
      const flick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1);
      // 등불 둘레 · 박자마다 부드러운 빛 테두리가 번진다 (빛살은 쓰지 않는다)
      const lr = ST.lampRings || (ST.lampRings = []);
      if (flash > 0.95 && (!lr.length || lr[lr.length - 1].r > 30)) lr.push({ r: 18, a: 0.5 });
      for (let k = lr.length - 1; k >= 0; k--) { const q = lr[k]; q.r += dt * 90; q.a -= dt * 0.35; if (q.a <= 0) { lr.splice(k, 1); continue; } g.strokeStyle = `rgba(255,214,150,${q.a * A})`; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, q.r, 0, 6.283); g.stroke(); }
      halo(cx, cy, (70 + e * 80) * flick + flash * 30, warm, (0.32 + e * 0.35 + flash * 0.2) * A * flick);
      lantern(cx, cy, 1, A);
      // 반딧불
      const rate = playing() ? (/후렴/.test(sec) ? 16 : sec === '브리지' ? 9 : 5) : 0;
      st.acc += dt * rate; while (st.acc > 1) { st.acc--; st.f.push({ x: cx + (Math.random() - 0.5) * 24, y: cy + 8, vx: (Math.random() - 0.5) * 40, vy: -12 - Math.random() * 30, life: 0, max: 3 + Math.random() * 3, ph: Math.random() * 6.28 }); }
      st.f = st.f.filter(p => (p.life += dt) < p.max);
      for (const p of st.f) {
        p.x += (p.vx + Math.sin(t * 2 + p.ph) * 16) * dt; p.y += p.vy * dt;
        const a = Math.sin(Math.PI * p.life / p.max) * A;
        p.tr = p.tr || []; p.tr.push([p.x, p.y]); if (p.tr.length > 10) p.tr.shift();
        g.strokeStyle = `rgba(255,220,150,${0.25 * a})`; g.lineWidth = 1.2; g.beginPath(); p.tr.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        halo(p.x, p.y, 9, warm, 0.55 * a); g.fillStyle = `rgba(255,244,210,${a})`; g.beginPath(); g.arc(p.x, p.y, 1.6, 0, 6.283); g.fill();
      }
      // 이어 켜지는 작은 등불들 · "이제는 내가 등불을 들고"
      const b0 = firstLine('브리지');
      if (now > b0 - 0.5) {
        const n = 7, lit = Math.min(n, Math.floor((now - b0) / 2.4) + 1);
        for (let k = 0; k < lit; k++) {
          const f = clamp((now - b0 - k * 2.4) / 1.2), x = B.x + B.w * (0.08 + 0.84 * k / (n - 1)), y = B.y + B.h * (B.wide ? 0.88 : 0.95) - Math.sin(k * 1.3) * 10;
          halo(x, y, 34, warm, 0.35 * f * A); lantern(x, y, 0.45, f * A);
        }
      }
    },
    // 이어 걷는 길 · 먼저 걸어간 희미한 발자국 위로 새 발자국이 한 걸음씩 겹친다
    road(t, dt) {
      const B = box(), now = audio.currentTime, s = SONGS[cur], sec = section(now), A = B.a;
      const P = [[0.1, 1.02], [1.0, 0.78], [-0.05, 0.38], [0.72, 0.02]].map(([u, v]) => [B.x + u * B.w, B.y + v * B.h * (B.wide ? 1 : 1.3)]);
      const at = u => { const m = 1 - u; return [0, 1].map(i => m * m * m * P[0][i] + 3 * m * m * u * P[1][i] + 3 * m * u * u * P[2][i] + u * u * u * P[3][i]); };
      // 길
      g.lineCap = 'round';
      for (const [w, a] of [[34, 0.05], [14, 0.06]]) { g.strokeStyle = `rgba(160,230,215,${a * A})`; g.lineWidth = w; g.beginPath(); for (let k = 0; k <= 40; k++) { const [x, y] = at(k / 40); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      // 노래가 흐른 만큼 길이 밝아진다
      const prog = clamp(now / (s.dur * 0.93));
      g.strokeStyle = `rgba(150,235,215,${0.28 * A})`; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 60 * prog; k++) { const [x, y] = at(k / 60); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      const N = 34, mine = prog * N;
      for (let k = 0; k < N; k++) {
        const u = (k + 0.5) / N, [x, y] = at(u), [x2, y2] = at(Math.min(1, u + 0.01)), ang = Math.atan2(y2 - y, x2 - x), side = k % 2 ? 1 : -1, sc = 1 - 0.6 * u;
        const ox = Math.cos(ang + Math.PI / 2) * 7 * side * sc, oy = Math.sin(ang + Math.PI / 2) * 7 * side * sc;
        foot(x + ox, y + oy, ang, sc, `rgba(235,240,255,${0.16 * A})`); // 먼저 걸어간 발자국
        const f = clamp(mine - k);
        if (f > 0) { const c = [111, 222, 200]; if (f < 1) { halo(x + ox, y + oy, 26 * sc, c, 0.7 * (1 - f) * A); g.strokeStyle = `rgba(150,240,220,${(1 - f) * 0.6 * A})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + ox, y + oy, 6 + 22 * f * sc, (6 + 22 * f * sc) * 0.45, 0, 0, 6.283); g.stroke(); } foot(x + ox + 2, y + oy - 1, ang, sc, `rgba(${c[0]},${c[1]},${c[2]},${(0.35 + 0.55 * f) * A})`); }
      }
      const dust = ST.road || (ST.road = { d: [] });
      if (playing() && Math.random() < dt * (6 + energy * 18)) { const [x, y] = at(Math.random() * prog); dust.d.push({ x, y, vy: -10 - Math.random() * 20, life: 0, max: 2 + Math.random() * 2 }); }
      dust.d = dust.d.filter(q => (q.life += dt) < q.max);
      for (const q of dust.d) { q.y += q.vy * dt; const a = Math.sin(Math.PI * q.life / q.max) * A; halo(q.x, q.y, 6, [150, 240, 220], 0.5 * a); }
      // 길 끝 지평선의 빛 · 아웃트로에서 차오른다
      const end = at(1), out = sec === '아웃트로' ? clamp((now - firstLine('아웃트로') + 2) / 6) : 0;
      halo(end[0], end[1], 40 + 90 * out + energy * 30, [200, 240, 230], (0.12 + 0.4 * out) * A);
      // 2절 · 바람
      if (sec === '2절' && playing()) {
        g.lineWidth = 1; for (let k = 0; k < 6; k++) { const yy = B.y + B.h * (0.2 + k * 0.12), xx = B.x + ((t * 90 + k * 137) % (B.w + 160)) - 80; g.strokeStyle = `rgba(220,240,255,${0.12 * A})`; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 40, yy - 6, xx + 90, yy); g.stroke(); }
      }
    },
    // 빛을 따라 걷는 길 · 새벽 언덕에 해가 뜨고 안개가 걷히며 창마다 불이 켜진다
    anthem(t, dt) {
      const now = audio.currentTime, sec = section(now), wide = W > 760;
      const base = H - (wide ? 92 : 150), sunX = wide ? W * 0.8 : W * 0.72;
      const rise = ease(clamp((now - 4) / 55)), sunY = lerp(base + 30, base - H * (wide ? 0.42 : 0.07), rise);
      const gold = [255, 205, 130];
      halo(sunX, sunY, H * 0.55, [255, 180, 120], 0.10 + 0.14 * rise);
      // 해 아래로 언덕까지 이어지는 금빛 길 · 후렴이면 더 밝게 반짝인다 (방사형 빛살은 쓰지 않는다)
      { const chorus = /후렴/.test(sec), k0 = clamp(rise * 2), bandW = (wide ? 90 : 60) * (1 + energy * 0.6);
        const gr = g.createLinearGradient(0, sunY, 0, base + 10); gr.addColorStop(0, `rgba(255,214,150,${(chorus ? 0.22 : 0.12) * k0})`); gr.addColorStop(1, `rgba(255,214,150,${(chorus ? 0.08 : 0.03) * k0})`);
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.moveTo(sunX - 10, sunY); g.lineTo(sunX + 10, sunY); g.lineTo(sunX + bandW, base + 10); g.lineTo(sunX - bandW, base + 10); g.closePath(); g.fill();
        for (let k = 0; k < 26; k++) { const f = ((k * 0.137 + t * 0.06) % 1), yy = lerp(sunY + 20, base, f), ww = lerp(8, bandW, f), xx = sunX + Math.sin(k * 12.9 + t * 1.3) * ww * 0.8; const a = (0.25 + 0.5 * Math.abs(Math.sin(t * 3 + k))) * k0 * (chorus ? 1 : 0.5); g.fillStyle = `rgba(255,236,190,${a})`; g.fillRect(xx - 3, yy, 6 + f * 6, 1.4); }
        g.restore();
        const gd = ST.anthemDust || (ST.anthemDust = { d: [] });
        if (chorus && playing() && Math.random() < dt * (10 + energy * 20)) gd.d.push({ x: sunX + (Math.random() - 0.5) * W * 0.5, y: base - Math.random() * H * 0.1, vy: -15 - Math.random() * 25, life: 0, max: 2.5 + Math.random() * 2 });
        gd.d = gd.d.filter(q => (q.life += dt) < q.max);
        for (const q of gd.d) { q.y += q.vy * dt; halo(q.x, q.y, 7, [255, 220, 150], 0.6 * Math.sin(Math.PI * q.life / q.max)); } }
      halo(sunX, sunY, 26 + energy * 18, [255, 236, 200], 0.9 * clamp(rise * 3));
      g.fillStyle = `rgba(255,232,190,${clamp(rise * 3)})`; g.beginPath(); g.arc(sunX, sunY, 18, 0, 6.283); g.fill();
      // 언덕 세 겹
      const hill = (y0, amp, ph, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, y0 - Math.sin(x / W * 3.2 + ph) * amp - Math.sin(x / W * 7.1 + ph * 2) * amp * 0.3); g.lineTo(W, H); g.closePath(); g.fill(); };
      hill(base - H * 0.06, H * 0.04, 1.2, 'rgba(32,40,72,.55)');
      // 캠퍼스 · 가운데 언덕 위의 건물과 창
      const cxB = wide ? W * 0.68 : W * 0.5, cyB = base - H * 0.045, u = Math.min(W, H) / 560;
      const blds = [[-120, 46, 38], [-74, 64, 30], [-36, 104, 70], [42, 74, 34], [84, 52, 46]];
      g.fillStyle = 'rgba(14,18,36,.96)';
      for (const [dx, h, w] of blds) g.fillRect(cxB + dx * u, cyB - h * u, w * u, h * u + 30);
      g.beginPath(); g.moveTo(cxB + 1 * u, cyB - 104 * u); g.lineTo(cxB + 15 * u, cyB - 134 * u); g.lineTo(cxB + 29 * u, cyB - 104 * u); g.fill(); // 시계탑 지붕
      const win = []; for (const [dx, h, w] of blds) for (let r = 10; r < h - 8; r += 13) for (let c = 6; c < w - 6; c += 10) win.push([cxB + (dx + c) * u, cyB - (h - r) * u]);
      const lit = Math.floor(clamp((now - 18) / 150) * win.length);
      for (let k = 0; k < win.length; k++) { const on = ((k * 37) % win.length) < lit; g.fillStyle = on ? `rgba(255,214,140,${0.75 + 0.2 * Math.sin(t * 2 + k)})` : 'rgba(80,90,130,.25)'; g.fillRect(win[k][0], win[k][1], 4 * u, 5 * u); if (on) halo(win[k][0] + 2 * u, win[k][1] + 2 * u, 8 * u, gold, 0.25); }
      hill(base, H * 0.03, 3.7, 'rgba(10,13,28,.92)');
      // 후렴 · 새 떼가 해를 가로질러 난다
      const bd = ST.anthem || (ST.anthem = { b: [], acc: 0 });
      if (/후렴/.test(sec) && playing()) { bd.acc += dt * 0.35; while (bd.acc > 1) { bd.acc--; const y0 = sunY - H * (0.05 + Math.random() * 0.2); for (let k = 0; k < 5; k++) bd.b.push({ x: -40 - k * 26 - Math.random() * 10, y: y0 + Math.abs(k - 2) * 12, v: 90 + Math.random() * 10, ph: Math.random() * 6 }); } }
      bd.b = bd.b.filter(q => (q.x += q.v * dt) < W + 60);
      g.strokeStyle = 'rgba(20,22,40,.85)'; g.lineWidth = 1.6;
      for (const q of bd.b) { const w = Math.sin(t * 9 + q.ph) * 4; g.beginPath(); g.moveTo(q.x - 7, q.y - w); g.quadraticCurveTo(q.x - 3, q.y - 3, q.x, q.y); g.quadraticCurveTo(q.x + 3, q.y - 3, q.x + 7, q.y - w); g.stroke(); }
      // 새벽 안개 · 첫 절 동안 걷힌다
      const mist = clamp(1 - now / 40) * 0.5;
      if (mist > 0.01) for (let k = 0; k < 3; k++) { const y = base - H * (0.05 + k * 0.05), x = ((t * (12 + k * 6)) % W); const gr = g.createLinearGradient(0, y - 30, 0, y + 30); gr.addColorStop(0, 'rgba(200,210,235,0)'); gr.addColorStop(0.5, `rgba(200,210,235,${mist * 0.35})`); gr.addColorStop(1, 'rgba(200,210,235,0)'); g.fillStyle = gr; g.fillRect(x - W, y - 30, W * 2, 60); }
    }
  };
  function lantern(x, y, s, a) {
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
    g.strokeStyle = 'rgba(70,52,30,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -20); g.stroke();
    g.fillStyle = '#4a3820'; g.beginPath(); g.moveTo(-12, -20); g.lineTo(12, -20); g.lineTo(9, -15); g.lineTo(-9, -15); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -15, 0, 16); gr.addColorStop(0, '#fff2cf'); gr.addColorStop(1, '#ffb75a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-10, -15); g.lineTo(10, -15); g.lineTo(8, 14); g.lineTo(-8, 14); g.closePath(); g.fill();
    g.fillStyle = '#4a3820'; g.fillRect(-11, 14, 22, 4);
    g.restore();
  }
  function foot(x, y, ang, s, col) {
    g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2); g.scale(s, s); g.fillStyle = col;
    g.beginPath(); g.ellipse(0, 0, 3.4, 5.6, 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(0, -8.6, 2.6, 2.4, 0, 0, 6.283); g.fill();
    g.restore();
  }

  // ── 가사 따라가기 · 화면 갱신마다
  function loop() { if (!dragging) paintLyrics(audio.currentTime); requestAnimationFrame(loop); }

  addEventListener('resize', () => { nowIdx = -2; });
  if (document.fonts) document.fonts.ready.then(() => { nowIdx = -2; });
  const want = SONGS.findIndex(s => '#' + s.id === location.hash);
  load(want >= 0 ? want : 0, false); paintPlay();

  // 입장권 찢기 · 절취선을 따라 양쪽 가장자리를 같은 톱니 모양으로 자른 뒤, 떼어 낸 쪽이 당겨졌다가 떨어진다
  function tearTicket() {
    const main = $('.ls-ticket-main'), stub = $('#ls-stub'); if (!main || !stub) return;
    const side = getComputedStyle($('.ls-ticket')).gridTemplateColumns.split(' ').length > 1; // 넓은 화면은 좌우, 휴대폰은 위아래
    const L = side ? stub.offsetHeight : stub.offsetWidth, n = Math.max(10, Math.round(L / 7)), pts = [];
    for (let k = 0; k <= n; k++) pts.push([k / n * 100, 1 + Math.random() * 7]);
    if (side) {
      stub.style.clipPath = 'polygon(' + pts.map(([p, d]) => `${d}px ${p}%`).join(',') + ',100% 100%,100% 0)';
      main.style.clipPath = 'polygon(0 0,' + pts.map(([p, d]) => `calc(100% - ${8 - d}px) ${p}%`).join(',') + ',0 100%)';
      main.style.marginRight = '-8px'; main.style.position = 'relative'; main.style.zIndex = 1;
    } else {
      stub.style.clipPath = 'polygon(' + pts.map(([p, d]) => `${p}% ${d}px`).join(',') + ',100% 100%,0 100%)';
      main.style.clipPath = 'polygon(0 0,100% 0,' + pts.slice().reverse().map(([p, d]) => `${p}% calc(100% - ${8 - d}px)`).join(',') + ')';
      main.style.marginBottom = '-8px'; main.style.position = 'relative'; main.style.zIndex = 1;
    }
    stub.style.borderLeftStyle = stub.style.borderTopStyle = 'none';
    const r = stub.getBoundingClientRect(), box = document.createElement('div'); box.className = 'ls-bits'; gate.append(box);
    for (let k = 0; k < 16; k++) {
      const b = document.createElement('i'), y = Math.random();
      b.style.left = (side ? r.left : r.left + y * r.width) + 'px'; b.style.top = (side ? r.top + y * r.height : r.top) + 'px';
      b.style.setProperty('--dx', ((side ? 20 + Math.random() * 90 : (Math.random() - 0.5) * 160)) + 'px');
      b.style.setProperty('--dy', (70 + Math.random() * 160) + 'px'); b.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      b.style.animationDelay = (0.18 + Math.random() * 0.15) + 's';
      box.append(b);
    }
    gate.classList.add(side ? 'tear-h' : 'tear-v');
  }
  // 종이 찢는 소리 · 잡음을 잘게 끊어 대역을 훑는다
  function ripSound() {
    if (!ctx) return;
    const t = ctx.currentTime + 0.12, dur = 0.42, len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) { const crackle = Math.random() < 0.08 ? 1 : 0.25; d[i] = (Math.random() * 2 - 1) * crackle * (1 - i / len); }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(4200, t + dur);
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.5, t + 0.03); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g2); g2.connect(ctx.destination); src.start(t);
  }

  // ── 입구 · 커튼이 닫힌 공연장 · 입장하면 입장권이 찢기고 커튼이 열리며 첫 곡이 시작된다
  // 같은 창에서 다시 들어오면 건너뛴다 (sessionStorage)
  const gate = $('#ls-gate');
  if (gate) {
    let seen = false; try { seen = sessionStorage.getItem('mathesis-listen-gate') === '1'; } catch (e) { /* 무시 */ }
    if (!seen) {
      const d = new Date(), no = $('#ls-ticket-no');
      if (no) no.innerHTML = `${d.getFullYear()}·${String(d.getMonth() + 1).padStart(2, '0')}·${String(d.getDate()).padStart(2, '0')}<br>No. ${String(1 + Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
      gate.hidden = false; document.documentElement.classList.add('ls-gate-on');
      setTimeout(() => { try { $('#ls-enter').focus({ preventScroll: true }); } catch (e) { /* 무시 */ } }, 60);
      const enter = play => {
        if (gate.classList.contains('open')) return;
        try { sessionStorage.setItem('mathesis-listen-gate', '1'); } catch (e) { /* 무시 */ }
        // 누른 바로 그 순간에 소리를 켜야 브라우저가 허락한다 · 노래는 고를 때 시작하고, 입장하면 로비 음악이 흐른다
        if (play) { quietSite(); wire(); if (ctx && ctx.state === 'suspended') ctx.resume(); ripSound(); Lobby.start(); }
        tearTicket();
        setTimeout(() => gate.classList.add('open'), reduce ? 0 : 1050);
        setTimeout(() => { gate.hidden = true; document.documentElement.classList.remove('ls-gate-on'); size(); }, reduce ? 300 : 3200);
      };
      $('#ls-enter').addEventListener('click', () => enter(true));
      $('#ls-quiet').addEventListener('click', () => enter(false));
      gate.addEventListener('keydown', e => { if (e.key === 'Escape') enter(false); else if (e.key === 'Tab') { const f = [$('#ls-enter'), $('#ls-quiet')]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } });
    }
  }
  requestAnimationFrame(loop); requestAnimationFrame(draw);
})();
