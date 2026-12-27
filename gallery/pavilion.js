import {raster} from './raster.js';
// Common metre-scale scene for the GPU renderer and the software renderer.
const {PI,cos,sin,abs,min,max,hypot,round}=Math;
const D=10.8, R=D/2, H=5;
const sides=[[0,-1],[1,0],[0,1],[-1,0]];

const scheme=[0,1,2,3,4,0,1,2,4,0];
export function museum(eras){
  const atlas=new Map(), art=new Map(), cells=[];
  const at=(i,j)=>atlas.get(i+'/'+j);
  for(const row of eras){
    const count=row.people.length,n=Math.ceil(count/8);
    for(let i=0;i<n;i++){
      const gx=i%2?(i+1)/2:-i/2,gz=-row.index;
      const code=String(row.index+1).padStart(2,'0')+String.fromCharCode(i+65);
      const room={row,gx,gz,x:gx*D,z:gz*D,code,color:scheme[row.index],i,
        members:row.people.slice(Math.ceil(i*count/n),Math.ceil((i+1)*count/n)),gates:[],pieces:[],seats:[]};
      atlas.set(gx+'/'+gz,room);cells.push(room)
    }
  }
  for(const room of cells){
    const {gx,gz,x,z}=room;
    for(const [side,[nx,nz]] of sides.entries()){
      const next=at(gx+nx,gz+nz),a=side*PI/2;
      if(next)room.gates[side]={room,next,a,nx,nz,x:x+R*nx,z:z+R*nz};
      if(side%2){
        room.seats.push({x:x+nx*2.96,z:z+(next?nx*2.15:0),w:.39,h:1.08});
      }
      for(const j of [-1,1]){
        const idx=side+(j<0?0:4),p=room.members[idx];
        if(!p)continue;
        const item={p,room,a,nx,nz,x:x+nx*(R-.129)-nz*j*3.6,z:z+nz*(R-.129)+nx*j*3.6};
        room.pieces.push(item);art.set(p.id,item)
      }
    }
  }
  return {cells,art,at,locate:(x,z)=>at(round(x/D),round(z/D)),D,R,H}
}
const url=k=>new URL(k.startsWith('!')?'../assets/portraits/2026-10/'+k.slice(1)+'.webp':'./room/'+k+'.webp',import.meta.url).href;
function lettering(key){
  const sign=key[0]==='@';
  const c=document.createElement('canvas');c.width=sign?780:560;c.height=sign?152:103;
  const g=c.getContext('2d'),w=c.width,h=c.height;
  const gold=g.createLinearGradient(0,0,w,h);
  ['#975f29','#ddb877','#ffe9ba','#dabc87','#b37d40'].forEach((n,i)=>gold.addColorStop(i/4,n));
  g.textAlign='center';g.textBaseline='middle';
  if(sign){
    const [code,title]=key.slice(1).split('|');
    g.fillStyle='#171510';g.fillRect(0,0,w,h);
    g.fillStyle=gold;g.font='500 37px Georgia,serif';g.fillText('G A L L E R Y    '+code,390,35);
    g.fillStyle='#ffe8b6';g.font='600 66px "Noto Serif KR",serif';g.fillText(title,390,101,732)
  }else{
    g.fillStyle=gold;g.fillRect(0,0,w,h);g.lineWidth=4;g.strokeStyle='#4b260b';g.strokeRect(5,5,w-10,h-10);
    g.fillStyle='#24150d';g.font='600 58px "IBM Plex Sans KR",sans-serif';g.fillText(key.slice(1),280,53,482);
    for(const x of [21,539]){g.beginPath();g.arc(x,51,5,0,7);g.fill()}
  }
  return c
}
// A surface is a centre and two directed full-length spans. The cross product
// points towards the visitor. The same spans define perspective and culling.
function build(r){
  const list=[],{x,z}=r;
  function plane(k,c,u,v,layer=1){
    const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    list.push({k,c,u,v,normal,layer})
  }
  const floor=(k,x,y,z,w,h,layer=0)=>plane(k,[x,y,z],[w,0,0],[0,0,-h],layer);
  floor('floor',x,0,z,D+.003,D+.003);
  plane('ceiling',[x,H,z],[D+.003,0,0],[0,0,D+.003],0);
  floor('mariner',x,.005,z,4.1,4.1,1);
  for(const [side,[dx,dz]] of sides.entries()){
    const gate=r.gates[side];
    const point=(l,h,d)=>[x-dz*l+(R-d)*dx,h,z+dx*l+(R-d)*dz];
    const face=(k,w,h,l,y,d,layer=2)=>plane(k,point(l,y,d),[-dz*w,0,dx*w],[0,h,0],layer);
    const edge=(k,w,h,l,y,d,sign,layer)=>plane(k,point(l,y,d),[dx*sign*w,0,dz*sign*w],[0,h,0],layer);
    for(const j of [-1,0,1]){
      const p=j?r.members[side+(j<0?0:4)]:null;
      const q=j*3.6;
      if(j===0&&gate){
        face('portico',3.606,H+.003,0,2.5,.15,3);
        face('@'+gate.next.code+'|'+gate.next.row.ko,2.30,.445,0,4.207,.161,6);
        for(const s of [-1,1]){
          edge('reveal',.304,2.563,s*1.108,1.28,0,-s,4);
          edge('#352416',.306,H,s*1.80,2.5,0,s,3)
        }
        // Vaulted soffit between the two portals
        for(let i=0;i<16;i++){
          const a=PI*(i+.5)/16;
          const w=2.22*sin(PI/32);
          plane('reveal',point(1.104*cos(a),2.56+1.104*sin(a),0),[-dx*.304,0,-dz*.304],
            [dz*w*sin(a),w*cos(a),-dx*w*sin(a)],4)
        }
        continue
      }
      face('wall'+r.color,3.605,5.002,q,2.5,.0015,2);
      if(!p){face('inlay'+((side+r.row.index+j+2)%5),2.115,2.72,q,2.435,.046,4);continue}
      face('frame',2.10,2.70,q,2.44,.115,4);
      for(const s of [-1,1])edge('#68401e',.115,2.701,q+s*1.049,2.44,.057,s,3);
      face('!'+p.id+'-720',1.715,2.294,q,2.44,.129,5);
      face('$'+p.ko,1.25,.231,q,.913,.042,6)
    }
    for(const l of [-5.28,-1.8,1.8,5.28]){
      const w=abs(l)>5?.36:.226;
      face('pilaster',w,H,l,2.5,.16,7);
      for(const s of [-1,1])edge('#321e12',.16,5,l+s*w*.498,2.5,.08,s,3)
    }
  }
  for(const b of r.seats){
    const {x,z,w,h}=b;
    floor('cast',x,.008,z,1.92,3.18,2);
    for(const d of [-1,1])for(const e of [-1,1]){
      const a=x+d*(w-.134),c=z+e*(h-.181);
      for(const [dx,dz] of sides)plane('leg',[a+dx*.05,.179,c+dz*.05],[dz*.106,0,-dx*.106],[0,.36,0],8)
    }
    for(const [dx,dz] of sides){
      plane('bench',[x+dx*w,.456,z+dz*h],[dz*w*2,0,-dx*h*2],[0,.245,0],9)
    }
    floor('leather',x,.579,z,w*2,h*2,10)
  }
  return list.sort((a,b)=>a.layer-b.layer)
}
const vertex=`
attribute vec2 vertex;
uniform vec3 c,x,y;
uniform vec2 focal;
varying vec2 uv;
varying float meters;
void main(){
  vec3 v=c+vertex.x*x+vertex.y*y;
  gl_Position=vec4(v.xy*focal,v.z-.072,v.z);
  uv=vec2(.5+vertex.x,.5-vertex.y);
  meters=v.z;
}`;
const fragment=`
precision highp float;
varying vec2 uv;
varying float meters;
uniform sampler2D tex;
uniform float shade;
void main(){
  vec4 a=texture2D(tex,uv);
  if(a.a<.018)discard;
  vec3 col=a.rgb;
  if(shade>.5){
    float d=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    col*= (.78+.22*smoothstep(0.,.024,d))*(1.05-.11*uv.y);
  }
  col=mix(col,vec3(.135,.115,.086),smoothstep(6.,32.,meters)*.94);
  gl_FragColor=vec4(col,a.a);
}`;
function graphics(canvas){
  const g=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!g)return null;
  const p=g.createProgram();
  for(const [kind,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
    const sh=g.createShader(kind);g.shaderSource(sh,source);g.compileShader(sh);g.attachShader(p,sh);
  }
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;
  g.useProgram(p);
  const attr=g.getAttribLocation(p,'vertex');
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),g.STATIC_DRAW);
  g.vertexAttribPointer(attr,2,g.FLOAT,false,0,0);g.enableVertexAttribArray(attr);
  const uniform=k=>g.getUniformLocation(p,k);
  const [pc,px,py,focal,shade]=['c','x','y','focal','shade'].map(uniform);
  g.clearColor(.118,.092,.066,1);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  function upload(res){
    res.texture=g.createTexture();g.bindTexture(g.TEXTURE_2D,res.texture);
    for(const uv of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,uv,g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
    let img=res.img;
    if(!img){
      const k=res.k;
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([parseInt(k.slice(1,3),16),parseInt(k.slice(3,5),16),parseInt(k.slice(5,7),16),255]))
    }else{
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
    }
  }
  return {
    remove(r){if(r.texture)g.deleteTexture(r.texture)},
    start(w,h,f){
      g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform2f(focal,2*f/w,2*f/h)
    },
    paint(res,s,c,u,v){
      if(!res.texture)upload(res);
      g.bindTexture(g.TEXTURE_2D,res.texture);g.uniform3fv(pc,c);g.uniform3fv(px,u);g.uniform3fv(py,v);
      g.uniform1f(shade,s.k[0]==='!'?1:0);g.drawArrays(g.TRIANGLE_STRIP,0,4)
    }
  }
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export class Interior{
  constructor(host,request){
    this.host=host;this.request=request;
    const canvas=this.canvas=document.createElement('canvas');
    this.surfaces=new Map();this.assets=new Map();
    try{this.gl=graphics(canvas)}catch{}
    host.prepend(canvas);
    if(!this.gl)this.software=raster(canvas);
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();this.gl=null;
      this.canvas=document.createElement('canvas');canvas.replaceWith(this.canvas);
      this.software=raster(this.canvas);this.resize()
    });
    this.resize()
  }
  resize(){
    const {host,canvas}=this;
    const w=this.w=host.clientWidth,h=this.h=host.clientHeight;
    const s=this.gl ? min(devicePixelRatio||1,1.85,2100/max(1,w),1250/max(1,h)):min(devicePixelRatio||1,1.4,1300/max(1,w),820/max(1,h));
    this.pw=canvas.width=round(w*s);this.ph=canvas.height=round(h*s);this.scaled=false;
    this.f=max(w*.51,min(h*.975,w*.91));
    this.request()
  }
  quality(changing,dt){
    if(changing&&dt>.047)this.lag=(this.lag||0)+1;
    if(!changing)this.lag=0;
    const small=changing&&this.lag>=3&&this.pw*this.ph>480000;
    if(this.scaled===small)return;
    const scale=small?Math.sqrt(410000/(this.pw*this.ph)):1;
    this.canvas.width=round(this.pw*scale);this.canvas.height=round(this.ph*scale);this.scaled=small
  }
  resource(k){
    let r=this.assets.get(k);
    if(!r){
      r={k,ready:true};
      this.assets.set(k,r);
      if(k[0]==='@'||k[0]==='$')r.img=lettering(k);
      else if(k[0]!=='#'){
        const img=r.img=new Image();r.ready=false;
        img.decoding='async';img.onload=()=>{r.ready=true;this.request()};
        img.src=url(k)
      }
    }
    r.seen=this.seq;
    if(!r.ready&&k.startsWith('!')&&k.endsWith('-720'))return this.resource(k.replace(/-720$/,'-120'));
    return r
  }
  draw(cam,room,atlas){
    const {w,h,f}=this;
    if(!w||!h)return;
    const right=[cos(cam.a),0,sin(cam.a)],up=[-sin(cam.a)*sin(cam.p),cos(cam.p),cos(cam.a)*sin(cam.p)];
    const fw=[sin(cam.a)*cos(cam.p),sin(cam.p),-cos(cam.a)*cos(cam.p)];
    const project=q=>[dot(q,right),dot(q,up),dot(q,fw)];
    const painter=this.gl||this.software,batch=[];
    this.seq=(this.seq||0)+1;
    const range=new Map([[room,0]]);
    for(const [r,n] of range)if(n<3)r.gates.forEach(g=>{if(!range.has(g.next))range.set(g.next,n+1)});
    for(const [r,n] of range){
      const dx=r.x-cam.x,dz=r.z-cam.z;
      if(dx*fw[0]+dz*fw[2]<-7.7)continue;
      if(n>1&&r.gx!==room.gx&&r.gz!==room.gz)continue;
      batch.push([r,n])
    }
    batch.sort((a,b)=>b[1]-a[1]);
    painter.start(w,h,f);
    for(const [r,n] of batch){
      if(!this.surfaces.has(r))this.surfaces.set(r,build(r));
      for(const s of this.surfaces.get(r)){
        const diff=[s.c[0]-cam.x,s.c[1]-cam.y,s.c[2]-cam.z];
        if(dot(diff,s.normal)>=0)continue;
        const c=project(diff),u=project(s.u),v=project(s.v);
        const near=c[2]+(abs(u[2])+abs(v[2]))/2;
        if(near<.032)continue;
        if((2*abs(c[0])-abs(u[0])-abs(v[0]))*f>w*near+2)continue;
        if((2*abs(c[1])-abs(u[1])-abs(v[1]))*f>h*near+2)continue;
        if(n>=2&&s.layer>=8)continue;
        let k=s.k;
        if(k.startsWith('!')&&n>0)k=k.replace(/-720$/,'-120');
        const res=this.resource(k);
        if(!res.ready)continue;
        painter.paint(res,s,c,u,v)
      }
    }
    painter.end?.();
    for(const [k,r] of this.assets)if(r.seen<this.seq-42&&this.assets.size>64){
      painter.remove(r);this.assets.delete(k)
    }
    for(const [r] of this.surfaces)if(!range.has(r))this.surfaces.delete(r);
  }
}
