// Compare the moving caretaker's palms, the door and the painted mark.
// Coordinates are expressed in the torso frame, before its lean and turn.
import {Vector3} from 'three'
import {mirror,opposite} from '../choreography/motion'
import {stage,studio,styles} from './model'
import {dabAt} from './rooks'

studio(()=>{
  const seed=Number(process.env.SEED??42)
  const s=mirror(seed)
  for(const style of styles){
    if(process.env.SET&&process.env.SET!==style)continue
    const c=stage(style,0,!!process.env.PHOTO)
    try{
      for(const t of [.21,.32,.375,.387,.398,.409,.48,.523,.535,.618,.661,.698,.731,.745,.796,.85]){
        c.draw(14,t,seed,.211)
        const part=c.locate('Painted door')
        const local=c.lead.head.parent!.matrixWorld.clone().invert()
        const at=(p:Vector3)=>p.applyMatrix4(local).toArray().map(u=>Math.round(1000*u)).join('/')
        const palm=(side:-1|1)=>new Vector3().setFromMatrixPosition(c.lead.handAnchor(side).matrixWorld)
        const holding=palm(opposite(s)).applyMatrix4(part.matrixWorld.clone().invert())
        const hand=palm(s).applyMatrix4(part.matrixWorld.clone().invert())
        console.log(style,t,+dabAt(t).toFixed(2),at(palm(opposite(s))),at(c.center('Painted door')),at(palm(s)),
          'grip',holding.toArray().map(x=>Math.round(1000*x)).join('/'),'palm',hand.toArray().map(x=>Math.round(1000*x)).join('/'))
      }
    }finally{c.dispose()}
  }
})
