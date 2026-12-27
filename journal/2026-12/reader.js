// Annales Mathesis / e-book 읽기 기능
// 쪽 넘기기(단추·화살표·쓸기), 두 쪽 펼침, 이어 보기, 차례, 책갈피, 검색, 글자 크기, 밤 모드, 전체 화면, 인쇄, 읽던 쪽 기억
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const book = $('.ab-book'), pages = $$('.pg'), N = pages.length, KEY = 'annales-' + (document.body.dataset.issue || 'x');
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 저장 없이 */ } };
  let cur = Math.min(N - 1, st.page || 0);
  const spread = () => document.body.classList.contains('spread');
  function show(i) {
    cur = Math.max(0, Math.min(N - 1, i));
    if (spread() && cur > 0 && cur % 2 === 0) cur--;
    pages.forEach((p, k) => p.classList.toggle('on', k === cur || (spread() && cur > 0 && k === cur + 1)));
    $('.pgno').textContent = `${cur + 1} / ${N}`;
    $('.ab-prog').style.width = ((cur + 1) / N * 100) + '%';
    $('#ab-bm').setAttribute('aria-pressed', (st.bm || []).includes(cur) ? 'true' : 'false');
    st.page = cur; save();
    if (book.classList.contains('scroll')) pages[cur].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const step = d => show(cur + d * (spread() && cur > 0 ? 2 : 1));
  $('.ab-nav.prev').onclick = () => step(-1); $('.ab-nav.next').onclick = () => step(1);
  addEventListener('keydown', e => { if (e.target.matches('input,textarea,button,a,[data-go]')) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') step(1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1); if (e.key === 'Home') show(0); if (e.key === 'End') show(N - 1); });
  let tx = null; book.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50 && !book.classList.contains('scroll')) step(dx < 0 ? 1 : -1); tx = null; });
  // 보기 방식
  $('#ab-spread').onclick = e => { document.body.classList.toggle('spread'); e.currentTarget.setAttribute('aria-pressed', spread()); st.spread = spread(); save(); show(cur); };
  $('#ab-scroll').onclick = e => { const on = book.classList.toggle('scroll'); e.currentTarget.setAttribute('aria-pressed', on); st.scroll = on; save(); show(cur); };
  // 글자 크기 / 밤 모드
  const fs = v => { st.fs = Math.max(0.85, Math.min(1.35, v)); document.documentElement.style.setProperty('--fs', st.fs); save(); };
  $('#ab-fsm').onclick = () => fs((st.fs || 1) - 0.08); $('#ab-fsp').onclick = () => fs((st.fs || 1) + 0.08);
  $('#ab-night').onclick = e => { const on = document.body.classList.toggle('night'); e.currentTarget.setAttribute('aria-pressed', on); st.night = on; save(); };
  $('#ab-full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
  $('#ab-print').onclick = () => print();
  // 차례 / 책갈피 창
  const panel = $('.ab-panel');
  function open(html) { panel.innerHTML = html; panel.hidden = false; }
  document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && !e.target.closest('#ab-toc,#ab-bml')) panel.hidden = true; });
  const titles = pages.map((p, k) => [k, (p.querySelector('h2') || {}).textContent || (k === 0 ? '표지' : ''), (p.querySelector('.pg-sec') || {}).textContent || '']);
  $('#ab-toc').onclick = () => open('<h4>차례</h4><ol>' + titles.filter(t => t[1]).map(([k, t, s]) => `<li><a data-go='${k}'>${t}</a> <small>${s} / ${k + 1}쪽</small></li>`).join('') + '</ol>');
  $('#ab-bm').onclick = () => { st.bm = st.bm || []; const i = st.bm.indexOf(cur); if (i < 0) st.bm.push(cur); else st.bm.splice(i, 1); save(); show(cur); };
  $('#ab-bml').onclick = () => open('<h4>책갈피</h4>' + ((st.bm || []).length ? '<ul>' + st.bm.sort((a, b) => a - b).map(k => `<li><a data-go='${k}'>${k + 1}쪽 / ${titles[k][1] || ''}</a></li>`).join('') + '</ul>' : '<p>아직 책갈피가 없어요. 읽던 쪽에서 ☆ 를 누르세요.</p>'));
  panel.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a) { show(+a.dataset.go); panel.hidden = true; } });
  $$('.toc li[data-go]').forEach(li => li.onclick = () => show(+li.dataset.go));
  // 검색 / 찾은 낱말에 표시하고 그 쪽으로 간다 (Enter 를 다시 누르면 다음으로)
  const q = $('#ab-q'); let hits = [], hi = -1;
  function clear() { $$('mark.hit').forEach(m => m.replaceWith(document.createTextNode(m.textContent))); pages.forEach(p => p.normalize()); }
  q.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return; const w = q.value.trim();
    if (!w) { clear(); return; }
    if (hits.length && hits.word === w) { hi = (hi + 1) % hits.length; show(hits[hi]); return; }
    clear(); hits = []; hits.word = w; hi = 0;
    pages.forEach((p, k) => { const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      let found = false; nodes.forEach(n => { const i = n.data.indexOf(w); if (i < 0 || n.parentNode.closest('svg')) return; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length); const m = document.createElement('mark'); m.className = 'hit'; r.surroundContents(m); found = true; });
      if (found) hits.push(k); });
    $('#ab-qn').textContent = hits.length ? `${hits.length}쪽에서 찾음` : '없음';
    if (hits.length) show(hits[0]);
  });
  // 처음 상태
  if (st.night) { document.body.classList.add('night'); $('#ab-night').setAttribute('aria-pressed', 'true'); }
  if (st.spread && innerWidth > 1000) { document.body.classList.add('spread'); $('#ab-spread').setAttribute('aria-pressed', 'true'); }
  if (st.scroll) { book.classList.add('scroll'); $('#ab-scroll').setAttribute('aria-pressed', 'true'); }
  if (st.fs) fs(st.fs);
  show(cur);
})();

document.querySelectorAll('.toc li[data-go]').forEach(li=>li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();li.click()}}));