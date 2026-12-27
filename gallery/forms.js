// Each work is a construction in 3-space. The room and the inspection view
// use the same points and edges, seen from the visitor's current bearing.
export const styles=[
 ['에게해의 주랑','#406375','#b37d38','#175675','#fbd289'],
 ['알렉산드리아 서고','#8a4432','#d0894d','#55b2ae','#ffe19b'],
 ['별무늬의 정원','#0a7c83','#e5a04d','#4bdfdd','#ffdf8b'],
 ['원근법 화랑','#b5603e','#883c21','#2f7566','#ffce75'],
 ['천체 관측소','#354f8b','#dda34d','#69cfff','#ffc560'],
 ['곡선의 살롱','#648571','#85552c','#218479','#d6a449'],
 ['증명의 강의실','#795337','#c68343','#54d4bd','#ffd07b'],
 ['구조의 작업실','#be5239','#c32f24','#185584','#f0ae28'],
 ['빛의 연구소','#26709b','#41c8f6','#e7b570','#7ff1ff'],
 ['무한의 궤도','#7851a1','#c78aff','#5eebff','#ffbbdb']
];
const sets=[
 [['정이십면체','ico',0]],
 [['구와 원기둥','globe',0],['나선의 계단','coil',3]],
 [['여덟 갈래의 별','rose',8],['열두 갈래의 별','rose',12]],
 [['원근의 상자','boxes',4],['오각별의 깊이','rose',5],['닮음의 사다리','boxes',6]],
 [['황도와 적도','rings',3],['타원의 궤도','orbits',4],['천구의 좌표','globe',1]],
 [['일곱 갈래의 별','rose',7],['회전의 자취','coil',5],['타원의 합창','orbits',8]],
 [['비틀린 기둥','ruling',8],['감기는 곡선','coil',7],['곡면 위의 직선','ruling',16],['뒤집힌 고리','band',1],['모래시계','ruling',24]],
 [['정팔면체와 정육면체','dual',0],['공간 속 두 정육면체','boxes',2],['세 번 꼬인 띠','band',3],['세잎매듭','knot',2,3],['꼬인 두 고리','link',2]],
 [['파동의 단면','wave',3],['오엽매듭','knot',2,5],['겹치는 파동','wave',4],['세 가닥의 고리','link',3],['이중 나선','twin',3],['장미 곡선의 잔상','rose',9],['격자의 휘어짐','wave',6],['네 겹의 연결','link',4],['물결치는 띠','band',2],['일곱 굽이','knot',3,7],['회전하는 정사각형','boxes',9],['고리의 교차','rings',6],['반복되는 별','rose',16]],
 [['도넛 위의 길','knot',3,4],['매듭의 궤적','knot',3,5],['진동의 자취','wave',7],['다섯 가닥','link',5],['다중 궤도','orbits',11],['두 선의 춤','twin',5],['공간의 소용돌이','coil',10],['다섯 번의 반회전','band',5],['직선의 숲','ruling',32],['고리의 우주','rings',9],['끝에서 만나는 선','knot',4,9]]
];
const prompts={
 ico:'한 꼭짓점에 삼각형 몇 개가 모일까요? 한 면을 정면에 둔 모습과 꼭짓점을 정면에 둔 모습을 비교해 보세요.',
 globe:'구를 위에서 내려다보면 가로로 두른 원들은 어떤 모양으로 포개질까요? 위쪽과 옆쪽에서 번갈아 보세요.',
 rose:'중심축을 따라 바라본 뒤 바깥쪽의 뾰족한 부분을 차례로 세어 보세요. 옆에서는 어떤 무늬로 보이나요?',
 boxes:'바깥 상자와 안쪽 상자의 꼭짓점을 잇는 선을 따라가 보세요. 어느 방향에서 두 상자의 중심이 겹칠까요?',
 rings:'서로 다른 평면에 놓인 원입니다. 원 하나가 가느다란 직선처럼 보이려면 어느 방향에서 봐야 할까요?',
 orbits:'납작한 타원을 여러 방향으로 돌려 배치했습니다. 가장 넓어 보이는 타원이 시점을 바꾸면 어떻게 달라지나요?',
 coil:'한 바퀴 돌 때마다 높이가 얼마나 달라질까요? 축의 끝에서 볼 때와 옆에서 볼 때를 비교해 보세요.',
 ruling:'위쪽 원과 아래쪽 원을 잇는 선은 모두 곧은 선입니다. 옆에서 보면 왜 가운데가 잘록해 보일까요?',
 band:'띠의 가장자리 하나를 따라가 보세요. 출발점으로 돌아가기까지 중심을 몇 바퀴 돌게 되나요?',
 dual:'정육면체의 각 면 한가운데에 정팔면체의 꼭짓점이 놓입니다. 어느 방향에서 두 입체의 관계가 잘 드러날까요?',
 knot:'한 가닥의 선이 도넛 모양의 표면을 따라 이어집니다. 교차해 보이는 곳을 옆으로 돌려 위아래를 구분해 보세요.',
 link:'고리 한 개를 골라 처음으로 돌아갈 때까지 눈으로 따라가 보세요. 다른 고리와 몇 번 엇갈려 보이나요?',
 twin:'두 나선은 같은 축을 공유합니다. 위에서 본 두 점의 간격과 옆에서 본 두 점의 간격을 비교해 보세요.',
 wave:'서로 이웃한 고리의 마루와 골을 보세요. 중심축을 향해 보았을 때와 옆에서 본 모양이 어떻게 달라지나요?'
};
const {cos,sin,PI,hypot,min,max,sqrt}=Math,T=2*PI;
export function sectionFor(era,index){
  const col=index%2?(index+1)/2:-index/2;
  return era<8?0:(Math.abs(col)+(col<0?2:0))%4
}
export function formFor(era,index){
  const [name,kind,n,m]=sets[era][index];
  const palette=styles[era].slice(2);
  return {name,kind,n,m,era,index,prompt:prompts[kind],colors:index%2?[palette[1],palette[0],palette[2]]:palette}
}
function construct({kind,n,m}){
 const lines=[],points=[];
 const P=(a,r=1,y=0)=>[cos(a)*r,y,sin(a)*r];
 function line(a,b,c=0,w=1){lines.push([a,b,c,w])}
 function node(p,c=2,w=1){points.push([p,c,w]);return p}
 function trace(fn,c,w,count=76){
   let a=fn(0);
   for(let i=1;i<=count;i++){const b=fn(i*T/count);line(a,b,c,w);a=b}
 }
 function cube(s,turn){
  const p=[];
  for(let i=0;i<8;i++){
   const x=i&1?s:-s,z=i&2?s:-s;
   p.push(node([x*cos(turn)-z*sin(turn),i&4?s:-s,z*cos(turn)+x*sin(turn)],2,.64))
  }
  return p
 }
 if(kind==='ico'){
   const p=[],f=(1+sqrt(5))/2;
   for(let j=0;j<3;j++)for(let a of [-1,1])for(let b of [-1,1]){
     const q=[0,a,b*f];p.push(node(q.slice(j).concat(q.slice(0,j))))
   }
   p.forEach((u,i)=>p.slice(0,i).forEach(v=>{
     if(hypot(...u.map((x,j)=>x-v[j]))<2.01)line(u,v,u[1]*v[1]<0?1:0,1.48)
   }))
 }else if(kind==='dual'||kind==='boxes'){
   let prev=null;
   for(let j=0;j<max(n,1);j++){
     const p=cube(1-j/max(n,1)*.89,j*(n===2?0:.215));
     for(let i=0;i<8;i++){
      for(const e of [1,2,4])if(i&e)line(p[i],p[i^e],j%2,1.1);
      if(prev)line(p[i],prev[i],2,.54)
     }
     prev=p
   }
   if(kind==='dual'){
     let axes=[[1,0,0],[0,1,0],[0,0,1]];
     for(let i=0;i<3;i++)for(let a of [-1,1])for(let b of [-1,1])
       line(node(axes[i].map(x=>a*x)),axes[(i+1)%3].map(x=>b*x),1,1.38)
   }
 }else if(kind==='globe'){
   for(let i=0;i<8;i++)trace(t=>P(i*PI/8,cos(t),sin(t)),1,.51);
   for(let j=-3;j<=3;j++)trace(t=>P(t,cos(j*PI/8),sin(j*PI/8)),0,.71);
   if(!n)for(const s of [-1,1]){
     trace(t=>P(t,1,s),2,1.15);
     for(let j=0;j<8;j++)line(P(j*PI/4,1,0),P(j*PI/4,1,s),2,.55)
   }
 }else if(kind==='rings'||kind==='orbits'){
   if(kind==='rings'&&n===3){
     const eps=23.44*PI/180;
     trace(t=>P(t),0,1.4);
     trace(t=>P(PI/2,cos(t),sin(t)),2,1);
     trace(t=>[cos(t),sin(t)*sin(eps),sin(t)*cos(eps)],1,1.5);
     node([0,sin(eps),cos(eps)],1,1.25)
   }else for(let i=0;i<n;i++){
    const angle=i*PI/n,r=kind==='rings'?1:.32;
    const fn=t=>[cos(t)*cos(angle)-r*sin(t)*sin(angle),sin(t)*.7*sin(2*angle+.2),cos(t)*sin(angle)+r*sin(t)*cos(angle)];
    if(kind==='rings')trace(t=>P(angle,cos(t),sin(t)),i%3,1.2);
    else trace(fn,i%2,1);
    node(kind==='rings'?P(angle,cos(i),sin(i)):fn(i+.44),2,1.1)
   }
   node([0,0,0],0,1.9)
 }else if(kind==='knot'||kind==='link'){
   const count=kind==='link'?n:1;
   for(let j=0;j<count;j++)trace(t=>{
    const phase=kind==='knot'?t*m:t+j*T/count;
    return P(kind==='knot'?n*t:t,.73+.303*cos(phase),.34*sin(phase))
   },j%2,count>1?1.5:2.32,count>1?120:340)
 }else if(kind==='coil'||kind==='twin'){
   const two=kind==='twin';const f=(t,s)=>P(t*n+s*PI,two ? .61 : .26+.5*sin(t/2),t/PI-1);
   trace(t=>f(t,0),0,1.45,n*46);
   if(two){trace(t=>f(t,1),1,1.5,n*46);for(let i=0;i<12*n;i++)line(f(i*T/(12*n),0),f(i*T/(12*n),1),2,.52)}
   else line(node([0,-1.13,0]),node([0,1.13,0]),1,1)
 }else if(kind==='ruling'){
   for(let s of [-1,1])trace(t=>P(t,1,s*.94),0,1.38);
   for(let j=0;j<n;j++)line(node(P(T*j/n,1,.94),0,.61),P(T*j/n+2.27,1,-.94),1,.79)
 }else if(kind==='band'){
   const p=(t,k)=>P(t,.744+.315*k*cos(t*n*.5),.315*k*sin(t*n*.5));
   for(const sign of [-1,1])trace(t=>p(t,sign),0,1.4,160);
   for(let i=0;i<92;i++)line(p(T*i/92,-1),p(T*i/92,1),1,.59)
 }else if(kind==='wave'){
   for(let i=0;i<9;i++)trace(t=>P(t,.42+.062*i,.33*sin(n*t+.225*i)+.062*i-.248),i%2,.77,128)
 }else{
   for(let i=0;i<n;i++){
     const a=T*i/n;
     const top=node(P(a,1,.18)),bot=P(a,.32,-.35);
     line(top,bot,2,.79);line(top,P(a+T/n*2,1,.18),1,1.02);line(top,P(a-T/n,.32,-.35),0,.96);line(bot,P(a+T/n,.32,-.35),1,.88)
   }
 }
 const radius=max(...lines.flatMap(([a,b])=>[hypot(...a),hypot(...b)]));
 return {lines,points,radius}
}
export function drawForm(canvas,obj,yaw,tilt,scale=1){
 const c=canvas.getContext('2d'),size=canvas.width;
 const {lines,points,radius}=obj.shape??=construct(obj);
 const cy=cos(yaw),sy=sin(yaw),cp=cos(tilt),sp=sin(tilt);
 function project(p){
  const [x,y,z]=p,u=x*cy+z*sy,w=z*cy-x*sy,dep=(w*cp+y*sp)/radius;
  const k=size*.416*scale/(radius*(1-dep*.159));
  return [size/2+u*k,size/2+(w*sp-y*cp)*k,dep]
 }
 c.clearRect(0,0,size,size);
 const path=lines.map(([u,v,h,w])=>{
  const a=project(u),b=project(v);return [a,b,h,w,(a[2]+b[2])/2]
 });
 for(const [p,h,w] of points){const a=project(p);path.push([a,null,h,w,a[2]])}
 path.sort((a,b)=>a[4]-b[4]);
 c.lineCap='round';c.lineJoin='round';
 for(const [a,b,h,w,dep] of path){
   const ink=obj.colors[h],shade=.67+.33*dep;
   if(b){
    const d=size*.011*w*(.9+.21*dep);
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
    c.strokeStyle='#150f19';c.lineWidth=d*1.39;c.globalAlpha=.91;c.stroke();
    c.strokeStyle=ink;c.globalAlpha=.43+.57*shade;c.lineWidth=d;c.stroke();
    c.strokeStyle='#fff5df';c.globalAlpha=shade*shade*.91;c.lineWidth=d*.35;c.stroke()
   }else{
    c.globalAlpha=1;const r=w*size*.023;
    const grad=c.createRadialGradient(a[0]-r*.34,a[1]-r*.45,.05*r,a[0],a[1],r);
    grad.addColorStop(0,'#fffceb');grad.addColorStop(.44,ink);grad.addColorStop(1,'#2b1712');
    c.fillStyle=grad;c.beginPath();c.arc(a[0],a[1],r,0,T);c.fill()
   }
 }
 c.globalAlpha=1
}
