import {Group,Matrix4,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import {accent,arc,beat,phase,ramp} from '../choreography/motion'
import {make,reveal,type Props} from '../props/frame'
import {beg,crunch,offer,pop,swell} from './index'
import {bandage,dressing,elastic,glint,lump,mitten} from './material'

const up=new Vector3(0,1,0)
class Mitt extends Group {
  readonly palm=make(this,mitten)
  readonly thumb=make(this,elastic,'matte')
  readonly tape=make(this,bandage,'matte')
  readonly end=new Vector3()
  readonly reach=new Vector3()
  readonly frame=new Matrix4()
  readonly inverse=new Matrix4()
  constructor(){
    super()
    this.palm.name='Feeding mitt'
    this.thumb.name='Rubber thumb'
    this.tape.name='Thumb bandage'
    this.matrixAutoUpdate=false
  }
  point(t:number){
    this.reach.subVectors(this.end,this.thumb.position)
    const length=this.reach.length()
    const radius=(.078+.019*swell(t))*(1-.349*ramp(length,.24,.87))
    this.thumb.quaternion.setFromUnitVectors(up,this.reach.normalize())
    this.thumb.scale.set(radius,length,radius)
    this.tape.position.copy(this.thumb.position).lerp(this.end,dressing)
    this.tape.quaternion.copy(this.thumb.quaternion)
    const wrap=ramp(t,.647,.701)
    this.tape.visible=wrap>.005
    this.tape.scale.copy(this.thumb.scale).multiplyScalar(wrap)
  }
}

const burst=[
  [.085,.366,-.188],[.164,.203,-.078],[.155,.282,-.316],
  [.024,.418,-.099],[.211,.338,-.045],[.112,.129,-.25],
]

export const sugarProps:Props={
  lead:root=>{
    const mitt=new Mitt()
    root.add(mitt)
    const across=new Vector3(),palm=new Vector3()
    return c=>{
      const {s,t}=c
      const size=beat(t,.077,.153,.895,.938)*(1+.124*swell(t))
      mitt.visible=size>.005
      if(!mitt.visible)return
      // Keep the sweet level on the way up, even during a full stretch.
      palm.copy(c.palm(s)).applyMatrix4(c.root.matrix)
      across.set(0,0,1).transformDirection(c.root.matrix)
      mitt.frame.makeRotationY(Math.atan2(across.x,across.z)).setPosition(palm)
      mitt.frame.scale(across.setScalar(size))
      mitt.matrix.copy(c.root.matrix).invert().multiply(mitt.frame)
      mitt.matrixWorldNeedsUpdate=true
      mitt.inverse.copy(mitt.frame).invert()
      const lift=ramp(t,pop,.692)
      const bounce=accent(t,.636,.688,.737)
      mitt.thumb.position.set(s*.041,.041,.016)
      mitt.end.set(s*.026,.166+.144*lift+.038*swell(t)+.067*bounce,.268-.344*lift-.022*bounce)
      mitt.point(t)
    }
  },
  partner:root=>{
    const mouth=new Group()
    root.add(mouth)
    return (c,actor)=>{
      // A mounted portrait replaces the felt or human face. Aim just
      // outside the print. The carved horse wears it on the cheek.
      const photo=actor.head.children.find(o=>o instanceof Cameo)
      if(photo)mouth.position.set(0,-.39,.304).applyMatrix4(photo.matrix)
      else if(c.plush)mouth.position.set(0,-.203,.45)
      else if(c.human)mouth.position.set(0,-.093,.153)
      else mouth.position.set(0,-.136,.398)
      mouth.position.applyMatrix4(actor.head.matrix)
      mouth.quaternion.copy(actor.head.quaternion)
      if(photo)mouth.quaternion.multiply(photo.quaternion)
      mouth.scale.setScalar(photo?.203:.136)
    }
  },
  shared:root=>{
    const block=make(root,lump,'matte'),star=make(root,glint,'matte')
    block.name='Sugar lump'
    star.name='Sugar sparkle'
    star.castShadow=false
    const crumbs=burst.map((_,i)=>{
      const chip=make(root,m=>m.block(i%2?'#deefff':'#fffffc',[0,0,0],[.054,.056,.063],.008),'matte')
      chip.name='Sugar crumbs'
      chip.castShadow=false
      return chip
    })
    const lip=new Vector3(),bite=new Vector3(),v=new Vector3(),axis=new Matrix4()
    return (pawn,knight)=>{
      const {s,t}=pawn
      root.visible=t>.102&&t<.662
      if(!root.visible)return
      const mitt=pawn.root.children[0] as Mitt
      const mouth=knight.root.children[0]
      lip.copy(mouth.position).applyMatrix4(knight.root.matrix)
      bite.copy(lip).applyMatrix4(mitt.inverse)
      // The soft end dimples between the teeth. Keep it there while
      // the actors pull apart, then whip it back to the mitten.
      const pinch=beat(t,.462,crunch,pop,.658)
      mitt.end.lerp(bite,pinch)
      mitt.point(t)
      const size=beat(t,.113,offer,.455,.501)
      reveal(block,size)
      block.position.set(s*.012,.347,.131).applyMatrix4(mitt.frame)
      v.set(0,0,1).applyQuaternion(mouth.quaternion).transformDirection(knight.root.matrix)
        .multiplyScalar(mouth.scale.z*size).add(lip)
      block.position.lerp(v,ramp(t,.432,.477))
      block.position.y+=.103*arc(t,.429,.477)
      axis.extractRotation(mitt.frame)
      block.setRotationFromMatrix(axis)
      block.rotateY(s*.293)
      block.rotateX(.024-.111*accent(t,.233,beg,.426))
      const bright=accent(t,.161,.214,.258)+accent(t,.278,beg,.392)
      reveal(star,bright)
      star.position.set(.096*s,.137,-.128).applyQuaternion(block.quaternion).add(block.position)
      star.rotation.set(1.12*bright,.17,.02)
      const scatter=phase(t,.484,.595)
      crumbs.forEach((chip,i)=>{
        const u=phase(scatter,0,.813+.036*i)
        const [x,y,z]=burst[i]
        reveal(chip,beat(u,0,.184,.619,1))
        chip.position.set(s*x*u,y*arc(u)-.063*u,z*u-.047).applyMatrix4(axis).add(lip)
        chip.rotation.set(2*i+u*4.1,i+u*7.3,u*3.9)
      })
    }
  },
}
