// 영상 아래 '자료 받기' 상자 · 수학사 극장과 Paradox Lab이 함께 쓴다
(()=>{'use strict';
const M=()=>window.MATHESIS_DOWNLOADS||{cinema:{},paradox:{}};
const root=()=>(window.Mathesis&&window.Mathesis.root)||'../';
const mb=n=>n>=1048576?(n/1048576).toFixed(n>=10485760?0:1)+'MB':Math.max(1,Math.round(n/1024))+'KB';
const icon={
  mp4:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z" class="f"/></svg>',
  ppt:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/></svg>',
  html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 9h2"/></svg>'};
const card=(k,label,id)=>`<a class="mx-kit-card is-${k}"${id?` id="${id}"`:''} data-kit-file="${k}" download><span class="mx-kit-ic">${icon[k]}</span><span class="mx-kit-t"><b>${label}</b><small data-kit-meta="${k}">&nbsp;</small></span><span class="mx-kit-dl" aria-hidden="true">↓</span></a>`;
// ids: 페이지가 원래 쓰던 버튼 id를 그대로 이어 쓰게 한다 · extra: 자막·대본 같은 작은 링크
function html(o={}){const ids=o.ids||{};return `<section class="mx-kit${o.tone?' is-'+o.tone:''}" aria-label="이 영상 자료 내려받기"${o.id?` id="${o.id}"`:''}>
<div class="mx-kit-head"><p>TAKE IT TO CLASS</p><h3>이 영상 자료 받기</h3><span>수업에 바로 쓰는 슬라이드와 학습지를 영상과 함께 드려요.</span></div>
<div class="mx-kit-grid">${card('mp4','MP4 영상',ids.mp4)}${card('ppt','PPT 수업 슬라이드',ids.ppt)}${card('html','HTML 학습지',ids.html)}</div>
<div class="mx-kit-more"><a data-kit-open target="_blank" rel="noopener">학습지 바로 보기 ↗</a>${o.extra||''}</div></section>`}
function fill(box,kind,id,mp4Href){if(!box)return;const d=(M()[kind]||{})[id];if(!d)return;const r=root(),name=`MATHESIS_${kind==='cinema'?'수학사극장':'ParadoxLab'}_${d.n}_${d.title}`.replace(/[\\/:*?"<>|]/g,'_');
  const set=(k,href,file,meta,aria)=>{const a=box.querySelector(`[data-kit-file="${k}"]`);if(!a)return;if(href)a.href=href;a.download=file;a.setAttribute('aria-label',d.title+' '+aria);const m=a.querySelector('[data-kit-meta]');if(m)m.textContent=meta};
  set('mp4',mp4Href,name+'.mp4','1080p · '+mb(d.mp4),'MP4 영상 내려받기');
  set('ppt',r+d.ppt,name+'.pptx',d.slides+'장 · '+mb(d.pptSize),'PPT 수업 슬라이드 내려받기');
  set('html',r+d.html,name+'.html',(kind==='cinema'?'그림 포함':'실험 포함')+' · '+mb(d.htmlSize),'HTML 학습지 내려받기');
  const o=box.querySelector('[data-kit-open]');if(o){o.href=r+d.html;o.setAttribute('aria-label',d.title+' 학습지 새 탭에서 보기')}}
function files(kind,id){const d=(M()[kind]||{})[id];return d?{ppt:root()+d.ppt,html:root()+d.html,data:d}:null}
window.MathesisKit={html,fill,files,size:mb};
})();
