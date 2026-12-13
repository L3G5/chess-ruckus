import { groups } from './read.mjs'
const [source,lang]=process.env.PAIR.split('/')
const prefix=source==='deliver'?'live/deliver':'courier/arrival'+source
for(const first of groups.filter(s=>s.id.startsWith(prefix+'/'))){
  const after=groups.find(s=>s.id==='courier/'+(source==='deliver'?'deliverAgain':'repeat'+source)+'/'+first.id.split('/')[2])
  console.log(first.id,[first,after].map(s=>s.lines.map(([i,,r,e])=>s.cast[i]+' '+(lang==='en'?e:lang==='ru'?r:r+'|'+e)).join(' / ')).join(' → '))
}
