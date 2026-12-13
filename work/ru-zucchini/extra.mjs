import {writeFileSync} from 'node:fs'
import {company} from './rig.ts'
import {mirror,random} from '../choreography/motion.ts'
import {clearance} from './envelope.js'
const stage=company(),rows=[]
try {
  const seeds=Array.from({length:32},(_,i)=>Math.floor((random(i,21)-.5)*2**32))
  const times=[.18,.25,.28,.31,.34,.37,.38,.41,.46,.48,.485,.5,.518,.53,.55,.57,.59,.61,.62,.64,.655,.67,.68,.69,.70,.72,.75,.78,.8]
  for(const seed of seeds)for(const [yaw,elevation]of [[-45,41.25],[mirror(seed)<0?180:135,55],[0,58],[180,58]]){
    const row={seed,yaw,min:1,at:0,who:null,n:0}
    for(const t of times)for(const f of stage.sample(seed,t,yaw*Math.PI/180,elevation*Math.PI/180)){
      const c=clearance(f,[['e3',stage.king.root],['c3',stage.knight.root]])
      row.n++
      if(c.gap<row.min){
        row.min=c.gap
        row.at=t
        row.who=c.name
      }
    }
    rows.push(row)
  }
  writeFileSync('work/ru-zucchini/extra.log',JSON.stringify(rows)+'\n')
  console.log(rows.length,'views',rows.reduce((a,b)=>a+b.n,0),'fruit samples')
  console.log(rows.filter(r=>r.min<=0).length,'flags')
  console.log(rows.sort((a,b)=>a.min-b.min).slice(0,3))
}finally{
  stage.dispose()
}
