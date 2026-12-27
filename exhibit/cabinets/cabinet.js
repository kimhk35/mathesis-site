import {pieces} from './data.js';
import {engraving} from './engraving.js';
import {viewer} from './viewer.js';
import {study} from './studies.js';
const asset=name=>new URL(name,import.meta.url).href;
const link=path=>asset('../../'+path);
const pin=i=>String(i+1).padStart(2,'0');
const symbols={
 left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M4 10a8 8 0 1 1 1.6 7M4 4v6h6',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 spin:'M18 16a10 4.6 0 1 0-12 0m0-4v4H2 M10 6l6 6-6 6z',close:'M5 5l14 14M5 19 19 5',
 lab:'M10 3H7m3 0h7m-7 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 arrow:'M3 12h17m-7-7 7 7-7 7'
};
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" width="20" height="20" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
const button=(type,label,act='')=>'<button type="button" class="'+type+'" '+(act?'data-act="'+act+'"':'')+' title="'+label+'" aria-label="'+label+'">'+ico(type)+'</button>';

class Cabinet extends HTMLElement {
 static roomGuide(index,room){
   const p=pieces[index],s=p?.spot[room-1];
   if(s)return {number:s[0],question:s[1],object:p.object,photo:asset('art/'+p.slug+'.webp'),ink:p.ink,accent:p.accent,wall:asset('../img/w'+(18+index)+'.webp')}
 }
 connectedCallback(){
   if(this.work)return;
   const mode=this.getAttribute('mode'),room=+(this.getAttribute('room')||0);
   const hub=['lobby','museum','home'].includes(mode),atlas=mode==='atlas',rotates=hub||atlas;
   let en=document.documentElement.lang==='en';
   try{en=en||localStorage.getItem('mathesis-lang')==='en'}catch{}
   if(atlas)en=false;
   const t=(a,b)=>en?b:a,root=this.shadowRoot||this.attachShadow({mode:'open'}),q=s=>root.querySelector(s);
   const css=asset('cabinet.css');
   root.innerHTML=`<link rel="stylesheet" href="${css}">
    <section class="collection" aria-label="${t('세계 수학관 입체 소장품','World gallery objects')}">
     <div class="case">
       <div class="landscape" aria-hidden="true"></div>
       <div class="story">
         <div class="eyebrow"><span class="folio"></span><span class="zone"></span></div>
         <h2 aria-live="polite"></h2>
         <div class="description">
           <p class="line"></p>
           <nav class="actions">
             <a class="enter primary"></a>
             <button type="button" class="try">${ico('lab')}${t('원리 실험','Experiment')}</button>
           </nav>
           <div class="context"><slot></slot></div>
           <a class="detail"></a>
         </div>
       </div>
       <div class="space">
         <div class="stage">
           <div class="engrave"></div><div class="surface"></div>
           <div class="turntable" role="group" tabindex="0">
             <div class="disc"><img class="photo" alt="" decoding="async" fetchpriority="high"><canvas hidden aria-hidden="true"></canvas></div>
           </div>
           <div class="tools">
             ${button('spin',t('자동 회전','Auto rotate'),'spin')}${button('minus',t('축소','Zoom out'),'minus')}${button('plus',t('확대','Zoom in'),'plus')}${button('reset',t('원래 각도','Reset view'),'reset')}${button('expand',t('크게 보기','Enlarge'))}
           </div>
           <div class="stamp"><i></i><span class="material"></span></div>
           <span class="hint"></span>
         </div>
       </div>
       <div class="prevnext" ${rotates?'':'hidden'}>${button('left',t('이전 관','Previous gallery'))}<span></span>${button('right',t('다음 관','Next gallery'))}</div>
     </div>
     <nav class="drawer" aria-label="${t('전시관 선택','Choose a gallery')}" ${hub?'':'hidden'}></nav>
     <div class="lesson" hidden>
       <div class="thought"><span></span><h3></h3><p></p><a></a></div>
       <div class="experiment"></div>
       ${button('close',t('실험 닫기','Close experiment'))}
     </div>
    </section>
    <dialog class="enlarged" aria-label="${t('모형 확대 감상','Full model view')}"><div class="frame">
      <div class="vista"></div><div class="big"></div>
      <aside><span class="origin"></span><h3></h3><p></p><div class="close-look"><button type="button" class="angle"></button><button type="button" class="launch">${ico('lab')}${t('원리 실험','Experiment')}</button></div></aside>
      ${button('close',t('닫기','Close'))}
    </div></dialog>`;
   const shell=q('.collection'),drawer=q('.drawer'),stage=q('.stage'),lightbox=q('dialog'),experiment=q('.lesson'),test=q('.try');
   const display=this.work=viewer(stage,t,q('dialog .angle'));
   q('dialog .angle').onclick=()=>display.observe();
   const reduce=matchMedia('(prefers-reduced-motion: reduce)');
   const reveal=(el,block='nearest')=>el.scrollIntoView({block,behavior:reduce.matches?'instant':'smooth'});
   const title=q('h2'),line=q('.line'),enter=q('.enter'),details=q('.detail'),focus=q('.thought a');
   const put=(a,txt,href,action)=>{
     a.textContent=txt;a.insertAdjacentHTML('beforeend',ico('arrow'));a.href=href;a.onclick=action?e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();action()}:null;
   };
   let selected=-1,studyFor=-1,part;
   const lesson=(open,scroll=true)=>{
     test.setAttribute('aria-expanded',String(open));experiment.hidden=!open;
     if(!open){
       if(scroll){test.focus({preventScroll:true});reveal(this)}
       return
     }
     if(studyFor!==selected){
       studyFor=selected;study(selected,q('.experiment'),t);
       q('.thought span').textContent=t('원리 실험','Experiment')+'   /   '+t(part.object,part.enObject);
       q('.thought h3').textContent=t(part.title,part.enTitle);
       q('.thought p').textContent=t(part.note,part.enNote)
     }
     if(scroll){q('.experiment input').focus({preventScroll:true});reveal(experiment,'center')}
   };
   test.onclick=()=>lesson(experiment.hidden);
   q('.lesson .close').onclick=()=>lesson(false);
   q('.expand').onclick=()=>{
      if(lightbox.open)return;
      lightbox.showModal();q('.frame .big').append(stage);
      q('.expand').hidden=true;display.resize();q('dialog .close').focus({preventScroll:true})
   };
   let openLesson=false;
   q('dialog .close').onclick=()=>lightbox.close();
   q('dialog .launch').onclick=()=>{openLesson=true;lightbox.close()};
   lightbox.onclose=()=>{
      q('.space').append(stage);q('.expand').hidden=false;display.resize();
      if(openLesson){openLesson=false;lesson(true)}else q('.expand').focus({preventScroll:true})
   };
   lightbox.onkeydown=e=>e.stopPropagation();
   root.onkeydown=e=>{if(e.key==='Escape'&&!experiment.hidden&&!lightbox.open){e.stopPropagation();lesson(false)}};
   if(hub)pieces.forEach((p,i)=>{
     const b=document.createElement('button'),thumb=document.createElement('img'),label=document.createElement('span');
     b.type='button';label.textContent=t(p.hall,p.enHall);thumb.alt='';thumb.src=asset('art/'+p.slug+'.webp');thumb.loading='lazy';
     b.append(thumb,label);b.style.setProperty('--thumb',p.tint);b.onclick=()=>choose(i);
     b.onkeydown=e=>{const j={ArrowRight:(i+1)%8,ArrowLeft:(i+7)%8,Home:0,End:7}[e.key];if(j!==undefined){e.preventDefault();drawer.children[j].focus({preventScroll:true});choose(j)}};
     drawer.append(b)
   });
   const choose=i=>{
     if(atlas&&this.turn){this.turn(i);return}
     this.select(i);
     if(hub){
       if(mode==='lobby')try{const url=new URL(location.href);url.searchParams.set('hall',pieces[i].slug);history.replaceState(history.state,'',url)}catch{}
       if(this.getBoundingClientRect().top<0)reveal(this,'start')
     }
   };
   q('.left').onclick=()=>choose((selected+7)%8);q('.right').onclick=()=>choose((selected+1)%8);
   this.select=i=>{
     if(i===selected||!pieces[i])return;
     selected=i;part=pieces[i];
     const p=part,theme=this.style,roomData=room?p.spot[room-1]:null;
     const hall=t(p.hall,p.enHall),obj=t(p.object,p.enObject),stop=t(p.stop,p.enStop);
     const wing=link('halls/'+p.slug+'/index.html'),target=link('halls/'+p.slug+'/room-'+p.room+'/index.html?focus=ex-'+p.ex+'#ex-'+p.ex);
     this.dataset.piece=p.slug;
     for(const key of ['ink','accent','tint','size','foot'])theme.setProperty('--'+key,p[key]);
     theme.setProperty('--picture','url('+asset('../img/w'+(18+i)+'.webp')+')');
     q('.engrave').innerHTML=engraving(i);
     q('.material').textContent=obj+'   /   '+t('창작 모형','Interpretation');
     q('.origin').textContent=hall+'    /    MESHY 3D';
     q('dialog h3').textContent=obj;q('dialog p').textContent=t(p.note,p.enNote);
     q('.prevnext span').textContent=pin(i)+' / 08';
     q('.folio').textContent=room?t('제'+room+'실','ROOM '+room):pin(i);
     q('.zone').textContent=room?hall+'    /    '+this.era:mode==='hall'?t('세계 수학관','World galleries')+'   /   '+t(p.enHall.toUpperCase(),p.hall):t('세계 수학관','World galleries')+'   /   '+hall;
     title.textContent=room?this.roomTitle:mode==='hall'?hall:t(p.title,p.enTitle);
     line.textContent=room?t(roomData[1],this.introduction||p.enIntro):t(p.intro,p.enIntro);
     if(room){
       put(enter,t('추천 전시물 보기','Featured exhibit'),location.pathname+'?focus=ex-'+roomData[0]+'#ex-'+roomData[0],()=>this.focusWork(roomData[0],enter));
       if(this.preview&&this.workTitle){
         const label=document.createElement('span'),title=document.createElement('b'),action=document.createElement('small');
         title.textContent=this.workTitle;
         action.textContent=t('전시물 '+roomData[0]+'   /   크게 감상하기','Exhibit '+roomData[0]+'   /   View in detail');
         label.append(action,title);enter.className='enter focus-card';
         enter.replaceChildren(this.preview,label,enter.querySelector('svg'));enter.setAttribute('aria-haspopup','dialog')
       }
       details.hidden=true
     }else if(atlas){
       put(enter,t('전시실 둘러보기','Explore rooms'),wing,()=>this.explore());
       put(details,stop+'   /   '+t('작품 해설','Exhibit notes'),target,()=>this.readWork(p))
     }else if(mode==='hall'){
       put(enter,t('첫 전시실 입장','First room'),link('halls/'+p.slug+'/room-1/index.html'));
       put(details,stop+'   /   '+t('작품 해설','Exhibit notes'),target)
     }else{
       put(enter,hall+t(' 입장',' gallery'),wing);
       put(details,t('제'+p.room+'실   ','Room '+p.room+'   ')+stop,target)
     }
     put(focus,t('전시 해설 읽기','Read the exhibit notes'),target,atlas?()=>this.readWork(p):null);
     [...drawer.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
     if(hub&&drawer.scrollWidth>drawer.clientWidth){
       const b=drawer.children[i];
       drawer.scrollTo({left:b.offsetLeft-drawer.offsetLeft-(drawer.clientWidth-b.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'})
     }
     if(!reduce.matches&&shell.animate){
       q('.landscape').animate([{opacity:.35},{opacity:1}],{duration:470});
       q('.engrave').animate([{transform:'scale(.93)',opacity:0},{transform:'scale(1)'}],{duration:600})
     }
     lesson(false,false);display.show(p)
   };
   this.select(Math.max(0,pieces.findIndex(p=>p.slug===this.getAttribute('piece'))));
 }
 disconnectedCallback(){this.work?.dispose();this.work=null}
}
customElements.define('mathesis-cabinet',Cabinet);
