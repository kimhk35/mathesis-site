(() => {
  const movie = document.querySelector('video');
  const start = document.getElementById('watch');
  const failure = document.getElementById('failure');
  let lang;
  try { lang = localStorage.getItem('mathesis-lang'); } catch {}
  if (lang === 'en' || (!lang && navigator.language?.startsWith('en'))) {
    document.documentElement.lang = 'en';
    document.querySelectorAll('[data-en]').forEach(node => { node.textContent = node.dataset.en; });
    document.title = 'MATHESIS | ' + document.getElementById('title').textContent;
    document.querySelector('.brand').setAttribute('aria-label','MATHESIS home');
  }
  function showPlay() {
    if (movie.error) return showFailure();
    movie.controls = false;
    start.hidden = false;
  }
  function showFailure() {
    start.hidden = true;
    movie.controls = true;
    failure.hidden = false;
  }
  function play() {
    start.hidden = true;
    movie.controls = true;
    movie.play().catch(showPlay);
  }
  start.addEventListener('click', () => { play(); movie.focus({preventScroll:true}); });
  movie.addEventListener('error', showFailure);
  movie.addEventListener('ended', showPlay);
  window.addEventListener('pagehide', () => movie.pause());
  let fromSite = false;
  try { fromSite = new URL(document.referrer).origin === location.origin; } catch {}
  if (fromSite && new URLSearchParams(location.search).get('play') === '1') {
    history.replaceState(null,'',location.pathname);
    play();
  } else showPlay();
})();
