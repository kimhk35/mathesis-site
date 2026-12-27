(()=>{
'use strict';
const D=document,H=D.documentElement,k=H.dataset.wing,[data,groups]=window.MXCatalog;
const q=(s,o=D)=>o.querySelector(s),all=(s,o=D)=>[...o.querySelectorAll(s)];
const node=(t,c,tx)=>{const a=D.createElement(t);if(c)a.className=c;if(tx)a.textContent=tx;return a};
let en=H.lang==='en';try{en=localStorage.getItem('mathesis-lang')==='en'}catch{}
const t=(a,b)=>en?b:a;
const path=name=>window.MXFiles.mount+'/'+name+'/index.html';
const art=(el,key)=>{if(data[key])el.dataset.portrait=key};
function key(a){if(window.MXFiles.gallerySite&&a.href.startsWith(window.MXFiles.gallerySite))return 'gallery';const p=new URL(a.href,location.href).pathname.replace(/^\/mathesis-site\//,'/').replace(/^\//,'').replace(/\/?index\.html$/,'').replace(/\/$/,'');return data[p]?p:p.split('/')[0]}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function link(name,cls,txt){const a=node('a',cls,txt||data[name][en?2:1]);a.href=path(name);art(a,name);return a}
function icon(a,name){
 if(!data[name])return;
 const pic=node('img','mxp-ico');const inMenu=a.matches('em');
 pic.src=(window.MXFiles.mount+'/exhibit/')+(inMenu?'thumb/':'img/')+data[name][0]+'.webp';pic.loading=inMenu?'eager':'lazy';pic.decoding='async';pic.alt='';a.prepend(pic)
}
const renderPanels=()=>{
 const panel=q('#mx-nav-panel');
 if(panel){
   const preview=e=>{
     const a=e.target.closest('.mx-nav-links a'),aside=q('.mx-nav-aside',panel);
     if(!a||!aside)return;
     const id=key(a);art(aside,id);
     const caption=q('.salon-title',aside);
     if(caption&&data[id])caption.textContent=q('strong',a)?.textContent||data[id][en?2:1];
   };
   panel.addEventListener('pointerover',preview);
   panel.addEventListener('focusin',preview);
   const paint=()=>{if(panel.hidden)return;
     const list=all('.mx-nav-links a',panel);
     if(!list.length)return;
     const b=q('.mx-nav-aside',panel);
     if(b&&!q('.salon-title',b)){
       const title=node('span','salon-title');title.setAttribute('aria-hidden','true');
       const more=q('.mx-nav-feature',b);b.insertBefore(title,more);
     }
     preview({target:list.find(a=>a.hasAttribute('aria-current'))||list[0]});
     panel.scrollTop=0;
     for(const a of list){const c=q('em',a),n=key(a);art(a,n);if(c&&data[n]&&!q('img',c)){c.replaceChildren();icon(c,n)}}
   };
   new MutationObserver(paint).observe(panel,{childList:true,attributes:true,attributeFilter:['hidden']});paint();
 }
 all('.hl-door[data-hall]').forEach(el=>art(el,'halls/'+el.dataset.hall));const content=q('#home-sections');
 const enhance=()=>all('.hcard,.ms-card,.pz-card,.sm-card,.xp-card,.hl-card,.st-card,.st-way,.mxp-tile,.hs-link,.bio-related-card').forEach(a=>{
   if(!a.href||a.dataset.viewArt)return;
   const n=key(a);if(!data[n])return;a.dataset.viewArt='1';art(a,n);
   if(a.matches('.hcard,.ms-card,.pz-card,.sm-card')&&!q('img',a))icon(a,n)
 });
 enhance();if(content)new MutationObserver(enhance).observe(content,{childList:true});
};
function guideLink(){
 const b=link('directory','mxp-guide-btn');
 const room=mapTarget(k),wing=floors.find(a=>a[3].includes(room));if(wing)b.href+='#'+wing[0]+'/'+room;
 if(k==='halls')b.href=path('directory')+'#2F';
 b.setAttribute('aria-label','전체 전시 지도');
 b.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true"><path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15"/></svg><span data-en="Museum map">'+t('전시 지도','Museum map')+'</span>';
 const mast=q('#top .top-in');
 if(mast){const search=q('.search',mast);if(search)search.after(b);else mast.append(b)}
 else{
  const existing=q('#mx-bar .mxb-find');if(existing){existing.href=(window.MXFiles.mount+'/directory/index.html');existing.textContent=t('전체 전시 지도','Museum map');return}
  const bar=q('#mx-bar')||q('.bio-top')||q('.top-actions')||q('body>header nav')||q('body>header .tools');
  if(bar){bar.append(b);b.classList.add('mxp-small')}
  else if(!['duel','marble','intro'].includes(k)){b.classList.add('mxp-float');D.body.append(b)}
 }
}
function pictures(){
 const big=q('main .vh,.ms-hero,.jn-hero,.xp-hero,.st-hero,.bio-titlebar,.ml-hero');
 if(big&&!big.closest('#v-map,.app-h,.tr-detail'))big.classList.add('mxp-banner');
 if(k==='index'){
   const brand=q('#top .brand');if(brand)brand.href='/index.html?entrance=1';
   const lead=q('.mxp-front'),spr=q('.mxp-stars');
   if(lead&&spr&&!reduce.matches){
     for(let i=0;i<30;i++){const p=node('i');p.style.cssText='left:'+(49+(i*41.73)%49)+'%;top:'+(6+(i*15.839)%76)+'%;animation-delay:-'+(i%9)+'s;animation-duration:'+(3.2+i%7)+'s';spr.append(p)}
   }
 }
 const panels=all('.hl-hero,.mxp-banner,.mxp-tile,.hcard,.ms-card,.pz-card,.rm-ex .rm-frame');
 if(matchMedia('(pointer:fine)').matches&&!reduce.matches)for(const c of panels){
   c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5;
    c.style.setProperty('--bx',(x*7).toFixed(1)+'deg');c.style.setProperty('--by',(-y*7).toFixed(1)+'deg');c.style.setProperty('--shine',(50+x*100)+'%')},{passive:true});
   c.addEventListener('pointerleave',()=>{for(const p of ['--bx','--by','--shine'])c.style.removeProperty(p)});
 }
}
// Each related menu has one home in the physical model.
const wings={
 hall:'biography people gallery catalog hall/biographies hall/helpers',
 special:'millennium prizes',
 eduhall:'education school teacher-guide',
 journal:'works philosophy',
 rotunda:'museum halls atlas world',
 plaza:'start manual sitemap stats about app',
 stories:'webtoon stories/series intro',
 paradox:'theorems fields',
 traces:'lineage threads chronology today',
 handson:'explore atelier',
 listen:'quest duel marble',
 'books/omnibus':'books/tales'
};
wings.handson+=' '+wings.listen;delete wings.listen;
function destinations(slug){
 const menu=(wings[slug]||'').split(' ').filter(Boolean).map(p=>[path(p),data[p][en?2:1],p]);
 const doors=(window.MXRooms||[]).filter(([u,id])=>!u.includes('#')&&id===slug);
 return [...doors.map(([u,id,tag,label])=>[u,label,id]),...menu];
}
function mapTarget(name){return Object.keys(wings).find(p=>wings[p].split(' ').includes(name))||name}

const floors=[
 ['3F','기획전과 명예의 전당','Exhibitions & honours',['hall','special','eduhall','journal'],'#ffce82'],
 ['2F','세계 수학관','World galleries',groups[3][2].split(' '),'#87e7db'],
 ['1F','중앙홀과 극장','Atrium & cinema',['rotunda','plaza','stories','paradox','traces'],'#8acaff'],
 ['B1','체험과 음악','Activities & music',['handson','listen','music-videos','scores','books/omnibus'],'#d3adff']
];
// Orthographic model. x and z span the floor. y is the height above it.
function drawOrrery(g,w,h,index,n,turn,selection,zoom=1,tilt=.54){
 const PI=Math.PI,T=PI*2,cos=Math.cos,sin=Math.sin;
 const unit=Math.min(w/558,h/395)*zoom,up=Math.sqrt(1-tilt*tilt);
 const sky=['#ffcc7a','#64f3d2','#8ed8ff','#d7a2ff'][index],ink=['#955128','#115845','#124679','#663c89'][index];
 const gold='#f1c77b',dark='#09152c',light='#fff1c1',bone='#ebd9be';
 const points=[],wings=[],cy=h*.565;
 g.clearRect(0,0,w,h);g.save();g.translate(w*.5,cy);g.scale(unit,unit);
 const P=(x,y,z)=>[x,z*tilt-y*up], disk=(x,z,r,a)=>[x+r*sin(a),z+r*cos(a)];
 const linear=(x,y,X,Y,...cols)=>{const l=g.createLinearGradient(x,y,X,Y);cols.forEach((s,i)=>l.addColorStop(i/(cols.length-1),s));return l};
 function stroke(p,color,b=1,closed=false,fill=null){
  g.beginPath();p.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));if(closed)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(color){g.strokeStyle=color;g.lineWidth=b;g.stroke()}
 }
 function oval(x,y,r,s,fill,edge='',b=.8){
  g.beginPath();g.ellipse(x,y,r,s,0,0,T);if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=b;g.stroke()}
 }
 function halo(x,y,r,c,stretch=1){
  g.save();g.translate(x,y);g.scale(1,stretch);const f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');oval(0,0,r,r,f);g.restore()
 }
 function ring(x,z,y,r,c,b=.7,fill){oval(x,z*tilt-y*up,r,r*tilt,fill,c,b)}
 function band(x,z,y,r,height,face,edge,top){
  const t=z*tilt-(y+height)*up,d=height*up;
  let half=[];for(let j=0;j<=30;j++)half.push([x+cos(j*PI/30)*r,t+sin(j*PI/30)*r*tilt]);
  stroke([...half,...half.map(([a,b])=>[a,b+d]).reverse()],null,0,true,face);
  stroke(half.map(([a,b])=>[a,b+d]),edge,.7);ring(x,z,y+height,r,edge,.85,top);
 }
 function metal(x,y,r){return linear(x-r,y,x+r,y,'#4a3224','#b27837','#ffe8ab','#8e5d29','#422b24','#e3b764')}
 function stone(x,y,r){return linear(x-r,y,x+r,y,'#354158','#beac8f','#f8e4bb','#7b7270','#414154','#777772')}
 function col(x,z,y,r,H){
  const [X,Y]=P(x,y,z);
  g.fillStyle=stone(X,Y,r);g.fillRect(X-r,Y-H*up,r*2,H*up);
  g.fillStyle=gold;for(let h of [0,H*up-1.5])g.fillRect(X-r*1.38,Y-h-1.5,2.76*r,1.7);
 }
 function gallery(x,z,y,r,H,num,offset){
  band(x,z,y,r*.86,H,linear(x-r,0,x+r,0,'#432d25','#271e26','#855235','#182139','#070e19'),gold,'#192948');
  for(let j=0;j<num;j++){
   const a=T*j/num+offset,dx=x+sin(a)*r,dz=z+cos(a)*r;
   if(cos(a)<-.13)continue;
   const m=a+PI/num,wx=x+sin(m)*r*.88,wz=z+cos(m)*r*.88;
   if(cos(m)>.03){
    let [u,v]=P(wx,y+H*.46,wz),rw=Math.max(.65,(r*PI/num)*cos(m)*.67);
    halo(u,v,rw*2.8,'#ffb14482',1.35);
    g.fillStyle=linear(u-rw,v,u+rw,v,'#79451d','#ffdd8a','#a8541b');
    g.fillRect(u-rw,v-H*.16,rw*2,H*.52);oval(u,v-H*.16,rw,rw*.85,g.fillStyle);
    stroke([[u,v-H*.23],[u,v+H*.37]],'#4d3423',.65)
   }
   col(dx,dz,y,r*.063,H)
  }
  band(x,z,y+H-1,r*1.08,3,stone(x,0,r),gold,'#293c54')
 }
 function dome(x,z,y,r,H,roof){
  const [,b]=P(x,y,z),cap=b-H*up;
  const color=linear(x-r,b,x+r,b,'#081529',roof,'#75bbce',roof,'#102946','#071024');
  const arc=(a)=>Array.from({length:14},(_,i)=>{const p=i*PI/26;return P(x+r*cos(p)*sin(a),y+H*sin(p),z+r*cos(p)*cos(a))});
  const pts=[...arc(-PI/2),...arc(PI/2).reverse()];
  for(let j=0;j<=34;j++){const a=PI/2-j*PI/34;pts.push(P(x+r*sin(a),y,z+r*cos(a)))}
  stroke(pts,gold,.82,true,color);
  for(let j=0;j<=10;j++)stroke(arc(-PI/2+j*PI/10),'#ffda8cbf',j===5?1:.65);
  ring(x,z,y,r,gold,1);oval(x,cap,2.4,1.6,gold);
  stroke([[x,cap],[x,cap-7]],light,.95);oval(x,cap-7,1.35,1.35,light);halo(x,cap-7,10,'#fff3aa9c')
 }
 function frustum(x,z,y,r,rr,H,num,a,palette){
  const C=(j,rad,h)=>P(x+rad*sin(j*T/num+a),y+h,z+rad*cos(j*T/num+a));
  const faces=[];
  for(let j=0;j<num;j++){
   const p=(j+.5)*T/num+a;
   faces.push([cos(p),[C(j,r,0),C(j+1,r,0),C(j+1,rr,H),C(j,rr,H)],palette[Math.min(palette.length-1,Math.floor((.5+.499*cos(p+.95))*palette.length))]])
  }
  faces.sort((a,b)=>a[0]-b[0]).forEach(([,p,c])=>stroke(p,'#eec078a1',.62,true,c));
  if(rr>0)stroke(Array.from({length:num},(_,i)=>C(i,rr,H)),gold,.65,true,palette.at(-1))
 }
 function sphere(x,y,r){
  const f=g.createRadialGradient(x-r*.3,y-r*.42,0,x,y,r);['#e3fcff',sky,ink,'#071930'].forEach((a,i)=>f.addColorStop(i/3,a));
  oval(x,y,r,r,f,'#e6f7ff',.9);halo(x-r*.25,y-r*.35,r*.66,'#ffffff99')
 }
 function armillary(x,z,height,r){
  const [,v]=P(x,height,z);halo(x,v,r*2,sky+'66');
  const arcs=[];
  for(let j=0;j<4;j++){
   const a=turn*.62+PI*j/4,b=.24+.42*(j%2),line=[];
   for(let i=0;i<=70;i++){let t=i*T/70,U=cos(t)*r,V=sin(t)*r*b;line.push([x+U*cos(a)-V*sin(a),v+V*cos(a)+U*sin(a)])}
   stroke(line.slice(35),'#af854c',1.6);arcs.push(line.slice(0,36));
  }
  sphere(x,v,r*.46);
  for(const line of arcs){stroke(line,'#815128',2.15);stroke(line,'#ffe6a6',1.05)}
  oval(x,v,r*.95,r*.95,null,'#fff2c7',1.25);
  const a=turn+.45;oval(x+cos(a)*r*.95,v+sin(a)*r*.95,2.2,2.2,light);
 }
 // Enamel and brass foundation with radial walks and minute divisions.
 halo(0,28,276,sky+'42',tilt+.07);oval(0,31,237,211*tilt,'#04101fa3');
 for(const r of [247,254])ring(0,0,-8,r,sky+'56',.65);
 band(0,0,-32,188,12,metal(0,0,200),gold,dark);
 band(0,0,-23,213,7,'#193852','#98b5c6','#183552');
 band(0,0,-18,224,17,linear(-230,0,230,0,'#081524','#80522c','#102b48','#334a69','#06162b'),gold,'#163352');
 for(let j=-42;j<=42;j++){const a=j*PI/86;stroke([P(224*sin(a),-16,224*cos(a)),P(224*sin(a),-2,224*cos(a))],j%3?'#ffd89460':sky,.85)}
 band(0,0,-4,229,4,metal(0,0,228),gold,linear(-120,-144,100,146,'#314562',ink,'#12263e','#294961','#0a2033'));
 for(let j=0;j<96;j++){const a=j*T/96+turn;
  stroke([P(228*sin(a),.1,228*cos(a)),P((j%4?222:217)*sin(a),.1,(j%4?222:217)*cos(a))],j%4?'#f0cc8b9c':light,j%4?.7:1.55);
  if(j%3===0)stroke([P(56*sin(a),.1,56*cos(a)),P(214*sin(a),.1,214*cos(a))],'#b2dfff30',.6)
 }
 for(let r of [65,72,89,116,124,169,203,215,220,226])ring(0,0,.4,r,r===215?gold:sky+'85',r===215?1.4:.65);
 for(let j=0;j<n;j++){
  const a=T*j/n+turn,front=j===selection,rad=n===8?168:160;
  const [x,z]=disk(0,0,rad,a);
  const V=(b,d)=>P(sin(a)*b+cos(a)*d,1,cos(a)*b-sin(a)*d);
  stroke([V(34,-9),V(152,-13),V(152,13),V(34,9)],front?light:gold,.85,true,front?'#bb924c':'#44607c');
  for(let k=77;k<136;k+=4)stroke([V(k,-10),V(k,10)],front?'#ffe9a9':'#a4b4bf',.65);
  for(let sign of [-1,1])for(let d of [92,116]){
   const [u,v]=V(d,sign*14);halo(u,v-4,7,front?'#fff0a9cf':'#8cd5ffaa');oval(u,v-4,1.45,1.45,light)
  }
  wings.push({j,x,z,a,front});
  const [X,Y]=P(x,24,z);points.push({x:w/2+X*unit,y:cy+Y*unit,i:j,r:46*unit,depth:z,mark:[w*.5+sin(a)*226*unit,cy+cos(a)*226*tilt*unit]})
 }
 halo(0,0,105,sky+'a1',tilt);
 function hall({x,z,j,a,front}){
  const type=[[2,3,6,0],[1,4,0,6,5,2,7,3],[0,2,6,3,5],[3,6,0,2,4]][index][j];
  const [cx,cy]=P(x,0,z),r=n===8?33:38;
  const base=front?'#ffeab2':'#ad946b',roof=front?'#3888a9':ink;
  halo(cx+9,cy+5,r*1.73,'#020518fa',tilt);if(front){halo(cx,cy-6,r*2,'#ffc455a8',.79);ring(x,z,1,r*1.38,light,1.9)}
  band(x,z,1,r*1.23,5,metal(x,0,r),base,'#8f907f');band(x,z,6,r*1.11,4,stone(x,0,r),base,front?'#ecd299':'#728c96');
  const blue=['#0b2137','#1f456b',roof,'#5386a5'],sand=['#695247','#a07745','#dbab68','#ffdb9a'],white=['#2c4054','#6e6d6c','#baa98b','#f5e4ba'];
  if(type===0||type===6){
   gallery(x,z,10,r*.74,24,12,a);dome(x,z,36,r*.72,type===0?24:35,roof);
   if(type===6)for(const d of [-1,1]){col(x+d*r*.86,z,10,2.6,33);dome(x+d*r*.86,z,43,3.5,6,roof)}
  }else if(type===1||type===4){
   let y=10;const count=type===1?2:3;
   for(let i=0;i<count;i++){let R=r*(1-i*.15);gallery(x,z,y,R*.62,13,8,a);frustum(x,z,y+14,R*1.18,R*.22,9,6,a,blue);y+=17}
   col(x,z,y,1.2,12);oval(x,z*tilt-(y+13)*up,2,2,light)
  }else if(type===5||type===7){
   let levels=type===5?4:7;
   for(let j=0;j<levels;j++){let R=r*1.12*(1-j*.108);frustum(x,z,10+j*6,R,R*.87,6,4,a+.78,sand)}
   if(type===7)frustum(x,z,51,r*.26,r*.26,10,4,a+.78,white);
   else{gallery(x,z,34,13,11,8,a);frustum(x,z,47,19,6,8,4,a,sand)}
  }else{
   gallery(x,z,10,r*.83,23,12,a);frustum(x,z,35,r*1.08,r*.66,6,type===2?8:4,a+.7,white);
   frustum(x,z,41,r*.85,type===2?1:r*.32,type===2?19:9,type===2?8:4,a+.7,blue);
   if(type===3)armillary(x,z,60,12)
  }
 }
 function center(){
  halo(10,6,108,'#060b18ee',tilt);for(let j=0;j<4;j++)band(0,0,j*4,69-j*4,4,stone(0,0,70),gold,'#425169');
  gallery(0,0,16,45,35,20,turn);band(0,0,53,52,4,metal(0,0,52),gold,'#1d435a');
  if(index===2||index===0){dome(0,0,57,46,39,ink);armillary(0,0,123,21)}
  else{band(0,0,57,42,5,stone(0,0,44),gold,'#19405c');armillary(0,0,102,39)}
 }
 wings.push({z:0,center:true});wings.sort((a,b)=>a.z-b.z).forEach(o=>o.center?center():hall(o));
 g.restore();
 return points
}

