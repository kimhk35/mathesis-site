// Compact static glTF profile for the eight single-mesh models in art/.
// No remote viewers or external buffers. This renderer loads only when the work is visible.
import * as T from '../../assets/vendor/three/three.module.min.js';

const vertex = `
varying vec2 vUv;
varying vec3 vN, vP;
void main(){
  vUv=uv;
  vN=normalize(normalMatrix*normal);
  vec4 p=modelViewMatrix*vec4(position,1.);
  vP=p.xyz;
  gl_Position=projectionMatrix*p;
}`;
const fragment = `
uniform sampler2D pigment, relief, minerals;
uniform vec3 rim;
uniform float exposure;
varying vec2 vUv;
varying vec3 vN,vP;
const float PI=3.141592654;
vec3 softbox(vec3 n, vec3 v, vec3 l, vec3 light, vec3 f0, vec3 base, float rough){
  vec3 h=normalize(l+v);
  float nv=max(.04,dot(n,v)),nl=max(dot(n,l),0.),nh=max(0.,dot(n,h));
  float a=rough*rough, a2=a*a, b=nh*nh*(a2-1.)+1.;
  float d=a2/(PI*b*b);
  float k=(rough+1.)*(rough+1.)*.125;
  float g=1./max(.001,4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));
  vec3 f=mix(f0,vec3(1.),pow(clamp(1.-dot(h,v),0.,1.),5.));
  return nl*light*(base/PI*(1.-f)+d*g*f);
}
void main(){
  vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
  vec3 dx=dFdx(vP),dy=dFdy(vP);
  vec2 sx=dFdx(vUv),sy=dFdy(vUv);
  vec3 px=cross(dy,n),py=cross(n,dx);
  vec3 t=px*sx.x+py*sy.x,b=px*sx.y+py*sy.y;
  float s=inversesqrt(max(1.e-22,max(dot(t,t),dot(b,b))));
  vec3 tex=texture2D(relief,vUv).xyz*2.-1.;
  n=normalize(mat3(t*s,b*s,n)*vec3(tex.xy*.64,tex.z));
  vec3 base=texture2D(pigment,vUv).rgb;
  vec3 mr=texture2D(minerals,vUv).rgb;
  float metal=clamp(mr.b,0.,1.)*.83,rough=clamp(mr.g,.31,.93);
  vec3 f0=mix(vec3(.044),base,metal);
  vec3 diffuse=base*(1.-metal);
  vec3 v=normalize(-vP);
  vec3 color=softbox(n,v,normalize(vec3(-.72,.94,.77)),vec3(3.4,2.94,2.54),f0,diffuse,rough);
  color+=softbox(n,v,normalize(vec3(.9,.23,.64)),vec3(1.12,1.31,1.55),f0,diffuse,rough+.06);
  color+=softbox(n,v,normalize(vec3(.6,1.,-.83)),rim*4.5,f0,diffuse,rough);
  vec3 r=reflect(-v,n);
  vec3 env=mix(vec3(.28,.22,.205),vec3(.67,.735,.85),smoothstep(-.6,.8,n.y));
  color+=env*(diffuse*.77+f0*.83);
  float panel=smoothstep(.46,.72,r.y)*(1.-smoothstep(.79,.96,r.y));
  color+=f0*(panel*1.3+smoothstep(.75,.96,-r.x)*.85);
  color+=rim*.5*pow(1.-max(dot(v,n),0.),3.);
  color*=exposure;
  color=color*(1.+color*.13)/(1.+color*.76);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`;
function decode(bytes) {
  const head=new DataView(bytes);
  if(head.getUint32(0,true)!==0x46546c67||head.getUint32(8,true)!==bytes.byteLength)throw Error('GLB header');
  const length=head.getUint32(12,true),base=28+length;
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
  const view=i=>base+(g.bufferViews[i].byteOffset||0);
  function attribute(i){
    const a=g.accessors[i],size={VEC3:3,VEC2:2,SCALAR:1}[a.type];
    const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    return new T.BufferAttribute(new Type(bytes,view(a.bufferView)+(a.byteOffset||0),size*a.count),size,!!a.normalized)
  }
  const geom=new T.BufferGeometry(),p=g.meshes[0].primitives[0];
  for(const [name,k] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']])geom.setAttribute(name,attribute(p.attributes[k]));
  geom.setIndex(attribute(p.indices));geom.center();
  const textures=g.images.map(img=>new Blob([new Uint8Array(bytes,view(img.bufferView),g.bufferViews[img.bufferView].byteLength)],{type:img.mimeType}));
  return {geom,textures}
}
async function texture(blob,i){
  const src=URL.createObjectURL(blob), pic=new Image();
  try{pic.src=src;await pic.decode()}finally{URL.revokeObjectURL(src)}
  const t=new T.Texture(pic);t.flipY=false;
  if(i===0)t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=2;t.needsUpdate=true;
  return t
}
export function studio(canvas){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL2');
  const renderer=new T.WebGLRenderer({context:gl,canvas,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  const camera=new T.PerspectiveCamera(25,1,.1,30),scene=new T.Scene();
  camera.position.z=4;
  let mesh=null,textures=[],frame=0,handle=null,dead=false,scale=1;
  function release(){
    if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
    textures.forEach(t=>t.dispose());textures=[];
  }
  async function load(item){
    handle?.abort();const request=handle=new AbortController();
    const response=await fetch(new URL('art/'+item.slug+'.glb',import.meta.url),{signal:request.signal});
    if(!response.ok)throw Error('Model '+response.status);
    const model=decode(await response.arrayBuffer());
    const maps=await Promise.all(model.textures.map(texture));
    if(dead||request!==handle){model.geom.dispose();maps.forEach(t=>t.dispose());return false}
    release();textures=maps;
    const material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment,uniforms:{
      pigment:{value:maps[0]},minerals:{value:maps[1]},relief:{value:maps[2]},rim:{value:new T.Color(item.accent)},exposure:{value:item.light||1}
    }});
    mesh=new T.Mesh(model.geom,material);scene.add(mesh);scale=item.pose[2];
    return true
  }
  function draw(w,h,yaw,pitch,zoom=1,overscan=1) {
    if(dead||!mesh||w<2||h<2)return;
    if(canvas.width!==w||canvas.height!==h||camera.zoom!==1/overscan){
      camera.zoom=1/overscan;
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    }
    mesh.rotation.set(pitch,yaw,0,'XYZ');
    mesh.scale.setScalar(Math.min(w/h,1)*zoom*scale);
    renderer.render(scene,camera);
  }
  return {load,draw,cancel:()=>handle?.abort(),dispose(){if(dead)return;dead=true;handle?.abort();release();renderer.dispose();renderer.forceContextLoss()}};
}
