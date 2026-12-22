// Source for all of Stoneward's original pixel art. Rebuild with Node and
// @napi-rs/canvas 0.1.100 and sharp 0.34.5. No web assets or runtime JS are required.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
const sharp=require("sharp");
const dir=path.resolve(__dirname,'../assets');
fs.mkdirSync(dir,{recursive:true});
let palette=null;
let ctx,seed=28373;
function paint(w,h){
 const image=createCanvas(w,h);
 ctx=image.getContext('2d');ctx.imageSmoothingEnabled=false;
 return image;
}
function save(name,canvas) {
 fs.writeFileSync(path.join(dir,name+'.png'),canvas.toBuffer('image/png'));
}
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return F((seed/4294967296)*n)}
const pick=a=>a[rand(a.length)];
const R=Math.round,F=Math.floor,C=Math.cos,S=Math.sin,pi=Math.PI;
function box(x,y,w,h,k){ctx.fillStyle=palette?.[k]??k;ctx.fillRect(R(x),R(y),R(w),R(h))}
function oval(x,y,a,b,k){ctx.beginPath();ctx.ellipse(R(x),R(y),a,b,0,0,2*pi);ctx.fillStyle=palette?.[k]??k;ctx.fill()}
function poly(k,...points){ctx.fillStyle=palette?.[k]??k;ctx.beginPath();ctx.moveTo(R(points[0]),R(points[1]));for(let i=2;i<points.length;i+=2)ctx.lineTo(R(points[i]),R(points[i+1]));ctx.closePath();ctx.fill()}
function line(x,y,u,v,k,w=1){
 let steps=Math.max(1,R(Math.max(Math.abs(u-x),Math.abs(v-y))));
 for(let i=0;i<=steps;i++)box(x+(u-x)*i/steps,y+(v-y)*i/steps,w,w,k)
}
function arc(x,y,a,b,k,w=1,from=0,to=2*pi){
 const steps=Math.max(1,Math.ceil((to-from)*Math.max(a,b)*1.3));
 for(let i=0;i<=steps;i++){let t=from+(to-from)*i/steps;box(x+C(t)*a,y+S(t)*b,w,w,k)}
}
function glow(x,y,r,col){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)
}
function gem(x,y,r,k){poly(k,x,y-r,x+r*.71,y,x,y+r,x-r*.71,y)}
function spark(x,y,k,size=2){box(x-size,y,2*size+1,1,k);box(x,y-size,1,2*size+1,k)}
function block(x,y,w,h,c,d,e){
 poly('#132533',x+3,y-1,x+w-3,y-1,x+w+1,y+3,x+w+1,y+h-2,x+w-2,y+h+2,x+2,y+h+2,x-1,y+h-2,x-1,y+3);
 poly(c,x+3,y,x+w-3,y,x+w,y+3,x+w,y+h-3,x+w-3,y+h,x+2,y+h,x,y+h-2,x,y+3);
 poly(d,x+w-4,y+2,x+w,y+4,x+w,y+h-2,x+w-3,y+h,x+2,y+h,x,y+h-3,x+w-5,y+h-4);
 box(x+3,y,w-6,2,e);line(x,y+3,x+3,y,e);box(x+1,y+4,1,Math.max(1,h-8),e)
}
function blade(x,y,n){
 line(x-2,y+2,x+n,y-n,'#14232b',5);line(x,y,x+n,y-n,'#8ed1e5',4);line(x+1,y,x+n+2,y-n-1,'#fff7d9',2);
 line(x-3,y-2,x+4,y+5,'#482d29',3);line(x-3,y-2,x+4,y+5,'#e5aa50',2);box(x,y,2,2,'#fff1ae')
}
function hero(x,y,frame=0){
 ctx.save();ctx.translate(R(x),R(y));
 const step=[0,0,-1,0,1,0,0,-1][frame];
 ctx.save();ctx.translate(step*3,0);
 box(-7,-5,6,6,'#131e29');box(3,-6,6,6,'#131e29');
 box(-7,-3,4,2,'#7b93a3');box(4,-3,5,2,'#9db3bc');
 ctx.restore();ctx.translate(0,[0,1,-2,0,-2,-1,1,2][frame]);
 ctx.save();ctx.translate(-7,-18);ctx.rotate([0,.08,.32,.15,.2,.4,.05,.32][frame]);ctx.translate(7,18);
 poly('#202034',-8,-18,3,-16,0,-3,-8,-3,-15,-1,-13,-8,-19,-9);
 poly('#9e2d37',-9,-17,1,-16,-5,-6,-13,-4,-11,-10,-17,-10);
 poly('#ea503a',-8,-19,-3,-14,-11,-12,-18,-13,-22,-10,-21,-14,-16,-17);
 box(-20,-15,6,1,'#ffb660');
 ctx.restore();
 block(-6,-17,13,12,'#67869c','#31445d','#c3dae0');
 box(-4,-9,10,2,'#cb934a');box(2,-10,3,3,'#ffe099');
 block(-10,-17,7,8,'#91b8c8','#53647d','#e2eee6');
 box(6,-15,6,5,'#19263a');box(7,-15,4,3,'#ae8c63');
 ctx.save();ctx.translate(11,-14);ctx.rotate([0,.06,-.17,.14,.3,-.96,.91,1.31][frame]);blade(1,0,14);ctx.restore();
 poly('#1d2534',-9,-18,-10,-25,-6,-31,2,-33,9,-29,11,-22,8,-16,-2,-15);
 poly('#59869f',-8,-19,-8,-25,-5,-30,3,-31,8,-28,9,-22,5,-18,-3,-16);
 poly('#badfe2',-6,-27,-4,-30,4,-30,8,-27,9,-24,1,-23,-1,-20,-5,-21);
 box(-3,-30,6,2,'#f9f3d8');box(-7,-25,4,2,'#f3f3d9');
 poly('#132b40',0,-24,10,-24,9,-20,5,-17,0,-19);
 box(4,-22,2,2,'#fff2b6');box(9,-22,1,2,'#ffe0a1');box(0,-18,9,2,'#e44836');
 box(-5,-18,8,2,'#ff7845');box(-8,-17,7,2,'#ce3338');
 poly('#ad3440',-3,-30,-9,-34,-15,-33,-11,-37,-5,-37,0,-34,0,-30);
 box(-10,-37,5,2,'#fa6444');ctx.restore()
}
function guardian(x,y,frame){
 ctx.save();ctx.translate(R(x),R(y));
 const edge='#a5bfae',mid='#6b8b8e',shade='#385467',shadow='#1f3546',brass='#c89352',lit='#ffd078';

 for(const d of [-1,1]){
   block(d*14-6,-21,14,19,shade,shadow,mid);block(d*15-9,-11,18,12,mid,shade,edge);
   box(d*15-6,-7,2,4,shade);box(d*15-1,-7,2,5,shade);
 }
 ctx.translate(0,[0,1,2,1,-3,-5,3,2][frame]);
 poly('#482737',-18,-39,15,-37,23,-16,7,-5,-3,-12,-12,-3,-23,-12);
 poly('#b04b3b',-13,-30,5,-26,11,-9,-1,-15,-9,-8);
 block(-17,-39,35,22,mid,shade,edge);box(-12,-22,25,3,brass);
 for(let i=0;i<3;i++)box(-11+i*8,-23,4,5,'#765d4d');
 block(-22,-55,43,26,'#91a8a0','#486575','#c8d2b9');
 poly('#395967',-21,-50,-6,-45,2,-44,18,-51,7,-31,-5,-29);
 poly('#d0a35c',-17,-49,-3,-43,15,-49,8,-44,-3,-38,-12,-43);
 gem(-3,-38,9,shadow);gem(-3,-38,6,'#ed8239');gem(-3,-38,4,'#fff3a1');glow(-3,-38,14,'#ff812446');
 block(-36,-52,18,22,shade,shadow,mid);
 block(-41,-39,21,20,mid,shade,edge);
 box(-39,-30,18,3,brass);box(-37,-29,8,1,lit);
 block(-39,-25,17,13,mid,shade,edge);
 box(-34,-20,2,7,shade);box(-29,-20,2,7,shade);
 block(-40,-58,24,17,'#92a99f','#536f78','#c7d1b7');
 poly('#346164',-39,-54,-35,-61,-30,-61,-27,-57,-22,-57,-23,-53);
 box(-36,-61,8,3,'#77a278');box(-39,-57,4,8,'#70a368');
 block(18,-52,24,15,shade,shadow,mid);
 block(15,-58,24,19,mid,shade,edge);box(19,-45,17,3,brass);
 ctx.save();ctx.translate(33,-38);ctx.rotate([0,.03,.05,.02,-.46,-.66,1.78,1.47][frame]);ctx.translate(-33,38);
 line(29,-23,53,-75,'#152c37',7);line(31,-23,55,-75,'#93623d',4);
 line(31,-23,55,-75,'#d2a360',1);
 ctx.save();ctx.translate(56,-73);ctx.rotate(.38);
 block(-23,-12,46,25,'#57737c','#2f475c','#b0b9a2');
 block(-25,-14,10,29,mid,shade,edge);block(15,-14,10,29,mid,shade,edge);
 box(-14,-9,3,20,brass);box(11,-9,3,20,brass);box(-14,-10,2,4,lit);
 gem(0,1,10,'#163748');gem(0,1,7,brass);gem(0,1,4,'#ffe984');ctx.restore();
 ctx.restore();
 block(34,-53,18,17,'#90a8a1',shade,edge);box(36,-47,14,1,shade);box(36,-43,14,1,shade);
 block(-16,-70,29,24,mid,shade,edge);
 poly('#263948',-16,-60,-7,-57,10,-62,6,-51,-4,-48,-13,-51);
 line(-14,-58,-8,-56,'#fe9d3c',2);line(-3,-56,5,-59,'#ffb342',2);
 box(-10,-56,3,2,'#ffed90');box(-3,-56,4,2,'#fff3ab');
 poly('#aa7245',-14,-63,-21,-69,-23,-78,-16,-71,-10,-69,-1,-73,9,-69,17,-79,16,-68,9,-62,-2,-60,-6,-55,-9,-61);
 line(-21,-75,-14,-65,lit,2);line(9,-67,16,-76,lit,2);
 gem(-5,-66,6,'#ffe39a');gem(-5,-66,3,'#f48538');
 box(-11,-50,15,3,shade);box(-8,-50,3,5,mid);box(-1,-51,3,5,mid);
 glow(-6,-55,14,'#fc86382a');ctx.restore()
}
function icon(type){

 const colors={
   strike:['#223e5e','#62cfd4'],hammer:['#542635','#e76132'],whirl:['#113857','#21beca'],mend:['#153d41','#49c37c'],
   dash:['#302f60','#816ee3'],bag:['#3f3841','#ac743f'],potion:['#342d49','#ca4f69'],relic:['#234252','#56a986']
 };
 if(type==='portrait'){box(0,0,40,40,'#315868');glow(22,24,24,'#92d1c078');ctx.save();ctx.scale(1.52,1.52);hero(13,40);ctx.restore();return}
 let [base,bright]=colors[type];box(0,0,32,32,base);glow(16,14,17,bright+'ea');
 const snow='#fff5d4',hot='#ffce6b',cold='#a7f3f8';
 if(type==='strike'){blade(9,19,14);line(4,25,9,20,hot,2);spark(21,6,snow)}
 if(type==='hammer'){
   ctx.save();ctx.translate(18,12);ctx.rotate(.71);
   box(-2,0,4,17,'#623937');box(-1,2,1,15,hot);
   block(-10,-6,20,11,'#ea9650','#a24d30',snow);
   box(-7,-6,2,11,hot);box(4,-6,2,11,hot);gem(0,-1,3,snow);ctx.restore();
   spark(6,9,hot);spark(25,5,snow,1)
 }
 if(type==='whirl'){
   for(let j=0;j<3;j++){
     const a=j*pi*2/3;
     for(let i=0;i<15;i++){let t=i*.17+a,r=3+i*.67;box(15+C(t)*r,13+S(t)*r,1+F(i/5),2,i>8?snow:cold)}
   }
   spark(16,14,snow,2)
 }
 if(type==='mend'){
   poly('#d5ffb5',4,7,15,3,26,7,24,18,15,26,6,18);
   poly('#227965',7,9,15,6,23,9,21,17,15,22,9,17);
   box(13,8,4,11,snow);box(10,12,10,3,snow)
 }
 if(type==='dash'){
   for(let i of [1,10]){
     const col=i===1?'#aba7fc':snow;
     poly(col,i+3,6,i+10,6,i+17,14,i+5,24,i-2,24,i+10,14);
   }
   box(2,13,6,2,cold)
 }
 if(type==='bag'){
   box(12,3,8,5,'#d6a861');box(14,5,4,3,'#432338');
   block(6,7,20,18,'#a6663f','#784437','#f0b760');
   block(5,8,22,9,'#d59854','#9b5d36','#ffdf88');
   box(13,12,6,7,'#533035');box(14,13,4,4,hot);box(9,19,2,4,hot)
 }
 if(type==='potion'){
   box(12,4,8,5,'#e2a661');box(12,8,8,7,'#a2cdd1');
   oval(16,18,9,9,'#9cc3ce');oval(16,19,7,6,'#da3446');box(10,14,12,3,'#ff7a76');box(10,11,3,5,snow)
 }
 if(type==='relic'){
   gem(16,15,13,'#ffe09d');gem(16,15,10,'#405057');gem(16,15,7,'#48cead');
   poly('#bfffc5',16,9,16,17,12,15);spark(21,7,snow,2)
 }
}

