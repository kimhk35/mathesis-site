// 앱 설치 안내 페이지 · 기기에 맞는 안내를 맨 앞에 보여 준다
// app-install.js(defer)가 먼저 준비된 뒤 실행되도록 DOMContentLoaded 를 기다린다
document.addEventListener('DOMContentLoaded',()=>{'use strict';const $=s=>document.querySelector(s);const A=window.MathesisApp;if(!A)return;
const mark=id=>{const c=$(id);if(c)c.classList.add('is-first')};
if(A.inApp()){const n=$('#app-inapp');if(n)n.hidden=false;const h=$('#app-hero');if(h)h.hidden=true;return}
if(A.isAndroid)mark('#app-android');else if(A.isIOS)mark('#app-ios');else mark('#app-pc');
const b=$('#app-pc-install'),sync=()=>{if(b)b.hidden=!A.canPrompt()||A.isAndroid||A.isIOS};sync();addEventListener('beforeinstallprompt',()=>setTimeout(sync,0));
if(b)b.onclick=async()=>{const ok=await A.prompt();sync();if(ok)b.insertAdjacentHTML('afterend','<p class="sub">설치했어요. 바탕화면이나 시작 메뉴에서 MATHESIS를 찾아 열어 보세요.</p>')};
});
