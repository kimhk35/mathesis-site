// 발행일 전에는 '발행 예정'만 보인다 (주소에 ?preview 를 붙이면 미리 보기)
(() => { const now = new Date(), pv = /[?&]preview/.test(location.search);
  document.querySelectorAll('.jn-issue[data-open], .sp-show[data-open]').forEach(el => { const d = new Date(el.dataset.open + 'T00:00:00+09:00'); if (pv || now >= d) return;
    el.classList.add('locked'); const n = Math.ceil((d - now) / 86400000); const b = el.querySelector('.jn-dday'); if (b) b.textContent = 'D-' + n; }); })();
