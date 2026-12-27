/* Paradox Lab cinematic 2D entrance. A single, locally mixed soundtrack includes
 * the user's supplied question recording. Playback starts only after a gesture. */
(function(global){
'use strict';
const scriptURL=typeof document!=='undefined'?(document.currentScript?.src||document.baseURI):'';
const url=path=>scriptURL?new URL(path,scriptURL).href:path;
const posterURL=url('art/grand-lobby.webp'),soundtrackURL=window.MXFiles.url(url('art/entry-supplied-voice-mix.mp3')),musicURL=url('../audio/entrance-bgm.mp3');
let serial=0;
function create(host,options={}){
 if(!host||typeof host.appendChild!=='function')throw Error('Entrance host required');
 const root=document.createElement('section'),id='mple-'+(++serial);root.className='mple-entry';root.setAttribute('aria-label','패러독스 랩 입장');root.setAttribute('tabindex','-1');
 root.innerHTML=`<div class="mple-world" aria-hidden="true"><img class="mple-poster" data-mple="poster" alt=""><canvas class="mple-canvas" data-mple="canvas" hidden></canvas><div class="mple-shade"></div></div>
 <header class="mple-header"><p class="mple-brand">MATHESIS <span>THE QUESTION THEATER</span></p><span class="mple-index">직관 너머, 질문의 문을 열다</span></header>
 <div class="mple-intro" data-mple="intro"><div class="mple-title"><p class="mple-eyebrow">A LABORATORY OF QUESTIONS</p><h2>PARADOX LAB</h2><p class="mple-subtitle">상식의 문을 지나, 질문의 공간으로.</p></div><div class="mple-invitation"><div class="mple-actions"><button class="mple-start" type="button" data-mple="start">질문의 문 열기 <span aria-hidden="true">↗</span></button><button class="mple-quiet" type="button" data-mple="quiet">소리 없이 입장</button></div><p class="mple-hint" data-mple="hint">12초의 입장 장면 · 언제든 건너뛸 수 있어요</p></div></div>
 <div class="mple-caption" data-mple="caption" aria-hidden="true"><span>BEYOND INTUITION</span><p>당연하다고 믿었던 것이<br><em>정말 맞을까요?</em></p><i aria-hidden="true"></i></div>
 <div class="mple-arrival" data-mple="arrival" aria-hidden="true"><span>30 QUESTIONS · FIVE WAYS TO THINK</span><p>이제, 당신의 직관을<br>실험할 차례입니다.</p></div>
 <div class="mple-bottom"><div class="mple-controls" role="group" aria-label="입장 장면 재생 조절"><button class="mple-control" type="button" data-mple="pause" hidden>일시 정지</button><button class="mple-control" type="button" data-mple="skip">바로 질문 보기 <span aria-hidden="true">→</span></button><span class="mple-time" data-mple="time" aria-hidden="true">0:00 / 0:12</span><span class="mple-divider" aria-hidden="true"></span><button class="mple-control" type="button" data-mple="audio-retry" hidden>소리 다시 켜기</button><button class="mple-control" type="button" data-mple="mute" aria-pressed="false" aria-label="입장 음악과 질문 음성 음소거">소리 켜짐</button><label class="mple-volume" for="${id}-volume">음량<input id="${id}-volume" data-mple="volume" type="range" min="0" max="1" step=".05" value=".65" aria-label="입장 음악과 질문 음성 음량"></label></div><p class="mple-status" data-mple="status" role="status" aria-live="polite">입장 버튼을 누르면 음악과 질문 음성이 시작해요.</p></div><div class="mple-progress" aria-hidden="true"><span data-mple="progress"></span></div><p class="mple-sr">따뜻한 호박빛 조명 아래 웅장한 청록색 양문이 열리고, 책과 수학 조형물이 있는 연구실로 천천히 다가가는 2D 입장 장면입니다. 당연하다고 믿었던 것이 정말 맞을까요? 입장이 끝나면 30개의 질문 목록으로 이동합니다.</p>`;
 host.appendChild(root);const $=key=>root.querySelector('[data-mple="'+key+'"]'),canvas=$('canvas');$('poster').src=posterURL;
 const duration=12,motion=global.matchMedia?.('(prefers-reduced-motion: reduce)'),lite=!!global.MathesisPerformance?.lite;
 let state='idle',elapsed=0,at=0,raf=0,timer=0,scene=null,disposed=false,completed=false,reduced=!!motion?.matches,fallback=false,muted=false,volume=.65,lastPaint=-Infinity;
 let audio=null,audioAllowed=false,audioToken=0,audioFailed=false,audioFallback=false,internalPause=false,audioWaiting=false,audioWaitTimer=0;
 const listeners=[],now=()=>global.performance.now()/1000,time=()=>Math.min(duration,elapsed+(state==='playing'&&!audioWaiting?Math.max(0,now()-at):0));
 function listen(target,type,fn){target.addEventListener(type,fn);listeners.push(()=>target.removeEventListener(type,fn));}
 function status(text){$('status').textContent=text;}
 function cancelFrame(){if(raf){global.cancelAnimationFrame(raf);raf=0;}if(timer){global.clearTimeout(timer);timer=0;}}
 function releaseAudioWait(){if(audioWaitTimer){global.clearTimeout(audioWaitTimer);audioWaitTimer=0;}if(audioWaiting){audioWaiting=false;at=now();}}
 function waitForAudio(){if(audioWaiting)return;elapsed=time();audioWaiting=true;audioWaitTimer=global.setTimeout(()=>{if(disposed||!audioWaiting)return;audioAllowed=false;pauseAudio();audioProblem('소리 준비가 늦어 글과 함께 시작해요. 소리 다시 켜기로 재시도할 수 있어요.');},2000);}
 function pauseAudio(reset=false){audioToken++;releaseAudioWait();if(!audio)return;internalPause=true;audio.pause();if(reset)try{audio.currentTime=0;}catch{}internalPause=false;}
 function setGain(){if(audio){audio.muted=muted;audio.volume=volume;}}
 function audioProblem(message){releaseAudioWait();audioFailed=true;$('audio-retry').hidden=false;status(message);}
 function playAudio(){
  if(!audioAllowed||state!=='playing'||disposed||document.hidden)return;
  if(!audio){
   audio=document.createElement('audio');audio.preload='none';audio.src=soundtrackURL;audio.setAttribute('aria-hidden','true');root.appendChild(audio);
   listen(audio,'error',()=>{if(disposed||completed)return;if(!audioFallback){audioFallback=true;audioToken++;audio.src=musicURL;status('질문 음성을 불러오지 못해 음악과 글로 입장해요.');if(state==='playing')playAudio();}else audioProblem('소리를 불러오지 못했어요. 글과 함께 입장을 계속할 수 있어요.');});
   listen(audio,'pause',()=>{if(!internalPause&&audioAllowed&&state==='playing'&&audio.paused&&!audio.ended)pause();});
   listen(audio,'play',()=>{if(disposed||state!=='playing'||!audioAllowed||document.hidden)pauseAudio();});
  }
  if(!audio.paused){setGain();return;}
  waitForAudio();const token=++audioToken,media=audio,source=media.src;setGain();try{media.currentTime=time();}catch{}
  try{global.MathesisAudioSupport?.claim(media);const p=media.play();p?.then?.(()=>{if(token!==audioToken){if(disposed||state!=='playing'||!audioAllowed||media.src!==source)media.pause();return;}if(disposed||state!=='playing'||document.hidden){media.pause();return;}releaseAudioWait();audioFailed=false;$('audio-retry').hidden=true;}).catch?.(error=>{if(token!==audioToken||disposed)return;audioProblem(error?.name==='NotAllowedError'?'브라우저가 소리를 기다리고 있어요. 소리 다시 켜기를 눌러 주세요.':'소리를 시작하지 못했어요. 소리 다시 켜기로 재시도할 수 있어요.');});if(!p?.then)releaseAudioWait();}catch{audioProblem('소리 없이 입장 중이에요. 소리 다시 켜기로 재시도할 수 있어요.');}
 }
 function useFallback(){fallback=true;try{scene?.dispose();}catch{}scene=null;canvas.hidden=true;$('poster').hidden=false;}
 function draw(t){if(!scene||disposed||document.hidden)return;try{scene.render(t,{reducedMotion:reduced});}catch{useFallback();status('정지 장면과 함께 입장을 계속해요.');}}
 function paint(force=false){
  const t=time();$('time').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:12';$('progress').style.transform='scaleX('+(t/duration)+')';
  const question=state!=='idle'&&(reduced||t>=2.9&&t<10.2),arriving=state!=='idle'&&!reduced&&t>=10.2;
  root.classList.toggle('mple-questioning',question);root.classList.toggle('mple-arriving',arriving);$('caption').setAttribute('aria-hidden',String(!question));$('arrival').setAttribute('aria-hidden',String(!arriving));
  if(force||!reduced)draw(t);
 }
 function schedule(){cancelFrame();if(state!=='playing'||disposed||document.hidden)return;if(reduced)timer=global.setTimeout(tick,250);else raf=global.requestAnimationFrame(tick);}
 function tick(){raf=0;timer=0;if(disposed||state!=='playing'||document.hidden)return;if(time()>=duration){finish('finished');return;}if(now()-lastPaint>=(lite?1/15:1/30)||reduced){paint();lastPaint=now();}if(reduced)timer=global.setTimeout(tick,250);else raf=global.requestAnimationFrame(tick);}
 function finish(reason){if(disposed||completed)return;completed=true;elapsed=duration;state='completed';cancelFrame();pauseAudio(true);paint(true);$('intro').hidden=true;$('caption').hidden=true;$('arrival').hidden=true;$('pause').hidden=true;$('skip').disabled=true;root.classList.add('mple-completed');status('30개의 질문을 만나 보세요.');options.onComplete?.({reason:reason||'finished'});}
 function begin(withAudio){
  if(disposed||completed||state==='playing')return;if(state==='paused'){if(withAudio)audioAllowed=true;resume();return;}
  try{options.stopSound?.();}catch{}global.MathesisParadoxNarration?.pause();global.MathesisParadoxFilms?.pause();
  audioAllowed=!!withAudio;elapsed=0;at=now();state='playing';$('intro').hidden=true;$('pause').hidden=false;$('pause').textContent='일시 정지';root.classList.add('mple-started');
  if(document.hidden){pause();return;}status(reduced?'움직임 없이 질문을 만나요. 바로 질문 보기로 건너뛸 수 있어요.':'질문의 문이 열립니다.');paint(true);playAudio();schedule();$('pause').focus({preventScroll:true});
 }
 function pause(){if(disposed||state!=='playing')return;elapsed=time();state='paused';cancelFrame();pauseAudio();$('pause').textContent='계속 보기';status('잠시 멈췄어요. 계속 보기를 눌러 이어가세요.');}
 function resume(){if(disposed||state!=='paused'||document.hidden)return;at=now();state='playing';$('pause').textContent='일시 정지';status('질문의 공간으로 입장 중이에요.');paint(true);playAudio();schedule();}
 function skip(){finish('skipped');}
 function reset(){if(disposed)return;state='idle';cancelFrame();pauseAudio(true);elapsed=0;completed=false;audioAllowed=false;audioFailed=false;lastPaint=-Infinity;root.classList.remove('mple-started','mple-questioning','mple-arriving','mple-completed');$('intro').hidden=false;$('caption').hidden=false;$('arrival').hidden=false;$('pause').hidden=true;$('skip').disabled=false;$('audio-retry').hidden=true;status(reduced?'움직임을 줄인 입장 장면을 준비했어요.':'입장 버튼을 누르면 음악과 질문 음성이 시작해요.');paint(true);}
 function mute(){muted=!muted;$('mute').setAttribute('aria-pressed',String(muted));$('mute').textContent=muted?'소리 꺼짐':'소리 켜짐';setGain();}
 function updateMotion(){reduced=!!motion?.matches;root.classList.toggle('mple-reduced',reduced);$('hint').textContent=reduced?'움직임 없이 질문을 만나요 · 언제든 건너뛸 수 있어요':'12초의 입장 장면 · 언제든 건너뛸 수 있어요';paint(true);if(state==='playing')schedule();}
 listen($('start'),'click',event=>begin(event.isTrusted));
 listen($('quiet'),'click',()=>{if(!muted)mute();begin(false);});
 listen($('pause'),'click',event=>{if(event.isTrusted)audioAllowed=true;state==='playing'?pause():resume();});
 listen($('skip'),'click',skip);
 listen($('audio-retry'),'click',event=>{if(!event.isTrusted||disposed||completed)return;audioAllowed=true;audioFailed=false;if(muted)mute();if(volume===0){volume=.65;$('volume').value=String(volume);}if(state==='paused')resume();else if(state==='idle')begin(true);else playAudio();});
 listen($('mute'),'click',event=>{mute();if(!muted&&event.isTrusted&&state==='playing'){audioAllowed=true;playAudio();}});
 listen($('volume'),'input',event=>{volume=Math.max(0,Math.min(1,Number($('volume').value)||0));setGain();if(event.isTrusted&&volume>0&&state==='playing'){audioAllowed=true;playAudio();}});
 listen(root,'keydown',event=>{if(event.key==='Escape'&&!completed){event.preventDefault();event.stopPropagation?.();skip();}});
 listen(document,'visibilitychange',()=>{if(document.hidden)pause();else draw(time());});listen(global,'pagehide',pause);
 const resize=()=>{if(!disposed&&!document.hidden)draw(time());};listen(global,'resize',resize);
 let observer=null;if(global.ResizeObserver){observer=new global.ResizeObserver(resize);observer.observe(root);}
 if(motion?.addEventListener)listen(motion,'change',updateMotion);else if(motion?.addListener){motion.addListener(updateMotion);listeners.push(()=>motion.removeListener(updateMotion));}
 try{if(!global.ParadoxLabScene)throw Error('Renderer unavailable');scene=global.ParadoxLabScene.create(canvas,{lite,onReady(){if(disposed)return;canvas.hidden=false;$('poster').hidden=true;draw(time());},onError:useFallback});}catch{useFallback();}
 const viewportObserver=global.IntersectionObserver?new global.IntersectionObserver(entries=>{if(entries[0]&&!entries[0].isIntersecting)pause();},{threshold:.03}):null;viewportObserver?.observe(root);updateMotion();
 function dispose(){if(disposed)return;disposed=true;state='disposed';viewportObserver?.disconnect();cancelFrame();pauseAudio(true);observer?.disconnect();listeners.forEach(fn=>fn());try{scene?.dispose();}catch{}scene=null;if(audio){audio.removeAttribute?.('src');audio.load?.();}root.remove();}
 return Object.freeze({start:()=>begin(false),pause,resume,skip,reset,dispose,getState:()=>({state,time:time(),duration,started:state!=='idle',completed,paused:state==='paused',disposed,reducedMotion:reduced,lite,muted,volume,fallback,audioAvailable:!audioFailed,audioFallback,audioWaiting,audioSource:audio?'supplied-question-mix':null,rendering:!!raf,renderer:scene?.getInfo()||null})});
}
global.ParadoxLabEntrance=Object.freeze({create});if(typeof module!=='undefined'&&module.exports)module.exports=global.ParadoxLabEntrance;
})(typeof window!=='undefined'?window:globalThis);
