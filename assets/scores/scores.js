// 악보실 · 책장에서 악보집을 고르면 곡 목록, 곡마다 악보 PDF·연습용 MIDI·감상실 연결
// 주소 #v1 (권), #v1-03 (곡), #l-septem (감상실 곡 id로 찾기)
(() => {
  'use strict';
  const D = window.MATHESIS_SCORES, box = document.getElementById('sc-vol'), shelf = document.getElementById('sc-shelf');
  if (!D || !box || !shelf) return;
  const COLORS = ['#2b1d55', '#7a3b2e', '#2f5b47', '#5a4a2e', '#1f4e6b', '#6b3b5e', '#3d3d6b', '#6b5418'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dl = (href, name, label, cls = '') => `<a class='sc-btn ${cls}' href='${esc(href)}' download='${esc(name)}'>${label}</a>`;
  const open = (href, label, cls = '') => `<a class='sc-btn ${cls}' href='${esc(href)}' target='_blank' rel='noopener'>${label}</a>`;
  let cur = 0;

  function drawShelf() {
    shelf.innerHTML = D.books.map((b, i) => `<button class='sc-book' type='button' data-i='${i}' style='--c:${COLORS[i]}' aria-pressed='${i === cur}'><b>${b.n}. ${esc(b.ko)}</b><small>${esc(b.la)}</small><i>${b.songs ? b.songs.length + '곡' : '파트보 ' + b.parts.length}</i></button>`).join('');
  }
  function drawVol(hit) {
    const b = D.books[cur];
    let h = `<div class='sc-vol-h'><h3>${b.n}권 · ${esc(b.ko)}<small>${esc(b.la)}</small></h3><div class='sc-btns'>${open(b.book, '악보집 PDF 보기', 'pri')}${dl(b.book, b.bookName, '내려받기')}</div></div>`;
    if (b.songs) {
      h += b.songs.map(s => {
        const id = `v${b.n}-${s.no}`;
        const mids = `<details class='sc-mid'><summary class='sc-btn'>연습용 MIDI ▾</summary><div class='sc-mid-menu'>${s.mids.map(m => `<a href='${esc(m.file)}' download='${esc(m.name)}'>${esc(m.label)}</a>`).join('')}</div></details>`;
        const lis = s.listen ? `<a class='sc-btn lis' href='../listen/index.html#${esc(s.listen)}'>감상실에서 듣기 ▶</a>` : '';
        return `<div class='sc-song${id === hit ? ' hit' : ''}' id='${id}'><span class='sc-no'>${s.no}</span><span class='sc-t'>${esc(s.title)}${s.satb ? ' <span class="sc-satb">(SATB)</span>' : ''}<small>${esc(s.kind)}</small></span><span class='sc-acts'>${open(s.pdf, '악보 PDF', 'pri')}${mids}${lis}</span></div>`;
      }).join('');
    } else {
      const f = b.full;
      h += `<p class='sc-lead'>합창과 관현악을 위한 총보(지휘자가 보는 전체 악보)와 악기별 파트보입니다.</p><div class='sc-btns'>${open(f.score.file, '총보 PDF', 'pri')}${dl(f.all.file, f.all.name, '전체 MIDI')}${dl(f.choir.file, f.choir.name, '합창만 MIDI')}${dl(f.orchestra.file, f.orchestra.name, '관현악만 MIDI')}${b.listen ? `<a class='sc-btn lis' href='../listen/index.html#${esc(b.n === 8 ? 'lux-full' : b.listen)}'>감상실에서 듣기 ▶</a>` : ''}</div>`;
      h += `<div class='sc-parts'>${b.parts.map(p => open(p.file, esc(p.no + ' ' + p.label))).join('')}</div>`;
    }
    h += `<p class='sc-note'>악보 PDF는 새 창으로 열리고, 연습용 MIDI는 내려받아 휴대폰·컴퓨터의 음악 프로그램으로 들을 수 있어요. 성부(소프라노·알토 등)를 고르면 그 성부가 크게 들리는 연습용 파일이에요.<br>모든 표지와 차례를 한 번에 인쇄하려면 → <a href='${esc(D.covers.file)}' target='_blank' rel='noopener'>표지·차례 A4 인쇄용 (8권)</a></p>`;
    box.innerHTML = h;
  }
  function go(i, hit, scroll) {
    cur = Math.max(0, Math.min(D.books.length - 1, i));
    drawShelf(); drawVol(hit);
    if (hit) { const el = document.getElementById(hit); if (el && scroll) el.scrollIntoView({ block: 'center' }); }
  }
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    let m = /^v(\d)(?:-(\d\d))?$/.exec(h);
    if (m && D.books[+m[1] - 1]) return go(+m[1] - 1, m[2] ? h : null, true);
    m = /^l-([a-z0-9-]+)$/.exec(h);
    if (m) {
      if (m[1] === 'lux-full') return go(7, null, true);
      if (m[1] === 'anthem-inst') m[1] = 'anthem';
      for (let i = 0; i < D.books.length; i++) {
        const s = (D.books[i].songs || []).find(x => x.listen === m[1]);
        if (s) return go(i, `v${D.books[i].n}-${s.no}`, true);
      }
    }
    go(0, null, false);
  }
  shelf.addEventListener('click', e => {
    const b = e.target.closest('.sc-book'); if (!b) return;
    const i = +b.dataset.i;
    try { history.replaceState(null, '', '#v' + D.books[i].n); } catch (err) { /* 무시 */ }
    go(i, null, false);
    box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  // 연습용 MIDI 목록은 하나만 열리게
  box.addEventListener('toggle', e => { if (e.target.open) box.querySelectorAll('.sc-mid[open]').forEach(d => { if (d !== e.target) d.open = false; }); }, true);
  addEventListener('hashchange', fromHash);
  fromHash();
})();
