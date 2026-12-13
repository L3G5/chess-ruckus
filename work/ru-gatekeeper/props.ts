import {Group,Mesh} from 'three'
import {Cameo} from '../../src/art/cameo'
import {beat,ramp} from '../choreography/motion'
import {across as axle,bronze,gold,ink,make,reveal,ruby,sides,silk,type Builder,type Props} from '../props/frame'
import {across,short,snap,upright} from './index'

// The tallest point might be a helmet, hair, battlement or framed photo.
// In the pose pass, project head vertices only onto board Y. Shared props
// can use both results without reading the other actor's previous pose.
const measure:Builder=()=>(c,actor)=>{
  if(c.t<=.039||c.t>=snap)return
  let top=c.head.y
  actor.head.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const p=m.geometry.attributes.position.array
    const e=m.matrixWorld.elements
    for(let i=0;i<p.length;i+=3)top=Math.max(top,e[1]*p[i]+e[5]*p[i+1]+e[9]*p[i+2]+e[13])
  })
  c.root.userData.top=top-c.floor
  c.root.userData.photo=(actor.mask??actor.head).children.some(m=>m instanceof Cameo)
}

// Match the pad to the crown. Leaving the brim of the smaller heads
// exposed keeps the face readable from high above the board.
const widths={
  court:    {pawn:.761,portrait:1,rook:1.167},
  festival: {pawn:1,portrait:1.321,rook:1.167},
  medieval: {pawn:.648,portrait:.789,rook:.974},
  modern:   {pawn:.648,portrait:.789,rook:.974},
}

export const gatekeeperProps:Props={lead:measure,partner:measure,shared:root=>{
  const rig=new Group()
  root.add(rig)
  const gauge=new Group()
  rig.add(gauge)
  const armLength=.404, stem=.251
  const yellow='#ffc32a',red='#ea2141',blue='#173053'
  const rule=make(gauge,m=>{
    m.drum(blue,[0,.033,0],.141,.186,.066)
    m.ring(gold,[0,.057,0],.143,.012)
    m.block(blue,[0,.57,0],[.099,1.088,.167],.011)
    m.block(yellow,[0,.579,0],[.117,1.064,.142],.008)
    for(let i=1;i<14;i++){
      const long=i%2===0
      m.block(ink,[0,.073+i*.072,long?-.013:-.032],[.125,.019,long?.119:.072],.004)
    }
  })
  rule.name='Height gauge'
  const pin=make(gauge,m=>{
    m.drum(blue,[0,0,0],.132,.132,.183,axle)
    for(const s of sides){
      m.drum(gold,[s*.101,0,0],.114,.114,.028,axle)
      m.drum(ruby,[s*.124,0,0],.081,.081,.024,axle)
      m.ball(silk,[s*.133,.021,.022],[.014,.019,.019])
    }
  })
  pin.name='Pivot'
  const beam=make(gauge,m=>{
    m.block(red,[0,0,0],[.127,.107,1.63],.019)
    for(const s of sides){
      for(const z of [.238,.504]){
        m.block(silk,[0,0,z*s],[.132,.112,.116],.008)
      }
      m.block(blue,[0,0,.732*s],[.14,.128,.164],.021)
      m.drum(gold,[0,0,Math.SQRT1_2*s],.029,.029,.158,axle)
    }
  })
  beam.name='Measuring bar'
  const plates=sides.map(s=>{
    const pad=make(gauge,m=>{
      m.drum(blue,[0,.014,0],.228,.228,.028)
      m.drum(red,[0,.045,0],.204,.231,.043)
      m.ring(silk,[0,.062,0],.198,.01)
      m.drum(bronze,[0,.097,0],.038,.071,.068)
      m.drum(yellow,[0,.181,0],.041,.045,.16)
    })
    pad.name=s===1?'Rook pad':'Pawn pad'
    return pad
  })
  const jack=make(rig,m=>{
    for(const y of [.055,.945]){
      m.drum(blue,[0,y,0],.216,.216,.11)
      m.ring(yellow,[0,y,0],.212,.017)
    }
  })
  jack.name='Jack'
  const lifts=sides.map(s=>{
    const arm=make(rig,m=>{
      m.block(s===1?red:yellow,[0,0,0],[.051,.087,armLength],.015)
      m.drum(blue,[0,0,0],.048,.048,.066,axle)
    })
    arm.name='Jack arm'
    return arm
  })
  return (pawn,rook)=>{
    const {t}=pawn
    const stand=beat(t,.039,upright,.635,snap)
    rig.visible=stand>.001
    if(!rig.visible)return
    const dx=rook.foot.x-pawn.foot.x,dz=rook.foot.z-pawn.foot.z
    rig.position.lerpVectors(pawn.foot,rook.foot,.5)
    rig.position.y=pawn.floor
    rig.rotation.y=Math.atan2(dx,dz)
    // The human cast has smaller faces. Keep their expressions visible
    // even when the viewer is looking almost straight down the file.
    gauge.position.x=pawn.human?-.065*pawn.s:0
    const half=.5*Math.hypot(dx,dz)
    const spread=beat(t,.143,across,.609,.635)
    const retract=ramp(t,.609,.635)
    const left:number=pawn.root.userData.top
    const right:number=rook.root.userData.top
    const high=Math.max(left,right)+.112
    const away=1-ramp(t,across,short)
    const a=left+(high-left)*away
    const b=right+(high-right)*away
    // Pull the beam back into the hub at its final angle. Compensate for
    // the shrinking stem and the vertical motion of the high end, so the
    // plate slips off over the pawn's hat as the post folds away.
    const release=.021*ramp(t,.603,.611)+retract*((a-b)/2-stem)-.199*ramp(t,.627,.638)
    const middle=((a+b)/2+stem+release)*stand
    rule.scale.set(stand,middle/1.107,stand)
    pin.position.y=middle
    reveal(pin,stand)
    beam.position.y=middle
    beam.rotation.x=Math.atan2(a-b,2*half)
    reveal(beam,spread)
    beam.scale.z*=Math.hypot(2*half,a-b)/Math.SQRT2
    const size=widths[pawn.style]
    const pawnPad=pawn.root.userData.photo?size.portrait:size.pawn
    for(const [i,sign] of sides.entries()){
      const y=i?b:a
      const pad=plates[i]
      pad.position.set(0,middle+(y-(a+b)/2-stem)*spread,half*sign*spread)
      reveal(pad,spread)
      pad.scale.x=pad.scale.z=(i?size.rook:pawnPad)*spread
    }
    // One fixed-length pair of arms. Both ends slide along the caps.
    const h=Math.min(pawn.foot.y-pawn.floor,.504)
    const angle=Math.asin(h*.773/armLength)
    const open=ramp(h,0,.03)*(1-ramp(t,.621,snap))
    jack.position.z=-half
    jack.scale.set(open,h*open,open)
    jack.visible=open>.001
    for(const [i,sign] of sides.entries()){
      const arm=lifts[i]
      arm.position.set(sign*.032*open,h*.5*open,-half)
      arm.rotation.x=sign*angle
      reveal(arm,open)
      arm.scale.y*=Math.min(1,h/.392)
    }
  }
}}