// Small spirits take their shape and element from the land.
const sprites=[
 ['#192f38','#1c665b','#46ba73','#9ada66','#edfc92','#ffab4b'],
 ['#412b3e','#9e3837','#ed5d27','#ffa632','#ffec81','#fffab1'],
 ['#292644','#473f85','#8468cf','#dc7dee','#fecbff','#91f1f3'],
 ['#23385a','#2a608d','#23b1d2','#90f5f7','#efffff','#efffff']
];
function spirit(x,y,k,f){
 const [ink,low,body,top,hot,star]=sprites[k],bob=[0,-1,-4,-3,-2,1,2,0][f];
 ctx.save();ctx.translate(x,y+bob);
 for(let d of [-1,1]){
  oval(7*d,0,4,2,ink);box(7*d-2,-2,4,2,low);
  ctx.save();ctx.scale(d,1);
  if(k===2){
   poly(ink,8,-14,18,-20,23,-19,22,-8,18,-12,12,-5);
   poly(body,9,-13,18,-18,22,-18,21,-12,19,-15,13,-9);
   line(12,-14,20,-18,top,1);
  }
  if(k===1){
   poly(ink,8,-11,19,-16,18,-7,14,-2,7,-5);
   poly(body,8,-10,17,-13,14,-5,7,-5);
  }
  ctx.restore();
 }
 poly(ink,-14,-6,-12,-15,-7,-20,5,-21,12,-17,15,-8,13,-3,6,0,-8,0);
 poly(low,-12,-6,-11,-14,-5,-19,5,-20,11,-15,13,-7,9,-3,6,-2,-7,-2);
 poly(body,-12,-6,-10,-15,-5,-19,5,-19,10,-15,11,-7,4,-4,-7,-5);
 poly(top,-10,-9,-9,-15,-5,-18,3,-19,9,-14,2,-15,-2,-12,-6,-13);
 box(-7,-16,4,2,hot);box(-10,-13,2,2,top);
 if(k===0){
  line(-3,-18,1,-23,low,2);
  poly(ink,0,-19,2,-26,12,-28,10,-22,5,-19);
  poly(top,2,-21,3,-25,11,-27,8,-23);line(3,-24,8,-26,hot);
  poly(low,-1,-20,-4,-25,-11,-24,-7,-20);line(-9,-24,-5,-23,top,2);
 }else if(k===1){
  poly(ink,-10,-16,-11,-24,-7,-21,-2,-31,2,-24,8,-28,7,-17);
  poly(top,-8,-17,-4,-21,-2,-27,1,-20,6,-25,4,-18);
  gem(-2,-21,4,hot);
 }else if(k===3){
  for(let [u,v,a] of [[-8,-19,6],[7,-20,6],[0,-23,9]]){
   gem(u,v,a,low);gem(u,v,a-2,top);box(u-1,v-a+2,1,a,hot);
  }
 }else{
  poly(ink,-10,-16,-14,-28,-6,-23,-1,-26,6,-22,12,-26,11,-17);
  poly(top,-9,-18,-12,-25,-4,-21,0,-24,6,-20,10,-24,8,-18);
  gem(-1,-21,4,star);
 }
 for(let d of [-1,1]){
  box(2+d*5-2,-12,4,6,ink);
  box(2+d*5-1,-11,2,3,star);
  if(f===6)line(1+d*3,-12,2+d*7,-15,ink,2);
 }
 box(1,-6,3,1,low);box(-10,-8,2,1,top);ctx.restore();
}
function atlas(){
 const a=paint(8*192,9*128);
 for(let row=0;row<9;row++) for(let f=0;f<8;f++){
  ctx.save();ctx.translate(f*192,row*128);
  let tint=row===1?{'#9e2d37':'#323985','#ea503a':'#4fa5ff','#ad3440':'#365fad','#fa6444':'#74dcfa','#e44836':'#329ce3','#ff7845':'#78f1fe','#ce3338':'#3183df'}:
   row===2?{'#9e2d37':'#775292','#ea503a':'#db7dee','#ad3440':'#a357cd','#fa6444':'#ffbaf5','#e44836':'#bc53ed','#ff7845':'#ff8dfc','#ce3338':'#bc64cb'}:
   row===8?{'#6b8b8e':'#996956','#385467':'#723e46','#1f3546':'#392a3c','#91a8a0':'#d89067','#c89352':'#f89e37','#ed8239':'#ff301d','#a5bfae':'#ffc784','#92a99f':'#e98c57'}:null;
  palette=tint;
  if(row<=2)hero(96,116,f);
  else if(row<7)spirit(96,116,row-3,f);
  else guardian(96,116,f);
  palette=null;
  ctx.restore();
 }
 save('actors',a);
 const b=paint(40*16,40);
 for(const [i,type] of ['strike','hammer','whirl','mend','dash','bag','potion','relic','portrait','gold','leaf','ember','amethyst','ice','waystone','mail'].entries()){
  ctx.save();ctx.translate(i*40,0);ctx.beginPath();ctx.rect(0,0,40,40);ctx.clip();
  if(i<9){
   if(i!==8)ctx.scale(1.25,1.25);
   icon(type);
  }else{
   const [ink,low,body,top,hot]=sprites[i===9?1:(i-10)%4];
   box(0,0,40,40,'#1c313b');glow(20,20,20,body+'99');
   if(i===9){for(let y of [28,24,20,16]){oval(19,y+2,12,6,'#a8622d');oval(19,y,12,6,'#ecc049');oval(19,y,8,4,'#cc8832');gem(19,y,4,'#fff299')}spark(27,11,'#fffbd0',3)}
   else if(i===15){block(5,9,30,22,'#dbb77e','#a06e4d','#ffebb0');line(7,12,20,22,'#6e4532',2);line(20,22,32,12,'#6e4532',2);gem(20,21,6,'#c34739')}
   else{gem(20,20,17,ink);gem(20,20,15,low);gem(20,19,13,body);
    poly(top,20,6,20,21,11,19);poly(hot,20,6,24,17,20,21);poly(low,24,17,29,19,20,32);spark(12,12,'#fffaed',3)}
  }
  ctx.restore();
 }
 save('icons',b);
 const light=paint(128,128);glow(64,64,64,'#ffffffff');save('glow',light);
 const shade=paint(512,288);
 ctx.translate(256,144);ctx.scale(1,.66);
 let g=ctx.createRadialGradient(0,0,95,0,0,340);
 g.addColorStop(0,'#041b2500');g.addColorStop(.65,'#06132635');g.addColorStop(1,'#040b20cb');
 box(-260,-240,525,480,g);save('vignette',shade);
}
atlas();

