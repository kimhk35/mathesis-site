/* Original layered 2D entrance. Runtime and offline proofs share this compositor.
 * No WebGL, external libraries, or animation-owned requestAnimationFrame. */
(function(global){
'use strict';
const WIDTH=1672,HEIGHT=941,DURATION=12,PORTAL=Object.freeze({x:623,y:229,width:425,height:529});
const base=typeof document!=='undefined'?(document.currentScript?.src||document.baseURI):'';
const assetURL=name=>base?new URL('art/'+name,base).href:'art/'+name;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function frameAt(time,options={}){
 const t=clamp(time,0,DURATION),reduced=!!options.reducedMotion;
 const door=reduced?0:ease((t-.65)/4.65),push=reduced?0:ease((t-1.4)/7.2);
 return {time:t,door,scale:1+push*(options.portrait?.14:.38),light:door*(1-.6*ease((t-7)/3)),question:reduced?1:ease((t-2.9)/.6)*(1-ease((t-9.6)/.65)),invitation:ease((t-10.1)/.55)};
}
function cover(ctx,img,x,y,w,h){if(!img)return;const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return;const scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale;ctx.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h);}
// Each leaf is sliced into a trapezoid: a 2D projective illusion with a fixed
// outer hinge and receding inner edge. No 3D geometry or GPU context is used.
function leaf(ctx,lobby,right,open,lite){
 const half=PORTAL.width/2,sourceX=PORTAL.x+(right?half:0),hinge=PORTAL.x+(right?PORTAL.width:0),sign=right?-1:1;
 const projected=half*(1-.935*open),recede=PORTAL.height*.10*open,slices=lite?18:44;
 for(let i=0;i<slices;i++){const u=i/slices,v=(i+1)/slices,xa=hinge+sign*projected*u,xb=hinge+sign*projected*v,sx=right?sourceX+half*(1-v):sourceX+half*u,top=PORTAL.y+recede*(u+v)/2,hh=PORTAL.height-recede*(u+v);ctx.drawImage(lobby,sx,PORTAL.y,half/slices+.7,PORTAL.height,Math.min(xa,xb),top,Math.abs(xb-xa)+.65,hh);}
 ctx.fillStyle='rgba(0,8,9,'+(open*.27)+')';ctx.beginPath();ctx.moveTo(hinge,PORTAL.y);ctx.lineTo(hinge+sign*projected,PORTAL.y+recede);ctx.lineTo(hinge+sign*projected,PORTAL.y+PORTAL.height-recede);ctx.lineTo(hinge,PORTAL.y+PORTAL.height);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(221,164,83,'+(.35+.28*open)+')';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(hinge+sign*projected,PORTAL.y+recede);ctx.lineTo(hinge+sign*projected,PORTAL.y+PORTAL.height-recede);ctx.stroke();
}
function renderFrame(ctx,assets,time,width,height,options={}){
 const f=frameAt(time,{...options,portrait:width/height<1}),lobby=assets.lobby;
 ctx.clearRect(0,0,width,height);ctx.fillStyle='#06100f';ctx.fillRect(0,0,width,height);if(!lobby)return f;
 const fit=Math.max(width/WIDTH,height/HEIGHT),scale=fit*f.scale;
 ctx.save();ctx.translate(width/2,height*.5);ctx.scale(scale,scale);ctx.translate(-WIDTH/2,-HEIGHT*.5);ctx.drawImage(lobby,0,0,WIDTH,HEIGHT);
 if(f.door>.0001){
  ctx.save();ctx.beginPath();ctx.rect(PORTAL.x,PORTAL.y,PORTAL.width,PORTAL.height);ctx.clip();ctx.fillStyle='#08221e';ctx.fillRect(PORTAL.x,PORTAL.y,PORTAL.width,PORTAL.height);
  if(assets.chamber)cover(ctx,assets.chamber,PORTAL.x,PORTAL.y,PORTAL.width,PORTAL.height);
  const depth=ctx.createLinearGradient(PORTAL.x,0,PORTAL.x+PORTAL.width,0);depth.addColorStop(0,'#000d');depth.addColorStop(.15,'#0001');depth.addColorStop(.85,'#0001');depth.addColorStop(1,'#000d');ctx.fillStyle=depth;ctx.fillRect(PORTAL.x,PORTAL.y,PORTAL.width,PORTAL.height);
  leaf(ctx,lobby,false,f.door,options.lite);leaf(ctx,lobby,true,f.door,options.lite);ctx.restore();
  const cx=PORTAL.x+PORTAL.width/2,bottom=PORTAL.y+PORTAL.height,glow=ctx.createRadialGradient(cx,bottom,5,cx,bottom,470);glow.addColorStop(0,'rgba(253,207,132,'+(f.light*.22)+')');glow.addColorStop(1,'rgba(240,180,91,0)');ctx.fillStyle=glow;ctx.fillRect(160,400,1350,HEIGHT-400);
  if(!options.lite&&!options.reducedMotion){for(let i=0;i<24;i++){const x=WIDTH*.33+((i*91.7+time*(i%3+2))%565),y=HEIGHT*.25+((i*73.13-time*9+2000)%510);ctx.globalAlpha=(.16+.18*Math.sin(i+time))*f.door;ctx.fillStyle='#ffe2a9';ctx.beginPath();ctx.arc(x,y,i%3?.75:1.15,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
 }
 ctx.restore();const shade=ctx.createLinearGradient(0,0,0,height);shade.addColorStop(0,'rgba(1,8,8,.68)');shade.addColorStop(.25,'rgba(1,8,8,.03)');shade.addColorStop(.65,'rgba(1,8,8,.02)');shade.addColorStop(1,'rgba(1,8,8,.79)');ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);return f;
}
function create(canvas,options={}){
 if(!canvas?.getContext)throw Error('Canvas required');const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas 2D unavailable');
 const assets={},images=[],lite=!!options.lite;let disposed=false,time=0,frames=0,ready=false,width=0,height=0,error=null,lastSettings={};
 function resize(){if(disposed)return;const rect=canvas.getBoundingClientRect?.(),w=Math.max(1,rect?.width||canvas.clientWidth||1280),h=Math.max(1,rect?.height||canvas.clientHeight||720),ratio=Math.min(global.devicePixelRatio||1,lite?1:1.5,Math.sqrt((lite?520000:1500000)/(w*h)));width=Math.round(w*ratio);height=Math.round(h*ratio);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;}
 function render(t,settings={}){if(disposed)return;time=clamp(t,0,DURATION);lastSettings=settings;resize();renderFrame(ctx,assets,time,width,height,{lite,...settings});frames++;}
 function load(name,file){const image=new global.Image();images.push(image);image.onload=()=>{if(disposed)return;assets[name]=image;if(name==='lobby'){ready=true;options.onReady?.();}render(time,lastSettings);};image.onerror=()=>{if(disposed)return;error=name;if(name==='lobby')options.onError?.();};image.src=assetURL(file);}
 load('lobby','grand-lobby.webp');load('chamber','question-chamber.webp');
 function dispose(){if(disposed)return;disposed=true;images.forEach(img=>{img.onload=null;img.onerror=null;});canvas.width=1;canvas.height=1;}
 return Object.freeze({render,resize,dispose,getInfo:()=>({renderer:'Layered Canvas 2D cinematic entrance',ready,error,width,height,time,frames,lite,disposed})});
}
const api=Object.freeze({create,duration:DURATION,frameAt,renderFrame,geometry:Object.freeze({width:WIDTH,height:HEIGHT,portal:PORTAL})});global.ParadoxLabScene=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
