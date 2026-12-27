// Decorative metalwork. Different constructions for the eight display cases.
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const spin=(n,path,off=0)=>series(n,k=>'<path transform="rotate('+(360*k/n+off)+')" d="'+path+'"/>');
const ring=r=>'<circle r="'+r+'"/>';
export function engraving(i){
 const a=[
   ()=>ring(227)+ring(232)+ring(256)+spin(120,'M0 -232v6')+spin(24,'M0 -232v-13m-3 1 3 -4 3 4 -3 4Z')+
   '<ellipse rx="313" ry="111" transform="rotate(-29)"/><ellipse rx="296" ry="97" transform="rotate(37)"/>'+
   series(7,j=>'<circle cx="'+[-246,-208,-164,-117,-104,-65,-50][j]+'" cy="'+[-88,-107,-90,-138,-167,-180,-147][j]+'" r="2.7" fill="currentColor"/>'),
   ()=>ring(228)+ring(235)+series(2,j=>'<g transform="translate('+(j?-286:286)+' 0)">'+
    series(9,k=>'<path transform="translate(0 '+(k-4)*60+')" d="M-30 -30h60v60h-60Z M-20 -20h40v40h-40Z M0 -30v60 M-30 0h60"/>')+'</g>')+
    '<path d="M-264 170Q-175 150 -140 170T0 170T155 170T268 174 M-264 180Q-175 160 -140 180T0 180T155 180T268 184"/>',
   ()=>spin(8,'M0 -265L101 -165 0 -188 -101 -165Z M0 -252 L72 -181 M0 -252 L-72 -181')+
     spin(8,'M0 -238L93 -181 0 -135 -93 -181Z M0 -219L62 -181 0 -151 -62 -181Z',22.5)+ring(243)+ring(248),
   ()=>spin(16,'M0 -253 Q85 -178 0 -146Q-85 -178 0 -253Z M0 -233Q60 -179 0 -163Q-60 -179 0 -233Z')+
     spin(16,'M0 -242Q40 -204 0 -193Q-40 -204 0 -242Z',11.25)+ring(255)+ring(264)+spin(4,'M-195 -195h390'),
   ()=>series(4,j=>'<path transform="translate(0 '+j*9+')" d="M-340 -84H-279V-124H-215V-164H-152V-204H-85V-244H85V-204H152V-164H215V-124H279V-84H340"/>')+
      series(21,j=>'<path transform="translate('+(j-10)*32+' 180)" d="M-10 -14 L10 -14 0 16Z M-14 22H14"/>')+ring(202)+ring(208),
   ()=>series(2,j=>'<g transform="translate('+(j?-280:280)+' 0)">'+series(8,k=>'<g transform="translate(0 '+(k-4)*75+')"><path d="M0 0L45 37.5 0 75 -45 37.5Z M0 12L30 37.5 0 63 -30 37.5Z M0 28L12 37.5 0 47 -12 37.5Z"/></g>')+'</g>')+
       series(5,k=>'<path transform="translate(0 '+k*9+')" d="M-240 -224l30 25 30 -25 30 25 30 -25 30 25 30 -25 30 25 30 -25 30 25 30 -25 30 25 30 -25 30 25 30 -25 30 25 30 -25"/>'),
   ()=>spin(4,'M-230 -182v-48h118v-26h224v26h118v48 M-220 -182v-39h119v-26h202v26h119v39 M-65 -200h130v25h-130Z M-220 -174h54v-25h-26v12h14 M220 -174h-54v-25h26v12h-14')+
        spin(4,'M-190 -160h-20v45h-16v230h16v45h20')+ring(173)+spin(20,'M0 -160v-13'),
   ()=>'<path class="route" d="M-340 40 Q-160 -129 -108 -123 T72 -162 T267 -97 T368 -148 M-372 124 Q-185 -8 -108 -123 T55 -195 T209 -213 M-297 147 Q-228 128 -133 194T88 187T287 133"/>'+
       series(7,j=>'<circle cx="'+[-248,-108,72,272,208,-178,150][j]+'" cy="'+[-37,-123,-162,-97,-213,166,159][j]+'" r="6" fill="currentColor"/>')+
       spin(16,'M0 -65L8 -20 0 -26 -8 -20Z')+ring(242)+ring(248)
 ][i]();
 return '<svg viewBox="-330 -270 660 540" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">'+a+'</svg>';
}
