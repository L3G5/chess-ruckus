import {sampleMove,sampleVictim,clockTime} from '../choreography/index.ts'
import {writeFileSync} from 'node:fs'
const notes=[]
const events=[
 ['bn','knight tips through horizontal',p=>p.pitch<=-Math.PI/2],
 ['bn','knight upside down',p=>p.pitch<=-Math.PI],
 ['rn','horse leans 45 degrees',p=>Math.abs(p.roll)>=Math.PI/4],
 ['rn','horse leans 60 degrees',p=>Math.abs(p.roll)>=Math.PI/3],
 ['pn','horse turns 90 degrees',p=>Math.abs(p.yaw)>=Math.PI/2],
 ['qq','first queen gives back to crowd',p=>Math.abs(p.yaw)>=Math.PI],
 ['qq','second queen gives back to crowd',(_,p)=>Math.abs(p.yaw)>=Math.PI],
 ['rr','rook peaks',(_,__,t)=>t>=.6435],
 ['nb','bishop compresses',p=>p.stretch<=.55],
 ['pb','bishop reaches second syllable',(_,__,t)=>t>=.613],
 ['br','first vibration peak',(_,__,t)=>t>=.5113],
 ['rb','bishop peaks',(_,__,t)=>t>=.573],
 ['rq','queen turns 125 degrees',p=>Math.abs(p.yaw)>=125*Math.PI/180],
 ['bb','loser turns back more than 120 degrees',p=>Math.abs(p.yaw)>=2*Math.PI/3]
]
for(const [pair,tag,when] of events){
 const spec={role:pair[0],captured:pair[1],distance:2,seed:42,style:'court',slow:true}
 for(let i=4800;i<7900;i++){
  const t=i/10000,p=sampleVictim(spec,t),m=sampleMove(spec,t)
  if(!when(p,m,t))continue
  notes.push([pair,tag,t,clockTime(t,true).toFixed(4),p.scale.toFixed(3),p.stretch.toFixed(3),p.lift.toFixed(3)])
  break
 }
}
const table=[['pair','action','authored','slow clock','scale','stretch','base height'],...notes].map(row=>row.join('\t')).join('\n')
console.log(table)
writeFileSync('work/critic-full-cast/.cache/cues.tsv',table+'\n')
