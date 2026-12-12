import { serials } from '../ru-serials'
import { actors } from '../ru-stage-foley/rehearsal'
import { scoreSerial } from './index'

export const takes = serials.flatMap(({id,role},i) => {
  const moments = ['setup','middle','move','take', role === 'k' ? 'check' : 'taken'] as const
  const cast = actors.filter(a => a.role === role)
  return moments.map(moment => {
    const performer = (seed:number) => cast[(seed+i) % cast.length]
    const mix = (seed=42,ms=2100,voices=true) => scoreSerial(id,moment,seed,performer(seed),ms,voices)
    return {id,moment,key:id+'/'+moment,performer,mix}
  })
})
