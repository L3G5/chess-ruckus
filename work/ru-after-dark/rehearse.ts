import { afterDark } from './index'
import { interludes } from '../ru-captures'

const roles = {p:'пешка', n:'конь', b:'слон', r:'ладья', q:'ферзь', k:'король'}
for (const mode of ['language', 'cheeky'] as const) {
  const rows = Object.values(afterDark).map(scene => scene[mode])
  const leads = rows.filter(row => row[0] === 0).length
  console.log(mode, rows.length, 'rows,',leads,'mover leads,',rows.length-leads,'partner leads')
  for (const i of [1,2] as const) {
    const reply = i === 1 ? 3 : 4
    const turns = rows.flatMap(row => [row[i].length, row[reply].length])
    const lengths = rows.map(row => row[i].length + row[reply].length)
    console.log(i === 1 ? 'RU' : 'EN', 'max line', Math.max(...turns), 'max pair', Math.max(...lengths), 'mean pair', (lengths.reduce((a,b) => a+b) / rows.length).toFixed(1))
    for (const key of Object.keys(afterDark) as (keyof typeof afterDark)[]) {
      const row = afterDark[key][mode]
      const actor = (n: number) => roles[key[n] as keyof typeof roles]
      console.log(key,interludes[key].title[i-1],actor(row[0]),row[i],' / ',actor(1-row[0]),row[reply])
    }
  }
}
