// Perspective-correct scan conversion for browsers without a WebGL context.
// Clip before dividing by camera depth. Interpolate 1/z and UV/z in screen space.
const {min,max,ceil,round,abs}=Math;
export function raster(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  let width,height,buffer,pixels,depth,focal;
  const scratch=document.createElement('canvas'),brush=scratch.getContext('2d',{willReadFrequently:true});
  function material(res){
    if(res.pixels)return;
    const image=res.img,lim=res.k==='floor'?1500:res.k.startsWith('!')?760:1100;
    const scale=image?min(1,lim/max(image.width,image.height)):1;
    scratch.width=res.w=image?round(image.width*scale):1;
    scratch.height=res.h=image?round(image.height*scale):1;
    if(image)brush.drawImage(image,0,0,res.w,res.h);
    else{brush.fillStyle=res.k;brush.fillRect(0,0,1,1)}
    res.pixels=new Uint32Array(brush.getImageData(0,0,res.w,res.h).data.buffer)
  }
  const near=.036;
  function paint(res,s,c,u,v){
    const q=[];
    for(const [i,j] of [[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]])
      q.push([c[0]+i*u[0]+j*v[0],c[1]+i*u[1]+j*v[1],c[2]+i*u[2]+j*v[2],i+.5,.5-j]);
    let poly=[];
    for(let k=0;k<4;k++){
      const a=q[k],b=q[(k+1)%4],first=a[2]>=near;
      if(first)poly.push(a);
      if(first!==(b[2]>=near)){
        const f=(near-a[2])/(b[2]-a[2]);
        poly.push(a.map((x,i)=>x+(b[i]-x)*f))
      }
    }
    if(poly.length<3)return;
    const outline=[];
    let low=height,high=0,xmin=width,xmax=0;
    for(const p of poly){
      const z=1/p[2],x=width/2+p[0]*focal*z-.5,y=height/2-p[1]*focal*z-.5;
      outline.push([x,y,z,p[3]*z,p[4]*z]);low=min(low,y);high=max(high,y);xmin=min(xmin,x);xmax=max(xmax,x)
    }
    if(xmin>=width||xmax<0||high<0||low>=height)return;
    material(res);
    const data=res.pixels,w=res.w,h=res.h;
    const fade=min(1,max(.16,1.17-.021*c[2]));
    const opacity=round(256*fade);
    const left=new Float64Array(5),right=new Float64Array(5);
    for(let row=ceil(max(0,low)),stop=min(ceil(high),height);row<stop;row++){
      let count=0;
      for(let k=0;k<outline.length;k++){
        const a=outline[k],b=outline[(k+1)%outline.length];
        if((a[1]>row)===(b[1]>row))continue;
        const f=(row-a[1])/(b[1]-a[1]),p=count===0?left:right;
        for(let j=0;j<5;j++)p[j]=a[j]+(b[j]-a[j])*f;
        if(++count===2)break
      }
      if(count<2)continue;
      const l=left[0]<right[0]?left:right,r=l===left?right:left;
      const a=max(0,ceil(l[0])),b=min(width,ceil(r[0]));if(a>=b)continue;
      const k=1/(r[0]-l[0]),dx=a-l[0],iz=(r[2]-l[2])*k,iu=(r[3]-l[3])*k,iv=(r[4]-l[4])*k;
      let z=l[2]+dx*iz,U=l[3]+dx*iu,V=l[4]+dx*iv;
      const end=row*width+b;
      for(let i=row*width+a;i<end;i++,z+=iz,U+=iu,V+=iv){
        if(depth[i]>z)continue;
        const scale=1/z,tx=min(w-1,max(0,U*w*scale|0)),ty=min(h-1,max(0,V*h*scale|0));
        const col=data[ty*w+tx],a=col>>>24;
        if(a<8)continue;
        if(a===255&&opacity===256)pixels[i]=col;
        else{
          const base=a===255?0xff151c22:pixels[i],alpha=a===255?opacity:a;
          const rb=(((col&0xff00ff)*alpha+(base&0xff00ff)*(256-alpha))>>>8)&0xff00ff;
          const g=(((col&0xff00)*alpha+(base&0xff00)*(256-alpha))>>>8)&0xff00;
          pixels[i]=0xff000000|rb|g
        }
        depth[i]=z
      }
    }
  }
  return {
    start(w,h,f){
      if(width!==canvas.width||height!==canvas.height){
        width=canvas.width;height=canvas.height;buffer=ctx.createImageData(width,height);
        pixels=new Uint32Array(buffer.data.buffer);depth=new Float32Array(width*height)
      }
      focal=width*f/w;pixels.fill(0xff151c22);depth.fill(0)
    },paint,
    end(){ctx.putImageData(buffer,0,0)},remove(res){res.pixels=null}
  }
}
