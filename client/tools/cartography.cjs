// Stoneward field chart. Symbols and paths use the same game coordinates
// as paint.cjs. The map is illustrated at print scale to stay legible.
'use strict';
const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'), path=require('node:path');
const {sin:S,cos:C,round:R,PI:pi,abs:A}=Math;
const pools=[[790,1275],[2540,1930],[1510,690],[1930,1030],[510,2360]];
const shelters=[[560,510],[1440,1390],[2390,2470],[2069,678],[823,1940]];
function trail(x,y){
 const dx=A(x-3000),dy=A(y-3000),t=(dy+dx)*.5,sign=(x>3000)===(y>3000)?1:-1;
 const diagonal=A((dx-dy)*.707+S(t*pi/190)*Math.min(t/9,34)*sign);
 const ring=Math.min(Math.max(dx-572,A(dy-570+S(dx*pi/190)*45)),Math.max(dy-572,A(dx-570+S(dy*pi/285)*56)));
 const outer=Math.min(Math.max(dx-1932,A(dy-1930+S(dx*pi/386)*61)),Math.max(dy-1932,A(dx-1930+S(dy*pi/193)*55)));
 const cross=Math.min(A(dx-S(y/93)*23),A(dy+S(x/71)*28))+7;
 return Math.min(diagonal,ring+3,outer+1,cross);
}
const woods=[
 ['#183e37','#2f6145','#4a865c','#77ad6a','#bada83'],
 ['#603e38','#974835','#cc7032','#eb974b','#ffdb7a'],
 ['#292749','#48396a','#725080','#a36cb0','#e19ee2'],
 ['#1f4058','#385d77','#578ba0','#8bbbc2','#ddf2da']
];
const land=[
 ['#396956','#47785c','#558666','#61916c','#729b6a','#83a970'],
 ['#93583f','#a46546','#b4764c','#c38952','#d39960','#e5ab67'],
 ['#474266','#564e72','#64577e','#705e88','#866d9b','#947aa9'],
 ['#477387','#517e90','#608d9e','#6f9da9','#7cabb6','#9abfc1']
];
function atlas(){
 const sheet=createCanvas(1200,1200),ctx=sheet.getContext('2d');
 let seed=74812;
 const rnd=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n|0;
 const box=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(R(x),R(y),R(w),R(h))};
 function spot(x,y,r,h,k){
  ctx.fillStyle=k;ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,2*pi);ctx.fill()
 }
 function shape(k,...p){
  ctx.fillStyle=k;ctx.beginPath();ctx.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
  ctx.closePath();ctx.fill();
 }
 function contour(x,y){
  return S(x/66+S(y/123)*1.9)+C(y/78+S(x/70)*.83)+S(x/19+y/23)*.27+C((x-y)/33)*.3+S(x/7+C(y/9))*.12
 }
 // Relief tones and edge hatching are continuous across the two central roads.
 for(let y=0;y<1200;y+=2)for(let x=0;x<1200;x+=2){
  const level=contour(x,y),z=(x+level*6+S(y/37)*4>600?1:0)+(y-level*4+C(x/26)*5>600?2:0);
  const h=level+3,i=Math.min(5,Math.max(h|0,0));
  let color=land[z][i];
  const route=Math.min(trail(x*5,y*5),A(5*x-3000),A(5*y-3000));
  if(route<37)color=route<12?'#ffde9a':route<23?'#d9aa68':'#715640';
  if(Math.min(x,y,1199-x,1199-y)<5+level*3)color='#335b68';
  box(x,y,2,2,color);
  if(route>=37&&h%1<.08)box(x,y,2,2,'#ffe8a638')
 }
 for(let i=0;i<13500;i++){
  let x=rnd(1200),y=rnd(1200);
  if(trail(5*x,5*y)<37)continue;
  box(x,y,rnd(4)+1,1,rnd(2)?'#0e2b392e':'#fff2bf35')
 }
 for(let y=25;y<1200;y+=50)for(let x=25;x<1200;x+=50){
  box(x-3,y,7,1,'#fff4b23f');box(x,y-3,1,7,'#fff4b23f')
 }
 const tokens=[];
 for(let i=0;i<450;i++){
  const x=rnd(1160)+20,y=rnd(1160)+20,z=(x>=600?1:0)+(y>=600?2:0);
  for(let j=0;j<6+rnd(6);j++){
   let u=x+rnd(77)-38,v=y+rnd(52)-26;
   if(trail(u*5,v*5)<95||u<15||u>1185||v<24||v>1186)continue;
   if(tokens.some(q=>(q.x-u)**2+(q.y-v)**2<119))continue;
   tokens.push({x:u,y:v,z,r:7+rnd(7)})
  }
 }
 for(let {x,y,z,r} of tokens.sort((a,b)=>a.y-b.y)){
  const c=woods[z];
  spot(x,y,r,r/3,'#1b263e6c');box(x-2,y-r,4,r,c[0]);
  if(z===1||z===2){
   spot(x,y-r,r*.87,r*.82,c[0]);spot(x-1,y-r-1,r*.83,r*.67,c[1]);
   spot(x-2,y-r-4,r*.72,r*.59,c[2]);spot(x-3,y-r-7,r*.55,r*.35,c[3]);
   box(x-5,y-r-9,4,2,c[4])
  }else{
   for(let q=0;q<3;q++){
    let a=r-q*2,b=y-r*q*.47-3;
    shape(c[0],x-a,b,x,b-a*1.32,x+a,b,x,b+2);
    shape(c[2],x-a+2,b-1,x,b-a*1.13,x+a-2,b-1,x,b);
    shape(c[z===3?4:3],x-a+3,b-2,x,b-a*1.18,x+2,b-a*.54);
   }
  }
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
  for(const [ox,oy] of pools){
   let x=600+sx*ox/5,y=600+sy*oy/5;
   for(let j=0;j<4;j++)spot(x,y,28-j*2,17-j*2,['#214552','#88d2ba','#368699','#245c79'][j]);
   for(let i=0;i<15;i++)box(x+rnd(34)-19,y+rnd(19)-10,3+rnd(4),2,'#b7f5db80');
   box(x-31,y-4,62,9,'#613935');
   for(let i=-30;i<31;i+=4)box(x+i,y-3,3,6,'#ebb175');
  }
  for(const [ox,oy] of shelters){
   const x=600+sx*ox/5,y=600+sy*oy/5;
   spot(x,y,15,11,'#4e372dcc');spot(x,y,13,9,'#d8ab6f');
  }
 }
 fs.writeFileSync(path.join(__dirname,'../assets/map.png'),sheet.toBuffer('image/png'));
}
module.exports={atlas,pools,shelters,trail};
if(require.main===module)atlas();
