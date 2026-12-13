import assert from 'node:assert/strict'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {readings} from './readings.mjs'
import {clockTime,captureWeight} from '../choreography/timing.ts'
import {sampleVictim} from '../choreography/index.ts'
const base=fileURLToPath(new URL('.',import.meta.url))
const root=fileURLToPath(new URL('../..',import.meta.url))
const folder=base+'.cache/'
const read=name=>readFileSync(folder+name,'utf8')
const casts=readdirSync(folder).filter(file=>file.endsWith('.jsonl')).flatMap(file=>read(file).trim().split('\n').map(JSON.parse))
const normalized=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')
const words=new Map()
const lengths=[[],[]]
for (const [pair,[,a,b,c,d]] of Object.entries(readings))for(const [i,text] of [a,b,c,d].entries()){
  const code=normalized(text)
  assert(code&&!words.has(code))
  assert(text.length<=[42,44][i%2])
  lengths[i%2].push(text.length)
  words.set(code,pair+' '+text)
}
console.log('Unique turns',words.size,'max RU/EN',...lengths.map(a=>Math.max(...a)))
let count=0,doubles=0
function audit(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    if(e.name.startsWith('.')||e.name.startsWith('vite')||e.name.startsWith('critic-')||['screens','dist','node_modules'].includes(e.name))continue
    const file=dir+'/'+e.name
    if(e.isDirectory()){audit(file);continue}
    if(!e.isFile()||!file.endsWith('.ts')||/\.(test|spec)\.ts$/.test(file))continue
    count++
    const text=readFileSync(file,'utf8')
    for(const [,quote,value] of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\n\\]){1,180})\1/g)){
      const k=normalized(value)
      if(words.has(k)){console.log('Other literal',file,words.get(k));doubles++}
    }
  }
}
for(const dir of ['src','work'])audit(root+'/'+dir)
console.log('Other TS files',count,'matching literals',doubles)
const table=['pair\tshrink starts\tclock\t.620\t.675\t.700\thalf scale\thalf scale clock']
for(const pair of [...Object.keys(readings),'nb','bb','br','qq','rr','pn']){
  const {spec}=casts.find(o=>o.before.pair===pair).before
  const scale=t=>sampleVictim(spec,t).scale
  let first=.4,half=.4
  while(scale(first)>=1)first+=.0001
  while(scale(half)>.5)half+=.0001
  table.push([pair,...[first,clockTime(first,true),scale(.62),scale(.675),scale(.7),half,clockTime(half,true)].map(x=>x.toFixed(3))].join('\t'))
}
console.log(table.join('\n'))
writeFileSync(folder+'timing.tsv',table.join('\n')+'\n')
for(const t of [.463,.509,.55,.60,.62,.65,.675,.70,.75,.8])console.log('t',t,'slow',clockTime(t,true).toFixed(3),'weight',captureWeight(clockTime(t,true)).toFixed(3))
console.log('seconds on static meet',(clockTime(.509,true)-clockTime(.463,true))*2.9)
for(const label of ['views','photo','wide','refs']){
  const selected=casts.filter(c=>c.name.includes('-'+label+'-'))
  const shots=selected.flatMap(c=>c.shots)
  const n=selected.filter(c=>c.before.observer).length
  const losses=selected.filter(c=>c.shots.some(s=>[3,7].some(i=>s.metrics.lost[i]>.5*s.metrics.alone[i]))).map(o=>o.name)
  const highs=shots.flatMap(s=>[s.metrics.dims[0][1],s.metrics.dims[1][1]])
  const cuts=shots.filter(s=>Math.max(...s.metrics.crop,...s.metrics.caption)>0)
  const blocked=Math.max(...shots.flatMap(s=>[0,4].map(i=>s.metrics.lost[i]/s.metrics.alone[i])))
  const dials=selected.filter(c=>c.before.dialogue).length
  console.log(label,selected.length,'plays',shots.length,'frames',n,'observers',dials,'dialogues','height',Math.min(...highs),Math.max(...highs),'cuts',cuts.length,'worst body fraction',blocked.toFixed(4),'over 1/2 of hands lost',losses)
}
for(const label of ['original','draft']){
  const state=JSON.parse(read(label+'-controls.json'))
  const tests=state.filter(x=>['locale','still'].includes(x.op))
  if(label==='draft')for(const t of tests){
    const text=readings[t.pair],start=t.lang==='ru'?1:2
    for (const n of [start,start+2])assert(t.txt.includes(text[n]),t.file+' '+t.txt)
  }
  console.log(label,state.length,'control shots',tests.length,'lines checked',tests.filter(t=>t.overflow.slice(0,3).some(pair=>Math.max(...pair)>1)).map(t=>t.file),'dialogue overflow',tests.filter(t=>t.viewport[0]>t.viewport[1]).length,'horizontal overflow')
}
