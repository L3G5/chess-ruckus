import { trios } from '../ru-trios'
import { trioPose,trioOffset } from './index'

for(const {id,lines} of trios){
  console.log(id)
  for(const i of [0,1,2] as const){
    const result=[]
    for(let j=0;j<lines.length;j++){
      const values:number[][]=[]
      for(let step=0;step<=30;step++){
        const t=step/30,p=trioPose(id,i,j,t,43)
        const {left:l,right:r}=p
        values.push([p.headPitch,p.headYaw,p.headRoll,p.yaw,p.pitch,p.roll,
          p.stretch,p.lift,l.x,l.y,l.z,r.x,r.y,r.z,...trioOffset(id,i,j,t,43)])
      }
      const span=values[0].map((_,k)=>{
        const channel=values.map(x=>x[k])
        return Math.max(...channel)-Math.min(...channel)
      })
      const d=Math.hypot(...span)
      result.push((d<.09?'*':' ')+d.toFixed(2))
    }
    console.log('ABC'[i],result.join(' '))
  }
}
