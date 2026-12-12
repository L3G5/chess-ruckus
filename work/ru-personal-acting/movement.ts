import { personalPose } from './index'
import { cast } from './cast'

for(const era of ['court','festival','modern','medieval'] as const) {
  const peak=new Map<string,{value:number,mark:string}>()
  for(const [j,{name,piece}] of cast.entries())for(const part of [0,1] as const){
    const role=part?cast[(j+11)%cast.length].piece.role:piece.role
    let before=personalPose(name,era,role,part,0,0,1,43)
    for(let step=1;step<=600;step++){
      const t=step/200
      const line=t<1?0:t<2?1:2
      const next=personalPose(name,era,role,part,line,t-line,1,43)
      const record=(key:string,value:number)=>{
        const mark=[name,part,t,role].join(' ')
        if((peak.get(key)?.value??0)<value)peak.set(key,{value,mark})
      }
      for(const ch of ['headPitch','headRoll','headYaw','yaw','roll','stretch','pitch','lift','aim'] as const)record(ch,Math.abs(next[ch]-before[ch]))
      for(const ch of ['left','right'] as const){
        const a=before[ch],b=next[ch]
        record('glove',Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z))
        record('wrist rotation',Math.abs(a.roll-b.roll))
      }
      before=next
    }
  }
  console.log(era)
  for(const [key,{value,mark}] of peak)console.log(key.padEnd(18),value.toFixed(4),mark)
}
