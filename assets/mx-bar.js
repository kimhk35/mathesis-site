// MATHESIS 공통 얇은 띠 (2026-12-08)
// 공통 머리(메뉴)가 없는 방(갤러리·결투·부루마블·전자책 읽기 등) 맨 위에 「MATHESIS › 방 이름 · 속한 곳 · 찾기·전체 방」 띠를 붙인다.
// 방마다 고유한 화면은 그대로 두고, 다른 방으로 가는 길만 하나 놓는다. 이 파일 하나로 동작한다(다른 스크립트 필요 없음).
(() => {
  'use strict';
  if (document.getElementById('mx-bar')) return;
  const P = location.pathname.replace(/^\/mathesis-site\//,'/').replace(/index\.html$/, '').replace(/\/+$/, '/') || '/';
  const ROOMS = [
    // [경로 앞부분, 방 이름, 영어 이름, 속한 곳 이름, 속한 곳 주소]
    ['/books/korea/', '한국관 전자책', 'Korea Hall e-book', '세계 수학관', '/halls/korea/'],
    ['/books/east-asia/', '동아시아관 전자책', 'East Asia e-book', '세계 수학관', '/halls/east-asia/'],
    ['/books/india/', '인도관 전자책', 'India e-book', '세계 수학관', '/halls/india/'],
    ['/books/islam/', '이슬람·아랍관 전자책', 'Islam e-book', '세계 수학관', '/halls/islam/'],
    ['/books/orient/', '고대 오리엔트관 전자책', 'Orient e-book', '세계 수학관', '/halls/orient/'],
    ['/books/africa/', '아프리카관 전자책', 'Africa e-book', '세계 수학관', '/halls/africa/'],
    ['/books/americas/', '고대 아메리카관 전자책', 'Americas e-book', '세계 수학관', '/halls/americas/'],
    ['/books/silk-road/', '지식의 길 전자책', 'Silk Road e-book', '세계 수학관', '/halls/silk-road/'],
    ['/books/omnibus/', '세계 수학의 큰 책', 'The Big Book', '세계 수학관', '/halls/'],
    ['/books/', '세계 수학관 전자책', 'World Halls e-books', '세계 수학관', '/halls/'],
    ['/journal/', '수학사 저널', 'Annales Mathesis', '저널 목록', '/journal/'],
    ['/gallery/', '초상 갤러리', 'Portrait Gallery', '인물 사전', '/people/'],
    ['/catalog/', '초상 인물 목록', 'Portrait Index', '인물 사전', '/people/'],
    ['/biography/', '생각을 남긴 사람들', 'Lives', '인물 사전', '/people/'],
    ['/duel/', '수학자의 결투', 'Mathesis Duel', '놀이터', '/plaza/'],
    ['/marble/', '수학사 부루마블', 'History Marble', '놀이터', '/plaza/'],
    ['/music-videos/', '뮤직비디오', 'Music Videos', '감상실', '/listen/'],
    ['/teacher-guide/', '교사용 사용설명서', 'Teacher’s Guide', '사용설명서', '/manual/']
  ];
  const r = ROOMS.find(x => P.startsWith(x[0]));
  if (!r) return;
  // 방 표시 · mx-bar.css 가 방마다 다른 손질(글자·단추 크기)을 할 때 쓴다
  document.documentElement.dataset.mxRoom = r[0].split('/').filter(Boolean)[0];
  const en = (document.documentElement.lang || 'ko').slice(0, 2) === 'en';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const st = document.createElement('link'); st.id = 'mx-bar-css'; st.rel = 'stylesheet'; st.href = window.MXFiles.mount+'/assets/mx-bar.css?v=20261208';
  const bar = document.createElement('nav'); bar.id = 'mx-bar'; bar.setAttribute('aria-label', en ? 'MATHESIS site path' : 'MATHESIS 사이트 길 안내');
  const find = en ? 'Find · all rooms' : '찾기 · 전체 방';
  bar.innerHTML = `<a class='mxb-home' href='/' title='${en ? 'MATHESIS home' : 'MATHESIS 첫 화면'}'>MATHESIS</a><span class='mxb-sep' aria-hidden='true'>›</span><span class='mxb-here'>${esc(en ? r[2] : r[1])}</span>
    <span class='mxb-go'><a class='mxb-up' href='${r[4]}'>← ${esc(en ? 'Back' : r[3])}</a><a class='mxb-find' href='/sitemap/' aria-label='${find}'><svg viewBox='0 0 16 16' aria-hidden='true'><circle cx='7' cy='7' r='5' fill='none' stroke='currentColor' stroke-width='1.6'/><path d='M11 11 L14.5 14.5' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'/></svg><span>${find}</span></a></span>`;
  (document.head || document.documentElement).appendChild(st);
  const put = () => { if (!document.getElementById('mx-bar')) document.body.prepend(bar); };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
})();
