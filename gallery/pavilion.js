import {formFor,drawForm,sectionFor} from './forms.js?v=eras4';
import {raster} from './raster.js?v=3';
// Common metre-scale scene for the GPU renderer and the software renderer.
const {PI,cos,sin,abs,min,max,hypot,round}=Math;
const D=10.8, R=D/2, H=5;
const sides=[[0,-1],[1,0],[0,1],[-1,0]];


export function museum(eras){
  const atlas=new Map(), art=new Map(), cells=[];
  const at=(i,j)=>atlas.get(i+'/'+j);
  for(const row of eras){
    const count=row.people.length,n=Math.ceil(count/8);
    for(let i=0;i<n;i++){
      const gx=i%2?(i+1)/2:-i/2,gz=-row.index;
      const code=String(row.index+1).padStart(2,'0')+String.fromCharCode(i+65);
      const section=sectionFor(row.index,i);
      const room={row,gx,gz,section,x:gx*D,z:gz*D,code,color:row.index,i,form:formFor(row.index,i),
        members:row.people.slice(Math.ceil(i*count/n),Math.ceil((i+1)*count/n)),gates:[],pieces:[],seats:[]};
      atlas.set(gx+'/'+gz,room);cells.push(room)
    }
  }
  for(const room of cells){
    const {gx,gz,x,z}=room;
    const sign=(room.i+room.color)%2?1:-1;
    const variant=(room.i+room.color)%3;
    room.stand={x:x+sign*[2.27,2.58,2.74][variant],z:z-[.94,1.15,1.32][variant],w:.49,h:.49,exhibit:true};
    if(!at(gx,gz-1)&&at(gx,gz+1))room.stand.z=z+1.05;
    room.seats.push(room.stand);
    if(![2,7,9].includes(room.color)||room.i%3===1)
      room.seats.push({x:x-sign*2.89,z:z+(at(gx-sign,gz)?(room.i%2?2.15:-2.15):.04),w:.38,h:.98});
    for(const [side,[nx,nz]] of sides.entries()){
      const next=at(gx+nx,gz+nz),a=side*PI/2;
      if(next)room.gates[side]={room,next,a,nx,nz,x:x+R*nx,z:z+R*nz};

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
    const [e,name]=key.slice(1).split('|');
    g.fillStyle=+e>=7?'#101e2b':+e===0?'#233d4b':gold;g.fillRect(0,0,w,h);g.lineWidth=4;g.strokeStyle='#4b260b';g.strokeRect(5,5,w-10,h-10);
    g.fillStyle=(+e>=7||+e===0)?'#fff6cf':'#24150d';g.font='600 58px "IBM Plex Sans KR",sans-serif';g.fillText(name,280,53,482);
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
  const e=r.row.index,section=r.section;
  const mat=k=>'halls/'+e+(section&&['ground','roof','wall','gate'].includes(k)?'x'+section:'')+'-'+k;
  const metal=['','#a76335','#286e64','#812d4e'][section]||['#896331','#72371b','#af8b39','#75391e','#a36830','#b28a44','#463023','#1a2022','#67767d','#a25fdf'][e];
  const trim=['','#ffcf82','#7ef5de','#ff8b94'][section]||['#f6e4bf','#b88a4b','#2bb7af','#d6af76','#deac63','#e5d3a3','#9a6035','#ded8cc','#7adce5','#d1acff'][e];
  const shadow=['#88745b','#2a110b','#073c45','#6d3a29','#0d2138','#738875','#1f2020','#283139','#17242d','#141736'][e];
  const tinted=['#d4ba91','#442010','#046a76','#996448','#122844','#92b6a1','#623525','#f3eed9','#455665','#21123f'][e];
  floor(mat('ground'),x,0,z,D+.003,D+.003);
  plane(mat('roof'),[x,H,z],[D+.003,0,0],[0,0,D+.003],0);
  function panel(k,X,Z,y,w,h,reversed=false,l=10){
    plane(k,[x+X,y,z+Z],[w,0,0],[0,0,reversed?h:-h],l)
  }
  function block(X,Z,y,w,d,h,k,cap,soffit=k,layer=10){
    for(const [a,b] of sides)
      plane(k,[x+X+a*w/2,y,z+Z+b*d/2],[b*w,0,-a*d],[0,h,0],layer);
    panel(cap,X,Z,y+h/2,w,d,false,layer);panel(soffit,X,Z,y-h/2,w,d,true,layer)
  }
  // Each ceiling is a separate structure. The ribs sit below the roof plane.
  const girder=(i,w,y,h,c,col,across=false)=>{
    block(across?0:i,across?i:0,y,across?D:w,across?w:D,h,c,c,col,11)
  };
  const count=2+r.i%3;
  if(e===0||e===7){
    for(let sign of [-1,1]){
      girder(sign*4.37,.48,4.82,.33,shadow,trim);
      girder(sign*4.37,.32,4.82,.32,shadow,trim,true);
      if(e===0)girder(sign*4.35,.31,4.63,.063,metal,'#eeddb8')
    }
    if(e===7){
      for(let i=0;i<count+1;i++){
        girder(-3.03+i*6.06/count,.15,4.73,.47,[shadow,'#be341e','#e6af43'][i%3],shadow,(r.i%2)===1)
      }
      girder(-1.55,.26,4.48,.12,shadow,'#fffcce',!((r.i%2)===1))
    }
  }
  if(e===1||e===3||e===6){
    const cross=r.i%2===1;
    for(let i=0;i<=count+1;i++){
      const y=e===6?4.35:4.64;
      const pos=-4.62+9.24*i/(count+1);
      girder(pos,e===1?.24:.155,(5+y)/2,5-y,shadow,metal,cross);
      girder(pos,e===1?.32:.21,y,.09,metal,e===6?'#ffdeb0':trim,cross)
    }
    for(let s of [-1,1])girder(s*3.81,.13,4.34,.11,metal,shadow,!cross)
  }
  if(e===2||e===4||e===5||(e===9&&!section)){
    const N=[0,0,8,0,14,12,0,0,0,20][e];
    const hoop=(radius,y,k,h,N,phase=0)=>{
      for(let i=0;i<N;i++){
        const a=(i+.5)*2*PI/N+phase,span=radius*2*Math.tan(PI/N)+.004;
        const c=[x+radius*sin(a),y,z-radius*cos(a)],v=[0,h,0],u=[span*cos(a),0,span*sin(a)];
        plane(k,c,u,v,12);plane(k,c,u.map(b=>-b),v,12);
      }
    };
    const a=(r.i%4)*.21;
    const y=e===2?4.09:e===5?4.30:e===9?4.37:4.58;
    const radius=[0,0,2.1,0,3.73,1.54,0,0,0,2.57][e]+(r.i%3)*.32;
    hoop(radius,y,metal,.115,N,a);hoop(radius,y-.075,trim,.04,N,a);
    hoop(radius*.82,y+.24,trim,.052,N,a+.22);
    if(e===9)hoop(radius*.62,y-.3,'#76edf8',.055,N,a);
    for(let i=0;i<6;i++){
      const phi=i*PI/3+a;
      plane(metal,[x+radius*sin(phi),(y+5)/2,z-radius*cos(phi)],[.023*cos(phi),0,.023*sin(phi)],[0,5-y,0],12)
    }
    if(e===5||e===2)for(let i=0;i<8;i++){
      const phi=i*PI/4+a,rad=radius*.88;
      const y0=y-(i%2?.46:.2);
      block(rad*cos(phi),rad*sin(phi),y0,.097,.097,.55,e===5?'#fff1c1':'#ffce72',metal,trim,12)
    }
  }
  if(section===1||section===3){
    // A series of deep ribs forms a pitched vault. The peaked rooms alternate
    // with the observation rings and the gridded skylights.
    for(let i=0;i<6;i++){
      const Z=-4.42+i*1.76;
      const A=section===1?3.96:4.16;
      for(const side of [-1,1]){
        const end=side*5.28,start=side*(i%2&&section===3?.5:0);
        const C=[x+(end+start)*.5,(4.98+A)/2,z+Z];
        const U=[end-start,A-4.98,0];
        for(const q of [-1,1]){
          plane(metal,[C[0],C[1],C[2]+q*.094],U,[0,.15*side*q,0],11);
          plane(trim,[C[0],C[1]-.03,C[2]+q*.094],U,[0,.046*side*q,0],11)
        }
        plane(trim,C,U,[0,0,.193*side],11)
      }
    }
  }else if(section===2){
    for(let i=0;i<6;i++){
      const rad=1.5+.46*i,phi=.19*i;
      for(let j=0;j<6;j++){
        const a=phi+(j+.5)*PI/3;
        const c=[x+rad*sin(a),4.1+i*.152,z-rad*cos(a)];
        for(let s of [-1,1])plane(i%2?trim:'#e9ffda',c,[s*rad*1.157*cos(a),0,s*rad*1.157*sin(a)],[0,.063,0],12);
      }
    }
  }else if(e===8){
    for(let i=0;i<=count+3;i++){
      const j=-4.66+i*9.32/(count+3);
      const sw=r.i%2;
      girder(j,.22,4.76,.48,shadow,trim,sw);
      girder(j,.121,4.48,.081,trim,i%2?'#bcfcff':'#e3f0ff',sw)
    }
  }
  for(const [side,[dx,dz]] of sides.entries()){
    const gate=r.gates[side];
    const point=(l,h,d)=>[x-dz*l+(R-d)*dx,h,z+dx*l+(R-d)*dz];
    const face=(k,w,h,l,y,d,layer=2)=>plane(k,point(l,y,d),[-dz*w,0,dx*w],[0,h,0],layer);
    const edge=(k,w,h,l,y,d,sign,layer)=>plane(k,point(l,y,d),[dx*sign*w,0,dz*sign*w],[0,h,0],layer);
    for(const j of [-1,0,1]){
      const p=j?r.members[side+(j<0?0:4)]:null;
      const q=j*3.6;
      if(j===0&&gate){
        face(mat('gate'),3.606,H+.003,0,2.5,.15,3);
        face('@'+gate.next.code+'|'+(gate.next.row===r.row?gate.next.form.name:gate.next.row.ko),2.30,.445,0,4.207,.161,6);
        for(const s of [-1,1]){
          edge(mat('base'),.312,2.603,s*1.105,1.30,0,-s,4);
          edge(shadow,.306,H,s*1.80,2.5,0,s,3)
        }
        // Half the aperture belongs to each room. The two styles meet at the threshold.
        let top=[];
        if([0,6,7].includes(e))top=[[-1.11,2.56],[-1.11,3.70],[1.11,3.70],[1.11,2.56]];
        else if(e===8||e===9)top=[[-1.11,2.56],[-1.11,e===8?2.81:2.93],[-.47,3.74],[.47,3.74],[1.11,e===8?2.81:2.93],[1.11,2.56]];
        else{
          top.push([-1.11,2.56]);
          for(let i=0;i<=16;i++){
            const t=i/16,b=PI*t,s=1-t;
            if(e===2){
              const a=min(t,1-t)*2,d=1-a;
              top.push([(t>.5?1:-1)*(1.11*d*d*d+3*1.11*d*d*a+3*.397*d*a*a),5-(724*d**3+3*549*d*d*a+3*443*d*a*a+348*a**3)/300])
            }else if(e===4)top.push([(-333*s**3-3*522*s*s*t+3*522*s*t*t+333*t**3)/300,5-(910*s**3+540*s*s*t+540*s*t*t+910*t**3)/300]);
            else if(e===5)top.push([1.11*(-(s**3)-3*s*s*t+3*s*t*t+t**3),5-(548*s**3+969*s*s*t+969*s*t*t+548*t**3)/300]);
            else top.push([-1.11*cos(b),2.59+1.11*sin(b)])
          }
          top.push([1.11,2.56])
        }
        for(let j=1;j<top.length;j++){
          const [a,b]=top[j-1],[c,d]=top[j];
          plane(metal,point((a+c)/2,(b+d)/2,.074),[dx*.158,0,dz*.158],[-dz*(c-a),d-b,dx*(c-a)],4)
        }
        continue
      }
      if(!p){face(mat('view'),3.605,5.002,q,2.5,.0015);continue}
      face(mat('wall'),3.605,5.002,q,2.5,.0015,2);
      face(mat('frame'),2.10,2.70,q,2.44,.115,4);
      for(const s of [-1,1])edge(metal,.115,2.701,q+s*1.049,2.44,.057,s,3);
      face('!'+p.id+'-720',1.715,2.294,q,2.44,.129,5);
      face('$'+e+'|'+p.ko,1.29,.239,q,.913,.042,6)
    }
    const w=[.38,.29,.24,.38,.195,.26,.175,.16,.23,.13][e];
    for(const l of [-5.28,-1.8,1.8,5.28]){
      const a=abs(l)>5?.32:w;
      face(mat('pillar'),a,H,l,2.5,.207,7);
      for(const s of [-1,1])edge(shadow,.208,5,l+s*a*.498,2.5,.104,s,3);
      if(e===0||e===3||e===5){
        for(const j of [4.58,.38])face(tinted,a*1.31,.115,l,j,.23,7)
      }
    }
  }
  for(const b of r.seats){
    const {w,h}=b,X=b.x-x,Z=b.z-z;
    if(b.exhibit){
      floor('cast',b.x,.009,b.z,2.11,2.11,2);
      block(X,Z,.08,.91,.91,.16,shadow,metal);
      block(X,Z,.58,.694,.694,.93,mat('base'),shadow);
      block(X,Z,1.023,.812,.812,.067,metal,trim);
      block(X,Z,1.07,.762,.762,.041,shadow,tinted);
      for(let [a,b] of sides)plane('$'+e+'|'+r.form.name,[x+X+a*.351,.737,z+Z+b*.351],[b*.59,0,-a*.59],[0,.131,0],11);
    }else{
      floor('cast',b.x,.008,b.z,w*3.3,h*2.8,2);
      if([0,2,5,7,8,9].includes(e)){
        for(const s of [-1,1])block(X,Z+h*.69*s,.212,w*1.8,.186,.424,mat('base'),metal);
        block(X,Z,.499,w*2,h*2,.164,tinted,e===0?'#e4d3b3':mat('base'))
      }else{
        for(const d of [-1,1])for(const s of [-1,1])block(X+d*(w-.122),Z+s*(h-.14),.18,.12,.12,.36,'leg',metal);
        block(X,Z,.456,w*2,h*2,.245,'bench','leather')
      }
    }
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
        img.decoding='async';
        img.onload=async()=>{
          try{await img.decode()}catch{}
          if(!img.naturalWidth||this.assets.get(k)!==r)return;
          r.ready=true;this.request()
        };
        img.onerror=()=>{
          if(k.startsWith('!')&&k.endsWith('-720')&&this.assets.get(k)===r){
            img.onerror=null;img.src=url(k.replace(/-720$/,'-320'))
          }
        };
        img.src=url(k)
      }
    }
    r.seen=this.seq;
    if(!r.ready&&k.startsWith('!')&&k.endsWith('-720'))return this.resource(k.replace(/-720$/,'-120'));
    return r
  }
  showForm(r,cam,project,painter){
    const {stand:b,form}=r;
    const dx=b.x-cam.x,dy=1.71-cam.y,dz=b.z-cam.z,dist=hypot(dx,dz);
    if(dist<.2||dist>12)return;
    const c=project([dx,dy,dz]);
    if(c[2]<-.77||abs(c[0])>this.w*.5*c[2]/this.f+1.44)return;
    const a=Math.atan2(dx,-dz),pitch=Math.atan2(dy,dist);
    const u=project([1.38*cos(a),0,1.38*sin(a)]);
    const v=project([-1.38*sin(a)*sin(pitch),1.38*cos(pitch),1.38*cos(a)*sin(pitch)]);
    let res=this.sculpture;
    if(!res){
      const img=document.createElement('canvas');img.width=img.height=426;
      res=this.sculpture={k:'sculpture',img}
    }
    if(res.form!==form||abs(res.angle-a)>.017||abs(res.pitch-pitch)>.017){
      drawForm(res.img,form,.41-a,.32+pitch);
      painter.remove(res);res.texture=null;res.form=form;res.angle=a;res.pitch=pitch
    }
    painter.paint(res,{k:res.k},c,u,v)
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
        if(n>0&&s.layer>=10)continue;
        let k=s.k;
        if(k.startsWith('!')&&n>0)k=k.replace(/-720$/,'-120');
        if(n>=2&&k.startsWith('halls/'))k=k.endsWith('-gate')?'portico':k.endsWith('-ground')?'#342a22':k.endsWith('-roof')?'#302d2d':k.endsWith('-frame')?'#926038':'#504138';
        const res=this.resource(k);
        if(!res.ready)continue;
        painter.paint(res,s,c,u,v)
      }
    }
    this.showForm(room,cam,project,painter);
    painter.end?.();
    for(const [k,r] of this.assets)if((r.seen<this.seq-18||(this.assets.size>118&&r.seen<this.seq-2))&&this.assets.size>45){
      painter.remove(r);this.assets.delete(k)
    }
    for(const [r] of this.surfaces)if(!range.has(r))this.surfaces.delete(r);
  }
}
