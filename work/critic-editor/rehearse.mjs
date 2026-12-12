// Audition the proposed eight captions in memory in a standalone process.
// Source files and actors stay untouched.
import { readFileSync } from 'node:fs'
import { serials } from '../ru-serials/index.ts'
import { trios } from '../ru-trios/index.ts'
const picks = JSON.parse(readFileSync(new URL('picks.json',import.meta.url),'utf8'))
for (const [id,where,ru,en] of picks) {
  const play = typeof where === 'number'
  const pair = play ? trios.find(s=>s.id===id).lines[where-1] : serials.find(s=>s.id===id)[where]
  pair.splice(play ? 2 : 0, 2, ru, en)
  console.log([id,where,ru.length,en.length,ru,en].join(' · '))
}
console.log('All candidate serial endings after setup and after both lines')
for(const s of serials) {
  if(!picks.some(([id])=>s.id===id)) continue
  for (const end of ['move','take',s.role==='k'?'check':'taken']) {
    for (const beats of end==='move' ? [['setup','middle',end]] : [['setup',end],['setup','middle',end]]) {
      for (const lang of [0,1]) console.log(s.id,end,beats.map(part=>s[part][lang]).join(' / '))
    }
  }
}
for(const s of trios) {
  if(!picks.some(([id])=>s.id===id)) continue
  for(const lang of [2,3]) console.log(s.id,s.lines.map(line=>line[lang]).join(' / '))
}
await import('../ru-serials/serials.test.ts')
await import('../ru-trios/trios.test.ts')
