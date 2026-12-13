import { groups } from './read.mjs'
const gender=s=>s.toLowerCase().match(/(?:^|[^а-яё])(?:я|мне|меня|мой|моя|моё|ты|тебя|тебе|твой|твоя|твоё|мы|они|вы|ваши|ваш|у нас|сам|сама|один|одна|первый|первая|его|её|он|она)(?=[^а-яё]|$)/u)
for(const lang of [2,3]){
  const grams=new Map()
  for(const g of groups){
    for(const [index,line] of g.lines.entries()){
      const arr=line[lang].toLowerCase().replace(/[’]/g,"'").match(/[а-яёa-z0-9']+/gui)??[]
      for(const m of [3,4])for(let k=0;k<arr.length-m+1;k++){
        const phrase=arr.slice(k,k+m).join(' ')
        if(!grams.has(phrase))grams.set(phrase,new Set())
        grams.get(phrase).add(g.id+'#'+index)
      }
    }
  }
  const top=[...grams.entries()].sort((a,b)=>b[1].size-a[1].size)
  console.log(top.filter(([p,s])=>s.size>2&&p.split(' ').length>3).slice(0,12).map(([p,s])=>p+' ×'+s.size).join(' / '))
  console.log(top.filter(([p,s])=>s.size>2&&!/^(so|you|i|what|the|can|how|is|where|we|it|а|ну|да|я) /i.test(p)).slice(0,20).map(([p,s])=>p+' ×'+s.size).join(' / '))
}
const potential=[]
for(const g of groups){
  if(/^(court|medieval|modern)\//.test(g.id))continue
  g.lines.forEach(([i,c,r],j)=>{
    const role=g.cast[i]
    if(['q','k'].includes(role))return
    if(gender(r)&&/(?:^|[^а-яё])(?:сам|сама|один|одна|первый|первая|[а-яё]{2,}ла?|[а-яё]{2,}ла?сь|[а-яё]{2,}(ый|ая|ой))(?=[^а-яё]|$)/iu.test(r))potential.push(g.id+'#'+j+' '+role+' '+r)
  })
}
console.log(potential.length+' to review\n'+potential.join('\n'))
