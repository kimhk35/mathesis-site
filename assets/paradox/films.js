/* Local 1080p M1 films. Native controls, one active owner, no autoplay or eager media fetch. */
(()=>{'use strict';
const base=new URL('.',document.currentScript?.src||document.baseURI),url=p=>window.MXFiles.url(new URL(p,base).href);
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let video=null,ui=null,item=null,generation=0,intent=0,wanted=false,waitTimer=0;
const fmt=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n)%60)).padStart(2,'0');
function cancelWait(){clearTimeout(waitTimer);waitTimer=0}
function note(text){if(ui)ui.status.textContent=text}
function current(media,mark){return video===media&&generation===mark}
function pause(){wanted=false;intent++;cancelWait();video?.pause()}
function clear(){pause();generation++;if(video){video.removeAttribute('src');video.load()}video=null;ui=null;item=null}
function warning(){note('영상 불러오기가 지연되고 있습니다. 다시 재생하거나 아래 MP4 내려받기로 기기에서 볼 수 있습니다.');if(ui)ui.retry.hidden=false}
function watch(media,mark){cancelWait();const position=media.currentTime||0;waitTimer=setTimeout(()=>{if(current(media,mark)&&wanted&&!document.hidden&&(media.currentTime||0)<=position+.1)warning()},8000)}
async function play(retry=false){
 if(!video||!item||document.hidden)return;
 const media=video,mark=generation,request=++intent;window.MathesisParadoxNarration?.pause();
 if(retry){media.load();note('영상을 다시 불러오고 있습니다.');}
 wanted=true;window.MathesisAudioSupport?.claim(media);watch(media,mark);
 try{await media.play();if(!current(media,mark)){media.pause();return}if(request!==intent||!wanted||document.hidden){if(!wanted||document.hidden)media.pause();return}note('해설 영상을 보고 있어요. 언제든 멈추고 생각할 수 있습니다.')}
 catch(error){if(!current(media,mark)||request!==intent)return;wanted=false;cancelWait();ui.retry.hidden=false;note(error?.name==='NotAllowedError'?'브라우저가 재생을 기다리고 있습니다. 영상 재생 버튼을 다시 눌러 주세요.':'영상을 시작하지 못했습니다. 다시 재생하거나 MP4 파일을 내려받아 주세요.')}
}
function mount(host,id){
 clear();item=(window.MATHESIS_PARADOX_FILMS?.items||[]).find(x=>x.id===id)||null;
 if(!host||!item){if(host)host.innerHTML='<p>영상 정보를 찾지 못했습니다. 본문과 해설로 계속 탐구할 수 있습니다.</p>';return}
 const film=item,mark=generation;
 host.innerHTML='<section class="pl-film" aria-labelledby="pl-film-title"><div class="pl-film-heading"><h3 id="pl-film-title">모비와 함께 보는 역설 이야기</h3><span>1080p · 한국어 내레이션 · '+fmt(film.duration)+'</span></div><video data-film="video" controls playsinline preload="none" width="1920" height="1080" poster="'+E(url(film.poster))+'" src="'+E(url(film.file))+'" aria-label="'+E(film.title)+' 2D 해설 영상" aria-describedby="pl-film-status"><track kind="captions" src="'+E(url(film.vtt))+'" srclang="ko" label="한국어 자막">이 브라우저에서는 영상을 재생할 수 없습니다. 아래 MP4 내려받기를 이용해 주세요.</video><div class="pl-film-actions"><button type="button" data-film="retry" hidden>영상 다시 재생</button>'+(window.MathesisKit?'':'<a data-film="download" href="'+E(url(film.file))+'" download="MATHESIS_Paradox_'+E(film.id)+'.mp4">1080p MP4 내려받기 ↓</a><a href="'+E(url(film.vtt))+'" download="MATHESIS_Paradox_'+E(film.id)+'.vtt">한국어 자막 VTT ↓</a>')+'</div><p id="pl-film-status" data-film="status" role="status">재생 버튼을 누르면 영상이 시작됩니다. 질문 뒤에는 5초 동안 생각할 시간이 있습니다.</p>'+(window.MathesisKit?window.MathesisKit.html({extra:'<a href="'+E(url(film.vtt))+'" download="MATHESIS_Paradox_'+E(film.id)+'.vtt">한국어 자막 VTT</a>'}).replace('data-kit-file="mp4"','data-kit-file="mp4" data-film="download"'):'')+'<details class="pl-film-transcript"><summary>영상과 같은 자막 원고 읽기</summary>'+film.captions.map(c=>'<p><span class="pl-cue-time">'+fmt(c.start)+'</span> '+E(c.text)+'</p>').join('')+'</details><p class="pl-note">AI로 제작한 2D 캐릭터와 합성 내레이션을 사용합니다. 자막·수식과 함께 주제별 조건을 확인해 보세요.</p></section>';
 const q=k=>host.querySelector('[data-film="'+k+'"]');window.MathesisKit?.fill(host.querySelector('.mx-kit'),'paradox',film.id,url(film.file));video=q('video');ui={status:q('status'),retry:q('retry')};const media=video;
 media.addEventListener('play',()=>{if(!current(media,mark)||document.hidden){media.pause();return}wanted=true;window.MathesisParadoxNarration?.pause();window.MathesisAudioSupport?.claim(media);watch(media,mark)});
 media.addEventListener('playing',()=>{if(!current(media,mark)||document.hidden){media.pause();return}if(media.paused)return;wanted=true;cancelWait();ui.retry.hidden=true;note('해설 영상을 보고 있어요. 언제든 멈추고 생각할 수 있습니다.')});
 media.addEventListener('pause',()=>{if(!current(media,mark))return;wanted=false;cancelWait()});
 media.addEventListener('ended',()=>{if(!current(media,mark))return;wanted=false;cancelWait();note('영상이 끝났습니다. 아래 탐구 활동과 해설로 생각을 이어 가세요.')});
 media.addEventListener('error',()=>{if(!current(media,mark))return;wanted=false;cancelWait();ui.retry.hidden=false;note('영상 파일을 불러오지 못했습니다. 다시 재생하거나 MP4 파일을 내려받아 주세요.')});
 for(const event of ['waiting','stalled'])media.addEventListener(event,()=>{if(current(media,mark)&&wanted)watch(media,mark)});
 media.addEventListener('timeupdate',()=>{if(current(media,mark)&&!media.paused&&media.readyState>=3)cancelWait()});
 q('retry').onclick=()=>play(true);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);
window.MathesisParadoxFilms={mount,pause,clear,play,getState:()=>({id:item?.id||null,wanted,playing:!!video&&!video.paused,position:video?.currentTime||0})};
})();
