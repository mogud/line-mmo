// Optional local tour export. Run from line-mmo after Stoneward.exe --record.
// node client/tools/encode.cjs [path-to-ffmpeg] [unpacked-game-directory]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root=process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(__dirname,'../../dist');
const capture=path.join(root,'capture');
const rate=24000;
const rows=fs.readFileSync(path.join(capture,'track.txt'),'utf8').trim().split(/\r?\n/).map(row=>row.split(' '));
const frames=rows.filter(r=>r[1]==='frame');
if(!frames.length)throw Error('Empty track');
const length=Number(frames.at(-1)[2])+1;
let index=0;
const vid=['ffconcat version 1.0'];
for(let i=0;i<length;i++){
 while(index+1<frames.length && Number(frames[index+1][2])<=i)index++;
 vid.push("file '"+Number(frames[index][2])+".bmp'", "option framerate 30", "duration 0.03333333");
}
fs.writeFileSync(path.join(capture,'frames.txt'),vid.join('\n'));
const mix=new Float32Array(Math.ceil(length*rate/30)),buffer=Buffer.alloc(mix.length*2);
function sound(ms,id,gain=1,limit=Infinity){
 if(!/^[a-z]+$/.test(id))throw Error("Unknown cue");
 const source=fs.readFileSync(path.join(root,'assets',id+'.wav'));
 const pos=Math.round(ms*rate/1000);
 const period=(source.length-44)/2;
 const loop=id==='meadow'||id==='citadel';
 const n=Math.min(loop?Infinity:period,mix.length-pos,limit*rate/1000);
 for(let i=0;i<n;i++){
  mix[pos+i]+=source.readInt16LE(44+(i%period)*2)/32768*gain*Math.min(1,(n-i)/300);
 }
}
let step=0,track='',since=0,finished=false;
for(let [t,kind,num,room,walk] of rows){
 const time=Number(t);
 if(kind!=='frame'){
  if(kind==='win'||kind==='fail')finished=true;
  sound(time,kind);continue
 }
 if(!finished && walk==='true' && time>=step){sound(time,'step');step=time+241}
 let music=Number(room)>=2000?'citadel':'meadow';
 if(music!==track){
  if(track)sound(since,track,1,time-since);
  track=music;since=time;
 }
}
if(track)sound(since,track);
for(let i=0;i<mix.length;i++){
 const fade=Math.min(1,(mix.length-i)/(rate*.36));
 buffer.writeInt16LE(Math.round(32000*fade*Math.tanh(.79*mix[i])),i*2);
}
fs.writeFileSync(path.join(capture,'sound.pcm'),buffer);
console.log(frames.length+' recorded frames in '+(length/30).toFixed(2)+'s');
const result=spawnSync(process.argv[2]||'ffmpeg',[
 '-y','-v','error','-f','concat','-safe','0','-i','frames.txt',
 '-f','s16le','-ar',String(rate),'-ac','1','-i','sound.pcm',
 '-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',
 '-r','30','-c:a','aac','-b:a','96k','-movflags','+faststart',
 path.join(root,'Stoneward-tour.mp4')
],{cwd:capture,stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status;
