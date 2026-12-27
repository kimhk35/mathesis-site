/* The close-up viewer reuses the animated illustrations and source labels in each room. */
(() => {
'use strict';
const doc=document,html=doc.documentElement,wing=html.dataset.wing;
const get=(s,root=doc)=>root.querySelector(s),many=(s,root=doc)=>Array.from(root.querySelectorAll(s));
const make=(tag,cl,txt)=>{const n=doc.createElement(tag);if(cl)n.className=cl;if(txt)n.textContent=txt;return n};
const button=(cl,txt,handler)=>{const b=make('button',cl,txt);b.type='button';b.onclick=handler;return b};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let en=html.lang==='en';try{en=localStorage.getItem('mathesis-lang')==='en'}catch{}
const t=(a,b)=>en?b:a;
const collection=[
 ['korea',2,2,'그림자는 어떻게 시계가 될까?','How can a shadow tell time?','앙부일구','Hemispherical sundial'],
 ['east-asia',4,4,'구슬로 어떻게 셈을 할까?','How do beads add up?','소로반','Soroban'],
 ['islam',3,3,'별의 높이를 재는 방법은?','How high is a star?','아스트롤라베','Astrolabe'],
 ['india',1,4,'네모를 같은 넓이의 원으로 바꾸려면?','A circle as large as a square?','정사각형을 원으로','From square to circle'],
 ['orient',1,3,'진흙에 수를 어떻게 기록했을까?','How do you write numbers in clay?','쐐기와 첨필','Wedges and stylus'],
 ['africa',5,1,'씨앗 한 줌으로 다음 수를 읽을 수 있을까?','Can you plan ahead with seeds?','씨앗 뿌리기','Sowing seeds'],
 ['americas',5,2,'매듭만으로 수를 기록할 수 있을까?','Can a knot remember a number?','매듭의 자리와 모양','Knots and place value'],
 ['silk-road',5,1,'먼 길을 건너온 달력은 어떻게 달라졌을까?','How did calendars change as they travelled?','회회력과 『칠정산 외편』','Calendars on the Silk Road']
];
const catalog=window.MXCatalog[0],name=id=>catalog['halls/'+id][en?2:1];
const picture=slug=>(window.MXFiles.mount+'/exhibit/world/')+slug+'.webp';
function showCase(anchor){
 if(!anchor)return;
 const section=make('section','wc-show'),main=make('div','wc-piece'),heading=make('h2','wc-heading',t('세계 수학관','World galleries'));
 const tray=make('div','wc-tray'),info=make('div','wc-info'),photo=make('img','wc-photo'),label=make('p','wc-label'),title=make('h3'),go=make('a','wc-go');
 const pagers=make('div','wc-line'),hall=make('a','wc-all',t('전시관 전체 보기','All galleries'));
 section.setAttribute('aria-label',t('세계 수학관의 대표 전시','Highlights from the world galleries'));
 hall.href=(window.MXFiles.mount+'/halls/index.html');if(wing==='index')pagers.append(heading,hall);else pagers.hidden=true;
 photo.alt='';photo.decoding='async';photo.loading=wing==='index'?'lazy':'eager';
 info.append(label,title,go);main.append(photo,info);section.append(pagers,main,tray);
 const buttons=[];
 function select(i){
   let [slug,room,n,ko,eng,work,workEn]=collection[i];
   section.dataset.current=slug;
   photo.src=picture(slug);
   label.textContent=name(slug)+'   /   '+t('전시실 ','Room ')+room;
   title.textContent=t(ko,eng);go.textContent=t(work+' 감상하기','View '+workEn);
   go.href=(window.MXFiles.mount+'/halls/')+slug+'/room-'+room+'/index.html?focus=ex-'+n+'#ex-'+n;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 }
 for(const [ix,[slug]] of collection.entries()){
   const b=button('wc-choice','',()=>select(ix)),a=make('img'),caption=make('span','',name(slug));
   a.src=picture(slug);a.alt='';a.loading='lazy';b.append(a,caption);tray.append(b);buttons.push(b);
   b.onkeydown=e=>{const n=buttons.length;const j=({ArrowLeft:(ix+n-1)%n,ArrowRight:(ix+1)%n,Home:0,End:n-1})[e.key];if(j!==undefined){e.preventDefault();buttons[j].focus();select(j)}};
 }
 // Different first objects in the front hall and the world galleries.
 select(wing==='index'?0:2);
 title.setAttribute('aria-live','polite');anchor.before(section)
}
if(wing==='index'||wing==='halls'||wing?.startsWith('halls/')){
 // Keep the illustrated gallery available if the 3D enhancement cannot load.
 import('./cabinets/entry.js').catch(error=>console.warn('Museum collection',error));
}
if(wing==='index')showCase(get('.mxp-featured'));
if(wing==='halls')showCase(get('#v-halls .wm'));
const workshops={"angbu":["앙부일구 그림자 읽기","korea/2/2"],"fractal":["프랙털 무늬 만들기","africa/6/3"],"fractions":["이집트 서기관의 계산","orient/4/3","orient/5/1","orient/5/3"],"khipu":["키푸 매듭 읽기","americas/5/1","americas/5/2"],"kwarizmi":["알콰리즈미의 사각형 풀이","islam/2/2","orient/3/4"],"latin":["직교 라틴 방진 만들기","korea/3/1"],"maya":["마야 숫자 변환기","americas/1/1","americas/1/2","americas/2/2","americas/3/1"],"pi":["원 안 다각형으로 원주율 구하기","east-asia/2/1","india/3/2","islam/5/1","orient/6/2"],"pingala":["시의 운율에서 나오는 수열","india/5/1","india/5/4"],"route":["지도 위에서 길 따라가기","silk-road/1/1"],"sangaji":["산가지로 셈하기","korea/1/3","east-asia/1/2","east-asia/4/4","silk-road/2/4"],"series":["무한급수가 한 값에 다가가는 모습 보기","india/6/1","india/6/2","india/7/4"],"sexa":["60진법 계산기","orient/2/1","orient/2/3","orient/3/1"],"sona":["소나 한붓그리기","africa/4/1","africa/4/2"],"tile":["기하 타일 무늬 만들기","islam/6/1","africa/6/2","islam/6/4"]};
if(wing==='handson'){
 const code=html.dataset.room,a=workshops[code];
 if(a){
   const src=new URL(location.href).searchParams.get('from'),match=a.slice(1).includes(src)?src:a[1];
   const [hall,room,n]=match.split('/'),link=make('a','wc-origin',src===match?t('보던 전시물로 돌아가기','Return to exhibit'):t('관련 전시물 보기','Related exhibit'));
   link.href=(window.MXFiles.mount+'/halls/')+hall+'/room-'+room+'/index.html?focus=ex-'+n+'#ex-'+n;
   get('.xp-links')?.prepend(link);
   const image=({angbu:'korea',khipu:'americas',sexa:'orient',tile:'islam',series:'india'})[code];
   const photo=image?picture(image):(window.MXFiles.mount+'/exhibit/img/')+catalog['halls/'+a[1].split('/')[0]][0]+'.webp';
   html.style.setProperty('--wc-lesson','url('+photo+')');
 }
 for(const pill of many('.xh-card[href]')){
   const code=pill.getAttribute('href').split('/')[0],entry=workshops[code];
   if(entry)pill.style.setProperty('--wc-studio','url('+picture(entry[1].split('/')[0])+')')
 }
 return;
}
if(!wing?.startsWith('halls/'))return;
const hero=get('.hl-hero'),slug=hero?.dataset.hall;
if(!collection.some(r=>r[0]===slug))return;
html.style.setProperty('--wc-img','url('+picture(slug)+')');
const curtain=get('#rg'),entries=many('.rm-list article.rm-ex[id]');
if(!entries.length)return;
const frameTitle=i=>get('.rm-txt h3',entries[i]);
const animated=svg=>many('animate,animateTransform,animateMotion',svg);
function timing(svg,run,restart=false){
 if(!svg)return;
 try{
   if(run){if(restart)svg.setCurrentTime(0);svg.unpauseAnimations()}
   else{
    svg.pauseAnimations();
    if(restart){
      const times=animated(svg).map(n=>parseFloat(n.getAttribute('dur'))||0);
      if(times.length)svg.setCurrentTime(Math.max(...times)*.72);
    }
   }
 }catch{}
}
let uid=0;
function duplicate(i,tag='wc-art'){
 const svg=get('svg.rm-art',entries[i]).cloneNode(true);
 svg.setAttribute('class',tag);svg.setAttribute('focusable','false');
 const prefix='wc'+(++uid)+'-';
 // Keep local shapes and gradients independent between adjacent works.
 for(const n of many('[id]',svg))n.id=prefix+n.id;
 for(const el of [svg,...many('*',svg)])for(const a of [...el.attributes]){
    if(a.value.includes('url(#'))a.value=a.value.replaceAll('url(#','url(#'+prefix);
    else if(a.localName==='href'&&a.value.startsWith('#'))a.value='#'+prefix+a.value.slice(1)
 }
 return svg
}
// The entry panel uses the same drawing and viewer as the wall in this room.
hero.studyPreview=n=>{
 const svg=duplicate(n-1,'miniature');
 svg.setAttribute('aria-hidden','true');
 requestAnimationFrame(()=>timing(svg,false,true));
 return svg
};
hero.studyDetail=(n,trigger)=>openAt(n-1,trigger);
if(curtain){
 const inside=get('.rg-inside',curtain),strip=make('div','wc-samples');
 for(let i=0;i<Math.min(3,entries.length);i++){
   const m=duplicate(i,'wc-sample');strip.append(m);
 }
 inside?.replaceChildren(strip);
 many('svg',strip).forEach(a=>timing(a,false,true));
 const note=get('.rg-note',curtain);
 if(note)note.textContent=t('음악과 함께 입장하거나 바로 보기를 선택하세요.','Enter with music or go straight to the exhibits.');
 const gateLabel=get('.rg-k',curtain);
 if(gateLabel)gateLabel.textContent=gateLabel.textContent.replace(/\s*·\s*/g,'   /   ');
 const entry=get('.rg-go',curtain);
 if(entry)entry.textContent=t('입장하기','Enter')
}
const scene=get('#v-hall');
const originals=entries.map(n=>get('.rm-art',n));
if(!originals.every(Boolean))return;
const dial=make('dialog','wc-dialog'),header=make('header','wc-bar'),log=make('div','wc-log'),counter=make('span','wc-count'),heading=make('h2','wc-title'),close=button('wc-close',t('닫기','Close'),()=>dial.close());
const lounge=make('div','wc-lounge'),wall=make('div','wc-wall'),set=make('div','wc-set'),controls=make('div','wc-controls'),text=make('section','wc-detail');
const nav=make('nav','wc-walk'),index=make('div','wc-indicators');
const toPrev=button('wc-step',t('이전 작품','Previous'),()=>choose(current-1));
const toNext=button('wc-step',t('다음 작품','Next'),()=>choose(current+1));
let current=0,playing=!reduced.matches,active,box,source,lastGesture=null,zoom=1,x=0,y=0;
const touched=new Map(),limit=(a,v,b)=>Math.max(a,Math.min(b,v));
const zoomIn=button('wc-magnify',t('확대','Zoom in'),()=>move(zoom+.5));
const zoomOut=button('wc-shrink',t('축소','Zoom out'),()=>move(zoom-.5));
const reset=button('wc-reset','100%',()=>move(1)),play=button('wc-motion','',()=>{playing=!playing;syncMotion()});
reset.setAttribute('aria-label',t('원래 크기로','Original size'));
const slide=button('wc-arrive',t('본문에서 보기','View in room'),()=>{hasMoved=true;dial.close()});
dial.setAttribute('aria-labelledby','wc-title');heading.id='wc-title';heading.setAttribute('aria-live','polite');
nav.setAttribute('aria-label',t('다른 전시물','Browse exhibits'));close.autofocus=true;
log.append(counter,heading);header.append(log,close);
wall.append(set);controls.append(zoomOut,reset,zoomIn,play);lounge.append(wall,controls);
const tiles=entries.map((entry,i)=>{
 const b=button('wc-select','',()=>choose(i));const title=frameTitle(i).textContent;
 b.setAttribute('aria-label',title);b.title=title;index.append(b);return b
});
nav.append(toPrev,index,toNext);dial.append(header,lounge,text,nav);doc.body.append(dial);
const paint=getComputedStyle(scene);
for(const p of ['--h','--h2'])dial.style.setProperty(p,paint.getPropertyValue(p).trim()||'#efc173');
// Construct the miniature gallery only while the viewer is in use.
function miniatures(){
 if(index.firstElementChild?.firstElementChild)return;
 tiles.forEach((tile,i)=>{
   const svg=duplicate(i,'wc-mini-art');svg.setAttribute('aria-hidden','true');
   tile.append(svg);timing(svg,false,true);
 })
}
function move(v,dx=x,dy=y){
 if(!box||!active)return;
 zoom=limit(1,v,4);
 const a=box.clientWidth*(zoom-1)/2,b=box.clientHeight*(zoom-1)/2;
 x=limit(-a,dx,a);y=limit(-b,dy,b);
 active.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+zoom+')';
 box.classList.toggle('wc-zoomed',zoom>1);
 zoomIn.disabled=zoom>=4;zoomOut.disabled=zoom<=1;
 reset.textContent=Math.round(zoom*100)+'%';
}
function syncMotion(initial=false){
 timing(active,playing,initial);
 play.hidden=!animated(active).length;
 play.textContent=playing?t('동작 멈춤','Pause'):t('동작 재생','Play');
}
function reveal(){
 let a=entries[current];try{const u=new URL(location.href);u.searchParams.delete('focus');u.hash=a.id;history.replaceState(null,'',u.href)}catch{}
 a.focus({preventScroll:true});a.scrollIntoView?.({block:'center',behavior:'instant'});
}
let hasMoved=false,deepLink=false;
function choose(which,first=false){
 if(which<0||which>=entries.length)return;
 miniatures();
 const dir=which-current;
 if(!first&&dir===0)return;
 if(!first)hasMoved=true;
 current=which;touched.clear();lastGesture=null;
 const a=entries[current];a.classList.add('in');
 if(!en)try{sessionStorage.setItem('mathesis-v11-waypoint',JSON.stringify([location.pathname.replace(/\/$/,'/index.html')+'#'+a.id,name(slug)+' / '+frameTitle(current).textContent,wing]))}catch{}
 const label=frameTitle(which).cloneNode(true);heading.replaceChildren(...label.childNodes);
 counter.textContent=name(slug)+'   /   '+t('전시물 ','Exhibit ')+(which+1)+' / '+entries.length;
 set.replaceChildren();
 for(let i=which-1;i<=which+1;i++){
   if(i<0||i>=entries.length)continue;
   const c=i-which,slot=make('div','wc-frame '+(c===0?'wc-center':c<0?'wc-left':'wc-right'));
   slot.setAttribute('aria-hidden','true');
   const windowBox=make('div','wc-pane'),svg=duplicate(i);
   windowBox.append(svg);slot.append(windowBox);set.append(slot);
   if(!c){active=svg;box=windowBox}
   else {timing(svg,false,true);slot.onclick=()=>choose(i)}
 }
 if(!first&&!reduced.matches&&set.animate)set.animate([{transform:'translateX('+(dir>0?14:-14)+'%) rotateY('+(dir>0?-13:13)+'deg)',opacity:.3},{transform:'none',opacity:1}],{duration:365,easing:'cubic-bezier(.2,.8,.16,1)'});
 move(1);syncMotion(true);
 const facts=many('.rm-plaque > .rm-label, .rm-plaque > p:not(.rm-no)',a).map(n=>n.cloneNode(true));
 const from=slug+'/'+html.dataset.room.slice(5)+'/'+(which+1);
 const linked=Object.entries(workshops).find(([id,arr])=>arr.slice(1).includes(from));
 text.replaceChildren(...facts);
 if(linked){
   const [id,arr]=linked,link=make('a','wc-experiment',t('직접 해보기','Try it')+'  /  '+arr[0]);
   link.href=(window.MXFiles.mount+'/handson/')+id+'/index.html?from='+encodeURIComponent(from);
   text.append(link)
 }
 text.append(slide);text.scrollTop=0;dial.scrollTop=0;
 toPrev.disabled=which===0;toNext.disabled=which===entries.length-1;
 tiles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
 if(!first&&doc.activeElement===doc.body)close.focus({preventScroll:true});
}
function openAt(i,from,deep=false){
 if(dial.open)return;
 if(typeof dial.showModal!=='function'){entries[i].scrollIntoView?.({block:'center'});return}
 source=from;hasMoved=false;deepLink=deep;
 doc.documentElement.classList.add('wc-reading');
 dial.showModal();choose(i,true);close.focus({preventScroll:true});
 originals.forEach(a=>timing(a,false));
}
dial.addEventListener('close',()=>{
 html.classList.remove('wc-reading');
 set.replaceChildren();text.replaceChildren();active=null;box=null;
 touched.clear();lastGesture=null;
 originals.forEach(a=>timing(a,!reduced.matches,reduced.matches));
 if(deepLink||hasMoved)reveal();else source?.focus({preventScroll:true})
});
dial.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const events={ArrowLeft:()=>choose(current-1),ArrowRight:()=>choose(current+1),Home:()=>choose(0),End:()=>choose(entries.length-1),'+':()=>move(zoom+.5),'=':()=>move(zoom+.5),'-':()=>move(zoom-.5),'0':()=>move(1)};
 if(Object.hasOwn(events,e.key)){e.preventDefault();e.stopPropagation();events[e.key]()}
});
dial.addEventListener('click',e=>{if(e.target===dial){const r=dial.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dial.close()}});
wall.ondblclick=e=>{if(box?.contains(e.target))move(zoom>1?1:2)};
function updateTouch(){
 const [p,q]=[...touched.values()];
 if(!p)return null;
 return {px:q?(q.x+p.x)/2:p.x,py:q?(q.y+p.y)/2:p.y,d:q?Math.hypot(q.x-p.x,q.y-p.y):0,x,y,zoom};
}
wall.onpointerdown=e=>{
 if(!box||!box.contains(e.target)||e.button!==0||touched.size>1)return;
 wall.setPointerCapture?.(e.pointerId);
 touched.set(e.pointerId,{x:e.clientX,y:e.clientY});lastGesture=updateTouch()
};
wall.onpointermove=e=>{
 const f=lastGesture;if(!f||!touched.has(e.pointerId))return;
 touched.set(e.pointerId,{x:e.clientX,y:e.clientY});let now=updateTouch();
 if(f.d>0)move(f.zoom*now.d/f.d,f.x+now.px-f.px,f.y+now.py-f.py);
 else if(f.zoom>1)move(zoom,f.x+now.px-f.px,f.y+now.py-f.py)
};
wall.onpointerup=wall.onpointercancel=wall.onlostpointercapture=e=>{
 if(!touched.has(e.pointerId))return;
 const f=lastGesture;touched.delete(e.pointerId);lastGesture=updateTouch();
 if(f&&!f.d&&f.zoom===1&&e.type==='pointerup'&&Math.abs(e.clientX-f.px)>Math.max(48,Math.abs(e.clientY-f.py)*1.25))choose(current+(e.clientX<f.px?1:-1))
};
window.addEventListener('resize',()=>{if(dial.open)move(zoom)});
reduced.addEventListener?.('change',()=>{
 playing=!reduced.matches;if(active)syncMotion(true);originals.forEach(a=>timing(a,playing&&!dial.open,true))
});
if(reduced.matches)originals.forEach(a=>timing(a,false,true));
for(const [i,entry] of entries.entries()){
 const bt=button('wc-open',t('크게 감상하기','View in detail'),()=>openAt(i,bt));
 bt.setAttribute('aria-label',frameTitle(i).textContent+' '+bt.textContent);bt.setAttribute('aria-haspopup','dialog');
 const plinth=get('.rm-plinth',entry);plinth.removeAttribute('aria-hidden');plinth.append(bt);get('.rm-glass',entry).onclick=()=>bt.click()
}
const galleryButton=button('wc-launch',t('입체 전시실 열기','Open 3D gallery'),()=>openAt(0,galleryButton));
galleryButton.setAttribute('aria-haspopup','dialog');
get('.hl-hero-act',hero)?.append(galleryButton);
const match=new URL(location.href).searchParams.get('focus'),selected=entries.findIndex(a=>a.id===match);
if(selected!==-1){
 const start=()=>openAt(selected,get('.wc-open',entries[selected]),true);
 if(curtain){
   const ob=new MutationObserver(()=>{if(!curtain.isConnected){ob.disconnect();start()}});
   ob.observe(doc.body,{childList:true});get('.rg-skip',curtain)?.click()
 }else start();
}
})();
