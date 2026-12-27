// MATHESIS 수학박물관 · 입체 안내도 (3.0, three.js)
// 앞이 트인 인형의 집처럼 자른 네 층의 건물 · 층이 위아래로 벌어지며 방마다 소품(극장 좌석, 돔과 기둥, 진열장, 흉상, 서가 …)
// 끌어서 돌리기 · 휠/두 손가락으로 확대 · 방을 누르면 안내 카드, 한 번 더(또는 「들어가기」) 누르면 그 방으로
// WebGL 을 쓸 수 없으면 아무것도 하지 않고 아래의 2D 안내도(SVG)가 그대로 보인다
import * as THREE from '../vendor/three/three.module.min.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { EffectComposer } from '../vendor/three/EffectComposer.js';
import { RenderPass } from '../vendor/three/RenderPass.js';
import { UnrealBloomPass } from '../vendor/three/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three/OutputPass.js';

const box = document.querySelector('.ms-mapbox');
if (box) try { build(); } catch (e) { console.warn('3D 안내도 없이 2D 로', e); document.querySelector('.ms3d')?.remove(); box.classList.remove('has3d'); }

function build() {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ── 방 · 층 · 위치(x0, x1, z0, z1 · 건물은 x −20~20, z −11~11, 앞이 +z)
  const R = [
    { k: 'hall', fl: 3, x: [-20, -10], z: [-11, 11], ko: '수학자 명예의 전당', la: 'PANTHEON MATHEMATICORVM', cap: '주요 수학자의 발자취', href: '../hall/index.html', c: '#8a6424', p: 'busts' },
    { k: 'special', fl: 3, x: [-10, 0], z: [-11, 11], ko: '특별전시관', la: 'EXPOSITIO MENSIS', cap: '매달 바뀌는 기획전', href: '../special/index.html', c: '#7a2a4c', p: 'special' },
    { k: 'eduhall', fl: 3, x: [0, 10], z: [-11, 11], ko: '수학교육 명예의 전당', la: 'PANTHEON MAGISTRORVM', cap: '가르친 사람들의 연구와 삶', href: '../eduhall/index.html', c: '#3c5486', p: 'busts2' },
    { k: 'journal', fl: 3, x: [10, 20], z: [-11, 11], ko: '열람실', la: 'BIBLIOTHECA · ANNALES', cap: '매달 1일 펴내는 수학사 저널', href: '../journal/index.html', c: '#6a5030', p: 'reading' },
    { k: 'korea', fl: 2, x: [-20, -10], z: [-11, 0], ko: '한국관', la: 'KOREA', cap: '삼국의 산학에서 필즈상까지', href: '../halls/korea/index.html', c: '#2b4a86', p: 'gallery', h: 1 },
    { k: 'east-asia', fl: 2, x: [-10, 0], z: [-11, 0], ko: '동아시아관', la: 'EAST ASIA', cap: '중국의 산학과 일본의 와산', href: '../halls/east-asia/index.html', c: '#8a3a22', p: 'gallery', h: 1 },
    { k: 'islam', fl: 2, x: [0, 10], z: [-11, 0], ko: '이슬람·아랍관', la: 'ISLAMIC WORLD', cap: '지혜의 집과 대수의 탄생', href: '../halls/islam/index.html', c: '#1d6a62', p: 'gallery', h: 1 },
    { k: 'india', fl: 2, x: [10, 20], z: [-11, 0], ko: '인도관', la: 'INDIA', cap: '제단의 줄에서 끝없는 급수까지', href: '../halls/india/index.html', c: '#9a3a26', p: 'gallery', h: 1 },
    { k: 'orient', fl: 2, x: [-20, -10], z: [0, 11], ko: '고대 오리엔트관', la: 'NEAR EAST', cap: '점토판과 파피루스의 계산', href: '../halls/orient/index.html', c: '#8a6a30', p: 'gallery', h: 1 },
    { k: 'africa', fl: 2, x: [-10, 0], z: [0, 11], ko: '아프리카관', la: 'AFRICA', cap: '알렉산드리아에서 소나의 선까지', href: '../halls/africa/index.html', c: '#8a5222', p: 'gallery', h: 1 },
    { k: 'americas', fl: 2, x: [0, 10], z: [0, 11], ko: '고대 아메리카관', la: 'AMERICAS', cap: '점과 매듭으로 읽는 시간', href: '../halls/americas/index.html', c: '#2a6a44', p: 'gallery', h: 1 },
    { k: 'silk-road', fl: 2, x: [10, 20], z: [0, 11], ko: '지식의 길', la: 'ROADS OF KNOWLEDGE', cap: '숫자와 책이 건너간 길', href: '../halls/silk-road/index.html', c: '#5a4a86', p: 'gallery', h: 1 },
    { k: 'stories', fl: 1, x: [-20, -8], z: [-11, 11], ko: '수학사 극장', la: 'THEATRVM HISTORIAE', cap: '30편의 이야기와 내레이션', href: '../stories/index.html', c: '#8a1a30', p: 'theater' },
    { k: 'plaza', fl: 1, x: [-8, 8], z: [-11, 11], ko: '중앙홀 · 아트리움', la: 'ATRIVM', cap: '유리 지붕 아래 3D 홀 · 모든 문이 모이는 곳', href: '../plaza/index.html', c: '#9a8048', p: 'atrium' },
    { k: 'paradox', fl: 1, x: [8, 20], z: [-11, 11], ko: 'Paradox Lab', la: 'LABORATORIVM PARADOXORVM', cap: '30가지 역설과 확률 퍼즐', href: '../paradox/index.html', c: '#16566a', p: 'paradox' },
    { k: 'handson', fl: 0, x: [-20, -6.67], z: [-11, 11], ko: '체험관', la: 'OFFICINA MATHEMATICA', cap: '손으로 해 보는 수학', href: '../handson/index.html', c: '#3a6a34', p: 'workshop' },
    { k: 'listen', fl: 0, x: [-6.67, 6.67], z: [-11, 11], ko: '음악감상실', la: 'AVDITORIVM', cap: 'MATHESIS의 노래 · 앨범 다섯 장', href: '../listen/index.html', c: '#3e2c7a', p: 'listen' },
    { k: 'books', fl: 0, x: [6.67, 20], z: [-11, 11], ko: '전집 서가', la: 'BIBLIOTHECA MVNDI', cap: '세계 수학관 전집 아홉 권', href: '../books/omnibus/index.html', c: '#5a4228', p: 'books' },
  ];
  const FLN = ['B1', '1F', '2F', '3F'], FLNAME = ['체험 · 음악 · 서가', '중앙홀 · 극장', '상설전시관 · 세계 수학관', '명예의 전당 · 기획전'];
  const BASE = [-5.4, 0, 5.4, 10.8], WALLH = 3.6, GAP = 5.4;
  let visits = {}; try { visits = JSON.parse(localStorage.getItem('mathesis-museum') || '{}') || {}; } catch (e) { visits = {}; }

  // ── 화면 틀 · 캔버스, 이름표 층, 층 단추, 안내 카드
  const wrap = document.createElement('div'); wrap.className = 'ms3d';
  wrap.innerHTML = `<canvas aria-label='MATHESIS 수학박물관 입체 안내도' role='img'></canvas><div class='m3-labels'></div>
    <div class='m3-floors' role='group' aria-label='층 고르기'><button type='button' data-f='-1' class='on'>전체</button>${[3, 2, 1, 0].map(f => `<button type='button' data-f='${f}'>${FLN[f]}</button>`).join('')}</div>
    <p class='m3-hint'>끌어서 돌리기 · 휠로 확대 · 방을 누르면 안내</p>
    <div class='m3-card' hidden><button type='button' class='m3-x' aria-label='닫기'>×</button><p class='m3-fl'></p><b></b><em></em><span></span><a class='m3-go' href='#'>들어가기 →</a></div>`;
  box.querySelector('.hl-k').after(wrap); box.classList.add('has3d');
  const canvas = wrap.querySelector('canvas'), labels = wrap.querySelector('.m3-labels'), card = wrap.querySelector('.m3-card');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#110d08'); scene.fog = new THREE.Fog('#110d08', 90, 190);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 500);

  // 빛 · 따뜻한 주광(그림자) + 하늘빛 + 푸른 역광
  scene.add(new THREE.HemisphereLight('#fff1d6', '#2a1e12', 0.55));
  const sun = new THREE.DirectionalLight('#ffe2b0', 1.6); sun.position.set(28, 46, 36); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 10, far: 120 }); sun.shadow.bias = -0.0004; scene.add(sun);
  const rim = new THREE.DirectionalLight('#9fb6ff', 0.5); rim.position.set(-30, 20, -40); scene.add(rim);

  // ── 재료
  const allMats = [];
  const M = (o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.55, metalness: 0.1 }, o)); allMats.push(m); return m; };
  const tint = (c, k) => new THREE.Color(c).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k));
  const GOLD = () => M({ color: '#d9b467', metalness: 0.95, roughness: 0.28 });
  const MARBLE = () => M({ color: '#e9e2d4', roughness: 0.35 });
  const GLASS = () => { const m = new THREE.MeshPhysicalMaterial({ color: '#dff0ff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false }); allMats.push(m); return m; };
  const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const SPIN = [];   // 천천히 도는 소품

  // 글자 그림 (현판·프리즈)
  function textTex(txt, w, h, font, fg, bg) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  // ── 층
  const floors = [0, 1, 2, 3].map(f => {
    const g = new THREE.Group(); g.position.y = BASE[f]; scene.add(g);
    const slab = mesh(B(41, 0.6, 23), M({ color: f === 0 ? '#2a2420' : '#3a3128', roughness: 0.4 }), 0, 0, 0); slab.castShadow = true; g.add(slab);
    const trim = new THREE.LineSegments(new THREE.EdgesGeometry(B(41.02, 0.62, 23.02)), new THREE.LineBasicMaterial({ color: '#c9a24e', transparent: true, opacity: 0.9 })); g.add(trim); allMats.push(trim.material);
    const front = mesh(B(41, 0.18, 0.12), GOLD(), 0, 0.2, 11.56, false); g.add(front);
    return { g, f, rooms: [], fade: 1, want: 1 };
  });

  // ── 소품
  const P = {
    theater(g, w, d, c) {
      const scr = mesh(new THREE.PlaneGeometry(w * 0.72, 2.5), M({ color: '#2a1408', emissive: '#f2c97d', emissiveIntensity: 0.9 }), 0, 2, -d / 2 + 0.4, false); g.add(scr);
      const frame = mesh(B(w * 0.78, 3, 0.2), GOLD(), 0, 2.4, -d / 2 + 0.25); g.add(frame);
      const seat = M({ color: '#9a1a2c', roughness: 0.7 });
      for (let r = 0; r < 5; r++) for (let s = -3; s <= 3; s++) { const o = mesh(B(1.1, 0.55 + r * 0.06, 0.9), seat, s * 1.5, 0.6 + r * 0.03, -2.5 + r * 2.2); g.add(o); }
      const curtain = M({ color: '#6a0f1e', roughness: 0.9 });
      g.add(mesh(B(1, 3.6, 0.3), curtain, -w * 0.42, 2.1, -d / 2 + 0.5), mesh(B(1, 3.6, 0.3), curtain, w * 0.42, 2.1, -d / 2 + 0.5));
    },
    atrium(g, w, d) {
      g.add(mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.06, 64), M({ color: '#f1e3c0', roughness: 0.3, metalness: 0.2 }), 0, 0.36, 0, false));
      const star = mesh(new THREE.TorusGeometry(3.4, 0.1, 8, 64), GOLD(), 0, 0.42, 0, false); star.rotation.x = Math.PI / 2; g.add(star);
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.2, 20), MARBLE(), Math.cos(a) * 5.4, 2.4, Math.sin(a) * 5.4)); g.add(mesh(B(0.95, 0.3, 0.95), GOLD(), Math.cos(a) * 5.4, 4.55, Math.sin(a) * 5.4)); }
      const dome = mesh(new THREE.SphereGeometry(5.9, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), GLASS(), 0, 4.7, 0, false); g.add(dome);
      const ribs = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(5.92, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 1), new THREE.LineBasicMaterial({ color: '#e9cf8c', transparent: true, opacity: 0.7 })); ribs.position.y = 4.7; g.add(ribs); allMats.push(ribs.material);
      const orb = mesh(new THREE.IcosahedronGeometry(0.8, 1), M({ color: '#fff3d0', emissive: '#ffd98a', emissiveIntensity: 0.8, flatShading: true }), 0, 2.2, 0); g.add(orb); SPIN.push([orb, 0.4]);
      g.add(mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.3, 24), MARBLE(), 0, 1, 0));
    },
    paradox(g, w, d, c) {
      const m = M({ color: '#7fe3d6', emissive: '#2fb5a6', emissiveIntensity: 0.6, metalness: 0.3 });
      const pen = new THREE.Group(); const L = 3.2;
      [[0, 0, 0, 'x'], [L, 0, 0, 'z'], [L, 0, L, 'y']].forEach(([x, y, z, ax]) => { const o = mesh(ax === 'x' ? B(L, 0.7, 0.7) : ax === 'z' ? B(0.7, 0.7, L) : B(0.7, L, 0.7), m, x + (ax === 'x' ? L / 2 : 0), y + (ax === 'y' ? -L / 2 : 0), z + (ax === 'z' ? L / 2 : 0)); pen.add(o); });
      pen.position.set(-2.2, 3.4, -2.6); pen.rotation.set(0.6, 0.78, 0); g.add(pen); SPIN.push([pen, 0.15]);
      const knot = mesh(new THREE.TorusKnotGeometry(1, 0.28, 120, 16, 2, 3), M({ color: '#e9cf8c', metalness: 0.9, roughness: 0.25 }), 2.2, 2.4, 2.6); g.add(knot); SPIN.push([knot, 0.5]);
      g.add(mesh(new THREE.CylinderGeometry(1.2, 1.4, 1, 24), MARBLE(), 2.2, 0.8, 2.6));
      const tile = M({ color: '#123d4a', emissive: '#0d5a66', emissiveIntensity: 0.4 });
      for (let k = 0; k < 6; k++) g.add(mesh(B(1.3, 0.05, 1.3), tile, -4 + (k % 3) * 1.5, 0.4, 3 + Math.floor(k / 3) * 1.5, false));
    },
    workshop(g, w, d) {
      const wood = M({ color: '#8a5a32', roughness: 0.7 });
      [[-3.2, -3.5], [3.2, -3.5], [0, 3.2]].forEach(([x, z]) => {
        g.add(mesh(B(4.2, 0.2, 2.2), wood, x, 1.5, z)); [[-1.9, -0.9], [1.9, -0.9], [-1.9, 0.9], [1.9, 0.9]].forEach(([a, b]) => g.add(mesh(B(0.15, 1.1, 0.15), wood, x + a, 0.9, z + b)));
        for (let s = 0; s < 7; s++) g.add(mesh(B(0.08, 0.08, 1.4), M({ color: s % 2 ? '#e9cf8c' : '#c0392b' }), x - 1.4 + s * 0.45, 1.66, z));
      });
      const blocks = ['#e2533b', '#3a7bd5', '#e9c46a', '#2a9d8f'];
      for (let k = 0; k < 8; k++) g.add(mesh(B(0.5, 0.5, 0.5), M({ color: blocks[k % 4] }), -4 + (k % 4) * 0.6, 0.62 + Math.floor(k / 4) * 0.5, 6.5));
    },
    listen(g, w, d) {
      g.add(mesh(B(3.6, 1.4, 2.6), M({ color: '#3a2a1a', roughness: 0.5 }), 0, 1.05, -1));
      const disc = mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 64), M({ color: '#0d0d12', metalness: 0.4, roughness: 0.25 }), -0.3, 1.8, -1); g.add(disc); SPIN.push([disc, 1.2, 'y']);
      g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 32), M({ color: '#e9c46a', emissive: '#e9c46a', emissiveIntensity: 0.4 }), -0.3, 1.86, -1));
      [[-5, -7], [5, -7]].forEach(([x, z]) => { g.add(mesh(B(1.6, 3.4, 1.4), M({ color: '#2a1d14' }), x, 2, z)); [2.8, 1.5].forEach((y, j) => { const cone = mesh(new THREE.CylinderGeometry(0.5 - j * 0.15, 0.5 - j * 0.15, 0.1, 24), M({ color: '#b8913d', metalness: 0.6 }), x, y, z + 0.72, false); cone.rotation.x = Math.PI / 2; g.add(cone); }); });
      const sofa = M({ color: '#4a2a6a', roughness: 0.85 });
      [-3, 3].forEach(x => { g.add(mesh(B(3.2, 0.8, 1.4), sofa, x, 0.8, 5)); g.add(mesh(B(3.2, 1.2, 0.4), sofa, x, 1.3, 5.6)); });
      const notes = mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 24), M({ color: '#e9c46a', emissive: '#e9c46a', emissiveIntensity: 1.2 }), 2.5, 3.4, -1); g.add(notes); SPIN.push([notes, 0.8]);
    },
    books(g, w, d) {
      const shelf = M({ color: '#5a3a1e', roughness: 0.7 }), cols = ['#8a2a2a', '#2a4a7a', '#2a6a4a', '#7a6a2a', '#5a2a6a', '#c9a24e', '#1d3f63', '#7a3a1a'];
      [-4, 0, 4].forEach((x, si) => {
        g.add(mesh(B(3.6, 4, 0.9), shelf, x, 2.3, -d / 2 + 1.2));
        for (let r = 0; r < 4; r++) for (let b = 0; b < 9; b++) g.add(mesh(B(0.3, 0.75, 0.6), M({ color: cols[(b + r + si) % 8], roughness: 0.6 }), x - 1.5 + b * 0.37, 0.9 + r * 0.95, -d / 2 + 1.5, false));
      });
      g.add(mesh(B(5, 1.2, 2.4), shelf, 0, 0.95, 3)); const open = mesh(B(1.6, 0.08, 1.1), M({ color: '#f4ead2' }), 0, 1.6, 3); g.add(open);
      const lamp = mesh(new THREE.SphereGeometry(0.25, 16, 12), M({ color: '#fff3d0', emissive: '#ffd98a', emissiveIntensity: 2 }), 1.8, 2.2, 3); g.add(lamp);
    },
    busts(g, w, d, c, blue) {
      const bust = blue ? M({ color: '#e8eef6', roughness: 0.3 }) : GOLD();
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x = -2.6 + k * 2.6, z = -4.5 + r * 6; g.add(mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.6, 24), MARBLE(), x, 1.15, z)); g.add(mesh(new THREE.SphereGeometry(0.48, 24, 18), bust, x, 2.35, z)); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.45, 20), bust, x, 1.98, z)); }
      const rug = mesh(B(2.4, 0.04, d - 4), M({ color: blue ? '#2a3a6a' : '#7a1a26', roughness: 0.9 }), 0, 0.38, 0.5, false); g.add(rug);
    },
    busts2(g, w, d, c) { P.busts(g, w, d, c, true); },
    special(g, w, d) {
      const zero = mesh(new THREE.TorusGeometry(1.4, 0.32, 20, 64), M({ color: '#f0c27a', metalness: 0.95, roughness: 0.2, emissive: '#a06a20', emissiveIntensity: 0.25 }), 0, 3, 0); g.add(zero); SPIN.push([zero, 0.35, 'y']);
      g.add(mesh(new THREE.CylinderGeometry(1, 1.2, 1.3, 32), MARBLE(), 0, 1, 0));
      for (let k = -1; k <= 1; k++) { g.add(mesh(B(2.2, 1.6, 0.12), GOLD(), k * 2.9, 2.6, -d / 2 + 0.4)); g.add(mesh(new THREE.PlaneGeometry(1.9, 1.3), M({ color: '#3a1a2a', emissive: ['#c0502a', '#2a6ac0', '#c0a02a'][k + 1], emissiveIntensity: 0.55 }), k * 2.9, 2.6, -d / 2 + 0.48, false)); }
    },
    reading(g, w, d) {
      const wood = M({ color: '#6a4424', roughness: 0.6 });
      [-3, 3].forEach(z => { g.add(mesh(B(5, 0.2, 1.8), wood, 0, 1.4, z)); g.add(mesh(B(4.6, 1.1, 0.2), wood, 0, 0.85, z)); g.add(mesh(new THREE.SphereGeometry(0.22, 12, 10), M({ color: '#fff3d0', emissive: '#ffd98a', emissiveIntensity: 2 }), 1.6, 2.1, z)); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), GOLD(), 1.6, 1.8, z)); g.add(mesh(B(0.9, 0.06, 1.2), M({ color: '#f4ead2' }), -1, 1.54, z)); });
      g.add(mesh(B(w - 1.4, 4, 0.8), wood, 0, 2.3, -d / 2 + 1));
    },
    gallery(g, w, d, c, k) {
      const done = visits[k] && visits[k].t && visits[k].r.length >= visits[k].t;
      [-2.2, 2.2].forEach((x, j) => {
        g.add(mesh(B(1.5, 1.1, 1.5), M({ color: '#1d1a17', roughness: 0.6 }), x, 0.9, -0.6));
        g.add(mesh(B(1.4, 1.4, 1.4), GLASS(), x, 2.15, -0.6, false));
        const gem = mesh(j ? new THREE.OctahedronGeometry(0.42) : new THREE.TorusGeometry(0.35, 0.12, 12, 32), M({ color: tint(c, 0.4), emissive: c, emissiveIntensity: 0.9, metalness: 0.4 }), x, 2.1, -0.6); g.add(gem); SPIN.push([gem, 0.6 + j * 0.3]);
      });
      const ban = mesh(new THREE.PlaneGeometry(1.4, 3), M({ color: c, emissive: c, emissiveIntensity: 0.25, side: THREE.DoubleSide }), 0, 2.6, -d / 2 + 0.42, false); g.add(ban);
      if (done) { const star = mesh(new THREE.TorusGeometry(0.6, 0.12, 10, 32), M({ color: '#e2533b', emissive: '#e2533b', emissiveIntensity: 1 }), 0, 4.4, 0); g.add(star); SPIN.push([star, 0.6, 'y']); }
    },
  };

  // ── 방 만들기
  const HIT = [];
  R.forEach(r => {
    const F = floors[r.fl], w = r.x[1] - r.x[0], d = r.z[1] - r.z[0], cx = (r.x[0] + r.x[1]) / 2, cz = (r.z[0] + r.z[1]) / 2, H = r.h ? 3.6 : WALLH;
    const g = new THREE.Group(); g.position.set(cx, 0.3, cz); F.g.add(g);
    const tileM = M({ color: tint(r.c, -0.35), emissive: r.c, emissiveIntensity: 0.18, roughness: 0.35, metalness: 0.15 });
    g.add(mesh(B(w - 0.3, 0.12, d - 0.3), tileM, 0, 0.06, 0, false));
    const wallM = M({ color: tint(r.c, -0.15), roughness: 0.85 });
    g.add(mesh(B(w - 0.3, H, 0.25), wallM, 0, H / 2, -d / 2 + 0.15));                      // 뒷벽
    g.add(mesh(B(0.22, H, d - 0.3), wallM, -w / 2 + 0.11, H / 2, 0));                       // 왼벽
    if (r.x[1] >= 19.9) g.add(mesh(B(0.22, H, d - 0.3), wallM, w / 2 - 0.11, H / 2, 0));    // 건물 오른쪽 끝벽
    g.add(mesh(B(w - 0.3, 0.16, 0.3), GOLD(), 0, H, -d / 2 + 0.15, false));                  // 몰딩
    (P[r.p] || (() => { }))(g, w, d, r.c, r.k);
    const hit = new THREE.Mesh(B(w - 0.4, H, d - 0.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = H / 2; hit.userData.r = r; g.add(hit); HIT.push(hit);
    r.g = g; r.F = F; r.tileM = tileM; r.anchor = new THREE.Vector3(0, H + 0.9, r.h ? 0 : 2); r.lift = 0; r.want = 0; F.rooms.push(r);
  });

  // ── 지붕 · 박공(금빛 선) + 프리즈 「MVSEVM · MATHESIS」 + 맨 위층 앞 기둥
  const roof = new THREE.Group(); floors[3].g.add(roof);
  const RH = 4.2, rY = WALLH + 0.6;
  const rp = [[-21, rY, 12], [21, rY, 12], [0, rY + RH, 12], [-21, rY, -12], [21, rY, -12], [0, rY + RH, -12]].map(v => new THREE.Vector3(...v));
  const lines = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [2, 5], [0, 3], [1, 4]];
  const lg = new THREE.BufferGeometry().setFromPoints(lines.flatMap(([a, b]) => [rp[a], rp[b]]));
  const roofLine = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#c9a24e', transparent: true, opacity: 0.8 })); roof.add(roofLine); allMats.push(roofLine.material);
  const ped = new THREE.Shape(); ped.moveTo(-21, 0); ped.lineTo(21, 0); ped.lineTo(0, RH); ped.lineTo(-21, 0);
  const pedM = M({ color: '#c9a24e', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const pedMesh = new THREE.Mesh(new THREE.ShapeGeometry(ped), pedM); pedMesh.position.set(0, rY, 12); roof.add(pedMesh);
  const fr = new THREE.Mesh(B(42, 1.2, 0.5), [M({ color: '#1d160d' }), M({ color: '#1d160d' }), M({ color: '#1d160d' }), M({ color: '#1d160d' }), M({ map: textTex('M V S E V M  ·  M A T H E S I S', 2048, 96, '600 54px "STIX Two Text", "Times New Roman", serif', '#e9cf8c', '#1d160d'), emissive: '#3a2a10', emissiveIntensity: 0.4 }), M({ color: '#1d160d' })]);
  fr.position.set(0, WALLH + 0.3, 11.7); roof.add(fr);
  const oc = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 10, 40), GOLD()); oc.position.set(0, rY + RH * 0.45, 12.05); roof.add(oc);
  // 1층 앞 기둥 넷 · 입구 계단 · 「지금 여기」 핀
  [-20.2, -8, 8, 20.2].forEach(x => { const col = mesh(new THREE.CylinderGeometry(0.45, 0.5, WALLH + 0.2, 24), MARBLE(), x, WALLH / 2 + 0.4, 11.4); floors[1].g.add(col); floors[1].g.add(mesh(B(1.3, 0.35, 1.3), GOLD(), x, WALLH + 0.5, 11.4)); });
  for (let s = 0; s < 3; s++) floors[1].g.add(mesh(B(10 - s * 1.2, 0.3, 1.2), MARBLE(), 0, -0.25 - s * 0.3 + 0.3, 12.2 + s * 1.1 - 0.4));
  const pin = new THREE.Group(); const pinM = M({ color: '#ff5a3c', emissive: '#ff3a1c', emissiveIntensity: 1.4 });
  const cone = mesh(new THREE.ConeGeometry(0.5, 1.2, 24), pinM, 0, 0.6, 0); cone.rotation.x = Math.PI; pin.add(cone, mesh(new THREE.SphereGeometry(0.55, 20, 16), pinM, 0, 1.4, 0));
  pin.position.set(0, 0.6, 14.4); floors[1].g.add(pin);
  // 땅 · 반투명 유리 바닥과 격자 (지하층이 비쳐 보이게)
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ color: '#2a2016', transparent: true, opacity: 0.55, roughness: 0.9, depthWrite: false })); ground.rotation.x = -Math.PI / 2; ground.position.y = -2.4; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(180, 60, '#5a4628', '#2e2416'); grid.position.y = -2.38; grid.material.transparent = true; grid.material.opacity = 0.45; scene.add(grid);

  // ── 이름표 (HTML · 또렷한 글자)
  R.forEach(r => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'm3-lab' + (r.h ? ' sm' : ''); b.innerHTML = `<b>${esc(r.ko)}</b>${r.h ? '' : `<small>${FLN[r.fl]}</small>`}`;
    if (r.h && visits[r.k] && visits[r.k].t && visits[r.k].r.length >= visits[r.k].t) b.classList.add('done');
    b.addEventListener('click', e => { e.stopPropagation(); pick(r); }); labels.appendChild(b); r.lab = b;
  });
  const flLabs = floors.map(F => { const s = document.createElement('span'); s.className = 'm3-flab'; s.innerHTML = `<b>${FLN[F.f]}</b>${FLNAME[F.f]}`; labels.appendChild(s); return s; });
  const pinLab = document.createElement('span'); pinLab.className = 'm3-pin'; pinLab.textContent = '지금 여기 · 입구'; labels.appendChild(pinLab);

  // ── 고르기 · 안내 카드
  let sel = null, hover = null;
  function pick(r) {
    if (sel === r) { location.href = r.href; return; }
    sel = r; R.forEach(x => x.lab.classList.toggle('sel', x === r));
    card.hidden = false; card.querySelector('.m3-fl').textContent = `${FLN[r.fl]} · ${FLNAME[r.fl]}`;
    card.querySelector('b').textContent = r.ko; card.querySelector('em').textContent = r.la; card.querySelector('span').textContent = r.cap;
    const go = card.querySelector('.m3-go'); go.href = r.href; go.textContent = `${r.ko} 들어가기 →`;
  }
  card.querySelector('.m3-x').addEventListener('click', () => { card.hidden = true; sel = null; R.forEach(x => x.lab.classList.remove('sel')); });

  // ── 층 고르기 · 고른 층만 또렷하고 나머지는 흐려지며, 카메라가 그 층으로
  let focus = -1;
  wrap.querySelector('.m3-floors').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return; focus = +b.dataset.f;
    wrap.querySelectorAll('.m3-floors button').forEach(x => x.classList.toggle('on', x === b));
    floors.forEach(F => { F.want = focus < 0 || F.f === focus ? 1 : 0.12; }); idleT = 0;
  });

  // ── 카메라 · 끌어서 돌리기, 휠/두 손가락 확대, 가만히 두면 천천히 좌우로
  let yaw = 0.55, pitch = 0.3, rad = 150, ty = 9, tYaw = yaw, tPitch = pitch, tRad = 94, tTy = 9, idleT = 0, gap = 0;
  const ptrs = new Map(); let dragged = false, pinch0 = 0, rad0 = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); dragged = false; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); rad0 = tRad; } });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) { hoverAt(e); return; }
    if (ptrs.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptrs.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) tRad = Math.min(170, Math.max(45, rad0 * pinch0 / dd)); dragged = true; return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (Math.abs(e.clientX - p.x0) + Math.abs(e.clientY - p.y0) > 5) dragged = true;
    tYaw -= dx * 0.0065; tPitch = Math.min(1.15, Math.max(0.08, tPitch + dy * 0.004)); idleT = 0;
  });
  const up = e => { const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (p && !dragged && e.type === 'pointerup') { const r = rayAt(e); if (r) pick(r); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { hover = null; canvas.style.cursor = 'grab'; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); tRad = Math.min(170, Math.max(45, tRad * (1 + e.deltaY * 0.0012))); idleT = 0; }, { passive: false });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function rayAt(e) {
    const rc = canvas.getBoundingClientRect(); ndc.set((e.clientX - rc.left) / rc.width * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hs = ray.intersectObjects(HIT.filter(h => h.userData.r.F.fade > 0.5), false);
    return hs.length ? hs[0].object.userData.r : null;
  }
  function hoverAt(e) { if (e.pointerType !== 'mouse') return; const r = rayAt(e); hover = r; canvas.style.cursor = r ? 'pointer' : 'grab'; }

  // ── 크기
  let W = 0, Hh = 0;
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.45, 0.92); composer.addPass(bloom); composer.addPass(new OutputPass());
  function size() { const r = wrap.getBoundingClientRect(); W = Math.max(1, r.width | 0); Hh = Math.max(1, r.height | 0); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); camera.aspect = W / Hh; camera.updateProjectionMatrix(); if (W < 640) tRad = Math.max(tRad, 150); }
  new ResizeObserver(size).observe(wrap); size();

  // ── 그리기
  const v = new THREE.Vector3(); let last = performance.now(), t = 0, run = false, raf = 0;
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += dt; idleT += dt;
    gap += (GAP - gap) * Math.min(1, dt * (REDUCE ? 99 : 1.1));
    if (!REDUCE && idleT > 4 && !ptrs.size) tYaw += Math.sin(t * 0.15) * dt * 0.06;
    const fy = focus < 0 ? 9 : BASE[focus] + (focus - 1) * gap + 2;
    tTy = fy; const k = Math.min(1, dt * 3.2);
    yaw += (tYaw - yaw) * k; pitch += (tPitch - pitch) * k; rad += ((focus < 0 ? tRad : Math.min(tRad, 70)) - rad) * k * 0.7; ty += (tTy - ty) * k;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * rad, ty + Math.sin(pitch) * rad, Math.cos(yaw) * Math.cos(pitch) * rad); camera.lookAt(0, ty, 0);
    floors.forEach(F => {
      F.g.position.y = BASE[F.f] + (F.f - 1) * gap;
      F.fade += (F.want - F.fade) * Math.min(1, dt * 4);
      F.g.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) { if (Array.isArray(m)) m.forEach(x => { x.transparent = true; x.opacity = F.fade; }); return; } if (m.visible === false) return; if (m.userData.base == null) m.userData.base = m.opacity; m.transparent = m.userData.base < 1 || F.fade < 0.99; m.opacity = m.userData.base * F.fade; });
    });
    R.forEach(r => { r.want = (hover === r || sel === r) ? 1 : 0; r.lift += (r.want - r.lift) * Math.min(1, dt * 6); r.g.position.y = 0.3 + r.lift * 0.45; r.tileM.emissiveIntensity = 0.18 + r.lift * 0.7; });
    SPIN.forEach(([o, s, ax]) => { if (!REDUCE) { if (ax === 'y') o.rotation.y += dt * s; else { o.rotation.y += dt * s; o.rotation.x += dt * s * 0.4; } } });
    pin.position.y = 0.6 + Math.sin(t * 2.4) * 0.25;
    composer.render();
    // 이름표 자리
    scene.updateMatrixWorld();
    R.forEach(r => { v.copy(r.anchor).applyMatrix4(r.g.matrixWorld).project(camera); const vis = v.z < 1 && r.F.fade > 0.4 && (!r.h || focus === 2 || hover === r || sel === r); place(r.lab, v, vis, r.F.fade); r.lab.classList.toggle('hov', hover === r); });
    floors.forEach((F, i) => { v.set(-21.5, 0.4, 11.5).applyMatrix4(F.g.matrixWorld).project(camera); place(flLabs[i], v, v.z < 1, Math.max(0.35, F.fade)); });
    v.set(0, 2.4, 0).applyMatrix4(pin.matrixWorld).project(camera); place(pinLab, v, v.z < 1 && floors[1].fade > 0.4, 1);
    if (run) raf = requestAnimationFrame(frame);
  }
  function place(el, p, vis, op) { el.style.display = vis ? '' : 'none'; if (!vis) return; el.style.transform = `translate(${((p.x + 1) / 2 * W).toFixed(1)}px, ${((1 - p.y) / 2 * Hh).toFixed(1)}px) translate(-50%, -100%)`; el.style.opacity = op.toFixed(2); }
  const start = () => { if (run) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(es => { es[0].isIntersecting && !document.hidden ? start() : stop(); }).observe(wrap);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (wrap.getBoundingClientRect().bottom > 0 && start()); });
  if (REDUCE) gap = GAP;
  start();
}
