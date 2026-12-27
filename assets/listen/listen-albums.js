// 오디오 감상실 · 앨범 — 앨범 선반, 고른 앨범의 곡 목록, 판을 갈아 끼우는 턴테이블, 좋아요 · 내 앨범 · 즉석 섞어 듣기 · 곡 찾기 · 잠자기 타이머 · 링크
(() => {
  'use strict';
  const API = window.ListenAPI, ALBUMS = window.LISTEN_ALBUMS; if (!API || !ALBUMS) return;
  const { audio, SONGS } = API, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = (window.Mathesis && window.Mathesis.root) || '../';
  const COV = id => root + 'assets/listen/covers/' + id + '.webp';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const mins = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`; };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const idx = id => SONGS.findIndex(s => s.id === id);
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const HUE = { dedicatio: '#7f8be8', traditio: '#d08a3a', cogitatio: '#3f8fb0', schola: '#5a9a56', calor: '#d0644a' };
  const MINE_TONES = ['#3b3f6e', '#5b3b5e', '#2f5a5a', '#5e4a2c', '#3c5a34', '#5a3434'];

  // 좋아요 (예전 이름 '즐겨 듣기', 저장 열쇠는 그대로)
  let favs = []; try { favs = JSON.parse(store.get('mathesis-listen-favs') || '[]').filter(id => idx(id) >= 0); } catch (e) { favs = []; }
  const saveFavs = () => store.set('mathesis-listen-favs', JSON.stringify(favs));
  // 내 앨범 · [{ id, name, tracks }]
  let mine = []; try { mine = JSON.parse(store.get('mathesis-listen-mine') || '[]').filter(a => a && a.id && Array.isArray(a.tracks)).map(a => ({ id: String(a.id), name: String(a.name || '내 앨범').slice(0, 40), tracks: a.tracks.filter(id => idx(id) >= 0) })); } catch (e) { mine = []; }
  const saveMine = () => store.set('mathesis-listen-mine', JSON.stringify(mine));
  const newId = () => 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  // 즉석 목록 · 이 창에서만 (저장하면 내 앨범이 된다)
  let dice = null;

  // 앨범 목록 · 전체(OMNIA) + 다섯 앨범 + 좋아요 + 내 앨범 + 즉석 목록
  const OMNIA = { id: 'omnia', ko: '전체', hanja: '全體', la: 'OMNIA', desc: `다섯 장의 앨범에 담긴 ${SONGS.length}곡을 처음부터 끝까지 이어 듣습니다.`, tracks: SONGS.map(s => s.id), tone: '#2a2238' };
  const FAV = () => ({ id: 'favs', kind: 'favs', ko: '좋아요', hanja: '♥', la: 'AMATA', desc: '♡ 를 눌러 모은 곡들만 듣습니다. 이 브라우저에만 저장돼요.', tracks: favs.slice(), tone: '#5a2a3a' });
  const MINE = (a, k) => ({ id: a.id, kind: 'mine', ko: a.name, hanja: '✎', la: 'MEUM', desc: '내가 만든 앨범입니다. 곡 옆의 ＋ 로 담고, ↑ ↓ 로 순서를 바꿔요. 이 브라우저에만 저장돼요.', tracks: a.tracks.slice(), tone: MINE_TONES[k % MINE_TONES.length] });
  const DICE = () => dice && { id: 'dice', kind: 'dice', ko: '즉석 목록', hanja: '⚄', la: 'FORTUNA', desc: dice.desc, tracks: dice.tracks.slice(), tone: '#2c4a5e' };
  const all = () => [OMNIA, ...ALBUMS, ...(favs.length ? [FAV()] : []), ...mine.map(MINE), ...(dice ? [DICE()] : [])];
  const album = id => all().find(a => a.id === id) || (id === 'favs' ? FAV() : OMNIA);
  const albumOf = i => ALBUMS.find(a => a.id === SONGS[i].album);
  const myAlbum = id => mine.find(a => a.id === id);
  const kicker = a => a.id === 'omnia' ? 'COLLECTIO' : a.kind === 'favs' ? 'AMATA · 좋아요' : a.kind === 'mine' ? 'MEUM · 내 앨범' : a.kind === 'dice' ? 'FORTUNA · 즉석 목록' : 'ALBUM ' + ROMAN[ALBUMS.indexOf(a)];
  let view = 'omnia', playing = null;   // 보고 있는 앨범 · 지금 듣는 앨범

  // ── 앨범 표지 · 곡 표지를 모자이크로 (넷 또는 아홉)
  function mosaic(a, n) {
    if (!a.tracks.length) return `<span class='al-mos al-empty'><b>＋</b><small>곡을 담아 주세요</small></span>`;
    const ids = a.tracks.slice(0, n); while (ids.length < n && a.tracks.length) ids.push(a.tracks[ids.length % a.tracks.length]);
    return `<span class='al-mos m${n}'>${ids.map(id => `<img src='${COV(id)}' alt='' loading='lazy' decoding='async'>`).join('')}</span>`;
  }
  function sleeve(a) {
    const dur = a.tracks.reduce((t, id) => t + ((SONGS[idx(id)] || {}).dur || 0), 0);
    return `<button type='button' class='ls-sleeve${a.id === view ? ' on' : ''}${playing === a.id ? ' live' : ''}${a.kind ? ' k-' + a.kind : ''}' data-al='${a.id}' style='--tone:${a.tone}' aria-pressed='${a.id === view}'>
      <span class='al-art'><span class='al-vinyl' aria-hidden='true'><i style="background-image:url('${COV(a.tracks[0] || 'stars')}')"></i></span>
        <span class='al-cover'>${mosaic(a, a.id === 'omnia' ? 9 : 4)}<span class='al-veil'></span><span class='al-hj' aria-hidden='true'>${esc(a.hanja)}</span>
        <span class='al-name'><small>${kicker(a).split(' · ')[0]}</small><b>${esc(a.ko)}</b><em>${esc(a.la)}</em></span></span></span>
      <span class='al-meta'>${a.tracks.length}곡 · ${mins(dur)}${playing === a.id ? " · <i class='al-now'>재생 중</i>" : ''}</span></button>`;
  }
  function paintShelf() {
    const box = $('#ls-shelf'); if (!box) return;
    const newBtn = `<button type='button' class='ls-sleeve ls-newal' data-new='1'><span class='al-art'><span class='al-cover'><span class='al-plus' aria-hidden='true'>＋</span><span class='al-name'><small>MEUM</small><b>새 앨범 만들기</b><em>내가 고른 곡으로</em></span></span></span><span class='al-meta'>이름을 정하고 곡을 담아요</span></button>`;
    box.innerHTML = `<div class='ls-shelf-h'><p class='k'>DISCOGRAPHIA</p><h3>앨범</h3></div><div class='ls-shelf-row'>${all().map(sleeve).join('')}${newBtn}</div>`;
  }

  // ── 고른 앨범 · 머리와 곡 목록
  let query = '';
  function paintAlbum() {
    const a = album(view), dur = a.tracks.reduce((t, id) => t + ((SONGS[idx(id)] || {}).dur || 0), 0), has = a.tracks.length > 0;
    const extra = a.kind === 'mine'
      ? `<button type='button' class='ah-alt' data-act='rename'><span aria-hidden='true'>✎</span> 이름 바꾸기</button><button type='button' class='ah-alt ah-warn' data-act='delete'><span aria-hidden='true'>🗑</span> 앨범 지우기</button>`
      : a.kind === 'dice' ? `<button type='button' class='ah-alt' data-act='redice'><span aria-hidden='true'>⚄</span> 다시 섞기</button><button type='button' class='ah-alt ah-save' data-act='keep'><span aria-hidden='true'>✚</span> 내 앨범으로 저장</button>`
      : a.kind === 'favs' ? '' : `<button type='button' class='ah-alt' data-act='link'><span aria-hidden='true'>🔗</span> 링크 복사</button>`;
    $('#ls-ahead').innerHTML = `<div class='ah-art' style='--tone:${a.tone}'>${mosaic(a, a.id === 'omnia' ? 9 : 4)}</div>
      <div class='ah-t'><p class='k'>${a.id === 'omnia' ? 'COLLECTIO · 전체 듣기' : esc(kicker(a)) + (a.kind ? '' : ' · ' + esc(a.la))}</p>
        <h3>${esc(a.ko)} <span>${esc(a.hanja)}</span></h3><p class='d'>${esc(a.desc)}</p>
        <p class='m'>${a.tracks.length}곡 · ${mins(dur)}</p>
        <div class='ah-btns'><button type='button' class='ah-play' data-act='play'${has ? '' : ' disabled'}><span aria-hidden='true'>▶</span> ${a.kind === 'mine' || a.kind === 'dice' || a.kind === 'favs' ? '이 목록 듣기' : '앨범 듣기'}</button>
          <button type='button' class='ah-alt' data-act='shuffle'${has ? '' : ' disabled'}><span aria-hidden='true'>⤨</span> 섞어 듣기</button>${extra}</div></div>`;
    paintList();
  }
  function rowHTML(id, n, wide, pos, len) {
    const i = idx(id), s = SONGS[i]; if (!s) return '';
    const al = albumOf(i), fav = favs.includes(id), own = myAlbum(view) && !query;
    const acts = own
      ? `<button type='button' class='ls-mini' data-lmv='up' data-pos='${pos}' aria-label='위로'${pos === 0 ? ' disabled' : ''}>↑</button><button type='button' class='ls-mini' data-lmv='down' data-pos='${pos}' aria-label='아래로'${pos === len - 1 ? ' disabled' : ''}>↓</button><button type='button' class='ls-mini' data-lmv='rm' data-pos='${pos}' aria-label='${esc(s.title)} 빼기'>✕</button>`
      : `<button type='button' class='ls-mini ls-add' data-ladd='${id}' aria-label='${esc(s.title)} 내 앨범에 담기' title='내 앨범에 담기'>＋</button>`;
    return `<li class='ls-row-li'><button class='ls-card ls-row' type='button' data-i='${i}' style='--hue:${HUE[s.album] || '#9c8cff'}' aria-current='${i === API.cur()}'>
        <span class='n'>${String(n).padStart(2, '0')}<i aria-hidden='true'><b></b><b></b><b></b></i></span>
        <img class='rc' src='${COV(id)}' alt='' loading='lazy' decoding='async'>
        <span class='rt'><strong>${esc(s.title)}</strong><span class='k'>${esc(s.ko ? s.ko + ' · ' : '')}${esc(s.kind)}${wide && al ? ` · <em>${esc(al.ko)}</em>` : ''}</span></span>
        <span class='d'>${fmt(s.dur)}</span></button>
      <span class='ls-acts'>${acts}<button type='button' class='ls-fav${fav ? ' on' : ''}' data-lfav='${id}' aria-pressed='${fav}' aria-label='${esc(s.title)} 좋아요'>${fav ? '♥' : '♡'}</button></span></li>`;
  }
  function paintList() {
    const a = album(view), q = query.trim().toLowerCase();
    const ids = q ? SONGS.filter(s => (s.title + ' ' + (s.ko || '') + ' ' + s.kind + ' ' + s.sub).toLowerCase().includes(q)).map(s => s.id) : a.tracks;
    const empty = q ? '찾는 곡이 없어요.' : a.kind === 'mine' ? '아직 빈 앨범이에요. 「전체」나 다른 앨범을 열고 곡 옆의 ＋ 를 눌러 이 앨범에 담아 보세요.' : '아직 고른 곡이 없어요. 곡 옆의 ♡ 를 눌러 모아 보세요.';
    $('#ls-list').innerHTML = ids.length ? ids.map((id, n) => rowHTML(id, n + 1, !!q || !!a.kind || a.id === 'omnia', n, ids.length)).join('') : `<li class='ls-empty'>${empty}</li>`;
    const t = $('#ls-find-n'); if (t) t.textContent = q ? `${ids.length}곡 찾음 · 모든 앨범에서` : '';
  }
  function paintTools() {
    $('#ls-tools').innerHTML = `<label class='lt-find'><span aria-hidden='true'>⌕</span><input id='ls-find' type='search' placeholder='곡 찾기 · 제목이나 갈래' aria-label='곡 찾기'></label><span class='lt-n' id='ls-find-n'></span>
      <div class='lt-quick'><button type='button' class='lt-btn lt-love' data-tool='favs'><span aria-hidden='true'>♥</span> 좋아요만 듣기</button>
        <button type='button' class='lt-btn lt-dice' data-tool='dice'><span aria-hidden='true'>⚄</span> 지금 바로 섞어 듣기</button></div>
      <label class='lt-sleep'><span aria-hidden='true'>☾</span> 잠자기 <select id='ls-sleep' aria-label='잠자기 타이머'><option value='0'>끄기</option><option value='end'>이 곡 끝나면</option><option value='15'>15분 뒤</option><option value='30'>30분 뒤</option><option value='60'>60분 뒤</option></select><b id='ls-sleep-left'></b></label>
      <div class='lt-keep'><button type='button' class='lt-link' data-tool='export' title='좋아요와 내 앨범을 파일로 내려받아 둡니다'>⤓ 내 목록 파일로 저장</button><button type='button' class='lt-link' data-tool='import' title='저장해 둔 파일에서 좋아요와 내 앨범을 불러옵니다'>⤒ 불러오기</button><input type='file' id='ls-import' accept='.json,application/json' hidden></div>`;
    $('#ls-find').addEventListener('input', e => { query = e.target.value; paintList(); });
    $('#ls-sleep').addEventListener('change', e => setSleep(e.target.value));
    $('#ls-import').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); });
  }
  function show(id) {
    view = id; query = ''; const f = $('#ls-find'); if (f) f.value = '';
    paintShelf(); paintAlbum();
    const s2 = $(`.ls-sleeve[data-al='${view}']`); if (s2 && !reduce) { s2.classList.add('pull'); setTimeout(() => s2.classList.remove('pull'), 900); }
    try { history.replaceState(null, '', album(view).kind ? location.pathname + location.search : '#' + view); } catch (er) { }
  }

  // ── 작은 대화 상자 · 이름 짓기, 지우기 확인, 즉석 목록 고르기 (브라우저 alert/prompt 대신)
  function dialog(title, body, okLabel, onOk, warn) {
    closeDialog();
    const d = document.createElement('div'); d.className = 'ls-dlg'; d.id = 'ls-dlg';
    d.innerHTML = `<form class='ls-dlg-box' role='dialog' aria-modal='true' aria-labelledby='ls-dlg-t'><h4 id='ls-dlg-t'>${title}</h4><div class='ls-dlg-b'>${body}</div>
      <div class='ls-dlg-f'><button type='button' class='ah-alt' data-dlg='cancel'>취소</button><button type='submit' class='ah-play${warn ? ' ah-warn' : ''}'>${okLabel}</button></div></form>`;
    document.body.appendChild(d);
    const form = d.querySelector('form');
    form.addEventListener('submit', e => { e.preventDefault(); if (onOk(form) !== false) closeDialog(); });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-dlg=cancel]')) closeDialog(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') closeDialog(); });
    requestAnimationFrame(() => { d.classList.add('on'); const f = form.querySelector('input:not([type=radio]), select, [type=submit]'); if (f) { f.focus(); if (f.select) f.select(); } });
  }
  function closeDialog() { const d = $('#ls-dlg'); if (d) d.remove(); }
  function toast(msg) {
    let t = $('#ls-toast'); if (!t) { t = document.createElement('div'); t.id = 'ls-toast'; t.className = 'ls-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function askName(title, init, cb) {
    dialog(title, `<label class='ls-dlg-l'>앨범 이름<input name='nm' maxlength='40' value='${esc(init)}' required autocomplete='off'></label>`, '확인', f => {
      const v = f.nm.value.trim(); if (!v) { f.nm.focus(); return false; } cb(v);
    });
  }
  function createAlbum(firstSong) {
    askName('새 앨범 만들기', `나의 앨범 ${mine.length + 1}`, name => {
      const a = { id: newId(), name, tracks: firstSong ? [firstSong] : [] }; mine.push(a); saveMine();
      if (firstSong) { paintShelf(); toast(`「${name}」에 담았어요.`); } else show(a.id);
    });
  }
  function addTo(albumId, songId) {
    const a = myAlbum(albumId); if (!a) return;
    if (a.tracks.includes(songId)) { toast(`이미 「${a.name}」에 있어요.`); return; }
    a.tracks.push(songId); saveMine(); paintShelf(); toast(`「${a.name}」에 담았어요.`);
  }
  // ＋ 를 누르면 · 어느 내 앨범에 담을지 고르는 작은 메뉴
  function addMenu(btn) {
    closeMenu();
    const id = btn.dataset.ladd, m = document.createElement('div'); m.className = 'ls-addmenu'; m.id = 'ls-addmenu'; m.setAttribute('role', 'menu');
    m.innerHTML = `<p>내 앨범에 담기</p>${mine.map(a => `<button type='button' role='menuitem' data-to='${a.id}'${a.tracks.includes(id) ? " class='has'" : ''}>${esc(a.name)}<small>${a.tracks.includes(id) ? '담겨 있음' : a.tracks.length + '곡'}</small></button>`).join('')}<button type='button' role='menuitem' class='new' data-to='__new'>＋ 새 앨범 만들어 담기</button>`;
    document.body.appendChild(m); menuY = scrollY;
    const r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    let x = r.right - w, y = r.bottom + 6; if (y + h > innerHeight - 8) y = r.top - h - 6;
    m.style.left = Math.max(8, x) + 'px'; m.style.top = Math.max(8, y) + 'px';
    m.addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (!b) return; closeMenu(); if (b.dataset.to === '__new') createAlbum(id); else addTo(b.dataset.to, id); });
    const f = m.querySelector('button'); if (f) f.focus();
  }
  function closeMenu() { const m = $('#ls-addmenu'); if (m) m.remove(); }
  // 화면을 크게 굴리면 닫는다 (메뉴를 연 순간의 작은 흔들림은 무시)
  let menuY = 0;
  addEventListener('scroll', () => { const m = $('#ls-addmenu'); if (!m) { menuY = scrollY; return; } if (Math.abs(scrollY - menuY) > 60) closeMenu(); }, { passive: true }); addEventListener('resize', closeMenu);

  // ── 즉석 섞어 듣기 · 몇 곡을, 어디에서 고를지 정하면 그 자리에서 목록을 만든다
  let diceOpt = { n: '10', from: 'omnia' };
  function rollDice(opt) {
    const src = opt.from === 'omnia' ? OMNIA.tracks : opt.from === 'favs' ? favs : (ALBUMS.find(a => a.id === opt.from) || myAlbum(opt.from) || OMNIA).tracks;
    const pool = src.filter(id => idx(id) >= 0).slice();
    for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
    const tracks = opt.n === 'all' ? pool : pool.slice(0, +opt.n);
    const fromName = opt.from === 'omnia' ? '전체' : opt.from === 'favs' ? '좋아요' : album(opt.from).ko;
    dice = { tracks, opt: { ...opt }, desc: `「${fromName}」에서 무작위로 고른 ${tracks.length}곡입니다. 마음에 들면 내 앨범으로 저장하세요.` };
  }
  function diceDialog() {
    const srcs = [['omnia', `전체 (${SONGS.length}곡)`], ...ALBUMS.map(a => [a.id, `${a.ko} (${a.tracks.length}곡)`]), ...(favs.length ? [['favs', `좋아요 (${favs.length}곡)`]] : []), ...mine.filter(a => a.tracks.length).map(a => [a.id, `${a.name} (${a.tracks.length}곡)`])];
    if (!srcs.some(s => s[0] === diceOpt.from)) diceOpt.from = 'omnia';
    const ns = [['5', '5곡'], ['10', '10곡'], ['15', '15곡'], ['all', '모두']];
    dialog('⚄ 지금 바로 섞어 듣기', `<p class='ls-dlg-p'>고른 곳에서 곡을 무작위로 뽑아 바로 틀어요.</p>
      <fieldset class='ls-dlg-n'><legend>몇 곡?</legend>${ns.map(([v, t]) => `<label><input type='radio' name='n' value='${v}'${v === diceOpt.n ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <label class='ls-dlg-l'>어디에서 고를까요?<select name='from'>${srcs.map(([v, t]) => `<option value='${v}'${v === diceOpt.from ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`, '▶ 섞어서 듣기', f => {
      diceOpt = { n: f.n.value, from: f.from.value }; rollDice(diceOpt);
      if (!dice.tracks.length) { toast('고를 곡이 없어요.'); return; }
      show('dice'); playIn('dice', null, { force: true });
    });
  }

  // ── 내 목록 파일로 저장 · 불러오기 (브라우저 기록을 지워도 되살릴 수 있게)
  function exportFile() {
    const data = { app: 'MATHESIS 감상실', saved: new Date().toISOString(), favs, albums: mine };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = `MATHESIS-감상실-내목록-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('내 목록 파일을 내려받았어요.');
  }
  function importFile(file) {
    const r = new FileReader();
    r.onload = () => {
      let d; try { d = JSON.parse(r.result); } catch (e) { toast('이 파일은 읽을 수 없어요.'); return; }
      const fv = Array.isArray(d.favs) ? d.favs.filter(id => idx(id) >= 0) : [], al = Array.isArray(d.albums) ? d.albums : [];
      favs = [...new Set([...favs, ...fv])]; saveFavs();
      let n = 0; al.forEach(x => { if (!x || !Array.isArray(x.tracks)) return; const a = { id: String(x.id || newId()), name: String(x.name || '내 앨범').slice(0, 40), tracks: x.tracks.filter(id => idx(id) >= 0) }; const k = mine.findIndex(m => m.id === a.id); if (k >= 0) mine[k] = a; else mine.push(a); n++; });
      saveMine(); paintShelf(); paintAlbum(); toast(`불러왔어요 · 좋아요 ${fv.length}곡, 내 앨범 ${n}장`);
    };
    r.readAsText(file);
  }

  // ── 판 갈아 끼우기 · 바늘이 들리고 → 판이 빠지고 → 새 판이 들어와 내려앉고 → 바늘이 내려간다
  let swapping = false;
  function setLabel(i) {
    const lab = $('.ls-label'); if (!lab) return;
    lab.style.backgroundImage = `url('${COV(SONGS[i].id)}')`; lab.classList.add('has-cover');
  }
  function paintNow(i) {
    const a = playing ? album(playing) : albumOf(i) ? album(albumOf(i).id) : OMNIA, q = API.order(), k = q.indexOf(i);
    const no = $('#ls-no'); if (no) no.innerHTML = `<span class='ls-alb'>${esc(a.ko)} · ${esc(a.la)}</span> ${String(k + 1).padStart(2, '0')} / ${String(q.length).padStart(2, '0')}`;
    const nx = q[(k + 1) % q.length], up = $('#ls-upnext');
    if (up) up.innerHTML = q.length > 1 ? `다음 곡 · <b>${esc(SONGS[nx].title)}</b>` : '';
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: SONGS[i].title, artist: 'MATHESIS 오디오 감상실', album: a.ko + ' · ' + a.la, artwork: [{ src: new URL(COV(SONGS[i].id), location.href).href, sizes: '360x360', type: 'image/webp' }] }); } catch (e) { }
    }
    $$('.ls-row').forEach(r => r.setAttribute('aria-current', +r.dataset.i === i ? 'true' : 'false'));
  }
  function playIn(albumId, i, opt = {}) {
    const a = album(albumId);
    let q = a.tracks.map(idx).filter(x => x >= 0); if (!q.length) return;
    if (opt.shuffle) { q = q.slice(); for (let k = q.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [q[k], q[j]] = [q[j], q[k]]; } }
    if (i == null) i = q[0];
    playing = a.id; API.setQueue(q); if (a.kind !== 'dice') store.set('mathesis-listen-album', a.id);
    if (i === API.cur() && !opt.force) { if (audio.paused) API.start(); paintNow(i); paintShelf(); return; }
    swap(i);
  }
  function swap(i) {
    const stage = $('#ls-stage');
    const r = stage.getBoundingClientRect(); if (r.top < -r.height * 0.4 || r.top > innerHeight * 0.6) stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (reduce || swapping) { API.load(i, false); setLabel(i); API.start(); paintNow(i); paintShelf(); return; }
    swapping = true; const wasPlaying = !audio.paused; audio.pause();
    stage.classList.add('ls-swap-out');
    setTimeout(() => {
      API.load(i, false); setLabel(i);
      stage.classList.remove('ls-swap-out'); stage.classList.add('ls-swap-in');
      setTimeout(() => { stage.classList.remove('ls-swap-in'); swapping = false; API.start(); }, 760);
    }, wasPlaying ? 620 : 520);
    paintNow(i); paintShelf();
  }

  // ── 잠자기 타이머 · 소리를 천천히 줄이고 멈춘다
  let sleepAt = 0, sleepEnd = false, sleepTick = 0;
  function fadeStop() { const v0 = audio.volume; let k = 0; const t = setInterval(() => { k++; audio.volume = Math.max(0, v0 * (1 - k / 20)); if (k >= 20) { clearInterval(t); audio.pause(); audio.volume = v0; } }, 150); }
  function setSleep(v) {
    clearInterval(sleepTick); sleepAt = 0; sleepEnd = v === 'end'; const left = $('#ls-sleep-left'); if (left) left.textContent = '';
    if (+v > 0) {
      sleepAt = Date.now() + v * 60000;
      sleepTick = setInterval(() => { const r = sleepAt - Date.now(); if (left) left.textContent = fmt(r / 1000); if (r <= 0) { clearInterval(sleepTick); sleepAt = 0; fadeStop(); $('#ls-sleep').value = '0'; if (left) left.textContent = ''; } }, 1000);
    }
  }
  const hookEnded = () => {
    const prev = API.onEnded;
    API.onEnded = cur => { if (sleepEnd) { sleepEnd = false; $('#ls-sleep').value = '0'; return true; } return prev ? prev(cur) : false; };
  };

  // ── 누르기
  document.addEventListener('click', e => {
    if (!e.target.closest('#ls-addmenu, .ls-add')) closeMenu();
    if (e.target.closest('.ls-newal')) { createAlbum(null); return; }
    const sl = e.target.closest('.ls-sleeve');
    if (sl) { show(sl.dataset.al); return; }
    const tool = e.target.closest('#ls-tools [data-tool]');
    if (tool) {
      const t = tool.dataset.tool;
      if (t === 'favs') { if (!favs.length) toast('아직 좋아요한 곡이 없어요. 곡 옆의 ♡ 를 눌러 모아 보세요.'); else { show('favs'); playIn('favs', null, { force: true }); } }
      if (t === 'dice') diceDialog();
      if (t === 'export') exportFile();
      if (t === 'import') $('#ls-import').click();
      return;
    }
    const act = e.target.closest('#ls-ahead [data-act]');
    if (act) {
      const a = act.dataset.act, my = myAlbum(view);
      if (a === 'play') playIn(view, null, { force: true });
      if (a === 'shuffle') playIn(view, null, { shuffle: true, force: true });
      if (a === 'rename' && my) askName('앨범 이름 바꾸기', my.name, v => { my.name = v; saveMine(); paintShelf(); paintAlbum(); });
      if (a === 'delete' && my) dialog('앨범 지우기', `<p class='ls-dlg-p'>「${esc(my.name)}」 앨범을 지울까요? 곡 파일은 그대로 있고, 이 앨범 목록만 사라져요.</p>`, '지우기', () => { mine = mine.filter(x => x !== my); saveMine(); if (playing === my.id) playing = null; show('omnia'); toast('앨범을 지웠어요.'); }, true);
      if (a === 'redice' && dice) { rollDice(dice.opt); show('dice'); playIn('dice', null, { force: true }); }
      if (a === 'keep' && dice) askName('내 앨범으로 저장', `즉석 목록 ${new Date().toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })}`, name => { const n = { id: newId(), name, tracks: dice.tracks.slice() }; mine.push(n); saveMine(); const was = playing === 'dice'; dice = null; if (was) playing = n.id; show(n.id); toast(`「${name}」로 저장했어요.`); });
      if (a === 'link') {
        const url = location.href.split('#')[0] + '#' + view;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { act.innerHTML = '✓ 복사했어요'; }, () => { act.innerHTML = esc(url); });
        setTimeout(() => { act.innerHTML = "<span aria-hidden='true'>🔗</span> 링크 복사"; }, 2200);
      }
      return;
    }
    const add = e.target.closest('.ls-add');
    if (add) { if ($('#ls-addmenu')) closeMenu(); else if (!mine.length) createAlbum(add.dataset.ladd); else addMenu(add); return; }
    const mv = e.target.closest('[data-lmv]');
    if (mv) {
      const my = myAlbum(view), p = +mv.dataset.pos; if (!my) return;
      if (mv.dataset.lmv === 'rm') my.tracks.splice(p, 1);
      else { const j = mv.dataset.lmv === 'up' ? p - 1 : p + 1; if (j < 0 || j >= my.tracks.length) return; [my.tracks[p], my.tracks[j]] = [my.tracks[j], my.tracks[p]]; }
      saveMine(); paintShelf(); paintAlbum();
      if (playing === my.id) API.setQueue(my.tracks.map(idx).filter(x => x >= 0));
      const again = $(`[data-lmv='${mv.dataset.lmv}'][data-pos='${mv.dataset.lmv === 'up' ? p - 1 : mv.dataset.lmv === 'down' ? p + 1 : p}']`); if (again && !again.disabled) again.focus();
      return;
    }
    const fv = e.target.closest('.ls-fav');
    if (fv) {
      const id = fv.dataset.lfav; favs = favs.includes(id) ? favs.filter(x => x !== id) : favs.concat(id); saveFavs();
      if (view === 'favs' && !favs.length) view = 'omnia';
      paintShelf(); if (view === 'favs') paintAlbum(); else { fv.classList.toggle('on', favs.includes(id)); fv.textContent = favs.includes(id) ? '♥' : '♡'; fv.setAttribute('aria-pressed', favs.includes(id)); }
      return;
    }
    const row = e.target.closest('.ls-row');
    if (row) {
      e.stopPropagation(); const i = +row.dataset.i;
      if (i === API.cur() && playing) { if (audio.paused) API.start(); else audio.pause(); return; }
      playIn(query ? (albumOf(i) || OMNIA).id : view, i);
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // 곡이 바뀌면 (다음 곡, 이전 곡, 키보드, 잠금 화면 단추)
  addEventListener('listen-load', e => { setLabel(e.detail); paintNow(e.detail); });
  // 키보드 · F 좋아요
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'f' || e.key === 'F') { const b = $(`.ls-fav[data-lfav='${SONGS[API.cur()].id}']`); if (b) b.click(); }
  });

  // ── 시작 · 주소의 #앨범 또는 #곡, 아니면 지난번 앨범
  // 주소의 # 은 처음 들어온 주소에서 읽는다 (재생기가 곧바로 첫 곡 # 으로 바꾸기 때문)
  let h = ''; try { h = new URL((performance.getEntriesByType('navigation')[0] || {}).name || location.href).hash.slice(1); } catch (e) { h = location.hash.slice(1); }
  const hs = idx(h);
  if (all().some(a => a.id === h)) view = h;
  else if (hs >= 0) view = SONGS[hs].album || 'omnia';
  else view = store.get('mathesis-listen-album') || 'omnia';
  if (!all().some(a => a.id === view)) view = 'omnia';
  playing = view; API.setQueue(album(view).tracks.map(idx).filter(x => x >= 0));
  if (all().some(a => a.id === h) && album(h).tracks.length) { const first = idx(album(h).tracks[0]); if (first !== API.cur()) API.load(first, false); }
  const side = $('.ls-side'); if (side && !$('#ls-upnext')) { const p = document.createElement('p'); p.className = 'ls-upnext'; p.id = 'ls-upnext'; side.insertBefore(p, $('#ls-lyr')); }
  paintTools(); paintShelf(); paintAlbum(); setLabel(API.cur()); paintNow(API.cur());
  document.addEventListener('DOMContentLoaded', hookEnded);
})();
