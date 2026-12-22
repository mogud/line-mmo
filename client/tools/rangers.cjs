// Original Stoneward sprite sheets. Native resolution is one world unit per pixel.
// Rebuild with node client/tools/rangers.cjs and @napi-rs/canvas 0.1.100.
'use strict';
const {createCanvas}=require('@napi-rs/canvas');
const {join}=require('node:path');
const {writeFileSync}=require('node:fs');
const R=Math.round, sin=Math.sin, cos=Math.cos, pi=Math.PI;
const ink='#111829',dark='#233249',steel='#547992',light='#a5cbd5',ice='#e5f8ea',
  gold='#dd9348',sun='#ffdf89',white='#fff8c8',rust='#834533';
const cloaks=[
 ['#6d2538','#b6323d','#ee493b','#ff9552'],
 ['#273571','#245ab2','#399ada','#97edff'],
 ['#502373','#7a45ac','#ba61e5','#ffb1ed']
];
let ctx,masking=false;
function sheet(w,h){
 const s=createCanvas(w,h);ctx=s.getContext('2d');ctx.imageSmoothingEnabled=false;
 return s;
}
function save(s,name){writeFileSync(join(__dirname,'../assets',name+'.png'),s.toBuffer('image/png'))}
function box(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(R(x),R(y),R(w),R(h))}
function line(x,y,u,v,k,w=1){
 const n=Math.max(1,R(Math.max(Math.abs(x-u),Math.abs(y-v)))),m=Math.floor(w/2);
 for(let i=0;i<=n;i++)box(x-m+(u-x)*i/n,y-m+(v-y)*i/n,w,w,k)
}
// Scan-line polygons and stepped ellipses have no semitransparent edges.
function poly(k,...p){
 const points=[];
 for(let i=0;i<p.length;i+=2)points.push([R(p[i]),R(p[i+1])]);
 let y=Math.min(...points.map(a=>a[1])),last=Math.max(...points.map(a=>a[1]));
 for(;y<last;y++){
  const cuts=[];
  for(let i=0;i<points.length;i++){
   let [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
   if((y0>y)!==(y1>y))cuts.push(x0+(y+.5-y0)*(x1-x0)/(y1-y0))
  }
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i+=2)box(R(cuts[i-1]),y,R(cuts[i])-R(cuts[i-1]),1,k);
 }
}
function oval(x,y,w,h,k){
 for(let i=-h;i<=h;i++){
  const half=R(Math.sqrt(1-i*i/((h+.28)*(h+.28)))*w);
  box(x-half,y+i,2*half+1,1,k)
 }
}
function diamond(x,y,r,k){poly(k,x,y-r,x+r,y,x,y+r,x-r,y)}
function at(x,y,fn){ctx.save();ctx.translate(R(x),R(y));fn();ctx.restore()}
function sword(x,y,d,reach,hot=false){
 // The normal to the blade defines the parrying guard and the two bevels.
 const a=cos(d),b=sin(d),point=(u,v)=>[x+a*u-b*v,y+b*u+a*v];
 const cut=(k,...pairs)=>poly(k,...pairs.flatMap(([u,v])=>point(u,v)));
 line(...point(-5,0),x,y,ink,4);line(...point(-5,0),x,y,rust,2);
 const n=reach;
 cut(ink,[0,-4],[n-4,-3],[n+3,0],[n-3,4],[0,4]);
 cut(hot?'#ff9446':'#5a9fc0',[1,-3],[n-4,-2],[n+1,0],[n-4,3],[1,3]);
 cut(hot?'#fff9ac':'#edffff',[1,-3],[n-4,-2],[n+1,0],[2,0]);
 line(...point(3,1),...point(n-3,1),hot?sun:'#b6ece4');
 if(masking){
  // Unique ink is later extracted from the visible edge only. Back-facing
  // blades are occluded by the very same helmet and cloak as in the base.
  cut('#01fa01',[0,0],[n+1,0],[n-4,3],[1,3]);
  line(...point(3,-2),...point(n-2,-1),'#01a001');
  for(let u=5;u<n-3;u+=5)diamond(...point(u,0),1,'#016401');
 }
 line(...point(0,-5),...point(0,5),ink,4);
 line(...point(0,-5),...point(0,5),gold,2);
 line(...point(0,-5),...point(0,0),sun);
 diamond(x,y,3,rust);diamond(x,y,2,white);
}
function helm(dir,c,flutter){
 const [shadow,middle,base,shine]=c;
 const dx=[0,4,6,5,0][dir];
 const top=R(flutter)-39;
 // Plume, socket, blue steel shell and beaten-gold crest.
 poly(ink,-3,-30,-6,top+5,-11,top+4,-16,top+6,-13,top,-8,top-2,-1,top,2,-33,2,-30);
 poly(middle,-3,-31,-6,top+3,-12,top+2,-14,top+4,-12,top,-6,top,-2,top+2,1,-31);
 line(-12,top+1,-7,top,base,2);line(-10,top,-7,top,shine);
 oval(0,-33,4,3,ink);box(-3,-35,6,4,gold);box(-2,-35,3,1,white);
 oval(0,-25,11,10,ink);oval(0,-25,10,9,dark);
 oval(-1,-26,9,8,steel);oval(-1,-28,8,6,light);
 poly(ice,-8,-28,-6,-32,1,-34,6,-31,-1,-31,-4,-27);
 line(-6,-31,-3,-33,white);
 box(-8,-29,2,2,ice);box(3,-32,2,1,ice);
 if(dir<3){
  const w=[10,9,7][dir],l=dx-w,r=Math.min(dx+w,11);
  poly(ink,l,-26,r,-26,r,-20,r-4,-16,l+3,-16,l,-19);
  poly('#182840',l+1,-24,r-1,-24,r-1,-21,r-3,-18,l+4,-18,l+1,-20);
  box(l+2,-25,r-l-2,1,'#412e32');
  for(const i of [-1,1]){
   const e=dx+i*(dir===2?3:4);
   if(e>r-1)continue;
   box(e-1,-23,3,3,'#995233');box(e-1,-23,2,3,sun);box(e-1,-23,2,2,white);
   box(e+(i===1?1:-2),-23,1,1,sun);
  }
  poly(steel,l-1,-26,l+5,-25,l+3,-21,l+4,-17,l,-18,l-2,-22);
  line(l+1,-25,l+3,-24,light,2);box(l+1,-22,2,2,light);
  const tip=Math.min(dx+1,9);
  poly(rust,dx-4,-33,dx,-34,dx+3,-32,tip+2,-26,r+1,-27,r,-24,tip+1,-24,tip,-21,tip-2,-24,l,-25,l,-27,tip-2,-27);
  line(dx-2,-33,tip,-25,gold,2);line(dx-3,-33,tip-1,-26,sun);
  line(l,-27,tip,-25,gold,2);line(l,-27,tip,-26,sun);
  line(tip,-25,r-1,-26,sun,2);diamond(tip,-26,3,gold);diamond(tip,-26,2,white);
 }else{
  if(dir===3){box(8,-26,3,7,ink);box(9,-24,1,2,sun)}
  poly(dark,-10,-24,-6,-22,3,-22,9,-25,7,-17,0,-16,-7,-17);
  line(-9,-25,-3,-23,steel,3);line(-4,-23,6,-24,steel,3);
  line(-8,-25,-3,-24,light);line(-3,-24,7,-25,light);
  for(const x of [-7,-3,1,5])box(x,-21,2,4,steel);
  line(-4,-33,-4,-25,gold,2);line(-5,-33,-5,-26,sun);
  box(-6,-25,5,3,rust);box(-5,-25,3,2,sun);
 }
 // Neck wrap is visible from either side of the visor.
 line(-6,-16,6,-16,ink,5);line(-6,-17,6,-16,middle,3);line(-5,-17,3,-17,base,2);
 box(-5,-17,5,1,shine);box(4,-16,3,2,shadow);
}
function cape(c,stretch,lift,rear){
 const [a,b,d,e]=c;
 if(rear){
  poly(ink,-7,-17,7,-17,10,-4+lift,3,-5+lift,-3,-2+lift,-12,-5+lift);
  poly(b,-6,-17,6,-17,8,-6+lift,1,-6+lift,-4,-4+lift,-10,-6+lift);
  poly(d,-5,-16,4,-16,6,-9+lift,0,-10+lift,-5,-6+lift,-9,-7+lift);
  diamond(0,-12,4,a);diamond(0,-12,3,e);diamond(0,-12,1,white);
 }
 const n=-stretch;
 poly(ink,-4,-18,n+8,-20+lift,n-1,-18+lift,n+2,-13+lift,n-3,-9+lift,n+7,-10+lift,-5,-14);
 poly(b,-4,-17,n+8,-19+lift,n+1,-17+lift,n+4,-13+lift,n,-11+lift,n+7,-11+lift,-5,-15);
 line(n+5,-16+lift,-6,-17,d,3);line(n+4,-17+lift,n+9,-18+lift,e);
 if(!rear){
  poly(ink,-7,-17,2,-12,-8,-5+lift,n-1,-4+lift,n+5,-10+lift,n+2,-13+lift);
  poly(a,-7,-16,0,-13,-8,-7+lift,n+2,-6+lift,n+7,-11+lift,n+4,-12+lift);
  line(n+4,-8+lift,-8,-10,b,2);line(n+6,-9+lift,n+9,-10+lift,e);
 }
}
function shield(x,y,c,narrow){
 at(x,y,()=>{
  const w=narrow?4:6;
  const cut=(r,k)=>poly(k,-r,-4,0,-r-1,r,-4,r,3,0,8,-r,3);
  cut(w+1,ink);cut(w,gold);
  poly(dark,1-w,-3,0,-w+1,w-1,-3,w-1,2,0,6,1-w,2);
  poly(c[1],0,-w+1,w-1,-3,w-1,2,0,6);
  line(-w,-4,0,-w-1,sun);diamond(0,0,3,gold);diamond(0,-1,2,white);
 })
}
// Columns 0..3 idle, 4..11 stride, 12..17 cut, 18..23 smash,
// 24..25 spin, 26..28 ward, 29 recoil, 30 dash, 31 fallen,
// 32..37 return cut, 38..39 launch/landing, 40..41 spin entry/exit.
// The five facings are south, southeast, east, northeast and north.
function ranger(dir,c,f){
 const walk=f>=4&&f<12,dash=f===30||f===38||f===39,dead=f===31,hit=f===29,spin=f===24||f===25||f>=40;
 const wind=sin(f*pi/2),s=walk?sin((f-4)*pi/4):0;
 const vx=sin(dir*pi/4),vy=cos(dir*pi/4),rear=dir>2;
 const back=f>=32&&f<38,attack=(f>=12&&f<24)||back,heavy=f>=18&&f<24,ward=f>=26&&f<29;
 const b=back?f-32:attack?(f-12)%6:0;
 const thrust=heavy?[-4,-5,2,8,6,2][b]:back?[-1,-2,4,6,3,0][b]:attack?[-2,-3,3,6,4,1][b]:hit?-5:dash?(f===38?1:f===39?4:6):0;
 const lift=heavy?[2,-3,-4,3,4,1][b]:back?[3,4,1,-2,-2,0][b]:attack?[1,-2,0,2,2,1][b]:
  spin?(f===40?3:f===41?2:-3):ward?[2,-2,0][f-26]:walk?-Math.abs(s*2.6):dash?(f===30?-3:3):hit?2:f<4&&f>1?1:0;
 let ux=vx*thrust,uy=vy*thrust*.65+lift;
 if(dead){ctx.translate(-9,-11);ctx.rotate(pi/2);dir=1;uy=0;ux=0}
 for(const sign of [-1,1]){
  const leg=dash?sign*(f===30?9:5):walk?sign*7*s:attack?sign*(2+Math.abs(thrust)*.55):spin?sign*4:0;
  const x=sign*(4.5+(attack||spin?1:0))+vx*leg,y=Math.min(0,vy*leg*.62)+Math.min(lift,0)+(walk?-Math.max(0,sign*cos((f-4)*pi/4)*3):0);
  line(ux+sign*3,uy-9,x,y-4,ink,6);
  line(ux+sign*3,uy-8,x,y-4,steel,3);
  box(x-3,y-5,7,6,ink);box(x-2,y-4,5,3,steel);
  box(x-2,y-4,4,1,light);box(x+vx*2-1,y-3,4,2,dark);
 }
 ctx.translate(R(ux),R(uy));
 const liftCape=(walk||dash||spin?-3:attack?-thrust*.7:0)+wind*1.6;
 const scarf=()=>cape(c,17+vx*4+(dash?10:spin?9:attack?Math.max(0,thrust):walk?4:0),liftCape,rear);
 let sx=[11,11,12,11,-10][dir]-s*3,sy=-13-Math.abs(s);
 let angle=[-.43,-.59,-.82,-1.04,-2.08][dir]+wind*.07;
 let reach=19;
 if(attack){
  angle=(back?[.64,.92,.36,-.5,-1.23,-.7]:heavy?[-1.34,-1.96,-1.21,.35,.72,.12]:[-.96,-1.68,-.68,.23,.59,.02])[b]+(2-dir)*.55;
  sx=(back?[9,7,13,12,9,10]:[6,2,10,13,11,10])[b]*vx+9*vy;
  sy=(back?[-12,-8,-11,-16,-20,-15]:[-17,-23,-18,-11,-10,-13])[b]+vy*4;
  reach=heavy?22:20;
 }else if(spin){angle=(2-dir)*pi/4+(f===25?.26:f===40?-.84:f===41?.56:-.26);sx=(f===40?7:13)*vx;sy=-12+6*vy;reach=23}
 else if(ward){angle=[-1.02,-pi/2,-1.45][f-26];sx=[11,7,10][f-26];sy=[-15,-27,-19][f-26]}
 else if(hit){angle=.38;sy=-9;sx=9}
 else if(dash){angle=(2-dir)*pi/4+(f===38?-.9:f===39?.43:0);sx=vx*(f===30?14:10)+vy*5;sy=-11+vy*6}
 else if(walk){angle+=s*.26}
 const weapon=()=>{
  line(3,-14,sx,sy,ink,6);line(3,-14,sx,sy,steel,4);line(3,-15,sx,sy-1,light);
  oval(sx,sy,4,4,ink);oval(sx,sy,3,3,steel);box(sx-2,sy-3,5,2,light);
  sword(sx,sy,angle,reach,heavy&&b<5)
 };
 if(rear)weapon();
 if(!rear)scarf();
 oval(0,-11,8,8,ink);oval(0,-11,7,6,dark);
 box(-5,-16,11,9,steel);box(-3,-15,7,6,light);box(1,-15,4,4,ice);
 box(-6,-9,13,3,rust);box(-6,-9,13,1,gold);box(0,-9,3,3,sun);
 for(const d of [-1,1]){
  oval(d*7,-14,5,4,ink);oval(d*7,-14,4,3,steel);
  box(d*7-2,-17,5,3,light);box(d*7-2,-17,4,1,ice);
 }
 if(!rear)shield(-9+s*2+(attack?-thrust*.35:0),-10+s-(ward?4:0)+(heavy?lift*.6:0),c,dir===2);
 else{shield(10-s,-11,c,dir===3);scarf()}
 helm(dir,c,wind*.9+(walk?-1:0));
 if(!rear)weapon()
}
function heroes(){
 const frames=42;
 for(const mask of [false,true]){
  masking=mask;
  const rows=mask?1:3, s=sheet(96*frames,96*5*rows);
  for(let p=0;p<rows;p++)for(let d=0;d<5;d++)for(let f=0;f<frames;f++)
   at(f*96+48,(p*5+d)*96+62,()=>ranger(d,cloaks[p],f));
  if(mask){
   const frame=ctx.getImageData(0,0,s.width,s.height),pixels=frame.data;
   for(let i=0;i<pixels.length;i+=4){
    const a=pixels[i]===1&&pixels[i+2]===1?pixels[i+1]:0;
    pixels[i]=pixels[i+1]=pixels[i+2]=255;
    pixels[i+3]=a;
   }
   ctx.putImageData(frame,0,0);
  }
  save(s,mask?'edges':'rangers');
 }
 masking=false;
}
heroes();

