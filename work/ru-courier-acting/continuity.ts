import {courierBits} from '../ru-couriers'
import {courierPose} from './index'
import type {Courier} from './actor'

const largest=new Map<string,[number,string]>()
for(const key of Object.keys(courierBits) as Courier[]) for(const row of courierBits[key].keys()) {
  for(const actor of [0,1] as const) {
    let prev=courierPose(key,row,actor,0,0,1,43)
    for(let f=1;f<=400;f++) {
      const line=f<200?0:1
      const current=courierPose(key,row,actor,line,f/200-line,1,43)
      function record(id:string, value:number) {
        if((largest.get(id)?.[0]??-Infinity)<value) largest.set(id,[value,[key,row,actor,f/200].join(' ')])
      }
      for(const k of ['headYaw','headRoll','headPitch','yaw','pitch','roll','stretch','lift'] as const) {
        record(k,Math.abs(current[k]))
        record('step '+k,Math.abs(current[k]-prev[k]))
      }
      for(const k of ['left','right'] as const) {
        const x=current[k], y=prev[k]
        record('glove',Math.hypot(x.x,x.y,x.z))
        record('step glove',Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z))
        record('step turn',Math.abs(x.roll-y.roll))
      }
      record('min stretch',-current.stretch)
      prev=current
    }
  }
}
for(const [id,[peak,mark]] of largest) console.log(id.padEnd(16),peak.toFixed(4),mark)