// One world-space height field and continuous, warped color ramps. The four
// server rooms never enter the texture generation or camera calculations.
const biomes=[
 ['#1c4a48','#285e4f','#37745a','#47885e','#52965f','#6fa958','#92c35b','#bfda72','#fbe997'],
 ['#623e3d','#894b38','#9f6135','#b07638','#c58a3b','#d79e40','#ebb14e','#ffcf65','#ffeb97'],
 ['#1c344b','#19465a','#21586b','#276579','#2b7282','#368392','#449c9a','#56b99f','#76ecba'],
 ['#375c79','#4e7793','#688eaa','#839fb9','#93b4ca','#a6c8da','#b9d6e5','#d2e9eb','#edf7f0']
];
const bark=['#172d36','#523b40','#90583d','#c48d5c','#fbdb97'];
const flora=[
 ['#123a3a','#1d5845','#2b7451','#50944b','#82b84b','#bcdb5b'],
 ['#482d3a','#853538','#bd4631','#e7692d','#ff9839','#ffcf56'],
 ['#242943','#353073','#504791','#7c5eb7','#c881d6','#efbbf5'],
 ['#1b3851','#19516d','#347593','#5898ac','#96cdd5','#e4fffa']
];
const hex=v=>parseInt(v.slice(1),16);
const colors=biomes.map(a=>a.map(hex));
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
const dist=Math.hypot;
const grid=Array.from({length:256*256},()=>rand(65536)/65536);
function noise(x,y,l) {
 x/=l;y/=l;
 let i=F(x)+F(y)*256,u=smooth(x-F(x)),v=smooth(y-F(y));
 return mix(mix(grid[i&65535],grid[(i+1)&65535],u),mix(grid[(i+256)&65535],grid[(i+257)&65535],u),v);
}
function quadrant(x,y){return (x>3000?1:0)+(y>3000?2:0)}
function trail(x,y){
 let dx=Math.abs(x-3000),dy=Math.abs(y-3000);
 let t=(dy+dx)*.5, sign=(x>3000)===(y>3000)?1:-1;
 let diagonal=Math.abs((dx-dy)*.707+S(t*pi/190)*Math.min(t/9,34)*sign);
 let ring=Math.min(Math.max(dx-572, Math.abs(dy-570+S(dx*pi/190)*45)),
                   Math.max(dy-572, Math.abs(dx-570+S(dy*pi/285)*56)));
 let outer=Math.min(Math.max(dx-1932, Math.abs(dy-1930+S(dx*pi/386)*61)),Math.max(dy-1932,Math.abs(dx-1930+S(dy*pi/193)*55)));
 let cross=Math.min(Math.abs(dx-S(y/93)*23),Math.abs(dy+S(x/71)*28))+7;
 return Math.min(diagonal,ring+3,outer+1,cross);
}
function ground(){
 const w=6304,bg=paint(w,w),im=ctx.createImageData(w,w),pixels=im.data;
 const stone=['#806356','#927058','#997d5f','#a98f66','#bca070','#c9ac79','#d8bb87','#e9d29a','#f3dea6'].map(hex);
 const water=['#12354c','#174358','#165268','#1b6977','#217d86','#269792','#40ada1','#72cfad','#ade3bd'].map(hex);
 for(let j=0,p=0;j<w;j++){
  let y=j-152;
  for(let i=0;i<w;i++,p+=4){
   let x=i-152,low=noise(x,y,58),mid=noise(x,y,21),high=noise(x,y,7),grain=noise(x,y,3);
   let shift=high*9+mid*22+low*34+grain*5-35;
   let a=smooth(clamp(.5+(x-3000+shift+S(y*.015)*23)/227)),b=smooth(clamp(.5+(y-3000+shift+C(x*.017)*32)/242));
   let t=Math.max(0,Math.min(8,F(1.3+low*3+mid*1.2+high+grain*.4+rand(10)*.022)));
   let edge=Math.min(x,5999-x,y,5999-y)+shift*.45;
   let road=trail(x,y)+shift*.46+grain*4+rand(3);
   let k=0;
   if(edge < -22)k=water[Math.min(8,Math.max(0,F(7+(edge+22)/15+mid*1.8+high*.65+rand(3)*.11)))];
   else if(edge< -13)k=stone[t+1]||stone[8];
   else if(road<23)k=stone[Math.min(8,Math.max(0,t-1+(road<18?1:0)+(road<11?1:0)))];
   for(let q=0;q<3;q++){
    const r=16-q*8;
    pixels[p+q]=k?((k>>r)&255):mix(mix((colors[0][t]>>r)&255,(colors[1][t]>>r)&255,a),mix((colors[2][t]>>r)&255,(colors[3][t]>>r)&255,a),b);
   }
   pixels[p+3]=255;
  }
 }
 ctx.putImageData(im,0,0);
 ctx.translate(152,152);
 for(let i=0;i<420000;i++){
  let x=rand(6304)-152,y=rand(6304)-152;
  const z=quadrant(x,y),c=biomes[z];
  if(Math.min(x,6000-x,y,6000-y)<-36){
   for(let t=0;t<4;t++)box(x+rand(18),y+rand(6),rand(11)+1,1,rand(3)?'#59ccc635':'#8fefeb80');
   continue;
  }
  let d=trail(x,y);
  if(d<21){
   for(let q=0;q<4;q++)box(x+rand(8),y+rand(6),rand(5)+2,rand(2)+1,rand(3)?'#72583e40':'#fff7b957');
   if(!rand(3)){
    let l=rand(6)+4;
    box(x,y,l,4,'#604d4356');box(x+1,y-1,l-2,4,'#b8a786');box(x+2,y-1,l-4,1,'#e5d19f');
   }
   continue;
  }
  let f=rand(16);
  ctx.globalAlpha=.66;
  if(f<=5){
   // blades arranged in little V-shaped tufts
   for(let t=0;t<3+rand(5);t++){
    let u=x+rand(13),v=y+rand(10),h=rand(3)+2;
    line(u,v,u-2,v-h,c[2],2);line(u+1,v-1,u+3,v-h-1,c[6]);box(u+3,v-h-1,1,1,c[7]);
   }
  }else if(f===6){
   ctx.globalAlpha=.96;
   for(let t=0;t<4;t++){
    let u=x+rand(16),v=y+rand(11);
    box(u,v,2,3,c[1]);box(u-1,v,4,2,rand(3)?['#fff1be','#ffdd71','#61e8ee','#737acf'][z]:'#fe9571');box(u,v-1,2,2,'#fffdbb');
   }
  }else if(f===7){
   let l=rand(6)+4;
   oval(x+2,y,l+1,l*.48,'#0d233655');block(x-l,y-l*.95,l*2,l,'#678083','#405764','#aac1ad');
   box(x-2,y-l+2,4,1,'#94a99b');
  }else{
   for(let t=0;t<6;t++)box(x+rand(14),y+rand(8),rand(5)+2,1+rand(2),rand(2)?'#04272d39':'#edff9c51');
  }
  ctx.globalAlpha=1;
 }
 return bg;
}

