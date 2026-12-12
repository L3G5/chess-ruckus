// Run sh work/critic-repertory/run.sh first to rehearse the saved games.
import { readFileSync } from 'node:fs'
const games=readFileSync(process.argv[2]??'work/critic-repertory/after.log','utf8').trim().split('\n').map(line=>JSON.parse(line))
const freq=['normal','rare','often']
const results=[]
for(const frequency of freq)for(const pace of frequency==='normal'?[3200,1200]:[3200]){
  for(const v of ['standard','chess960','bughouse']){
    const played=games.filter(g=>g.style==='court'&&g.pace===pace&&g.frequency===frequency&&g.variant===v)
    if(!played.length)continue
    const data={frequency,pace,v,spoken:0,pairs:0,returned:0,by16:0,personal:0,repeat:0,missed:0,recurring:0,lines:0}
    for(const {outcomes} of played){
      const unique=new Set(),seen=new Set()
      let named=false,early=false
      for(const o of outcomes){
        if(!o.at||!o.on)continue
        data.spoken++
        for(const {en} of o.lines){
          if(unique.has(en))data.repeat++
          unique.add(en)
          data.lines++
        }
        if(o.type==='personal'){
          if(o.callback){
            data.returned++
            if(!seen.has(o.actor))throw Error('Who invited '+o.actor+'?')
          }else{
            data.pairs++
            if(seen.has(o.actor))throw Error('Twice for '+o.actor+'!')
            seen.add(o.actor)
            if(o.lines[1]?.ms<1000)data.missed++
          }
        }
        if(o.type==='serial'&&o.step!=='setup')data.recurring++
        if(['rivalry','profile','personal'].includes(o.type)){
          named=true
          if(o.at<=16)early=true
        }
      }
      if(named)data.personal++
      if(early)data.by16++
    }
    results.push(data)
  }
}
console.table(results)
