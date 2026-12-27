// 중앙홀 · WebGL 입체 홀 (three.js)
// 대리석 바닥의 반사, 돌기둥이 늘어선 벽, 강철 격자의 유리 지붕, 빛줄기와 먼지, 다섯 개의 문과 두 판테온, 열 층 석탑
// 마우스로 둘러보기 · 휠·화살표·끌기로 걷기 · 문을 누르면 그 앞까지 걸어가 들어간다
// WebGL 을 쓸 수 없으면 아무것도 하지 않고, 기존 CSS 입체 홀(plaza.js)이 그대로 보인다
import * as THREE from '../vendor/three/three.module.min.js';
import { EffectComposer } from '../vendor/three/EffectComposer.js';
import { RenderPass } from '../vendor/three/RenderPass.js';
import { UnrealBloomPass } from '../vendor/three/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three/OutputPass.js';
import { Reflector } from '../vendor/three/Reflector.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const pz = document.getElementById('pz');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (pz) start().catch(err => { console.warn('[plaza3d]', err); pz.classList.remove('gl'); });

async function start() {
  const canvas = document.createElement('canvas'); canvas.className = 'pz-gl'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }
  if (!renderer.getContext()) return;
  try { await document.fonts.ready; } catch (e) { /* 글꼴 없이 */ }
  const MOBILE = innerWidth < 760 || matchMedia('(pointer: coarse)').matches;
  pz.prepend(canvas); pz.classList.add('gl', 'moved'); // 제목판은 처음부터 작게 (테오와 대문이 잘 보이게)
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOBILE ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
  if (!MOBILE) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ── 크기 (미터)
  const W = 26, H = 18, Z0 = 8, ZE = -50, L = Z0 - ZE, ZC = (Z0 + ZE) / 2, EYE = 1.75;
  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0xb9ab92);
  scene.background = FOG; scene.fog = new THREE.Fog(FOG, 34, 110);
  const camera = new THREE.PerspectiveCamera(MOBILE ? 72 : 58, 1, 0.1, 220);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;

  // ── 그림판(canvas) 으로 만드는 무늬
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 대리석 · 엷은 결과 이음줄
  const marble = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${150 + rnd(0, 60) | 0},${140 + rnd(0, 50) | 0},${120 + rnd(0, 40) | 0},${rnd(0.02, 0.06)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 30), rnd(2, 30)); }
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,110,95,${rnd(0.05, 0.16)})`; g.lineWidth = rnd(0.6, 2.2); g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd(-140, 140); y += rnd(-60, 160); g.quadraticCurveTo(x + rnd(-80, 80), y + rnd(-80, 80), x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(90,80,60,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, [W / 4, L / 4]);
  // 돌벽 · 켜마다 엇갈린 돌
  // 석벽 · 큰 석판을 반듯하게 쌓고(켜마다 반 장씩 엇갈림), 결은 아주 옅게 · 이음줄은 가늘고 밝게
  const stone = (rx, ry) => tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#d8ccb2'; g.fillRect(0, 0, w, h);
    const rowH = 256, colW = 512;
    for (let r = 0; r < h / rowH; r++) { const off = r % 2 ? colW / 2 : 0; for (let x = -off; x < w; x += colW) {
      const v = rnd(-7, 6), gr = g.createLinearGradient(0, r * rowH, 0, (r + 1) * rowH); gr.addColorStop(0, `rgb(${222 + v},${211 + v},${188 + v})`); gr.addColorStop(1, `rgb(${212 + v},${200 + v},${176 + v})`);
      g.fillStyle = gr; g.fillRect(x + 2, r * rowH + 2, colW - 4, rowH - 4); } }
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(150,135,110,${rnd(0.04, 0.09)})`; g.lineWidth = rnd(0.6, 1.4); g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd(-120, 120); y += rnd(-40, 90); g.quadraticCurveTo(x + rnd(-60, 60), y + rnd(-60, 60), x, y); } g.stroke(); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(110,95,70,${rnd(0.015, 0.04)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
    g.strokeStyle = 'rgba(245,238,222,.55)'; g.lineWidth = 2; for (let r = 0; r <= h / rowH; r++) { g.beginPath(); g.moveTo(0, r * rowH + 1); g.lineTo(w, r * rowH + 1); g.stroke(); }
  }, [rx, ry]);
  const softDot = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const SERIF = '"Noto Serif KR", "Nanum Myeongjo", "Batang", serif', SANS = '"Noto Sans KR", "Malgun Gothic", sans-serif', MONO = '"IBM Plex Mono", monospace';

  // ── 재질
  const M = {
    stone: new THREE.MeshStandardMaterial({ map: stone(L / 8, H / 8), roughness: 0.88, metalness: 0 }),
    stoneEnd: new THREE.MeshStandardMaterial({ map: stone(W / 8, H / 8), roughness: 0.88 }),
    pilaster: new THREE.MeshStandardMaterial({ color: 0xe2d8c3, roughness: 0.55 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xcfc1a4, roughness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x6f6452, roughness: 0.7 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x4d473d, roughness: 0.42, metalness: 0.7 }),
    marbleCol: new THREE.MeshStandardMaterial({ map: marble, roughness: 0.32 }),
    pagoda: new THREE.MeshStandardMaterial({ color: 0xd8d0bf, roughness: 0.78 }),
  };
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m); return m; };

  // ── 바닥 · 거울 같은 반사 위에 윤나는 대리석을 반쯤 비치게 겹친다
  if (!MOBILE) {
    const mirror = new Reflector(new THREE.PlaneGeometry(W, L), { textureWidth: 1024, textureHeight: 1024, color: 0x6a645a, clipBias: 0.003 });
    mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, ZC); scene.add(mirror);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshStandardMaterial({ map: marble, roughness: 0.3, metalness: 0, transparent: !MOBILE, opacity: MOBILE ? 1 : 0.86 }));
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.004, ZC); scene.add(floor);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(4.6, L), new THREE.MeshStandardMaterial({ color: 0x3e3429, roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false }));
  floor.renderOrder = 1; runner.renderOrder = 2; runner.receiveShadow = true;
  runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.008, ZC); scene.add(runner);

  // ── 벽 · 기둥 · 처마돌 · 걸레받이
  add(new THREE.PlaneGeometry(L, H), M.stone, -W / 2, H / 2, ZC, Math.PI / 2);
  add(new THREE.PlaneGeometry(L, H), M.stone, W / 2, H / 2, ZC, -Math.PI / 2);
  add(new THREE.PlaneGeometry(W, H), M.stoneEnd, 0, H / 2, ZE);
  add(new THREE.PlaneGeometry(W, H), M.stoneEnd, 0, H / 2, Z0, Math.PI);
  const DOORS = [
    { k: 'stories', side: -1, z: -6, ko: '수학사 극장', la: 'THEATRUM HISTORIAE', cap: '30편의 이야기와 내레이션', c1: '#7a1426', c2: '#f2c97d', ic: 'play' },
    { k: 'handson', side: -1, z: -19, ko: '체험관', la: 'OFFICINA MATHEMATICA', cap: '손으로 해 보는 수학', c1: '#2c4a2a', c2: '#e7c879', ic: 'rods' },
    { k: 'listen', side: -1, z: -32, ko: '감상실', la: 'AUDITORIUM', cap: 'MATHESIS의 노래', c1: '#2b1d55', c2: '#e9c46a', ic: 'note' },
    { k: 'paradox', side: 1, z: -11, ko: 'Paradox Lab', la: 'LABORATORIUM PARADOXORUM', cap: '30가지 역설과 퍼즐', c1: '#123d4a', c2: '#7fe3d6', ic: 'penrose' },
    { k: 'special', side: 1, z: -38, ko: '특별전시관', la: 'EXPOSITIO MENSIS', cap: '매달 바뀌는 기획전', c1: '#5a1f3a', c2: '#f0c27a', ic: 'zero' },
    { k: 'halls', side: 1, z: -25, ko: '세계 수학관', la: 'ATRIA MUNDI', cap: '여덟 관 · 한국관부터', c1: '#1d3f63', c2: '#e4c58a', ic: 'globe' },
  ];
  const HREF = Object.fromEntries([...pz.querySelectorAll('.pz-door, .pz-pan')].map(a => [a.dataset.k || (a.classList.contains('edu') ? 'edu' : 'pantheon'), a.href]));
  const busyZ = z => DOORS.some(d => Math.abs(d.z - z) < 3.4);
  for (const s of [-1, 1]) {
    for (let z = Z0 - 3; z > ZE + 2; z -= 6) {
      if (busyZ(z)) continue;
      add(new THREE.BoxGeometry(0.9, H - 1.6, 0.8), M.pilaster, s * (W / 2 - 0.4), (H - 1.6) / 2 + 0.4, z);
      add(new THREE.BoxGeometry(1.2, 0.5, 1.1), M.trim, s * (W / 2 - 0.5), H - 1.0, z);
      add(new THREE.BoxGeometry(1.2, 0.4, 1.1), M.trim, s * (W / 2 - 0.5), 0.2, z);
    }
    add(new THREE.BoxGeometry(0.7, 0.6, L), M.trim, s * (W / 2 - 0.35), H - 0.3, ZC);
    add(new THREE.BoxGeometry(0.25, 0.45, L), M.dark, s * (W / 2 - 0.12), 0.22, ZC);
  }

  // ── 유리 지붕 · 밝은 하늘빛 판 위에 강철 격자
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 1.08, 1.12), toneMapped: false, fog: false }));
  glass.rotation.x = Math.PI / 2; glass.position.set(0, H, ZC); scene.add(glass);
  for (let z = Z0; z >= ZE; z -= 3) add(new THREE.BoxGeometry(W, 0.28, 0.22), M.steel, 0, H - 0.15, z);
  for (const x of [-W / 2 + 0.2, -6.5, 0, 6.5, W / 2 - 0.2]) add(new THREE.BoxGeometry(0.22, 0.4, L), M.steel, x, H - 0.2, ZC);

  // ── 빛 · 하늘빛 반구광, 지붕에서 비스듬히 드는 햇빛, 문마다 색 빛
  scene.add(new THREE.HemisphereLight(0xfff2dc, 0x5a4c38, 0.55));
  // 햇빛 · 유리 지붕 사이로 비스듬히 들어와 기둥 그림자를 바닥에 드리운다
  const sunL = new THREE.DirectionalLight(0xffe2b0, 2.6); sunL.position.set(9, 26, 2); sunL.target.position.set(-3, 0, -16); scene.add(sunL, sunL.target);
  if (!MOBILE) { sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); const sc = sunL.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 80; sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.04; }

  // 빛줄기 · 위는 밝고 아래로 스러지는 엇갈린 두 장의 판
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float t; varying vec2 vUv; void main(){ float e=smoothstep(0.0,0.35,vUv.x)*smoothstep(1.0,0.65,vUv.x); float v=pow(vUv.y,1.4); float f=0.75+0.25*sin(t*0.4+vUv.x*3.0); gl_FragColor=vec4(vec3(1.0,0.9,0.7)*e*v*0.11*f,1.0); }'
  });
  for (const [x, z] of [[-5, -4], [5.5, -15], [-4, -27], [4.5, -38]]) {
    for (const r of [0, Math.PI / 2]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, H + 2), shaftMat); sh.position.set(x, H / 2, z); sh.rotation.set(0, r + 0.3, 0.22); scene.add(sh); }
  }

  // ── 글씨 그림
  const label = (w, h, draw) => tex(w, h, draw);
  function sign(d) {
    return label(1024, 300, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2f1f'); gr.addColorStop(1, '#1e170e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#b8954f'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 2; g.strokeRect(30, 30, w - 60, h - 60);
      g.textAlign = 'center'; g.fillStyle = '#f1d9a0'; g.font = `700 ${d.ko.length > 7 ? 104 : 120}px ${SERIF}`; g.fillText(d.ko, w / 2, 170);
      g.fillStyle = '#cbb27a'; g.font = `600 34px ${MONO}`; g.fillText(d.la.split('').join(String.fromCharCode(8202)), w / 2, 238);
    });
  }
  function banner(d) {
    return label(256, 1024, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, d.c1); gr.addColorStop(1, '#0c0a08'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h - 70); g.lineTo(0, h); g.closePath(); g.fill();
      g.fillStyle = '#6d5b3a'; g.fillRect(0, 0, w, 26);
      g.fillStyle = d.c2; g.textAlign = 'center'; g.font = `700 92px ${SERIF}`;
      const chars = d.ko.replace(/\s/g, '').split(''); const step = Math.min(118, 640 / chars.length);
      chars.forEach((ch, i) => g.fillText(ch, w / 2, 150 + i * step));
      g.save(); g.translate(w / 2 + 8, 150 + chars.length * step + 30); g.rotate(Math.PI / 2); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `600 26px ${MONO}`; g.textAlign = 'left';
      g.fillText(d.la.length > 18 ? d.la.split(' ')[0] : d.la, 0, 0); g.restore();
    });
  }
  function caption(text, c2) {
    return label(1024, 140, (g, w, h) => {
      g.fillStyle = 'rgba(10,8,6,.62)'; const r = 70; g.beginPath(); g.roundRect ? g.roundRect(10, 10, w - 20, h - 20, r) : g.rect(10, 10, w - 20, h - 20); g.fill();
      g.strokeStyle = c2; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `600 54px ${SANS}`; g.fillText(text + '  ·  들어가기 →', w / 2, 92);
    });
  }
  function emblem(kind, c2) {
    return label(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = c2; g.fillStyle = c2; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = c2; g.shadowBlur = 30;
      const c = w / 2;
      if (kind === 'play') { g.beginPath(); g.arc(c, c, 170, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(c - 50, c - 90); g.lineTo(c + 100, c); g.lineTo(c - 50, c + 90); g.closePath(); g.fill(); }
      if (kind === 'note') { g.beginPath(); g.arc(c - 60, c + 90, 50, 0, 6.283); g.fill(); g.beginPath(); g.arc(c + 90, c + 60, 50, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(c - 15, c + 90); g.lineTo(c - 15, c - 150); g.lineTo(c + 135, c - 180); g.lineTo(c + 135, c + 60); g.stroke(); }
      if (kind === 'penrose') { const P = (a, r) => [c + r * Math.cos(a), c + r * Math.sin(a)]; for (const r of [190, 110]) { g.beginPath(); [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6].forEach((a, i) => { const [x, y] = P(a, r); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke(); } }
      if (kind === 'zero') { g.lineWidth = 26; g.beginPath(); g.ellipse(c, c, 110, 160, 0, 0, 6.283); g.stroke(); }
      if (kind === 'globe') { g.beginPath(); g.arc(c, c, 180, 0, 6.283); g.stroke(); g.beginPath(); g.ellipse(c, c, 70, 180, 0, 0, 6.283); g.stroke(); g.lineWidth = 10; for (const y of [-90, 0, 90]) { const hw = Math.sqrt(180 * 180 - y * y); g.beginPath(); g.moveTo(c - hw, c + y); g.lineTo(c + hw, c + y); g.stroke(); } }
      if (kind === 'rods') { g.lineWidth = 26; for (const x of [-120, -60, 0]) { g.beginPath(); g.moveTo(c + x, c - 140); g.lineTo(c + x, c + 140); g.stroke(); } for (const y of [-80, 0, 80]) { g.beginPath(); g.moveTo(c + 60, c + y); g.lineTo(c + 170, c + y); g.stroke(); } }
    });
  }

  // ── 문 안쪽 · 문 색으로 일렁이는 안개 (빛살 없이)
  const portalMat = (c1, c2) => new THREE.ShaderMaterial({
    uniforms: { c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) }, t: { value: 0 }, hov: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 c1; uniform vec3 c2; uniform float t; uniform float hov; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
      void main(){
        vec2 uv=vUv; float q=fbm(vec2(uv.x*3.0, uv.y*2.2 - t*0.12) + fbm(uv*3.5 + vec2(0.0, -t*0.05)));
        vec3 col=mix(c1*0.25, c1*1.1, q);
        float glow=1.0 - smoothstep(0.0, 0.75, length((uv - vec2(0.5, 0.2)) * vec2(1.3, 1.0)));
        col += c2 * glow * (0.45 + 0.55 * hov);
        col += c2 * pow(q, 4.0) * 0.9;
        col += c2 * (1.0 - smoothstep(0.0, 0.05, uv.y)) * 1.4;
        col *= 0.6 + 0.4 * smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
        gl_FragColor = vec4(col * (1.0 + hov * 0.5), 1.0);
        #include <colorspace_fragment>
      }`
  });
  function archShape(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - r); s.absarc(0, h - r, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; }
  function normUV(geo) { geo.computeBoundingBox(); const b = geo.boundingBox, u = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); u.needsUpdate = true; return geo; }

  const PICK = [], PORTALS = {}, SWAY = [], SPOT = {}, DOORLEAF = {};
  for (const d of DOORS) {
    const g = new THREE.Group(); g.position.set(d.side * (W / 2 - 0.02), 0, d.z); g.rotation.y = -d.side * Math.PI / 2; g.scale.setScalar(1.2); scene.add(g);
    // 돌테 · 바깥 아치에서 안쪽 아치를 파낸 두께 있는 테
    const outer = archShape(4.4, 6.6, 2.2), hole = archShape(3.2, 5.8, 1.6); outer.holes.push(hole);
    const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 32 }), M.trim);
    frame.position.z = 0.02; g.add(frame);
    const pm = portalMat(d.c1, d.c2), portal = new THREE.Mesh(normUV(new THREE.ShapeGeometry(archShape(3.2, 5.8, 1.6), 32)), pm);
    portal.position.z = 0.1; portal.userData.k = d.k; g.add(portal); PICK.push(portal); PORTALS[d.k] = pm;
    // 문짝 두 짝 · 문 색이 스민 짙은 나무에 금테, 가운데에 그 관의 문장
    const leafM = new THREE.MeshStandardMaterial({ color: new THREE.Color(d.c1).lerp(new THREE.Color(0x2a1a0e), 0.55), roughness: 0.5, metalness: 0.35 });
    const trimM = new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.3, metalness: 0.9 });
    const leaves = [-1, 1].map(sd => {
      const hinge = new THREE.Group(); hinge.position.set(sd * 1.6, 0, 0.13); g.add(hinge);
      const sh = new THREE.Shape(), hw = 1.6, r = 1.6, yc = 5.8 - r;
      sh.moveTo(0, 0); sh.lineTo(-sd * hw, 0); sh.lineTo(-sd * hw, 5.8);
      for (let i = 1; i <= 20; i++) { const a = Math.PI / 2 * i / 20; sh.lineTo(-sd * hw + sd * Math.sin(a) * r, yc + Math.cos(a) * r); }
      sh.lineTo(0, 0);
      const lf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), leafM); lf.position.z = -0.05; lf.castShadow = true; lf.userData.k = d.k; hinge.add(lf); PICK.push(lf);
      for (const [y, h] of [[0.5, 1.8], [2.7, 1.7]]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 0.05), trimM); fr.position.set(-sd * 0.8, y + h / 2, 0.08); hinge.add(fr); const pn = new THREE.Mesh(new THREE.BoxGeometry(0.98, h - 0.12, 0.07), leafM); pn.position.set(-sd * 0.8, y + h / 2, 0.09); hinge.add(pn); }
      const knob = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20), trimM); knob.position.set(-sd * 1.38, 2.55, 0.15); hinge.add(knob);
      return { hinge, sd };
    });
    DOORLEAF[d.k] = { leaves, open: 0, want: 0, x: d.side * (W / 2 - 0.02), z: d.z, sounded: false };
    const em = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: emblem(d.ic, d.c2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    em.position.set(0, 3.0, 0.42); g.add(em); em.userData.k = d.k; PICK.push(em); SWAY.push({ m: em, kind: 'float', ph: Math.random() * 6 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.05), new THREE.MeshStandardMaterial({ map: sign(d), roughness: 0.5, metalness: 0.2 }));
    sg.position.set(0, 7.35, 0.3); g.add(sg); sg.userData.k = d.k; PICK.push(sg);
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.41), new THREE.MeshBasicMaterial({ map: caption(d.cap, d.c2), transparent: true, toneMapped: false }));
    cp.position.set(0, 0.62, 0.4); g.add(cp); cp.userData.k = d.k; PICK.push(cp);
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6), new THREE.MeshStandardMaterial({ map: banner(d), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }));
    bn.geometry.translate(0, -3, 0); bn.position.set(3.6, (H - 2.6) / 1.2, 0.9); g.add(bn); SWAY.push({ m: bn, kind: 'sway', ph: Math.random() * 6 });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.MeshBasicMaterial({ map: softDot, color: new THREE.Color(d.c2), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(d.side * (W / 2 - 1.8), 0.02, d.z); scene.add(glow);
    const pl = new THREE.PointLight(new THREE.Color(d.c2), 14, 12, 2); pl.position.set(d.side * (W / 2 - 1.6), 3, d.z); scene.add(pl);
    const n = new THREE.Vector3(-d.side, 0, 0);
    SPOT[d.k] = { x: d.side * (W / 2 - 5.4), z: d.z, yaw: Math.atan2(n.x, n.z), into: { x: d.side * (W / 2 + 1.5), z: d.z } };
  }

  // ── 판테온 정면 · 계단, 여섯 기둥, 새긴 이름, 박공, 열린 문의 금빛
  function frieze(text, w) {
    return label(2048, 200, (g, cw, ch) => {
      g.fillStyle = '#ebe4d5'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#8a6a2e'; g.textAlign = 'center';
      const sp = text.split('').join(String.fromCharCode(8202)); let fs = 120;
      do { g.font = `700 ${fs}px "Times New Roman", ${SERIF}`; fs -= 4; } while (g.measureText(sp).width > cw * 0.9 && fs > 40);
      g.fillText(sp, cw / 2, 138);
    });
  }
  function pantheon(key, cx, z, s, text, ko, sub) {
    const g = new THREE.Group(); g.position.set(cx, 0, z); g.scale.setScalar(s); scene.add(g);
    const marbleM = M.marbleCol;
    [[10.6, 0.25, 2.4], [10.1, 0.25, 2.0], [9.6, 0.25, 1.6]].forEach(([w, h, dz], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dz), marbleM); b.position.set(0, h / 2 + i * h, dz / 2 - 0.4); g.add(b); });
    const base = 0.75;
    for (let i = 0; i < 6; i++) {
      const x = -3.9 + i * 1.56;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 6, 28), M.pilaster); col.position.set(x, base + 3, 0.6); g.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 1.0), M.trim); cap.position.set(x, base + 6.15, 0.6); g.add(cap);
      const bs = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 0.95), M.trim); bs.position.set(x, base + 0.12, 0.6); g.add(bs);
    }
    const ent = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.1, 1.6), M.pilaster); ent.position.set(0, base + 6.85, 0.5); g.add(ent);
    const fz = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 0.9), new THREE.MeshStandardMaterial({ map: frieze(text, 9), roughness: 0.6 })); fz.position.set(0, base + 6.85, 1.31); g.add(fz);
    const tri = new THREE.Shape(); tri.moveTo(-5.1, 0); tri.lineTo(0, 1.9); tri.lineTo(5.1, 0); tri.lineTo(-5.1, 0);
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.5, bevelEnabled: false }), M.pilaster); ped.position.set(0, base + 7.4, -0.25); g.add(ped);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 6.2, 0.3), M.trim); wall.position.set(0, base + 3.1, -0.55); g.add(wall);
    const pm = portalMat('#8a5a1c', '#ffe1a0'); const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), pm); door.position.set(0, base + 2.3, -0.38); door.userData.k = key; g.add(door); PICK.push(door); PORTALS[key] = pm;
    const pl = new THREE.PointLight(0xffd690, 18 * s, 14, 2); pl.position.set(cx, 2.5, z + 3); scene.add(pl);
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: label(1024, 220, (g2, w, h) => { g2.fillStyle = 'rgba(40,30,15,.88)'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#b8954f'; g2.lineWidth = 6; g2.strokeRect(8, 8, w - 16, h - 16); g2.textAlign = 'center'; g2.fillStyle = '#f3dca3'; g2.font = `700 84px ${SERIF}`; g2.fillText(ko, w / 2, 110); g2.fillStyle = '#d9c79a'; g2.font = `500 40px ${SANS}`; g2.fillText(sub, w / 2, 178); }), toneMapped: false }));
    plq.position.set(0, base + 0.75, 1.45); plq.userData.k = key; g.add(plq); PICK.push(plq);
    SPOT[key] = { x: cx, z: z + 4.4 * s + 2.2, yaw: 0, into: { x: cx, z: z } };
  }
  pantheon('pantheon', 0, ZE + 1.4, 1.25, 'PANTHEON MATHEMATICORUM', '수학자 명예의 전당', '위대한 수학자들이 잠든 곳');
  pantheon('edu', 9.0, ZE + 1.0, 0.52, 'PANTHEON MAGISTRORUM', '수학교육 명예의 전당', '수학을 가르친 스승들');
  // 홀 끝 벽 위의 이름
  const title = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.15), new THREE.MeshBasicMaterial({ map: label(2048, 180, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#7a6740'; g.textAlign = 'center'; g.font = `600 96px ${SERIF}`; g.fillText('MATHESIS  ·  ATRIUM  MAGNUM', w / 2, 120); }), transparent: true }));
  title.position.set(0, 15.2, ZE + 0.05); scene.add(title);

  // ── 혼천의 · 세종 때 하늘을 재던 고리 기구를 크게 본뜬 조형물 (지평·자오·적도·황도 고리, 가운데 지구)
  const ARMIL = [];
  (() => {
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.25, metalness: 0.92 });
    const bronze = new THREE.MeshStandardMaterial({ color: 0x6d5534, roughness: 0.4, metalness: 0.7 });
    const g = new THREE.Group(); g.position.set(-8.6, 0, ZE + 10); scene.add(g); setTimeout(() => g.traverse(o => { o.userData.k = 'ex:혼천의'; if (o.isMesh) PICK.push(o); }), 0);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.5, 48), M.pilaster); base.position.y = 0.25; base.castShadow = base.receiveShadow = true; g.add(base);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 2.2, 24), bronze); ped.position.y = 1.6; ped.castShadow = true; g.add(ped);
    for (let i = 0; i < 4; i++) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.6), bronze); leg.position.set(0, 0.62, 0); leg.rotation.y = i * Math.PI / 2; leg.position.x = Math.sin(i * Math.PI / 2) * 0.7; leg.position.z = Math.cos(i * Math.PI / 2) * 0.7; leg.castShadow = true; g.add(leg); }
    const sph = new THREE.Group(); sph.position.y = 4.9; g.add(sph);
    const ring = (r, tube, rx, rz, m = gold) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 120), m); o.rotation.set(rx, 0, rz); o.castShadow = true; return o; };
    sph.add(ring(2.3, 0.07, Math.PI / 2, 0));           // 지평 고리
    sph.add(ring(2.3, 0.07, 0, 0));                     // 자오 고리
    const tilt = new THREE.Group(); tilt.rotation.z = (90 - 37.57) * Math.PI / 180; sph.add(tilt); // 한양의 위도만큼 기운 하늘
    const inner = new THREE.Group(); tilt.add(inner); ARMIL.push(inner);
    inner.add(ring(2.0, 0.055, Math.PI / 2, 0));        // 적도 고리
    inner.add(ring(2.0, 0.05, Math.PI / 2 + 23.44 * Math.PI / 180, 0)); // 황도 고리
    inner.add(ring(2.0, 0.045, 0, 0)); inner.add(ring(2.0, 0.045, 0, Math.PI / 2));
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.8, 8), gold); tilt.add(axis);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshStandardMaterial({ color: 0x2f6d8f, roughness: 0.5, metalness: 0.1, emissive: 0x0d2a3a })); tilt.add(earth); ARMIL.push(earth);
    const sunB = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.9), toneMapped: false })); sunB.position.set(2.0, 0, 0); inner.children[1].add(sunB);
    const spot = new THREE.SpotLight(0xfff0d6, 70, 22, 0.5, 0.6, 1.5); spot.position.set(-4, 13, ZE + 15); spot.target = g; scene.add(spot);
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62), new THREE.MeshBasicMaterial({ map: label(1024, 240, (c, w, h) => { c.fillStyle = '#2a2014'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8954f'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.textAlign = 'center'; c.fillStyle = '#f1d9a0'; c.font = `700 92px ${SERIF}`; c.fillText('혼천의', w / 2, 110); c.fillStyle = '#cbb27a'; c.font = `500 40px ${MONO}`; c.fillText('ARMILLARY SPHERE · 1433', w / 2, 180); }), toneMapped: false }));
    plq.position.set(-8.6 + 1.9, 0.6, ZE + 10 + 0.4); plq.rotation.y = 0.6; scene.add(plq);
  })();

  // ── 마감 · 벽의 금빛 띠, 벽등, 천장에 매단 등
  (() => {
    const goldM = new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.3, metalness: 0.85 });
    const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.55, 0.95), toneMapped: false });
    for (const sx of [-1, 1]) {
      add(new THREE.BoxGeometry(0.08, 0.16, L), goldM, sx * (W / 2 - 0.05), 10.2, ZC);
      add(new THREE.BoxGeometry(0.06, 0.06, L), goldM, sx * (W / 2 - 0.05), 1.15, ZC);
      for (let z = Z0 - 6; z > ZE + 3; z -= 6) {
        if (DOORS.some(d => Math.abs(d.z - z) < 3.6)) continue;
        const b = add(new THREE.BoxGeometry(0.3, 0.9, 0.5), goldM, sx * (W / 2 - 0.2), 6.2, z); b.castShadow = false;
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 16), glowM); lamp.position.set(sx * (W / 2 - 0.5), 6.75, z); scene.add(lamp);
      }
    }
    // 천장 등 · 두 줄로 매단 원통 등 (빛은 은은히 번진다)
    for (const x of [-6.5, 6.5]) for (let z = Z0 - 8; z > ZE + 8; z -= 12) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.2, 6), M.steel); rod.position.set(x, H - 2.1, z); scene.add(rod);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.5, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide })); shade.position.set(x, H - 4.3, z); scene.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), glowM); bulb.position.set(x, H - 4.55, z); scene.add(bulb);
    }
    const warm = new THREE.PointLight(0xffd9a0, 60, 26, 2); warm.position.set(0, H - 5, -15.5); scene.add(warm);
  })();

  // ── 먼지 · 빛 속에 떠도는 알갱이
  const NDUST = MOBILE ? 500 : 1100, dpos = new Float32Array(NDUST * 3), dsp = new Float32Array(NDUST);
  for (let i = 0; i < NDUST; i++) { dpos[i * 3] = rnd(-W / 2, W / 2); dpos[i * 3 + 1] = rnd(0.2, H - 1); dpos[i * 3 + 2] = rnd(ZE, Z0); dsp[i] = rnd(0.2, 1); }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.06, map: softDot, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xfff4dc }));
  scene.add(dust);

  // ── 홀 한가운데 · 바닥의 둥근 문양, 대리석 벤치, 좌대 위에서 천천히 도는 수학 조형물
  const MED_Z = -15.5, SPIN = [];
  (() => {
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.28, metalness: 0.9 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x5b4f40, roughness: 0.25 });
    const g = new THREE.Group(); g.position.set(0, 0.012, MED_Z); g.rotation.x = -Math.PI / 2; scene.add(g); setTimeout(() => g.traverse(o => { o.userData.k = 'ex:바닥 문양'; if (o.isMesh) PICK.push(o); }), 0);
    const flat = (geo, m, z) => { const o = new THREE.Mesh(geo, m); o.position.z = z; o.receiveShadow = true; g.add(o); return o; };
    flat(new THREE.CircleGeometry(4.2, 96), dark, 0);
    for (const [r0, r1] of [[4.2, 4.42], [3.55, 3.65], [1.35, 1.45]]) flat(new THREE.RingGeometry(r0, r1, 128), gold, 0.002);
    // 팔각 별 · 정사각형 두 장을 45° 엇갈려 겹친 모양 (빛살 없이)
    const star = new THREE.Shape(); const R = 3.2, r = R * 0.72;
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? r : R; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? star.lineTo(x, y) : star.moveTo(x, y); }
    const sm = new THREE.MeshStandardMaterial({ map: marble, color: 0xf3ead6, roughness: 0.2 }); flat(new THREE.ShapeGeometry(star), sm, 0.001);
    flat(new THREE.CircleGeometry(1.35, 64), dark, 0.003);
    const em = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: label(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#d9b46a'; c.textAlign = 'center'; c.font = `700 300px "Times New Roman", serif`; c.fillText('Μ', w / 2, 360); }), transparent: true }));
    em.position.z = 0.004; g.add(em);
    // 벤치 · 가운데 문양을 둘러싼 네 개의 대리석 의자
    const bench = new THREE.MeshStandardMaterial({ map: marble, roughness: 0.3 });
    for (const [x, z] of [[-5.6, MED_Z - 3], [5.6, MED_Z - 3], [-5.6, MED_Z + 3], [5.6, MED_Z + 3]]) {
      add(new THREE.BoxGeometry(0.9, 0.12, 3.2), bench, x, 0.5, z);
      for (const dz of [-1.2, 1.2]) add(new THREE.BoxGeometry(0.7, 0.44, 0.3), M.trim, x, 0.22, z + dz);
    }
    // 수학 조형물 · 좌대 위에서 돌며 빛난다
    const plinth = (x, z, name, sub, obj) => {
      obj.traverse(o => { o.userData.k = 'ex:' + name; if (o.isMesh) PICK.push(o); });
      add(new THREE.BoxGeometry(1.3, 1.1, 1.3), M.pilaster, x, 0.55, z);
      add(new THREE.BoxGeometry(1.5, 0.12, 1.5), M.trim, x, 1.16, z);
      add(new THREE.BoxGeometry(1.5, 0.14, 1.5), M.trim, x, 0.07, z);
      obj.position.set(x, 2.25, z); obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(obj); SPIN.push(obj);
      const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.3), new THREE.MeshBasicMaterial({ map: label(512, 140, (c, w, h) => { c.fillStyle = '#2a2014'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8954f'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.textAlign = 'center'; c.fillStyle = '#f1d9a0'; c.font = `700 46px ${SERIF}`; c.fillText(name, w / 2, 62); c.fillStyle = '#cbb27a'; c.font = `500 26px ${MONO}`; c.fillText(sub, w / 2, 108); }), toneMapped: false }));
      const facing = Math.sign(-x) || 1; plq.position.set(x + facing * 0.66, 0.72, z); plq.rotation.y = facing * Math.PI / 2; scene.add(plq);
      const sp = new THREE.SpotLight(0xfff0d0, 40, 9, 0.38, 0.5, 1.4); sp.position.set(x, 7, z + 0.5); sp.target = obj; scene.add(sp);
    };
    plinth(-5.4, -3.5, '매듭', 'TORUS KNOT · 위상수학', new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.13, 220, 28, 2, 3), gold));
    const ico = new THREE.Group(); ico.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), new THREE.MeshStandardMaterial({ color: 0x9fd3e6, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 })));
    ico.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.6, 0)), new THREE.LineBasicMaterial({ color: 0xf3d58a })));
    plinth(5.4, -8.5, '정이십면체', 'ICOSAHEDRON · 플라톤의 입체', ico);
    // 황금 나선 · 황금각(137.5°)마다 놓인 구슬들
    const sun = new THREE.Group(), GA = Math.PI * (3 - Math.sqrt(5));
    for (let i = 1; i < 120; i++) { const rr = 0.06 * Math.sqrt(i), a = i * GA; const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + i * 0.0002, 10, 8), gold); b.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0); sun.add(b); }
    plinth(-5.4, -27.5, '해바라기 씨앗', 'GOLDEN ANGLE · 137.5°', sun);
    // 뫼비우스 띠 · 한쪽 면만 있는 고리
    const mob = new THREE.BufferGeometry(), U = 160, Vn = 10, pos = [], idx = [];
    for (let i = 0; i <= U; i++) for (let j = 0; j <= Vn; j++) { const u = i / U * Math.PI * 2, v = (j / Vn - 0.5) * 0.36; pos.push((0.55 + v * Math.cos(u / 2)) * Math.cos(u), (0.55 + v * Math.cos(u / 2)) * Math.sin(u), v * Math.sin(u / 2)); }
    for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const a = i * (Vn + 1) + j, b = a + Vn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    mob.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mob.setIndex(idx); mob.computeVertexNormals();
    plinth(5.4, -36.5, '뫼비우스 띠', 'MÖBIUS STRIP · 한 면의 고리', new THREE.Mesh(mob, new THREE.MeshStandardMaterial({ color: 0xd9b46a, roughness: 0.3, metalness: 0.85, side: THREE.DoubleSide })));
  })();


  // ── 대문 · 홀 앞 현관에서 청동 문 두 짝이 천천히 열리며 홀의 빛이 쏟아진다
  const GATE_Z = 3.6, GW = 7.4, GH = 10.2, VEST = 9;
  // 문 열기 단추 · 문 앞에서 기다린다 (소리와 나레이션은 누르는 순간 시작된다)
  let stage = REDUCE ? 'open' : 'door';
  const bar = document.createElement('div'); bar.className = 'pz-gatebar';
  bar.innerHTML = `<button type='button' class='pz-open' data-g='enter'><i aria-hidden='true'>◈</i> 입장하기</button><button type='button' class='pz-skip' data-g='skip'>그냥 들어가기 →</button>`;
  if (!REDUCE) pz.append(bar);
  function setBar(html) { bar.innerHTML = html; bar.hidden = !html; }
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return; e.stopPropagation();
    const g = b.dataset.g;
    if (g === 'enter' && stage === 'door') { stage = 'narr'; setBar(''); GUIDE.say('잘 들어 보세요. 이 문 너머가 중앙홀이에요…', 12); narrate(() => { stage = 'ready'; setBar(`<button type='button' class='pz-open' data-g='open'><i aria-hidden='true'>◈</i> 문 열기</button>`); GUIDE.say('이제 「문 열기」를 눌러 주세요. 제가 안으로 모실게요!', 99); }); }
    else if (g === 'open' && stage === 'ready') { stage = 'open'; setBar(''); try { window.Mathesis && window.Mathesis.plazaEnter && window.Mathesis.plazaEnter(); } catch (er) { /* 소리 없이 */ } GATE.open(1); }
    else if (g === 'skip') skipIn();
  });
  // 그냥 들어가기 · 나레이션과 입장 음악 없이 문이 빠르게 열리고, 홀 음악만 잔잔히
  function skipIn() {
    if (stage === 'open') return; stage = 'open'; setBar('');
    try { voice.pause(); subEl.classList.remove('on'); } catch (er) { /* 무시 */ }
    try { window.Mathesis && window.Mathesis.plazaBed && window.Mathesis.plazaBed(); } catch (er) { /* 소리 없이 */ }
    GATE.open(2.4);
  }
  // 나레이션 · 대문이 열리는 동안 녹음 파일을 틀고, 자막을 시간에 맞춰 띄운다 (읽는 동안 음악은 낮춘다)
  const NARR_CUES = [[0, '수를 셈하던 손에서, 별을 재던 눈으로,'], [4.06, '끝나지 않은 물음까지.'], [6.3, '여기는 중앙홀입니다.'], [8.88, '자, 함께 들어가 볼까요?']];
  const subEl = document.createElement('p'); subEl.className = 'pz-sub'; subEl.setAttribute('aria-live', 'polite'); pz.append(subEl);
  const voice = new Audio(window.MXFiles.url((document.getElementById('page')?.dataset.root || '../') + 'assets/plaza/plaza-narration.mp4')); voice.preload = 'auto';
  function narrate(done) {
    let fired = false; const fin = () => { if (fired) return; fired = true; if (done) done(); };
    setTimeout(fin, 12500);
    const M2 = window.Mathesis || {};
    try { if (localStorage.getItem('mathesis-narr') === '0') { fin(); return; } } catch (e) { /* 저장 없이 */ }
    voice.currentTime = 0; voice.volume = 1;
    try { M2.plazaDuck && M2.plazaDuck(true); } catch (e) { /* 무시 */ }
    voice.play().catch(() => { subEl.textContent = '수를 셈하던 손에서, 별을 재던 눈으로, 끝나지 않은 물음까지. 여기는 중앙홀입니다.'; subEl.classList.add('on'); setTimeout(() => subEl.classList.remove('on'), 6000); setTimeout(fin, 6500); });
    GUIDE_TALK = 10;
    voice.ontimeupdate = () => { const c = NARR_CUES.filter(q => voice.currentTime >= q[0]).pop(); const txt = c ? c[1] : ''; if (subEl.textContent !== txt) { subEl.textContent = txt; subEl.classList.toggle('on', !!txt); } };
    voice.onended = () => { subEl.classList.remove('on'); setTimeout(() => { subEl.textContent = ''; }, 500); try { M2.plazaDuck && M2.plazaDuck(false); } catch (e) { /* 무시 */ } fin(); };
  }
  let GUIDE_TALK = 0;
  const GATE = (() => {
    // 현관 · 대문 바깥쪽의 바닥과 벽과 어두운 천장
    const vf = new THREE.Mesh(new THREE.PlaneGeometry(W, VEST), new THREE.MeshStandardMaterial({ map: marble, color: 0xb9ae9c, roughness: 0.45 })); vf.rotation.x = -Math.PI / 2; vf.position.set(0, 0.003, Z0 + VEST / 2); vf.receiveShadow = true; scene.add(vf);
    for (const sx of [-1, 1]) { const vw = new THREE.Mesh(new THREE.PlaneGeometry(VEST, H), M.stone); vw.position.set(sx * W / 2, H / 2, Z0 + VEST / 2); vw.rotation.y = -sx * Math.PI / 2; scene.add(vw); }
    const vc = new THREE.Mesh(new THREE.PlaneGeometry(W, VEST + (Z0 - GATE_Z)), new THREE.MeshStandardMaterial({ color: 0x3a3126, roughness: 0.9 })); vc.rotation.x = Math.PI / 2; vc.position.set(0, H - 0.01, (GATE_Z + Z0 + VEST) / 2); scene.add(vc);
    // 문벽 · 홀을 가로막은 두꺼운 돌벽에 아치 문
    const wallSh = new THREE.Shape(); wallSh.moveTo(-W / 2, 0); wallSh.lineTo(W / 2, 0); wallSh.lineTo(W / 2, H); wallSh.lineTo(-W / 2, H); wallSh.lineTo(-W / 2, 0);
    const arch = (w, h) => { const q = new THREE.Path(); q.moveTo(-w / 2, 0); q.lineTo(-w / 2, h - w / 2); q.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); q.lineTo(w / 2, 0); q.lineTo(-w / 2, 0); return q; };
    wallSh.holes.push(arch(GW, GH));
    const gStone = new THREE.MeshStandardMaterial({ map: stone(0.25, 0.25), roughness: 0.85 });
    const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallSh, { depth: 1.4, bevelEnabled: false, curveSegments: 48 }), gStone); wall.position.z = GATE_Z - 0.7; wall.castShadow = wall.receiveShadow = true; scene.add(wall);
    // 문틀 · 금빛 몰딩 두 겹
    for (const [ow, iw, z, m] of [[GW + 1.6, GW + 0.5, GATE_Z + 0.72, M.trim], [GW + 0.5, GW, GATE_Z + 0.78, new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.3, metalness: 0.85 })]]) {
      const o = new THREE.Shape(); o.moveTo(-ow / 2, 0); o.lineTo(-ow / 2, GH - GW / 2); o.absarc(0, GH - GW / 2, ow / 2, Math.PI, 0, true); o.lineTo(ow / 2, 0); o.lineTo(-ow / 2, 0);
      o.holes.push(arch(iw, GH - (GW - iw) / 2 + (iw - GW) / 2));
      const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(o, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 48 }), m); fm.position.z = z - 0.1; fm.castShadow = true; scene.add(fm);
    }
    // 이름판 · 문 위에 새긴 홀의 이름
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 1.4), new THREE.MeshStandardMaterial({ map: label(2048, 272, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2f1f'); gr.addColorStop(1, '#1e170e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#b8954f'; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
      c.textAlign = 'center'; c.fillStyle = '#f1d9a0'; c.font = `700 120px "Times New Roman", ${SERIF}`; c.fillText('ATRIUM  MAGNUM', w / 2, 150);
      c.fillStyle = '#cbb27a'; c.font = `600 54px ${SERIF}`; c.fillText('MATHESIS  ·  중앙홀', w / 2, 228); }), roughness: 0.45, metalness: 0.3 }));
    nm.position.set(0, GH + 1.5, GATE_Z + 0.72); scene.add(nm);
    // UVs use the common texture in gate coordinates so its compass splits along the two hinges.
    const ringM = new THREE.MeshStandardMaterial({color:0xeab861,metalness:.77,roughness:.29});
    const leafMat = new THREE.MeshStandardMaterial({color:0x293751,metalness:.49,roughness:.43});
    const enamel = new THREE.MeshStandardMaterial({color:0x283145,metalness:.35,roughness:.44});
    const metal = new THREE.MeshStandardMaterial({color:0xc68a3d,metalness:.8,roughness:.31});
    const leaves = [-1,1].map(sd => {
      const hinge=new THREE.Group();hinge.position.set(sd * GW/2,0,GATE_Z);scene.add(hinge);
      const sh=new THREE.Shape(),hw=GW/2,r=GW/2,yc=GH-r;
      sh.moveTo(0,0);sh.lineTo(-sd*hw,0);sh.lineTo(-sd*hw,GH);
      for(let i=1;i<=48;i++){const a=Math.PI/2*i/48;sh.lineTo(-sd*hw+sd*Math.sin(a)*r,yc+Math.cos(a)*r)}
      sh.closePath();
      const geo=new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelSegments:3,bevelSize:.026,bevelThickness:.04});
      const leaf=new THREE.Mesh(geo,[leafMat,metal]);leaf.position.z=-.17;leaf.castShadow=true;hinge.add(leaf);
      const face=new THREE.ShapeGeometry(sh),pos=face.attributes.position;
      for(let i=0;i<pos.count;i++)face.attributes.uv.setXY(i,.5+(pos.getX(i)+sd*hw)/GW,pos.getY(i)/GH);
      const front=new THREE.Mesh(face,enamel);front.position.z=.222;hinge.add(front);
      const hingeBar=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,yc-.17,16),ringM);
      hingeBar.position.set(-sd*.08,(yc-.17)/2,.26);hinge.add(hingeBar);
      for(const y of [.74,3.2,5.9]){
        const clasp=new THREE.Mesh(new THREE.CylinderGeometry(.106,.106,.54,18),ringM);
        clasp.position.set(-sd*.08,y,.26);hinge.add(clasp);
      }
      const handle=new THREE.Mesh(new THREE.TorusGeometry(.665,.09,12,60),ringM);
      handle.position.set(-sd*hw*.62,1.84,.305);handle.rotation.x=.1;hinge.add(handle);
      return {hinge,sd};
    });
    new THREE.TextureLoader().load((window.MXFiles.mount+'/exhibit/threshold/celestial-gate.webp'),tex=>{
      tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
      enamel.map=tex;enamel.color.set(0xffffff);
      enamel.emissiveMap=tex;enamel.emissive.set(0xfff2de);enamel.emissiveIntensity=.43;
      enamel.bumpMap=tex;enamel.bumpScale=.014;enamel.needsUpdate=true;
    });
    // 문 양옆 · 돌기둥 위의 등불, 문 앞 세 단 계단
    for (const sx of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, GH + 0.6, 28), M.pilaster); col.position.set(sx * (GW / 2 + 1.5), (GH + 0.6) / 2, GATE_Z + 1.1); col.castShadow = true; scene.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 1.4), M.trim); cap.position.set(sx * (GW / 2 + 1.5), GH + 0.8, GATE_Z + 1.1); scene.add(cap);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.75), toneMapped: false })); lamp.position.set(sx * (GW / 2 + 1.5), 4.8, GATE_Z + 1.75); scene.add(lamp);
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.7), ringM); br.position.set(sx * (GW / 2 + 1.5), 4.8, GATE_Z + 1.45); scene.add(br);
      const fl = new THREE.PointLight(0xffb060, 10, 8, 2); fl.position.set(sx * (GW / 2 + 1.5), 4.8, GATE_Z + 2.2); scene.add(fl);
    }
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(GW + 3 - k * 0.8, 0.14, 1.6 - k * 0.45), M.marbleCol); st.position.set(0, 0.07 + k * 0.14, GATE_Z + 1.6 - k * 0.22); st.receiveShadow = true; scene.add(st); }
    // 문 앞을 비추는 등 · 문짝의 결이 보이게
    const pl = new THREE.PointLight(0xffd9a0, 40, 18, 2); pl.position.set(0, 6, GATE_Z + 5); scene.add(pl);
    let p = REDUCE ? 1 : 0, opening = REDUCE, speedK = 1;
    const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    return {
      get opened() { return p >= 1; },
      open(sp) { if (opening) return; opening = true; speedK = sp || 1; },
      update(dt) {
        if (opening && p < 1) p = Math.min(1, p + dt * speedK / 4.2);
        const e = ease(p); for (const L of leaves) L.hinge.rotation.y = -L.sd * 1.62 * e; // 홀 안쪽으로 밀려 열린다
        pl.intensity = 40 * (1 - e * 0.7);
        return p;
      }
    };
  })();

  // ── 매단 초상 · 천장의 줄에 매달린 금테 초상 깃발 (앞뒤 모두 초상)
  const PORTRAITS = { L: ['euclid', 'archimedes', 'newton', 'euler', 'gauss', 'riemann', 'hilbert'], R: ['klein', 'piaget', 'freudenthal', 'vanhiele', 'bruner', 'polya', 'vygotsky'] };
  const PEOPLE = {};
  (() => {
    const root = (document.getElementById('page')?.dataset.root || '../');
    fetch(root + 'assets/portraits/catalog.json').then(r => r.json()).then(c => { for (const q of c.people || []) PEOPLE[q.id] = q; }).catch(() => {});
    const goldM = new THREE.MeshStandardMaterial({ color: 0xc9a253, roughness: 0.3, metalness: 0.9 });
    const zs = [-3, -9, -15, -21, -27, -33, -39];
    for (const [side, ids] of [[-1, PORTRAITS.L], [1, PORTRAITS.R]]) ids.forEach((id, i) => {
      const g = new THREE.Group(); g.position.set(side * 7.6, 10.2, zs[i]); scene.add(g);
      const c = document.createElement('canvas'); c.width = 512; c.height = 720; const cg = c.getContext('2d');
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const paint = img => {
        const gr = cg.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, side < 0 ? '#2a1d10' : '#132a24'); gr.addColorStop(1, '#0c0906'); cg.fillStyle = gr; cg.fillRect(0, 0, 512, 720);
        if (img) { cg.save(); cg.beginPath(); cg.rect(36, 36, 440, 520); cg.clip(); const s = Math.max(440 / img.width, 520 / img.height); cg.drawImage(img, 256 - img.width * s / 2, 296 - img.height * s / 2, img.width * s, img.height * s); cg.restore(); }
        cg.strokeStyle = '#c9a253'; cg.lineWidth = 6; cg.strokeRect(36, 36, 440, 520);
        const pp = PEOPLE[id]; cg.textAlign = 'center'; cg.fillStyle = '#f1d9a0'; cg.font = `700 54px ${SERIF}`; cg.fillText(pp ? pp.ko : id, 256, 622);
        cg.fillStyle = '#cbb27a'; cg.font = `500 26px ${MONO}`; cg.fillText(pp ? (pp.en || '').toUpperCase().slice(0, 30) : '', 256, 666); tx.needsUpdate = true;
      };
      paint(null);
      const im = new Image(); im.onload = () => paint(im); im.src = root + 'assets/portraits/2026-10/' + id + '-320.webp';
      setTimeout(() => paint(im.complete ? im : null), 1500);
      const mat = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.24), mat); flag.userData.k = 'pp:' + id; g.add(flag); PICK.push(flag);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 10), goldM); bar.rotation.z = Math.PI / 2; bar.position.y = 1.68; g.add(bar);
      for (const sx of [-1.3, 1.3]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), goldM); cap.position.set(sx, 1.68, 0); g.add(cap); }
      for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, H - 11.9, 4), M.steel); w.position.set(sx * 1.0, 1.68 + (H - 11.9) / 2, 0); g.add(w); }
      g.rotation.y = side * 0.32; SWAY.push({ m: flag, kind: 'flag', ph: i * 0.7 });
    });
  })();

  // ── 화면 마감 · 밝은 곳이 은은히 번지게
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), MOBILE ? 0.3 : 0.42, 0.6, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function size() {
    const w = pz.clientWidth, h = pz.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 80 : MOBILE ? 72 : 62; camera.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  // ── 걷기와 둘러보기 · 카메라는 테오의 등 뒤에서 따라간다 (cam = 테오의 자리와 방향, tgt = 가려는 곳)
  const ZMIN = ZE + 7, ZMAX = Z0 - 6, XLIM = W / 2 - 2.6;
  const START_Z = Z0 + 7.2;
  const cam = { x: 0, z: REDUCE ? ZMAX : START_Z, yaw: 0, pitch: 0 }, tgt = { x: 0, z: REDUCE ? ZMAX : START_Z, yaw: 0, pitch: 0 };
  let entered = REDUCE;
  camera.position.set(0, EYE, cam.z);
  let look = { x: 0, y: 0 }, busy = false, hover = null, moved = false, idle = 0;
  const markMoved = (fromTour) => { idle = 0; if (!moved) { moved = true; pz.classList.add('moved'); } };
  // 걸을 수 없는 곳 · 좌대, 벤치, 혼천의 둘레
  const BLOCK = [[-5.4, -3.5, 1.3], [5.4, -8.5, 1.3], [-5.4, -27.5, 1.3], [5.4, -36.5, 1.3], [-8.6, ZE + 10, 2.6], [-5.6, MED_Z - 3, 1.9], [5.6, MED_Z - 3, 1.9], [-5.6, MED_Z + 3, 1.9], [5.6, MED_Z + 3, 1.9]];
  function clampP(p) {
    p.x = Math.max(-XLIM, Math.min(XLIM, p.x)); p.z = Math.max(ZMIN, Math.min(ZMAX, p.z));
    for (const [bx, bz, r] of BLOCK) { const dx = p.x - bx, dz = p.z - bz, d = Math.hypot(dx, dz); if (d < r) { const k = r / (d || 1e-3); p.x = bx + dx * k; p.z = bz + dz * k; } }
    return p;
  }
  function stepFwd(d) {
    if (!entered) return; tgt.x -= Math.sin(tgt.yaw) * d; tgt.z -= Math.cos(tgt.yaw) * d; clampP(tgt); markMoved(); }
  pz.addEventListener('wheel', e => {
    if (busy) return; const before = tgt.z + tgt.x; stepFwd(e.deltaY * 0.012);
    if (tgt.z + tgt.x === before) return; e.preventDefault();
  }, { passive: false });
  addEventListener('keydown', e => {
    if (busy || e.target.closest('input,textarea,select,[contenteditable]')) return;
    const r = pz.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (!entered && /Arrow|^[wasd]$/.test(e.key)) { e.preventDefault(); return; }
    if (e.key === 'ArrowUp' || e.key === 'w') stepFwd(3);
    else if (e.key === 'ArrowDown' || e.key === 's') stepFwd(-3);
    else if (e.key === 'ArrowLeft' || e.key === 'a') { tgt.yaw += 0.35; markMoved(); }
    else if (e.key === 'ArrowRight' || e.key === 'd') { tgt.yaw -= 0.35; markMoved(); }
    else return;
    e.preventDefault();
  });
  // 끌기 · 옆으로 끌면 방향을 바꾸고, 위로 끌면 앞으로 걷는다 (짧게 누르면 문 고르기)
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (busy) return; drag = { x: e.clientX, y: e.clientY, yaw: tgt.yaw, px: tgt.x, pz: tgt.z, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) { drag.moved = true; markMoved(); }
      tgt.yaw = drag.yaw - dx * 0.005; tgt.x = drag.px; tgt.z = drag.pz; stepFwd(-dy * 0.04);
    } else if (e.pointerType === 'mouse') { look.x = -nx * 0.45; look.y = -ny * 0.2; }
    pointer.set(nx * 2, -ny * 2); pickHover();
    const nm = tipName(hover); tip.textContent = nm; tip.classList.toggle('on', !!nm && !drag); tip.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 18}px)`;
  });
  canvas.addEventListener('pointerup', e => { const d = drag; drag = null; if (!entered) { const hv = hover; if (hv === 'theo') GUIDE.poke(); return; } if (d && !d.moved) { const hv = hover; pointer.set(((e.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth) * 2 - 1, -((e.clientY - canvas.getBoundingClientRect().top) / canvas.clientHeight) * 2 + 1); const k = pick() || hv; if (k === 'theo') GUIDE.poke(); else if (k && k.startsWith('ex:')) GUIDE.explain(k.slice(3)); else if (k && k.startsWith('pp:')) GUIDE.person(PEOPLE[k.slice(3)], k.slice(3)); else if (k) go(k); } });
  canvas.addEventListener('pointerleave', () => { look.x = 0; look.y = 0; setHover(null); tip.classList.remove('on'); });

  // ── 길잡이 테오 · 홀을 함께 걸으며 가까운 문을 소개하는 3D 안내원
  // 둥근 금테 안경, 동그랗게 말린 머리카락, 남색 코트와 금빛 단, 겨자색 목도리, 갈색 가방끈 (사이트 2D 테오와 같은 모습)
  const GUIDE = (() => {
    const T = new THREE.Group(); scene.add(T);
    const mat = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const skin = mat(0xf4d3b9, 0.65), coat = mat(0x1f3a72, 0.5), trim = mat(0xd9b04a, 0.32, 0.65), hair = mat(0x2d2550, 0.45), scarf = mat(0xe8b53c, 0.7), scarf2 = mat(0xb9821c, 0.7),
      pants = mat(0x30354a, 0.65), shoe = mat(0x3b2a1e, 0.45), rim = mat(0xc9a24a, 0.28, 0.85), eyeM = mat(0x16110d, 0.3), mouthM = mat(0x9a4a3a, 0.6), strapM = mat(0x6b4426, 0.7), lens = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12 }),
      white = new THREE.MeshBasicMaterial({ color: 0xffffff }), blushM = new THREE.MeshBasicMaterial({ color: 0xf29a9a, transparent: true, opacity: 0.5, depthWrite: false });
    const P = (geo, m, x, y, z, parent = T) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.userData.k = 'theo'; parent.add(o); return o; };
    // 다리 · 엉덩이에서 흔들린다
    const knees = [];
    const legs = [-1, 1].map(s => {
      const hip = new THREE.Group(); hip.position.set(s * 0.1, 0.43, 0); T.add(hip);
      P(new THREE.CapsuleGeometry(0.088, 0.08, 6, 16), pants, 0, -0.09, 0, hip);
      const knee = new THREE.Group(); knee.position.y = -0.19; hip.add(knee); knees.push(knee);
      P(new THREE.CapsuleGeometry(0.08, 0.06, 6, 16), pants, 0, -0.06, 0, knee);
      const sh = P(new THREE.CapsuleGeometry(0.062, 0.11, 6, 16), shoe, 0, -0.18, 0.045, knee); sh.rotation.x = Math.PI / 2;
      return hip;
    });
    // 몸 · 아래로 퍼지는 코트, 금빛 단과 단추, 앞섶
    const body = new THREE.Group(); body.position.y = 0.42; T.add(body);
    P(new THREE.CylinderGeometry(0.2, 0.29, 0.52, 28), coat, 0, 0.26, 0, body);
    P(new THREE.CylinderGeometry(0.295, 0.3, 0.06, 28), trim, 0, 0.02, 0, body);
    P(new THREE.BoxGeometry(0.02, 0.5, 0.02), trim, 0, 0.26, 0.245, body).rotation.x = -0.16;
    for (const y of [0.14, 0.26, 0.38]) P(new THREE.SphereGeometry(0.019, 10, 10), trim, 0.06, y, 0.285 - y * 0.17, body);
    // 가방끈과 가방
    P(new THREE.BoxGeometry(0.045, 0.66, 0.02), strapM, 0.01, 0.28, 0.255, body).rotation.set(-0.12, 0, 0.72);
    const bag = P(new THREE.BoxGeometry(0.2, 0.16, 0.07), strapM, 0.27, 0.06, 0.13, body); bag.rotation.y = 0.5;
    P(new THREE.BoxGeometry(0.05, 0.04, 0.01), trim, 0.29, 0.07, 0.17, body).rotation.y = 0.5;
    // 목도리 · 목을 감고 앞으로 늘어진 두 자락 (줄무늬)
    const sc = P(new THREE.TorusGeometry(0.17, 0.068, 12, 28), scarf, 0, 0.53, 0, body); sc.rotation.x = Math.PI / 2;
    for (const [x, len, rz] of [[-0.09, 0.3, 0.06], [-0.01, 0.24, -0.05]]) {
      const tail = new THREE.Group(); tail.position.set(x, 0.5, 0.2); tail.rotation.z = rz; body.add(tail);
      for (let k = 0; k < 5; k++) P(new THREE.BoxGeometry(0.085, len / 5, 0.03), k % 2 ? scarf2 : scarf, 0, -len / 10 - k * len / 5, 0, tail);
    }
    // 팔 · 어깨에서 돌아간다 (오른팔이 손을 흔든다)
    const arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 0.25, 0.46, 0); body.add(sh); P(new THREE.CapsuleGeometry(0.062, 0.26, 6, 12), coat, 0, -0.17, 0, sh); P(new THREE.TorusGeometry(0.06, 0.016, 8, 16), trim, 0, -0.31, 0, sh).rotation.x = Math.PI / 2; P(new THREE.SphereGeometry(0.06, 16, 12), skin, 0, -0.38, 0, sh); sh.rotation.z = s * 0.12; return sh; });
    // 머리 · 큰 얼굴, 귀, 머리칼과 앞머리, 말린 머리카락, 금테 안경, 눈과 웃는 입, 볼
    const head = new THREE.Group(); head.position.y = 1.22; T.add(head);
    P(new THREE.SphereGeometry(0.3, 40, 32), skin, 0, 0, 0, head).scale.set(1, 0.96, 0.98);
    for (const s of [-1, 1]) P(new THREE.SphereGeometry(0.06, 16, 12), skin, s * 0.29, -0.02, 0, head);
    const cap = P(new THREE.SphereGeometry(0.318, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, 0, 0.03, -0.02, head); cap.rotation.x = -0.32;
    for (let i = -3; i <= 3; i++) { const f = P(new THREE.SphereGeometry(0.075, 16, 12), hair, i * 0.075, 0.17 - Math.abs(i) * 0.012, 0.245 - Math.abs(i) * 0.03, head); f.scale.set(1, 0.62, 0.55); f.rotation.z = i * 0.18; }
    for (const s of [-1, 1]) { const sb = P(new THREE.SphereGeometry(0.09, 16, 12), hair, s * 0.27, 0.04, -0.02, head); sb.scale.set(0.45, 1.05, 0.9); }
    P(new THREE.CylinderGeometry(0.012, 0.016, 0.12, 8), hair, 0.02, 0.35, 0, head).rotation.z = -0.25;
    const curl = P(new THREE.TorusGeometry(0.055, 0.015, 8, 24), hair, 0.05, 0.43, 0, head); curl.rotation.y = 0.5;
    for (const s of [-1, 1]) {
      P(new THREE.TorusGeometry(0.085, 0.013, 10, 28), rim, s * 0.11, -0.01, 0.272, head);
      P(new THREE.CircleGeometry(0.08, 24), lens, s * 0.11, -0.01, 0.273, head);
      const ey = P(new THREE.SphereGeometry(0.036, 16, 12), eyeM, s * 0.11, -0.012, 0.255, head); ey.scale.z = 0.5; ey.userData.eye = true;
      P(new THREE.SphereGeometry(0.011, 8, 8), white, s * 0.11 + 0.012, 0.004, 0.27, head);
      const arm = P(new THREE.BoxGeometry(0.012, 0.012, 0.2), rim, s * 0.2, 0.0, 0.17, head); arm.rotation.y = s * 0.25;
      const bl = P(new THREE.CircleGeometry(0.045, 20), blushM, s * 0.18, -0.09, 0.245, head); bl.rotation.y = s * 0.45;
    }
    P(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), rim, 0, 0.0, 0.282, head).rotation.z = Math.PI / 2;
    const mouth = P(new THREE.TorusGeometry(0.045, 0.011, 8, 18, Math.PI), mouthM, 0, -0.12, 0.268, head); mouth.rotation.z = Math.PI;
    const eyes = []; head.traverse(o => { if (o.userData.eye) eyes.push(o); });
    T.traverse(o => { if (o.isMesh) PICK.push(o); });
    // 발밑 그림자 고리
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: softDot, color: 0xffe2a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.015; T.add(ring);
    const TX = -4.3, TZ = GATE_Z + 4.4; T.scale.setScalar(1.3); T.position.set(TX, 0, TZ); T.rotation.y = 0.35;
    // 3D 몸은 숨기고(누르기 판정만 쓴다) 그 자리에 2D 그림을 세운다
    T.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.visible = false; } }); ring.visible = false;
    const root2 = (document.getElementById('page')?.dataset.root || '../') + 'assets/plaza/';
    const theoTex = name => { const c = document.createElement('canvas'); c.width = 800; c.height = 1200; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const im = new Image(); im.onload = () => { const g = c.getContext('2d'); g.drawImage(im, 0, 0, 800, 1200); tx.needsUpdate = true; }; im.src = root2 + name; return tx; };
    const TEX = { idle: theoTex('theo.webp'), point: theoTex('theo-point.webp') };
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.7), new THREE.MeshBasicMaterial({ map: TEX.idle, transparent: true, alphaTest: 0.05, depthWrite: true, toneMapped: false }));
    card.geometry.translate(0, 1.35, 0); card.scale.setScalar(1.3); card.position.set(TX, 0.02, TZ); card.userData.k = 'theo'; scene.add(card); PICK.push(card);

    // 말풍선 · 화면 위 HTML 로 띄워 글자가 또렷하다
    const say = document.createElement('div'); say.className = 'pz-say'; say.setAttribute('role', 'status'); say.setAttribute('aria-live', 'polite');
    say.innerHTML = `<i class='pz-say-face' aria-hidden='true'></i><b>길잡이 테오</b><p></p><div class='pz-say-act'></div>`; pz.append(say);
    const act = say.querySelector('.pz-say-act');
    const sayP = say.querySelector('p');
    const DOOR_MSG = {
      stories: '왼쪽 붉은 문은 수학사 극장이에요. 30편의 이야기를 내레이션과 함께 볼 수 있어요.',
      handson: '왼쪽 초록 문은 체험관이에요. 산가지, 직교 라틴 방진, 앙부일구를 손으로 직접 해 볼 수 있어요.',
      listen: '왼쪽 보랏빛 문은 감상실이에요. MATHESIS의 노래를 시각화와 함께 들어 보세요.',
      paradox: '오른쪽 청록 문은 Paradox Lab이에요. 직관을 배신하는 역설과 확률 퍼즐이 기다려요.',
      special: '오른쪽 끝 자줏빛 문은 특별전시관이에요. 매달 1일, 그달의 Annales Mathesis 이야기로 새 기획전이 열려요.',
      halls: '오른쪽 푸른 문은 세계 수학관이에요. 한국관부터 문명마다 다른 수학을 만날 수 있어요.',
    };
    const TIPS = [
      '중앙홀에 오신 것을 환영해요! 양옆에 여섯 문, 홀 끝에 두 전당이 있어요. 「테오와 둘러보기」를 누르면 제가 한 곳씩 안내해 드릴게요. 혼자 둘러보셔도 좋아요!',
      '휠이나 ↑ ↓ 키로 앞뒤로 걷고, ← → 키나 화면 끌기로 둘러보세요. 마음에 드는 문을 누르면 그 문으로 들어가요.',
      '바닥 가운데의 둥근 문양 보이세요? 여기가 홀의 한가운데예요. 여기서 보면 다섯 문이 모두 보여요.',
      '홀 끝 왼쪽의 커다란 고리 기구는 혼천의예요. 세종 때 하늘을 재던 기구를 본떴고, 고리마다 하늘의 적도와 황도가 담겨 있어요.',
      '가운데 큰 정면은 수학자 명예의 전당, 오른쪽 작은 정면은 수학교육 명예의 전당이에요. PANTHEON이라는 이름이 새겨져 있어요.',
      '처음이라 어디부터 볼지 모르겠다면, 위쪽 메뉴의 「길잡이」에서 흥미를 골라 보세요.',
    ];
    let talking = 0, heading = Math.PI, spd = 0, turnSp = 0, tip = 0, lastMsg = '', wave = 0, blinkAt = 2, walkPh = 0, prevZ = T.position.z, forced = 0;
    function show(msg) { if (msg === lastMsg) return; talking = 2.4; lastMsg = msg; say.classList.remove('in'); void say.offsetWidth; sayP.textContent = msg; say.classList.add('in'); }
    function poke() { wave = 1.8; tip = (tip + 1) % TIPS.length; forced = 8; show(TIPS[tip]); }
    // 말풍선 단추 · 처음엔 다음 이야기, 홀 안에서는 둘러보기
    let tour = -1;
    const STOPS = ['stories', 'handson', 'listen', 'paradox', 'halls', 'special', 'pantheon'];
    const STOP_MSG = Object.assign({}, DOOR_MSG, { pantheon: '홀 끝 가운데가 수학자 명예의 전당(PANTHEON MATHEMATICORUM), 오른쪽 작은 정면이 수학교육 명예의 전당(PANTHEON MAGISTRORUM)이에요. 위대한 수학자와 스승들이 기다리고 있어요.' });
    function buttons(list) { act.innerHTML = list.map(([lab, k], i) => `<button type='button' data-a='${k}'${i === 0 ? " class='main'" : ''}>${lab}</button>`).join(''); }
    function idleButtons() { buttons(entered ? [['테오와 둘러보기', 'tour'], ['다음 이야기 ›', 'next']] : [['다음 이야기 ›', 'next']]); }
    function tourStep(i) {
      tour = i; if (i >= STOPS.length) { endTour('둘러보기 끝! 이제 마음에 드는 문을 눌러 들어가 보세요. 저는 문 앞에서 기다릴게요.'); return; }
      const k = STOPS[i], s = SPOT[k]; tgt.x = s.x * 0.85; tgt.z = s.z + (k === 'pantheon' ? 4 : 0); tgt.yaw = s.yaw; markMoved();
      forced = 999; show(`(${i + 1}/${STOPS.length}) ${STOP_MSG[k]}`);
      buttons([[i + 1 < STOPS.length ? '다음 곳 ›' : '마치기', 'tnext'], ['여기 들어가기', 'tgo'], ['그만 보기', 'tend']]);
    }
    function endTour(msg) { tour = -1; forced = 6; show(msg || TIPS[tip]); idleButtons(); }
    act.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation();
      const a = b.dataset.a;
      if (a.startsWith('pp:')) { location.href = (document.getElementById('page')?.dataset.root || '../') + 'person/index.html#' + a.slice(3); return; }
      if (a === 'next') poke();
      else if (a === 'tour') tourStep(0);
      else if (a === 'tnext') tourStep(tour + 1);
      else if (a === 'tgo') { const k = STOPS[tour]; tour = -1; idleButtons(); go(k); }
      else if (a === 'tend') endTour();
    });
    idleButtons();
    show(REDUCE ? TIPS[0] : '안녕하세요! 저는 길잡이 테오예요. 오늘 중앙홀은 제가 안내해 드릴게요. 「입장하기」를 누르면 문 앞에서 짧은 소개를 들려드리고, 바로 들어가시려면 「그냥 들어가기」를 누르세요. 소리를 켜 두면 더 좋아요!');
    const v = new THREE.Vector3();
    function update(t, dt, cam, busy, goKey) {
      // 그림 판 · 늘 나를 향하고, 숨 쉬듯 아주 조금 오르내리며, 말할 때는 대문을 가리킨다
      card.rotation.y = Math.atan2(camera.position.x - TX, camera.position.z - TZ);
      card.scale.y = 1.3 * (1 + Math.sin(t * 1.8) * 0.006);
      { const dd = Math.hypot(camera.position.x - TX, camera.position.z - TZ); card.material.opacity = Math.max(0, Math.min(1, (dd - 3.2) / 2.2)); card.visible = card.material.opacity > 0.02; } card.position.y = 0.02 + (talking > 0 ? Math.abs(Math.sin(t * 3)) * 0.02 : 0);
      const want = talking > 0 || wave > 0 ? TEX.point : TEX.idle; if (card.material.map !== want) { card.material.map = want; card.material.needsUpdate = true; }
      // 제자리 · 테오는 걷지 않고 대문 앞에 서서, 나를 향해 고개와 몸을 천천히 돌린다
      const speed = 0, rawSp = 0;
      const face = Math.atan2(camera.position.x - TX, camera.position.z - TZ);
      let dr = face - T.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); T.rotation.y += dr * Math.min(1, dt * 2);
      const turnSp_ = 0; turnSp = 0;
      // 걸음 · 다리와 팔을 엇갈려 흔든다
      // 숨 · 가만히 서서 몸이 아주 조금 오르내린다
      for (const L of legs) L.rotation.x *= 0.9; for (const k of knees) k.rotation.x *= 0.9;
      body.position.y = 0.42 + Math.sin(t * 1.8) * 0.006; body.rotation.z = Math.sin(t * 0.7) * 0.015; body.rotation.x = 0;
      head.position.y = 1.22 + Math.sin(t * 1.8) * 0.006;
      // 말하는 동안 · 왼손을 들어 대문 쪽을 가리킨다
      const talk = talking > 0; if (talking > 0) talking -= dt;
      arms[0].rotation.x += ((talk ? -1.1 : 0) - arms[0].rotation.x) * Math.min(1, dt * 4);
      arms[0].rotation.z += ((talk ? -0.5 : 0.12) - arms[0].rotation.z) * Math.min(1, dt * 4);
      const w = 0;
      if (wave > 0) { wave -= dt; arms[1].rotation.set(0, 0, -2.5 + Math.sin(t * 12) * 0.35); }
      else { arms[1].rotation.x += (Math.sin(walkPh) * 0.5 * w - arms[1].rotation.x) * Math.min(1, dt * 12); arms[1].rotation.z += (-0.12 - arms[1].rotation.z) * Math.min(1, dt * 6); arms[1].rotation.y = 0; }
      head.rotation.z = Math.sin(t * 0.9) * 0.05; head.rotation.x = Math.sin(t * 1.3) * 0.03;
      curl.rotation.y = 0.5 + Math.sin(t * 3) * 0.3;
      // 눈 깜빡임
      blinkAt -= dt; const bl = blinkAt < 0 && blinkAt > -0.12; for (const e of eyes) e.scale.y = bl ? 0.12 : 1; if (blinkAt < -0.12) blinkAt = 2.5 + Math.random() * 3;
      // 말 · 가까운 문이 있으면 그 문 이야기, 홀 끝이면 전당 이야기
      if (entered && !wasIn) { wasIn = true; forced = 9; show(TIPS[0]); idleButtons(); }
      if (!entered || tour >= 0) { /* 문 앞이거나 둘러보는 중 · 말은 단추가 바꾼다 */ }
      else if (forced > 0) forced -= dt;
      else if (busy && goKey) show(goKey === 'pantheon' || goKey === 'edu' ? '명예의 전당으로 모실게요. 조용히 문을 열어 볼까요?' : '좋은 선택이에요! 다녀오세요. 저는 여기서 기다릴게요.');
      else {
        const near = DOORS.map(d => [d, Math.abs(d.z - cam.z)]).filter(([, dd]) => dd < 6).sort((a, b) => a[1] - b[1])[0];
        if (near) show(DOOR_MSG[near[0].k]);
        else if (cam.z < ZE + 18) show(TIPS[4]);
        else if (Math.abs(cam.z - MED_Z) < 5) show(TIPS[2]);
        else if (cam.z < ZE + 24) show(TIPS[3]);
        else if (lastMsg !== TIPS[tip]) show(TIPS[tip]);
      }
      // 말풍선 자리 · 머리 위 한 뼘
      v.set(T.position.x, 3.2, T.position.z).project(camera);
      const vis = v.z < 1 && v.x > -1.1 && v.x < 1.1 && v.y > -1 && v.y < 1.2;
      // 테오가 화면 밖에 있으면 말풍선은 왼쪽 아래 구석에서 기다린다
      say.classList.toggle('docked', !vis);
      if (!vis) say.style.transform = `translate(16px, ${Math.max(90, pz.clientHeight - (say.offsetHeight || 120) - 100)}px)`;
      else { const x = (v.x * 0.5 + 0.5) * pz.clientWidth, y = (-v.y * 0.5 + 0.5) * pz.clientHeight; const bw = say.offsetWidth || 320, bh = say.offsetHeight || 120; say.style.transform = `translate(${Math.max(12, Math.min(pz.clientWidth - bw - 12, x + 46)).toFixed(0)}px, ${Math.max(90, Math.min(pz.clientHeight - bh - 100, y - bh * 0.6)).toFixed(0)}px)`; }
    }
    let wasIn = false;
    return { person: (q, id) => { tour = -1; forced = 20; wave = 1.2; show(q ? `「${q.ko}」 ${q.life || ''} · ${q.summary || ''} 인물 사전에서 더 읽을 수 있어요.` : id); buttons([['인물 사전에서 보기', 'pp:' + id], ['다음 이야기 ›', 'next']]); }, explain: name => { const d = EXD[name]; if (!d) return; tour = -1; forced = 18; wave = 1.2; show('「' + d[0] + '」 ' + d[1]); idleButtons(); }, say: (m, f) => { forced = f || 8; show(m); }, talk: s => { talking = s; wave = 1.2; }, update, poke, touring: () => tour >= 0, hover: () => { if (wave <= 0) wave = 0.9; } };
  })();

  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(9, 9);
  function pick() { ray.setFromCamera(pointer, camera); const hit = ray.intersectObjects(PICK, false)[0]; return hit && hit.distance < 60 ? hit.object.userData.k : null; }
  let lastPick = 0;
  function pickHover() { const now = performance.now(); if (now - lastPick < 60) return; lastPick = now; setHover(pick()); }
  const chips = [...pz.querySelectorAll('.pz-chip')];
  function setHover(k) {
    if (k === hover) return; hover = k; canvas.style.cursor = k ? 'pointer' : 'grab'; if (k === 'theo' && typeof GUIDE !== 'undefined') GUIDE.hover();
    chips.forEach(c => c.classList.toggle('hot', c.dataset.go === k || (k === 'edu' && c.dataset.go === 'pantheon')));
  }
  // 문으로 · 문 앞까지 걸어가 몸을 돌리고, 문 안으로 들어서며 그 색으로 물든다
  const fade = document.getElementById('pz-fade');
  let goKey = null;
  function go(k) {
    const s = SPOT[k]; if (!s || busy) return;
    if (!entered) { skipIn(); entered = true; }
    busy = true; goKey = k; setHover(k); markMoved(); look = { x: 0, y: 0 };
    tgt.x = s.x; tgt.z = s.z; tgt.yaw = s.yaw;
    const col = k === 'pantheon' || k === 'edu' ? '#3a2a10' : (DOORS.find(d => d.k === k) || {}).c1 || '#000';
    fade.style.setProperty('--fc', col);
    // 문까지 걸어간 뒤(거리에 따라), 문 안으로 들어서며 그 색으로 물든다
    try { window.Mathesis && window.Mathesis.plazaDoor && window.Mathesis.plazaDoor('open'); } catch (er) { /* 소리 없이 */ }
    const far = Math.hypot(s.x - cam.x, s.z - cam.z), walkMs = REDUCE ? 0 : Math.min(7800, 900 + far / 2.3 * 1000);
    setTimeout(() => { tgt.x = s.into.x; tgt.z = s.into.z; }, walkMs);
    setTimeout(() => { pz.classList.add('leave'); try { window.Mathesis && window.Mathesis.plazaDoor && window.Mathesis.plazaDoor('close'); } catch (er) { /* 소리 없이 */ } }, walkMs + 450);
    setTimeout(() => { location.href = HREF[k] || HREF[k === 'edu' ? 'edu' : k]; }, walkMs + 1700);
  }
  // 아래 단추 · 3D 홀에서는 단추를 누르면 그 문으로 걸어간다
  pz.addEventListener('click', e => {
    const c = e.target.closest('.pz-chip'); const w = e.target.closest('.pz-walk');
    if (c) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopImmediatePropagation(); go(c.dataset.go); }
    else if (w) { e.stopImmediatePropagation(); stepFwd(6 * +w.dataset.walk); }
  }, true);
  addEventListener('pageshow', e => { if (e.persisted) { try { window.Mathesis && window.Mathesis.plazaDoor && window.Mathesis.plazaDoor('back'); } catch (er) { /* 무시 */ } busy = false; goKey = null; pz.classList.remove('leave'); tgt.x = 0; tgt.z = ZMAX; tgt.yaw = 0; cam.x = 0; cam.z = ZMAX; cam.yaw = 0; } });

  // 문짝 · 6m 안으로 다가가면 열리고, 멀어지면 닫힌다 (열릴 때·닫힐 때 소리)
  const sfx = k => { try { window.Mathesis && window.Mathesis.plazaFx && window.Mathesis.plazaFx(k); } catch (e) { /* 소리 없이 */ } };
  function doorsTick(dt) {
    for (const k in DOORLEAF) {
      const D = DOORLEAF[k], near = entered && Math.hypot(cam.x - D.x, cam.z - D.z) < 7.5;
      const target = goKey === k ? 1 : near ? 0.62 : 0;
      if (target > 0.3 && D.want <= 0.3) sfx('open'); if (target < 0.3 && D.want > 0.3 && goKey !== k) setTimeout(() => sfx('close'), 900);
      D.want = target; D.open += (D.want - D.open) * Math.min(1, dt * 1.6);
      for (const L of D.leaves) L.hinge.rotation.y = L.sd < 0 ? D.open * 1.45 : -D.open * 1.45;
    }
  }
  // 발소리 · 걸은 거리 0.8m마다 대리석을 딛는 소리
  let stepAcc = 0, stepSide = 1;
  function stepTick(dist) { stepAcc += dist; if (stepAcc > 0.8) { stepAcc = 0; stepSide = -stepSide; sfx(stepSide > 0 ? 'stepR' : 'stepL'); } }
  // 이름표 · 가리킨 것의 이름
  const tip = document.createElement('div'); tip.className = 'pz-tip'; pz.append(tip);
  function tipName(k) {
    if (!k) return '';
    if (k === 'theo') return '길잡이 테오 · 눌러서 이야기 듣기';
    if (k.startsWith('ex:')) return (EXD[k.slice(3)] || [k.slice(3)])[0] + ' · 눌러서 설명 보기';
    if (k.startsWith('pp:')) { const q = PEOPLE[k.slice(3)]; return (q ? q.ko : k.slice(3)) + ' · 눌러서 소개 보기'; }
    const d = DOORS.find(x => x.k === k); if (d) return d.ko + ' · 눌러서 들어가기';
    return k === 'pantheon' ? '수학자 명예의 전당 · 눌러서 들어가기' : k === 'edu' ? '수학교육 명예의 전당 · 눌러서 들어가기' : '';
  }
  // 전시물 설명 · 테오가 말풍선으로 들려준다
  const EXD = {
    '매듭': ['토러스 매듭', '도넛(토러스) 겉면을 두 번 감고 세 번 돌아 매듭지은 곡선이에요. 잘라 붙이지 않고는 풀 수 없는 매듭을 연구하는 분야가 매듭 이론이고, 위상수학의 한 갈래예요. DNA가 꼬이는 모양을 이해하는 데에도 쓰여요.'],
    '정이십면체': ['정이십면체', '정삼각형 스무 개로 이루어진 입체예요. 모든 면과 꼭짓점이 똑같은 입체(정다면체)는 다섯 가지뿐이라는 것을 고대 그리스 사람들이 증명했고, 플라톤은 이것을 물의 모양이라고 생각했어요. 바이러스 껍질과 축구공에서도 볼 수 있어요.'],
    '해바라기 씨앗': ['황금각 · 해바라기 씨앗', '씨앗을 하나씩 약 137.5°(황금각)씩 돌려 가며 놓으면, 빈틈없이 촘촘한 나선이 저절로 생겨요. 이 나선을 세어 보면 21, 34, 55처럼 피보나치 수가 나타나요.'],
    '뫼비우스 띠': ['뫼비우스 띠', '종이띠를 한 번 꼬아 끝을 붙이면 앞면과 뒷면의 구별이 없는 띠가 돼요. 개미가 띠를 따라 걸으면 선을 넘지 않고도 양쪽을 모두 지나가요. 1858년 뫼비우스와 리스팅이 따로 발견했어요.'],
    '혼천의': ['혼천의', '하늘의 적도, 해가 지나가는 길(황도), 지평선을 고리로 나타낸 천문 기구예요. 조선에서는 1433년 세종 때 만들어 해와 달과 별의 움직임을 재었어요. 가운데 지구를 두고 고리들이 하늘처럼 돌아요. 한국관 「세종의 하늘」 전시실에서 더 볼 수 있어요.'],
    '바닥 문양': ['홀 한가운데의 문양', '정사각형 두 개를 45° 엇갈려 겹친 팔각 별 문양이에요. 가운데 M은 MATHESIS의 첫 글자예요. 이 자리에 서면 양옆의 다섯 문이 모두 보여요.'],
  };
  // ── 안내도 · 오른쪽 위 작은 평면도 (내 자리와 방향, 문과 전당 · 누르면 그리로 간다)
  const MAP = (() => {
    const mw = 120, mh = 250, x0 = -W / 2, z0 = ZE, zz = (Z0 + 9) - ZE;
    const X = x => ((x - x0) / W) * mw, Y = z => ((z - z0) / zz) * mh;
    const box = document.createElement('div'); box.className = 'pz-map'; box.setAttribute('aria-label', '중앙홀 안내도');
    const door = d => `<a href='${HREF[d.k] || '#'}' data-go='${d.k}' title='${d.ko}'><circle cx='${X(d.side * (W / 2 - 0.3)).toFixed(1)}' cy='${Y(d.z).toFixed(1)}' r='6' fill='${d.c2}' stroke='${d.c1}' stroke-width='3'/></a>`;
    box.innerHTML = `<p>안내도</p><svg viewBox='0 0 ${mw} ${mh}' width='${mw}' height='${mh}'>
      <rect x='1' y='1' width='${mw - 2}' height='${Y(Z0) - 1}' rx='4' fill='rgba(255,250,238,.85)' stroke='#8a6a2e'/>
      <rect x='${X(-GW / 2)}' y='${Y(Z0)}' width='${X(GW / 2) - X(-GW / 2)}' height='${mh - Y(Z0) - 2}' fill='rgba(255,250,238,.55)' stroke='#8a6a2e' stroke-dasharray='3 2'/>
      <rect x='${X(-2.3)}' y='4' width='${X(2.3) - X(-2.3)}' height='12' fill='#cdbb94' stroke='#8a6a2e'/>
      <a href='${HREF.pantheon || '#'}' data-go='pantheon' title='수학자 명예의 전당'><rect x='${X(-3)}' y='3' width='${X(3) - X(-3)}' height='14' rx='2' fill='#e8d29a' stroke='#8a6a2e'/></a>
      <a href='${HREF.edu || '#'}' data-go='edu' title='수학교육 명예의 전당'><rect x='${X(7.6)}' y='5' width='${X(10.4) - X(7.6)}' height='10' rx='2' fill='#e8d29a' stroke='#8a6a2e'/></a>
      <circle cx='${X(0)}' cy='${Y(-15.5)}' r='9' fill='none' stroke='#b8954f'/>
      <rect x='${X(-0.3)}' y='${Y(GATE_Z) - 1.5}' width='3' height='3' fill='#6b4a2e'/>
      ${DOORS.map(door).join('')}
      <g id='pz-me'><path d='M0 -9 L5 4 L0 1 L-5 4Z' fill='#c8413a' stroke='#fff' stroke-width='1.2'/></g>
    </svg>`;
    pz.append(box);
    box.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); e.stopPropagation(); if (!entered) skipIn(); go(a.dataset.go); });
    const me = box.querySelector('#pz-me'); let lastU = 0;
    return { update(now) { if (now - lastU < 80) return; lastU = now; me.setAttribute('transform', `translate(${X(cam.x).toFixed(1)} ${Y(cam.z).toFixed(1)}) rotate(${(-cam.yaw * 180 / Math.PI).toFixed(1)})`); } };
  })();

  // ── 그리기
  let raf = 0, seen = true, t0 = performance.now(), last = t0;
  const lerp = (a, b, k) => a + (b - a) * k;
  let walkV = 0;
  function frame(now) {
    const rdt = Math.max(0, Math.min(0.3, (now - last) / 1000)), dt = Math.min(0.05, rdt), t = (now - t0) / 1000; last = now;
    // 문간을 지날 때는 먼저 가운데로 곧게 들어온다 (문짝과 벽에 걸리지 않게)
    let gx = tgt.x, gz = tgt.z, gyaw = tgt.yaw; if (cam.z > GATE_Z - 2 && gz < GATE_Z - 2) { gx = 0; gz = GATE_Z - 2.6; gyaw = 0; }
    // 걸음 · 사람 걸음 빠르기(초속 1.9m, 문으로 갈 때 2.3m)로, 서서히 출발하고 남은 거리에 맞춰 서서히 멈춘다
    { const dx = gx - cam.x, dz = gz - cam.z, d = Math.hypot(dx, dz), vmax = (busy ? 2.3 : 1.9) * (d > 14 ? 1.35 : 1);
      const want = d > 1e-3 ? Math.min(vmax, Math.sqrt(2 * 1.6 * d)) : 0;
      walkV += (want - walkV) * Math.min(1, dt * 2.2);
      const v = Math.min(d, walkV * dt);
      if (d > 1e-4) { cam.x += dx / d * v; cam.z += dz / d * v; stepTick(v); }
      let dy = gyaw - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 1.8); }
    // 시점 · 내 눈 높이에서 앞을 본다 (마우스로 살짝 둘러보기, 걸음마다 아주 조금 흔들림)
    const bob = Math.sin(t * 5.2) * 0.012 * Math.min(1, walkV / 1.5);
    camera.position.set(cam.x, EYE + bob, cam.z);
    camera.rotation.set((busy ? 0 : look.y) * 0.6, cam.yaw + (busy ? 0 : look.x), 0, 'YXZ');
    for (const key in PORTALS) { const u = PORTALS[key].uniforms; u.t.value = t; u.hov.value = lerp(u.hov.value, hover === key ? 1 : 0, 0.12); }
    shaftMat.uniforms.t.value = t;
    for (const o of ARMIL) o.rotation.y += dt * 0.12;
    if (GATE.update(rdt) > 0.6 && !entered) { entered = true; tgt.z = ZMAX; }
    for (const o of SPIN) { o.rotation.y += dt * 0.35; o.rotation.x = Math.sin(t * 0.4) * 0.25; o.position.y = 2.25 + Math.sin(t * 1.1 + o.position.z) * 0.06; }
    if (GUIDE_TALK > 0) { GUIDE.talk(GUIDE_TALK); GUIDE_TALK = 0; }
    GUIDE.update(t, dt, cam, busy, goKey); MAP.update(now);
    for (const s of SWAY) { if (s.kind === 'flag') { s.m.rotation.x = Math.sin(t * 0.5 + s.ph) * 0.025; continue; } if (s.kind === 'sway') s.m.rotation.z = Math.sin(t * 0.6 + s.ph) * 0.03; else s.m.position.y = 3.0 + Math.sin(t * 1.2 + s.ph) * 0.06; }
    doorsTick(dt);
    const p = dgeo.attributes.position.array;
    for (let i = 0; i < NDUST; i++) { p[i * 3 + 1] += dt * 0.05 * dsp[i]; p[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.02; if (p[i * 3 + 1] > H - 1) p[i * 3 + 1] = 0.2; }
    dgeo.attributes.position.needsUpdate = true;
    composer.render(dt);
    raf = requestAnimationFrame(frame);
  }
  const run = () => { cancelAnimationFrame(raf); if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { seen = es[0].isIntersecting; run(); }).observe(pz);
  document.addEventListener('visibilitychange', run);
  canvas.style.cursor = 'grab';
  pz.dataset.state = 'in';
  { const m = /#cam=(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)/.exec(location.hash); if (m) { skipIn(); entered = true; GATE.open(99); cam.x = tgt.x = +m[1]; cam.z = tgt.z = +m[2]; cam.yaw = tgt.yaw = +m[3]; } }
  // 박물관 대문(매표소)으로 들어온 사람은 이미 입장했으므로 청동 대문을 열어 둔다 (3.0)
  try { if (sessionStorage.getItem('mathesis-museum-in') === '1' && stage === 'door') skipIn(); } catch (e) { /* 저장 없이 */ }
  run();
}
