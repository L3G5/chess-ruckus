import { groups } from './read.mjs'
function grams(t,n){
  const s=t.replace(/[^а-яa-z0-9]/gu,'')
  return new Set(Array.from({length:s.length-n+1},(_,i)=>s.slice(i,i+n)))
}
const all=groups.flatMap(s=>s.lines.map(([i,c,r,e],j)=>({s,i,c,r,e,j,id:s.id+'#'+j,last:s.lines.length===j+1})))
const pairs=[]
for(const lang of ['r','e']){
  const index=new Map(), sizes=[]
  for(const [i,x] of all.entries()){
    const words=grams(x[lang].toLowerCase().replace(/ё/gu,'е'),3)
    sizes.push(words.size)
    if(words.size<6)continue
    const count=new Map()
    for(const w of words){
      if(!index.has(w))index.set(w,[])
      const hits=index.get(w)
      for(const j of hits)count.set(j,(count.get(j)??0)+1)
      hits.push(i)
    }
    for(const [j,n] of count){
      if(n<5||all[j].s.id===x.s.id)continue
      const score=2*n/(sizes[j]+sizes[i])
      if(score<.50)continue
      pairs.push({score,x,y:all[j],lang})
    }
  }
}
for(const lang of ['r','e']){
  const relevant=pairs.filter(p=>p.lang===lang&&p.x.last&&p.y.last).sort((a,b)=>b.score-a.score)
  console.log(lang,relevant.length+' similar replies')
  for(const {score,x,y} of relevant.slice(0,12))console.log(score.toFixed(2),x.id,x[lang],'/',y.id,y[lang])
  const starts=pairs.filter(p=>p.lang===lang&&p.x.j===0&&p.y.j===0).sort((a,b)=>b.score-a.score)
  console.log(lang,starts.length+' similar openers')
  for(const {score,x,y} of starts.slice(0,18))console.log(score.toFixed(2),x.id,x[lang],'/',y.id,y[lang])
}
