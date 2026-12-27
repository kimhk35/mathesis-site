// 세계 수학관 · 박물관 (3.0, 2026-10-14)
// 전시실 입구(극장처럼 막이 열리고 입장 음악) · 오디오 가이드(브라우저 읽기 기능) · 관람 도장
// 관 입구의 관람 안내와 전시실 배치도 · 로비의 안내 데스크(층별 안내도 · 관람 여권)
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } } };
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  // 관람 기록 · { korea: { t: 4, r: [1, 3] } } (t = 전시실 수, r = 다 본 전시실)
  const KEY = 'mathesis-museum';
  const load = () => { try { return JSON.parse(ls.get(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const save = v => ls.set(KEY, JSON.stringify(v));
  const HALLS = [['korea', '한국관', '韓'], ['east-asia', '동아시아관', '東'], ['islam', '이슬람·아랍관', '智'], ['india', '인도관', '印'], ['orient', '고대 오리엔트관', '泥'], ['africa', '아프리카관', '砂'], ['americas', '고대 아메리카관', '結'], ['silk-road', '지식의 길', '路']];
  function toast(html, ms = 3200) {
    let t = $('#mu-toast'); if (!t) { t = document.createElement('div'); t.id = 'mu-toast'; t.className = 'mu-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms);
  }
  const stampSVG = (ch, on) => `<svg class='mu-stamp${on ? ' on' : ''}' viewBox='0 0 80 80' aria-hidden='true'><circle cx='40' cy='40' r='34' fill='none' stroke='currentColor' stroke-width='3'/><circle cx='40' cy='40' r='28' fill='none' stroke='currentColor' stroke-width='1.2' stroke-dasharray='2 3'/><text x='40' y='50' text-anchor='middle' font-size='28' font-family='Noto Serif KR, serif' font-weight='700' fill='currentColor'>${esc(ch)}</text></svg>`;

  // ───────── 전시실 ─────────
  const gallery = $('.rm-gallery');
  if (gallery) {
    const hid = gallery.dataset.hall, hero = $('.rm-hero'), sec = $('#v-hall');
    const dots = $$('.rm-dots a'), roomNo = Math.max(1, dots.findIndex(a => a.classList.contains('on')) + 1), total = dots.length || 1;
    const title = ($('.rm-ht h2') || {}).textContent || '', en = ($('.rm-en') || {}).textContent || '', kick = ($('.rm-ht .hl-k') || {}).textContent || '', era = ($('.rm-era') || {}).textContent || '';
    const hallName = ($$('.hl-crumb a')[2] || {}).textContent || '';
    const exs = $$('.rm-ex');

    // ── 오디오 가이드 · 명찰마다 「해설 듣기」 (브라우저에 들어 있는 읽기 기능 · 무료)
    const tts = 'speechSynthesis' in window ? window.speechSynthesis : null;
    let speaking = null;
    const voice = () => (tts.getVoices() || []).find(v => /ko(-|_)KR/i.test(v.lang)) || null;
    function stopGuide() { if (tts) tts.cancel(); if (speaking) { speaking.classList.remove('on'); speaking.innerHTML = "<span aria-hidden='true'>🎧</span> 해설 듣기"; } speaking = null; try { window.Mathesis && Mathesis.plazaDuck && Mathesis.plazaDuck(false); } catch (e) { } }
    if (tts) exs.forEach((ex, k) => {
      const pl = $('.rm-plaque', ex); if (!pl) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mu-guide'; b.innerHTML = "<span aria-hidden='true'>🎧</span> 해설 듣기";
      b.setAttribute('aria-label', `전시물 ${roomNo}-${k + 1} 해설 듣기`);
      const no = $('.rm-no', pl); if (no) no.after(b); else pl.prepend(b);
      b.addEventListener('click', () => {
        if (speaking === b) { stopGuide(); return; }
        stopGuide();
        const txt = [$('h3', pl), ...$$('.rm-label div', pl), ...$$('p:not(.rm-no)', pl)].map(n => n.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join('. ').replace(/[『』「」]/g, '');
        const u = new SpeechSynthesisUtterance(txt); u.lang = 'ko-KR'; u.rate = 1; const v = voice(); if (v) u.voice = v;
        u.onend = u.onerror = () => { if (speaking === b) stopGuide(); };
        speaking = b; b.classList.add('on'); b.innerHTML = "<span aria-hidden='true'>■</span> 해설 멈추기";
        try { window.Mathesis && Mathesis.plazaDuck && Mathesis.plazaDuck(true); } catch (e) { }
        tts.speak(u);
      });
    });
    addEventListener('pagehide', () => { if (tts) tts.cancel(); });

    // ── 관람 도장 · 이 방의 전시물을 모두 보면 도장
    let stamped = false;
    const check = () => {
      if (stamped || !exs.length || !exs.every(e => e.classList.contains('in'))) return;
      stamped = true;
      const v = load(), h = v[hid] || (v[hid] = { t: total, r: [] }); h.t = total;
      const fresh = !h.r.includes(roomNo); if (fresh) h.r.push(roomNo); save(v);
      if (!fresh) return;
      const all = h.r.length >= h.t, ch = (HALLS.find(x => x[0] === hid) || [, , '館'])[2];
      setTimeout(() => toast(`${stampSVG(ch, true)}<span><b>${all ? `${esc(hallName)} 관람 완료!` : `전시실 ${roomNo} 관람 도장`}</b><small>${all ? '관람 여권에 이 관의 도장이 찍혔어요.' : `${esc(hallName)} ${h.r.length} / ${h.t} 전시실`}</small></span>`, 4200), 900);
    };
    new MutationObserver(check).observe(gallery, { subtree: true, attributes: true, attributeFilter: ['class'] });

    // ── 전시실 입구 · 극장처럼 · 현판과 전구 띠, 벨벳 막, 핀 조명 → 「입장하기」 → 문 소리·입장 음악 → 막이 열리고 안으로
    const seenKey = 'mathesis-rg-' + location.pathname;
    if (!ss.get(seenKey)) {
      window.__roomHold = true;
      const cs = getComputedStyle(sec || document.body), H = cs.getPropertyValue('--h').trim() || '#2a3a6a', H2 = cs.getPropertyValue('--h2').trim() || '#e3c27a';
      const g = document.createElement('div'); g.className = 'rg'; g.id = 'rg'; g.dataset.hall = hid;
      g.style.setProperty('--h', H); g.style.setProperty('--h2', H2);
      g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'rg-t');
      const bulbs = n => Array.from({ length: n }, (_, k) => `<i style='--k:${k}'></i>`).join('');
      g.innerHTML = `<div class='rg-room'>
        <i class='rg-spot' aria-hidden='true'></i>
        <div class='rg-stage'>
          <div class='rg-marquee'><span class='rg-bulbs t' aria-hidden='true'>${bulbs(18)}</span><span class='rg-bulbs b' aria-hidden='true'>${bulbs(18)}</span>
            <p class='rg-k'>${esc(kick)}</p><h2 id='rg-t'>${esc(title)}</h2><p class='rg-en'>${esc(en)}</p></div>
          <div class='rg-portal'>
            <div class='rg-inside' aria-hidden='true'><i></i><i></i><i></i></div>
            <div class='rg-curtain l' aria-hidden='true'></div><div class='rg-curtain r' aria-hidden='true'></div>
            <div class='rg-valance' aria-hidden='true'></div>
            <div class='rg-ticket'><small>${esc(hallName)} · 전시실 ${ROMAN[roomNo - 1] || roomNo}</small><b>${esc(era)}</b><span>전시물 ${exs.length}점 · 약 ${Math.max(5, exs.length * 2)}분</span></div>
          </div>
          <div class='rg-act'><button type='button' class='rg-go'><span aria-hidden='true'>▶</span> 입장하기</button><button type='button' class='rg-skip'>바로 보기</button></div>
          <p class='rg-note'>입장하면 문 소리와 이 관의 음악이 흘러요 · 음악은 오른쪽 아래 단추로 끌 수 있어요</p>
        </div>
        <i class='rg-floor' aria-hidden='true'></i>
      </div>`;
      document.body.appendChild(g); document.documentElement.classList.add('rg-lock');
      requestAnimationFrame(() => { g.classList.add('on'); $('.rg-go', g).focus({ preventScroll: true }); });
      const close = (withSound) => {
        if (g.classList.contains('open')) return;
        ss.set(seenKey, '1');
        if (withSound) { try { window.Mathesis && Mathesis.roomEnter ? Mathesis.roomEnter() : (window.__roomHold = false); } catch (e) { window.__roomHold = false; } }
        else window.__roomHold = false;
        g.classList.add('open');
        const done = () => { g.remove(); document.documentElement.classList.remove('rg-lock'); const m = $('#main'); if (m) m.focus({ preventScroll: true }); };
        if (reduce || !withSound) { g.classList.add('fast'); setTimeout(done, 420); } else setTimeout(done, 2900);
      };
      $('.rg-go', g).addEventListener('click', () => close(true));
      $('.rg-skip', g).addEventListener('click', () => close(false));
      g.addEventListener('keydown', e => { if (e.key === 'Escape') close(false); if (e.key === 'Tab') { const f = $$('button', g), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
    }
  }

  // ───────── 관 입구 · 관람 안내 + 전시실 배치도 ─────────
  const plan = $('.hl-plan'), hallHero = $('.hl-hero[data-hall]:not(.rm-hero)');
  if (plan && hallHero) {
    const hid = hallHero.dataset.hall, rooms = $$('li', plan).map((li, k) => ({ n: k + 1, title: ($('b', li) || {}).textContent || '', href: ($('a.go', li) || {}).getAttribute?.('href') })).filter(r => r.href);
    if (rooms.length) {
      const v = load(), h = v[hid] || { t: rooms.length, r: [] }, seen = new Set(h.r || []);
      const n = rooms.length, top = Math.ceil(n / 2), W = 640, cw = 560 / top;
      const roomSVG = rooms.map((r, k) => {
        const up = k % 2 === 0, col = Math.floor(k / 2), x = 60 + col * cw + 6, y = up ? 22 : 178, w = cw - 12, hh = 100, on = seen.has(r.n);
        const short = r.title.length > 9 ? r.title.slice(0, 8) + '…' : r.title;
        return `<a href='${esc(r.href)}' class='mu-fp-room${on ? ' on' : ''}' aria-label='전시실 ${r.n} ${esc(r.title)}${on ? ' · 관람함' : ''}'>
          <rect x='${x}' y='${y}' width='${w}' height='${hh}' rx='6'/><rect class='fp-door' x='${x + w / 2 - 14}' y='${up ? y + hh - 3 : y - 3}' width='28' height='6' rx='2'/>
          <text class='fp-rn' x='${x + w / 2}' y='${y + 44}' text-anchor='middle'>${ROMAN[k]}</text><text class='fp-rt' x='${x + w / 2}' y='${y + 70}' text-anchor='middle'>${esc(short)}</text>
          ${on ? `<g class='fp-ok' transform='translate(${x + w - 22} ${y + 20})'><circle r='13'/><path d='M-6 0l4 4 8-8'/></g>` : ''}</a>`;
      }).join('');
      const arrows = rooms.map((r, k) => { const col = Math.floor(k / 2); return `<circle class='fp-step' cx='${60 + col * cw + cw / 2 + (k % 2 ? 10 : -10)}' cy='150' r='3.5'/>`; }).join('');
      const svg = `<svg class='mu-fp' viewBox='0 0 ${W} 300' role='img' aria-label='전시실 배치도'>
        <rect class='fp-hall' x='40' y='10' width='${W - 60}' height='280' rx='14'/>
        <rect class='fp-corr' x='40' y='132' width='${W - 60}' height='36'/>
        <path class='fp-route' d='M10 150 H${W - 30}'/>${arrows}
        <g class='fp-ent'><path d='M4 150 l16 -10 v20z'/><text x='22' y='186' text-anchor='middle'>입구</text></g>
        ${roomSVG}</svg>`;
      const mins = n * 8;
      const box = document.createElement('section'); box.className = 'hl-box mu-guidebox'; box.setAttribute('aria-label', '관람 안내');
      box.innerHTML = `<div class='mu-info'><p class='hl-k'>VISITOR GUIDE · 관람 안내</p><h3>이 관을 둘러보는 법</h3>
          <dl><div><dt>전시실</dt><dd>${n}곳</dd></div><div><dt>관람 시간</dt><dd>약 ${mins}분</dd></div><div><dt>추천 동선</dt><dd>${rooms.map(r => ROMAN[r.n - 1]).join(' → ')}</dd></div><div><dt>내 관람</dt><dd><b>${seen.size}</b> / ${n} 전시실 ${seen.size >= n ? '· 도장 완료' : ''}</dd></div></dl>
          <p class='mu-tip'>전시실마다 처음 들어갈 때 막이 열리며 입장 음악이 흘러요. 명찰의 <b>🎧 해설 듣기</b>를 누르면 설명을 소리로 들을 수 있어요. 한 전시실의 전시물을 모두 보면 <b>관람 도장</b>이 찍혀요.</p>
          <a class='hl-chip go mu-start' href='${esc(rooms[0].href)}'>전시실 ${ROMAN[0]}부터 관람 시작 →</a></div>
        <div class='mu-plan'><p class='mu-cap'>전시실 배치도 <small>방을 누르면 들어가요</small></p>${svg}</div>`;
      const anchor = $('.hl-intro') || hallHero; anchor.after(box);
      // 박물관식 이름 · 수업자료 → 자료실, 이 관의 책 → 도록
      $$('h3').forEach(h3 => { if (h3.textContent.trim() === '수업자료') h3.innerHTML = "자료실 <small class='mu-sub'>수업자료 · PPT · 학습지</small>"; if (h3.textContent.trim() === '전시실 계획') h3.textContent = '전시실 안내'; });
    }
  }

  // ───────── 로비 · 박물관 입장 (3.0) ─────────
  // 불 꺼진 입구 홀 · 매표소 책상(스탠드 불빛과 표 인쇄기) · 벨벳 줄 차단봉 · 천장의 전시 현수막 · 안내도 꽂이 · 대리석 바닥
  // ① 「관람권 받기」 → 인쇄기가 지지직, 표가 나와 앞으로 다가오고 「入場」 도장 쾅
  // ② 「입장하기」 → 벨벳 줄 고리를 풀고 → 천장 조명이 네 줄 차례로 철컥 켜지며 입장 가락 → 안쪽 전시실로 걸어 들어가고 「갤러리의 왈츠」
  const lobbyEl = $('#v-museum');
  const regate = $('[data-regate]'); if (regate) regate.addEventListener('click', () => { try { sessionStorage.removeItem('mathesis-halls-gate'); } catch (e) { } location.reload(); });
  if (lobbyEl && !ss.get('mathesis-halls-gate')) {
    window.__roomHold = true;
    const fx = k => { try { window.Mathesis && Mathesis.museumFx && Mathesis.museumFx(k); } catch (e) { } };
    const v0 = load(); v0._no = (v0._no || Math.floor(1000 + Math.random() * 8000)) + 1; save(v0);
    const d = new Date(), day = `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`, no = String(v0._no).padStart(6, '0');
    const BAN = [['korea', '韓', '한국관', '#2b3f6e', '#e9d29a'], ['islam', '智', '이슬람·아랍관', '#17544f', '#e6d6a8'], ['india', '印', '인도관', '#7a2e1f', '#f0c98e'], ['americas', '結', '고대 아메리카관', '#245238', '#e8dca0']];
    const lamps = r => Array.from({ length: 5 }, (_, k) => `<i class='mg-lamp' style='--c:${k}'><b></b></i>`).join('');
    const g = document.createElement('div'); g.className = 'mg'; g.id = 'mg'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'mg-q');
    g.innerHTML = `<div class='mg-room' aria-hidden='true'>
        <div class='mg-wall'>
          <div class='mg-plate'><small>MVSEVM · MATHESIS</small><b>수 학 박 물 관</b></div>
          <div class='mg-arch'><i></i><i></i><i></i><span>중앙홀 · ATRIVM</span></div>
        </div>
        <div class='mg-floor'></div>
        ${[1, 2, 3, 4].map(r => `<div class='mg-row r${r}'>${lamps(r)}</div>`).join('')}
        ${BAN.map(([id, ch, ko, bg, fg], k) => `<div class='mg-ban b${k}' style='--bg:${bg};--fg:${fg}'><i class='rod'></i><span class='ch'>${ch}</span><span class='ko'>${esc(ko)}</span><span class='en'>WORLD HALLS</span></div>`).join('')}
        <svg class='mg-desk' viewBox='0 0 320 250'>
          <defs><linearGradient id='mgw' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6b4a2b'/><stop offset='1' stop-color='#2e1d10'/></linearGradient>
            <radialGradient id='mgl' cx='.5' cy='0' r='1'><stop offset='0' stop-color='#ffe9b0' stop-opacity='.9'/><stop offset='1' stop-color='#ffe9b0' stop-opacity='0'/></radialGradient></defs>
          <rect x='92' y='6' width='150' height='38' rx='4' fill='#1d1610' stroke='#c9a24e' stroke-width='2'/><text x='167' y='24' text-anchor='middle' class='t1'>TICKETS</text><text x='167' y='38' text-anchor='middle' class='t2'>관 람 권</text>
          <path d='M110 44V70M224 44V70' stroke='#8a6a36' stroke-width='3'/>
          <path class='mg-pool' d='M40 128 L120 80 L200 128Z' fill='url(#mgl)'/>
          <path d='M66 78 L96 56 L120 74' fill='none' stroke='#9a8a6a' stroke-width='4' stroke-linecap='round'/><path d='M104 70 L136 70 L126 84 L114 84Z' fill='#2c5a3a' stroke='#c9a24e'/><ellipse class='mg-bulb' cx='120' cy='85' rx='9' ry='3' fill='#fff1c6'/>
          <rect x='58' y='76' width='18' height='8' rx='2' fill='#3a3a40'/>
          <rect x='190' y='88' width='76' height='42' rx='5' fill='#2a2a30' stroke='#55555e'/><rect x='200' y='96' width='34' height='14' rx='2' fill='#0f2a1a'/><text x='217' y='106' text-anchor='middle' class='lcd'>0${no.slice(-3)}</text>
          <circle class='mg-led' cx='252' cy='103' r='3.5' fill='#4cff8a'/><rect class='mg-slot' x='204' y='122' width='48' height='4' rx='2' fill='#0b0b0d'/>
          <rect x='10' y='130' width='300' height='16' rx='3' fill='#8a6a42'/><rect x='18' y='146' width='284' height='100' fill='url(#mgw)'/>
          <path d='M40 160H280M40 230H280M40 160V230M120 160V230M200 160V230M280 160V230' stroke='rgba(255,220,160,.18)' stroke-width='2' fill='none'/>
        </svg>
        <svg class='mg-rack' viewBox='0 0 150 260'>
          <rect x='20' y='8' width='110' height='30' rx='4' fill='#1d1610' stroke='#c9a24e' stroke-width='1.5'/><text x='75' y='28' text-anchor='middle' class='t2'>안내도 · GUIDE</text>
          <path d='M30 38V250M120 38V250' stroke='#8a6a36' stroke-width='4'/>
          ${[0, 1, 2].map(r => `<rect x='26' y='${70 + r * 58}' width='98' height='6' fill='#6b4a2b'/>` + [0, 1, 2].map(c => `<rect x='${34 + c * 30}' y='${36 + r * 58}' width='24' height='36' rx='1' fill='${['#e9dcc0', '#c9d8e6', '#ead0c4', '#d8e6c9', '#e6dcae', '#d9cbe6', '#f0e2c2', '#cde0e0', '#e8c9c9'][r * 3 + c]}' transform='rotate(${(c - 1) * 4} ${46 + c * 30} ${72 + r * 58})'/>`).join('')).join('')}
          <path d='M14 252H136' stroke='#3a2c18' stroke-width='6' stroke-linecap='round'/>
        </svg>
        <svg class='mg-rope' viewBox='0 0 640 230'>
          <defs><linearGradient id='mgb' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#8a6a2e'/><stop offset='.45' stop-color='#f6dc96'/><stop offset='1' stop-color='#7a5a20'/></linearGradient>
            <linearGradient id='mgr' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#c2283a'/><stop offset='1' stop-color='#5e0d18'/></linearGradient></defs>
          <g class='post'><rect x='72' y='52' width='16' height='150' rx='6' fill='url(#mgb)'/><circle cx='80' cy='48' r='13' fill='url(#mgb)'/><ellipse cx='80' cy='206' rx='42' ry='12' fill='url(#mgb)'/></g>
          <g class='post'><rect x='552' y='52' width='16' height='150' rx='6' fill='url(#mgb)'/><circle cx='560' cy='48' r='13' fill='url(#mgb)'/><ellipse cx='560' cy='206' rx='42' ry='12' fill='url(#mgb)'/></g>
          <g class='mg-cord'><path d='M90 62 Q320 170 550 62' fill='none' stroke='url(#mgr)' stroke-width='14' stroke-linecap='round'/><path d='M90 62 Q320 170 550 62' fill='none' stroke='rgba(255,255,255,.18)' stroke-width='3' stroke-dasharray='3 9' stroke-linecap='round'/><circle cx='550' cy='62' r='7' fill='url(#mgb)'/></g>
          <g class='mg-sign'><rect x='250' y='150' width='140' height='46' rx='5' fill='#f4ead2' stroke='#8a6a2e' stroke-width='2'/><text x='320' y='170' text-anchor='middle' class='s1'>관람권을 보여 주세요</text><text x='320' y='186' text-anchor='middle' class='s2'>PLEASE SHOW YOUR TICKET</text><path d='M320 196V222M300 222H340' stroke='#8a6a2e' stroke-width='4'/></g>
        </svg>
        <div class='mg-dark'></div>
      </div>
      <div class='mg-ticket' aria-hidden='true'>
        <div class='tk-main'><small>MVSEVM MATHESIS</small><b>MATHESIS 수학박물관 관람권</b><span>중앙홀 · 상설전시 여덟 관 · ADMIT ONE</span>
          <dl><div><dt>날짜</dt><dd>${day}</dd></div><div><dt>번호</dt><dd>No. ${no}</dd></div></dl></div>
        <div class='tk-stub'><span>入</span><span>場</span><small>${no.slice(-4)}</small></div>
        <i class='tk-stamp'>入場</i>
      </div>
      <div class='mg-ui'>
        <p class='mg-brand'>MVSEVM MATHESIS · MATHESIS 수학박물관</p>
        <h1 class='mg-q' id='mg-q'>어서 오세요. 관람권을 받아 주세요</h1>
        <p class='mg-sub'>이천육백 년의 수학이 불 꺼진 박물관에서 여러분을 기다립니다</p>
        <div class='mg-act'><button type='button' class='mg-quiet'>소리 없이 들어가기</button><button type='button' class='mg-main' data-step='ticket'><span aria-hidden='true'>🎟</span> 관람권 받기</button></div>
      </div>
      <p class='mg-narr' aria-live='polite'></p>`;
    document.body.appendChild(g); document.documentElement.classList.add('rg-lock');
    requestAnimationFrame(() => { g.classList.add('on'); $('.mg-main', g).focus({ preventScroll: true }); });
    const main = $('.mg-main', g), q = $('.mg-q', g), sub = $('.mg-sub', g), T = [];
    const later = (ms, f) => T.push(setTimeout(f, ms));
    const finish = () => { T.forEach(clearTimeout); g.remove(); document.documentElement.classList.remove('rg-lock'); const m = $('#main'); if (m) m.focus({ preventScroll: true }); };
    const NARR = [[0, '수를 셈하던 손에서, 별을 재던 눈으로,'], [3.15, '끝나지 않은 물음까지.'], [5.75, '여기는 수학박물관입니다.'], [7.45, '자, 함께 들어가 볼까요?']];
    const narrEl = () => $('.mg-narr', g);
    function narrate(done) {
      try { if (localStorage.getItem('mathesis-narr') === '0') { done(); return; } } catch (e) { }
      const root = (document.getElementById('page') || {}).dataset?.root || '../';
      // 박물관 입장 나레이션 (사용자 녹음, 2026-10-15)
      const vo = new Audio(window.MXFiles.url(root + 'assets/halls/museum-narration.mp4')); let fin = false;
      const end = () => { if (fin) return; fin = true; const n = narrEl(); if (n) n.classList.remove('on'); try { Mathesis.plazaDuck && Mathesis.plazaDuck(false); } catch (e) { } done(); };
      try { Mathesis.plazaDuck && Mathesis.plazaDuck(true); } catch (e) { }
      vo.ontimeupdate = () => { const c = NARR.filter(q => vo.currentTime >= q[0]).pop(), n = narrEl(); if (n && c && n.textContent !== c[1]) { n.textContent = c[1]; n.classList.add('on'); } };
      const fallback = () => { const n = narrEl(); if (n) { n.textContent = '수를 셈하던 손에서, 별을 재던 눈으로, 끝나지 않은 물음까지. 여기는 수학박물관입니다.'; n.classList.add('on'); } setTimeout(end, 4500); };
      vo.onended = () => setTimeout(end, 500); vo.onerror = fallback;
      vo.play().catch(fallback);
      T.push(setTimeout(end, 13000));
    }
    const enter = sound => {
      if (g.classList.contains('going')) return;
      g.classList.add('going'); ss.set('mathesis-halls-gate', '1'); ss.set('mathesis-museum-in', '1'); main.disabled = true;
      if (!sound || reduce) {
        window.__roomHold = false; g.classList.add('lit-1', 'lit-2', 'lit-3', 'lit-4', 'unhook', 'walk', 'fast');
        setTimeout(finish, 1100); return;
      }
      fx('rope'); g.classList.add('unhook');
      later(650, () => { try { window.Mathesis && Mathesis.hallsEnter ? Mathesis.hallsEnter() : (window.__roomHold = false); } catch (e) { window.__roomHold = false; } });
      [1, 2, 3, 4].forEach(r => later(650 + 50 + (r - 1) * 450, () => g.classList.add('lit-' + r)));
      // 불이 다 켜지면 녹음한 나레이션 (자막과 함께, 그동안 음악은 낮춘다) → 끝나면 안으로
      let walked = false;
      const walk = () => { if (walked) return; walked = true; g.classList.add('walk'); later(1800, () => g.classList.add('out')); later(2700, finish); };
      later(2500, () => narrate(walk));
      later(16000, walk);
    };
    main.addEventListener('click', () => {
      if (main.dataset.step === 'ticket') {
        main.dataset.step = 'wait'; main.disabled = true; fx('print'); g.classList.add('print');
        later(1500, () => g.classList.add('ticket'));
        later(2300, () => { fx('stamp'); g.classList.add('stamped'); });
        later(2700, () => { main.dataset.step = 'enter'; main.disabled = false; main.innerHTML = "<span aria-hidden='true'>▶</span> 입장하기"; q.textContent = '관람권을 확인했어요. 입장하시겠어요?'; sub.textContent = `No. ${no} · 벨벳 줄을 풀면 전시실에 불이 켜집니다`; main.focus({ preventScroll: true }); });
      } else if (main.dataset.step === 'enter') enter(true);
    });
    $('.mg-quiet', g).addEventListener('click', () => enter(false));
    g.addEventListener('keydown', e => { if (e.key === 'Escape') enter(false); if (e.key === 'Tab') { const f = $$('button:not(:disabled)', g), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  }

  // ───────── 박물관 대문 · 관람 여권 ─────────
  const ppBox = $('[data-mu-passport]');
  if (ppBox) {
    const v = load();
    const doneN = HALLS.filter(([id]) => v[id] && v[id].t && v[id].r.length >= v[id].t).length;
    ppBox.innerHTML = `<div class='mu-passport'><div class='mu-pp-h'><p class='hl-k'>PASSPORT · 관람 여권</p><h3>나의 관람 여권</h3><p>${doneN ? `<b>${doneN}</b> / ${HALLS.length} 관의 도장을 모았어요.` : '상설전시관의 전시실을 다 둘러보면 그 관의 도장이 찍혀요.'} <small>이 브라우저에 저장돼요.</small></p></div><div class='mu-pp-grid'>`
      + HALLS.map(([id, ko, ch]) => { const h = v[id], done = h && h.t && h.r.length >= h.t; return `<a class='mu-pp-slot${done ? ' done' : h ? ' part' : ''}' href='../halls/${id}/index.html'>${stampSVG(ch, done)}<b>${esc(ko)}</b><small>${done ? '관람 완료' : h ? `${h.r.length} / ${h.t} 전시실` : '아직'}</small></a>`; }).join('') + `</div></div>`;
    // 안내도 · 다 본 관에 도장 표시
    $$('.ms-hall').forEach(a => { const h = v[a.dataset.h]; if (h && h.t && h.r.length >= h.t) a.classList.add('done'); else if (h) a.classList.add('part'); });
  }

  // ───────── 로비 · 안내 데스크 (층별 안내도 · 관람 여권) ─────────
  const lobby = $('#v-halls');
  if (lobby) {
    const v = load();
    const doors = Object.fromEntries($$('.hl-door[data-hall]', lobby).map(a => [a.dataset.hall, a.getAttribute('href')]));
    const stamps = HALLS.map(([id, ko, ch]) => {
      const h = v[id], done = h && h.t && h.r.length >= h.t, part = h ? `${h.r.length} / ${h.t}` : '';
      return `<a class='mu-pp-slot${done ? ' done' : h ? ' part' : ''}' href='${esc(doors[id] || id + '/index.html')}'>${stampSVG(ch, done)}<b>${esc(ko)}</b><small>${done ? '관람 완료' : part ? part + ' 전시실' : '아직'}</small></a>`;
    }).join('');
    const doneN = HALLS.filter(([id]) => v[id] && v[id].t && v[id].r.length >= v[id].t).length;
    const floors = [['3F', '명예의 전당 · 특별전시관 · 열람실', '두 명예의 전당 · 매달 바뀌는 기획전 · Annales Mathesis', '../museum/index.html#fl-3f'], ['2F', '상설전시관 · 세계 수학관 (지금 여기)', '한국 · 동아시아 · 이슬람·아랍 · 인도 · 고대 오리엔트 · 아프리카 · 고대 아메리카 · 지식의 길', '#mu-civ'], ['1F', '중앙홀 · 수학사 극장 · Paradox Lab', '유리 지붕 아래 3D 홀과 영상관', '../plaza/index.html'], ['B1', '체험관 · 음악감상실 · 전집 서가', '손으로 해 보는 수학 · MATHESIS의 노래 · 전집 아홉 권', '../handson/index.html']];
    const desk = document.createElement('section'); desk.className = 'mu-desk'; desk.setAttribute('aria-label', '안내 데스크');
    desk.innerHTML = `<div class='mu-leaflet'><p class='hl-k'>MATHESIS 수학박물관 · 층별 안내</p><h3>박물관 안내도 <a class='mu-full' href='../museum/index.html'>전체 안내도 →</a></h3>
        <ol class='mu-floors'>${floors.map(f => `<li><a href='${esc(f[3])}'><span class='fl'>${f[0]}</span><span><b>${esc(f[1])}</b><small>${esc(f[2])}</small></span></a></li>`).join('')}</ol>
        <p class='mu-route'><b>처음 오셨나요?</b> 한국관 → 동아시아관 → 지식의 길 → 이슬람·아랍관 → 인도관 순서를 추천해요.</p></div>
      <div class='mu-passport'><div class='mu-pp-h'><p class='hl-k'>PASSPORT · 관람 여권</p><h3>나의 관람 여권</h3><p>${doneN ? `<b>${doneN}</b> / ${HALLS.length} 관의 도장을 모았어요.` : '전시실을 다 둘러보면 그 관의 도장이 찍혀요.'} <small>이 브라우저에 저장돼요.</small></p></div>
        <div class='mu-pp-grid'>${stamps}</div></div>`;
    const head = $('.hl-vh', lobby); (head || lobby.firstElementChild).after(desk);
    const civ = $$('h3.hl-h', lobby).find(h => h.textContent.trim() === '문명관'); if (civ) civ.id = 'mu-civ';
  }
})();