function crown(x,y,r,c,tone){
 function tuft(u,v,h,col){
  box(u-h*.7,v-h*.66,h*1.4,h*1.17,col);
  box(u-h,v-h*.29,h*2,h*.65,col);
  box(u-h*.44,v-h*.83,h*.86,h*1.47,col);
 }
 tuft(x,y+3,r,c[0]);tuft(x,y,r,c[1]);
 for(let i=0;i<17;i++){
  let a=i*.38,d=.7+rand(4)*.06;
  const u=x+C(a)*r*d,v=y+S(a)*r*d*.71;
  let s=r*(.33+rand(4)*.045);
  tuft(u,v,s,c[0]);tuft(u,v-3,s,c[1]);
 }
 for(let j=1;j<=4;j++){
  let n=1-j*.108;
  tuft(x-j,y-j*2,r*n,c[j]);
  for(let i=0;i<21;i++){
   let a=i*.31,d=n*(.78+rand(6)*.063);
   let u=x+C(a)*r*d-j,v=y+S(a)*r*d*.64-j*2;
   tuft(u,v,r*.25,c[j]);
   box(u-1,v-r*.18,4,2,c[j+1]);
  }
 }
 for(let i=0;i<r*2;i++){
  let u=x+rand(r*1.5)-r*.78,v=y-r*.76+rand(r);
  box(u,v,rand(4)+2,2,pick([c[4],c[5],c[3]]));box(u+3,v-2,2,2,c[4]);
 }
}
function tree(z,i){
 const c=flora[z];
 if(i===3){ // Low bushes
  crown(-12,-6,13,c);crown(7,-4,10,c);crown(0,-14,11,c);return;
 }
 for(let d of [-1,1]){
  line(0,-27,19*d,-47,bark[0],6);line(1,-28,18*d,-47,bark[2],3);
  line(0,-12,12*d,0,bark[0],5);line(0,-10,11*d,-1,bark[1],3);
 }
 box(-7,-50,16,51,bark[0]);box(-6,-47,13,46,bark[1]);
 box(-5,-47,5,42,bark[2]);box(-4,-27,2,19,bark[3]);
 box(3,-23,1,21,bark[2]);box(1,-15,2,9,bark[2]);
 if(i===2 || z===3){
  for(let l=0;l<4;l++){
   let y=-17-l*15,w=39-l*7;
   for(let j=0;j<5;j++){
    let a=w-j*2;
    poly(c[j],-a,y-3*j,0,y-35-3*j,a,y-3*j,5,y-1-3*j,-1,y+5-3*j,-10,y-3*j);
    for(let m=-a;m<a;m+=4){
     let v=y-j*3-rand(10)+4;
     box(m,v,rand(6)+3,3,c[j]);box(m,v-2,4,3,c[j+1]);
    }
   }
  }
 }else{
  crown(21,-39,20,c);crown(-11,-32,17,c);crown(-22,-52,20,c);
  crown(9,-58,23,c);crown(-6,-74,24,c);
  if(i===0)crown(-14,-81,14,c);
  if(z===2){
   for(let j=0;j<6;j++){
    let u=rand(62)-31,v=rand(16)-32;
    box(u,v-18,1,22,c[3]);gem(u,v,4,'#a7efff');glow(u,v,9,'#54d6f9a2');
   }
  }
 }
}
function lantern(x,y,tint){
 box(x-6,y-7,13,12,'#472c32');box(x-5,y-6,11,9,'#e8903c');box(x-3,y-7,7,10,'#ffd66c');
 box(x-7,y-9,15,3,'#4c3d3d');box(x-6,y+3,13,2,'#573537');box(x-2,y+5,5,3,'#c8562d');box(x-1,y+7,3,5,'#fd9b45');
 glow(x,y,26,tint);
}
function arch(){
 for(let d of [-1,1]){
  block(d*36-13,-11,26,13,'#696e73','#273b4b','#a0ae91');
  block(d*36-10,-56,20,47,'#798e88','#435567','#e2d5a0');
  block(d*36-13,-60,26,12,'#8ea28d','#354d62','#f4df99');
  box(d*36-5,-46,3,34,'#485864');box(d*36+1,-46,3,34,'#bfb785');
  box(d*36-8,-31,16,3,'#b98b4d');gem(d*36,-36,7,'#604748');
  gem(d*36,-36,5,'#e9b959');gem(d*36,-36,3,'#fff1a1');
 }
 for(let j=0;j<11;j++){
  let a=pi+j*pi/11,b=a+pi/11-.022;
  let stone=(v,w,c)=>poly(c,v*C(a),-50+v*S(a),w*C(a),-50+w*S(a),w*C(b),-50+w*S(b),v*C(b),-50+v*S(b));
  stone(25,47,'#233747');stone(27,46,'#637682');stone(37,46,'#8da298');stone(43,46,'#c6c69e');stone(27,30,'#d9b76d');
 }
 gem(0,-83,21,'#253d4c');gem(0,-83,18,'#dfb464');gem(0,-83,13,'#34535e');
 gem(0,-83,10,'#56e6d8');gem(0,-83,6,'#f1ffc0');glow(0,-83,26,'#90ffc78a');
 for(let d of [-1,1]){
  line(d*42,-60,d*55,-60,'#342d2a',3);line(d*53,-60,d*53,-48,'#342d2a');
  lantern(53*d,-42,'#ffb62f77');
 }
}
function standard(z){
 const c=flora[z];
 line(-1,-64,-1,1,'#27303a',5);line(0,-61,0,-2,'#ad8653',3);box(0,-57,1,46,'#ffde85');
 block(-6,-3,15,6,'#516064','#2f4452','#909687');
 line(-6,-57,29,-57,'#704439',3);line(-6,-57,29,-57,'#ecb663');
 gem(1,-64,7,'#dbab59');gem(1,-64,3,'#fcf5b1');
 poly('#262036',4,-55,29,-55,29,-25,17,-14,4,-24);
 poly(c[2],5,-54,28,-54,28,-26,17,-16,5,-25);
 line(6,-54,6,-25,c[3],2);box(23,-53,3,27,c[1]);
 line(7,-27,17,-19,'#efbd68');line(17,-19,26,-27,'#efbd68');
 gem(16,-37,11,'#f5c865');gem(16,-37,8,c[1]);gem(16,-37,5,'#fff3ad');
}

