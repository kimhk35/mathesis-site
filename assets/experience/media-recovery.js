/* Mathesis 2.8: recovery stays user controlled; no automatic reload loops. */
(()=>{'use strict';
const safeName=value=>String(value||'mathesis-video').normalize('NFKC').replace(/[^A-Za-z0-9_-]/g,'_').replace(/_+/g,'_').slice(0,90)+'.mp4';
function create(video,ui){let timer=0,source='',destroyed=false;const listeners=[];
 const on=(type,fn)=>{video.addEventListener(type,fn);listeners.push([type,fn])};
 const clear=()=>{clearTimeout(timer);timer=0};
 const hide=()=>{clear();ui.panel.hidden=true;ui.panel.removeAttribute('data-reason')};
 const show=(reason,message)=>{if(destroyed)return;clear();ui.panel.hidden=false;ui.panel.dataset.reason=reason;ui.message.textContent=message;};
 const wait=()=>{clear();if(video.paused||video.ended)return;const mark=video.currentTime||0,expected=source;timer=setTimeout(()=>{timer=0;if(!destroyed&&source===expected&&!video.paused&&!video.ended&&(video.currentTime||0)<=mark+.2)show('stall','영상이 잠시 멈췄습니다. 연결을 기다리거나 MP4를 내려받아 기기의 동영상 플레이어에서 볼 수 있습니다.');},8000)};
 on('error',()=>{const code=video.error?.code;const messages={1:'영상 불러오기가 중단됐습니다.',2:'연결 문제로 영상을 불러오지 못했습니다.',3:'이 브라우저에서 영상을 해석하지 못했습니다.',4:'영상 주소나 지원 형식을 확인할 수 없습니다.'};show('error',(messages[code]||'영상을 재생하지 못했습니다.')+' 아래에서 다시 불러오거나 MP4 파일을 저장해 주세요.');});
 on('waiting',wait);on('stalled',wait);on('playing',hide);on('ended',hide);on('pause',clear);on('emptied',clear);
 const setSource=({src,filename,title})=>{source=src;hide();ui.download.href=src;ui.download.download=safeName(filename);ui.download.setAttribute('aria-label',title+' MP4 내려받기');ui.open.href=src;};
 return {setSource,playRejected(){show('play','브라우저에서 재생을 시작하지 못했습니다. 재생을 다시 누르거나 MP4 파일을 내려받아 보세요.');},reset:hide,destroy(){destroyed=true;clear();listeners.forEach(([t,f])=>video.removeEventListener(t,f));},getState:()=>({source,visible:!ui.panel.hidden,reason:ui.panel.dataset.reason||null,waiting:!!timer})};
}
window.MathesisMediaRecovery={create,safeName};
})();
