// 앱 설치 도우미 · 서비스 워커 등록, 앱 안 실행 감지, 안드로이드 첫 방문 알림
(()=>{'use strict';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
// 앱(APK)으로 처음 열릴 때 주소 앞에 android-app:// 이 붙는다 · 한 번 확인되면 기억한다
if((document.referrer||'').startsWith('android-app://'))store.set('mx-in-app','1');
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches}catch(e){return false}};
const inApp=()=>store.get('mx-in-app')==='1'||standalone()||navigator.standalone===true;
const isAndroid=/Android/i.test(navigator.userAgent||'');
const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js', window.MXFiles.base)).catch(()=>{}));
let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;document.documentElement.classList.add('mx-can-install')});
window.MathesisApp={inApp,isAndroid,isIOS,canPrompt:()=>!!deferred,prompt:async()=>{if(!deferred)return false;deferred.prompt();const r=await deferred.userChoice.catch(()=>null);deferred=null;return r&&r.outcome==='accepted'}};
if(inApp())document.documentElement.classList.add('mx-in-app');
// 안드로이드 휴대폰으로 처음 들어오면 아래쪽에 작은 알림을 한 번 띄운다 · 닫으면 다시 뜨지 않는다
function banner(){if(!isAndroid||inApp()||store.get('mx-app-banner')==='closed'||/\/app\/(index\.html)?$/.test(location.pathname))return;
  const root=(document.querySelector('script[src*="app-install.js"]')?.getAttribute('src')||'assets/app-install.js').replace(/assets\/app-install\.js.*$/,'');
  const el=document.createElement('aside');el.className='mx-app-banner';el.setAttribute('aria-label','앱 설치 안내');
  el.innerHTML=`<img src="${root}assets/app-icons/icon-192.png" alt="" width="40" height="40"><div><b>MATHESIS 앱으로 보기</b><span>홈 화면에서 바로 열고 전체 화면으로 봐요</span></div><a href="${root}app/index.html">설치 안내</a><button type="button" aria-label="알림 닫기">✕</button>`;
  const st=document.createElement('style');st.textContent=`.mx-app-banner{position:fixed;left:12px;right:12px;bottom:calc(var(--dock,0px) + 12px + env(safe-area-inset-bottom,0px));z-index:1500;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:16px;background:#0f2230;color:#f1e8d4;border:1px solid #d6b36a55;box-shadow:0 14px 40px #0007;font:14px/1.4 "Noto Sans KR",sans-serif;animation:mxAppIn .25s ease}
@keyframes mxAppIn{from{transform:translateY(20px);opacity:0}}
.mx-app-banner img{border-radius:10px;flex:none}.mx-app-banner div{flex:1;min-width:0;display:flex;flex-direction:column}
.mx-app-banner b{font-size:14.5px}.mx-app-banner span{font-size:12.5px;color:#a9bcc5}
.mx-app-banner a{flex:none;padding:8px 14px;border-radius:999px;background:#d6b36a;color:#10202c;font-weight:700;text-decoration:none;font-size:13.5px}
.mx-app-banner button{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:#c9d5d8;font-size:15px;cursor:pointer}
@media (prefers-reduced-motion:reduce){.mx-app-banner{animation:none}}@media print{.mx-app-banner{display:none}}`;
  document.head.append(st);document.body.append(el);
  const close=()=>{store.set('mx-app-banner','closed');el.remove()};
  el.querySelector('button').onclick=close;el.querySelector('a').addEventListener('click',()=>store.set('mx-app-banner','closed'));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(banner,1800));else setTimeout(banner,1800);
})();
