import {Group,Matrix4,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {halfPi} from '../../src/art/sculpt'
import {accent,arc,beat,phase,ramp,wave} from '../choreography/motion'
import {make,reveal,sides,type PropFrame,type Props} from '../props/frame'
import {axle,bell,bow,carriage,striker} from './brass'
import {click,ding,dong,keyX,keyY,keyZ,lock,rake,tilt,wind} from './index'

const up=new Vector3(0,1,0)
const mount='Mitre socket', alarm='Clock chimes'
function apex(v:Vector3,c:PropFrame,actor:Figure,mitre=false){
  // Local hat tips. Medieval mitres lean back, the shorter modern cap
  // projects forward. The pawn's mount sinks into the crown a little.
  if(mitre){
    if(c.style==='medieval')v.set(0,.451,-.101)
    else if(c.style==='modern')v.set(0,.28,.034)
    else v.set(0,c.plush?.569:.339,0)
  }else{
    if(c.plush)return v.set(0,.296,0).applyMatrix4(actor.head.matrixWorld).setY(c.head.y+.296*c.root.matrix.elements[5])
    v.set(0,c.style==='medieval'?.281:c.style==='modern'?.249:.231,c.human?-.013:-.104)
  }
  return v.applyMatrix4(actor.head.matrixWorld)
}

class Chimes extends Group {
  private frame=new Matrix4()
  readonly top=new Vector3()
  private readonly carrier=make(this,carriage)
  private readonly cups=sides.map(()=>make(this.carrier,bell))
  private readonly hammer=make(this.carrier,striker)
  constructor(){
    super()
    this.name=alarm
    this.matrixAutoUpdate=false
    this.carrier.name='Alarm bracket'
    this.hammer.name='Alarm hammer'
    for(const [i,cup] of this.cups.entries())cup.name=i?'Treble bell':'Bass bell'
  }
  place(c:PropFrame){
    const {t}=c
    const timing=beat(t,.049,.179,.893,.959)
    this.visible=timing>.005
    if(!this.visible)return
    const up=accent(t,.481,ding,.553)
    const fall=accent(t,.64,dong,.709)
    const rattle=beat(t,dong,.701,.789,.843)*wave(t-dong,14)
    const strike=-.09*accent(t,.277,click,.361)+.118*accent(t,.413,lock,.489)
      -.316*up+.316*fall+.258*rattle
    // The metal stays rigid as the actor squashes. Keep the bells
    // facing the audience even when the head turns under them.
    this.frame.makeRotationY(c.facing??0).setPosition(this.top)
    this.matrix.copy(c.root.matrix).invert().multiply(this.frame)
    this.matrixWorldNeedsUpdate=true
    this.carrier.rotation.z=.136*arc(t,ding,dong)+.064*rattle
    this.hammer.position.set(0,.053,0)
    this.hammer.rotation.z=strike
    for(const [i,side] of sides.entries()){
      const cup=this.cups[i]
      cup.position.set(side*.241,.162,0)
      cup.rotation.z=-side*(.431+.191*(side>0?up:fall))+.144*rattle
    }
    reveal(this.carrier,timing)
  }
}

export const clockworkProps:Props={
  lead:root=>{
    const chimes=new Chimes()
    root.add(chimes)
    return (c,actor)=>{
      apex(chimes.top,c,actor)
      if(c.t>=dong)chimes.place(c)
      else chimes.visible=false
    }
  },
  partner:root=>{
    const tip=new Group()
    root.add(tip)
    tip.name=mount
    const inverse=new Matrix4()
    return (c,actor)=>{
      apex(tip.position,c,actor,true).applyMatrix4(inverse.copy(c.root.matrix).invert())
    }
  },
  shared:root=>{
    const shaft=make(root,axle)
    const key=make(root,bow)
    key.name='Turnkey'
    shaft.name='Spindle'
    const pivot=new Vector3(),tip=new Vector3()
    return (pawn,bishop)=>{
      const {t,s}=pawn
      // A kick lifts the mounting peg clear before the arc. The same mesh
      // belongs to the pawn so it can ring on after the speaker vanishes.
      if(t<dong){
        const chimes=pawn.root.getObjectByName(alarm) as Chimes
        tip.copy(bishop.root.getObjectByName(mount)!.position).applyMatrix4(bishop.root.matrix)
        const f=phase(t,ding,dong)
        const crossing=ramp(f,0,.867)
        const y=tip.y+(chimes.top.y-tip.y)*f+.402*arc(f)+.026*accent(t,ding,.533,.563)
        chimes.top.lerp(tip,1-crossing)
        chimes.top.y=y
        chimes.place(pawn)
      }
      const size=beat(t,.078,.188,.541,.614)
      root.visible=size>.005
      if(!root.visible)return
      const release=ramp(t,ding,.606)
      root.position.copy(bishop.foot)
      root.position.y=bishop.floor
      root.rotation.y=Math.atan2(bishop.foot.x-pawn.foot.x,bishop.foot.z-pawn.foot.z)
      shaft.position.set(s*.009,.182+bishop.foot.y-bishop.floor,-.093)
      pivot.set(s*keyX,keyY+.334*release,keyZ)
      key.position.copy(pivot)
      key.rotation.set(-rake,s*(halfPi+tilt),-s*wind(t),'YXZ')
      reveal(key,size)
      pivot.subVectors(key.position,shaft.position)
      shaft.scale.set(size,pivot.length(),size)
      shaft.quaternion.setFromUnitVectors(up,pivot.normalize())
    }
  }
}
