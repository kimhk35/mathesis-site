import {Promenade} from './promenade.js?v=eras4';
import {styles,sectionFor} from './forms.js?v=eras4';
let tour;
import {PortraitRoom} from './space.js?v=eras4';

const collection=window.portraitCollection;
const get=id=>document.getElementById('pg-'+id);
const hall=document.getElementById('pg'),stage=get('stage'),directory=get('directory');
const {people,eras,normalize,viewer}=collection;
const rooms=eras.map((era,i)=>({...era,index:i,people:people.filter(p=>p.era===era.id).sort((a,b)=>a.birth-b.birth||a.index-b.index)}));
const walk=rooms.flatMap(r=>r.people);
const positions=new Map(walk.map((p,i)=>[p.id,i]));
const numbers=n=>String(n).padStart(2,'0');
function theme(room){
  const h=hall.querySelector('.pg-head h1');
  h.firstChild.textContent=styles[room.index][0];
  h.querySelector('small').textContent='MATHESIS   /   수학의 얼굴들';
  hall.style.setProperty('--era',styles[room.index][1]);
  hall.dataset.roomId=room.id;
}
const params=new URLSearchParams(location.search);
let active=positions.get(collection.linkedId)??positions.get(params.get('portrait'))??0;
if(!positions.has(collection.linkedId)&&params.has('era')&&!params.has('portrait'))active=Math.max(0,walk.findIndex(p=>p.era===params.get('era')));
let room=null,wing='',auto=false,timer=0,drag=null,visible=true;
const reduced=()=>!collection.effects()||window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function icon(button,symbol,label){
  button.querySelector('use').setAttribute('href','#p-'+symbol);
  button.title=label;button.setAttribute('aria-label',label)
}
function text(id,value){get(id).textContent=value}
function resizeNav(){
  const h=document.getElementById('mx-bar')?.offsetHeight||0;
  hall.style.setProperty('--pg-nav',h+'px')
}
resizeNav();window.addEventListener('resize',resizeNav,{passive:true});
const nav=document.getElementById('mx-bar');
if(nav)new ResizeObserver(resizeNav).observe(nav);
hall.hidden=false;
const space=new PortraitRoom(get('space'));

