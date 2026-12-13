import {Group,Vector3,Quaternion} from 'three'
import {type Point} from '../../src/art/sculpt'
import {accent,arc,beat,phase,ramp,TAU,wave} from '../choreography/motion'
import {bronze,gold,ink,make,reveal,sides,straw,type Props} from '../props/frame'
import {tap,appear,first,second,crash,release,spring,land,nod,cross} from './index'

const velvet='#d30a39',bright='#ff3856',shade='#80152c',brass='#ffa735'

export const afterYouProps:Props={lead:root=>{
  // Work in board coordinates, even when the host is tipped sideways.
  const world=new Group()
  world.matrixAutoUpdate=false
  root.add(world)
  const base=make(world,m=>{
    m.lathe(ink,[[0,.002],[.29,.002],[.304,.012],[.3,.058],[.27,.081],[0,.08]])
    m.ring(gold,[0,.064,0],.28,.01)
    m.ring(velvet,[0,.037,0],.293,.021)
    m.ring(bronze,[0,.016,0],.3,.007)
    m.drum(shade,[0,.076,0],.222,.248,.02)
  })
  base.name='Bell foot'
  const coil=make(world,m=>{
    const path:Point[]=[]
    for(let i=0;i<=64;i++){
      const u=i/64,a=TAU*3.5*u
      path.push([.117*Math.cos(a),u,.117*Math.sin(a)])
    }
    m.tube('#4377a6',path,.029,7,76)
    m.drum('#16182c',[0,.5,0],.042,.042,1)
  })
  coil.name='Spring'
  const cap=new Group()
  world.add(cap)
  const dome=make(cap,m=>{
    m.lathe(brass,[[.223,.005],[.247,.005],[.269,.024],[.263,.046],
      [.248,.057],[.243,.119],[.225,.166],[.199,.202],[.162,.235],
      [.113,.255],[.06,.268],[0,.271],[0,.234],[.109,.218],[.181,.183],[.216,.104],[.223,.005]],
      undefined,undefined,36)
    m.ring(gold,[0,.043,0],.26,.013,undefined,36)
    m.ring(ink,[0,.067,0],.247,.008,undefined,36)
    m.ring(straw,[0,.091,0],.244,.009,undefined,36)
    m.drum(gold,[0,.27,0],.067,.092,.027)
    for(const s of sides){
      m.tube('#fff7bd',[[s*.207,.152,-.095],[s*.174,.194,-.086],[s*.122,.233,-.078]],.013)
    }
  },'metal')
  dome.name='Brass dome'
  const stem=make(cap,m=>m.drum(bronze,[0,.5,0],.042,.04,1))
  stem.name='Button stem'
  const button=make(cap,m=>{
    m.lathe(velvet,[[0,-.047],[.095,-.047],[.111,-.028],[.108,-.003],[.09,.017],[0,.024]])
    m.ring(bright,[0,.001,0],.098,.012)
    m.ring(shade,[0,-.028,0],.103,.008)
  })
  button.scale.x=button.scale.z=.87
  button.name='Push button'
  // The cap is a single part throughout the flight. Its new support is
  // the head joint of the host, including the last little nod.
  const socket=new Quaternion()
  const origin=new Vector3(),to=new Vector3(),at=new Vector3()
  return (c,actor)=>{
    const {t}=c
    const appearAt=beat(t,.165,appear,.899,.959)
    reveal(cap,appearAt)
    if(!cap.visible){
      base.visible=coil.visible=false
      return
    }
    world.matrix.copy(c.root.matrix).invert()
    world.matrixWorldNeedsUpdate=true
    const direction=actor.root.rotation.y
    at.set(Math.sin(direction),0,Math.cos(direction))
    origin.copy(c.foot).addScaledVector(at,Math.SQRT1_2*(1-2*cross(t)))
    origin.y=c.floor
    const bell=beat(t,.165,appear,.654,.707)
    const one=tap(t,true),two=tap(t,false)
    const plunge=beat(t,.478,crash,release,spring)
    const pop=accent(t,release,spring,.688)
    const flight=phase(t,spring,land)
    const rise=.114-.012*one-.024*two-.099*plunge+.429*pop
    base.position.copy(origin)
    reveal(base,bell)
    base.scale.y*=1-.872*plunge
    base.scale.x=base.scale.z=bell*.896
    coil.position.copy(origin)
    coil.position.y+=.049*base.scale.y
    reveal(coil,bell)
    // Broad enough to read beside a pawn when the close-up is off.
    coil.scale.x=coil.scale.z=bell*1.48
    coil.scale.y=(rise-.041*base.scale.y)*bell
    cap.position.copy(origin)
    cap.position.y+=rise*appearAt
    // The cheek rests at a different height in each costume.
    const height=1-(c.style==='medieval'?.421:c.human?.54:c.plush?.921:.531)*plunge-.054*two+.077*pop
    cap.scale.y*=height
    const seat=c.plush?.379:c.style==='medieval'?.298:c.human?.126:.162
    to.set(0,seat+.427*(1-appearAt),0).applyMatrix4(actor.head.matrixWorld)
    if(t>=spring){
      cap.position.y=c.floor+.543
      cap.position.lerp(to,flight)
      cap.position.y+=.61*arc(flight)
    }
    const tilt=accent(t,.798,.821,.852)-.6*accent(t,.829,.863,.912)
    const wink=.14*wave(phase(t,first,.338),1)-.161*wave(phase(t,second,.466))
    cap.rotation.set(wink+.32*arc(flight),direction,c.s*(.274*tilt+.219*arc(flight)),'YXZ')
    if(t>=.713){
      actor.head.getWorldQuaternion(socket)
      cap.quaternion.slerp(socket,ramp(t,.713,land))
      cap.rotateZ(tilt*.29*c.s)
    }
    button.position.y=.397-.087*(one+two)-.038*plunge+.051*pop-.086*accent(t,.82,nod,.911)
    stem.position.y=.272
    stem.scale.y=Math.max(.002,button.position.y-.302)
  }
}}
