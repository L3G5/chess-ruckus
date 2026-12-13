import { groups } from './read.mjs'
import { readFileSync } from 'node:fs'
const genders=new Map(readFileSync(new URL('../ru-identity/roster.md',import.meta.url),'utf8').split('\n').slice(2).filter(x=>x).map(line=>line.split(' | ')).map(([sq,name,ru,gender])=>[name,gender]))
const all=groups.flatMap(s=>s.lines.map(([i,c,r,e],j)=>({s,i,c,r,e,j})))
const solo=all.filter(({s,i})=>/^(court|medieval|modern)\//u.test(s.id))
function p({s,i,r,e,j}){
  console.log(s.id+'#'+j+' '+(s.cast==='AB'?(i?'?':genders.get(s.id.split('/')[1])):s.cast[i])+' '+r+' | '+e)
}
const dt=solo.filter(({i,r})=>i===1&&/(?:^|[^а-яё])(?:сам|сама|один|одна|первый|первая|[а-яё]{2,}ла?|[а-яё]{2,}ла?сь|[а-яё]{2,}(ый|ая|ой))(?=[^а-яё]|$)/iu.test(r)&&/(^|[^а-яё])(я|мой|моё|мне|у меня|мои|мой)(?=[^а-яё]|$)/iu.test(r))
console.log('Potential partner mismatch')
dt.forEach(p)
console.log('Potential identity mismatch')
for(const x of solo.filter(({s,i,r})=>i===0&&/(^|[^а-яё])(я|мне|у меня|мои|мой|сама?|моё)(?=[^а-яё]|$)/iu.test(r))){
  const gender=genders.get(x.s.id.split('/')[1])
  if(gender==='M'?/(?:^|[^а-яё])(?:сама|одна|первая|[а-яё]{2,}ла|[а-яё]{2,}лась)(?=[^а-яё]|$)/iu.test(x.r):/(?:^|[^а-яё])(?:сам|один|первый|[а-яё]{2,}л|[а-яё]{2,}лся)(?=[^а-яё]|$)/iu.test(x.r))p(x)
}
console.log('Potential large shifts')
const ratios=all.slice().sort((a,b)=>Math.abs(b.r.length-b.e.length)-Math.abs(a.r.length-a.e.length))
ratios.filter(x=>x.s.cast==='AB').slice(0,28).forEach(p)
ratios.filter(x=>!['AB'].includes(x.s.cast)).slice(0,22).forEach(p)
console.log('Potential orphaned solo endings')
solo.filter(({e,j})=>j===2&&e.length<=20).forEach(p)
