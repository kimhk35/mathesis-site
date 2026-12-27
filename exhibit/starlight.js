(()=>{
'use strict';
const $=s=>document.querySelector(s),cv=$('#loom'),turn=$('#turn');
const inputs=[...document.querySelectorAll('input')],buttons=[...document.querySelectorAll('[data-preset]')];
const choices=[[2,3,53],[2,5,62],[1,17,31]],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const gcd=(a,b)=>b?gcd(b,a%b):a;
const sky=document.createElement('canvas');
let yaw=-.31,pitch=-.50,playing=false,active,frame=0,previous=0,curve=[],force=true;
function update(){
 const [p,q,r]=inputs.map(el=>+el.value),d=gcd(p,q);
 inputs.forEach((el,i)=>$('output[for='+el.id+']').textContent=el.value+(i===2?'%':''));
 const key=choices.findIndex(row=>row.every((v,i)=>v===+inputs[i].value));
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(key===i)));
 $('#shape').textContent=buttons[key]?.textContent||'나의 곡선';
 $('#ratio').textContent=p+' ∶ '+q;
 $('#explain').textContent=d===1?'두 수가 서로소입니다. 중심을 '+p+'번 돌고 원둘레를 '+q+'번 감으면 처음의 위치와 방향으로 돌아옵니다.':'두 수의 최대공약수는 '+d+'입니다. 중심을 '+p/d+'번 돌고 원둘레를 '+q/d+'번 감으면 한 바퀴가 완성됩니다. 같은 길을 '+d+'번 그려도 모양은 그대로입니다.';
 curve=[];const n=Math.max(540,90*Math.max(p,q)/d);
 for(let i=0;i<=n;i++){
  const t=tau*i/n/d,a=t*p,b=t*q,w=r/100,rho=(1+w*cos(b))/(1+w);
  curve.push([rho*cos(a),rho*sin(a),w*sin(b)/(1+w),sin(b)])
 }
 schedule()
}
function background(w,h,s){
 sky.width=w;sky.height=h;const ctx=sky.getContext('2d');
 const gradient=ctx.createRadialGradient(.45*w,.43*h,0,.5*w,.5*h,Math.max(w,h)*.74);
 gradient.addColorStop(0,'#103852');gradient.addColorStop(.57,'#0a1932');gradient.addColorStop(1,'#030818');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
 let seed=782;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<750;i++){
  const x=rand()*w,y=rand()*h;
  ctx.fillStyle='rgba(195,226,249,'+(.15+rand()*.66)+')';ctx.beginPath();ctx.arc(x,y,s*(.0006+rand()*.0019),0,tau);ctx.fill()
 }
 ctx.translate(w/2,h/2);ctx.lineWidth=s*.0011;
 for(const r of [.78,1,1.14,1.18]){
  ctx.beginPath();ctx.arc(0,0,r*s,0,tau);ctx.strokeStyle='#afd3f72e';ctx.stroke()
 }
 for(let i=0;i<144;i++){ctx.rotate(tau/144);ctx.fillStyle=i%12?'#94b6ca70':'#f3cd88';ctx.fillRect(0,s*1.14,s*(i%12?.0025:.005),s*(i%12?.012:.037))}
}
function paint(surface,still=false){
 const W=surface.width,H=surface.height,g=surface.getContext('2d'),size=Math.min(W,H)*.387;
 if(sky.width!==W||sky.height!==H)background(W,H,size);
 g.drawImage(sky,0,0);g.save();g.translate(W/2,H/2);g.lineCap='round';
 const a=cos(pitch),b=sin(pitch),c=cos(yaw),e=sin(yaw);
 const points=curve.map(([x,y,z,t])=>{
  const rx=c*x+e*z,rz=-e*x+c*z,ry=a*y-b*rz,depth=b*y+a*rz,scale=3.6/(3.6-depth);
  return [rx*scale*size,ry*scale*size,depth,scale,t]
 });
 const segments=points.slice(1).map((next,i)=>({m:points[i],n:next,z:(next[2]+points[i][2])/2})).sort((a,b)=>a.z-b.z);
 g.beginPath();for(const pt of points)g.lineTo(pt[0],pt[1]);
 g.lineWidth=size*.052;g.strokeStyle='#16d9f01f';g.shadowBlur=size*.044;g.shadowColor='#37dce9';g.stroke();g.shadowBlur=0;
 for(const {m,n,z} of segments){
  const thick=size*.034*m[3],lit=1+z*.48,f=.5+.5*Math.tanh(3*m[4]);
  const rgb=[55+200*f,206-12*f,243-147*f];
  const colors=[.24,.66,1,1.25],widths=[1.39,1,.71,.28];
  for(let k=0;k<4;k++){
   g.beginPath();g.moveTo(m[0],m[1]-thick*k*.045);g.lineTo(n[0],n[1]-thick*k*.045);
   g.lineWidth=thick*widths[k];g.strokeStyle='rgb('+rgb.map(v=>Math.round(Math.min(255,(v*colors[k]+(k===3?48:0))*lit))).join(',')+')';g.stroke()
  }
 }
 g.restore();
 if(still){g.fillStyle='#ecd49e';g.font=Math.round(W*.016)+'px Georgia,serif';g.textAlign='center';g.fillText('M A T H E S I S     /     '+$('#ratio').textContent,W*.5,H*.964)}
}
function render(now){
 frame=0;
 if(playing&&!active&&!document.hidden){
   if(previous)yaw+=Math.min(55,now-previous)*.00032;
   previous=now
 }
 if(force||playing)paint(cv);
 force=false;
 if(playing&&!active&&!document.hidden)frame=requestAnimationFrame(render)
}
function schedule(){force=true;if(!frame)frame=requestAnimationFrame(render)}
function resize(){
 const rect=cv.getBoundingClientRect(),density=Math.min(2,devicePixelRatio||1);
 if(!(rect.width>0&&rect.height>0))return;
 cv.width=Math.max(1,Math.round(rect.width*density));cv.height=Math.max(1,Math.round(rect.height*density));schedule()
}
function automate(value){
 playing=value;previous=0;turn.setAttribute('aria-pressed',String(playing));
 turn.textContent=playing?'회전 멈춤':'자동 회전';schedule()
}
turn.onclick=()=>automate(!playing);
$('#reset').onclick=()=>{yaw=-.31;pitch=-.5;automate(false)};
buttons.forEach((b,i)=>b.onclick=()=>{choices[i].forEach((v,j)=>inputs[j].value=v);update()});
inputs.forEach(el=>el.addEventListener('input',update));
cv.onpointerdown=e=>{if(active||e.button!==0)return;cv.setPointerCapture(e.pointerId);active={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};automate(false)};
cv.onpointermove=e=>{
 if(!active||active.id!==e.pointerId)return;
 yaw=active.yaw+(e.clientX-active.x)*.012;pitch=active.pitch+(e.clientY-active.y)*.012;schedule()
};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(active?.id===e.pointerId)active=null};
cv.onkeydown=e=>{
 const offsets={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];
 if(!offsets)return;e.preventDefault();yaw+=offsets[0];pitch+=offsets[1];automate(false)
};
$('#save').onclick=()=>{
 const out=document.createElement('canvas');out.width=out.height=2048;paint(out,true);
 out.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),href=URL.createObjectURL(blob);
 a.href=href;a.download='Mathesis-'+inputs.map(e=>e.value).join('-')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(href),10000)},'image/png')
};
document.addEventListener('visibilitychange',()=>{previous=0;if(!document.hidden)schedule()});
reduced.addEventListener?.('change',()=>{if(reduced.matches)automate(false)});
if(window.ResizeObserver)new ResizeObserver(resize).observe(cv);else window.addEventListener('resize',resize);
resize();update();automate(false)
})();
