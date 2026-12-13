import {Group,Matrix4,Vector3} from 'three'
import {accent,beat,opposite,ramp,TAU} from '../choreography/motion'
import {face,flat,gold,ink,make,reveal,sides,straw,type Builder} from '../props/frame'
import {pendulum,ten} from './index'

const rim='#aa521e',brass='#ffae26',glass='#fff6dc',red='#de1831'
export const length=.604
// Face both seats. The red minute hand winds back to twelve while the
// shorter navy hand backs up to ten. The case hangs from a brass swivel.
export const pocketWatch:Builder=root=>{
  const hinge=new Group()
  hinge.matrixAutoUpdate=false
  root.add(hinge)
  const chain=make(hinge,m=>{
    for(let i=0;i<6;i++)m.ring(i%2?gold:brass,[0,-i*.043,0],.027,.01,[0,i%2?.89:-.37,0],12)
    m.ring(brass,[0,-.261,0],.04,.012,flat,16)
    m.drum(rim,[0,-.315,0],.026,.026,.067)
    m.ring(straw,[0,-.314,0],.034,.011)
  },'metal')
  chain.name='Watch chain'
  const dial=make(chain,m=>{
    m.drum(rim,[0,0,0],.279,.279,.079,face,40)
    m.ring(brass,[0,0,0],.267,.023,flat,40)
    m.drum(glass,[0,0,0],.245,.245,.092,face,40)
    for(const side of sides){
      m.ring(brass,[0,0,.041*side],.256,.023,flat,40)
      m.ring(straw,[0,0,.057*side],.25,.011,flat,40)
      m.ring(ink,[0,0,.05*side],.227,.01,flat,40)
      for(let i=0;i<12;i++){
        const a=i*TAU/12
        m.block(ink,[-.194*Math.sin(a),.194*Math.cos(a),.049*side],[i%3?.022:.033,i%3?.038:.062,.009],.004,[0,0,a])
      }
      m.ball(brass,[0,0,.077*side],.035)
      m.ball(red,[0,0,.091*side],.024)
    }
  })
  dial.position.y=-length
  dial.name='Watch dial'
  const hands=[false,true].map(minute=>{
    const hand=make(dial,m=>{
      const l=minute?.191:.141
      for(const s of sides){
        const z=s*(minute?.074:.059)
        m.tube(minute?red:ink,[[0,-.026,z],[0,0,z],[0,l,z]],minute?.016:.022,7,3)
      }
    },'matte')
    hand.name=minute?'Watch minute':'Watch hour'
    return hand
  })
  const frame=new Matrix4(),joint=new Vector3()
  return (c,actor)=>{
    const {t,s}=c
    const size=beat(t,.137,.208,.411,.455)
    reveal(chain,size)
    if(!chain.visible)return
    // The crown remains between the fingers even when the carrier
    // stretches. The gravity swing has a constant radius.
    c.palm(opposite(s),.044,.012,joint).applyMatrix4(c.root.matrix)
    const yaw=actor.root.rotation.y+s*Math.PI/2
    // Pass the wrist on the inside of the backswing.
    const out=.041*accent(t,.137,.171,.216)+.055*accent(t,.216,.311,.407)
    joint.x+=Math.sin(yaw)*out
    joint.z+=Math.cos(yaw)*out
    frame.makeRotationY(yaw)
    joint.y-=.118*(1-size)
    frame.setPosition(joint)
    hinge.matrix.copy(c.root.matrix).invert().multiply(frame)
    hinge.matrixWorldNeedsUpdate=true
    chain.rotation.set(-.167,0,-s*.317*pendulum(t))
    dial.rotation.x=-.241
    const back=ramp(t,.168,ten)
    hands[0].rotation.z=TAU*(1.12+.88*back)/12
    hands[1].rotation.z=TAU*(.12+.88*back)+.046*accent(t,ten,.419,.442)
  }
}
