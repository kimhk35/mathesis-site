// 웹툰관 · 작품 고르기 → 회차 목록 → 아래로 내려 읽기. 읽은 화와 이어 볼 곳은 이 기기에만 기억한다
// 주소 #fermat (작품), #fermat-3 (3화 보기)
(() => {
  'use strict';
  const D = window.MATHESIS_WEBTOON, box = document.getElementById('wt-app');
  if (!D || !box) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mathesis-webtoon-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 무시 */ } };
  const byId = id => D.series.find(s => s.id === id);
  const pad = n => String(n).padStart(3, '0');
  const root = (window.Mathesis && window.Mathesis.root) || '../';

  function home(focus) {
    const st = load();
    box.innerHTML = `<div class='wt-series'>${D.series.map(s => {
      const last = st[s.id] && st[s.id].last;
      return `<article class='wt-sr' id='s-${s.id}'><a href='#${s.id}-1' class='wt-cover'><img src='${esc(window.MXFiles.library+'webtoon/'+s.cover)}' alt='${esc(s.title)} 표지' loading='lazy'></a><div><h3>${esc(s.title)}</h3><p class='wt-meta'>${esc(s.sub)} · 전 ${s.episodes.length}화</p><p class='wt-desc'>${esc(s.desc)}</p><div class='wt-btns'><a class='wt-btn pri' href='#${s.id}-1'>1화부터 보기</a>${last ? `<a class='wt-btn' href='#${s.id}-${last}'>이어 보기 (${last}화)</a>` : ''}<a class='wt-btn' href='${esc(s.pdf)}' target='_blank' rel='noopener'>PDF 전체 (${s.pdfMB}MB)</a>${s.person ? `<a class='wt-btn' href='${root}person/index.html#${esc(s.person)}'>인물 페이지</a>` : ""}</div></div></article>`;
    }).join('')}</div>` + D.series.map(s => {
      const read = new Set((st[s.id] && st[s.id].read) || []);
      return `<section class='wt-eps-wrap' id='eps-${s.id}'><h3>${esc(s.title)} · 회차</h3><div class='wt-eps'>${s.episodes.map(e => `<a class='wt-ep${read.has(e.no) ? ' read' : ''}' href='#${s.id}-${e.no}'><b>${esc(e.label)}</b>${esc(e.title)}</a>`).join('')}</div></section>`;
    }).join('');
    if (focus) { const el = document.getElementById('eps-' + focus); if (el) el.scrollIntoView({ block: 'start' }); }
    else scrollTo(0, 0);
  }

  function reader(s, no) {
    const e = s.episodes[no - 1], next = s.episodes[no], prev = s.episodes[no - 2];
    const pages = []; for (let p = e.from; p <= e.to; p++) pages.push(p);
    const st = load(); st[s.id] = st[s.id] || { read: [] }; st[s.id].last = no;
    if (!st[s.id].read.includes(no)) st[s.id].read.push(no); save(st);
    const nav = `<a class='wt-btn' href='#${s.id}'>← 목록</a><b>${esc(e.label)} · ${esc(e.title)}</b>${next ? `<a class='wt-btn' href='#${s.id}-${no + 1}'>다음 화 →</a>` : '<span></span>'}`;
    box.innerHTML = `<div class='wt-reader'><div class='wt-bar'>${nav}</div>${pages.map((p, k) => `<img src='https://kimhk35.github.io/mathesis-library/webtoon/img/${s.id}/${pad(p)}.webp' alt='${esc(e.label)} ${k + 1}쪽' width='909' height='1286' ${k > 1 ? "loading='lazy'" : ''} decoding='async'>`).join('')}<div class='wt-end'><p>${esc(s.title)} · ${esc(e.label)} 끝</p><div class='wt-btns'>${prev ? `<a class='wt-btn' href='#${s.id}-${no - 1}'>← 이전 화</a>` : ''}${next ? `<a class='wt-btn pri' href='#${s.id}-${no + 1}'>${esc(next.label)} 「${esc(next.title)}」 보기 →</a>` : `<span class='wt-done'>완결 — 끝까지 읽었어요</span>`}<a class='wt-btn' href='#${s.id}'>회차 목록</a>${s.person ? `<a class='wt-btn' href='${root}person/index.html#${esc(s.person)}'>인물 페이지</a>` : ""}</div></div></div>`;
    scrollTo(0, 0);
  }

  function route() {
    const m = /^([a-z][a-z0-9]*)(?:-(\d+))?$/.exec(decodeURIComponent(location.hash.slice(1)));
    const s = m && byId(m[1]);
    if (s && m[2] && +m[2] >= 1 && +m[2] <= s.episodes.length) return reader(s, +m[2]);
    home(s ? s.id : null);
  }
  addEventListener('hashchange', route);
  route();
})();
