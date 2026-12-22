// Original mono PCM sounds for Stoneward. Run with Node, no dependencies.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve(__dirname, '../assets');
fs.mkdirSync(dir,{recursive:true});
const rate=24000, tau=Math.PI*2, s=Math.sin, exp=Math.exp;
let samples,seed=38171;
function random(){
 seed=(1664525*seed+1013904223)>>>0;
 return seed/2147483648-1;
}
function sound(name,seconds,draw,volume=.65){
 samples=new Float32Array(Math.floor(seconds*rate));
 draw();
 const n=samples.length, out=Buffer.alloc(44+2*n);
 out.write('RIFF');out.writeUInt32LE(out.length-8,4);
 out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);
 out.writeUInt16LE(1,20);out.writeUInt16LE(1,22);
 out.writeUInt32LE(rate,24);out.writeUInt32LE(2*rate,28);out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);
 out.write('data',36);out.writeUInt32LE(n*2,40);
 for(let i=0;i<n;i++){
  const fade=Math.min(1,i/34,(n-i)/300);
  out.writeInt16LE(Math.round(32700*fade*Math.tanh(samples[i]*volume)),44+i*2);
 }
 fs.writeFileSync(path.join(dir,name+'.wav'),out);
}
function add(at,duration,fn){
 const start=Math.round(at*rate),end=Math.min(start+Math.round(duration*rate),samples.length);
 for(let i=start;i<end;i++){
  const t=(i-start)/rate;
  samples[i]+=fn(t)*Math.min(1,(end-i)/300,t*1100);
 }
}
function tone(at,hz,duration,amp,slide=0){
 add(at,duration,t=>amp*s(tau*(hz*t+slide*t*t/(2*duration)))*exp(-5*t/duration));
}
function hiss(at,length,brightness,amp,attack=0){
 let value=0,slow=0;
 add(at,length,t=>{
  value+=brightness*(random()-value);
  slow+=.045*(value-slow);
  const u=t/length;
  const env=u<attack?u/attack:exp(-5*(u-attack)/(1-attack));
  return (value-slow)*amp*env;
 });
}
function pluck(at,hz,amp,len=1.7){
 add(at,len,t=>{
  const p=tau*hz*t,env=exp(-5*t/len)*Math.min(1,t*115);
  return amp*env*(s(p+.18*s(2*p)*env)+.32*s(2.006*p)*env+.12*s(4.01*p)*env);
 });
}
function crash(at,hz,level){
 hiss(at,.29,.72,level*.5);tone(at,hz,.28,level,-hz*.8);
 for(const partial of [2.1,3.4,5.93,7.21])tone(at,hz*partial,.39,level*.14);
}
sound('slash',.23,()=>{hiss(0,.21,.34,.75,.35);tone(.032,850,.14,.15,-720)});
sound('heavy',.45,()=>{hiss(0,.31,.18,1.1,.29);tone(.01,210,.38,.68,-180);crash(.062,153,.45)});
sound('whirl',.53,()=>{for(let i=0;i<3;i++){hiss(i*.122,.29,.4,.76,.4);tone(i*.12,710+i*150,.15,.13,-390)}});
sound('impact',.27,()=>{crash(0,218,.44);tone(.005,1278,.135,.27,-200)});
sound('hurt',.33,()=>{hiss(0,.21,.38,.77);tone(0,157,.32,.7,-110);tone(.02,227,.25,.18,-154)});
sound('dash',.38,()=>{hiss(0,.38,.19,1.4,.17);tone(0,612,.27,.21,-519)});
sound('break',.54,()=>{for(let i=0;i<8;i++)tone(.012*i,1900+random()*830,.22,.18,-355);hiss(0,.2,.95,.52)});
sound('step',.14,()=>{tone(0,123,.084,.2,-68);hiss(0,.12,.19,.32);hiss(.02,.07,.58,.11)});
sound('warning',.84,()=>{for(let t of [0,.27,.54]){tone(t,622,.27,.43,80);tone(t,311,.22,.33,48)}});
sound('slam',.88,()=>{tone(0,92,.84,1,-60);hiss(0,.77,.13,2.6);crash(.022,127,.94);hiss(.24,.43,.4,.27)});
sound('phase',1.2,()=>{for(let i=0;i<4;i++){tone(i*.14,139-i*5,.68,.61,-32);hiss(i*.11,.43,.16,1)}});
const hz=m=>440*2**((m-69)/12);
for(const [id,notes] of Object.entries({enter:[62,69,74,76],ui:[79],heal:[74,78,81,86],loot:[76,81,88],win:[62,69,74,78,81,86],fail:[62,57,53,50]})){
 const speed=id==='win'||id==='fail'?.174:id==='enter'?.133:.069;
 sound(id,speed*notes.length+(id==='ui'?.19:1.25),()=>notes.forEach((n,i)=>pluck(i*speed,hz(n),id==='ui'?.2:.4,id==='ui'?.18:1.2)));
}
// A 16-bar landscape theme. Plucks and a soft moving fifth in the low strings.
function song(name,battle){
 const beat=battle?.3975:.635;
 const chords=[[38,57,62,65,69],[34,53,58,62,65],[41,57,60,65,69],[36,55,60,64,67],
               [38,57,62,65,69],[31,50,55,58,62],[34,53,58,62,65],[33,52,57,62,64]];
 const melody=[[74,null,77,81],[79,77,null,74],[72,null,69,72],[76,74,72,null],
               [69,74,null,81],[79,77,74,null],[72,74,77,79],[76,null,74,null]];
 sound(name,beat*64,()=>{
  for(let bar=0;bar<16;bar++){
   const t=bar*beat*4,chord=chords[bar%8];
   for(const note of [chord[0],chord[1],chord[2]]){
    const f=hz(note);
    add(t,beat*5,u=>.09*Math.min(1,u/.4)*s(Math.PI*u/(beat*5))*(s(tau*f*u)+.6*s(tau*(f+.48)*u)));
   }
   for(let j=0;j<8;j++){
    const at=t+beat*.5*j;
    const f=hz(chord[[1,2,3,2,4,3,2,3][j]]);
    if(battle || j%2===0 || bar%3===0)pluck(at,f,.088,beat*2.2);
    if(battle && j%2===0){tone(at,j===0?92:124,.34,j===0?.43:.22,-60);hiss(at,.21,.23,.21)}
    if(battle && (j===3 || j===7))hiss(at,.14,.85,.085);
   }
   for(let j=0;j<4;j++){
    let m=melody[bar%8][j];
    if(!m)continue;
    if(bar>=8 && j===2)m+=battle?-5:7;
    const at=t+j*beat;
    pluck(at,hz(m),.124,beat*3);
    pluck(at+beat*.75,hz(m),.029,beat*2.4);
   }
  }
 },.48);
}
song('meadow',false);
song('citadel',true);

sound('critical',.43,()=>{crash(0,191,.5);tone(.018,1620,.22,.33,-400);tone(.04,2770,.31,.16);hiss(.04,.26,.66,.41)});
sound('camp',1.65,()=>[62,69,73,76].forEach((m,i)=>pluck(i*.12,hz(m),.39,1.13)));
sound('light',2.42,()=>{
 for(const [i,m] of [62,69,74,78,81,86].entries()){
  pluck(i*.145,hz(m),.35,1.48);tone(i*.145,hz(m)*2,.82,.07)
 }
 hiss(.04,1.55,.045,.31,.39)
});
sound('forge',2.35,()=>{
 for(const at of [0,.28]){
  crash(at,186,.47);
  for(const [i,f] of [770,1050,2089,2811].entries())tone(at,f,.51,.19/(1+i*.5),-32);
 }
 for(const [i,m] of [62,69,74,81,86].entries())pluck(.34+i*.095,hz(m),.38,1.49);
 hiss(.37,1.27,.053,.22,.32);
});
