/* Modern CONCEPT03 renderer updated after workspace loss.
 * Original API and approved geometry/camera design retained; not recovered original bytes.
 * Dependency-free WebGL2. Caller owns animation clock and requestAnimationFrame.
 */
(function(global){'use strict';
const STRIDE=24,OPEN=105*Math.PI/180,SHADOW=global.matchMedia?.('(pointer: coarse)').matches?1024:2048;
const keys=[
 {t:0,p:[-6,-20,5.1],q:[-1,1,4.5]},
 {t:2.3,p:[-5.5,-19,5],q:[-.7,2,4.4]},
 {t:6,p:[-1.2,-9,3.8],q:[0,10,3.6]},
 {t:10,p:[0,1.6,3.2],q:[0,19,3.9]},
 {t:12,p:[0,3.3,3.2],q:[0,19,4]}];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const n=Math.hypot(...a);if(n<1e-12)throw Error('Degenerate view vector');return a.map(v=>v/n)};
function lookAt(eye,target){const z=unit(sub(eye,target)),x=unit(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function mul(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let n=0;for(let k=0;k<4;k++)n+=a[k*4+r]*b[c*4+k];out[c*4+r]=n}return out}
function perspective(aspect){const near=.08,far=150,sx=1.5,sy=sx*aspect;return new Float32Array([sx,0,0,0,0,sy,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
function cameraAt(t){t=clamp(t,0,12);let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;const a=keys[i],b=keys[i+1],u=smooth((t-a.t)/(b.t-a.t));return {position:a.p.map((v,k)=>v+(b.p[k]-v)*u),target:a.q.map((v,k)=>v+(b.q[k]-v)*u)}}
function doorAngle(t){return OPEN*smooth((t-2.8)/4.2)}
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
uniform mat4 uVP,uLightVP;
uniform float uSide,uAngle;
out vec3 vPosition,vNormal;
out vec4 vShadow;
void main(){float a=uSide*uAngle,c=cos(a),s=sin(a);mat3 R=mat3(c,s,0.,-s,c,0.,0.,0.,1.);vec3 h=vec3(uSide*3.,0.,0.);vPosition=h+R*(aPosition-h);vNormal=R*aNormal;vShadow=uLightVP*vec4(vPosition,1.);gl_Position=uVP*vec4(vPosition,1.);}`;
const fragment=`#version 300 es
precision highp float;
in vec3 vPosition,vNormal;in vec4 vShadow;
uniform vec3 uCamera,uColor;
uniform float uMetal,uRough,uEmission;
uniform int uMaterialType;
uniform bool uHasShadow;
uniform vec2 uResolution;
uniform sampler2D uShadow;
out vec4 fragColor;
const float PI=3.141592653589793;
const vec3 lights[10]=vec3[10](vec3(-6,-10,10),vec3(10,-6,7),vec3(0,-3.5,8),vec3(0,4,7.4),vec3(0,9,7.4),vec3(0,14,7.4),vec3(-6,16,7),vec3(6,16,7),vec3(0,17,6),vec3(0,1,6));
const vec3 lightColors[10]=vec3[10](vec3(.82,.91,1),vec3(.35,.65,1),vec3(.8,.91,1),vec3(.78,.88,1),vec3(.78,.88,1),vec3(.78,.88,1),vec3(.75,.87,1),vec3(.35,.65,1),vec3(.55,.7,1),vec3(.82,.91,1));
const float power[10]=float[10](500.,350.,120.,45.,45.,50.,90.,85.,45.,30.);
const float radius[10]=float[10](4.,3.5,2.5,2.,2.,2.,1.,1.,2.,1.);
vec3 fresnel(float v,vec3 f0){return f0+(1.-f0)*pow(clamp(1.-v,0.,1.),5.);}
float ggx(float ndh,float r){float a=r*r,a2=a*a,d=ndh*ndh*(a2-1.)+1.;return a2/max(PI*d*d,.00001);}
float smith(float ndv,float ndl,float r){float k=(r+1.)*(r+1.)/8.;return ndv/max(ndv*(1.-k)+k,.0001)*ndl/max(ndl*(1.-k)+k,.0001);}
float shadow(vec3 n,vec3 l){if(!uHasShadow)return 1.;vec3 p=vShadow.xyz/vShadow.w*.5+.5;if(any(lessThanEqual(p,vec3(0)))||any(greaterThanEqual(p,vec3(1))))return 1.;float bias=max(.00010,.00065*(1.-max(dot(n,l),0.)));vec2 texel=1./vec2(textureSize(uShadow,0));float result=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)result+=p.z-bias<=texture(uShadow,p.xy+vec2(x,y)*texel*1.2).r?1.:0.;return result/9.;}
vec3 environment(vec3 d,float rough){float sky=smoothstep(-.3,.65,d.z);vec3 c=mix(vec3(.022,.018,.017),vec3(.085,.112,.17),sky);float gloss=mix(85.,3.,rough);float warm=pow(max(dot(d,normalize(vec3(-4,-7,5))),0.),gloss),cool=pow(max(dot(d,normalize(vec3(6,-4,3))),0.),gloss),top=pow(max(dot(d,normalize(vec3(0,.6,1))),0.),gloss*.55);return c+vec3(.82,.91,1)*warm*1.5+vec3(.3,.48,1)*cool*.8+vec3(.65,.82,1)*top*.6;}
float erfApprox(float x){float t=1./(1.+.3275911*abs(x));float p=(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t;return sign(x)*(1.-p*exp(-x*x));}
float shaft(vec3 ray,float len,vec3 center,vec3 axis,float radialSigma,float axialSigma){vec3 o=uCamera-center;float radial=1./(radialSigma*radialSigma),aniso=1./(axialSigma*axialSigma)-radial,ar=dot(ray,axis),ao=dot(o,axis);float a=radial+aniso*ar*ar,b=dot(o,ray)*radial+aniso*ao*ar,c=dot(o,o)*radial+aniso*ao*ao,disc=b*b-a*(c-9.);if(disc<=0.)return 0.;float root=sqrt(disc),enter=max(0.,(-b-root)/a),leave=min(len,(-b+root)/a);if(leave<=enter)return 0.;float k=sqrt(a*.5),peak=exp(-.5*max(c-b*b/a,0.));return max(sqrt(PI/(2.*a))*peak*(erfApprox(k*(leave+b/a))-erfApprox(k*(enter+b/a))),0.);}
vec3 atmosphere(vec3 ray,float len){vec3 c=vec3(0.);c+=vec3(.8,.91,1)*.11*shaft(ray,len,vec3(-1.75,16.7,4.15),normalize(vec3(6.1,-1,-6.7)),.28,1.52);c+=vec3(.4,.62,1)*.12*shaft(ray,len,vec3(1.75,16.7,4.15),normalize(vec3(-6.1,-1,-6.7)),.28,1.52);for(int s=-1;s<=1;s+=2)c+=vec3(.45,.75,1)*.045*shaft(ray,len,vec3(float(s)*4.55,-1.95,3.8),vec3(0,0,1),.25,1.5);return min(c,vec3(.22));}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 srgb(vec3 v){return mix(v*12.92,1.055*pow(max(v,vec3(0)),vec3(1./2.4))-.055,step(vec3(.0031308),v));}
void main(){float nn=dot(vNormal,vNormal);vec3 fallback=cross(dFdx(vPosition),dFdy(vPosition));float fl=length(fallback);vec3 n=nn>.000001?vNormal*inversesqrt(nn):(fl>.000001?fallback/fl:vec3(0,0,1));if(!gl_FrontFacing&&nn>.000001)n=-n;vec3 V=normalize(uCamera-vPosition);float ndv=max(dot(n,V),.001),rough=clamp(uRough,.12,.95);vec3 base=uColor;
if(uMaterialType==1){float v=sin(vPosition.x*1.55+vPosition.y*.72+sin(vPosition.y*.63)*2.4+sin(vPosition.x*.48));base*=.92+.14*smoothstep(.55,.95,v);}
if(uMetal>.5){float footprint=max(fwidth(vPosition.z*80.),.0001);float grain=sin(vPosition.z*80.)*max(0.,1.-footprint);rough=clamp(rough+grain*.016,.12,.95);}
vec3 f0=mix(vec3(.04),base,uMetal),radiance=vec3(0.);
for(int i=0;i<10;i++){vec3 delta=lights[i]-vPosition;float d2=max(dot(delta,delta),.01);vec3 L=delta/sqrt(d2),H=normalize(L+V);float ndl=max(dot(n,L),0.),ndh=max(dot(n,H),0.),hdv=max(dot(H,V),0.);float ar=min(.9,sqrt(rough*rough+.20*radius[i]*radius[i]/d2));vec3 F=fresnel(hdv,f0),spec=ggx(ndh,ar)*smith(ndv,ndl,ar)*F/max(4.*ndv*ndl,.001),diffuse=(1.-F)*(1.-uMetal)*base/PI;float vis=i==0?shadow(n,L):1.;if(i<3&&vPosition.y>.6)vis*=mix(.12,1.,1.-smoothstep(2.8,4.7,abs(vPosition.x)))*exp(-max(vPosition.y-3.,0.)*.045);radiance+=(diffuse+spec)*lightColors[i]*power[i]/(d2+radius[i]*radius[i])*ndl*vis;}
vec3 refl=reflect(-V,n);radiance+=base*(1.-uMetal)*vec3(.060,.070,.093)*(.45+.55*max(n.z,0.));radiance+=environment(refl,rough)*fresnel(ndv,f0)*(1.-rough*.42);if(uMaterialType==2)radiance+=vec3(.055,.09,.16)*pow(1.-ndv,3.)*.16;radiance+=base*uEmission;float dist=length(uCamera-vPosition);radiance=mix(radiance,vec3(.018,.022,.032),1.-exp(-dist*.0018));radiance+=atmosphere(-V,dist);vec3 color=srgb(aces(radiance*1.16));vec2 screen=gl_FragCoord.xy/uResolution*2.-1.;color*=1.-smoothstep(.45,1.55,length(screen*vec2(.75,.95)))*.16;float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));fragColor=vec4(color+(dither-.5)/255.,1.);}`;
const shadowVertex=`#version 300 es
precision highp float;layout(location=0)in vec3 aPosition;uniform mat4 uLightVP;uniform float uSide,uAngle;void main(){float a=uAngle*uSide,c=cos(a),s=sin(a);mat3 R=mat3(c,s,0.,-s,c,0.,0.,0.,1.);vec3 h=vec3(3.*uSide,0.,0.);gl_Position=uLightVP*vec4(h+R*(aPosition-h),1.);}`;
const shadowFragment=`#version 300 es
precision highp float;void main(){}`;
function validate(buffer,metadata){if(!(buffer instanceof ArrayBuffer)||!buffer.byteLength||buffer.byteLength%STRIDE)throw Error('Invalid geometry buffer');const m=Array.isArray(metadata)?metadata:metadata&&metadata.groups;if(!Array.isArray(m)||!m.length)throw Error('Missing geometry groups');return m.map((g,i)=>{if(!Number.isInteger(g.count)||g.count<=0||g.count%3||!Number.isInteger(g.offset)||g.offset<0||g.offset%STRIDE||g.offset+g.count*STRIDE>buffer.byteLength||![-1,0,1].includes(g.door)||!Array.isArray(g.color)||g.color.length!==3||![...g.color,g.metal,g.rough,g.emission].every(Number.isFinite))throw Error('Invalid geometry group '+i);return {...g,first:g.offset/STRIDE,color:new Float32Array(g.color),metal:clamp(g.metal,0,1),rough:clamp(g.rough,.12,1),emission:Math.max(0,g.emission),materialType:/marble|stone|slate|concrete/i.test(g.name)?1:/velvet|fabric/i.test(g.name)?2:0}})}
function create(canvas,buffer,metadata){if(!canvas||typeof canvas.getContext!=='function')throw Error('Canvas required');const groups=validate(buffer,metadata);const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl)throw Error('WebGL 2 is unavailable');const resources={programs:[],buffers:[],arrays:[],textures:[],frames:[]};let disposed=false,width=0,height=0,lastTime=0,renderedFrames=0,lastShadow=null;
function compile(type,source){const s=gl.createShader(type);if(!s)throw Error('Shader allocation failed');gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error('Shader compilation: '+e)}return s}
function program(v,f){const vs=compile(gl.VERTEX_SHADER,v);let fs,p;try{fs=compile(gl.FRAGMENT_SHADER,f);p=gl.createProgram();if(!p)throw Error('Program allocation failed');resources.programs.push(p);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Program link: '+gl.getProgramInfoLog(p));return p}finally{gl.deleteShader(vs);if(fs)gl.deleteShader(fs)}}
const uniforms=(p,names)=>Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));
function dispose(){if(disposed)return;disposed=true;resources.programs.forEach(x=>gl.deleteProgram(x));resources.buffers.forEach(x=>gl.deleteBuffer(x));resources.arrays.forEach(x=>gl.deleteVertexArray(x));resources.textures.forEach(x=>gl.deleteTexture(x));resources.frames.forEach(x=>gl.deleteFramebuffer(x))}
try{const main=program(vertex,fragment),depth=program(shadowVertex,shadowFragment),u=uniforms(main,['uVP','uLightVP','uSide','uAngle','uCamera','uColor','uMetal','uRough','uEmission','uMaterialType','uHasShadow','uShadow','uResolution']),d=uniforms(depth,['uLightVP','uSide','uAngle']);const vbo=gl.createBuffer(),vao=gl.createVertexArray();if(!vbo||!vao)throw Error('Geometry allocation failed');resources.buffers.push(vbo);resources.arrays.push(vao);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,STRIDE,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,STRIDE,12);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE),maxRb=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),shadowSize=Math.min(SHADOW,maxTex),tex=gl.createTexture(),fb=gl.createFramebuffer();if(!tex||!fb)throw Error('Shadow allocation failed');resources.textures.push(tex);resources.frames.push(fb);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);const hasShadow=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);const lightVP=mul(ortho(-20,20,-18,18,.2,80),lookAt([-12,-20,23],[0,6,2]));
function resize(){if(disposed)return{width,height};const rect=canvas.getBoundingClientRect?.(),cw=Math.max(1,rect?.width||canvas.clientWidth||1920),ch=Math.max(1,rect?.height||canvas.clientHeight||1080);let ratio=clamp(Number(global.devicePixelRatio)||1,1,2);const a=cw/ch;if(cw>=960&&a>=1.6&&a<=1.9)ratio=Math.max(ratio,Math.min(2,1920/cw));let w=Math.round(cw*ratio),h=Math.round(ch*ratio);const scale=Math.min(1,Math.min(2560,maxRb)/w,Math.min(1440,maxRb)/h);w=Math.max(1,Math.round(w*scale));h=Math.max(1,Math.round(h*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}width=w;height=h;return{width,height}}
function render(t){if(disposed)throw Error('Renderer disposed');if(gl.isContextLost())throw Error('Graphics context lost');lastTime=clamp(Number.isFinite(t)?t:0,0,12);resize();const angle=doorAngle(lastTime),cam=cameraAt(lastTime),vp=mul(perspective(width/height),lookAt(cam.position,cam.target));gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);if(hasShadow&&(lastShadow===null||Math.abs(lastShadow-angle)>.000001)){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,shadowSize,shadowSize);gl.colorMask(false,false,false,false);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.3,2);gl.useProgram(depth);gl.uniformMatrix4fv(d.uLightVP,false,lightVP);gl.uniform1f(d.uAngle,angle);for(const g of groups){gl.uniform1f(d.uSide,g.door);gl.drawArrays(gl.TRIANGLES,g.first,g.count)}gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);lastShadow=angle}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);gl.clearColor(.018,.023,.036,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(main);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLightVP,false,lightVP);gl.uniform3fv(u.uCamera,cam.position);gl.uniform1f(u.uAngle,angle);gl.uniform2f(u.uResolution,width,height);gl.uniform1i(u.uHasShadow,hasShadow?1:0);gl.uniform1i(u.uShadow,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);for(const g of groups){gl.uniform1f(u.uSide,g.door);gl.uniform3fv(u.uColor,g.color);gl.uniform1f(u.uMetal,g.metal);gl.uniform1f(u.uRough,g.rough);gl.uniform1f(u.uEmission,g.emission);gl.uniform1i(u.uMaterialType,g.materialType);gl.drawArrays(gl.TRIANGLES,g.first,g.count)}gl.bindVertexArray(null);renderedFrames++}
function getInfo(){return{renderer:'WebGL2 modern CONCEPT03',provenance:'Regenerated renderer and geometry; not original recovered bytes',width,height,triangles:groups.reduce((n,g)=>n+g.count/3,0),materialGroups:groups.length,shadows:hasShadow,shadowResolution:hasShadow?shadowSize:0,antialias:!!gl.getContextAttributes()?.antialias,time:lastTime,duration:12,doorAngleDegrees:doorAngle(lastTime)*180/Math.PI,renderedFrames,contextLost:gl.isContextLost(),disposed}}
resize();return Object.freeze({render,resize,dispose,getInfo});}catch(e){dispose();throw e}}
global.MathesisScene=Object.freeze({create});
if(typeof module!=='undefined'&&module.exports)module.exports={create,_test:{cameraAt,doorAngle,lookAt,mul,perspective,ortho,vertex,fragment,shadowVertex,shadowFragment}};
})(typeof window!=='undefined'?window:globalThis);
