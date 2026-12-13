import { groups } from './read.mjs'
import { takeTiming } from '../../src/game/capture.ts'
const rows=[]
for(const {id,lines,cast} of groups.filter(s=>/^(capture|cheeky|language)\//.test(s.id))){
  const live={role:cast[0],seed:121,variant:2,distance:1,captured:cast[1],interlude:true,slow:true}
  const {opening,duration}=takeTiming(live,lines.map(l=>({text:l[3]})))
  const chars=Math.max(lines[0][2].length,lines[0][3].length)
  rows.push({id,chars,opening,cond:Math.round(opening-.09*duration),cps:(1000*chars/opening).toFixed(1),busy:(1000*chars/(opening-.09*duration)).toFixed(1),line:lines[0].slice(2).join(' / ')})
}
console.log('First caption only. Conditional bound if the head blocks it for the whole wait-for-space period. No allowance for animation easing.')
console.log(rows.length,'rows total',rows.filter(r=>r.chars>=36).length,'openers at least 36 code units')
for(const {id,chars,opening,cond,cps,busy,line} of rows.sort((a,b)=>b.chars-a.chars).slice(0,15))console.log(id,chars,opening,cond,cps,busy,line)
