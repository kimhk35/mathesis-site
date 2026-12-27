// A single WebGL context per visible cabinet. We keep the local poster until the first frame.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function viewer(host,t,viewButton){
 const q=s=>host.querySelector(s), canvas=q('canvas'), area=q('.turntable'),photo=q('.photo'),label=q('.hint'),spin=q('[data-act=spin]'),zoomIn=q('[data-act=plus]'),zoomOut=q('[data-act=minus]');
 const move=q('.disc'), zoomButtons=[zoomIn,zoomOut],hands=new Map(),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const events=new AbortController(),on=(a,e,f,opts={})=>a.addEventListener(e,f,{...opts,signal:events.signal});
 let engine,part,near=false,ready=false,unavailable=false,stopped=false,busy=false;
 let yaw,pitch,scale,auto=false,touched=false,frame,last,prev,ix=0,ticket=0,fade;
 const poster=()=>new URL('art/'+part.slug+(ix?'-'+ix:'')+'.webp',import.meta.url).href;
 const hint=()=>unavailable?t('사진 '+(ix+1)+' / 3','View '+(ix+1)+' / 3'):ready?t('끌어서 회전','Drag to rotate'):t('모형 불러오는 중','Loading model');
 const button=(b,txt)=>{b.title=txt;b.setAttribute('aria-label',txt)};
 function update(){
   spin.disabled=!ready&&!unavailable;spin.setAttribute('aria-pressed',String(auto));spin.classList.toggle('stop',auto);
   button(spin,unavailable?t('다른 방향','Next view'):auto?t('회전 정지','Pause rotation'):t('자동 회전','Auto rotate'));
   label.textContent=hint();
   viewButton.textContent=unavailable?t('다음 사진','Next view'):t(...part.view.slice(0,2));viewButton.disabled=!ready&&!unavailable;
   zoomButtons.forEach(b=>b.disabled=b===zoomIn?scale>=1.89:scale<=.66);
   photo.style.transform='scale('+(ready?1:scale)+')';if(photo.src!==poster())photo.src=poster()
 }
 function fallback(){
   unavailable=true;ready=busy=auto=false;canvas.hidden=true;photo.hidden=false;area.classList.add('still');
   area.style.removeProperty('touch-action');area.setAttribute('aria-label',t(part.object+' 사진. 방향키로 앞면과 양옆을 볼 수 있습니다.',part.enObject+'. Use the arrow keys to change views.'));update()
 }
 function draw(time){
   frame=0;if(stopped||!near||!ready||document.hidden)return;
   const running=auto&&!hands.size;
   if(running&&last&&time-last<32){schedule();return}
   if(running&&last)yaw+=Math.min(time-last,64)*.00052;
   last=time;
   const px=Math.min(2,devicePixelRatio||1),side=Math.min((hands.size||running)?700:1320,Math.round(move.clientWidth*px*1.44));
   if(side>0){engine.draw(side,side,yaw,pitch,scale,1.44);photo.hidden=true;canvas.hidden=false}
   if(running)schedule()
 }
 function schedule(){if(!frame&&ready&&near&&!stopped&&!document.hidden)frame=requestAnimationFrame(draw)}
 async function connect(){
   if(!part||busy||ready||unavailable||!near||stopped||document.hidden)return;
   const current=ticket;busy=true;
   try{
     if(!engine){
       const mod=await import('./sculpture.js');
       if(stopped||ticket!==current)return;
       engine=mod.studio(canvas)
     }
     const ok=await engine.load(part);
     if(stopped||ticket!==current||!ok)return;
     busy=false;ready=true;area.style.touchAction='none';
     update();schedule();
     if(!motion.matches&&!touched){
       let since;
       const start=now=>{
         if(stopped||touched||!near||current!==ticket||motion.matches||document.hidden)return;
         since??=now;
         const f=Math.min(1,(now-since)/1250);yaw=part.pose[0]-.25*Math.pow(1-f,3);
         schedule();if(f<1)fade=requestAnimationFrame(start)
       };fade=requestAnimationFrame(start)
     }
   }catch(e){if(current===ticket&&!stopped&&e.name!=='AbortError')fallback()}
 }
 function reset(){yaw=part.pose[0];pitch=part.pose[1];scale=1;ix=0;auto=false;last=0;update();schedule()}
 function command(k){
   touched=true;
   if(k==='spin'&&!ready&&!unavailable)return;
   if(k==='spin'&&!unavailable){auto=!auto;last=0}
   else if(k==='plus'||k==='minus')scale=clamp(scale+(k==='plus'?.22:-.22),.65,1.9);
   else if(k==='reset')return reset();
   else if(unavailable)ix=(ix+(k==='left'?2:1))%3;
   else {auto=false;if(k==='left'||k==='right')yaw+=k==='left'?-.26:.26;else pitch=clamp(pitch+(k==='up'?-.2:.2),-1.49,1.49)}
   update();schedule()
 }
 on(host,'click',e=>{const key=e.target.closest('[data-act]')?.dataset.act;if(key)command(key)});
 on(area,'keydown',e=>{
   const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'plus','=':'plus','-':'minus','0':'reset',Home:'reset',' ':'spin',Enter:'spin'}[e.key];
   if(action){e.stopPropagation();e.preventDefault();command(action)}
 });
 const dist=()=>{const [a,b]=hands.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 on(area,'pointerdown',e=>{
   if(e.button!==0||hands.size>=2||!ready)return;
   touched=true;auto=false;update();
   area.setPointerCapture(e.pointerId);hands.set(e.pointerId,{x:e.clientX,y:e.clientY});prev=dist();
 });
 on(area,'pointermove',e=>{
   const old=hands.get(e.pointerId);if(!old)return;
   hands.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(hands.size===2){const now=dist();if(prev>0)scale=clamp(scale*now/prev,.65,1.9);prev=now}
   else {yaw+=(e.clientX-old.x)*.012;pitch=clamp(pitch+(e.clientY-old.y)*.009,-1.49,1.49)}
   schedule()
 });
 const up=e=>{if(hands.delete(e.pointerId)){prev=dist();update();schedule()}};
 for(const k of ['pointercancel','pointerup','lostpointercapture'])on(area,k,up);
 on(area,'dblclick',()=>command('reset'));
 on(canvas,'webglcontextlost',e=>{if(!stopped){e.preventDefault();fallback()}});
 on(document,'visibilitychange',()=>{last=0;connect();schedule()});
 on(motion,'change',()=>{if(motion.matches&&auto)command('spin')});
 const observer=new IntersectionObserver(entries=>{near=entries[0].isIntersecting;last=0;if(near){connect();schedule()}},{rootMargin:'110px'});
 observer.observe(area);
 const size=new ResizeObserver(schedule);size.observe(move);
 return {
   show(item){
     if(part===item)return;
     part=item;ticket++;engine?.cancel();busy=false;ready=false;touched=false;hands.clear();
     photo.hidden=false;canvas.hidden=true;area.style.removeProperty('touch-action');
     area.setAttribute('aria-label',t(part.object+' 모형. 방향키로 회전하고 더하기와 빼기 키로 확대하거나 축소하세요.',part.enObject+'. Arrow keys rotate. Plus and minus change scale.'));
     photo.alt=t(part.object+' 창작 모형',part.enObject+' interpretation');reset();if(unavailable)fallback();else connect()
   },
   observe(){
     if(unavailable)return command('right');
     touched=true;auto=false;last=0;[yaw,pitch,scale]=part.view.slice(2);
     update();schedule()
   },
   resize:schedule,
   dispose(){stopped=true;ticket++;events.abort();cancelAnimationFrame(frame);cancelAnimationFrame(fade);observer.disconnect();size.disconnect();engine?.dispose()}
 }
}