function column(x,y,flame){
   let col=night?'#3a535d':'#506c70';
   oval(x,y+1,23,7,'#081c27a0');
   block(x-16,y-10,32,11,col,'#213b48','#90a799');
   block(x-12,y-31,24,23,col,'#263f4b','#9eb2a3');
   box(x-7,y-28,2,17,'#7d958c');box(x+3,y-29,2,17,'#263c47');
   block(x-15,y-38,30,10,col,'#263d45','#abc0a9');
   if(flame){
     box(x-9,y-42,18,5,'#513e33');box(x-10,y-43,20,2,'#c19450');
     glow(x,y-49,39,'#ffa74572');
     poly('#ec5d25',x-5,y-41,x-10,y-51,x-5,y-50,x-3,y-63,x+2,y-57,x+2,y-70,x+8,y-53,x+7,y-44,x+4,y-41);
     poly('#ffb52f',x-5,y-42,x-7,y-48,x-3,y-47,x-1,y-57,x+1,y-53,x+4,y-61,x+5,y-46,x+3,y-42);
     poly('#fff7af',x-2,y-42,x-4,y-47,x-1,y-46,x+2,y-52,x+3,y-44,x+2,y-42);
     for(let f=0;f<7;f++)box(x+rand(18)-9,y-rand(20)-56,1,2,'#fcca68');
   }else{box(x-12,y-40,24,4,moss[1]);box(x-13,y-39,14,3,moss[3]);box(x-11,y-37,3,11,moss[2])}
 }