function select(position,options={}){
  active=(position%walk.length+walk.length)%walk.length;
  const p=walk[active];
  room=rooms.find(r=>r.id===p.era);
  const idx=room.people.indexOf(p),count=room.people.length;
  // Split unusually large eras into balanced adjoining rooms so no hall has just one painting.
  const halls=Math.ceil(count/8),page=Math.floor(idx*halls/count);
  const first=Math.ceil(page*count/halls),last=Math.ceil((page+1)*count/halls);
  const nextWing=room.id+'/'+page,arrive=wing!==nextWing;
  const animate=!options.instant&&!reduced();
  if(arrive){
    if(wing&&animate)stage.animate([{opacity:.22},{opacity:1}],{duration:520,easing:'ease-out'});
    space.hang(room.people.slice(first,last),room.index,sectionFor(room.index,page));wing=nextWing;
    theme(room);
    text('room-num','GALLERY '+numbers(room.index+1)+(halls>1?'  /  '+String.fromCharCode(65+page):''));
    text('era',room.ko);
    get('rooms').setAttribute('aria-label',room.ko+' 전시실 변경');
    text('total',numbers(count));get('seek').max=count
  }
  space.go(p,animate,options.duration||790,arrive);
  hall.dataset.portrait=p.id;
  text('name',p.ko);text('english',p.en);text('meta',(p.life||room.range)+'  /  AI 회화');
  get('name').title=p.ko+'  '+p.en;
  text('index',numbers(idx+1));get('seek').value=idx+1;
  get('seek').setAttribute('aria-valuetext',(idx+1)+'번째 '+p.ko);
  get('seek').style.setProperty('--done',(idx/Math.max(1,count-1)*100)+'%');
  get('read').setAttribute('aria-label',p.ko+' 작품 해설');
  if(!options.initial&&!viewer.open)savePosition()
}
function savePosition(){
  if(tour?.active){tour.writeLink(tour.focus?.p);return}
  try{
    const url=new URL(location.href);
    url.searchParams.delete('walk');url.searchParams.delete('view');url.searchParams.delete('menu');url.searchParams.delete('era');
    url.searchParams.set('portrait',walk[active].id);url.hash='';
    history.replaceState(null,'',url)
  }catch{}
}
function setAuto(on){
  auto=on;clearInterval(timer);
  const button=get('play');
  if(on)timer=setInterval(()=>{if(!document.hidden&&!directory.open&&!viewer.open&&visible)select(active+1,{duration:1450})},8500);
  button.setAttribute('aria-pressed',String(on));
  icon(button,on?'pause':'play',on?'자동 관람 멈추기':'자동 관람 시작');
  button.querySelector('span').textContent=on?'관람 멈춤':'자동 관람'
}
function stop(){if(auto)setAuto(false)}
function step(by){stop();select(active+by)}
function zoom(flag=!space.close){
  stop();space.close=flag;
  const button=get('near');
  button.setAttribute('aria-pressed',String(flag));
  icon(button,flag?'minus':'plus',flag?'전시실 전체 보기':'가까이 보기');
  button.querySelector('span').textContent=flag?'뒤로':'가까이';
  space.go(walk[active],!reduced(),770)
}
function explain(){
  stop();
  collection.openViewer(walk[active].id,walk.map(p=>p.id))
}
const startWalking=params.has('walk')||(!params.has('portrait')&&!viewer.open&&!params.has('menu')&&!params.has('view')&&!location.hash);
if(!startWalking)select(active,{initial:true,instant:true});
else room=rooms.find(r=>r.id===walk[active].era);
document.getElementById('viewer-image').onclick=()=>document.getElementById('zoom-image').click();
get('near').onclick=()=>zoom();
get('prev').onclick=()=>step(-1);get('next').onclick=()=>step(1);
get('read').onclick=explain;
get('play').onclick=()=>setAuto(!auto);
get('seek').oninput=e=>{
  stop();
  select(positions.get(room.people[+e.target.value-1].id),{instant:true})
};

