import '../../exhibit/cabinets/cabinet.js';
import {pieces} from '../../exhibit/cabinets/data.js';

const params=new URL(location.href).searchParams;
const initial=pieces.find(p=>p.slug===params.get('hall'))||pieces[0];
const stage=document.createElement('mathesis-cabinet');
stage.setAttribute('mode','lobby');
stage.setAttribute('piece',initial.slug);
const rooms=document.querySelector('#rooms');
let en=false;
try{en=localStorage.getItem('mathesis-lang')==='en'}catch{}
if(en){
 document.documentElement.lang='en';
 document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
 document.querySelector('nav').setAttribute('aria-label','Museum');
}
function sync(){
 const work=pieces.find(p=>p.slug===stage.dataset.piece)||initial;
 const section=en?work.enHall:work.hall;
 document.title=section+' / '+(en?work.enObject:work.object)+' | MATHESIS 3D';
 rooms.href='../../rotunda/index.html?hall='+work.slug+'&room='+work.room;
 rooms.textContent=en?'Explore '+section+' →':section+' 전시실 보기 →';
}
new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-piece']});
document.querySelector('#exhibit').replaceChildren(stage);
sync();
