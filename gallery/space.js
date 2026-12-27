// Four real wall planes around a camera. Lengths are in metres. Local +z faces the visitor.
const U = 208, R = 5.4, H = 5, pi = Math.PI, TAU = pi * 2;
const sin = Math.sin, cos = Math.cos;
const translate = (x,y,z) => 'translate3d('+x+'px,'+y+'px,'+z+'px)';
const angleDelta = a => Math.atan2(sin(a),cos(a));
const mix = (a,b,p) => a+(b-a)*p;
const source = s => new URL('./room/'+s+'.webp',import.meta.url).href;
const portrait = (p,s=720) => new URL('../assets/portraits/2026-10/'+p.id+'-'+s+'.webp',import.meta.url).href;
const xyz = (a,x,y,z) => [cos(a)*x-sin(a)*z,y,sin(a)*x+cos(a)*z];

function plate(p) {
  const c=document.createElement('canvas');
  c.width=640;c.height=118;
  const g=c.getContext('2d');
  const material=g.createLinearGradient(0,0,620,160);
  ['#975c27','#dab877','#fae1ad','#e1c385','#bd8b4f'].forEach((n,i)=>material.addColorStop(i/4,n));
  g.fillStyle=material;g.fillRect(0,0,640,118);g.lineWidth=4;
  g.strokeStyle='#644628';g.strokeRect(7,7,626,104);
  g.fillStyle='#21140d';g.font='600 69px "IBM Plex Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(p.ko,320,60,547);
  for(const x of [24,616]){g.beginPath();g.arc(x,59,6,0,TAU);g.fill()}
  c.style.cssText='width:100%;height:100%;display:block';
  return c;
}

export class PortraitRoom {
  constructor(host){
    this.host=host;
    this.bases=[];this.world=document.createElement('div');this.world.className='pg-world';
    this.host.append(this.world);
    this.bays=[];this.paintings=[];
    this.cam={x:0,y:2.13,z:1.87,angle:0,span:6.75,factor:1.04};
    this.previewAngle=0;this.close=false;
    this.plane('floor',10.801,10.801,0,0,0,0,pi/2);
    this.plane('ceiling',10.801,10.801,0,H,0,0,-pi/2);
    for(let j=0;j<4;j++){
      const a=j*pi/2;
      const place=(img,w,h,x,y,d,rot=0,tilt=0)=>this.plane(img,w,h,...xyz(a,x,y,d-R),-a+rot,tilt);
      for(let i=-1;i<=1;i++){
        const x=i*3.6;
        const bay=place('wall0',3.601,H+.004,x,H/2,0);
        const frame=place('frame',2.1,2.7,x,2.44,.113);
        // Frame returns and a shallow top rim give each mount a physical depth.
        const sides=[];
        for(const k of [-1,1])sides.push(place(null,.115,2.699,x+1.048*k,2.44,.057,k*pi/2));
        sides.push(place(null,2.1,.115,x,1.092,.057,0,-pi/2));
        for(const el of sides)el.style.background='linear-gradient(90deg,#180c04,#654420,#251606,#af854c,#31210c)';
        const art=place(null,1.72,2.294,x,2.44,.12);
        art.style.boxShadow='inset 0 0 10px 3px #1c0c0499,inset 0 4px 8px #0602019e';
        const label=place(null,1.12,.207,x,.91,.043);
        label.style.boxShadow='0 4px 2px #090705,0 8px 10px #09070594';
        const inset=place(null,2.11,2.72,x,2.44,.015);
        this.bays.push({a,x,bay,frame,art,label,inset,sides});
      }
      for(const x of [-5.28,-1.8,1.8,5.28]){
        const w=Math.abs(x)>5?.34:.238;
        place('pilaster',w,5,x,H/2,.115);
        for(const s of [-1,1]){
          const side=place(null,.12,5,x+s*w*.498,H/2,.057,s*pi/2);
          side.style.background='linear-gradient(90deg,#100806,#372114,#180d0a)';
        }
      }
      // Leather seat with four turned legs, just clear of the walking path.
      const W=2.48,D=.74,Y=.574,Z=2.5;
      place('leather',W,D,0,Y,Z,0,pi/2);
      for(const side of [-1,1]){
        place('bench',W,.233,0,Y-.116,Z+side*D/2,side===1?0:pi);
        place('bench',D,.233,side*W/2,Y-.116,Z,side*pi/2);
        for(const k of [-1,1]){
          const lx=side*(W/2-.155),ld=Z+k*(D/2-.121);
          for(let l=0;l<4;l++){
            const r=l*pi/2;
            place('leg',.114,.35,lx+.056*sin(r),.175,ld+.056*cos(r),r);
          }
        }
      }
    }
    this.observe=new ResizeObserver(()=>this.resize());
    this.observe.observe(host);
    this.resize();
  }

  plane(texture,w,h,x,y,z,yaw=0,tilt=0){
    const el=document.createElement('div');
    el.className='pg-plane';
    el.style.width=w*U+'px';el.style.height=h*U+'px';
    el.style.transform=translate(U*x,-U*y,U*z)+' rotateY('+yaw+'rad) rotateX('+tilt+'rad) translate(-50%,-50%)';
    if(['floor','ceiling','wall0','frame','pilaster'].includes(texture))el.dataset.material=texture;
    else if(texture)el.style.backgroundImage='url('+source(texture)+')';
    if(['floor','ceiling','wall0'].includes(texture)){
      this.host.insertBefore(el,this.world);
      el.style.left=el.style.top='50%';
      this.bases.push([el,el.style.transform]);
    }else this.world.append(el);
    return el;
  }

