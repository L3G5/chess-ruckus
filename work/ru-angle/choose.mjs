import {records,metrics} from './summary.mjs'
import {writeFileSync} from 'node:fs'
const target={}
for(const id of process.argv.slice(2)){
  for(const s of records(id)){
    const m=metrics(s)
    if(!m.by||!['first','story','encore'].includes(s.take))continue
    if(m.body>9||m.head>7||m.prop>10||m.face>23||m.hand>39)target[m.id]=m.by
  }
}
console.log(Object.keys(target).length,'cases to rehearse')
writeFileSync(new URL('./focus.log',import.meta.url),JSON.stringify(target))
