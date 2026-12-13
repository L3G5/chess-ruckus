import { groups } from './read.mjs'
import { classicRu } from '../ru-classic/index.ts'
import { medievalRu } from '../ru-medieval/index.ts'
import { modernRu } from '../ru-modern/index.ts'
import { libraryRu } from '../ru-library/index.ts'
import { titles } from '../russian-comedy/stories.ts'
const old=Object.entries({classicRu,medievalRu,modernRu,libraryRu}).flatMap(([source,pairs])=>Object.entries(pairs).map(([en,ru])=>({source,en,ru})))
const fresh=groups.flatMap(s=>s.lines.map(([i,c,ru,en],j)=>({source:s.id+'#'+j,en,ru})))
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/gu,'')
const grams=s=>new Set(Array.from({length:s.length-2},(_,i)=>s.slice(i,i+3)))
for(const lang of ['ru','en']){
  const index=new Map(),scores=[]
  for(const x of old){
    x.p=grams(norm(x[lang]))
    if(x.p.size<9)continue
    for(const w of x.p){
      if(!index.has(w))index.set(w,[])
      index.get(w).push(x)
    }
  }
  for(const x of fresh){
    const p=grams(norm(x[lang]))
    if(p.size<9)continue
    const ns=new Map()
    for(const w of p)for(const y of index.get(w)??[])ns.set(y,(ns.get(y)??0)+1)
    for(const [y,n] of ns){
      const score=2*n/(p.size+y.p.size)
      if(score>.60)scores.push({x,y,score})
    }
  }
  console.log(lang,scores.length)
  for(const {x,y,score} of scores.sort((a,b)=>b.score-a.score).slice(0,18))console.log(score.toFixed(2),x.source,x[lang],'/',y.source,y[lang])
}
for(const {source,en,ru} of fresh.filter(s=>/^(live|club|courier)\//.test(s.source))){
  const [r,e]=titles[source.split('/')[1]]
  for(const [a,b] of [[r,ru],[e,en]])if(norm(a).length>4&&norm(b).includes(norm(a)))console.log('echo',source,a,'/',b)
}
