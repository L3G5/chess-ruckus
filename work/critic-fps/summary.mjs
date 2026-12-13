import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const files=process.argv.slice(2)
for(const file of files){
  const rows=readFileSync(resolve('work/critic-fps',file),'utf8').split('\n').filter(s=>s.startsWith('{"style"')).map(JSON.parse)
  for(const r of rows)console.log(r.style,r.id,r.step??r.r??'-',r.path??'-',r.ms?.med??'-',r.submit?.med??r.submitted?.med??'-',r.ms?.max??'-',
    r.fps??'-',r.tri??'-',r.calls??'-',r.overlap?.med??'-',r.ends?.at(-1)??'-',r.turns?.join('/')??'-')
}
