// 길잡이 · 흥미와 나를 고르면 MATHESIS 에서 걸어갈 순서를 짜 준다
(() => {
  const root = document.getElementById('st'); if (!root) return;
  const R = root.dataset.root || '../';
  // 갈 곳 · 이름, 주소, 걸리는 시간(분), 한 줄 이유
  const P = {
    plaza: ['중앙홀', 'plaza', 3, '모든 문이 모인 홀에서 출발해요. 걸어 다니며 둘러볼 수 있어요.'],
    stories: ['수학사 극장', 'stories', 10, '내레이션이 있는 짧은 이야기로 수학사를 만나요.'],
    threads: ['계보 이야기', 'threads', 8, '아이디어가 사람에서 사람으로 이어진 길을 따라가요.'],
    today: ['오늘의 수학사', 'today', 3, '오늘 날짜에 있었던 수학의 사건을 봐요.'],
    paradox: ['Paradox Lab', 'paradox', 12, '직관을 배신하는 역설과 확률 퍼즐에 도전해요.'],
    millennium: ['7대 난제', 'millennium', 10, '아직 아무도 풀지 못한 문제들을 수준별로 읽어요.'],
    explore: ['100가지 탐구', 'explore', 10, '시각화와 문제로 직접 탐구해요.'],
    hall: ['수학자 명예의 전당', 'hall', 6, 'PANTHEON MATHEMATICORUM · 일곱 거장을 만나요.'],
    eduhall: ['수학교육 명예의 전당', 'eduhall', 6, 'PANTHEON MAGISTRORUM · 가르침을 바꾼 일곱 사람.'],
    biography: ['인물 사전', 'biography', 8, '361명의 생애와 연구를 찾아 읽어요.'],
    gallery: ['초상 갤러리', 'gallery', 5, '수학자들의 얼굴과 대표 업적을 한눈에 봐요.'],
    halls: ['세계 수학관', 'halls', 6, '문명마다 다른 길로 자란 수학을 관별로 둘러봐요.'],
    korea: ['한국관', 'halls/korea', 8, '산가지에서 필즈상까지, 한반도의 수학.'],
    world: ['세계 지도', 'world', 5, '수학이 자란 장소를 지도 위에서 봐요.'],
    handson: ['체험관', 'handson', 10, '옛 수학자의 도구를 손으로 직접 써 봐요.'],
    sangaji: ['산가지로 셈하기', 'handson/sangaji', 6, '막대로 수를 놓고 더해 봐요.'],
    latin: ['직교 라틴 방진', 'handson/latin', 8, '최석정의 방진을 3×3부터 만들어 봐요.'],
    atelier: ['수학사 공방', 'atelier', 6, '엽서와 책갈피 같은 기념품을 만들어요.'],
    listen: ['감상실', 'listen', 8, 'MATHESIS의 노래를 시각화와 함께 들어요.'],
    school: ['학교수학', 'school', 8, '교과 단원마다 이어지는 수학사를 찾아요.'],
    lessons: ['한국관 수업자료', 'halls/korea', 5, '전시실별 PPT와 학습지를 내려받아요.', '#lessons'],
    teacher: ['교사용 안내', 'teacher-guide', 6, '수업에 쓰는 방법과 자료를 정리했어요.'],
    chrono: ['연대표', 'chronology', 6, '시간의 강을 따라 수학사를 한눈에 봐요.'],
    atlas: ['수학의 지도', 'atlas', 6, '시대와 분야로 수학자를 둘러봐요.'],
    theorems: ['위대한 정리', 'theorems', 8, '정리의 내용과 서로의 연결을 봐요.'],
  };
  const I = {
    story: { t: '이야기와 영상', d: '짧은 이야기로 시작하고 싶어요', ic: '▶', go: ['stories', 'threads', 'today'] },
    puzzle: { t: '퍼즐과 수수께끼', d: '머리를 쓰는 문제가 좋아요', ic: '?', go: ['paradox', 'millennium', 'explore'] },
    people: { t: '사람의 삶', d: '수학자들은 어떤 사람이었을까', ic: '☺', go: ['hall', 'biography', 'gallery'] },
    world: { t: '세계 여러 문명', d: '나라마다 수학은 어떻게 달랐을까', ic: '⊕', go: ['halls', 'korea', 'world'] },
    hands: { t: '손으로 해 보기', d: '보는 것보다 해 보는 게 좋아요', ic: '✋', go: ['handson', 'sangaji', 'latin', 'atelier'] },
    music: { t: '음악과 감성', d: '노래와 분위기로 느끼고 싶어요', ic: '♪', go: ['listen', 'plaza'] },
    flow: { t: '큰 흐름과 지도', d: '전체 그림부터 보고 싶어요', ic: '∿', go: ['chrono', 'atlas', 'theorems'] },
    teach: { t: '수업 준비', d: '수업에 쓸 자료가 필요해요', ic: '✎', go: ['school', 'lessons', 'teacher', 'eduhall'] },
  };
  const WHO = { student: '학생', teacher: '선생님 · 예비교사', curious: '수학이 궁금한 누구나' };
  let picked = new Set(), who = 'curious';
  try { const sv = JSON.parse(localStorage.getItem('mathesis-start') || 'null'); if (sv) { picked = new Set(sv.p || []); who = sv.w || who; } } catch (e) { /* 저장 없이 */ }
  const $ = s => root.querySelector(s);
  const href = k => R + P[k][1] + '/index.html' + (P[k][4] || '');

  $('.st-int').innerHTML = Object.entries(I).map(([k, v]) => `<button type='button' class='st-card' data-i='${k}' aria-pressed='false'><i aria-hidden='true'>${v.ic}</i><b>${v.t}</b><small>${v.d}</small></button>`).join('');
  $('.st-who').innerHTML = Object.entries(WHO).map(([k, v]) => `<button type='button' class='st-chip' data-w='${k}' aria-pressed='false'>${v}</button>`).join('');

  function route() {
    const keys = [...picked];
    if (!keys.length) return [];
    // 고른 흥미마다 앞에서부터 번갈아 하나씩 담는다 (겹치면 건너뛴다)
    const lists = keys.map(k => I[k].go.slice());
    if (who === 'teacher' && !picked.has('teach')) lists.push(['lessons', 'school']);
    if (who === 'student' && !picked.has('puzzle')) lists.push(['explore']);
    const out = ['plaza'];
    const cap = keys.length === 1 ? 5 : 6;
    for (let r = 0; out.length < cap && r < 4; r++) for (const L of lists) { const k = L[r]; if (k && !out.includes(k) && out.length < cap) out.push(k); }
    if (who === 'teacher') { const i = out.indexOf('lessons'); if (i > 1) { out.splice(i, 1); out.splice(1, 0, 'lessons'); } }
    return out;
  }
  function paint() {
    root.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.i) ? 'true' : 'false'));
    root.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === who ? 'true' : 'false'));
    const r = route(), box = $('.st-route');
    if (!r.length) { box.innerHTML = `<p class='st-empty'>위에서 흥미를 하나 이상 골라 보세요. 고르는 대로 길이 바로 그려집니다.</p>`; return; }
    const total = r.reduce((a, k) => a + P[k][2], 0);
    box.innerHTML = `<p class='st-sum'>${WHO[who]}을 위한 길 · ${r.length}곳 · 약 ${total}분</p><ol class='st-path'>` +
      r.map((k, i) => `<li style='--i:${i}'><a href='${href(k)}'><span class='n'>${i + 1}</span><span class='tx'><b>${P[k][0]}</b><small>${P[k][3]}</small></span><em>${P[k][2]}분 →</em></a></li>`).join('') +
      `</ol><p class='st-go'><a class='st-btn' href='${href(r[1] || r[0])}'>첫걸음 떼기 · ${P[r[1] || r[0]][0]} →</a><a class='st-btn alt' href='${href('plaza')}'>중앙홀에서 둘러보기</a></p>`;
    try { localStorage.setItem('mathesis-start', JSON.stringify({ p: [...picked], w: who })); } catch (e) { /* 저장 없이 */ }
  }
  root.addEventListener('click', e => {
    const c = e.target.closest('[data-i]'); if (c) { const k = c.dataset.i; picked.has(k) ? picked.delete(k) : picked.add(k); paint(); return; }
    const w = e.target.closest('[data-w]'); if (w) { who = w.dataset.w; paint(); return; }
    const q = e.target.closest('[data-quick]'); if (q) { picked = new Set(q.dataset.quick.split(',')); who = q.dataset.who || who; paint(); $('.st-route').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  paint();
})();
