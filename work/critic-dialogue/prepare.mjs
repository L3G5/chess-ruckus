// Generate a review manifest. The draft is exercised by overlay.mjs only in the Node test process.
import { titles } from '../russian-comedy/stories.ts'
import { personalTitles } from '../ru-personal-titles/index.ts'
import { serials } from '../ru-serials/index.ts'
import { groups } from './read.mjs'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const org={sketch:'anekdot',special:'ru-variants',trio:'ru-trios',finale:'ru-finales',serial:'ru-serials',court:'ru-personal-court',medieval:'ru-personal-medieval',modern:'ru-personal-modern',live:'ru-live',club:'ru-club',courier:'ru-couriers',capture:'ru-captures',language:'ru-after-dark',cheeky:'ru-after-dark',street:'ru-street',chorus:'ru-chorus'}
const file=name=>new URL(name,import.meta.url)
const previous=new Map((existsSync(file('./review.json'))?JSON.parse(readFileSync(file('./review.json'),'utf8')):[]).map(r=>[r.id+'#'+r.beat,r]))
const changes=readFileSync(file('./lines.tsv'),'utf8').trim().split('\n').filter(s=>s&&!s.startsWith('#')).map(row=>{
  const [id,k,r,e]=row.split('\t'), source=org[id.split('/')[0]],g=groups.find(g=>g.id===id)
  const [speaker,cue,ru,en]=g.lines[k]
  return {source,id,beat:+k,speaker,cue,before:[ru,en],after:[r==='='?ru:r,e==='='?en:e]}
})
for(const row of readFileSync(file('./cards.tsv'),'utf8').trim().split('\n').filter(s=>s&&!s.startsWith('#'))){
  const [id,,r,e]=row.split('\t'),[kind,key]=id.split('/')
  const source=kind==='live'?'russian-comedy/stories':kind==='serial'?'ru-serials':'ru-personal-titles'
  const [ru,en]=kind==='live'?titles[key]:kind==='serial'?serials.find(s=>s.id===key).title:personalTitles[kind][key]
  const after=[r==='='?ru:r,e==='='?en:e]
  if(after.some(s=>s.length>(kind==='serial'?26:24)))throw Error('Title too long '+row)
  changes.push({source,id,beat:'title',before:[ru,en],after})
}
// Keep the baseline stable after approved revisions land. The old source stays inspectable.
for(const row of changes){
  const prior=previous.get(row.id+'#'+row.beat)
  if(prior){
    row.before=prior.before
  }
  row.file='work/'+row.source+(row.source.endsWith('/stories')?'.ts':'/index.ts')
}
writeFileSync(file('./review.json'),JSON.stringify(changes,null,2)+'\n')
console.log(changes.length+' suggested dialogue and title changes across '+new Set(changes.map(s=>s.source)).size+' writing files')
