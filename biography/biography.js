/* MATHESIS independent 361-entry dictionary. Requires the original catalogue, profile data and dictionary-supplement.js. */
(() => {
  'use strict';
  const supplement=window.MATHESIS_DICTIONARY_SUPPLEMENT||{profiles:{},catalog:{}};
  const profiles={...window.MATHESIS_PROFILES};
  for(const [id,patch]of Object.entries(supplement.profiles||{}))profiles[id]={...profiles[id],...patch};
  const catalog={...window.MATHESIS_BIOGRAPHY_CATALOG,...supplement.catalog};
  const $=s=>document.querySelector(s);
  const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clean=x=>String(x??'').replace(/\{[^|}]+\|([^}]+)\}/g,'$1');
  const paragraphs=x=>clean(x).split(/\n\s*\n/).filter(Boolean).map(p=>'<p>'+escape(p).replace(/\n/g,'<br>')+'</p>').join('');
  const external=(url,label)=>/^https?:\/\//i.test(String(url||''))?'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+' <span aria-hidden="true">↗</span><span class="sr"> (새 창)</span></a>':escape(label);
  const link=id=>'<a href="#'+encodeURIComponent(id)+'" data-person-link="'+escape(id)+'">'+escape(profiles[id]?.name_ko||id)+'</a>';
  const sourceLinks=sources=>sources?.length?'<p class="bio-section-sources">근거 자료 · '+sources.map(s=>external(s.url,s.label)).join(' · ')+'</p>':'';
  const labels={doctoral:'박사논문 지도교수',doctoral_student:'박사과정 제자',teaching_or_mentorship:'수업·지도',mentorship:'지도·조언',collaboration:'공동 연구',colleague:'동료',collection:'자료 수집',correspondence:'서신 교류',court_scholar:'궁정의 학술 활동',critical_reception:'비판적 수용',exchange:'학술 교류',family:'가족',friendship:'친교',historical_comparison:'역사적 비교',independent:'독립적 연구',instrument:'기구·계산 도구',intellectual:'사상·연구의 영향',membership:'학회·공동체',mission:'임무 수행',precedent:'선행 연구',professional:'직업적 협력',proof:'증명',publication:'발표·출판',related_research:'관련 연구',study:'수학·배움',textual_tradition:'문헌의 전승',translation:'번역'};
  const rows=Object.values(profiles).filter(p=>catalog[p.id]).sort((a,b)=>(a.ordinary_number??10000)-(b.ordinary_number??10000)||a.name_ko.localeCompare(b.name_ko,'ko'));
  const byId=Object.fromEntries(rows.map(p=>[p.id,p]));
  const ordinary=rows.filter(p=>Number.isInteger(p.ordinary_number)).length;
  const number=p=>Number.isInteger(p.ordinary_number)?String(p.ordinary_number).padStart(3,'0'):[...new Set((p.awards||[]).map(a=>a.label_ko||(a.award==='FIELDS_MEDAL'?'필즈상':'아벨상')))].join('·')||'수상자';
  const normalize=x=>clean(x).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
  // Keep the era codes of the main atlas. Date bands describe periods of activity.
  const periods=[
    ['e1','고대 그리스','기원전 7~4세기','58'],
    ['e2','헬레니즘과 로마','기원전 3세기~5세기','50'],
    ['e3','중세의 세계 수학','6~14세기','w20'],
    ['e4','르네상스','15~16세기','55'],
    ['e5','과학혁명','17세기','01'],
    ['e6','계몽의 세기','18세기','08'],
    ['e7','엄밀화의 세기','19세기 전반','14'],
    ['e8','구조와 기초','19세기 후반~20세기 초','12'],
    ['e9','현대수학의 전성기','20세기 중반','03'],
    ['e10','동시대','1970년대 이후','11']
  ];
  const subjects=[
    ['geo','기하학','도형과 공간','12'],['nt','정수론','소수와 정수','00'],
    ['alg','대수학','식과 구조','04'],['ana','해석학','함수와 변화','13'],
    ['prob','확률과 통계','불확실성과 자료','47','확률·통계'],['top','위상수학','공간의 연결','33'],
    ['logic','논리와 기초론','공리와 추론','15','논리·기초론'],['comb','조합론과 이산수학','배열과 그래프','03','조합론·이산수학'],
    ['cs','계산과 컴퓨터과학','기계와 알고리즘','46','계산·컴퓨터과학'],['app','응용수학과 수리물리','자연과 수학 모형','21','응용수학·수리물리'],
    ['edu','수학교육','배움과 가르침','17'],['history','수학사와 전파','기록과 번역','30']
  ];
  const ideas=[
    ['pyth','피타고라스 정리','직각삼각형','12',/피타고라스/],['pi','원주율','원의 둘레','08',/원주율/],
    ['calculus','미적분','변화율과 넓이','21',/미적분|미분법|적분법/],['equation','방정식','미지수와 해','14',/방정식/],
    ['complex','복소수','실수에서 복소수로','15',/복소수|복소평면/],['infinity','무한','끝없이 이어지는 수학','13',/무한/],
    ['limit','극한','가까워지는 값','10',/극한/],['symmetry','대칭','변환과 불변량','11',/대칭/],
    ['curve','곡선','휘어진 선의 성질','27',/곡선/],['fractal','프랙털','반복과 자기 유사성','33',/프랙[털탈]/],
    ['algorithm','알고리즘','문제 풀이 절차','46',/알고리즘/],['chance','확률','사건의 가능성','47',/확률/]
  ];
  // Supplemental tags only fill untagged records. Their evidence is the entry's concept and research text.
  const inferred={
    valleepoussin:'nt ana',appel:'comb cs',haken:'top comb',wilson:'nt',roch:'geo ana',lindemann:'nt geo',
    moser:'ana app',levin:'cs',adiprasito:'comb geo',ekatz:'geo comb',zahl:'geo ana',bishop:'logic ana',
    martinlof:'logic cs',ulughbeg:'app geo',crelle:'history',chengdawei:'cs history',oughtred:'cs app',
    schickard:'cs',hohenwarter:'edu geo cs',ricci:'geo history',xuguangqi:'geo history',perry:'edu app',
    jeonginji:'app history',kimsijin:'alg history',heguozhu:'alg history',nambyeonggil:'alg geo',yisanghyeok:'alg',
    desmith:'edu history',kjohnson:'app cs',singer:'geo top ana',lax:'ana app',carleson:'ana',varadhan:'prob',
    tits:'alg geo',gromov:'geo',tate:'nt alg',sinai:'prob app',nirenberg:'ana',meyer:'ana app',
    furstenberg:'prob nt comb',lovasz:'comb cs',wigderson:'cs',sullivan:'top',caffarelli:'ana app',
    talagrand:'prob',kashiwara:'alg ana'
  };
  const named=new Map(subjects.map(([k,name,,,orig])=>[k,orig||name]));
  const fieldIds=new Map([...named].map(([k,name])=>[name,k]));
  const categoryById=new Map([...periods,...subjects,...ideas].map(item=>[item[0],item]));
  const tagsById=new Map();
  for(const p of rows){
    const m=catalog[p.id];
    if(!m.fields?.length&&inferred[p.id])catalog[p.id]={...m,fields:inferred[p.id].split(' ').map(k=>named.get(k))};
    const facts=[p.concept,...(p.contributions||[]),...(p.linked_theorems||[]).map(t=>t.title)].map(clean).join(' ');
    const tags=(catalog[p.id].fields||[]).map(f=>fieldIds.get(f));
    for(const [k,,,,matcher] of ideas)if(matcher.test(facts))tags.push(k);
    tagsById.set(p.id,new Set(tags));
  }

  const searchText=new Map(rows.map(p=>[p.id,normalize([p.id,number(p),p.name_ko,p.name_en,p.life,p.concept,p.context,p.lesson,...(p.contributions||[]),...(p.works||[]).flatMap(w=>[w.title,w.title_ko,w.description,w.reading?.content]),...(catalog[p.id].fields||[]),...(p.linked_theorems||[]).flatMap(t=>[t.title,t.statement]),p.research_detail?.title,...(p.research_detail?.contributions||[]),p.reading_guide?.title,p.reading_guide?.text,p.reading_guide?.question,...(p.awards||[]).flatMap(a=>[a.label_ko,a.year])].join(' '))]));
  let currentId='';
  function workDate(w){
    if(w.date_note)return w.date_note;
    if(w.year==null||w.year==='')return '';
    if(typeof w.year!=='number')return String(w.year);
    return(w.year<0?'기원전 '+(-w.year):String(w.year))+'년'+(w.approximate?'경':'');
  }
  function dates(p,meta){
    return p.subjects?.length?p.subjects.map(s=>escape(s.name_ko+' · '+s.birth+'–'+s.death)).join('<br>'):escape(String(meta.life||'').replace(' – 사망 연도 미기재',' 출생'));
  }
  function section(p,key,title,html,cls=''){
    return '<section class="bio-section '+cls+'" id="bio-'+escape(p.id)+'-'+key+'" data-section="'+key+'" aria-labelledby="bio-'+escape(p.id)+'-'+key+'-title"><h3 id="bio-'+escape(p.id)+'-'+key+'-title">'+title+'</h3>'+html+'</section>';
  }
  function worksHTML(works){
    return '<ol class="bio-works">'+works.map(w=>{
      const r=w.reading;
      return '<li><strong class="bio-work-title">'+external(w.url,w.title_ko||w.title)+'</strong>'+(w.title_ko&&w.title!==w.title_ko?'<span class="bio-work-original">'+escape(w.title)+'</span>':'')+'<div class="bio-work-meta">'+(workDate(w)?'<span class="bio-work-date">'+escape(workDate(w))+'</span>':'')+(w.role?'<span class="bio-work-role">'+escape(w.role)+'</span>':'')+'</div>'+paragraphs(w.description)+(r?'<div class="bio-work-reading">'+paragraphs(r.overview)+paragraphs(r.content)+(r.significance?'<h5>왜 읽는가</h5>'+paragraphs(r.significance):'')+(r.transmission?'<details><summary>전승과 영향</summary>'+paragraphs(r.transmission)+'</details>':'')+'</div>':'')+'</li>';
    }).join('')+'</ol>';
  }
  function relationsHTML(relations){
    return '<ul class="bio-relations">'+relations.map(r=>'<li data-relation-kind="'+escape(r.kind)+'"><div class="bio-relations-header">'+(r.id&&byId[r.id]?'<a href="#'+encodeURIComponent(r.id)+'" data-person-link="'+escape(r.id)+'">'+escape(r.name||byId[r.id].name_ko)+'</a>':'<strong>'+escape(r.name)+'</strong>')+'<span class="bio-kind">'+escape(labels[r.kind]||'관련 기록')+'</span></div>'+paragraphs(r.detail)+'</li>').join('')+'</ul>';
  }
  const leafNames={
    life:['생애와 연구','08'],concept:['핵심 개념','11'],research:['연구와 수상','54'],
    context:['역사적 배경','01'],theorems:['연결된 정리','12'],education:['수학교육','17'],
    works:['저작 읽기','14'],relationships:['교류와 영향','03'],mentions:['다른 기록','04'],
    reading:['읽기 안내','10'],lesson:['직접 탐구','26'],sources:['출처와 자료','55']
  };
  const ns='http://www.w3.org/2000/svg';
  const thumb=(id,cls='')=>byId[id]?`<img class="folio-thumb ${cls}" src="/assets/portraits/2026-10/${encodeURIComponent(id)}-120.webp" width="46" height="56" alt="" loading="lazy" decoding="async">`:'';
  const two=i=>String(i+1).padStart(2,'0');
  function motif(p,m){
    const region=m.nationality?.display_ko||m.place||'',era=Number(m.era?.slice(1)),fields=m.fields||[];
    const series=[...p.id].reduce((a,s)=>(a*31+s.charCodeAt(0))%65521,0);
    let scene;
    if(era<5&&/중국|일본|동아시아/.test(region))scene='east-asia';
    else if(era<7&&/조선|한국/.test(region))scene='korea';
    else if(era<6&&/인도|케랄라/.test(region))scene='india';
    else if(era<6&&/페르시아|아바스|이슬람|바그다드/.test(region))scene='islam';
    else if(era<=2)scene='samos';
    else if(fields.includes('수학교육'))scene='study';
    else if(era<=6)scene=['scholars','clock','study'][series%3];
    else scene=['sphere','crystal','study','blueprint','clock'][series%5];
    const kind=p.id==='pythagoras'?'squares':fields.includes('기하학')?'circles':fields.includes('확률·통계')?'bell':fields.includes('정수론')?'points':fields.includes('위상수학')?'wave':fields.includes('해석학')?'curve':['graph','points','wave','circles'][series%4];
    return [scene,kind,series];
  }
  function engraving(kind,seed){
    const n=seed%5+5, turn=Math.PI*2, pt=(x,y)=>x.toFixed(2)+' '+y.toFixed(2);
    const curve=(f,steps=128)=>`<path d="M${Array.from({length:steps+1},(_,i)=>pt(...f(i/steps))).join(' L')}"/>`;
    const point=(i,N=n,r=68)=>[90+r*Math.sin(i/N*turn),90-r*Math.cos(i/N*turn)];
    const repeat=(num,f)=>Array.from({length:num},(_,i)=>f(i)).join('');
    const line=(a,b)=>`<path d="M${pt(...a)} L${pt(...b)}"/>`;
    const dot=(a,r)=>`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" fill="currentColor" stroke="none"/>`;
    let s='';
    if(kind==='squares')s='<path d="M70 103h44L70 70z" fill="#f7cf664a"/><path d="M70 103v44h44v-44zM70 70H37v33h33zM70 70l33-44 44 33-33 44zM70 95h8v8"/><path stroke-dasharray="3 4" d="M37 70l33 33 44 44M70 70l77-11M103 26l11 77"/>'+[[70,70],[70,103],[114,103]].map(a=>dot(a,2.7)).join('');
    else if(kind==='circles')s=repeat(n,i=>`<circle cx="${point(i,n,33)[0]}" cy="${point(i,n,33)[1]}" r="34"/>`)+repeat(n,i=>line(point(i),point(i+1)));
    else if(kind==='curve'||kind==='wave')s=repeat(3,i=>curve(t=>[90+(67-i*7)*Math.sin(turn*t*(2+seed%3)),90+(61-i*6)*Math.sin(turn*t*3+i*.13+.65)]));
    else if(kind==='bell')s='<path d="M19 124h142M90 27v111" stroke-dasharray="3 4"/>'+repeat(3,i=>curve(t=>[23+134*t,124-(84-16*i)*Math.exp(-((t-.5)**2)*(33-i*9))]));
    else if(kind==='points')s=repeat(127,i=>dot(point(i*.61803399,1,Math.sqrt(i)*6),1.2+i%4*.28));
    else s=repeat(n,i=>dot(point(i),3)+line(point(i),point(i+1))+line(point(i),point(i+2))+line(point(i),point(i+3)));
    return `<svg class="folio-insignia" viewBox="0 0 180 180" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><g stroke-width=".65" opacity=".8"><circle cx="90" cy="90" r="83"/><circle cx="90" cy="90" r="77" stroke-width="4.2" stroke-dasharray=".9 4.14"/><path d="M90 1v178M1 90h178" stroke-dasharray="2 5"/></g>${s}</svg>`;
  }
  function squareModel(a,b){
    const c2=a*a+b*b,s=Math.max(a,b)/9;
    // Vertices are (0,0) (a,0) (0,-b). The hypotenuse square extends along the vector (b,-a).
    function area(x,y,u,v,j,k,color,value){
      const steps=Math.sqrt(value), t=Math.min(steps*.43,.95*s*2);
      const lines=Number.isInteger(steps)?Array.from({length:steps-1},(_,i)=>{
        const m=(i+1)/steps;
        return `M${x+m*u} ${y+m*v}l${j} ${k}M${x+m*j} ${y+m*k}l${u} ${v}`;
      }).join(''):'';
      return `<path d="M${x} ${y}l${u} ${v} ${j} ${k} ${-u} ${-v}z" fill="${color}" fill-opacity=".24" stroke="${color}" stroke-width="${.095*s}"/><path d="${lines}" stroke="${color}" stroke-opacity=".55" stroke-width="${.035*s}"/><text x="${x+(u+j)/2}" y="${y+(v+k)/2}" dy=".34em" text-anchor="middle" fill="white" font-family="Georgia,serif" font-size="${t}" paint-order="stroke" stroke="#081a30" stroke-width="${t*.135}">${value}</text>`;
    }
    const m=.9*s;
    return `<svg viewBox="${-b-m} ${-a-b-m} ${a+2*b+2*m} ${2*a+b+2*m}" role="img" aria-label="가로 정사각형 넓이 ${a*a} / 세로 정사각형 넓이 ${b*b} / 빗변 정사각형 넓이 ${c2}"><path d="M0 0h${a}L0 ${-b}z" fill="#f6eed0" stroke="#fff3cd" stroke-width="${.12*s}"/>${area(0,0,a,0,0,a,'#ffce75',a*a)}${area(0,0,0,-b,-b,0,'#54ddd1',b*b)}${area(0,-b,a,b,b,-a,'#adadff',c2)}<path d="M${m*.58} 0v${-m*.58}H0" fill="none" stroke="#11233b" stroke-width="${s*.1}"/></svg>`;
  }
  function geometryLab(){
    const lab=document.createElement('section');
    lab.className='folio-lab';lab.setAttribute('aria-labelledby','folio-lab-title');
    lab.innerHTML=`<div class="folio-model"></div><div class="folio-lab-copy"><span>피타고라스 정리</span><h4 id="folio-lab-title">두 넓이를 더하면?</h4><p>직각을 이루는 두 변의 길이를 바꿔 보세요. 각 정사각형 안의 수는 넓이입니다.</p><div class="folio-slides"><label>가로 <output for="leg-a">3</output><input id="leg-a" aria-label="가로 길이" type="range" min="1" max="12" step="1" value="3"></label><label>세로 <output for="leg-b">4</output><input id="leg-b" aria-label="세로 길이" type="range" min="1" max="12" step="1" value="4"></label></div><div class="folio-equation" role="status" aria-live="polite"></div><button type="button">처음으로</button></div>`;
    const inputs=lab.querySelectorAll('input'), labels=lab.querySelectorAll('output');
    function paint(){
      const [a,b]=Array.from(inputs,t=>+t.value);
      labels[0].value=a;labels[1].value=b;
      lab.querySelector('.folio-model').innerHTML=squareModel(a,b);
      lab.querySelector('.folio-equation').innerHTML=`<b>${a}²</b> + <b>${b}²</b> = <b>${a*a+b*b}</b>`;
    }
    lab.addEventListener('input',paint);
    lab.querySelector('button').onclick=()=>{inputs[0].value=3;inputs[1].value=4;paint()};
    paint();return lab;
  }

  function dress(p,meta,sections){
    const article=$('#bio-article'),hero=$('.bio-profile-heading'),portrait=$('.bio-portrait');
    const [scene,kind,seed]=motif(p,meta);hero.dataset.scene=scene;
    const path='#'+encodeURIComponent(p.id),info=hero.firstElementChild;
    info.classList.add('folio-heading');
    hero.classList.toggle('folio-long',p.name_ko.length>9);
    hero.insertAdjacentHTML('afterbegin',engraving(kind,seed));
    const place=info.querySelector('.bio-place');
    place.textContent=place.textContent.replaceAll('·',' ').replaceAll('/',' / ');
    info.querySelector('.bio-tags').before(place);
    for(const el of info.querySelectorAll('.bio-tags span'))el.textContent=el.textContent.replaceAll('·',' ');
    const num=info.querySelector('.bio-number');num.textContent=Number.isInteger(p.ordinary_number)?'N° '+number(p):number(p).replaceAll('·',' / ');
    if(p.id==='pythagoras'){
      const lesson=article.querySelector('[data-section=lesson]');
      if(lesson){
        lesson.querySelector('h3').after(geometryLab());
        info.insertAdjacentHTML('beforeend',`<a class="folio-try" href="${path}/lesson"><span aria-hidden="true">△</span> 넓이로 보는 피타고라스 정리</a>`);
      }
    }
    const caption=portrait.querySelector('figcaption'),details=caption.querySelector('details');
    caption.firstChild.textContent='AI 회화  /  '+(meta.label||'창작 초상').replaceAll('·',' ');
    details.querySelector('summary').textContent='초상 자료';
    const rest=document.createElement('div');rest.className='folio-about';
    rest.append(details);hero.after(rest);
    const toc=article.querySelector('.bio-contents');
    toc.querySelectorAll('a').forEach((a,i)=>{
      const [key,title]=sections[i], [short,pic]=leafNames[key]||[title,'02'];
      a.dataset.key=key;a.dataset.pic=pic;a.title=title;
      a.setAttribute('aria-label',title);
      a.innerHTML=`<img loading="lazy" alt="" src="/exhibit/thumb/${pic}.webp"><small aria-hidden="true">${two(i)}</small><span>${short}</span>`;
      const head=article.querySelector('[data-section="'+key+'"] h3');
      head.insertAdjacentHTML('afterbegin',`<span class="folio-chapter" aria-hidden="true">${two(i)}</span>`);
    });
    const links=article.querySelectorAll('.bio-relations-header a[data-person-link]');
    links.forEach(a=>a.insertAdjacentHTML('afterbegin',thumb(a.dataset.personLink,'folio-connection')));
    const time=article.querySelector('.bio-timeline');if(time)time.open=true;
    followSections();
  }
  let sectionObserver;
  function followSections(){
    sectionObserver?.disconnect();
    const links=[...document.querySelectorAll('.bio-contents a')];
    const show=key=>links.forEach(a=>a.dataset.key===key?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    show(location.hash.split('/')[1]||'life');
    if(!window.IntersectionObserver)return;
    sectionObserver=new IntersectionObserver(entries=>{
      const next=entries.find(e=>e.isIntersecting);if(next)show(next.target.dataset.section);
    },{rootMargin:'0px 0px -58% 0px',threshold:0});
    document.querySelectorAll('#bio-article .bio-section').forEach(section=>sectionObserver.observe(section));
  }
  function alignList(){
    const current=$('#bio-list [aria-current=page]'),box=$('.bio-index');
    if(!current||!box.clientHeight)return;
    const item=current.getBoundingClientRect(),rect=box.getBoundingClientRect();
    if(item.top<rect.top||item.bottom>rect.bottom)box.scrollTop+=item.top-rect.top-(rect.height-item.height)/2;
  }
  const drawer=$('.bio-directory'),fold=$('#folio-search-toggle');
  function toggleList(open){
    drawer.classList.toggle('folio-expanded',open);fold.setAttribute('aria-expanded',String(open));
    if(open){$('#bio-search').focus({preventScroll:true});alignList()}
  }
  fold.addEventListener('click',()=>toggleList(!drawer.classList.contains('folio-expanded')));
  drawer.addEventListener('click',e=>{if(e.target.closest('[data-person-link]'))toggleList(false)});
  drawer.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('folio-expanded')){toggleList(false);fold.focus()}});
  let previousKey='';
  function refreshCurrent(){
    const list=$('#bio-list');list.querySelector('[aria-current=page]')?.removeAttribute('aria-current');
    const selected=[...list.querySelectorAll('[data-person-link]')].find(a=>a.dataset.personLink===currentId);
    selected?.setAttribute('aria-current','page');requestAnimationFrame(alignList);
  }



  const lens=$('#lens'),pick=$('#bio-jump'),input=$('#bio-search'),upper=$('#lens-search');
  const filters={era:'',topic:''},pageSize=10;
  let panel='',kind='fields',page=0,visibleRows=[],hits=[];
  const contains=(p,group,id)=>group==='era'?catalog[p.id].era===id:tagsById.get(p.id).has(id);
  const accepts=(p,skip)=>Object.keys(filters).every(group=>group===skip||!filters[group]||contains(p,group,filters[group]));
  const subset=()=>hits.filter(p=>accepts(p));
  const labelFor=id=>categoryById.get(id)?.[1]||'';
  const facets={era:periods,topic:[...subjects,...ideas]};
  function readFilters(){
    const params=new URLSearchParams(location.search);
    for(const group of Object.keys(filters))filters[group]=facets[group].find(item=>item[0]===params.get(group))?.[0]||'';
    kind=ideas.some(item=>item[0]===filters.topic)?'ideas':'fields';
  }
  function syncURL(id,replace=false){
    const url=new URL(location.href);
    for(const [key,value] of Object.entries(filters))value?url.searchParams.set(key,value):url.searchParams.delete(key);
    if(id)url.hash=encodeURIComponent(id);
    if(url.href!==location.href)history[replace?'replaceState':'pushState'](null,'',url);
  }
  function refreshSequence(){
    const i=visibleRows.findIndex(p=>p.id===currentId);
    if(i===-1&&!pick.querySelector('option[value=""]'))pick.prepend(new Option(visibleRows.length?'검색 결과에서 인물 선택':'검색 결과 없음',''));
    if(i!==-1)pick.querySelector('option[value=""]')?.remove();
    pick.value=i===-1?'':currentId;
    pick.disabled=!visibleRows.length;
    const sequence=$('#bio-sequence');
    const neighbor=(other,prev)=>other?`<a href="#${encodeURIComponent(other.id)}" data-person-link="${escape(other.id)}">${thumb(other.id)}<small>${prev?'← 이전 인물':'다음 인물 →'} / ${escape(number(other))}</small>${escape(other.name_ko)}</a>`:'<span></span>';
    sequence.hidden=i===-1||visibleRows.length<2;
    sequence.innerHTML=sequence.hidden?'':neighbor(visibleRows[i-1],true)+neighbor(visibleRows[i+1],false);
  }
  function renderIndex(){
    const query=normalize(input.value),numeric=/^\d{1,3}$/.test(query)?Number(query):null,order=$('#bio-order').value;
    const listKey=JSON.stringify([query,order,filters.era,filters.topic]);
    $('#bio-clear').hidden=!input.value;
    if(upper.value!==input.value)upper.value=input.value;
    if(listKey!==previousKey){
      previousKey=listKey;page=0;
      hits=rows.filter(p=>!query||(numeric!==null?p.ordinary_number===numeric:searchText.get(p.id).includes(query)));
      if(order==='ko')hits.sort((a,b)=>a.name_ko.localeCompare(b.name_ko,'ko'));
      if(order==='en')hits.sort((a,b)=>a.name_en.localeCompare(b.name_en,'en'));
      const found=visibleRows=subset();
      $('#bio-list').innerHTML=found.map(p=>'<li><a href="#'+encodeURIComponent(p.id)+'" data-person-link="'+escape(p.id)+'"'+(p.id===currentId?' aria-current="page"':'')+'>'+thumb(p.id)+'<span class="bio-list-number'+(Number.isInteger(p.ordinary_number)?'':' bio-prize-number')+'">'+escape(number(p))+'</span><strong>'+escape(p.name_ko)+'</strong><small lang="en">'+escape(p.name_en)+'</small></a></li>').join('');
      pick.innerHTML=found.map(p=>'<option value="'+escape(p.id)+'">'+escape(number(p))+'   '+escape(p.name_ko)+'</option>').join('');
      $('#bio-count').textContent=query||filters.era||filters.topic?found.length+'개 검색됨 / 전체 '+rows.length+'개':'일반 '+ordinary+'   /   추가 수상자 '+(rows.length-ordinary);
      $('#bio-directory-heading span').textContent=found.length;
      $('#folio-search-toggle span').textContent=found.length+'개 항목';
      $('.bio-index').setAttribute('aria-label','인물 목록 '+found.length+'개 항목');
      $('.bio-index').scrollTop=0;
      requestAnimationFrame(alignList);
      $('#bio-empty').hidden=found.length!==0;
    }else refreshCurrent();
    refreshSequence();paintLens();
  }
  function paintLens(){
    const count=visibleRows.length;
    for(const btn of lens.querySelectorAll('[data-lens]')){
      const group=btn.dataset.lens;
      const text=group==='people'?count+'개 항목':labelFor(filters[group])||(group==='era'?periods.length+'개 시대':'분야와 세부 주제');
      btn.querySelector('small').textContent=text;
      btn.setAttribute('aria-expanded',String(group===panel));
      btn.classList.toggle('filtered',!!filters[group]);
    }
    const chips=[['era',labelFor(filters.era)],['topic',labelFor(filters.topic)],['query',input.value]].filter(([,text])=>text);
    $('#lens-applied').hidden=chips.length===0;
    $('#lens-filters').innerHTML=chips.map(([key,text])=>`<button type="button" data-clear="${key}" aria-label="${escape(text)} 해제"><span>${escape(text)}</span> <b aria-hidden="true">×</b></button>`).join('')+(chips.length?`<span>${count}개 항목</span>`:'');
    $('#lens-panel').hidden=!panel;
    if(!panel)return;
    const tiles=$('#lens-tiles'),pages=$('#lens-pages');
    tiles.dataset.mode=panel;
    $('#lens-kind').hidden=panel!=='topic';$('.lens-search').hidden=panel!=='people';
    for(const button of lens.querySelectorAll('[data-kind]'))button.setAttribute('aria-pressed',String(kind===button.dataset.kind));
    pages.hidden=panel!=='people'||count<=pageSize;
    if(panel==='people'){
      page=Math.min(page,Math.max(0,Math.ceil(count/pageSize)-1));
      const start=page*pageSize,end=Math.min(start+pageSize,count);
      $('#lens-title').textContent='인물 고르기';
      $('#lens-explain').textContent=count?`${count}개 항목 중 ${start+1}~${end}번째`:'조건에 맞는 인물이 없습니다. 위에서 조건을 해제해 보세요.';
      tiles.innerHTML=visibleRows.slice(start,end).map(p=>`<a class="lens-person" href="#${encodeURIComponent(p.id)}" data-pick="${escape(p.id)}" ${p.id===currentId?'aria-current="page"':''}>${thumb(p.id)}<span><small>${escape(number(p))}</small><b>${escape(p.name_ko)}</b></span></a>`).join('');
      $('#lens-pages span').textContent=`${page+1} / ${Math.ceil(count/pageSize)}`;
      pages.querySelector('[data-page-step="-1"]').disabled=page===0;
      pages.querySelector('[data-page-step="1"]').disabled=end===count;
      return;
    }
    const era=panel==='era',pool=hits.filter(p=>accepts(p,panel)),options=era?periods:kind==='fields'?subjects:ideas;
    $('#lens-title').textContent=era?'시대별로 찾기':'토픽별로 찾기';
    $('#lens-explain').textContent=era?'시대를 고르면 그 시대의 인물이 나타납니다.':kind==='fields'?'한 인물이 여러 분야에 포함될 수 있습니다.':'핵심 개념과 기여 및 연결된 정리에서 주제어를 찾습니다.';
    tiles.innerHTML=options.map(([id,title,note,art])=>{
      const amount=pool.filter(p=>contains(p,panel,id)).length,active=id===filters[panel];
      return `<button class="lens-choice" type="button" data-facet="${id}" aria-pressed="${active}" ${!amount&&!active?'disabled':''}><img class="lens-art" src="/exhibit/thumb/${art}.webp" alt="" decoding="async"><span>${amount}개</span><b>${title}</b><small>${note}</small></button>`;
    }).join('');
  }
  function showPanel(next,focus=false){
    const old=panel;
    panel=next;
    if(panel==='people')page=Math.max(0,Math.floor(visibleRows.findIndex(p=>p.id===currentId)/pageSize));
    if(panel)toggleList(false);
    paintLens();
    if(focus){
      const target=panel?$('#lens-title'):lens.querySelector('[data-lens="'+old+'"]');
      target?.focus({preventScroll:true});
      lens.scrollIntoView({block:'nearest'});
    }
  }
  function applyFilters(){
    panel='people';page=0;
    renderIndex();
    const selected=visibleRows.find(p=>p.id===currentId)||visibleRows[0];
    syncURL(selected?.id);
    if(selected&&selected.id!==currentId)renderPerson(selected,false);
    showPanel('people',true);
  }
  lens.addEventListener('click',e=>{
    const el=e.target.closest('button,a[data-pick]');
    if(!el||el.disabled)return;
    const {lens:key,kind:tab,facet,clear,pick:id,pageStep}=el.dataset;
    if(key){showPanel(panel===key?'':key);return}
    if(el.id==='lens-close'){showPanel('',true);return}
    if(tab){kind=tab;paintLens();return}
    if(facet){filters[panel]=filters[panel]===facet?'':facet;applyFilters();return}
    if(pageStep){
      page+=Number(pageStep);paintLens();
      if(el.disabled)$('#lens-pages button:not(:disabled)')?.focus({preventScroll:true});
      return;
    }
    if(clear||el.hasAttribute('data-lens-reset')){
      if(!clear||clear==='query')input.value='';
      for(const name in filters)if(!clear||name===clear)filters[name]='';
      applyFilters();return;
    }
    if(id&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.metaKey){
      e.preventDefault();showPanel('');syncURL(id);readHash(false);
      $('#bio-person-name').focus({preventScroll:true});lens.scrollIntoView({block:'start'});
    }
  });
  lens.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&panel){e.preventDefault();showPanel('',true)}
    if(e.key==='Enter'&&e.target===upper&&!e.isComposing){e.preventDefault();$('#lens-tiles a')?.click()}
  });
  upper.addEventListener('input',()=>{input.value=upper.value;renderIndex()});

  function renderPerson(p,focus){
    const meta=catalog[p.id];currentId=p.id;
    const eventHTML=p.life_events?.length?'<details class="bio-timeline"><summary>생애의 장면 '+p.life_events.length+'개</summary><ol>'+p.life_events.map(e=>'<li><strong>'+escape(e.date)+'</strong>'+paragraphs(e.text)+'</li>').join('')+'</ol></details>':'';
    const sections=[['life','생애와 연구의 흐름',paragraphs(p.life)+eventHTML],['concept','핵심 개념과 기여',paragraphs(p.concept)+(p.contributions?.length?'<ul class="bio-contributions">'+p.contributions.map(c=>'<li>'+escape(clean(c))+'</li>').join('')+'</ul>':'')]];
    if(p.research_detail){
      const r=p.research_detail;
      const awardHTML=(r.awards||[]).map(a=>'<h4>'+escape(a.year)+'년 '+(a.award==='FIELDS_MEDAL'?'필즈상':'아벨상')+'</h4>'+paragraphs(a.explanation_ko)+sourceLinks(a.source_url?[{url:a.source_url,label:'공식 수상 사유'}]:[])).join('');
      sections.push(['research','연구의 의미와 수상 업적','<h4>'+escape(r.title||'')+'</h4>'+paragraphs(r.overview)+'<ol class="bio-research-list">'+(r.contributions||[]).map(c=>'<li>'+paragraphs(c)+'</li>').join('')+'</ol>'+paragraphs(r.significance)+(awardHTML?'<div class="bio-award-explanations">'+awardHTML+'</div>':'')+sourceLinks(r.sources)]);
    }
    if(p.context)sections.push(['context','역사 속에서 읽기',paragraphs(p.context),'bio-context']);
    if(p.linked_theorems?.length)sections.push(['theorems','이 인물과 이어지는 정리','<ol class="bio-theorems">'+p.linked_theorems.map(t=>'<li><h4>'+escape(t.title)+'</h4><p class="bio-small">'+escape(t.attribution)+'</p>'+(t.formula?'<p class="bio-formula">'+escape(t.formula)+'</p>':'')+paragraphs(t.statement)+paragraphs(t.significance)+(t.proof_idea?'<details><summary>증명의 발상</summary>'+paragraphs(t.proof_idea)+'</details>':'')+(t.history?'<details><summary>발견과 전승</summary>'+paragraphs(t.history)+'</details>':'')+'<p class="bio-section-sources"><a href="../theorems/index.html#'+encodeURIComponent(t.id)+'">정리 사전에서 이어 읽기 →</a></p></li>').join('')+'</ol>']);
    if(p.education_connections?.length)sections.push(['education','수학교육의 생각과 연결',p.education_connections.map(t=>'<h4>'+escape(t.title)+'</h4>'+paragraphs(t.idea)+'<p class="bio-small">함께 읽기 · '+(t.people||[]).filter(id=>id!==p.id&&byId[id]).map(link).join(' · ')+'</p>').join('')]);
    if(p.works?.length)sections.push(['works','저작과 읽을거리',worksHTML(p.works)]);
    if(p.relationships?.length)sections.push(['relationships','연결된 사람과 생각',relationsHTML(p.relationships)]);
    if(p.linked_mentions?.length)sections.push(['mentions','다른 인물의 기록에서 만나기','<p class="bio-small">다른 인물 항목에 기록된 연결을 따라갑니다. 화살표는 그 항목에서 현재 인물로 이어지는 읽기 방향이며, 모두 사제관계를 뜻하지는 않습니다.</p><ul class="bio-relations">'+p.linked_mentions.map(r=>'<li><div class="bio-relations-header">'+link(r.id)+'<span aria-hidden="true">→</span><strong>'+escape(p.name_ko)+'</strong><span class="bio-kind">'+escape(labels[r.kind]||'관련 기록')+'</span></div>'+paragraphs(r.detail)+'</li>').join('')+'</ul>']);
    if(p.reading_guide)sections.push(['reading','개념을 따라 읽기','<h4>'+escape(p.reading_guide.title||'읽기의 실마리')+'</h4>'+paragraphs(p.reading_guide.text)+(p.reading_guide.question?'<p class="bio-reading-question">'+escape(p.reading_guide.question)+'</p>':'')]);
    if(p.lesson)sections.push(['lesson','직접 생각해 보기',paragraphs(p.lesson),'bio-lesson']);
    sections.push(['sources','출처와 더 읽을 자료','<ol class="bio-sources">'+(p.sources||[]).map(s=>'<li>'+external(s.url,s.label)+'<span class="bio-source-url">'+escape(s.url)+'</span></li>').join('')+'</ol>']);
    const portraitPath='../assets/portraits/2026-10/'+encodeURIComponent(p.id),references=[...new Set(meta.references||[])];
    $('#bio-article').dataset.personId=p.id;
    $('#bio-article').innerHTML='<header class="bio-profile-heading"><div><p class="bio-number">PERSON '+escape(number(p))+'</p><h2 class="bio-person-name" id="bio-person-name" tabindex="-1">'+escape(p.name_ko)+'</h2><p class="bio-name-en" lang="en">'+escape(p.name_en)+'</p><p class="bio-dates">'+dates(p,meta)+'</p><div class="bio-tags">'+(meta.fields||[]).map(f=>'<span>'+escape(f)+'</span>').join('')+'</div><p class="bio-place">'+escape(meta.nationality?.display_ko||meta.place||'')+'</p></div><figure class="bio-portrait"><a href="../gallery/index.html#'+encodeURIComponent(p.id)+'" aria-label="'+escape(p.name_ko)+' 초상 확대와 자료 보기"><img src="'+portraitPath+'-320.webp" srcset="'+portraitPath+'-120.webp 120w, '+portraitPath+'-320.webp 320w, '+portraitPath+'-720.webp 720w" sizes="(max-width:580px) 34vw, (max-width:980px) 170px, 222px" width="320" height="427" alt="'+escape(p.name_ko)+' · '+escape(meta.label||'창작 초상')+'" decoding="async"></a><figcaption>AI 회화 · '+escape(meta.label||'창작 초상')+'<details><summary>초상에 관하여</summary>'+paragraphs(meta.note)+references.map((url,i)=>external(url,'초상 참고 자료 '+(i+1))).join('')+'</details></figcaption></figure></header><nav class="bio-contents" aria-label="'+escape(p.name_ko)+' 원고 목차">'+sections.map(([key,title])=>'<a href="#'+encodeURIComponent(p.id)+'/'+key+'">'+title+'</a>').join('')+'</nav>'+sections.map(([key,title,html,cls])=>section(p,key,title,html,cls)).join('');
    dress(p,meta,sections);
    $('#bio-print').disabled=false;
    document.title=number(p)+' '+p.name_ko+' | 인물 사전 | MATHESIS 4.0';
    $('#bio-announcement').textContent=p.name_ko+' 인물 사전을 열었습니다.';
    renderIndex();if(focus)$('#bio-person-name').focus({preventScroll:true});
  }
  function readHash(focus=true){
    let value;try{value=decodeURIComponent(location.hash.slice(1));}catch{value='';}
    const[id='',part='']=value.split('/'),p=byId[id||visibleRows[0]?.id||rows[0]?.id];
    if(id&&p&&!visibleRows.some(item=>item.id===id)){
      if(!hits.includes(p))input.value='';
      for(const name of Object.keys(filters))if(filters[name]&&!contains(p,name,filters[name]))filters[name]='';
      syncURL(null,true);renderIndex();
    }
    if(!p){
      currentId='';$('#bio-article').dataset.personId='';
      $('#bio-article').innerHTML='<div class="bio-notice"><h2 id="bio-person-name" tabindex="-1">인물을 찾을 수 없습니다</h2><p>이 주소에 해당하는 인물 항목이 없습니다. 목록에서 다시 선택하거나 첫 인물부터 읽어 주세요.</p><a href="#thales">001 탈레스 읽기</a></div>';
      $('#bio-sequence').innerHTML='';$('#bio-jump').value='';$('#bio-print').disabled=true;document.title='인물을 찾을 수 없습니다 | MATHESIS 4.0';renderIndex();if(focus)$('#bio-person-name').focus();return;
    }
    const changed=currentId!==p.id;if(changed)renderPerson(p,focus);
    const target=part&&document.getElementById('bio-'+p.id+'-'+part);
    if(target){
      document.querySelectorAll('.bio-contents a').forEach(a=>a.dataset.key===part?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
      target.scrollIntoView({block:'start'});if(focus){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}
    else if(changed&&focus)$('#bio-main').scrollIntoView({block:'start'});
  }
  function syncTheme(){
    const light=getComputedStyle(document.documentElement).colorScheme.includes('light');
    $('#bio-theme').textContent=light?'어두운 화면':'밝은 화면';
    $('#bio-theme').setAttribute('aria-label',light?'어두운 화면으로 전환':'밝은 화면으로 전환');
  }
  try{const theme=localStorage.getItem('mathesis-theme');if(['dark','light'].includes(theme))document.documentElement.dataset.mtheme=theme;}catch{}
  syncTheme();
  $('#bio-theme').addEventListener('click',()=>{const theme=getComputedStyle(document.documentElement).colorScheme.includes('light')?'dark':'light';document.documentElement.dataset.mtheme=theme;try{localStorage.setItem('mathesis-theme',theme);}catch{}syncTheme();});
  if(!rows.length){$('#bio-article').innerHTML='<p class="bio-notice">인물 원고를 불러오지 못했습니다. 페이지를 다시 열어 주세요.</p>';$('#bio-count').textContent='인물 자료를 불러오지 못했습니다.';$('#bio-print').disabled=true;return;}
  const edition=$('.bio-edition');if(edition)edition.innerHTML='<strong>'+rows.length+'</strong><span>인물·집단 항목 · 일반 '+ordinary+' + 추가 수상자 '+(rows.length-ordinary)+'</span>';
  $('.bio-index')?.setAttribute('aria-label',rows.length+'개 인물·집단 항목 목록');
  const description=$('meta[name="description"]');if(description)description.content=rows.length+'개 인물·집단 항목의 생애, 기여, 저작, 정리, 관계와 출처를 함께 읽는 MATHESIS 인물 사전.';
  lens.hidden=false;readFilters();renderIndex();
  $('#bio-jump').addEventListener('change',e=>{location.hash=e.target.value;});
  $('#bio-search').addEventListener('input',renderIndex);$('#bio-order').addEventListener('change',renderIndex);
  $('#bio-clear').addEventListener('click',()=>{$('#bio-search').value='';renderIndex();$('#bio-search').focus();});
  $('#bio-print').addEventListener('click',()=>window.print());
  document.addEventListener('click',e=>{
    if(e.target.closest('.bio-skip')){e.preventDefault();$('#bio-main').focus();$('#bio-main').scrollIntoView({block:'start'});return;}
    const a=e.target.closest('[data-person-link]');
    if(a&&a.hash===location.hash&&a.dataset.personLink===currentId&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){$('#bio-person-name').focus({preventScroll:true});$('#bio-main').scrollIntoView({block:'start'});}
  });
  window.addEventListener('popstate',()=>{
    const last=[filters.era,filters.topic].join('/');
    readFilters();
    if(last!==[filters.era,filters.topic].join('/')){
      input.value='';panel='';renderIndex();readHash(false);
    }
  });
  window.addEventListener('hashchange',()=>{if(panel)showPanel('');readHash()});readHash(false);
})();

