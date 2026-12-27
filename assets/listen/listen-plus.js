// 오디오 감상실 · 더하기 — 가사 속 수학 카드, 재생 방식(반복·섞기), 이어 듣기, 가사 전체 보기(누르면 이동)
(() => {
  'use strict';
  const API = window.ListenAPI; if (!API) return;
  const { audio, SONGS } = API, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const P = (window.Mathesis && window.Mathesis.root || '../') + 'person/index.html#';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const MM = () => window.MathesisMath;
  const tx = s => (MM() && MM().ready() ? MM().mix(s) : s.replace(/\$/g, ''));

  // ── 가사 속 수학 · 가사 한 줄(match)이 불릴 때 카드가 떠오른다
  const MATH = {
    stars: [
      ['바닷가 도시에', '히파티아', '알렉산드리아의 수학자이자 철학자. 디오판토스와 아폴로니오스의 책에 해설을 쓰고 가르쳤다고 전합니다.', 'hypatia'],
      ['스무 살 소년의', '갈루아의 마지막 밤', '1832년 결투 전날 밤, 갈루아는 방정식과 군(群)에 관한 생각을 편지에 급히 적어 남겼습니다. 스무 살이었습니다.', 'galois'],
      ['히파티아, 갈루아', '에이다와 튜링', '에이다 러브레이스는 1843년 해석 기관으로 베르누이 수를 구하는 절차를 적어 「첫 프로그램」으로 불리고, 튜링은 계산이란 무엇인지를 수학으로 정의했습니다.', 'turing'],
    ],
    dawn: [
      ['누군가 일곱 개의 문', '밀레니엄 7대 난제', '2000년 클레이 수학연구소가 고른 일곱 문제. 하나를 풀 때마다 상금 100만 달러가 걸렸습니다.', '../millennium/index.html'],
      ['끝없이 흐르는 물결', '나비에–스토크스 방정식', '물과 공기의 흐름을 적은 방정식. 매끄러운 해가 언제나 존재하는지가 아직 풀리지 않았습니다.', '../millennium/index.html'],
      ['흩어진 별처럼 놓인 수들', '리만 가설', '소수가 놓인 방식은 제타 함수의 영점이 한 직선 $\\mathrm{Re}(s) = \\frac{1}{2}$ 위에 있는지와 이어져 있습니다.', 'riemann'],
      ['오래 홀로 걸었던', '페렐만과 푸앵카레 추측', '2002–2003년 페렐만이 푸앵카레 추측을 증명했습니다. 일곱 문 가운데 지금까지 열린 유일한 문입니다.', 'perelman'],
    ],
    unsolved: [
      ['앞서간 거북이를', '제논의 역설', '아킬레우스는 거북을 따라잡을 수 있을까? 무한히 많은 단계의 합 $\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\cdots = 1$ 처럼 유한할 수 있습니다.', '../paradox/index.html'],
      ['세 개의 문 앞에서', '몬티 홀 문제', '세 문 가운데 하나를 고른 뒤 사회자가 빈 문 하나를 열면, 바꾸는 쪽이 이길 확률은 $\\frac{2}{3}$ 입니다.', '../paradox/index.html'],
    ],
    passing: [
      ['모래 위에 그은 선', '모래판의 기하', '고대 그리스의 수학자들은 모래를 편 판 위에 막대로 도형을 그리며 생각했습니다.', 'archimedes'],
      ['여백에 남긴 짧은 한 줄', '페르마의 마지막 정리', '1637년 무렵 페르마가 책 여백에 「놀라운 증명을 찾았으나 여백이 좁다」고 적은 $x^n + y^n = z^n \\ (n > 2)$ 은 1994년 와일스가 증명했습니다.', 'wiles'],
    ],
    magistri: [
      ['높은 곳에 올라서', '펠릭스 클라인', '『고등 관점에서 본 초등 수학』(1908)으로 교사가 학교 수학을 더 넓은 수학에서 내려다보게 했습니다.', 'klein'],
      ['아이의 생각은 어른과 달라', '장 피아제', '아이의 생각은 단계를 밟아 자란다는 인지 발달 이론을 세웠습니다.', 'piaget'],
      ['수학은 이미 만든 답이 아니라', '한스 프로이덴탈', '수학은 인간의 활동이며, 학생은 수학을 「다시 발명」하며 배운다고 했습니다.', 'freudenthal'],
      ['모양을 보고 성질을 알고', '판 힐레 부부', '도형에 대한 생각에는 수준이 있다는 기하 사고 수준 이론을 세웠습니다.', 'vanhiele'],
      ['어떤 것도 어떤 아이에게', '제롬 브루너', '어떤 내용도 알맞은 형태로 어떤 아이에게나 가르칠 수 있다며 나선형 교육과정을 말했습니다.', 'bruner'],
      ['문제를 이해하고', '조지 폴리아', '『어떻게 풀 것인가』(1945)의 네 단계 · 이해, 계획, 실행, 반성.', 'polya'],
      ['그 사이의 작은 거리를', '레프 비고츠키', '혼자 할 수 있는 것과 도움을 받아 할 수 있는 것 사이, 근접 발달 영역을 말했습니다.', 'vygotsky'],
    ],
    septem: [
      ['자와 컴퍼스로 세운 세계', '유클리드 『원론』', '다섯 개의 공준에서 시작해 465개의 명제를 증명으로 쌓아 올린 책. 2천 년 넘게 교과서였습니다.', 'euclid'],
      ['유레카', '아르키메데스', '목욕탕에서 부력의 원리를 떠올리고 「유레카(찾았다)!」를 외쳤다고 전합니다.', 'archimedes'],
      ['원을 쪼개 끝없이', '아르키메데스의 원주율', '정96각형으로 $3\\frac{10}{71} < \\pi < 3\\frac{1}{7}$ 을 얻었습니다. 「내 원을 밟지 마라」는 마지막 말로 전해집니다.', 'archimedes'],
      ['거인의 어깨 위에', '뉴턴', '「내가 더 멀리 보았다면 거인들의 어깨 위에 서 있었기 때문」(1675년 편지). 미분과 적분, 만유인력.', 'newton'],
      ['빛을 잃은 눈으로도', '오일러', '말년에 시력을 거의 잃고도 머릿속 계산으로 수백 편의 논문을 남겼습니다.', 'euler'],
      ['e와 i와', '오일러 등식', '$e^{i\\pi} + 1 = 0$ · 다섯 개의 중요한 수가 한 줄에 모였습니다.', 'euler'],
      ['열 살 아이가', '어린 가우스의 덧셈', '$1 + 2 + \\cdots + 100 = \\frac{100 \\times 101}{2} = 5050$ · 앞뒤 짝을 지어 더했다는 이야기가 전합니다.', 'gauss'],
      ['열일곱 꼭짓점', '정17각형', '1796년 열여덟의 가우스가 자와 컴퍼스로 정17각형을 그릴 수 있음을 보였습니다.', 'gauss'],
      ['평평한 땅 너머', '리만', '휘어진 공간의 기하학을 열었고, 제타 함수의 영점에 관한 리만 가설을 남겼습니다.', 'riemann'],
      ['스물세 개의 물음', '힐베르트의 23 문제', '1900년 파리 국제수학자대회에서 20세기가 풀어야 할 문제들을 내놓았습니다.', 'hilbert'],
      ['Wir müssen wissen', '「우리는 알아야 한다」', '1930년 힐베르트의 연설. 이 말은 그의 묘비에도 새겨져 있습니다.', 'hilbert'],
    ],
    weave: [
      ['유클리드, 이유를 묻는 법', '유클리드 『원론』', '정의와 공준 몇 개에서 출발해 「왜 그런가」를 증명으로 쌓아 올린 책. 2천 년 넘게 교과서였습니다.', 'euclid'],
      ['아르키메데스의 원 곁에', '아르키메데스의 원', '원에 정96각형을 안팎으로 대어 $3\\frac{10}{71} < \\pi < 3\\frac{1}{7}$ 을 얻었습니다.', 'archimedes'],
      ['뉴턴의 셈을 배운 오후', '뉴턴의 미적분', '움직이는 것의 순간 변화를 셈으로 다루는 미분과 적분. 운동이 수식의 문장이 되었습니다.', 'newton'],
      ['오일러가 잇던 기호들', '오일러의 기호', '$f(x)$, $e$, $i$, $\\sum$ 처럼 오늘 쓰는 많은 기호가 오일러의 책을 거쳐 널리 퍼졌습니다.', 'euler'],
      ['가우스가 살펴본 수들', '가우스 『산술 연구』', '1801년, 스물넷의 가우스가 정수의 무늬를 체계로 엮은 책. 근대 정수론이 여기서 시작됩니다.', 'gauss'],
      ['리만이 넓혀 준 공간', '리만의 기하학', '1854년 강연에서 휘어진 공간을 다루는 기하학을 열었고, 훗날 일반 상대성 이론의 바탕이 되었습니다.', 'riemann'],
      ['힐베르트, 남겨 둔 질문', '힐베르트의 23 문제', '1900년 파리에서 20세기가 풀어야 할 문제들을 내놓았습니다. 몇은 아직도 열려 있습니다.', 'hilbert'],
    ],
    morning: [
      ['한지 위에 막대를 놓아', '산가지', '작은 막대를 세로와 가로로 번갈아 놓아 자리마다 수를 나타냈습니다. 조선의 산원들이 쓰던 셈 도구입니다.', '../halls/korea/index.html'],
      ['남의 하늘 빌리지 말고', '『칠정산』', '세종 때(1442) 한양의 하늘에 맞추어 해와 달, 다섯 행성의 움직임을 계산한 역법서입니다.', '../halls/korea/room-2/index.html'],
      ['솥에 담은 하늘 한 조각', '앙부일구', '솥 모양의 해시계. 바늘 그림자 끝으로 시각과 절기를 함께 읽었습니다(1434).', '../handson/angbu/index.html'],
      ['아홉 줄에 아홉 빛깔', '최석정의 직교 라틴 방진', '『구수략』에 아홉 줄 아홉 칸에 두 수가 겹치지 않게 놓인 방진을 남겼습니다. 오일러보다 이른 기록으로 알려져 있습니다.', 'choiseokjeong'],
      ['바다 건너온 손님과 마주 앉아', '홍정하의 수학 문답', '1713년 조선의 산학자 홍정하가 청나라 사신단의 하국주와 수학 문제를 주고받았습니다.', 'hongjeongha'],
    ],
    circle: [
      ['원의 중심에 빛을 놓으면', '원의 정의', '한 점(중심)에서 같은 거리에 있는 점들의 모임이 원입니다. 유클리드 『원론』 첫 권의 정의 가운데 하나입니다.', 'euclid'],
      ['평평한 종이 위 평행한 선', '평행선 공준', '평평한 면에서 평행한 두 직선은 끝까지 만나지 않습니다. 이 공준을 다르게 놓자 비유클리드 기하학이 태어났습니다.', '../halls/islam/room-4/index.html'],
      ['세 꼭짓점에 햇살을 놓고', '세 점과 삼각형', '한 직선 위에 있지 않은 세 점은 꼭 하나의 삼각형, 꼭 하나의 원(외접원)을 정합니다.', 'euclid'],
    ],
    sentence: [
      ['또 다른 소수가 기다리고', '소수는 끝이 없다', '유클리드는 『원론』 9권에서 소수를 아무리 많이 적어도 그보다 큰 소수가 또 있음을 증명했습니다. 유한한 논증으로 무한을 다룬 첫 문장 가운데 하나입니다.', 'euclid'],
    ],
    hundredth: [
      ['작은 반례 하나가 흔들어', '반례 하나의 힘', '오일러의 한 추측은 200년 가까이 버티다 1966년 반례 $27^5 + 84^5 + 110^5 + 133^5 = 144^5$ 하나로 무너졌습니다.', 'euler'],
    ],
  };
  const link = id => /^\.\.|\//.test(id) ? (window.Mathesis && window.Mathesis.root || '../') + id.replace(/^\.\.\//, '') : P + id;
  let notes = [], shown = -1;
  const card = document.createElement('aside'); card.className = 'ls-math'; card.hidden = true; card.setAttribute('aria-live', 'polite');
  $('#ls-stage').appendChild(card);
  function buildNotes(i) {
    const s = SONGS[i], rows = s.lyr.filter(r => r.length > 1);
    notes = (MATH[s.id] || []).map(([m, title, body, id]) => { const r = rows.find(x => x[1] && x[1].includes(m)); return r ? { t: r[0], title, body, href: link(id) } : null; }).filter(Boolean).sort((a, b) => a.t - b.t);
    shown = -1; card.hidden = true;
    const box = $('#ls-mathlist');
    if (box) box.innerHTML = notes.length ? notes.map((n, k) => `<li><button type='button' data-at='${n.t}'><span class='ls-tm'>${fmt(n.t)}</span><b>${n.title}</b></button><p>${tx(n.body)} <a href='${n.href}'>더 보기 →</a></p></li>`).join('') : `<li class='none'>이 곡에는 따로 붙인 수학 이야기가 없어요. 노랫말 이야기를 함께 읽어 보세요.</li>`;
  }
  function paintNote(t) {
    let k = -1; for (let j = 0; j < notes.length; j++) if (notes[j].t <= t + 0.2 && t < notes[j].t + 9) k = j;
    if (k === shown) return; shown = k;
    if (k < 0) { card.classList.remove('in'); setTimeout(() => { if (shown < 0) card.hidden = true; }, 400); return; }
    const n = notes[k]; card.innerHTML = `<p class='k'>가사 속 수학</p><b>${n.title}</b><p>${tx(n.body)}</p><a href='${n.href}'>더 보기 →</a>`;
    card.hidden = false; requestAnimationFrame(() => card.classList.add('in'));
  }

  // ── 가사 전체 보기 · 줄을 누르면 그 부분으로
  function buildFull(i) {
    const pre = $('#ls-fulltext'); if (!pre) return;
    const ol = document.createElement('ol'); ol.id = 'ls-fulltext'; ol.className = 'ls-fullol';
    SONGS[i].lyr.forEach(r => {
      const li = document.createElement('li');
      if (r.length === 1) { li.className = 'sec'; li.textContent = r[0]; }
      else if (r[1]) { li.innerHTML = `<button type='button' data-at='${r[0]}'><span class='ls-tm'>${fmt(r[0])}</span>${r[1]}</button>`; }
      else return;
      ol.appendChild(li);
    });
    pre.replaceWith(ol);
    const song = SONGS[i], sheet = document.getElementById('ls-score-words');
    if (sheet) {
      const isEnglish = document.documentElement.lang === 'en';
      const timed = Boolean(ol.querySelector('button'));
      sheet.hidden = !song.scoreLines;
      sheet.open = false;
      sheet.querySelector('pre').textContent = (song.scoreLines || []).join('\n');
      const note = song.id === 'lux' ? ['합창과 관현악 버전의 악보입니다. 현재 음원과 구성이 다릅니다.', 'The full choral score differs from this recording.']
        : song.id === 'anthem-inst' ? ['반주에 맞춰 부를 수 있는 교가 가사입니다.', 'Sing along with the instrumental version.']
        : ['악보와 녹음에서 일부 구절과 반복 횟수가 다릅니다. 재생 화면은 녹음 순서를 따릅니다.', 'Some phrases and repeats differ. The player follows the recording.'];
      sheet.querySelector('p').textContent = note[isEnglish ? 1 : 0];
      const full = ol.closest('details');
      full.hidden = !timed;
      full.querySelector('summary').textContent = song.scoreLines ? (isEnglish ? 'Playback lyrics' : '재생 가사 전체 보기') : (isEnglish ? 'Full lyrics' : '가사 전체 보기');
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#ls-fulltext button[data-at], #ls-mathlist button[data-at]'); if (!b) return;
    audio.currentTime = Math.max(0, +b.dataset.at - 0.1); if (audio.paused) API.start();
  });
  function paintFull(t) {
    const bs = $$('#ls-fulltext button[data-at]'); let k = -1;
    bs.forEach((b, j) => { if (+b.dataset.at <= t + 0.15) k = j; });
    bs.forEach((b, j) => b.classList.toggle('now', j === k && t <= +b.dataset.at + 10 && !audio.ended));
  }

  // ── 재생 방식 · 순서대로 → 전체 반복 → 한 곡 반복 → 섞어 듣기
  const MODES = [['order', '순서대로', '⇢'], ['all', '전체 반복', '↻'], ['one', '한 곡 반복', '↻¹'], ['shuffle', '섞어 듣기', '⤨']];
  let mode = Math.max(0, MODES.findIndex(m => m[0] === store.get('mathesis-listen-mode')));
  const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'ls-lobby ls-mode'; mb.id = 'ls-mode';
  const paintMode = () => { const m = MODES[mode]; mb.innerHTML = `<span aria-hidden='true'>${m[2]}</span> ${m[1]}`; mb.setAttribute('aria-label', '재생 방식 · ' + m[1]); mb.classList.toggle('on', mode > 0); };
  mb.addEventListener('click', () => { mode = (mode + 1) % MODES.length; store.set('mathesis-listen-mode', MODES[mode][0]); paintMode(); });
  const lobbyBtn = $('#ls-lobby'); (lobbyBtn ? lobbyBtn.parentNode : $('.ls-bar')).insertBefore(mb, lobbyBtn || null); paintMode();
  API.onEnded = cur => {
    const m = MODES[mode][0];
    if (m === 'one') { audio.currentTime = 0; API.start(); return true; }
    // 섞기와 반복은 지금 듣는 목록(앨범) 안에서
    if (m === 'shuffle') { const q = API.order(); let n = cur; if (q.length > 1) while (n === cur) n = q[Math.floor(Math.random() * q.length)]; API.load(n, true); return true; }
    if (m === 'all') { API.step(1, true); return true; }
    return false;
  };

  // ── 이어 듣기 · 듣던 곡과 위치를 기억했다가 다시 오면 알려 준다
  let lastSave = 0;
  audio.addEventListener('timeupdate', () => {
    const t = audio.currentTime; paintNote(t); paintFull(t);
    if (Math.abs(t - lastSave) > 4) { lastSave = t; store.set('mathesis-listen-resume', JSON.stringify({ id: SONGS[API.cur()].id, t: Math.floor(t) })); }
  });
  audio.addEventListener('ended', () => store.set('mathesis-listen-resume', ''));
  try {
    const r = JSON.parse(store.get('mathesis-listen-resume') || 'null'); const i = r ? SONGS.findIndex(s => s.id === r.id) : -1;
    if (i >= 0 && r.t > 10 && r.t < SONGS[i].dur - 15 && !((performance.getEntriesByType('navigation')[0] || {}).name || '').includes('#')) {
      const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ls-resume';
      chip.innerHTML = `이어 듣기 · <b>${SONGS[i].title}</b> ${fmt(r.t)}부터`;
      chip.addEventListener('click', () => { API.load(i, false); audio.currentTime = r.t; API.start(); chip.remove(); });
      $('#ls-stage').appendChild(chip); setTimeout(() => chip.classList.add('in'), 600);
      audio.addEventListener('play', () => setTimeout(() => chip.remove(), 300), { once: true });
    }
  } catch (e) { }

  // ── 곡이 바뀔 때마다
  const onLoad = i => { buildNotes(i); buildFull(i); };
  addEventListener('listen-load', e => onLoad(e.detail));
  addEventListener('mathesis-math', () => onLoad(API.cur()));
  if (API.cur() >= 0) onLoad(API.cur());
})();