const night=true,moss=['#184345','#26564e','#2a6353','#3d745b'];

// Cloth awnings, tiled roofs, beacon outposts and the old ring road.
function lodge(z){
 const c=flora[z];
 block(-41,-44,82,47,'#c59666','#654041','#edc88b');
 for(let dx of [-36,-13,10,34]){
  box(dx,-36,6,39,'#4f3837');box(dx+2,-31,2,31,'#946341');
 }
 for(let x of [-29,19]){
  box(x,-27,12,18,'#423744');box(x+1,-24,10,11,'#ffad43');box(x+5,-24,2,12,'#9e5432');
  box(x+1,-20,10,2,'#975f3d');glow(x+6,-18,21,'#ffb4576c');
 }
 block(-8,-27,18,30,'#78503d','#522f34','#edb85e');
 box(4,-12,3,3,'#ffdd65');
 block(21,-77,13,38,'#766765','#4c4444','#afa284');
 for(let i=0;i<7;i++){
  let w=53-4*i,y=-32-i*6;
  box(-w,y,2*w,9,'#372b38');box(-w+1,y+1,2*w-2,6,c[1]);
  for(let x=-w+2;x<w-5;x+=6){
   box(x,y-1,6,7,pick([c[2],c[2],c[3]]));box(x,y,1,6,c[1]);box(x+1,y-2,5,2,c[4]);
  }
  if(i===6)block(-w-3,y-6,w*2+6,8,'#9c6f42','#65403a','#f8ce70');
 }
 for(let d of [-1,1])lantern(43*d,-22,'#ffb93b8c');
}
function hollow(x,y,r,z){
 // Pools are shallow, with reeds and lily pads along the edge.
 ctx.save();ctx.translate(x,y);
 let p=['#183e50','#256575','#308693','#5eb5a3','#a2d59f'];
 if(z===3)p=['#37789b','#4496b8','#6ab9ce','#8bd6dd','#d4f9ec'];
 if(z===2)p=['#242f5a','#324471','#336a8b','#329697','#49c8bb'];
 for(let j=0;j<5;j++){
  oval(0,0,r-6*j,r*.63-4*j,p[4-j]);
  for(let i=0;i<140;i++){
   let a=pi*i/70,dx=(r-7*j+5*C(a*4))*C(a),dy=(r*.63-5*j+4*S(a*3))*S(a);
   oval(dx,dy,13,7,p[4-j]);
  }
 }
 for(let i=0;i<350;i++){
  let a=rand(628)/100,d=rand(r)*.9;
  let dx=d*C(a),dy=d*S(a)*.58;
  box(dx,dy,3+rand(14),rand(2)+1,p[2]+(rand(2)?'88':'55'));
  if(rand(10)===0)box(dx,dy,11,1,'#ccffff91');
  if(d>r*.5 && rand(6)===0 && z!==3){
   oval(dx,dy,9,4,'#154649');oval(dx-1,dy-2,8,4,'#5ea455');box(dx-2,dy-4,6,2,'#bace66');
   if(rand(2)===0){oval(dx,dy-5,3,2,'#ee899f');box(dx-1,dy-8,2,4,'#ffd9bb')}
  }
 }
 for(let i=0;i<86;i++){
  let a=rand(628)/100,u=C(a)*(r+13),v=S(a)*(r*.63+10);
  if(rand(2))block(u,v,5+rand(6),3+rand(6),'#637889','#395865','#b1cbb9');
  else line(u,v,u-3,v-7-rand(8),flora[z][3],2);
 }
 // Little plank causeway.
 for(let j=-r-17;j<r+19;j+=7){
  box(j,-12,8,34,'#1729379e');box(j,-16,7,32,'#4c3540');
  box(j,-14,6,28,pick(['#926348','#ae7957','#b98960']));box(j,-13,6,1,'#ffc580');
  box(j+1,-11,1,20,'#eebd7d66');box(j+3,9,2,2,'#54413d');
  if((j+r+17)%35===0){
   for(let d of [-1,1])block(j,15*d-8,7,10,'#664545','#48343a','#ffd784');
  }
 }
 ctx.restore();
}
function props(){
 const sheet=paint(8*128,4*144);
 for(let j=0;j<32;j++){
  ctx.save();ctx.translate(j%8*128+64,F(j/8)*144+128);
  if(j>=28)lodge(j-28);
  if(j<16)tree(F(j/4),j%4);
  if(j>=16&&j<20)standard(j-16);
  if(j===20)arch();
  if(j===21)column(0,0,true);
  if(j===22)column(0,0,false);
  if(j===23){
   box(-2,-46,5,47,'#422b32');box(-1,-45,2,43,'#bb7f4e');
   box(-4,-46,22,4,'#704538');box(-3,-46,20,1,'#f5bc6a');box(12,-44,1,9,'#402934');
   lantern(12,-31,'#fd9e398b');
  }
  if(j>=24&&j<=27) {
   let c=sprites[j-24];
   for(let m=0;m<4;m++)block(-24+4*m,-7-7*m,48-8*m,9,'#648289','#2a485a','#cbd4ac');
   gem(0,-62,35,c[0]);gem(0,-62,32,c[2]);gem(0,-62,26,c[3]);
   poly(c[4],0,-93,-2,-57,-20,-62);poly(c[1],-2,-57,20,-62,0,-31);
   gem(0,-62,13,'#ffebaa');gem(0,-62,9,c[1]);gem(0,-62,6,'#fffaa7');
   glow(0,-59,55,c[3]+'60');
  }
  ctx.restore();
 }
 save('props',sheet);return sheet;
}