let byWing=false;
function arrange(group){
  byWing=group;
  get('periods').setAttribute('aria-pressed',String(!group));
  get('chambers').setAttribute('aria-pressed',String(group));
  entries()
}
get('periods').onclick=()=>arrange(false);
get('chambers').onclick=()=>arrange(true);
function showDirectory(search){
  tour?.cancel();
  stop();
  get('query').value='';
  text('directory-title',search?'인물 찾기':'전시실 선택');
  arrange(false);
  directory.showModal();
  (search?get('query'):get('close')).focus({preventScroll:true})
}
function entries(){
  const body=get('options'), q=normalize(get('query').value),terms=q.split(' ').filter(Boolean);
  const wings=!q&&byWing&&tour?.active;
  get('group').hidden=!!q||!tour?.active;
  const numeric=/^\d{1,3}$/.test(q);
  const results=q?people.filter(p=>numeric?p.ordinary_number===Number(q):terms.every(t=>p.search.includes(t))):wings?tour.atlas.cells:rooms;
  const frag=document.createDocumentFragment();
  text('count',q?(results.length?'검색 결과 '+results.length+'점':'일치하는 초상이 없습니다. 다른 이름이나 번호를 입력해 보세요.'):wings?'전시실 '+results.length+'곳':'시대별 전시실 10곳');
  for(const entry of results){
    const row=wings?entry.row:entry;
    const p=q?row:wings?entry.members[0]:row.people[0],target=positions.get(p.id);
    const b=document.createElement('button');
    b.type='button';b.className='pg-option';b.dataset.position=target;
    if(q?p.id===walk[active].id:wings?entry===tour.room:row.id===room.id)b.setAttribute('aria-current','true');
    const img=document.createElement('img');
    img.alt='';img.loading='lazy';img.src=q?'../assets/portraits/2026-10/'+p.id+'-120.webp':'./room/halls/'+(wings?entry.code:numbers(row.index+1)+'A')+'.webp';
    if(!q)b.classList.add('pg-venue');
    const label=document.createElement('span'),head=document.createElement('strong'),sub=document.createElement('small');
    const num=document.createElement('i');
    if(!q){num.textContent=wings?entry.code:numbers(row.index+1);head.append(num)}
    head.append(document.createTextNode(q?p.ko:wings?entry.form.name:row.ko));
    sub.textContent=q?p.en:wings?row.ko+'  /  '+entry.members.length+'점':styles[row.index][0]+'  /  '+row.people.length+'점';
    if(!q)b.title=row.range+'   '+styles[row.index][0];
    label.append(head,sub);b.append(img,label);frag.append(b)
  }
  body.replaceChildren(frag);body.scrollTop=0;
  if(wings)body.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',behavior:'instant'})
}
function choose(btn){
  if(!btn)return;
  directory.close();
  const pos=Number(btn.dataset.position);
  if(tour?.active){
    const piece=tour.atlas.art.get(walk[pos].id);
    tour.enter(piece.room,get('query').value.trim()?piece:null)
  }else{
    if(space.close)zoom(false);
    select(pos)
  }
  stage.focus({preventScroll:true})
}
get('options').onclick=e=>choose(e.target.closest('button[data-position]'));
get('close').onclick=()=>directory.close();
get('rooms').onclick=()=>showDirectory(false);get('find').onclick=()=>showDirectory(true);
get('query').oninput=entries;
get('query').onkeydown=e=>{
  if(!e.isComposing&&e.key==='Enter'){e.preventDefault();choose(get('options').querySelector('button'))}
};
directory.addEventListener('click',e=>{
  const r=directory.getBoundingClientRect();
  if(e.target===directory&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))directory.close()
});

const expanded=()=>hall.classList.contains('pg-expanded');
function screenIcon(state){
  hall.classList.toggle('pg-expanded',state);
  const b=get('screen');icon(b,state?'exit':'full',state?'전체 화면 종료':'전체 화면');b.setAttribute('aria-pressed',String(state))
}
async function full(state){
  screenIcon(state);
  try{
    if(state&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    if(!state&&document.fullscreenElement)await document.exitFullscreen()
  }catch{/* The fixed in-page alternative also works without a fullscreen permission. */}
}
document.addEventListener('fullscreenchange',()=>screenIcon(!!document.fullscreenElement));
get('screen').onclick=()=>full(!expanded());
function catalog(event){
  event?.preventDefault();stop();tour?.cancel();
  if(expanded())full(false);
  const target=get('archive-bar');
  target.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
  get('return').focus({preventScroll:true});
  try {const url=new URL(location.href);url.hash='collection';history.replaceState(null,'',url)}catch{}
}
get('catalog').onclick=catalog;
get('return').onclick=e=>{
  e.preventDefault();savePosition();window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});stage.focus({preventScroll:true})
};
window.addEventListener('gallery-return',e=>{
  if(tour?.active){
    const item=tour.atlas.art.get(e.detail);
    if(item&&tour.focus!==item)tour.enter(item.room,item,false);
    if(item)tour.writeLink(item.p);
    return
  }
  if(positions.has(e.detail))select(positions.get(e.detail),{instant:true})
});
const visit=document.createElement('button');
visit.type='button';visit.className='subtle-button';visit.textContent='전시실에서 보기';visit.id='pg-locate';
document.getElementById('viewer-biography').after(visit);
visit.onclick=()=>{
  const id=decodeURIComponent(location.hash.slice(1));
  if(!positions.has(id))return;
  viewer.addEventListener('close',()=>{
    if(tour?.active){const item=tour.atlas.art.get(id);tour.enter(item.room,item)}
    else select(positions.get(id),{instant:true});
    window.scrollTo({top:0,behavior:'instant'});stage.focus({preventScroll:true})
  },{once:true});
  viewer.close()
};
viewer.addEventListener('close',()=>{
  if(visible&&!tour?.active)savePosition()
});