function skyGallery(host,old,originalFloor){
 const initial=location.hash.slice(1).split('/'),req=new URLSearchParams(location.search).get('at')||initial.slice(1).join('/');
 let home=floors.findIndex(f=>f[3].includes(req));
 if(home<0)home=originalFloor;
 const board=node('section','sky-board'),left=node('div','sky-left'),bar=node('div','sky-tabs'),stage=node('div','sky-stage'),canvas=node('canvas','sky-canvas'),floorButtons=[],marks=node('div','sky-marks'),rail=node('div','sky-rail'),tools=node('div','sky-tools'),info=node('div','sky-info');
 const button=(cls,label,callback)=>{const b=node('button',cls,label);b.type='button';b.onclick=callback;return b};
 const svg=(b,paths)=>{b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';return b};
 const aria=(b,desc)=>{b.setAttribute('aria-label',desc);b.title=desc;return b};
 board.setAttribute('aria-label',t('회전식 입체 전시 지도','Interactive museum model'));
 let at=home,choice=0,angle=0,scale=1,tilt=.54,drag=null,points=[],pending=0,sweep=0,automatic=false,last=0,visible=true;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const X=t('층 전체 보기','All floors'),Y=t('건물 보기','Pavilions');
 const overview=button('sky-overview','',()=>switchView(!old.hidden)),viewLabel=node('span','',X);
 svg(overview,'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>');overview.append(viewLabel);
 const row=node('div','sky-top'),name=node('h2','sky-name'),sub=node('span','sky-index'),caption=node('div','sky-caption');
 row.append(caption,overview);caption.append(sub,name);
 board.append(row,left,info);left.append(bar,stage,rail);
 bar.setAttribute('role','group');bar.setAttribute('aria-label',t('전시 층 선택','Select floor'));
 for(let i=0;i<4;i++){
  const f=floors[i],b=button('sky-tab',f[0],()=>selectFloor(i,0,true));
  b.style.setProperty('--f',f[4]);aria(b,f[0]+' '+f[en?2:1]);bar.append(b);floorButtons.push(b)
 }
 const note=node('span','sky-note',t('좌우로 돌려 보세요','Drag to rotate'));
 const spin=button('sky-auto','',()=>setAuto(!automatic)),reset=button('sky-rewind',t('원위치','Reset'),()=>{scale=1;tilt=.54;setAuto(false);goTo(choice)});
 const less=aria(button('sky-icon','',()=>resize(-.16)),t('축소','Zoom out')),more=aria(button('sky-icon','',()=>resize(.16)),t('확대','Zoom in'));
 svg(less,'<path d="M5 12h14"/>');svg(more,'<path d="M5 12h14M12 5v14"/>');
 const alt=button('sky-alt',t('위에서 보기','Top view'),()=>{tilt=tilt===.54 ? .74 : .54;syncZoom();paintSoon()});
 function syncZoom(){less.disabled=scale<.87;more.disabled=scale>1.28;alt.setAttribute('aria-pressed',String(tilt!==.54));alt.textContent=tilt===.54?t('위에서 보기','Top view'):t('비스듬히 보기','Side view')}
 function resize(d){scale=Math.max(.84,Math.min(1.32,scale+d));syncZoom();paintSoon()}
 const step=(j)=>{const n=floors[at][3].length;selectRoom((choice+n+j)%n,true)};
 stage.append(canvas,marks,note);left.append(tools);
 rail.append(spin,alt,reset);tools.append(less,more);
 stage.tabIndex=0;stage.setAttribute('role','group');
 stage.setAttribute('aria-label',t('전시관 모형. 좌우 방향키로 전시관 선택. 위아래 방향키로 층 이동.','Pavilions. Left and right choose a destination. Up and down change floors.'));
 stage.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1);
  else if(e.key==='ArrowUp'||e.key==='ArrowDown')selectFloor((at+(e.key==='ArrowUp'?3:1))%4,0,true);
  else if(e.key==='Home')reset.click();else if(e.key==='+'||e.key==='=')more.click();else if(e.key==='-')less.click();else return;
  e.preventDefault()
 };
 let photo=node('div','sky-photo'),tag=node('span','sky-kicker'),title=node('h3',''),enter=node('a','sky-go',t('입장하기','Enter')),links=node('div','sky-list'),headline=node('div','sky-headline');
 const photoText=node('div','sky-photo-text');photoText.append(tag,title);headline.append(photoText,enter);photo.append(headline);info.append(photo,links);
 title.setAttribute('aria-live','polite');title.setAttribute('aria-atomic','true');
 const drawer=node('details','sky-drawer'),drawerLabel=node('summary',''),drawerContent=node('nav','sky-near');drawerContent.setAttribute('aria-label',t('연결된 전시관','More destinations'));drawer.append(drawerLabel,drawerContent);links.before(drawer);
 const extra=node('div','sky-extra');info.append(extra);
 const dpr=()=>Math.min(2,devicePixelRatio||1);
 function paint(){
  pending=0;if(!stage.isConnected||board.classList.contains('overview')||!visible)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const dpi=dpr();if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)}
  ctx.setTransform(dpi,0,0,dpi,0,0);
  points=drawOrrery(ctx,w,h,at,floors[at][3].length,angle,choice,scale,tilt);
  for(const p of points){
   const pin=marks.children[p.i];if(!pin)continue;
   let x=p.mark[0],y=p.mark[1];const front=p.depth>=0;
   if(!front)y-=Math.min(h*.225,88)*Math.min(1,-p.depth/100);
   const near=Math.max(21,Math.min(w-21,x)),base=Math.max(22,Math.min(h-23,y));
   pin.style.left=near+'px';pin.style.top=base+'px';pin.style.setProperty('--pin-length',Math.min(54,Math.max(5,Math.abs(y-p.y)-14))+'px');
   pin.classList.toggle('sky-back',!front);pin.style.zIndex=p.i===choice?9:2;
  }
 }
 function paintSoon(){if(!pending)pending=requestAnimationFrame(paint)}
 function animate(now){
  if(!automatic||!visible||D.hidden||board.classList.contains('overview'))return;
  if(now-last>=40){angle+=Math.min(70,now-last)*.00023;last=now;paintSoon()}
  sweep=requestAnimationFrame(animate)
 }
 function setAuto(o){
  automatic=o;spin.setAttribute('aria-pressed',String(o));
  spin.textContent=o?t('회전 정지','Stop'):t('자동 회전','Auto spin');
  cancelAnimationFrame(sweep);if(o){last=performance.now();sweep=requestAnimationFrame(animate)}
 }
 function goTo(i){
  setAuto(false);
  const n=floors[at][3].length,start=angle,end=(n===8||n===4?Math.PI/n:0)-i*2*Math.PI/n;
  const diff=Math.atan2(Math.sin(end-start),Math.cos(end-start)),begin=performance.now();
  if(reduce.matches){angle=end;paintSoon();return}
  function move(time){const f=Math.min(1,(time-begin)/620);angle=start+diff*(1-Math.pow(1-f,3));paintSoon();if(f<1)sweep=requestAnimationFrame(move)}
  sweep=requestAnimationFrame(move)
 }
 function keepLocation(){
  if(k!=='directory')return;
  try{const u=new URL(location.href);u.searchParams.delete('at');u.hash=floors[at][0]+'/'+floors[at][3][choice];history.replaceState(history.state,'',u)}catch{}
 }
 function selectRoom(i,user=false){
  if(i<0||i>=floors[at][3].length)return;
  choice=i;const slug=floors[at][3][i],label=data[slug][en?2:1];
  const url=slug==='rotunda'?path(slug)+'?view=cinema':path(slug);
  title.textContent=label;tag.textContent=floors[at][0]+'   /   '+(i+1)+t('번 전시관','');photo.dataset.portrait=slug;
  if(en)tag.textContent=floors[at][0]+'   /   '+(i+1)+' OF '+floors[at][3].length;
  enter.href=url;enter.setAttribute('aria-label',label+' '+t('입장하기','Enter'));
  [...links.children].forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));marks.children[j].setAttribute('aria-pressed',String(j===i))});
  const related=destinations(slug);
  drawer.hidden=!related.length;drawer.open=false;
  drawerLabel.textContent=t('바로 갈 수 있는 곳 '+related.length+'곳','Explore nearby ('+related.length+')');
  drawerContent.replaceChildren();
  for(const [u,caption,id] of related){
   const jump=node('a','sky-side');jump.href=u;
   if(u.includes('/room-'))jump.append(node('b','',u.match(/room-(\d+)/)[1]+t('실','')));
   else icon(jump,id);
   jump.append(node('span','',caption));drawerContent.append(jump)
  }
  if(user){goTo(i);keepLocation()}else paintSoon()
 }
 function selectFloor(i,j=0,user=false){
  at=i;const f=floors[i];setAuto(false);scale=1;tilt=.54;syncZoom();angle=([8,4].includes(f[3].length)?Math.PI/f[3].length:0)-j*2*Math.PI/f[3].length;
  floorButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===at)));
  name.textContent=f[en?2:1];sub.textContent=f[0]+'  /  MATHESIS';board.style.setProperty('--sky',f[4]);
  links.replaceChildren();marks.replaceChildren();extra.replaceChildren();
  f[3].forEach((slug,j)=>{
   const label=data[slug][en?2:1],pick=()=>selectRoom(j,true),b=button('sky-place','',pick);
   b.append(node('span','sky-number',String(j+1)),node('span','',label));
   links.append(b);
   const pin=aria(button('sky-pin','',pick),label);pin.append(node('span','',String(j+1)));marks.append(pin)
  });
  if(i===1)extra.append(link('halls','sky-more',t('세계 수학관 입구','World galleries entrance')));
  if(i===2&&k==='directory')extra.append(link('museum','sky-more',t('박물관 관람 코스','Museum routes')));
  selectRoom(j);if(user)keepLocation();
  if(user&&!old.hidden)all('.mxp-select',old)[at].click()
 }
 function switchView(detail){
  old.hidden=detail;board.classList.toggle('overview',!detail);
  viewLabel.textContent=detail?X:Y;overview.setAttribute('aria-pressed',String(!detail));
  if(detail){paintSoon();return}
  setAuto(false);all('.mxp-select',old)[at].click();keepLocation()
 }
 canvas.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;setAuto(false);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;
  if(Math.abs(dx)>4){drag.moved=true;angle=drag.a+dx*5/stage.clientWidth;note.hidden=true;paintSoon()}
 };
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&Math.abs(e.clientY-drag.y)<8){
   const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   let nearest=null,d=Infinity;for(const p of points){const m=Math.hypot(x-p.x,(y-p.y)*.92);if(m<d&&m<Math.max(24,p.r*1.25)){d=m;nearest=p}}
   if(nearest)selectRoom(nearest.i,true)
  }
  drag=null
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
 const drawWhenVisible=()=>{setAuto(automatic);paintSoon()};
 if('ResizeObserver' in window)new ResizeObserver(paintSoon).observe(stage);else window.addEventListener('resize',paintSoon);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;drawWhenVisible()}).observe(board);
 D.addEventListener('visibilitychange',drawWhenVisible);
 host.prepend(board);old.hidden=true;board.append(old);
 for(const [i,b] of all('.mxp-select',old).entries())b.addEventListener('click',()=>{if(i!==at)selectFloor(i);keepLocation()});
 for(const [i,b] of all('.mxp-level',old).entries())b.addEventListener('click',()=>{if(i!==at)selectFloor(i);keepLocation()});
 selectFloor(home,Math.max(0,floors[home][3].indexOf(req)));
}