function plaza(x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r/100,r/100);
 const slabs=['#536c76','#466470','#526c6e','#637c79','#6d8280'];
 for(let a=0;a<36;a++){
  let from=a*pi/18,to=(a+1)*pi/18-.011;
  const wedge=(l,h,c)=>poly(c,l*C(from),l*S(from),h*C(from),h*S(from),h*C(to),h*S(to),l*C(to),l*S(to));
  wedge(8,96,'#21394a');wedge(24,94,pick(slabs));wedge(70,73,'#2a4149');
  wedge(77,79,'#c9ba87');wedge(91,94,'#96afa0');
  gem(85*C(from+.08),85*S(from+.08),a%3===0?4:2,a%3?'#a5b9a5':'#ffce76');
 }
 oval(0,0,61,61,'#273e4c');
 for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++){
  let u=i*24+(j&1)*12-12,v=j*12;
  if(dist(u+12,v+6)>52)continue;
  box(u,v,23,11,pick(slabs));box(u+2,v,19,1,'#99ac95');box(u+2,v+10,19,1,'#2b4f5c');
 }
 for(let i=0;i<4;i++)arc(0,0,65+i*2,65+i*2,i===1?'#e9c478':'#344d57');
 for(let d=0;d<8;d++){
  let a=d*pi/4;
  line(0,0,58*C(a),58*S(a),'#a1c4a080',2);
  gem(67*C(a),67*S(a),7,'#233e52');gem(67*C(a),67*S(a),5,'#f6cf73');
 }
 arc(0,0,38,38,'#c9ab6d',2);arc(0,0,33,33,'#b4d19f');
 gem(0,0,23,'#24434b');gem(0,0,19,'#bd9958');gem(0,0,14,'#235862');gem(0,0,10,'#8eebcd');
 ctx.restore();
}
function world(sheet){
 const bg=ground();
 const list=[],avoid=[[2811,2880,108],[2965,2780,62],[2744,2856,71],[3100,2775,63]];
 function place(id,x,y){
  list.push([id,x,y]);
  if(id<16){
   const r=(id%4===3?14:38);
   oval(x+r*.23,y-2,r,r*.46,'#0a253b6d');
   for(let t=0;t<42;t++){
    let a=t*.16;oval(x+C(a)*r+r*.21,y-1+S(a)*r*.44,rand(6)+2,rand(4)+2,'#142c3c30');
   }
  }else oval(x+2,y,id===23?10:18,6,'#091b29a5');
 }
 plaza(3000,3000,100);
 place(20,3000,2994);
 for(let z=0;z<4;z++){
  let a=z%2?1:-1,b=z>1?1:-1;
  let x=3000+a*1930,y=3000+b*1930;
  plaza(x,y,72);place(24+z,x,y);
  place(16+z,x-46,y-34);place(16+z,x+42,y-34);
  place(21,x-43,y+40);place(21,x+43,y+40);
  place(16+z,3000+82*a,3000+38*b);
  place(21,3000+44*a,3000+82*b);
  place(22,3000+115*a,3000+67*b);
  place(23,3000+212*a,3000+161*b);
  place(16+z,3000+340*a,3000+220*b);
  for(let m=0;m<8;m++)place(23,x+a*(m-4)*141,y+58*b);
  for(const [rx,ry] of [[790,1275],[2540,1930],[1510,690],[1930,1030],[510,2360]]){
   let u=3000+a*rx,v=3000+b*ry;
   hollow(u,v,106+rand(48),z);
   avoid.push([u,v,160]);
   place(23,u-128,v-22);place(23,u+125,v-22);
  }
  for(const [rx,ry] of [[560,510],[1440,1390],[2390,2470],[2069,678],[823,1940]]){
   let u=3000+a*rx,v=3000+b*ry;
   avoid.push([u,v,144]);
   place(28+z,u-82,v-29);place(28+z,u+57,v-70);
   place(16+z,u+18,v+22);place(23,u-16,v+32);place(21,u-9,v-20);
   place(22,u+74,v+44);place(22,u-62,v+63);
  }
  for(let t=500;t<3000;t+=247){
   place(23,3000+a*t,3000+b*50);
   place(23,3000+a*53,3000+b*t);
  }
 }
 for(let i=0;i<11800;i++){
  let x=rand(6000),y=rand(6000),z=quadrant(x,y),type=rand(4);
  if(trail(x,y)<(type===3?29:46)||dist(x-3000,y-3000)<157||dist(Math.abs(x-3000)-1930,Math.abs(y-3000)-1930)<113)continue;
  if(avoid.some(([u,v,r])=>dist(x-u,y-v)<r))continue;
  if(list.some(([id,u,v])=>dist(x-u,y-v)<(type===3?22:41)))continue;
  place(z*4+type,x,y);
  if(type!==3&&rand(2))place(z*4+3,x+rand(57)-28,y+rand(24));
 }
 list.sort((a,b)=>a[2]-b[2]);
 fs.writeFileSync(path.join(dir,'world.csv'),list.map(item=>item.join(',')).join('\n'));
 // Quantize the entire land once so no visible palette edge
 // coincides with a server seam. Individual 3152px textures fit 4K GPUs.
 writeTerrain(bg.toBuffer('image/png')).catch(e=>{console.error(e);process.exitCode=1});
 for(let [i,x,y] of list)ctx.drawImage(sheet,i%8*128,F(i/8)*144,128,144,x-64,y-128,128,144);
 const map=paint(1200,1200);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(bg,152,152,6000,6000,0,0,1200,1200);
 save('map',map);
}
async function writeTerrain(image){
 const baked=await sharp(image).png({palette:true,effort:2,colours:256,dither:0}).toBuffer();
 for(let j=0;j<4;j++){
  await sharp(baked).extract({left:j%2*3152,top:F(j/2)*3152,width:3152,height:3152})
   .png({palette:true,colours:256,effort:1,dither:0}).toFile(path.join(dir,'land'+j+'.png'));
 }
}
world(props());