stage.addEventListener('pointerdown',e=>{
  if(tour?.active)return;
  if(e.target.closest('button')||e.button!==0||!e.isPrimary)return;
  stop();drag={x:e.clientX,y:e.clientY,id:e.pointerId,dir:0};stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
  if(tour?.active)return;
  if(!drag){
    if(e.pointerType==='mouse')stage.style.cursor=space.hit(e.clientX,e.clientY)?'pointer':'grab';
    return
  }
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.dir&&Math.hypot(dx,dy)>7)drag.dir=Math.abs(dx)>Math.abs(dy)?1:-1;
  if(drag.dir===1&&!reduced())space.look(dx)
});
stage.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  const {x,dir}=drag,dx=e.clientX-x;drag=null;
  if(dir===1){step(Math.abs(dx)>Math.min(60,space.w*.095)?(dx<0?1:-1):0);return}
  if(dir===-1)return;
  const hit=space.hit(e.clientX,e.clientY);
  if(hit===walk[active])explain();
  else if(hit)select(positions.get(hit.id));
  else if(space.close)zoom(false)
});
function endDrag(e){if(drag&&e.pointerId===drag.id){drag=null;space.go(walk[active],!reduced(),300)}}
stage.addEventListener('pointercancel',endDrag);
stage.addEventListener('lostpointercapture',endDrag);
document.addEventListener('keydown',e=>{
  if(tour?.active||!visible||directory.open||viewer.open||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  switch(e.key){
    case 'ArrowLeft':step(-1);break;
    case 'ArrowRight':step(1);break;
    case 'ArrowUp':zoom(true);break;
    case 'ArrowDown':zoom(false);break;
    case '/':showDirectory(true);break;
    case 'Enter':if(e.target!==stage)return;explain();break;
    case 'Escape':if(expanded())full(false);else if(space.close)zoom(false);else stop();break;
    default:return
  }
  e.preventDefault()
});
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>.36;
  document.body.classList.toggle('pg-active',visible);
  if(!visible){stop();tour?.cancel()}
},{threshold:[0,.36,1]}).observe(hall);
if(params.get('menu')==='awards'||['grid','list'].includes(params.get('view'))||location.hash==='#collection'||location.hash==='#pg-archive-bar'){
  if(!viewer.open)requestAnimationFrame(()=>get('archive-bar').scrollIntoView({behavior:'instant'}))
}

// Walk-in visitors enter the connected museum. Portrait permalinks keep their close-up.
function walking(id,code){
  stop();drag=null;
  if(space.close){space.close=false;get('near').setAttribute('aria-pressed','false');icon(get('near'),'plus','가까이 보기');get('near').querySelector('span').textContent='가까이'}
  if(!tour)tour=new Promenade({
    hall,stage,eras:rooms,visible:()=>visible,reduced,
    onRoom:place=>{
      room=place.row;active=positions.get(place.members[0].id);theme(room);
      text('room-num','GALLERY '+place.code);text('era',room.ko);
      get('room-num').dataset.title=place.code+'　'+styles[room.index][0];
      get('rooms').setAttribute('aria-label',room.ko+' 전시실 변경')
    },
    onFind:()=>showDirectory(true),
    onRead:p=>collection.openViewer(p.id,walk.map(x=>x.id)),
    onEscape:()=>{if(expanded())full(false)},
    onSwitch:p=>{
      tour.stop();wing='';select(positions.get(p.id),{instant:true});
      stage.focus({preventScroll:true})
    }
  });
  tour.start(id,code)
}
document.getElementById('mw-enter').onclick=()=>{
  walking(walk[active].id);tour.writeLink(walk[active]);stage.focus({preventScroll:true})
};
if(startWalking){
  const code=params.get('walk')||(params.has('era')?numbers(room.index+1)+'A':null);
  walking(params.get('portrait'),code)
}