function floorMap(host){
 const board=node('div','mxp-board'),model=node('div','mxp-model'),tower=node('div','mxp-tower'),list=node('div','mxp-floor-nav'),info=node('div','mxp-rooms');
 board.append(model,info);host.append(board);model.append(tower,list);info.setAttribute('aria-live','polite');
 let selected=2,angle=-27;
 function show(i,update=false){
   selected=i;model.style.setProperty('--fl',i);const [label,ko,eng,links,color]=floors[i];board.style.setProperty('--flcolor',color);
   all('.mxp-level',model).forEach((a,h)=>{a.classList.toggle('on',h===i);a.setAttribute('aria-pressed',String(h===i))});
   all('.mxp-select',list).forEach((a,h)=>a.setAttribute('aria-pressed',String(h===i)));
   const labelText=node('div','mxp-floor-id',label+'   /   '+eng.toUpperCase());
   const title=node('h2','',t(ko,eng)),rooms=node('nav','mxp-room-list');info.replaceChildren(labelText,title,rooms);
   for(const p of links){
     const a=link(p,'mxp-room');icon(a,p);rooms.append(a);
   }
   if(i===1){const r=link('halls','mxp-all',t('세계 수학관 전체 보기 →','All galleries →'));rooms.append(r)}
   if(update&&k==='directory')try{history.replaceState(null,'','#'+label)}catch{}
 }
 for(const [i,[id,ko,eng,links,col]] of floors.entries()){
   const floor=node('button','mxp-level'),b=node('button','mxp-select',id);
   floor.type=b.type='button';floor.style.cssText='--z:'+i+';--floor:'+col;
   floor.setAttribute('aria-label',id+' '+t(ko,eng));b.setAttribute('aria-label',id+' '+t(ko,eng));floor.tabIndex=-1;
   const slab=node('span','mxp-slab');floor.append(slab);
   for(let n=0;n<8;n++){
    const block=node('span','mxp-building');
    block.style.cssText='--u:'+n+';--e:'+([22,15,23,17,20,15,17,23][(n+2*i)%8])+'px;left:'+([4,29,54,79,4,29,54,79][n])+'%;top:'+(n<4?8:62)+'%';
    for(let f=0;f<5;f++)block.append(node('i'));slab.append(block)
   }
   const atrium=node('span','mxp-orbit');atrium.append(node('i'),node('i'),node('i'));slab.append(atrium);
   const go=()=>show(i,true);b.onclick=go;floor.onclick=go;tower.append(floor);list.append(b);
 }
 const slider=node('input','mxp-turn');slider.type='range';slider.min='-76';slider.max='68';slider.value=angle;slider.setAttribute('aria-label',t('입체 지도 회전','Rotate model'));
 const turn=v=>{angle=Math.max(-76,Math.min(68,v));slider.value=angle;tower.style.setProperty('--turn',angle+'deg')};
 slider.oninput=()=>turn(+slider.value);const foot=node('div','mxp-model-controls');
 const reset=node('button','',t('원위치','Reset'));reset.type='button';reset.onclick=()=>turn(-27);
 foot.append(node('span','',t('회전','Rotate')),slider,reset);model.append(foot);
 let drag;
 tower.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,a:angle,id:e.pointerId,node:e.target};e.target.setPointerCapture(e.pointerId)});
 tower.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){let dx=e.clientX-drag.x;if(Math.abs(dx)>6){drag.moved=true;turn(Math.round(drag.a+dx*.39))}}});
 tower.addEventListener('pointercancel',()=>drag=null);
 tower.addEventListener('click',e=>{if(drag?.moved)e.stopPropagation();drag=null},true);
 tower.addEventListener('pointerup',()=>setTimeout(()=>drag=null,100));
 const first=floors.findIndex(x=>location.hash.split('/')[0]==='#'+x[0]);show(first<0?2:first);
 try{skyGallery(host,board,first<0?2:first)}catch(err){console.error(err);board.hidden=false;host.append(board);q('.sky-board',host)?.remove()}
}
function directory(){
 const tabs=q('#mxp-filters'),sets=all('.mxp-set'),input=q('#mxp-query'),status=q('#mxp-status');
 let group=-1;
 if(en){H.lang='en';all('[data-en]').forEach(x=>x.textContent=x.dataset.en);input.placeholder='Find galleries and activities'}
 const aliases={rotunda:'입체 3d 대문 도형 정다면체', 'music-videos':'음악 판테온 일곱 개의 별 lux 뮤비',journal:'저널 annales 학술지',handson:'활동 산가지 분수 키푸 프랙털',biography:'수학자 뉴턴 가우스 인물',halls:'문명 전시실 세계',atlas:'수학사 지도',stories:'영상 극장 시네마',paradox:'확률 역설 실험실'};
 function filter(){
  let n=0;const w=input.value.trim().toLocaleLowerCase().replace(/\s/g,'');
  q('#mxp-map').hidden=!!w;
  sets.forEach((s,i)=>{
   let count=0;all('.mxp-tile',s).forEach(a=>{
    const key=a.dataset.link,hay=[...data[key].slice(1),key,...groups[i].slice(0,2),aliases[key]||''].join('').toLocaleLowerCase().replace(/\s/g,'');
    a.hidden=!(hay.includes(w)&&(group===-1||group===i));if(!a.hidden){count++;n++}
   });s.hidden=count===0
  });
  const details=q('.mxp-detail-hits');details.replaceChildren();
  const hits=w?window.MXRooms.filter(([href,id,tag,caption])=>[tag,caption].join(' ').toLocaleLowerCase().replace(/\s/g,'').includes(w)&&(group===-1||groups[group][2].split(' ').includes(id))):[];
  for(const [href,id,tag,caption] of hits){
   const a=node('a','mxp-hit'),d=node('div','');a.href=href;icon(a,id);d.append(node('small','',tag),node('strong','',caption));a.append(d);details.append(a)
  }
  n+=hits.length;status.textContent=w?(n?t(n+'곳을 찾았습니다',n+' destinations'):t('검색 결과가 없습니다. 다른 이름으로 찾아보세요.','Try another name.')):'';
  all('button',tabs).forEach((b,i)=>b.setAttribute('aria-pressed',String(group===i-1)));
 }
 for(let i=-1;i<groups.length;i++){const b=node('button','',i<0?t('전체','All'):groups[i][en?1:0]);b.onclick=()=>{group=i;filter()};tabs.append(b)}
 input.oninput=()=>{group=-1;filter()};input.onkeydown=e=>{if(e.key==='Enter'&&all('.mxp-tile:not([hidden]),.mxp-hit').length===1)q('.mxp-tile:not([hidden]),.mxp-hit').click()};
 filter();
}
if(k==='directory')directory();else guideLink();
if(q('#mxp-map'))floorMap(q('#mxp-map'));
renderPanels();pictures();
if(k==='music-videos'){
 const a=node('a','mxp-new','판테온  /  새 영상 보기');a.href='#21';a.onclick=e=>{e.preventDefault();const b=q('button[aria-label^="판테온"]');if(b)b.click();else{location.hash='21';location.reload()}};
 const box=q('main .intro');if(box)box.append(' ',a)
}
// Return visitors to the exact exhibit they chose. Keep this information in the current tab.
function exhibitionGuide(){
 const lastKey='mathesis-v11-waypoint';
 const remember=(p,title,code)=>{
   if(en)return;
   try{sessionStorage.setItem(lastKey,JSON.stringify([p,title,code]))}catch{}
 };
 if(k==='directory'||k==='index'){
  let m;try{m=JSON.parse(sessionStorage.getItem(lastKey))}catch{}
  if(!en&&Array.isArray(m)&&data[m[2]]&&/^\/(?:halls|handson)\/[a-z-]+\/(?:room-\d+\/)?index\.html(?:#ex-\d+)?$/.test(m[0])){
    const bar=node('a','visit-return');bar.href=m[0];icon(bar,m[2]);
    const label=node('span','visit-lines');label.append(node('small','','이어서 관람하기'),node('strong','',m[1]));bar.append(label);
    const x=k==='index'?q('.mxp-featured'):q('#mxp-index');if(x)x.before(bar)
  }
  return;
 }
 if(k==='handson'&&H.dataset.room!=='handson'){
  const title=q('.xp-hero h2');if(title)remember((window.MXFiles.mount+'/handson/')+H.dataset.room+'/index.html',title.textContent,k);
 }
 if(!k?.startsWith('halls/'))return;
 const entrance=q('.hl-hero'),list=all('article.rm-ex[id]'),sections=all('.hl-plan>li[id]');
 if(!entrance||(!list.length&&!sections.length))return;
 const name=data[k][en?2:1],main=q('h2',entrance).textContent;
 const navigation=node('nav','visit-trail'),strip=node('div','visit-strip'),head=node('div','visit-head'),count=list.length||sections.length;
 const label=list.length?t('전시물 바로가기','Exhibits'):t('전시실 바로가기','Galleries');
 navigation.setAttribute('aria-label',label);
 const h=node('h3','',label);head.append(h);
 const map=link('directory','visit-location',t('2F 지도에서 보기','Find on 2F'));map.href+='#2F/'+k;
 head.append(map);navigation.append(head,strip);entrance.after(navigation);
 navigation.style.setProperty('--count',Math.min(count,5));
 const entries=list.length?list:sections,buttons=[];
 let active='';
 const arrival=(id)=>{
  if(!id||active===id)return;active=id;
  buttons.forEach((btn,i)=>{if(entries[i].id===id)btn.setAttribute('aria-current','location');else btn.removeAttribute('aria-current')});
  if(list.length){
   const ix=list.findIndex(x=>x.id===id);if(ix<0)return;
   const item=q('.rm-txt h3',list[ix]);
   remember('/'+k+'/'+H.dataset.room+'/index.html#'+id,name+' / '+(item?item.textContent:main),k)
  }
 };
 for(const [i,item] of entries.entries()){
   const a=node('a','visit-step'),label=q(list.length?'.rm-txt h3':'.hl-pt b',item);
   const dest=list.length?null:q('.hl-chip.go[href]',item);
   a.href=dest?dest.getAttribute('href'):'#'+item.id;
   const coin=node('span','visit-coin',String(i+1).padStart(2,'0')),caption=node('span','visit-label',label?.textContent||String(i+1));
   a.append(coin,caption);buttons.push(a);strip.append(a);
   if(list.length){
    a.addEventListener('click',()=>arrival(item.id));
    item.tabIndex=-1;
    const actions=node('div','visit-actions');
    const back=node('a','',t('전시물 목록','All exhibits'));back.href='#visit-guide';actions.append(back);
    if(list[i+1]){const next=node('a','',t('다음 전시물','Next exhibit'));next.href='#'+list[i+1].id;actions.append(next)}
    else{const next=q('.hl-pager a:last-child');if(next){const go=node('a','',q('b',next)?.textContent||name);go.href=next.href;actions.append(go)}}
    q('.rm-txt',item)?.append(actions)
   }
 }
 navigation.id='visit-guide';
 if(list.length){
  const hash=location.hash.slice(1);
  if(list.some(x=>x.id===hash))arrival(hash);else remember('/'+k+'/'+H.dataset.room+'/index.html',name+' / '+main,k);
  if('IntersectionObserver'in window){
   const io=new IntersectionObserver(items=>{for(const x of items)if(x.isIntersecting)arrival(x.target.id)},{rootMargin:'-30% 0px -45% 0px'});
   list.forEach(el=>io.observe(el))
  }
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#ex-'))arrival(location.hash.slice(1))})
 }
}
exhibitionGuide();

H.dataset.illustrated='yes';
})();
