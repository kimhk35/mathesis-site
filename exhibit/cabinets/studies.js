// The schematics are independent of the artists' impressions. Only numeric values and
// authored captions go into the generated SVG.
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const line=(x,y,u,v,c='muted',w=1.6)=>'<path class="'+c+'" stroke-width="'+w+'" d="M'+x+' '+y+' L'+u+' '+v+'"/>';
const dot=(x,y,r,c='mark')=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const text=(x,y,v,c='')=>'<text x="'+x+'" y="'+y+'" class="'+c+'">'+v+'</text>';
const box=(x,y,w,h,c='muted',r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="'+c+'" rx="'+r+'"/>';
const rad=Math.PI/180;
function diagram(i,n,t){
 let s='',out='';
 switch(i){
 case 0:{
   const length=1/Math.tan(n*rad),x=147+68*length,sx=147-105*Math.cos(n*rad),sy=144-105*Math.sin(n*rad);
   s=line(18,144,372,144)+line(147,144,147,76,'lit',5)+line(147,144,x,144,'blue',6)+line(147-60*Math.cos(n*rad),76-60*Math.sin(n*rad),x,144,'lit')+
     line(sx,sy,147,144,'muted')+dot(sx,sy,10)+range(12,j=>{const a=j*Math.PI/6;return line(sx+Math.cos(a)*14,sy+Math.sin(a)*14,sx+Math.cos(a)*18,sy+Math.sin(a)*18,'lit')})+
     text(127,111,'1 m')+text(249,55,n+'°','big')+text((x+147)/2+10,168,length.toFixed(2)+' m','ice');
   out=t('그림자 길이 약 ','Shadow length ≈ ')+length.toFixed(2)+' m';break
 }
 case 1:{
   s=box(90,9,200,160,'muted',9)+line(91,73,289,73,'lit',4);
   for(let j=0;j<2;j++){
     const v=j?n%10:Math.floor(n/10),x=144+j*92;
     const bead=(y,on)=>'<path class="'+(on?'gem':'cold')+'" d="M'+(x-28)+' '+y+' l11 -7 h34 l11 7 -11 7 h-34 Z"/>';
     s+=line(x,12,x,166)+bead(v>=5?60:26,v>=5);
     s+=range(4,k=>bead(k*16+(k<v%5?86:109),k<v%5));
     s+=text(j?332:48,79,j?t('일','1s'):t('십','10s'))+text(j?332:48,111,v,'big')
   }
   out='10 × '+Math.floor(n/10)+' + '+(n%10)+' = '+n;break
 }
 case 2:{
   const a=n*rad,c=Math.cos(a),b=Math.sin(a);
   s=line(34,153,364,153)+line(121,153,121,8)+
     '<path class="muted" d="M121 28 A125 125 0 0 1 246 153"/>'+
     range(19,j=>{let a=j*Math.PI/36,u=Math.cos(a),v=Math.sin(a);return line(121+u*(j%3?118:111),153-v*(j%3?118:111),121+125*u,153-125*v,'lit')})+
     '<path class="wash" d="M121 153h70 A70 70 0 0 0 '+(121+70*c)+' '+(153-70*b)+'Z"/>'+
     line(121,153,121+c*135,153-b*135,'lit',2.5)+dot(121,153,5)+
     '<path class="mark" transform="translate('+(121+135*c)+' '+(153-135*b)+')" d="M0 -11L3 -3 11 0 3 3 0 11 -3 3 -11 0 -3 -3Z"/>'+
     text(306,171,t('지평선','Horizon'))+text(74,22,t('천정','Zenith'))+text(307,79,n+'°','big');
   out=t('고도 ','Altitude ')+n+'°   +   '+t('천정거리 ','zenith distance ')+(90-n)+'°  =  90°';break
 }
 case 3:{
   const l=n/10,cos=(25-l*l)/24,angle=Math.acos(cos),x=166+84*cos,y=136-84*Math.sin(angle);
   s='<path class="wash" d="M166 136L278 136L'+x+' '+y+' Z"/>'+line(166,136,278,136,'lit',2)+line(166,136,x,y,'lit',2)+line(x,y,278,136,'blue',2.5)+
    dot(166,136,4)+dot(278,136,4)+dot(x,y,4)+text(222,158,'4')+text((x+166)/2-20,(y+136)/2,'3')+text((x+278)/2+13,(y+136)/2-8,l.toFixed(1),'ice')+
    text(x,Math.max(18,y-13),(angle/rad).toFixed(1)+'°','big');
   if(n===50)s+='<path class="lit" d="M166 120h16v16"/>';
   out='3² + 4²  '+(n===50?'=':n<50?'>':'<')+'  '+l.toFixed(1)+'²     '+(n===50?t('직각','Right angle'):n<50?t('예각','Acute angle'):t('둔각','Obtuse angle'));break
 }
 case 4:{
   const a=Math.floor(n/60),b=n%60;
   s=box(16,34,153,124)+box(181,34,186,124)+text(93,23,t('60의 자리','Sixties'))+text(274,23,t('1의 자리','Units'));
   for(let j=0;j<2;j++){
     const v=j?b:a,x=j?203:50;
     if(!v)s+=text(j?274:93,101,'0','big');
     s+=range(Math.floor(v/10),k=>'<path class="mark" transform="translate('+(x+k*29)+' 56)" d="M0 8L19 -2 14 8 19 18Z"/>')+
       range(v%10,k=>'<path class="mark" transform="translate('+(x+(k%5)*23)+' '+(87+29*Math.floor(k/5))+')" d="M0 0H14L7 22Z"/>')
   }
   out=a+' × 60 + '+b+' = '+n;break
 }
 case 5:{
   const counts=[3-n,2+(n>0),1+(n>1),4+(n>2)];
   s=box(8,45,364,94,'wash',28)+range(4,j=>{
     const x=55+90*j,v=counts[j];
     return dot(x,91,36,'muted')+text(x,162,v)+range(v,k=>dot(x+18*Math.cos(2*Math.PI*k/v),91+18*Math.sin(2*Math.PI*k/v),6,j&&j<=n&&k===v-1?'aqua':'mark'))+
       (j>0&&j<=n?'<path class="blue" d="M'+(x-90)+' 41 q45 -53 90 0l-12 -4m12 4-2 -13"/>':'')
   });
   out=counts.join(' + ')+' = 10';break
 }
 case 6:{
   const a=Math.floor(n/20),b=n%20;
   const maya=(v,y)=>{
    const dy=y+(Math.floor(v/5)+(v%5?1:0))*8-4;
    return v?range(Math.floor(v/5),j=>box(136,dy-16*j-7,108,10,'mark',5))+
      range(v%5,k=>dot(190+(k-(v%5-1)/2)*23,dy-16*Math.floor(v/5)-2,6,'mark')):
      '<g class="lit" transform="translate(190 '+y+')"><ellipse rx="32" ry="13"/><path d="M-30 -4Q0 6 30 -4M-16 -10L-8 11M0 -12V12M16 -10L8 11"/></g>'
   };
   s=maya(a,42)+maya(b,131)+line(91,85,286,85)+text(60,48,'× 20')+text(60,138,'× 1')+text(314,48,a,'big')+text(314,138,b,'big');
   out=a+' × 20 + '+b+' = '+n;break
 }
 case 7:{
   // A to E via one or two edges per move. n selects the destination.
   const count=[1,1,2,3,5,8],x=k=>30+k*64;
   s=range(5,j=>line(x(j),85,x(j+1),85,j<n?'lit':'muted',2))+
     range(4,j=>'<path class="'+(j+2<=n?'blue':'muted')+'" d="M'+x(j)+' 85 Q'+x(j+1)+' '+(j%2?201:-31)+' '+x(j+2)+' 85"/>')+
     range(6,j=>dot(x(j),85,16,j===n?'marked':'node')+text(x(j),90,'ABCDEF'[j],'label')+text(x(j),171,j<=n?count[j]:'–',j===n?'ice':''));
   out='A → '+'ABCDEF'[n]+'    '+(n>=2?count[n-2]+' + '+count[n-1]+' = ':'')+count[n]+t('가지',' paths'); break
 }
 }
 return [s,out]
}
const studies=[
 ['해의 고도','Solar altitude',20,80,45,'높이가 1 m인 막대의 그림자도 1 m가 되는 각도를 찾아보세요.','Find the angle at which a vertical one metre rod casts a one metre shadow.'],
 ['주판에 놓을 수','Number',0,99,27,'가운데 막대에 붙은 윗알은 5입니다. 아랫알은 한 알에 1입니다. 49에서 50으로 넘어가 보세요.','Each upper bead at the bar counts as five. Each lower bead at the bar counts as one. Try moving from 49 to 50.'],
 ['별의 고도','Star altitude',5,85,35,'지평선에서 별까지 잰 각과 머리 위 천정에서 별까지 잰 각의 합을 확인해 보세요.','Compare the angle above the horizon with the angle from the zenith. What is their sum?'],
 ['맞은편 변의 길이','Opposite side',30,65,42,'길이가 3과 4인 두 변 사이의 각이 직각이 되도록 나머지 변을 조절해 보세요.','Adjust the third side until the sides of length 3 and 4 form a right angle.'],
 ['십진법으로 쓴 수','Number in base ten',1,239,73,'옆으로 누운 쐐기는 10을 뜻합니다. 세로 쐐기는 1입니다. 59에서 하나를 더해 보세요.','Each sideways wedge stands for ten. Each upright wedge stands for one. Add one to 59.'],
 ['옮긴 씨앗','Seeds moved',0,3,1,'왼쪽 첫 칸에서 꺼낸 씨앗 세 알을 오른쪽으로 하나씩 놓아 보세요. 전체 합은 어떻게 될까요?','Move the three seeds from the left pit into the next three pits. What happens to the total?'],
 ['십진법으로 쓴 수','Number in base ten',0,399,43,'점은 1을 뜻하고 막대는 5를 뜻합니다. 19에서 하나를 더하면 조개 모양은 어느 자리에 나타날까요?','A dot is one and a bar is five. When you add one to 19 where does the zero shell appear?'],
 ['도착 지점','Destination',1,5,4,'A에서 출발해 오른쪽으로 한 칸 또는 두 칸씩 갑니다. 도착 직전의 두 지점에서 오는 길의 수를 더해 보세요.','Move one or two steps to the right from A. Add the route counts from the two points just before the destination.']
];
export function study(i,host,t){
 const [ko,en,min,max,n,guide,enGuide]=studies[i];
 const title=t(ko,en);
 host.innerHTML='<p>'+t(guide,enGuide)+'</p><svg class="diagram" role="img" viewBox="0 0 380 180"></svg><output aria-live="polite"></output><label><span>'+title+'</span><b></b></label><div class="adjust"><button type="button" aria-label="'+t('줄이기','Decrease')+'">−</button><input type="range" aria-label="'+title+'" min="'+min+'" max="'+max+'" value="'+n+'"><button type="button" aria-label="'+t('늘리기','Increase')+'">+</button></div>';
 const slider=host.querySelector('input'),svg=host.querySelector('svg'),reading=host.querySelector('output'),tag=host.querySelector('b');
 function paint(){
   const v=+slider.value,[drawing,msg]=diagram(i,v,t);
   svg.innerHTML=drawing;
   tag.textContent=i===7?'ABCDEF'[v]:i===3?(v/10).toFixed(1):v+([0,2].includes(i)?'°':'');
   slider.setAttribute('aria-valuetext',tag.textContent);svg.setAttribute('aria-label',title+' '+tag.textContent+'   '+msg);
   reading.textContent=msg;
   slider.previousElementSibling.disabled=v===min;slider.nextElementSibling.disabled=v===max
 }
 slider.oninput=paint;
 slider.previousElementSibling.onclick=()=>{slider.stepDown();paint()};
 slider.nextElementSibling.onclick=()=>{slider.stepUp();paint()};paint()
}
