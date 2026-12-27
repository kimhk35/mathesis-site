// 수학의 흔적 · 주제별 전시실 → 카드 → 재생. 본 편과 이어 볼 편은 이 기기에만 기억한다
// 주소 #098 (98편 보기). 영상과 수업 자료는 별도 공간(D.base)에 있다
(() => {
  'use strict';
  const D = window.MATHESIS_TRACES, box = document.getElementById('tr-app');
  if (!D || !box) return;
  const A = window.Mathesis || {}, root = A.root || '../';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mathesis-traces-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 무시 */ } };
  const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const F = D.films, at = n => F.findIndex(x => x.n === n);
  const hay = F.map(x => norm([x.n, x.t, x.k || '', D.rooms[x.r], ...(x.p || []).map(id => D.people[id].ko + D.people[id].en)].join(' ')));
  let room = -1, query = '';

  const card = (x, seen) => `<a class='tr-card' href='#${x.n}'><span class='tr-thumb'><img src='../assets/traces/thumbs/${x.n}.webp' alt='' loading='lazy' decoding='async' width='640' height='360'>${seen ? "<i class='tr-seen'>봤어요</i>" : ''}</span><span class='tr-cap'><span class='tr-meta'><b>${x.n}</b><span>${esc(x.d)}</span></span><span class='tr-name'>${esc(x.t)}</span></span></a>`;

  function drawList() {
    const list = box.querySelector('#tr-list'), st = load(), seen = new Set(st.seen || []);
    const q = norm(query);
    let html = '', total = 0;
    D.rooms.forEach((r, k) => {
      if (room >= 0 && room !== k) return;
      const it = F.filter((x, i) => x.r === k && (!q || hay[i].includes(q)));
      if (!it.length) return;
      total += it.length;
      html += `<section class='tr-room'><header><h3>${esc(r)}</h3><span>${it[0].n}${it.length > 1 ? '~' + it[it.length - 1].n : ''}편 · ${it.length}편</span></header><div class='tr-grid'>${it.map(x => card(x, seen.has(x.n))).join('')}</div></section>`;
    });
    list.innerHTML = html || `<p class='tr-empty'>찾는 영상이 없어요. 다른 낱말로 찾아보세요.</p>`;
    box.querySelector('#tr-count').textContent = q || room >= 0 ? `${total}편` : `전체 ${F.length}편 · ${seen.size}편 봤어요`;
  }

  function home() {
    const st = load(), last = st.last && F[at(st.last)];
    box.innerHTML = `${last ? `<a class='tr-resume' href='#${last.n}'><img src='../assets/traces/thumbs/${last.n}.webp' alt=''><span><small>이어 보기</small><b>${last.n} · ${esc(last.t)}</b></span></a>` : ''}
      <div class='tr-tools'><input id='tr-q' type='search' placeholder='찾아보기 (예: 조선, 확률, 암호, 페르마)' aria-label='영상 찾아보기' value='${esc(query)}'><span id='tr-count' role='status'></span></div>
      <div class='tr-chips' role='group' aria-label='전시실 고르기'>${['전체', ...D.rooms].map((r, i) => `<button type='button' class='tr-chip' data-room='${i - 1}' aria-pressed='${room === i - 1}'>${esc(r)}</button>`).join('')}</div>
      <div id='tr-list'></div>`;
    box.querySelector('#tr-q').addEventListener('input', e => { query = e.target.value; drawList(); });
    box.querySelectorAll('.tr-chip').forEach(b => b.addEventListener('click', () => {
      room = Number(b.dataset.room);
      box.querySelectorAll('.tr-chip').forEach(c => c.setAttribute('aria-pressed', c === b));
      drawList();
    }));
    drawList();
    document.title = D.pageTitle;
  }

  function quietSite() { try { A.stopSound && A.stopSound(); } catch (e) { /* 무시 */ } }

  function watch(i) {
    const x = F[i], prev = F[i - 1], next = F[i + 1], m = x.m || {};
    const st = load(); st.last = x.n; save(st);
    const link = (key, label) => m[key] ? `<a class='tr-btn' href='${esc(D.base + m[key])}' target='_blank' rel='noopener'>${label}</a>` : '';
    const docs = link('ebook', '전자책 PDF') + link('sheet', '활동지 PDF') + link('ppt', '수업 PPT');
    const people = (x.p || []).map(id => { const p = D.people[id]; return `<a class='tr-person' href='${root}biography/index.html#${id}'><img src='${root}assets/portraits/2026-10/${id}-120.webp' alt='' width='45' height='60' loading='lazy'><span><b>${esc(p.ko)}</b><small>AI 회화 · ${esc(p.label)}</small></span></a>`; }).join('');
    box.innerHTML = `<div class='tr-watch'>
      <div class='tr-bar'><a class='tr-btn' href='#'>← 전시실로</a><span>${esc(D.rooms[x.r])}</span></div>
      <video id='tr-v' controls playsinline preload='metadata' poster='../assets/traces/thumbs/${x.n}.webp' src='https://github.com/kimhk35/mathesis-site/releases/download/media-4.0/traces--v--${x.n}.mp4'></video>
      <p class='tr-err' id='tr-err' hidden>영상을 불러오지 못했어요. 잠시 뒤 다시 누르거나 아래에서 내려받아 보세요.</p>
      <h3><small>수학의 흔적 ${x.n} · ${esc(x.d)}</small>${esc(x.t)}</h3>
      <div class='tr-btns'>${docs || "<span class='tr-soon'>수업 자료 준비 중</span>"}<a class='tr-btn' href='https://github.com/kimhk35/mathesis-site/releases/download/media-4.0/traces--v--${x.n}.mp4' download>영상 내려받기</a></div>
      ${people ? `<div class='tr-people'><p>이 편과 이어지는 인물</p><div>${people}</div></div>` : ''}
      <div class='tr-nav'>${prev ? `<a class='tr-btn' href='#${prev.n}'>← ${prev.n} ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class='tr-btn pri' href='#${next.n}'>${next.n} ${esc(next.t)} →</a>` : "<span class='tr-soon'>마지막 편까지 왔어요</span>"}</div>
    </div>`;
    const v = box.querySelector('#tr-v');
    v.addEventListener('play', quietSite);
    const mark = () => { const s = load(); s.seen = [...new Set([...(s.seen || []), x.n])]; save(s); };
    let marked = false;
    v.addEventListener('timeupdate', () => { if (!marked && v.duration && v.currentTime / v.duration > .8) { marked = true; mark(); } });
    v.addEventListener('error', () => { box.querySelector('#tr-err').hidden = false; });
    document.title = `${x.n} ${x.t} · ${D.pageTitle}`;
    scrollTo(0, 0);
  }

  function route() {
    const old = box.querySelector('#tr-v');
    if (old) { old.pause(); old.removeAttribute('src'); old.load(); }
    const i = at(decodeURIComponent(location.hash.slice(1)));
    if (i >= 0) watch(i); else home();
  }
  addEventListener('hashchange', route);
  route();
})();
