import {Group,Matrix4,Quaternion,Vector3} from 'three'
import {accent,arc,beat,phase,ramp} from '../choreography/motion'
import {make,reveal,type Builder,type PropFrame,type Props} from '../props/frame'
import {catchIt,flight,land,slide,toss} from './index'
import {pocketWatch} from './clock'
import {pillow} from './pillow'

// Keep a single cushion on the bishop's track through the landing, even
// though the knight's hands supply the starting point of its flight.
class Cushion extends Group{
  readonly pad=make(this,pillow,'matte')
  readonly at=new Vector3()
  readonly tilt=new Quaternion()
  private readonly basis=new Matrix4()
  private readonly scale1=new Vector3(1,1,1)
  private readonly x=new Vector3(1,0,0)
  private readonly turn=new Quaternion()
  constructor(){
    super()
    this.name='Borrowed pillow'
    this.matrixAutoUpdate=false
    this.pad.name='Pillow'
  }
  // Until the plinth touches, the pillow rests on the square. Once
  // compressed it supports the rider and moves with him.
  ride(c:PropFrame,yaw:number){
    const {thickness,board}=flight(c.t)
    this.at.copy(c.foot)
    this.at.y=c.t>=catchIt?c.foot.y-.116*board*thickness:c.floor+.136*thickness
    this.tilt.setFromAxisAngle(c.root.up,yaw+c.s*Math.PI/2)
    this.tilt.multiply(this.turn.setFromAxisAngle(this.x,-Math.PI/2))
  }
  place(c:PropFrame){
    const {t}=c
    const {thickness,press,board}=flight(t)
    const tuck=beat(t,.29,.358,.744,land)
    const seat=ramp(t,.577,slide)
    const size=tuck*(.869-.166*accent(t,.467,.527,.584)+.502*seat)
    this.visible=tuck>.005
    this.basis.compose(this.at,this.tilt,this.scale1)
    this.matrix.copy(c.root.matrix).invert().multiply(this.basis)
    this.matrixWorldNeedsUpdate=true
    this.pad.scale.set(size*(1+.093*press),size*(1.018-.216*seat+.023*press),t<slide?tuck:thickness*board)
  }
}

// A pair of feathers on the first impact, one last plume on landing.
const feathers:Builder=root=>{
  const front=new Group()
  root.add(front)
  front.matrixAutoUpdate=false
  const fluff=Array.from({length:3},()=>{
    const feather=make(front,m=>{
      m.ball('#f3faff',[0,.029,0],[.061,.152,.019],[0,0,-.278])
      for(let j=0;j<5;j++){
        m.ball(j%2?'#f8faff':'#b9e4ff',[.018*j-.022,.047*j-.072,.008],[.059,.034,.014],[0,0,.552])
      }
      m.tube('#fcbd3d',[[-.051,-.164,.01],[-.014,.037,.028],[.071,.154,.008]],.011)
    },'matte')
    feather.name='Goose down'
    return feather
  })
  const frame=new Matrix4()
  return (c,actor)=>{
    const yaw=actor.root.rotation.y+c.s*Math.PI/2
    frame.makeRotationY(yaw).setPosition(c.foot)
    front.matrix.copy(c.root.matrix).invert().multiply(frame)
    front.matrixWorldNeedsUpdate=true
    for(const [i,f] of fluff.entries()){
      const start=i===2?land:catchIt+i*.015
      const u=phase(c.t,start,i===2?.962:.71+i*.024)
      const s=i===1?-c.s:c.s
      const up=arc(u)
      reveal(f,beat(u,.076,.269,.616,.94)*(i===2?1.31:.948))
      f.position.set(s*(i===2?.578:.493+.077*up),(.926+.087*i)*up,.04+.021*up)
      f.rotation.set(-.232,.13*s,s*(.873-1.764*u))
    }
  }
}

export const hypnosisProps:Props={
  lead:root=>{
    const watch=pocketWatch(root),stuffing=feathers(root)
    const pad=new Cushion()
    root.add(pad)
    return (c,actor)=>{
      watch(c,actor)
      stuffing(c,actor)
      pad.ride(c,actor.root.rotation.y)
      if(c.t>=slide)pad.place(c)
      else pad.visible=false
    }
  },
  shared:()=>{
    const from=new Vector3(),turn=new Quaternion(),forward=new Vector3(),tip=new Quaternion()
    const x=new Vector3(1,0,0)
    return (bishop,knight)=>{
      const {t}=bishop
      if(t>=slide)return
      const pad=bishop.root.getObjectByName('Borrowed pillow') as Cushion
      // The cushion turns from a vertical hug to a horizontal seat.
      // Its trajectory starts midway between the posed palms.
      const u=ramp(t,toss,slide)
      from.copy(knight.between(0,.01)).applyMatrix4(knight.root.matrix)
      forward.set(0,0,1).transformDirection(knight.root.matrix)
      from.addScaledVector(forward,.081+.072*accent(t,.466,.533,.585))
      turn.setFromAxisAngle(knight.root.up,Math.atan2(forward.x,forward.z))
      turn.multiply(tip.setFromAxisAngle(x,-.414))
      pad.at.lerp(from,1-u)
      pad.at.y+=.037*arc(t,toss,slide)
      pad.tilt.slerp(turn,1-u)
      pad.place(bishop)
    }
  },
}
