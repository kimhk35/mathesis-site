// 수학사 확장 자료실 · 묶음(탭) → 편 목록 → 한 편의 영상·읽기·수업 자료
// 주소 #s2 (묶음), #s2-005 (한 편 보기). 자료는 assets/expansion/<묶음>-data.js 가 window.MATHESIS_EXP 에 넣는다
(() => {
  'use strict';
  const D = window.MATHESIS_EXP, box = document.getElementById('ex-app');
  if (!D || !D.length || !box) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PG = document.getElementById('page'), ROOT = PG ? (PG.dataset.root || '') : '';
  const url = h => window.MXFiles.url(ROOT + h);
  const pad = n => String(n).padStart(2, '0');
  const TEACH = ['교사용 지도서'];

  const find = id => { for (const c of D) { const it = c.items.find(x => x.id === id); if (it) return [c, it]; } return [null, null]; };

  function tabs(cur) {
    if (D.length < 2) return '';
    return `<nav class='ex-tabs' aria-label='시리즈'>${D.map(c => `<a href='#${c.id}' class='ex-tab'${c === cur ? " aria-current='page'" : ''}>${esc(c.name)} <small>${c.items.length}편</small></a>`).join('')}</nav>`;
  }

  function list(c) {
    const extra = (c.extra || []).map(f => `<a class='ex-btn' href='${url(f.href)}' download>${esc(f.label)} · ${f.mb}MB</a>`).join('');
    box.innerHTML = tabs(c) + `<p class='ex-desc'>${esc(c.desc)}</p>${extra ? `<div class='ex-btns'>${extra}</div>` : ''}
      <div class='ex-grid'>${c.items.map(it => {
        const vid = it.files.some(f => f.type === '영상');
        return `<a class='ex-card' href='#${it.id}'>${it.cover ? `<img src='${url(it.cover)}' alt='' loading='lazy'>` : `<span class='ex-noimg'>${pad(it.no)}</span>`}
          <span class='ex-cap'><b>${pad(it.no)}</b> ${esc(it.title)}${vid ? " <i class='ex-play' title='영상 있음'>▶</i>" : ''}</span></a>`;
      }).join('')}</div>`;
  }

  function btn(f) {
    const open = f.type === '웹' || f.type === 'PDF';
    return `<a class='ex-btn${f.type === '웹' ? ' pri' : ''}' href='${url(f.href)}'${open ? " target='_blank' rel='noopener'" : ' download'}>${esc(f.label)} <small>${esc(f.type)} · ${f.mb}MB</small></a>`;
  }

  function detail(c, it) {
    const i = c.items.indexOf(it), prev = c.items[i - 1], next = c.items[i + 1];
    const vids = it.files.filter(f => f.type === '영상'), gifs = it.files.filter(f => f.type === '움직이는 그림');
    const rest = it.files.filter(f => !vids.includes(f) && !gifs.includes(f));
    const learn = rest.filter(f => !TEACH.includes(f.label)), teach = rest.filter(f => TEACH.includes(f.label));
    box.innerHTML = tabs(c) + `<article class='ex-one'>
      <p class='ex-back'><a href='#${c.id}'>← ${esc(c.name)} 목록</a></p>
      <h3><b>${pad(it.no)}</b> ${esc(it.title)}</h3>
      ${vids.map(f => `<figure class='ex-vid'><video controls preload='metadata' playsinline src='${url(f.href)}'></video><figcaption>${esc(f.label)} · ${f.mb}MB · <a href='${url(f.href)}' download>내려받기</a></figcaption></figure>`).join('')}
      ${learn.length ? `<h4>읽기 · 수업 자료</h4><div class='ex-btns'>${learn.map(btn).join('')}</div>` : ''}
      ${gifs.length ? `<div class='ex-gifs'>${gifs.map(f => `<img src='${url(f.href)}' alt='${esc(it.title)} 핵심 원리 움직이는 그림' loading='lazy'>`).join('')}</div>` : ''}
      ${teach.length ? `<h4>선생님용</h4><div class='ex-btns'>${teach.map(btn).join('')}</div>` : ''}
      <nav class='ex-pn'>${prev ? `<a class='ex-btn' href='#${prev.id}'>← ${pad(prev.no)} ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class='ex-btn' href='#${next.id}'>${pad(next.no)} ${esc(next.title)} →</a>` : ''}</nav>
    </article>`;
  }

  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const [c, it] = find(h);
    if (it) { detail(c, it); box.scrollIntoView({ block: 'start' }); return; }
    list(D.find(x => x.id === h) || D[0]);
  }
  addEventListener('hashchange', route);
  route();
})();