  resize(){
    this.w=this.host.clientWidth;this.h=this.host.clientHeight;
    if(!this.w||!this.h)return;
    this.aspect=this.w/this.h;
    if(this.selected)this.go(this.selected,false);
    else this.draw()
  }

  hang(group,color,section=0){
    const mat={floor:'ground',ceiling:'roof',wall0:'wall',frame:'frame',pilaster:'pillar'};
    for(const el of this.host.querySelectorAll('[data-material]')){
      const k=mat[el.dataset.material];
      const variant=section&&['ground','roof','wall'].includes(k)?'x'+section:'';
      el.style.backgroundImage='url('+source('halls/'+color+variant+'-'+k)+')'
    }
    const n=group.length;
    const unused=[1,4,7,10,9,6,8,3,11,0,2].slice(0,12-n);
    const slots=[1,2,3,4,5,6,7,8,9,10,11,0].filter(v=>!unused.includes(v));
    this.activeBay=null;this.paintings=[];let drawings=0;
    for(const [i,b] of this.bays.entries()){
      const p=group[slots.indexOf(i)];
      b.person=p||null;
      b.inset.hidden=!!p;
      for(const el of [b.frame,b.art,b.label,...b.sides])el.hidden=!p;
      if(!p){b.inset.style.backgroundImage='url('+source('inlay'+((color+drawings++)%5))+')';b.art.style.backgroundImage='';b.label.replaceChildren();continue}
      b.art.style.backgroundImage='linear-gradient(180deg,#ffe9ac08,transparent 38%,#1c08021a),url('+portrait(p)+'),url('+portrait(p,120)+')';
      b.label.replaceChildren(plate(p));
      this.paintings.push(b)
    }
  }

  target(person){
    const b=this.paintings.find(q=>q.person.id===person.id);
    if(!b)return this.cam;
    const small=this.aspect<1, close=this.close;
    const dist=close?3.64:small?6.35:b.x?5.94:7.42;
    const lateral=b.x*(close ? .81 : small ? .74 : .53);
    const [x,y,z]=xyz(b.a,lateral,close?2.31:small?2.21:2.13,dist-R);
    const angle=b.a+Math.atan2(b.x-lateral,dist-.12);
    let span=close?3.52:small?5.84:b.x?5.55:6.85;
    if(!close&&this.aspect>2.35)span*=Math.max(.84,2.35/this.aspect);
    span=Math.max(span,(close?2.53:2.93)/Math.max(.1,this.aspect));
    return {x,y,z,angle,span,factor:Math.hypot(dist-.12,b.x-lateral)/span}
  }

  go(person,animate=true,duration=820,arrive=false){
    this.selected=person;
    if(this.activeBay?.person!==person || this.lastClose!==this.close){
      this.activeBay=this.paintings.find(b=>b.person===person);this.lastClose=this.close;
      this.host.classList.toggle('pg-closeup',this.close);
      for(const b of this.paintings){
        const focus=b===this.activeBay;
        b.art.style.boxShadow='inset 0 0 10px 2px #190a0499,inset 0 5px 9px #190c0688,inset 0 0 0 500px '+(focus?'#12070200':this.close?'#10080493':'#170e0b2e');
        b.label.style.filter=focus?'brightness(1.14)':'brightness(.81)';
        b.frame.style.filter=focus?'brightness(1.12)':'brightness(.91)';
      }
    }
    cancelAnimationFrame(this.tween);
    const start={...this.cam},end=this.target(person);
    start.angle+=this.previewAngle;this.previewAngle=0;
    if(arrive)Object.assign(start,end,{factor:end.factor*.94});
    end.angle=start.angle+angleDelta(end.angle-start.angle);
    const finish=()=>{this.cam={...end,angle:angleDelta(end.angle)};this.draw()};
    if(!animate||!this.h){finish();return}
    const t0=performance.now();
    const step=t=>{
      const v=Math.max(0,Math.min(1,(t-t0)/duration));
      const ease=v*v*v*(v*(v*6-15)+10);
      for(const key of ['x','y','z','span','factor','angle'])this.cam[key]=mix(start[key],end[key],ease);
      this.draw();
      if(v<1)this.tween=requestAnimationFrame(step);else finish()
    };
    this.tween=requestAnimationFrame(step)
  }

  draw(){
    if(!this.h)return;
    const {x,y,z,angle}=this.cam;
    this.f=this.h*this.cam.factor;

    const camera='perspective('+this.f+'px) '+translate(0,0,this.f)+' rotateY('+(angle+this.previewAngle)+'rad) '+translate(-x*U,y*U,-z*U);
    this.world.style.transform=camera;
    for(const [el,placement] of this.bases)el.style.transform=camera+' '+placement
  }
  look(dx){
    cancelAnimationFrame(this.tween);
    this.previewAngle=-Math.atan2(dx,this.f)*1.12;
    this.draw()
  }
  // Intersect the pointer ray with the four walls. The nearest positive hit wins.
  hit(px,py){
    const rect=this.host.getBoundingClientRect(), c=this.cam,a=c.angle+this.previewAngle;
    const u=(px-rect.left-this.w/2)/this.f,v=(py-rect.top-this.h/2)/this.f;
    const dx=sin(a)+cos(a)*u,dz=-cos(a)+sin(a)*u;
    let best=Infinity,result=null;
    for(const b of this.paintings){
      const sa=sin(b.a),ca=cos(b.a);
      const denom=sa*dx-ca*dz;
      if(denom<=.001)continue;
      const t=(R-.12-sa*c.x+ca*c.z)/denom;
      const x=ca*(c.x+dx*t)+sa*(c.z+dz*t),y=c.y-v*t;
      if(t>0&&t<best&&Math.abs(x-b.x)<1.08&&y>.78&&y<3.82){best=t;result=b.person}
    }
    return result;
  }
}
