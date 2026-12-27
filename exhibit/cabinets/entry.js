import './cabinet.js';
import {pieces} from './data.js';

const d=document,one=(s,n=d)=>n.querySelector(s),wing=d.documentElement.dataset.wing;
function caption(node){
 if(!node)return '';
 const copy=node.cloneNode(true);
 for(const math of copy.querySelectorAll('.katex')){
   math.replaceWith(one('.katex-html',math)?.textContent||math.textContent)
 }
 return copy.textContent.replaceAll('삼국·고려','삼국과 고려').replaceAll('송·원','송원').replaceAll(' · ',' ').replaceAll(', ',' ').replaceAll(' ·','').replaceAll('2\\pi','2π').replaceAll('$','')
}
const make=mode=>{
 const c=d.createElement('mathesis-cabinet');c.setAttribute('mode',mode);
 return c
};
const sheet=d.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('entry.css',import.meta.url);
d.head.append(sheet);
const selected=pieces.find(p=>p.slug===new URL(location.href).searchParams.get('hall'))||pieces[0];
function install(){
 if(wing==='index'||wing==='halls'){
   const main=wing==='halls',old=one('.wc-show'),anchor=main?one('#v-halls .hl-vh'):one('.mxp-featured');
   if(!anchor)return;
   const c=make(main?'lobby':'home');c.id='collection-3d';c.setAttribute('piece',selected.slug);
   if(main){
     const h=d.createElement('div');h.className='mx-collection-heading';
     const title=one('h2',anchor),caption=one('.eyebrow',anchor);
     if(caption)h.append(caption);if(title)h.append(title);
     const map=one('.wm');if(map){
       map.id='gallery-map';const a=d.createElement('a');a.href='#gallery-map';a.textContent=d.documentElement.lang==='en'?'World map ↓':'지도에서 고르기 ↓';h.append(a)
     }
     const lead=one('.hl-lead',anchor);anchor.replaceWith(h,c);if(lead){lead.classList.add('mx-collection-lead');c.after(lead)}
   }else{
     const head=one('.wc-line',old||d);if(head){head.classList.add('mx-home-heading');anchor.before(head)}
     anchor.before(c)
   }
   old?.remove()
   return
 }
 if(wing==='museum'){
   const mast=one('.ms-hero');if(!mast)return;
   const c=make('museum');c.id='collection-3d';c.setAttribute('piece',selected.slug);
   const anchor=one('.ms-hero-act a[href*="halls/"]');
   if(anchor&&!one('.mx-gallery-new')){
     const n=anchor.cloneNode(false);n.href='#collection-3d';n.textContent=d.documentElement.lang==='en'?'3D collection ↓':'입체 소장품 8점 ↓';anchor.before(n)
   }
   mast.after(c);return
 }
 const header=one('#v-hall .hl-hero[data-hall]');if(!header)return;
 const part=pieces.find(p=>p.slug===header.dataset.hall);if(!part)return;
 const room=Number(d.documentElement.dataset.room.split('room-')[1])||0;
 const c=make(room?'room':'hall');c.id='collection-3d';c.setAttribute('piece',part.slug);c.setAttribute('room',room);
 const act=one('.hl-hero-act',header);
 const story=one('.hl-sub',header);
 if(room){
   c.roomTitle=caption(one('h2',header));c.era=one('.rm-era',header)?.textContent||'';
   c.introduction=one('.rm-en',header)?.textContent||'';
   const featured=part.spot[room-1][0];
   c.workTitle=caption(one('#ex-'+featured+' .rm-txt h3'));
   c.preview=header.studyPreview?.(featured);
   c.focusWork=(i,trigger)=>header.studyDetail?header.studyDetail(i,trigger):one('#ex-'+i+' .wc-open')?.click();
   const source=one('.rm-en',header);
   if(story){
      const intro=d.createElement('div');intro.className='mx-spot-lead';
      if(source)intro.append(source);
      intro.append(story);header.after(intro)
   }
   const gate=one('#rg');if(gate){
     gate.style.setProperty('--piece','url('+new URL('art/'+part.slug+'.webp',import.meta.url).href+')');
     gate.dataset.folio=part.slug;gate.style.setProperty('--case-tint',part.tint);gate.style.setProperty('--case-ink',part.ink);
     gate.style.setProperty('--case-art','url('+new URL('../img/w'+(18+part.i)+'.webp',import.meta.url).href+')')
   }
 }else if(story){
   const sub=one('.hl-intro');if(sub){const p=d.createElement('strong');p.className='mx-spot-sub';p.textContent=story.textContent;sub.prepend(p)}
 }
 if(act)c.append(act);header.before(c);header.hidden=true;header.classList.add('mx-previous');
 const view=one('#v-hall');view.style.setProperty('--case-tint',part.tint);view.style.setProperty('--case-ink',part.ink);
 view.style.setProperty('--case-art','url('+new URL('../img/w'+(18+part.i)+'.webp',import.meta.url).href+')');
}
function start(){
 install();
 const display=one('mathesis-cabinet');
 if(!display)return;
 // Keep the existing sound and guide controls accessible without covering a model.
 const visible=new IntersectionObserver(([entry])=>d.documentElement.classList.toggle('mx-watching',entry.isIntersecting));
 visible.observe(display)
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
