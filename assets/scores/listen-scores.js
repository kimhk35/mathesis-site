// 감상실 · 지금 고른 곡에 악보가 있으면 제목 아래에 「악보 보기」를 단다 (악보실로 이동)
(() => {
  'use strict';
  const D = window.MATHESIS_SCORES, stage = document.getElementById('ls-stage'), sub = document.getElementById('ls-sub');
  if (!D || !stage || !sub) return;
  const has = new Set(D.books.flatMap(b => (b.songs || []).map(s => s.listen).concat(b.listen || [])).filter(Boolean));
  const a = document.createElement('a');
  a.className = 'ls-score'; a.textContent = '악보 보기 · 연습용 MIDI →';
  sub.after(a);
  const sync = () => { const id = stage.dataset.song;
    const ref = id === 'anthem-inst' ? 'anthem' : id;
    a.hidden = ref !== 'lux-full' && !has.has(ref);
    if (!a.hidden) a.href = '../scores/index.html#' + (ref === 'lux-full' ? 'v8' : 'l-' + ref); };
  addEventListener('listen-load', sync);
  sync();
})();
