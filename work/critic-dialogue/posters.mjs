import { groups } from './read.mjs'
import { personalTitles } from '../ru-personal-titles/index.ts'
import { sketches } from '../russian-comedy/stories.ts'
import { specials } from '../ru-variants/index.ts'
import { trios } from '../ru-trios/index.ts'
import { finales } from '../ru-finales/index.ts'
import { serials } from '../ru-serials/index.ts'
const words=s=>new Set((s.toLowerCase().match(/[а-яёa-z]{4,}/gu)??[]).filter(w=>!['your','that','this','them','have','what','here','then','will','they','ваше','когда','чего','куда','пока','меня','мама','мамы','your','with','only'].includes(w)).map(w=>w.slice(0,5)))
for(const s of groups){
  const [part,actor]=s.id.split('/')
  const title=personalTitles[part]?.[actor]??({serial:serials,sketch:sketches,finale:finales,trio:trios,special:specials})[part]?.find(a=>a.id===actor)?.title
  if(!title)continue
  const start=words(s.lines[0].slice(2).join(' '))
  const rest=words(s.lines.slice(1).map(l=>l.slice(2)).flat().join(' '))
  const common=[...words(title.join(' '))].filter(w=>rest.has(w)&&!start.has(w))
  if(common.length)console.log(s.id,title.join(' / '),common.join(' '))
}
