/* The visual index uses the same destinations as the museum and the books. */
(()=>{
'use strict';
const doc=document,h=doc.documentElement,k=h.dataset.wing,r=h.dataset.room;
const one=(s,el=doc)=>el.querySelector(s),all=(s,el=doc)=>[...el.querySelectorAll(s)];
const [catalog]=window.MXCatalog;
const scenes={people:'bust',chronology:'clock',theorems:'gem',listen:'music',world:'sphere',stories:'film',works:'book',quest:'knight'};
const url=n=>(window.MXFiles.mount+'/exhibit/scenes/')+n+'.webp';
const point=link=>{
 if(!link||!link.href)return;
 if(window.MXFiles.gallerySite&&link.href.startsWith(window.MXFiles.gallerySite))return 'gallery';
 const p=new URL(link.href,doc.baseURI).pathname.replace(/^\/mathesis-site\//,'/').replace(/\/index\.html$/,'').replace(/^\/|\/$/g,'')||'index';
 return catalog[p]?p:null;
};
const image=(source,cls)=>{
 const im=doc.createElement('img');im.className=cls;im.alt='';im.loading='lazy';im.decoding='async';im.src=source;return im
};
function chapters(){
 for(const card of all('.sm-card:not(.salon-entry)')){
  const id=point(one('header h4 a',card));if(!id)continue;
  card.dataset.portrait=id;card.classList.add('salon-entry');
  const link=one('header h4 a',card);
  link.prepend(image(scenes[id]?url(scenes[id]):(window.MXFiles.mount+'/exhibit/img/')+catalog[id][0]+'.webp','salon-chapter'));
 }
}
function watch(node,fn){
 if(!node)return;
 let scheduled=false;
 new MutationObserver(()=>{
   if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;fn()})}
 }).observe(node,{subtree:true,childList:true});
}
function portraits(){
 for(const a of all('tbody a[href*="gallery/index.html#"]')){
  const id=a.hash.slice(1);
  if(!/^[a-z0-9_-]+$/i.test(id)||one('img',a))continue;
  const img=image((window.MXFiles.mount+'/assets/portraits/2026-10/')+id+'-320.webp','salon-face');
  img.width=48;img.height=54;img.addEventListener('error',()=>img.hidden=true,{once:true});
  a.classList.add('salon-person');a.prepend(img)
 }
}
function scores(){
 const shelf=one('.sc-shelf'),books=window.MATHESIS_SCORES?.books;
 if(!shelf||!books||one('#salon-score-query'))return;
 const box=doc.createElement('div');box.className='salon-filter';
 const field=doc.createElement('input'),count=doc.createElement('output'),results=doc.createElement('div');
 const en=h.lang==='en';field.id='salon-score-query';field.type='search';
 field.setAttribute('aria-label',en?'Find sheet music':'악보 찾기');field.placeholder=en?'Search all volumes by title or voice':'전체 악보집에서 곡명이나 성부 찾기';
 count.setAttribute('for',field.id);count.setAttribute('aria-live','polite');
 results.className='salon-results';
 const clean=s=>s.toLowerCase().replace(/\s/g,'');
 const index=books.flatMap(b=>(b.songs||b.parts).map(s=>({
  key:clean([b.ko,b.la,s.title,s.label,s.kind,s.satb?'SATB':''].join(' ')),
  title:s.title||s.label,sub:b.n+(en?' / ':'권  ')+b.ko,id:'v'+b.n+(b.songs?'-'+s.no:'')
 })));
 const filter=()=>{
  const q=clean(field.value),hits=q?index.filter(item=>item.key.includes(q)):index;
  results.replaceChildren();results.hidden=!q||!hits.length;
  count.textContent=(q?hits.length+' / ':'')+index.length+(en?' scores':'개 악보');
  if(!q)return;
  if(!hits.length)count.textContent=en?'No results':'검색 결과 없음';
  for(const item of hits){
   const link=doc.createElement('a'),label=doc.createElement('small');
   link.href='#'+item.id;label.textContent=item.sub;link.append(label,item.title);
   link.onclick=e=>{
    e.preventDefault();field.value='';filter();
    if(location.hash===link.hash)window.dispatchEvent(new Event('hashchange'));
    else location.hash=link.hash;
    requestAnimationFrame(()=>{
     const target=doc.getElementById(item.id)||one('#sc-vol');
     target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
    });
   };
   results.append(link)
  }
 };
 field.addEventListener('input',filter);box.append(field,count);shelf.before(box,results);filter();
}
function prepare(){
 if(k==='catalog')portraits();
 if(k==='scores')scores();
 if(k==='sitemap'){chapters();watch(one('#sitemap-root')||one('.smap'),chapters)}
 if(k==='music-videos'){
  const intro=one('main>.intro');
  if(intro){
   const head=doc.createElement('header');head.className='salon-cinema';
   const items=all('main>.eyebrow,main>h1,main>.intro');items[0].before(head);head.append(...items)
  }
 }
 if(k==='teacher-guide')one('body>nav:not(#mx-bar),body>main>nav')?.classList.add('salon-teacher');
 if(k==='directory'||k==='index'){
  for(const card of all('.mxp-tile')){
    const id=card.dataset.link||point(card),img=one('img',card);
    if(scenes[id]&&img)img.src=url(scenes[id]);
  }
 }
 if(k==='books'&&r!=='books'){
  const p=one('#pageNo'),n=one('#pageCount'),viewport=one('#viewport');
  if(p&&n&&viewport){
   const ribbon=doc.createElement('div');ribbon.className='salon-reading';ribbon.setAttribute('aria-hidden','true');ribbon.append(doc.createElement('i'));
   const sync=()=>{const max=Number(p.max)||Number(n.textContent.replace(/\D/g,''));if(max)ribbon.firstChild.style.width=Math.min(100,+p.value*100/max)+'%'};
   one('.toolbar')?.append(ribbon);sync();
   doc.addEventListener('click',()=>requestAnimationFrame(sync));p.addEventListener('change',sync);watch(one('#chapterNow'),sync);
   viewport.addEventListener('scroll',sync,{passive:true});doc.addEventListener('keyup',sync);
  }
 }
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',prepare,{once:true});else prepare();
})();