function vault(){
 const width=820,height=820,cx=410,cy=390;
 const bg=paint(width,height);
 const rocks=night?['#354958','#39505d','#344856','#405661','#344a58']:['#566b70','#53696d','#5a7071','#4b6469','#51676d'];
 const moss=night?['#184345','#26564e','#2a6353','#3d745b']:['#254c46','#396551','#4e7955','#648453'];
 box(0,0,width,height,night?'#132835':'#243f44');ctx.translate(cx,cy);
 for(let j=-26;j<27;j++){
   for(let i=-14;i<15;i++){
     let x=i*34+17*(j&1)-8,y=j*17-4;
     let base=rocks[rand(rocks.length)];
     poly(base,x+2,y,x+30,y,x+33,y+2,x+33,y+13,x+31,y+16,x+2,y+16,x,y+14,x,y+2);
     box(x+3,y,26,1,'#bdd0b035');box(x,y+3,1,11,'#b4cbb723');
     box(x+3,y+15,28,1,'#15263543');
     if(!rand(4)){line(x+23,y,x+16,y+5,'#233944aa');line(x+16,y+5,x+19,y+9,'#233944aa')}
     for(let q=0;q<5;q++)box(x+rand(25)+3,y+rand(12)+2,rand(5)+1,1,rand(2)?'#afcebc1e':'#00162720');
   }
 }
 for(let i=0;i<60;i++){
   const a=i*pi/30,b=(i+1)*pi/30-.006;
   const slab=(r,s,k)=>poly(k,C(a)*r,S(a)*r*.68,C(a)*s,S(a)*s*.68,C(b)*s,S(b)*s*.68,C(b)*r,S(b)*r*.68);
   slab(147,178,'#223742');slab(149,176,rocks[rand(rocks.length)]);slab(154,156,'#95ad9b');slab(167,169,'#829789');
   const t=(a+b)/2;gem(C(t)*161,S(t)*110,i%5===0?4:2,i%5===0?'#e6bc72':'#8ba397');
 }
 arc(0,0,119,81,'#855f33a8',2);arc(0,0,117,80,'#caba80c9');arc(0,0,110,75,'#d5c19766');
 for(let i=0;i<16;i++){
   let a=i*pi/8;line(C(a)*111,S(a)*75,C(a)*118,S(a)*80,'#c8ad71',1)
 }
 for(let i=0;i<32;i++){
   let a=i*pi/16;gem(C(a)*133,S(a)*90,i%4===0?5:2,'#b4b18688')
 }
 for(let i=0;i<4300;i++){
   let x=rand(840)-420,y=rand(840)-420;
   if(x*x+y*y*2.16<31600+rand(7000))continue;
   let z=rand(10)+2;
   box(x-z,y-2,z*2,rand(5)+2,moss[rand(3)]);box(x-1,y-4,z,3,moss[rand(4)]);
   if(rand(5)===0)line(x,y,x-2,y-7,moss[3],2)
 }

 for(let d of [-1,1]){
  column(128*d,-81,false);column(179*d,-16,true);column(202*d,68,false);column(140*d,109,true);
  column(88*d,200,true);column(134*d,-202,true);
  column(230*d,181,false);column(213*d,-154,false);
 }
 for(let i=0;i<80;i++){
  let x=rand(740)-370,y=rand(740)-370;
  if(Math.abs(x)<266&&y<291&&y>-250)continue;
  crown(x,y,rand(19)+14,flora[0]);
 }
 for(let i=0;i<380;i++){
  let x=rand(680)-340,y=rand(680)-340;
  box(x,y,1+rand(2),1,rand(2)?'#ebc378a3':'#bdffdd96');
 }
 glow(0,-15,246,'#68dac21d');save('vault',bg);
}
vault();
