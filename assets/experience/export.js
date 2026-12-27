(()=>{'use strict';const tx=v=>Array.isArray(v)?v[0]:String(v||'');const images=new Map(),deps=new Map();function script(src){if(!deps.has(src))deps.set(src,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>{deps.delete(src);reject(Error('필요한 파일을 읽지 못했습니다: '+src))};document.head.append(s)}));return deps.get(src)}function image(src){if(!images.has(src))images.set(src,new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>{images.delete(src);rej(Error('시각화 이미지를 읽지 못했습니다.'))};i.src=src}));return images.get(src)}
const scratch=document.createElement('canvas'),ctx=scratch.getContext('2d');function wrap(text,size,width){
 ctx.font=`${size}px MathesisLocal, sans-serif`;const lines=[],limit=width*.9;
 String(text).split('\n').forEach(p=>{let line='';for(const token of (p.match(/\S+\s*/g)||[''])){
  const word=token.trimEnd();if(line&&ctx.measureText(line+word).width>limit){lines.push(line.trimEnd());line='';}
  if(ctx.measureText(word).width<=limit){line+=token;continue;}
  for(const ch of token){if(ctx.measureText(line+ch).width>limit&&line){lines.push(line.trimEnd());line='';}line+=ch;}
 }lines.push(line.trimEnd());});return lines;
}
const clean=v=>tx(v).replace(/\{[^|}]+\|([^}]+)\}/g,'$1').replace(/[“”"]/g,"'").replace(/·/g,' ');
const CONCEPTS={
 geo:['도형의 성질과 논증','길이와 각도 및 위치 관계를 조건으로 구분합니다. 그림에서 그렇게 보인다는 사실과 모든 경우에 성립한다는 주장을 구별합니다.','그림을 바꾸어도 유지되는 성질을 찾고 그 성질이 주어진 조건에서 왜 따라오는지 설명합니다. 넓이와 부피에서는 길이 배율의 제곱과 세제곱을 구분합니다.'],
 alg:['식과 동치 관계','미지수가 뜻하는 양과 그 범위를 먼저 정합니다. 등식의 양변에 같은 연산을 할 때 해가 유지되는지 확인하며 나눗셈에서는 나누는 값이 0인지 점검합니다.','구한 값을 원래 식에 대입해 검산합니다. 식의 변형 과정에서 추가된 조건이나 제외된 값이 있으면 결론에 함께 적습니다.'],
 ana:['변화와 누적','변화율은 입력의 변화에 대한 출력의 변화를 나타냅니다. 극한은 단순히 수를 대입하는 작업과 구분하며 접근하는 과정에서의 값을 다룹니다.','작은 구간의 합으로 누적량을 근사할 때 구간 폭과 오차를 함께 살핍니다. 그래프와 수식 및 수치 자료가 같은 관계를 설명하는지 비교합니다.'],
 nt:['정수의 구조와 나머지','약수와 배수 및 나머지를 이용해 정수의 관계를 분석합니다. 몇 가지 수에서 확인한 규칙은 추측이며 모든 경우의 증명과 구분해야 합니다.','예를 늘려 규칙을 탐색한 뒤 반례의 가능성을 찾습니다. 결론이 성립하는 정수의 범위와 나눗셈의 조건을 명시합니다.'],
 prob:['확률과 자료의 해석','표본공간은 가능한 결과의 모음입니다. 경우의 수의 비율을 확률로 사용하려면 각 결과가 같은 가능성을 갖는지 확인해야 합니다.','표본에서 관찰한 비율과 모집단에 대한 결론을 구분합니다. 평균만 보지 말고 산포와 자료를 수집한 방식도 살펴야 합니다.'],
 comb:['빠짐없고 중복 없는 세기','경우를 셀 때 같은 결과를 두 번 세거나 가능한 결과를 빠뜨리지 않는 분류가 필요합니다. 순서를 구별하는지와 중복 선택을 허용하는지 먼저 정합니다.','작은 사례를 표와 나무 그림으로 정리해 계산식과 비교합니다. 여사건을 사용할 때 전체 경우와 제외한 경우의 기준이 같은지 확인합니다.'],
 log:['명제와 증명의 조건','명제의 전제와 결론을 분리합니다. 모든 경우에 성립한다는 명제는 전제를 만족하면서 결론이 거짓인 반례 하나로 반박할 수 있습니다.','역과 대우를 원래 명제와 구별합니다. 증명에서는 이미 참인 사실과 새로 보여야 하는 사실을 분명하게 나누어 사용합니다.'],
 top:['연결과 변형','도형을 연속적으로 변형할 때 유지되는 성질을 살핍니다. 길이나 각도의 값보다 연결된 방식과 구멍의 수 등이 중요한 경우가 있습니다.','관찰하려는 성질에 맞추어 허용하는 변형을 먼저 정합니다. 그래프 문제에서는 꼭짓점과 변의 연결을 실제 도로의 길이나 그림의 배치와 구별합니다.'],
 cs:['알고리즘과 검증','알고리즘은 입력을 받아 결과를 만드는 명확한 절차입니다. 절차가 멈추는지와 원하는 결과를 내는지 및 필요한 계산량을 구분해 평가합니다.','작은 입력으로 각 단계를 추적한 뒤 경계 조건도 확인합니다. 몇 번 성공한 실행 결과만으로 모든 입력에서의 정확성을 단정하지 않습니다.'],
 app:['현실을 수학으로 표현하기','현실에서 어떤 양을 변수로 삼고 무엇을 고정할지 정합니다. 자료의 단위와 모형의 가정을 명시해야 계산 결과를 현실에 해석할 수 있습니다.','계산 뒤에는 크기와 단위가 적절한지 검토합니다. 가정을 바꾸면 결론이 얼마나 달라지는지 비교해 모형의 적용 범위를 설명합니다.'],
 edu:['학습자의 설명을 읽기','같은 답을 얻어도 사용한 표현과 사고 과정은 다를 수 있습니다. 학생의 말과 그림 및 식에서 무엇을 이해하고 어떤 조건을 빠뜨렸는지 살핍니다.','교사는 정답을 제시하기 전에 학생이 판단한 근거를 묻습니다. 피드백은 고칠 지점을 구체적으로 제시하고 수정한 설명을 다시 확인하는 데 이어져야 합니다.']
};
const section=(heading,...body)=>({heading,body:body.flat().filter(Boolean).map(clean)});
function slidesFor(ts,c){
 const slides=[{cover:true,title:c.title||'수학 탐구 수업',body:[c.teacher||'수학 수업',`${c.level||'기본'} / ${c.time||45}분`,ts.length+'개 주제 / 문제와 풀이 / 확장 탐구 / 교사용 해설'],notes:ts.map(t=>clean(t.t)).join('\n')}];
 const add=(t,title,columns,notes,extra={})=>slides.push({title,columns,topic:t,k:t.visualKey||t.k,notes,...extra});
 const fieldDone=new Set();
 ts.forEach(t=>{
 const L=window.MATHESIS_LESSONS?.[t.k]||{},story=t.story,source=story?.source||[...new Set((t.ppl||[]).flatMap(id=>(window.MATHESIS_PROFILES?.[id]?.sources||[]).map(r=>r.url)))].slice(0,3).join('\n');
 const notes=[L.goal||clean(t.goal),L.problem,...(L.solution||[]),L.pitfall,source].filter(Boolean).join('\n');
 const steps=(L.solution||t.st.map(clean)),activities=t.st.map(clean),concept=CONCEPTS[t.f]||CONCEPTS.app;
 add(t,'학습 목표와 탐구의 출발점',[[section('오늘 설명할 내용',L.goal||clean(t.goal)||clean(t.q),clean(t.q)),section('완성할 결과물',clean(t.out))],[section('준비와 활동',clean(t.tn?.[1]),activities[0]),section('확인할 설명',clean(t.tn?.[2]))]],notes);
 if(!fieldDone.has(t.f)){fieldDone.add(t.f);add(t,concept[0],[[section('개념의 의미',concept[1]),section('이번 주제의 적용',L.goal||clean(t.q))],[section('추론할 때 확인할 조건',concept[2]),section('예제로 연결하기',L.data||activities[1])]],notes);}
 if(story){
 story.scenes.forEach((sc,i)=>{
 const links=[L.goal||t.q,L.data,steps.join('\n'),L.answer,L.pitfall];
 const labels=['이야기가 던지는 문제','관찰과 가정','수학적 추론','결과의 의미','적용 범위와 한계'];
 add(t,`${String(i+1).padStart(2,'0')}  ${sc.title}`,[[section('이야기 장면',sc.text),section(labels[i],links[i])]],sc.text+'\n'+story.note+'\n출처: '+source,{storyScene:i,story});
 });
 add(t,'역사적 기록과 수업 모형',[[section('자료를 읽을 때',story.note),section('인물과 연구의 주제',story.person+' / '+story.tag)],[section('이야기에서 탐구로',story.question.replace(/\?+/g,'?')),section('수학으로 확인할 내용',L.problem,L.data)]],notes);
 }
 add(t,L.title||'탐구 문제와 해결 계획',[[section('탐구 문제',L.problem||clean(t.q)),section('주어진 조건과 자료',(L.data||'').split(' / '))],[section('해결 계획',activities.slice(0,3)),section('설명에 남길 것',clean(t.out))]],notes+'\n답을 보여 주기 전에 예상과 근거를 묻습니다.');
 add(t,'단계별 풀이와 결과',[[section('풀이 과정',steps.map((v,i)=>`${i+1}단계  ${v}`))],[section('계산과 추론의 결론',L.answer||clean(t.answer)||clean(t.out)),section('검산과 조건 점검',L.pitfall||clean(t.tn?.[2])),section('설명의 기준',clean(t.tn?.[2]))]],notes);
 add(t,'시각화와 수학적 설명',[[section('관찰할 관계',L.goal||clean(t.q)),section('그림과 연결하는 풀이',steps[0],steps.at(-1)),section('결론',L.answer||clean(t.out))]],notes,{visual:true,visualPrompt:L.goal});
 add(t,'오개념 점검과 확장 탐구',[[section('주의할 해석',L.pitfall||clean(t.pitfall)||clean(t.tn?.[2])),section('원래 문제의 근거',L.answer||clean(t.out),steps.at(-1))],[section('조건을 바꾸는 문제',L.extension||clean(t.more)),section('추가 활동',clean(t.more)),section('비교할 기록','바꾼 조건과 유지한 조건을 구분해 적습니다. 새 결과를 원래 결과와 비교하고 차이가 생긴 이유를 설명합니다.')]],notes);
 add(t,'독립적으로 해결할 마무리 문제',[[section('문제',L.exit||clean(t.q)),section('답안에 포함할 것','사용한 조건을 적고 그림이나 식으로 판단 근거를 제시합니다. 결과가 뜻하는 바를 한 문장으로 설명합니다.')],[section('설명 점검',L.goal||clean(t.goal),clean(t.tn?.[2])),section('짝과 비교하기','풀이가 다르면 서로 사용한 가정과 표현을 비교합니다. 답이 같아도 논리의 생략이나 단위의 누락을 확인합니다.')]],notes+'\n교사용 정답: '+(L.exitAnswer||L.answer||''));
 add(t,'마무리 해설과 피드백',[[section('예시 답안',L.exitAnswer||L.answer||clean(t.out)),section('관련 풀이 다시 확인',steps.at(-1),L.pitfall)],[section('조건과 자료  2점','주어진 가정과 범위 및 단위를 정확히 사용하면 2점입니다. 일부 누락은 1점이며 근거가 없으면 0점입니다.'),section('추론과 설명  4점','풀이의 연결이 타당한지 2점으로 확인합니다. 결과의 의미와 검산을 설명하는지 2점으로 확인합니다.'),section('다음 수정 과제',clean(t.tn?.[2]))]],notes);
 const total=+c.time||45,parts=[Math.round(total*.15),Math.round(total*.5),Math.round(total*.2)];
 add(t,'수업 운영과 참고 자료',[[section('수업의 흐름',`도입 ${parts[0]}분  문제와 조건을 읽고 예상합니다.`,`탐구 ${parts[1]}분  ${activities[0]||'자료를 분석하고 풀이를 작성합니다.'}`,`설명 ${parts[2]}분  서로의 풀이를 비교하고 근거를 보완합니다.`,`정리 ${total-parts.reduce((a,b)=>a+b,0)}분  마무리 문제에 독립적으로 답합니다.`)],[section('수준별 지원',c.level==='입문'?'자료를 표와 그림으로 먼저 정리합니다. 예시 풀이의 중간 단계를 채운 뒤 같은 관계를 다른 수로 확인합니다.':c.level==='심화'?'조건을 하나씩 바꾸어 결론이 유지되는 범위를 탐색합니다. 반례 또는 일반화의 근거를 함께 제시합니다.':'먼저 개별 풀이를 작성한 뒤 짝과 비교합니다. 공통된 생각과 서로 다른 가정을 나누어 정리합니다.'),section('참고 자료',source||'이 주제에 연결된 인물과 저작 페이지의 출처를 확인하세요.')]],notes);
 });
 // Split overflowing columns while retaining all source content and readable text size.
 const out=[];
 for(const slide of slides){
  if(slide.cover){out.push(slide);continue;}
  const colWidth=slide.visual?342:slide.storyScene!=null?514:526;
  const max=slide.visual?400:slide.storyScene!=null?405:415;
  const columns=slide.columns.map(secs=>{const pages=[[]];let used=0;
   secs.forEach(sec=>{let current={heading:sec.heading,body:[]};
    const commit=()=>{if(current.body.length){pages.at(-1).push(current);current={heading:sec.heading+' / 계속',body:[]};}};
    for(const text of sec.body){const lines=wrap(text,26,colWidth);for(let j=0;j<lines.length;j+=6){const chunk=lines.slice(j,j+6).join('\n'),height=wrap(chunk,26,colWidth).length*35.1+12;
     const head=current.body.length?0:34;
     if(used+height+head>max&&used>0){commit();pages.push([]);used=0;}
     if(!current.body.length)used+=34;
     current.body.push(chunk);used+=height;
    }}commit();used+=12;
   });return pages;});
  const n=Math.max(...columns.map(x=>x.length));for(let i=0;i<n;i++)out.push({...slide,title:slide.title+(i?' / 계속':''),columns:columns.map(p=>p[i]||[])});
 }return out;
}
function layout(s,c,index,count){
 const d=window.MATHESIS_DESIGNS.find(x=>x.id===c.design)||window.MATHESIS_DESIGNS[0],els=[];
 const rect=(x,y,w,h,color)=>els.push({type:'rect',x,y,w,h,color});
 const label=(text,x,y,w,size,color=d.ink,bold=false)=>{const ls=wrap(text,size,w);ls.forEach((line,i)=>els.push({type:'text',text:line,x,y:y+i*size*1.35,w,h:size*1.35,size,color,bold}));return ls.length*size*1.35;};
 rect(0,0,1280,720,d.bg);rect(60,42,1160,3,d.accent);rect(60,662,1160,1,d.line);
 label(s.cover?'MATHESIS':clean(s.topic.t),66,65,1148,18,d.muted);
 const titleSize=s.cover?(s.title.length>45?36:50):s.title.length>35?36:40;
 const titleH=label(s.title,66,s.cover?174:112,1148,titleSize,d.ink,true);
 const startY=Math.max(213,112+titleH+26);
 if(s.cover){let y=Math.max(350,174+titleH+40);s.body.forEach(b=>{y+=label(b,66,y,1110,27,d.muted)+18;});}
 else{
  let xPositions=[66,674],width=526;
  if(s.visual){els.push({type:'image',x:66,y:234,w:746,h:419.625,src:s.k});xPositions=[862];width=342;}
  if(s.storyScene!=null){xPositions=[66];width=514;els.push({type:'scene',x:628,y:224,w:586,h:329.625,story:s.story,scene:s.storyScene});label(s.story.note,628,574,586,19,d.muted);}
  s.columns.forEach((secs,col)=>{let y=startY;const x=xPositions[col]||66;for(const sec of secs){y+=label(sec.heading,x,y,width,21,d.accent,true)+6;for(const b of sec.body)y+=label(b,x,y,width,26,d.ink)+12;y+=12;}});
 }
 label(String(index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0'),66,683,350,15,d.muted);
 return {d,els};
}
const sceneCache=new Map();
async function sceneImage(story,scene,A){const key=story.id+':'+scene;if(!sceneCache.has(key))sceneCache.set(key,(async()=>{if(!window.MATHESIS_CAST)await script(A.root+'assets/experience/cast.js');if(!window.MATHESIS_ACTOR_META)await script(A.root+'assets/experience/actor-meta.js');if(!window.MATHESIS_SPRITES)await script(A.root+'assets/experience/sprite-masks.js');if(!window.MathesisStoryStage)await script(A.root+'assets/experience/cinema-motion.js');const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const stage=new window.MathesisStoryStage(cv,A.root+'assets/experience/');stage.images[story.art]=await image(A.root+'assets/experience/art/'+story.art+'.png');for(const id of window.MATHESIS_CAST[story.id]||[story.personId])stage.actorImages[id]=await image(A.root+'assets/experience/caricatures/'+id+'.webp');stage.draw(story,scene,10,15,false);return cv.toDataURL('image/png');})());return sceneCache.get(key);}
async function render(s,c,A,index,count,width=1280){await document.fonts.load('24px MathesisLocal');const plan=layout(s,c,index,count),cv=document.createElement('canvas');cv.width=width;cv.height=width*9/16;const g=cv.getContext('2d');g.scale(width/1280,width/1280);for(const el of plan.els){g.fillStyle=el.color;if(el.type==='rect')g.fillRect(el.x,el.y,el.w,el.h);if(el.type==='circle'){g.beginPath();g.arc(el.x+el.w/2,el.y+el.h/2,el.w/2,0,Math.PI*2);g.fill()}if(el.type==='text'){g.font=`${el.bold?'600 ':''}${el.size}px MathesisLocal, sans-serif`;g.textBaseline='top';g.fillText(el.text,el.x,el.y)}if(el.type==='scene'){const im=await image(await sceneImage(el.story,el.scene,A));g.drawImage(im,el.x,el.y,el.w,el.h)}if(el.type==='image'){const im=await image(A.root+'assets/experience/gifs/'+el.src+'.png');g.drawImage(im,el.x,el.y,el.w,el.h)}}return cv;}
window.MathesisDeckPreview=async(ts,c,A,index=0,width=1280)=>{const ss=slidesFor(ts,c);return(await render(ss[Math.min(index,ss.length-1)],c,A,Math.min(index,ss.length-1),ss.length,width)).toDataURL('image/png')};
function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
window.MathesisExport=async(ts,c,A,format)=>{await document.fonts.load('24px MathesisLocal');const ss=slidesFor(ts,c),file=(c.title||'MATHESIS-수학탐구').replace(/[\\/:*?"<>|]/g,'_').slice(0,70);if(format==='pdf'){await script(A.root+'assets/vendor/pdf-lib.min.js');const pdf=await PDFLib.PDFDocument.create();pdf.setTitle(c.title||'MATHESIS 탐구 수업');pdf.setAuthor(c.teacher||'MATHESIS');for(let i=0;i<ss.length;i++){const cv=await render(ss[i],c,A,i,ss.length,1600);const png=await pdf.embedPng(cv.toDataURL('image/png'));pdf.addPage([960,540]).drawImage(png,{x:0,y:0,width:960,height:540});cv.width=1;await new Promise(r=>setTimeout(r,0))}download(new Blob([await pdf.save()],{type:'application/pdf'}),file+'.pdf');return;}
await script(A.root+'assets/vendor/pptxgen.bundle.js');const P=window.PptxGenJS||window.pptxgen;const ppt=new P();ppt.layout='LAYOUT_WIDE';ppt.author=c.teacher||'MATHESIS';ppt.subject='수학 탐구 수업';ppt.title=c.title;ppt.lang='ko-KR';ppt.theme={headFontFace:'맑은 고딕',bodyFontFace:'맑은 고딕',lang:'ko-KR'};for(let i=0;i<ss.length;i++){const slide=ppt.addSlide();const plan=layout(ss[i],c,i,ss.length);slide.background={color:plan.d.bg.slice(1)};for(const el of plan.els){const box={x:el.x/96,y:el.y/96,w:el.w/96,h:el.h/96};if(el.type==='rect'||el.type==='circle'){slide.addShape(el.type==='circle'?ppt.ShapeType.ellipse:ppt.ShapeType.rect,{...box,line:{color:el.color.slice(1),transparency:100},fill:{color:el.color.slice(1)}})}if(el.type==='text'){slide.addText(el.text,{...box,fontFace:'맑은 고딕',fontSize:el.size*.75,color:el.color.slice(1),bold:!!el.bold,margin:0,breakLine:false,wrap:false,valign:'top',fit:'shrink',paraSpaceAfterPt:0})}if(el.type==='scene'){slide.addImage({...box,data:await sceneImage(el.story,el.scene,A)})}if(el.type==='image'){const r=await fetch(A.root+'assets/experience/gifs/'+el.src+'.gif');if(!r.ok)throw Error('GIF를 읽지 못했습니다.');const b=await r.blob();const data=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(b)});slide.addImage({...box,data})}}slide.addNotes(ss[i].notes||'');await new Promise(r=>setTimeout(r,0));}await ppt.writeFile({fileName:file+'.pptx'});};
window.MathesisSlidesFor=slidesFor;window.MathesisSlideLayout=layout;window.MathesisRenderSlide=render;
})();
