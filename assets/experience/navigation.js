(()=>{'use strict';const A=window.Mathesis,nav=document.querySelector('.top .nav');if(!A||!nav)return;
// 위쪽 메뉴 · 수학사 극장과 Paradox Lab은 바로 가기로 두고 나머지는 다섯 묶음으로 나눈다
const groups=[
{label:'인물',en:'PEOPLE',desc:'한 사람의 생애에서 시작하는 수학의 흐름',items:[['biography','∮','인물 사전','361개 인물·집단의 생애와 연구'],['people','◎','인물 둘러보기','일반 306항목을 시대와 분야로 찾기'],['gallery','▣','초상 갤러리','361점의 초상과 수상 연구'],['catalog','≡','전체 인물 목록','일반 306항목과 별도 수상자 55항목'],['hall','★','명예의 전당','주요 인물의 발자취']]},
{label:'지도와 계보',en:'MAPS & LINEAGE',desc:'시대와 장소와 사제 관계로 이어 보는 수학사',items:[['atlas','⊕','수학의 지도','시대와 분야로 둘러보기'],['world','◍','세계 지도','수학이 자란 장소'],['lineage','⊢','계보도','스승과 제자의 연결'],['threads','∿','계보 이야기','아이디어가 전해진 길'],['chronology','∫','연대표','시대순으로 보는 발견'],['today','∂','오늘의 수학사','날짜에 남은 기록']]},
{label:'수학박물관',en:'MUSEUM',desc:'MATHESIS 수학박물관 · 중앙홀과 세계 수학관, 극장 · 특별전 · 명예의 전당이 한 건물에',featureCls:'mx-nav-feature-korea',feature:['museum','◈ 수학박물관으로 들어가기','매표소에서 관람권을 받고, 불이 켜지는 박물관으로 들어가세요'],match:['/museum/','/plaza/','/stories/','/traces/','/paradox/','/halls/','/journal/','/special/'],items:[['directory','✧','전체 전시 지도','층별 안내와 모든 메뉴'],['rotunda','◎','중앙홀','정다면체와 입체 전시 지도'],['museum','🏛','박물관 안내도','층별 안내 · 추천 코스 · 관람 여권'],['plaza','◈','중앙홀 산책','유리 지붕 아래 3D 홀'],['halls','⊕','상설전시관 · 세계 수학관','여덟 관 · 진열장과 전시실'],['halls/korea','◆','한국관','가장 먼저 열린 관'],['special','◎','특별전시관','매달 바뀌는 기획전'],['journal','✒','열람실 · Annales Mathesis','매달 1일 펴내는 수학사 저널'],['stories','▶','수학사 극장','30편의 이야기 · PPT와 학습지'],['traces','⌇','수학의 흔적','이야기 영상 120편 · 전시실 열두 곳'],['paradox','?','Paradox Lab','30가지 역설과 확률 퍼즐'],['hall','Ⓟ','수학자 명예의 전당','PANTHEON MATHEMATICORUM'],['eduhall','Ⓜ','수학교육 명예의 전당','PANTHEON MAGISTRORUM']]},
{label:'놀이터',en:'PLAY',desc:'게임과 웹툰과 노래로 즐기는 수학사 · RPG · 카드 배틀 · 보드게임 · 웹툰 · 노래 · 체험',match:['/quest/','/duel/','/marble/','/webtoon/','/listen/','/music-videos/','/scores/','/handson/'],items:[['quest','🗺','수학사 모험','열한 명의 수학자와 떠나는 수학사 RPG'],['duel','⚔','수학자의 결투','수학자 38명으로 겨루는 카드 배틀'],['marble','⚄','수학사 부루마블','정리 24개를 건너는 보드게임 · 교실 모드'],['webtoon','▤','웹툰관','작품 9편 · 160화'],['listen','♪','음악감상실','MATHESIS의 노래 · 앨범 아홉 장, 일흔두 곡'],['music-videos','▷','뮤직비디오','MATHESIS의 노래를 영상으로 · 완성본 30편'],['scores','𝄞','악보실','악보집 여덟 권 · 102곡 악보와 연습 MIDI'],['handson','✋','체험관','손으로 해 보는 수학']]},
{label:'수학의 발견',en:'DISCOVERIES',desc:'정리와 저작과 생각에서 질문의 역사를 읽습니다',items:[['theorems','∴','위대한 정리','정리의 내용과 연결'],['millennium','∞','7대 난제','중학생부터 대학원까지 네 수준의 해설·자료'],['works','∑','수학의 서가','책을 꺼내 읽기'],['fields','π','분야와 과학기술','분야별 개념과 응용'],['philosophy','φ','수학철학','수학의 기초와 관점'],['prizes','◆','세계 수학상','수학을 기리는 상']]},
{label:'수업 자료실',en:'FOR CLASS',desc:'탐구 활동과 수업 자료와 만들기를 한곳에',feature:['stories','영상 60편 PPT·학습지','수학사 극장과 Paradox Lab의 모든 영상 아래에서 바로 내려받을 수 있어요.'],items:[['explore','?','100가지 탐구','시각화와 문제와 풀이'],['school','÷','학교수학','단원별 수학사 연결'],['traces','⌇','수학의 흔적','영상 120편 · 91편까지 수업 자료'],['marble','⚄','수학사 부루마블','모둠 대결 · 교사용 결과표'],['teacher-guide','✎','교사용 설명서','수업 활용과 자료 만들기'],['education','Δ','수학교육 계보','이론과 실천의 연결'],['eduhall','✦','수학교육 명예의 전당','교육자의 연구와 삶'],['atelier','✂','공방','엽서·책갈피·스티커·포스터 만들기']]},
{label:'안내',en:'GUIDE',desc:'이용 방법과 사이트 전체 구성',items:[['manual','?','사용설명서','기능별 이용 방법'],['sitemap','⌗','전체 사이트맵','모든 페이지 찾기'],['stats','▥','아틀라스 통계','수록 자료의 구성'],['about','ⓘ','소개','자료의 범위와 제작 취지']]}];
// 앱 받기 · 이미 설치한 앱 안에서는 보이지 않게 한다
const inApp=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true||document.referrer.startsWith('android-app://');
// 메뉴마다 한 줄 설명 · 이름 아래 작게 보이고, 가리키면 길게 보인다
const SUB={'인물':'361명의 생애','지도와 계보':'시대 · 장소 · 사제','수학박물관':'중앙홀 · 전시 · 극장','놀이터':'게임 · 웹툰 · 노래','수학의 발견':'정리 · 난제 · 서가','수업 자료실':'탐구 · 수업 · PPT','안내':'사용법 · 사이트맵'};
groups.forEach(g=>{if(!g.sub&&SUB[g.label])g.sub=SUB[g.label];});
// 길잡이 · 처음 온 사람이 흥미에 따라 어디부터 볼지 고르는 곳
groups.unshift({label:'길잡이',href:'start',page:'start',icon:'✦',cls:'mx-nav-start',sub:'처음이라면 여기부터',desc:'흥미를 고르면 MATHESIS에서 어디부터 보면 좋을지 길을 골라 드려요'});
if(!inApp)groups.push({label:'앱 받기',href:'app',page:'app',icon:'⇩',cls:'mx-nav-app',desc:'안드로이드 APK와 아이폰 홈 화면 앱 설치 안내'});
const href=p=>A.root+p+'/index.html';
const here=p=>{try{return new RegExp('/'+p.replace(/-/g,'\\-')+'/(index\\.html)?$').test(location.pathname)}catch(e){return false}};
const isCur=g=>g.href?(A.page===g.page||here(g.href)):(g.items.some(([p])=>here(p))||!!(g.feature&&here(g.feature[0]))||!!(g.match&&g.match.some(m=>location.pathname.includes(m))));
nav.className='nav mx-nav';nav.setAttribute('aria-label','주요 메뉴');
nav.innerHTML=groups.map((g,i)=>g.href?`<a class="mx-nav-direct${g.cls?' '+g.cls:''}" href="${href(g.href)}" ${isCur(g)?'aria-current="page"':''} title="${g.desc}">${g.icon?`<span aria-hidden="true">${g.icon}</span>`:''}<span class="mx-l">${g.label}${g.sub?`<small class="mx-sub">${g.sub}</small>`:''}</span>${g.badge?`<small>${g.badge}</small>`:''}</a>`:`<button type="button" id="mx-nav-group-${i}" data-nav-group="${i}" aria-expanded="false" aria-controls="mx-nav-panel"${isCur(g)?' data-current':''} title="${g.desc}"><span class="mx-l">${g.label}${g.sub?`<small class="mx-sub">${g.sub}</small>`:''}</span><span aria-hidden="true">⌄</span></button>`).join('');
const style=document.createElement('style');style.id='mx-nav-v2';style.textContent=`
.mx-nav .mx-l{display:inline-grid;justify-items:start;line-height:1.15;gap:2px}.mx-nav>button>span.mx-l,.mx-nav>button[aria-expanded=true]>span.mx-l{transform:none!important}
.mx-nav .mx-sub{display:block;font-size:11px!important;font-weight:500;letter-spacing:0!important;opacity:.62;white-space:nowrap;font-family:inherit!important;color:inherit!important;background:none!important;padding:0!important;border:0!important;margin:0!important}
.top .nav.mx-nav>.mx-nav-start{color:var(--accent)!important;font-weight:700!important}
.top .nav.mx-nav>.mx-nav-start>span[aria-hidden]{margin-right:4px}
@media (max-width:1000px){.mx-nav .mx-sub{display:none}}
.top .nav.mx-nav>.mx-nav-music{color:var(--accent)!important;font-weight:700!important;white-space:nowrap}.mx-nav>button[data-current]{color:var(--accent)!important}
.top .nav.mx-nav>.mx-nav-app{align-self:center;flex-shrink:0;gap:6px;min-height:34px!important;margin:0 4px 0 8px;padding:6px 15px!important;border:1px solid var(--accent)!important;border-radius:999px!important;color:var(--accent)!important;font-weight:600!important;box-shadow:none!important;white-space:nowrap}
.top .nav.mx-nav>.mx-nav-app>span{font-size:15px;line-height:1}
@media (max-width:1000px){.top .nav.mx-nav>.mx-nav-app{order:-1;margin:0 6px 0 4px;padding:5px 12px!important}}
.top .nav.mx-nav>.mx-nav-app:hover,.top .nav.mx-nav>.mx-nav-app[aria-current=page]{background:var(--accent)!important;color:var(--bg,#fff)!important}
.mx-nav>button>span{transition:transform .2s ease}.mx-nav>button[aria-expanded=true]>span{transform:rotate(180deg)}
.mx-nav-panel{z-index:5000!important;padding:0!important;overflow:hidden;background:linear-gradient(135deg,#0f2230 0%,#132c3b 100%)!important;border-radius:16px!important;border:1px solid #c9a96a40!important;animation:mxNavIn .18s ease}
@keyframes mxNavIn{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}
.mx-nav-body{display:grid;grid-template-columns:250px minmax(0,1fr)}
.mx-nav-aside{position:relative;padding:28px 26px;background:radial-gradient(120% 90% at 0% 0%,#c9a96a2b,transparent 70%);border-right:1px solid #c9a96a26;display:flex;flex-direction:column;gap:10px}
.mx-nav-aside .k{margin:0;font:11px/1 monospace;letter-spacing:.24em;color:#dcbd83}
.mx-nav-aside h2{margin:4px 0 0;font:600 26px/1.25 MathesisLocal,sans-serif;color:#f3e7cb;letter-spacing:-.02em}
.mx-nav-aside>span{font:14px/1.7 MathesisLocal,sans-serif;color:#9fb6bf}
.mx-nav-feature{margin-top:auto;display:block;padding:14px 16px;border-radius:12px;background:#dcbd831a;border:1px solid #dcbd8355;text-decoration:none;color:#f1e6cc}
.mx-nav-feature b{display:block;font:600 14px/1.4 MathesisLocal,sans-serif;margin-bottom:6px}.mx-nav-feature small{display:block;font:12.5px/1.6 MathesisLocal,sans-serif;color:#c4cfd2}
.mx-nav-feature:hover{background:#dcbd832b}
.mx-nav-main{position:relative;padding:22px}
.mx-nav-body{position:relative}.mx-nav-body>[data-nav-close]{position:absolute;z-index:2;right:12px;top:10px;width:40px;height:40px;border:0;background:transparent;color:#c9d5d8;cursor:pointer;font-size:16px;border-radius:50%}
.mx-nav-body>[data-nav-close]:hover{background:#ffffff14}
.mx-nav-panel .mx-nav-links{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin-top:24px}
.mx-nav-panel .mx-nav-links a{display:flex!important;align-items:center;gap:14px;padding:12px 38px 12px 12px!important;border-radius:12px!important;border:1px solid transparent!important;background:#ffffff08!important;transition:background .15s ease,border-color .15s ease,transform .15s ease}
.mx-nav-panel .mx-nav-links a:hover{background:#dcbd8318!important;border-color:#dcbd8366!important;transform:translateX(2px)}
.mx-nav-panel .mx-nav-links a[aria-current=page]{border-color:#dcbd83aa!important;background:#dcbd8322!important}
.mx-nav-links em{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:11px;background:#0b1a24;border:1px solid #dcbd8340;color:#e9cf98;font:20px/1 "STIX Two Text","Times New Roman",serif;font-style:normal}
.mx-nav-links a>span{min-width:0}
.mx-nav-panel .mx-nav-links strong{margin:0 0 2px!important;color:#f1ead9;font-weight:600}
.mx-nav-panel .mx-nav-links span>span{display:block;font-size:13px!important;line-height:1.5;color:#9db4be}
.mx-nav-panel .mx-nav-links i{top:50%!important;transform:translateY(-50%);opacity:.55}
.mx-nav-panel .mx-nav-links a:hover i{opacity:1}
@media (max-width:760px){.mx-nav-body{grid-template-columns:1fr}.mx-nav-aside{padding:20px 18px 14px;border-right:0;border-bottom:1px solid #c9a96a26}.mx-nav-aside h2{font-size:21px}.mx-nav-feature{margin-top:6px}.mx-nav-main{padding:14px}.mx-nav-panel .mx-nav-links{grid-template-columns:1fr!important;margin-top:0}.mx-nav-body>[data-nav-close]{top:8px;right:8px}.mx-nav-aside{padding-right:52px}}
@media (prefers-reduced-motion:reduce){.mx-nav-panel{animation:none}.mx-nav-panel .mx-nav-links a{transition:none}.mx-nav-panel .mx-nav-links a:hover{transform:none}}`;
document.head.append(style);
const panel=document.createElement('section');panel.id='mx-nav-panel';panel.className='mx-nav-panel';panel.hidden=true;panel.setAttribute('role','region');
document.body.append(panel);// 다른 층(테오 안내 등)에 가리지 않게 맨 바깥에 둔다
let active=null;const close=()=>{panel.hidden=true;active?.setAttribute('aria-expanded','false');active=null};
const position=()=>{const r=nav.getBoundingClientRect();panel.style.top=Math.max(8,Math.min(innerHeight-130,r.bottom+8))+'px'};
nav.addEventListener('click',e=>{const b=e.target.closest('[data-nav-group]');if(!b)return;if(active===b){close();return}close();active=b;b.setAttribute('aria-expanded','true');const g=groups[+b.dataset.navGroup];panel.setAttribute('aria-labelledby',b.id);
panel.innerHTML=`<div class="mx-nav-body"><button type="button" data-nav-close aria-label="메뉴 닫기">✕</button><aside class="mx-nav-aside"><p class="k">${g.en}</p><h2>${g.label}</h2><span>${g.desc}</span>${g.feature?`<a class="mx-nav-feature${g.featureCls?' '+g.featureCls:''}" href="${href(g.feature[0])}"><b>${g.feature[1]}&nbsp;→</b><small>${g.feature[2]}</small></a>`:''}</aside><div class="mx-nav-main"><div class="mx-nav-links">${g.items.map(([path,sym,label,desc])=>`<a href="${href(path)}"${here(path)?' aria-current="page"':''}><em aria-hidden="true">${sym}</em><span><strong>${label}</strong><span>${desc}</span></span><i aria-hidden="true">→</i></a>`).join('')}</div></div></div>`;
panel.hidden=false;position();panel.querySelector('[data-nav-close]').onclick=()=>{close();b.focus()};if(e.detail===0)panel.querySelector('.mx-nav-links a').focus()});
nav.addEventListener('keydown',e=>{const b=e.target.closest('[data-nav-group]');if(e.key==='ArrowDown'&&b){e.preventDefault();if(active!==b)b.click();panel.querySelector('.mx-nav-links a')?.focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!panel.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const b=active;close();b.focus()}});
window.addEventListener('resize',position);window.addEventListener('scroll',()=>{if(!panel.hidden)position()},{passive:true});
const hs=document.createElement('style');hs.id='mx-nav-halls';hs.textContent='.mx-nav-feature.mx-nav-feature-korea{padding:20px 20px 18px;background:linear-gradient(160deg,#23577a,#173a52)!important;border-color:#d4a24c88!important}.mx-nav-feature.mx-nav-feature-korea b{font:700 25px/1.3 "Noto Serif KR",serif!important;color:#fff;margin-bottom:8px}.mx-nav-feature.mx-nav-feature-korea small{color:#e6dcc4!important;font-size:15px!important}.mx-nav-feature.mx-nav-feature-korea:hover{box-shadow:0 0 0 1px #d4a24c}';document.head.append(hs);
})();