// Hooded waykeepers, personal portraits and the windlight moth.
const houses=[
 ['#134641','#207166','#36a579','#b9f68a'],
 ['#72334a','#b34a36','#ed8033','#ffde73'],
 ['#342659','#623a8a','#985fb6','#ffc2ee'],
 ['#233c6b','#25698c','#56b9ce','#c2faff']
];
function keeper(z,f){
 const [a,b,d,e]=houses[z],bob=f===1||f===2?1:0,tip=f===2?1:0;
 for(const side of [-1,1]){box(side*4-2,-5,5,6,ink);box(side*4-2,-4,5,3,rust)}
 ctx.translate(0,bob);
 poly(ink,-6,-19,7,-19,10,-9,13,-3,1,-2,-5,-3,-12,-2);
 poly(a,-5,-18,6,-17,9,-9,11,-5,-1,-4,-10,-4);
 poly(b,-4,-18,4,-17,2,-5,-8,-5);
 line(-1,-16,-2,-6,gold,2);line(-7,-6,4,-6,sun);
 box(-10,-15,5,7,dark);box(-10,-14,5,4,d);box(-9,-10,4,3,'#f4b379');
 oval(0,-24,11,11,ink);oval(0,-24,10,10,a);
 oval(-1,-25,9,9,b);oval(-2,-26,8,7,d);
 poly(ink,-10,-24,-5,-35,6,-38,11,-28,10,-22,4,-18,-3,-22);
 poly(b,-9,-24,-4,-34,5,-36,10,-27,8,-23,1,-20,-4,-22);
 poly(d,-8,-24,-3,-34,4,-35,1,-29,-3,-26);
 oval(0,-22,8,7,rust);oval(0,-22,7,6,'#f3b982');
 oval(0,-21,6,4,'#ffdea2');
 for(const s of [-1,1]){box(s*3-1,-23,2,3,ink);box(s*5-1,-20,2,1,'#eb8652')}
 box(-1,-18,2,1,rust);
 line(-9,-24,0,-29,ink,3);line(0,-29,9,-24,ink,3);
 line(-9,-25,0,-30,e,2);line(0,-30,9,-25,d,2);
 line(6,-26,6,-19,rust,2);line(-7,-26,-6,-20,rust,2);
 diamond(0,-30,4,ink);diamond(0,-30,3,gold);diamond(0,-31,2,white);
 line(-8,-16,1,-13,a,4);line(1,-13,8,-16,b,4);
 line(-8,-17,1,-14,e,2);line(1,-14,8,-17,d,2);
 diamond(0,-13,3,rust);diamond(0,-13,2,sun);
 line(13,-1-bob,13,-30,ink,4);line(13,-1-bob,13,-29,gold,2);
 line(12,-30,20,-30+tip,ink,3);line(12,-31,20,-31+tip,gold);
 box(16,-29+tip,1,4,ink);box(14,-26+tip,7,9,rust);box(15,-25+tip,5,6,sun);
 box(16,-24+tip,2,4,white);box(14,-26+tip,7,1,gold);box(17,-17+tip,1,3,gold);
 line(8,-13,12,-12,b,5);box(11,-15,4,4,'#ffcf85')
}
function moth(f,c){
 for(const d of [-1,1]){
  const dy=[-6,-1,3,-1][f];
  poly(c[1],d,1,d*11,dy-2,d*10,dy+2,d*4,4);
  line(d*4,0,d*10,dy-2,white,2);
  line(d*4,1,d*8,dy,c[3],2);
  line(d*2,-1,d*4,-7,gold);
 }
 oval(0,0,5,5,ink);oval(0,0,4,4,c[2]);oval(0,0,3,3,white);
 box(-2,-1,1,2,ink);box(1,-1,1,2,ink);diamond(0,5,2,sun);
}
function mark(id){
 const lit=id===1||id===3,k=lit?sun:'#fbf3d6',tone=lit?'#ff9b37':'#8cb3be';
 if(id===7){
  for(let d of [-1,1]){
   poly(dark,d*2,0,d*21,-6,d*12,3,d*3,5);
   line(d*4,0,d*20,-6,gold,2);line(d*4,1,d*11,0,sun);
  }
  diamond(0,0,9,ink);diamond(0,0,7,gold);diamond(0,0,5,dark);diamond(0,0,3,white);
  return
 }
 if(id!==5){oval(0,1,19,19,ink);oval(0,0,17,17,lit?gold:'#94a9a2');oval(0,0,15,15,lit?'#5e3830':dark)}
 if(id<2){
  poly(k,-11,8,-6,0,0,-10,7,0,11,8);
  poly(tone,0,-10,5,-5,13,8,8,8);
  poly(dark,-4,8,0,-1,4,8);
  line(-4,-10,4,4,k,2);line(4,-10,-5,4,k,2);
  box(-12,8,24,2,k)
 }else if(id<4){
  diamond(0,-2,12,tone);diamond(0,-2,9,k);diamond(0,-2,6,lit?'#ff8333':'#325568');
  diamond(0,-3,4,lit?white:'#9ad3d5');box(-4,9,9,2,k);box(-6,12,13,1,k);
  if(lit){line(0,-10,0,3,white);line(-15,-1,15,-1,sun)}
 }else if(id===4){
  oval(0,-2,11,10,gold);box(-11,-2,23,11,sun);oval(0,-1,7,7,dark);box(-7,-2,15,14,dark);
  oval(0,2,4,6,'#7decdb');diamond(0,0,3,white);diamond(0,-10,3,white);
  for(let d of [-1,1]){box(d*10-3,6,7,4,gold);box(d*10-3,5,7,1,white)}
 }else if(id===5){
  diamond(0,0,20,ink);diamond(0,0,17,gold);diamond(0,0,14,white);diamond(0,0,11,'#753d32');diamond(0,0,8,sun)
 }else{
  diamond(0,0,14,'#2edcc0');diamond(0,0,9,white);diamond(0,0,5,'#166456')
 }
}
// The field banners and map labels carry the same four heraldic devices.
// Keep their silhouettes distinct even when viewed without the region tint.
function crest(z){
 const colors=[
  ['#15443e','#33a56e','#abec72'],['#682e35','#ec612a','#ffb932'],
  ['#452666','#af71f0','#f6afff'],['#195286','#55c9ee','#c4ffff']
 ][z];
 const [ground,mid,high]=colors;
 oval(0,0,15,15,ink);oval(0,-1,14,14,gold);oval(0,-1,13,13,sun);
 oval(0,0,13,13,ground);oval(0,-1,11,11,ink);oval(0,0,11,11,ground);
 if(z===0){
  box(-1,4,3,6,sun);
  for(const [y,r] of [[7,9],[2,7],[-3,5]]){
   poly(ink,-r-1,y+1,0,y-9,r+1,y+1);
   poly(mid,-r,y,0,y-8,r,y);poly(high,-r,y,0,y-8,1,y-2);
   line(-r+2,y-2,-1,y-8,white)
  }
 }else if(z===1){
  for(const d of [-1,1]){
   poly(d<0?high:mid,0,-12,3*d,-5,5*d,-7,4*d,-1,9*d,-5,9*d,0,11*d,0,6*d,5,8*d,7,0,6);
   line(0,4,6*d,0,d<0?mid:high);
  }
  line(0,-6,0,9,sun);line(0,6,-1,10,white,2)
 }else if(z===2){
  for(const d of [-1,1]){
   poly(mid,0,-2,6*d,-7,10*d,-7,9*d,-1,5*d,2,7*d,6,4*d,9,d,4);
   poly(high,d,0,7*d,-6,9*d,-6,4*d,0);diamond(6*d,-2,2,white);
   diamond(4*d,5,2,sun);line(d,-4,4*d,-8,white)
  }
  oval(0,0,1,5,white);diamond(0,-3,3,sun)
 }else{
  for(let i=0;i<6;i++){
   const a=i*pi/3+pi/2;
   const p=(x,y=0)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
   line(0,0,...p(10),high,2);
   for(const d of [-1,1])line(...p(5),...p(8,3*d),high);
   diamond(...p(10),2,white)
  }
  diamond(0,0,5,white);diamond(0,0,3,mid)
 }
}
function travelers(){
 const s=sheet(384,288);
 for(let z=0;z<4;z++){
  at(336,z*32+16,()=>crest(z));
  for(let f=0;f<4;f++)at(f*48+22,z*48+43,()=>keeper(z,f));
  for(let f=0;f<4;f++)at(192+f*32+16,z*32+16,()=>moth(f,houses[z]));
 }
 for(let p=0;p<3;p++)at(192+p*64,128,()=>{
  ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();
  for(let r=48;r>0;r-=4)oval(32,32,r,r,['#397178','#34626b','#315863','#2d505b','#253f4d','#213544'][Math.min(5,r/8|0)]);
  for(let t=0;t<20;t++)diamond(t*43%64,t*17%64,1+t%2,'#89bca5');
  ctx.translate(33,87);ctx.scale(2,2);
  cape(cloaks[p],20,-3,false);oval(0,-10,13,8,steel);oval(-9,-12,6,4,light);
  helm(1,cloaks[p],0);
 });
 for(let f=0;f<4;f++)at(16+f*32,216,()=>moth(f,['#b15a29','#d39447','#ffc84e','#fff99b']));
 for(let i=0;i<8;i++)at(i*48+24,264,()=>mark(i));
 save(s,'wayfarers')
}
travelers();
