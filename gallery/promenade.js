import {museum,Interior} from './pavilion.js?v=eras4';
import {styles,drawForm} from './forms.js?v=eras4';

const {cos,sin,PI,atan2,hypot,abs,max,min,round}=Math;
const el=id=>document.getElementById('mw-'+id);
const clamp=(v,l,h)=>max(l,min(h,v));
const diff=a=>atan2(sin(a),cos(a));
const eye=2.04;
const course={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',
  KeyA:'left',KeyD:'right',ArrowLeft:'ccw',ArrowRight:'cw',KeyQ:'ccw',KeyE:'cw'};
const colors=styles.map(row=>row[1]);

export class Promenade{
  constructor(options){
    Object.assign(this,options);
    this.atlas=museum(options.eras);
    this.cam={x:0,y:eye,z:0,a:0,p:.061};
    this.visited=new Set();
    this.keys=new Set();this.joy=[0,0];this.clock=0;
    this.hud=this.hall.querySelector('.mw-hud');this.rail=this.hall.querySelector('.mw-rail');
    this.host=el('world');
    this.savedHint=this.stage.getAttribute('aria-label');
    this.onFrame=t=>this.frame(t);
    this.initEvents()
  }
  request(){
    if(this.active&&!this.pending)this.pending=requestAnimationFrame(this.onFrame)
  }
  start(id,code){
    this.active=true;this.hall.classList.add('mw-active');
    this.hud.hidden=this.rail.hidden=false;
    if(!this.engine){
      this.host.classList.add('mw-preparing');
      setTimeout(()=>this.host.classList.remove('mw-preparing'),4200);
      this.engine=new Interior(this.host,()=>this.request());
      this.observer=new ResizeObserver(()=>{if(this.active)this.engine.resize()});
      this.observer.observe(this.host)
    }
    this.engine.resize();
    this.stage.setAttribute('aria-label','자유 관람 공간');
    this.stage.setAttribute('aria-describedby','mw-intro');
    el('intro').textContent=matchMedia('(pointer:coarse)').matches||this.engine.w<760?'왼쪽 조이스틱으로 걷고 화면을 밀어 둘러보세요':'W A S D 키로 걷기　/　화면을 끌어 둘러보기　/　바닥을 눌러 이동';
    const item=this.atlas.art.get(id);
    const place=item?.room||this.atlas.cells.find(b=>b.code===code)||this.atlas.cells[0];
    this.enter(place,item,false);
    this.hall.dataset.renderer=this.engine.gl?'webgl':'canvas';
    this.request()
  }
  stop(){
    this.cancel();this.active=false;
    this.hall.classList.remove('mw-active');
    this.hud.hidden=this.rail.hidden=true;
    this.stage.setAttribute('aria-label',this.savedHint);
    this.stage.setAttribute('aria-describedby','pg-hint')
  }
  clearJoy(){this.joy=[0,0];this.stick=null;el('stick').querySelector('i').style.transform='none'}
  cancel(){
    this.keys.clear();this.clearJoy();this.drag=null;this.path=null;this.clock=0;this.cam.y=eye;this.request()
  }
  ready(){
    return this.active&&this.visible()&&!document.hidden&&!document.querySelector('dialog[open]')
  }
  quiet(){
    el('intro').classList.add('mw-away')
  }
  announce(s){
    const a=el('toast');a.textContent=s;a.classList.add('shown');clearTimeout(this.notice);
    this.notice=setTimeout(()=>a.classList.remove('shown'),1850)
  }
  writeLink(person){
    const u=new URL(location.href);u.hash='';
    for(const k of ['view','menu','portrait','era'])u.searchParams.delete(k);
    u.searchParams.set('walk',this.room.code);
    if(person)u.searchParams.set('portrait',person.id);
    try{history.replaceState(null,'',u)}catch{}
  }
  setRoom(room,signal=true){
    this.room=room;this.visited.add(room);this.hall.dataset.chamber=room.code;
    this.onRoom(room);
    el('object').querySelector('span').textContent=room.form.name;
    el('object').setAttribute('aria-label',room.form.name+' 조형물 돌려 보기');
    if(signal){this.announce(room.code+'　'+styles[room.color][0]);this.writeLink()}
  }
  enter(room,item=null,signal=true){
    this.cancel();this.setRoom(room,signal);
    const c=this.cam;
    c.x=room.x;c.z=room.z+(this.engine.w<650?4.27:3.38);c.a=0;c.p=.043;
    if(!room.gates[0]&&room.gates[2]){c.z=room.z-(this.engine.w<650?4.27:3.38);c.a=PI}
    const sign=Math.sign(room.stand.x-room.x);
    const lateral=this.engine.w<650?sign*1.67:sign*[0,-.32,.58,1.41,.05,.55,1.34,-.30,.09,.17][room.color];
    const offset=room.i&&this.engine.w>=650?sign*(room.i%3)*.41:0;
    if(this.passable(room.x+lateral+offset,c.z)){
      c.x=room.x+lateral+offset;
      c.a=atan2(room.x-c.x,c.z-room.z+(c.a===0?this.atlas.R:-this.atlas.R))
    }
    if(item){
      Object.assign(c,this.artPose(item));if(signal)this.writeLink(item.p)
    }
    this.request()
  }
  artPose(piece){
    let d=clamp(this.engine.f*3.72/this.engine.h,2.28,3.37);
    let x=piece.x-piece.nx*d,z=piece.z-piece.nz*d;
    // Stand clear of the upholstered seating even in a narrow side bay.
    while(!this.passable(x,z)&&d>1.36){d-=.12;x=piece.x-piece.nx*d;z=piece.z-piece.nz*d}
    return {x,z,a:piece.a,p:atan2(.40,d)}
  }
  passable(x,z){
    const room=this.atlas.locate(x,z);
    if(!room)return false;
    const a=x-room.x,b=z-room.z,R=this.atlas.R-.39;
    if(abs(a)>R&&(abs(b)>.78||!room.gates[a>0?1:3]))return false;
    if(abs(b)>R&&(abs(a)>.78||!room.gates[b>0?2:0]))return false;
    for(const s of room.seats)if(abs(x-s.x)<s.w+.23&&abs(z-s.z)<s.h+.23)return false;
    return true
  }
  step(x,z){
    const c=this.cam;if(this.passable(c.x+x,c.z))c.x+=x;
    if(this.passable(c.x,c.z+z))c.z+=z;
    const now=this.atlas.locate(c.x,c.z);
    if(now!==this.room)this.setRoom(now)
  }
  clear(a,b){
    const n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.055);
    for(let i=1;i<=n;i++)if(!this.passable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
    return true
  }
  // Shortest visible path in free space around plinths and seating and door jambs.
  route(end){
    const start={x:this.cam.x,z:this.cam.z};
    if(this.clear(start,end))return [end];
    const nodes=[start,end];
    const rooms=new Set([this.room,this.atlas.locate(end.x,end.z)]);
    for(const r of rooms){
      if(!r)return null;
      for(const s of r.seats)for(const i of [-1,1])for(const j of [-1,1])
        nodes.push({x:s.x+i*(s.w+.30),z:s.z+j*(s.h+.30)});
      r.gates.forEach(g=>{
        if(rooms.has(g.next)||hypot(start.x-g.x,start.z-g.z)<1.1)nodes.push({x:g.x-g.nx*.59,z:g.z-g.nz*.59})
      })
    }
    const seen=new Set();start.cost=0;
    while(true){
      let n;
      for(const q of nodes)if(!seen.has(q)&&q.cost!=null&&(!n||n.cost>q.cost))n=q;
      if(!n)return null;
      if(n===end)break;
      seen.add(n);
      for(const q of nodes){
        if(seen.has(q))continue;
        const len=n.cost+hypot(n.x-q.x,n.z-q.z);
        if(len<(q.cost??Infinity)&&this.clear(n,q)){q.from=n;q.cost=len}
      }
    }
    const path=[];for(let n=end;n!==start;n=n.from)path.unshift(n);
    return path
  }
  go(end,piece){
    this.cancel();this.quiet();
    if(!this.passable(end.x,end.z))return;
    const path=this.route(end);
    if(!path)return;
    const c=this.cam;
    if(this.reduced()){
      Object.assign(c,{x:end.x,z:end.z,a:end.a??c.a,p:end.p??c.p});
      const room=this.atlas.locate(end.x,end.z);
      if(room!==this.room)this.setRoom(room);
      this.writeLink(piece?.p)
    }else this.path={points:path,a:end.a??c.a,p:end.p??c.p,piece};
    this.request()
  }
  reveal(item){
    if(item.room!==this.room)this.enter(item.room,item);
    else this.go(this.artPose(item),item)
  }
  hit(X,Y){
    const {cam:c,room:r,engine:e}=this,ca=cos(c.a),sa=sin(c.a);
    const u=(X-e.w/2)/e.f,v=(e.h/2-Y)/e.f,w=cos(c.p)-v*sin(c.p);
    const dx=ca*u+sa*w,dz=sa*u-ca*w,dy=sin(c.p)+cos(c.p)*v;
    let wall=Infinity,side;
    for(let i=0;i<4;i++){
      const nx=[0,1,0,-1][i],nz=[-1,0,1,0][i],dot=dx*nx+dz*nz;
      if(dot<=1e-6)continue;
      const t=(this.atlas.R-(c.x-r.x)*nx-(c.z-r.z)*nz)/dot;
      if(t<wall){wall=t;side=i}
    }
    const x=c.x+dx*wall,z=c.z+dz*wall,y=c.y+dy*wall;
    const s=r.stand,t=((s.x-c.x)*dx+(s.z-c.z)*dz)/(dx*dx+dz*dz);
    if(t>0&&t<wall&&hypot(c.x+t*dx-s.x,c.z+t*dz-s.z)<.54&&c.y+t*dy>.01&&c.y+t*dy<2.32)return {form:r.form};
    const gate=r.gates[side];
    const offset=side%2?z-r.z:x-r.x;
    if(y>=0&&gate&&abs(offset)<1.66&&y<4.66)return {gate};
    for(const b of r.pieces){
      const dot=dx*b.nx+dz*b.nz;
      if(dot<=0)continue;
      const t=((b.x-c.x)*b.nx+(b.z-c.z)*b.nz)/dot;
      if(t<=0||t>wall)continue;
      if(abs(-b.nz*(c.x+t*dx-b.x)+b.nx*(c.z+t*dz-b.z))<1.13&&c.y+t*dy>.77&&c.y+t*dy<3.82)return {piece:b}
    }
    if(dy<0&&-c.y/dy<wall){
      const len=-c.y/dy;
      const target={x:c.x+dx*len,z:c.z+dz*len};
      if(this.passable(target.x,target.z))return {target}
    }
    return {}
  }
  action(hit){
    if(hit.form){this.inspect();return}
    const {piece:b,gate:g,target}=hit;
    if(g){
      this.go({x:g.x+g.nx*3.27,z:g.z+g.nz*3.27,a:g.a,p:.061});
    }else if(b){
      const d=hypot(b.x-this.cam.x,b.z-this.cam.z);
      if(d<3.81&&abs(diff(this.cam.a-b.a))<.55){this.cancel();this.hall.dataset.portrait=b.p.id;this.onRead(b.p)}
      else this.reveal(b)
    }else if(target)this.go(target);
    else this.map()
  }
  describe(){
    const {engine:e,cam:c,room:r}=this;
    const hit=this.hit(e.w/2,e.h/2),b=hit.piece,g=hit.gate;this.focus=b;this.hitNow=b||g||hit.form?hit:{};
    const id=hit.form?.name||b?.p.id||g?.next.code||r.code+'-';
    const near=b&&hypot(b.x-c.x,b.z-c.z)<3.81&&abs(diff(c.a-b.a))<.55;
    const token=id+Boolean(near);
    if(token===this.token)return;
    this.token=token;
    el('label').textContent=hit.form?'수학 조형물　/　'+r.code:b?'초상 갤러리　/　'+r.code:g?'다음 전시실　/　'+g.next.code:'자유 관람　/　'+r.code;
    el('name').textContent=hit.form?hit.form.name:b?b.p.ko:g?(g.next.row===r.row?g.next.form.name:g.next.row.ko):r.row.ko+' 전시실';
    el('open').querySelector('span').textContent=hit.form?'돌려 보기':b?(near?'작품 해설':'다가가기'):g?'문으로 이동':'평면도 열기';
    el('aim').classList.toggle('near',!!b||!!g||!!hit.form);
    if(b)this.hall.dataset.portrait=b.p.id;
    else delete this.hall.dataset.portrait
  }
  frame(t){
    this.pending=0;
    if(!this.active||!this.engine?.w)return;
    const dt=this.clock?clamp((t-this.clock)/1000,.002,.19):1/60;
    this.clock=t;
    const c=this.cam,k=this.keys;
    let moving=false;
    if(this.ready()){
      if(this.path){
        const route=this.path,pt=route.points[0],x=pt.x-c.x,z=pt.z-c.z,d=hypot(x,z);
        const step=min(4.38*dt,d);
        if(d>.0001){c.x+=x*step/d;c.z+=z*step/d;moving=true}
        if(step>=d)route.points.shift();
        const rt=1-Math.exp(-dt*6.3);
        c.a+=diff(route.a-c.a)*rt;c.p+=(route.p-c.p)*rt;
        const now=this.atlas.locate(c.x,c.z);if(now!==this.room)this.setRoom(now);
        if(!route.points.length){
          if(abs(diff(route.a-c.a))<.007&&abs(route.p-c.p)<.006){
            c.a=route.a;c.p=route.p;this.path=null;this.writeLink(route.piece?.p)
          }else route.points.push({x:c.x,z:c.z})
        }
      }else{
        const down=s=>Number(k.has(s));
        c.a+=(down('cw')-down('ccw'))*1.67*dt;
        const f=down('forward')-down('back')-this.joy[1],r=down('right')-down('left')+this.joy[0];
        if(hypot(f,r)>.025){
          const secs=(k.has('fast')?4.78:3.04)*dt/max(1,hypot(f,r));
          const steps=Math.ceil(secs/.06);
          for(let i=0;i<steps;i++)this.step((f*sin(c.a)+r*cos(c.a))*secs/steps,(-f*cos(c.a)+r*sin(c.a))*secs/steps);
          moving=true
        }
      }
    }
    c.y=eye+(moving&&!this.reduced() ? .014*sin(t*.011):0);
    c.a=diff(c.a);
    const changing=!!(moving||this.path||this.drag||k.size||this.stick);
    this.engine.quality(changing,dt);
    this.engine.draw(c,this.room,this.atlas);
    if(this.host.classList.contains('mw-preparing')&&
       ['ground','wall','frame'].every(s=>this.engine.assets.get('halls/'+this.room.color+(this.room.section&&s!=='frame'?'x'+this.room.section:'')+'-'+s)?.ready!==false))this.host.classList.remove('mw-preparing');
    this.radar();this.describe();
    if(this.ready()&&(this.path||k.size||this.stick||moving))this.request()
  }
  radar(){
    const canvas=el('radar'),g=canvas.getContext('2d'),c=this.cam;
    g.setTransform(1,0,0,1,144,144);g.clearRect(-144,-144,288,288);
    g.scale(10.5,10.5);
    const scale=10.8;
    for(const r of this.atlas.cells){
      if(abs(r.x-c.x)>20||abs(r.z-c.z)>20)continue;
      g.save();g.translate(r.x-c.x,r.z-c.z);
      g.fillStyle=r===this.room?colors[r.color]:'#343935';g.fillRect(-5.4,-5.4,scale,scale);
      for(let j=0;j<4;j++){
        g.fillStyle=r===this.room?'#f0d1a0':'#b5aa8d';
        g.fillRect(-5.4,-5.4,4.22,.22);g.fillRect(1.18,-5.4,4.22,.22);
        if(!r.gates[j])g.fillRect(-1.2,-5.4,2.4,.22);
        g.rotate(PI/2)
      }
      for(const b of r.pieces){g.fillStyle='#ffda86';g.fillRect((b.x-r.x)*.86-.175,(b.z-r.z)*.86-.175,.35,.35)}
      g.translate((r.stand.x-r.x)*.86,(r.stand.z-r.z)*.86);g.rotate(PI/4);
      g.fillStyle='#e3ffff';g.fillRect(-.36,-.36,.72,.72);
      g.restore()
    }
    g.rotate(c.a);
    g.fillStyle='#ffea9942';g.beginPath();g.moveTo(0,0);g.arc(0,0,6,-2.25,-.89);g.closePath();g.fill();
    g.beginPath();g.moveTo(0,-1.62);g.lineTo(1.05,1.08);g.lineTo(0,.64);g.lineTo(-1.05,1.08);g.closePath();
    g.fillStyle='#fff1be';g.fill();g.strokeStyle='#27160b';g.lineWidth=.15;g.stroke()
  }
  map(){
    this.cancel();this.quiet();
    const dlg=el('map'),plan=dlg.querySelector('.mw-plan'),list=document.createDocumentFragment();
    const show=r=>el('map-info').textContent=r.code+'　'+r.row.ko+'　/　'+r.form.name+'　/　초상 '+r.members.length+'점'+(r===this.room?'　현재 위치':'　이 방으로 이동');
    for(const r of this.atlas.cells){
      const b=document.createElement('button');
      b.type='button';b.dataset.code=r.code;b.style.gridColumn=r.gx+7;b.style.gridRow=10+r.gz;
      b.style.setProperty('--tint',colors[r.color]);b.textContent=r.code.slice(2);
      b.title=r.code+' '+r.row.ko+' '+r.form.name+' 초상 '+r.members.length+'점';b.setAttribute('aria-label',b.title);
      if(r===this.room)b.setAttribute('aria-current','location');else if(this.visited.has(r))b.classList.add('passed');
      for(const [i,s] of ['top','right','bottom','left'].entries())if(r.gates[i])b.classList.add('pass-'+s);
      b.onfocus=b.onmouseenter=()=>show(r);
      b.onclick=()=>{dlg.close();if(r!==this.room)this.enter(r);this.stage.focus({preventScroll:true})};
      list.append(b);
      if(r.i===0){
        const label=document.createElement('span');label.textContent=r.code.slice(0,2)+'　'+r.row.ko;
        label.style.gridColumn='14';label.style.gridRow=10+r.gz;list.append(label)
      }
    }
    plan.replaceChildren(list);show(this.room);dlg.showModal()
  }
  inspect(){
    this.cancel();this.quiet();
    const {form,code,color}=this.room;
    const dlg=el('study'),canvas=el('model'),toggle=el('turn');
    el('study-wing').textContent=code+'　/　'+styles[color][0];
    el('study-title').textContent=form.name;
    el('prompt').textContent=form.prompt;
    canvas.setAttribute('aria-label',form.name+' 회전 모형');
    dlg.style.setProperty('--tone',styles[color][1]);
    dlg.showModal();
    let angle=.54,tilt=.32,drag=null,animation=0,stamp=0,auto=false;
    const paint=()=>drawForm(canvas,form,angle,tilt,1.04);
    const tick=t=>{
      if(!auto||!dlg.open)return;
      if(!stamp||t-stamp>31){
        if(stamp)angle+=min(100,t-stamp)*.00051;
        stamp=t;paint()
      }
      animation=requestAnimationFrame(tick)
    };
    const spin=running=>{
      cancelAnimationFrame(animation);
      auto=running;stamp=0;
      toggle.textContent=auto?'회전 멈춤':'자동 회전';
      toggle.setAttribute('aria-pressed',String(auto));
      if(auto)animation=requestAnimationFrame(tick)
    };
    toggle.onclick=()=>spin(!auto);
    el('home').onclick=()=>{spin(false);angle=.54;tilt=.32;paint()};
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      spin(false);canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,angle,tilt,id:e.pointerId}
    };
    canvas.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const speed=5/canvas.clientWidth;
      angle=drag.angle+(e.clientX-drag.x)*speed;
      tilt=drag.tilt+(e.clientY-drag.y)*speed;
      paint()
    };
    canvas.onlostpointercapture=()=>{drag=null};
    dlg.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();spin(false);
      angle+=(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*.14;
      tilt+=(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*.14;
      paint()
    };
    dlg.onclose=()=>{spin(false);drag=null};
    paint();spin(!this.reduced())
  }
  initEvents(){
    const stick=el('stick'),stage=this.stage;
    const steer=e=>{
      if(this.stick!==e.pointerId)return;
      const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      const d=hypot(x,y),s=max(1,d/(r.width*.332));
      this.joy=[x/s/(r.width*.332),y/s/(r.width*.332)];
      stick.querySelector('i').style.transform='translate('+x/s+'px,'+y/s+'px)';
      this.request()
    };
    stick.onpointerdown=e=>{
      e.preventDefault();this.quiet();this.path=null;this.stick=e.pointerId;
      stick.setPointerCapture(e.pointerId);steer(e)
    };
    stick.onpointermove=steer;
    stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===this.stick){this.clearJoy();this.request()}};
    const coordinates=e=>{
      const b=stage.getBoundingClientRect();
      return [e.clientX-b.left,e.clientY-b.top]
    };
    stage.addEventListener('pointerdown',e=>{
      if(!this.active||e.target.closest('button,#mw-stick')||this.drag||e.button!==0)return;
      stage.focus({preventScroll:true});this.path=null;
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:this.cam.a,p:this.cam.p,moved:false};
      stage.setPointerCapture(e.pointerId)
    });
    stage.addEventListener('pointermove',e=>{
      if(!this.active||e.target.closest('#mw-stick'))return;
      const m=this.drag;
      if(!m){
        if(e.pointerType==='mouse'){
          const h=this.hit(...coordinates(e));stage.style.cursor=h.form||h.piece||h.gate?'pointer':h.target?'crosshair':'grab'
        }
        return
      }
      if(m.id!==e.pointerId)return;
      const dx=e.clientX-m.x,dy=e.clientY-m.y;
      if(!m.moved&&hypot(dx,dy)<4)return;
      this.quiet();m.moved=true;
      const speed=1.35/max(200,min(610,this.engine.w*.72));
      this.cam.a=m.a-dx*speed;this.cam.p=clamp(m.p+dy*speed*.74,-.84,.85);
      this.request()
    });
    stage.addEventListener('pointerup',e=>{
      if(this.drag?.id!==e.pointerId)return;
      const clicked=!this.drag.moved;this.drag=null;this.request();
      if(clicked){
        const h=this.hit(...coordinates(e));
        if(h.form||h.piece||h.gate||h.target)this.action(h)
      }
    });
    for(const event of ['pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{
      if(e.pointerId===this.drag?.id)this.drag=null
    });
    document.addEventListener('keydown',e=>{
      if(!this.ready()||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
      const value=course[e.code];
      if(value){
        this.keys.add(value);this.path=null;this.quiet();this.request();e.preventDefault()
      }else if(e.key==='Shift')this.keys.add('fast');
      else if(e.key==='Enter'&&(e.target===stage||e.target===document.body)){e.preventDefault();this.action(this.hitNow)}
      else if(e.code==='KeyM'){e.preventDefault();this.map()}
      else if(e.code==='Slash'){e.preventDefault();this.onFind()}
      else if(e.key==='Escape'){this.cancel();this.onEscape()}
    });
    document.addEventListener('keyup',e=>{
      if(this.keys.delete(e.key==='Shift'?'fast':course[e.code]))this.request()
    });
    window.addEventListener('blur',()=>this.cancel());
    document.addEventListener('visibilitychange',()=>this.cancel());
    el('open').onclick=()=>this.action(this.hitNow);
    el('compass').onclick=()=>this.map();
    el('switch').onclick=()=>this.onSwitch(this.focus?.p||this.room.members[0]);
    el('object').onclick=()=>this.inspect();
    el('tips').onclick=()=>{this.cancel();el('help').showModal()};
    for(const dialog of [el('help'),el('map'),el('study')]){
      dialog.addEventListener('click',e=>{if(e.target===dialog){
        const r=dialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
      }});
      dialog.addEventListener('close',()=>{this.stage.focus({preventScroll:true});this.request()})
    }
  }
}
