import { Group } from 'three'
import { accent } from '../choreography/motion'
import { face, flat, gold, ink, make, reveal, sides, silk, type Props } from '../props/frame'
import { radius, rubber, toot, wheel } from './marks'

// The red band at twelve o'clock gives the audience a point to follow
// even when the spokes go behind the gloves.
export const steeringProps:Props={lead:root=>{
  const axle=new Group()
  axle.matrixAutoUpdate=false
  root.add(axle)
  const rim=make(axle,m=>{
    m.ring('#211d2b',[0,0,0],radius,rubber,flat,48)
    for(const side of sides)m.ring('#ebaf53',[0,0,side*.026],radius-.024,.009,flat,48)
    m.tube('#f52433',[[-.067,.253,0],[0,radius,0],[.067,.253,0]],.044,10,6,false)
    for(const side of sides)m.drum(silk,[side*.064,.253,0],.045,.045,.016,[0,0,side*1.323],14)
    for(const a of [0,1.862,-1.862]){
      const x=Math.sin(a), y=-Math.cos(a)
      m.block(ink,[x*.139,y*.139,0],[.06,.212,.028],.009,[0,0,a])
      for(const side of sides){
        m.block(silk,[x*.139,y*.139,side*.015],[.048,.211,.013],.006,[0,0,a])
        m.ball('#695038',[x*.185,y*.185,side*.021],.011)
      }
    }
    m.drum(ink,[0,0,0],.084,.084,.071,face)
    for(const side of sides)m.ring(gold,[0,0,side*.035],.069,.011,flat,28)
  })
  rim.name='Steering wheel'
  const button=make(rim,m=>{
    for(const side of sides)m.ball('#ed1531',[0,0,side*.039],[.062,.062,.035])
    m.ball('#ffafa6',[-.018,.023,.068],[.019,.009,.005],[0,0,.47])
  })
  return (cue,actor)=>{
    const {t,s}=cue
    const q=wheel(t)
    reveal(rim,q.size)
    if(!rim.visible)return
    // Leave the column upright as the pawn leans, recoils and lets go.
    axle.matrix.copy(cue.root.matrix).invert().multiply(actor.root.matrixWorld)
    axle.matrixWorldNeedsUpdate=true
    rim.position.set(s*q.x,q.y+cue.floor-cue.foot.y,q.z)
    rim.rotation.set(q.pitch,s*q.yaw,s*q.angle,'YXZ')
    button.scale.z=1-.462*accent(t,.542,toot,.592)
  }
}}
