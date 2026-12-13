import {Group,Matrix4,Vector3} from 'three'
import {tau,type Clay,type Point} from '../../src/art/sculpt'
import {accent,arc,beat,ramp} from '../choreography/motion'
import {flat,make,reveal,sides,type Props} from '../props/frame'
import {advance,back,first,mark,mop,polish,second,slip,splash,wipe} from './marks'

const coral='#f13b2f',red='#a61935',navy='#07335c',gold='#ffc53b'
const blue='#069fd0',foam='#fffdf0',lagoon='#33e6f6'

// The pole pivots in the socket and runs through the actual fist.
// Alternate lengths of cotton let the colour of the wet floor peek through.
function pole(m:Clay){
  m.drum(red,[0,.5,0],.029,.027,1,flat,12)
  m.drum(coral,[0,.327,0],.033,.032,.654,flat,12)
  for(const h of [.108,.169,.66])m.drum(gold,[0,h,0],.039,.039,.026,flat,16)
}

function grip(m:Clay){
  m.drum('#ff8144',[0,.032,0],.036,.036,.199,flat,12)
  m.drum(red,[0,.037,0],.039,.039,.156,flat,12)
  m.drum(gold,[0,.119,0],.041,.041,.023,flat,12)
  m.ball(coral,[0,.137,0],[.044,.046,.044])
}

function strings(m:Clay){
  const top=.116
  m.drum(navy,[0,.138,0],.112,.067,.102,flat,16)
  m.drum(coral,[0,.145,0],.11,.08,.064,flat,16)
  m.drum(gold,[0,.116,0],.123,.119,.023,flat,16)
  m.ball(red,[0,.193,0],.057)
  m.ball('#b6f5fc',[0,.069,0],[.178,.066,.178])
  for(let i=0;i<16;i++){
    const a=tau*i/16
    const path:Point[]=[]
    for(const [r,y,b] of [[.083,top,0],[.136,.093,.05],[.172,.044,.144],[.205+.026*(i%2),.038,.233]]){
      path.push([Math.sin(a+b)*r,y,Math.cos(a+b)*r])
    }
    m.tube([foam,'#7fdcff','#e3f6ff',blue][i%4],path,.034,7,6)
  }
}

function suds(m:Clay){
  m.ball(blue,[0,.006,0],[.297,.005,.349])
  m.ball(lagoon,[0,.01,0],[.275,.005,.326])
  for(const k of sides){
    m.ball(lagoon,[.215*k,.009,.158*k],[.139,.007,.117])
    m.ball(foam,[.225*k,.016,.182*k],[.076,.004,.028])
    m.ball(foam,[.128*k,.017,-.21*k],[.044,.005,.024])
    m.ball(blue,[.332*k,.005,-.012*k],[.044,.004,.047])
  }
}

function bubbles(m:Clay){
  for(const [x,y,z,r] of [[0,.041,0,.058],[.026,.148,-.019,.038],[-.04,.194,.074,.023]]){
    m.ball(blue,[x,y,z],r)
    m.ball(lagoon,[x,y+.006,z],.99*r)
    for(const k of sides)m.ball(foam,[x+k*.73*r,y+.41*r,z-.31*r],.32*r)
  }
}

export const liftingProps:Props={lead:root=>{
  const stage=new Group(),brush=new Group()
  stage.matrixAutoUpdate=false
  root.add(stage)
  stage.add(brush)
  const shaft=make(brush,pole)
  const top=make(brush,grip)
  const cotton=make(brush,strings,'matte')
  const wet=make(stage,suds)
  const drops=make(stage,bubbles)
  shaft.name='Mop shaft'
  top.name='Mop handle'
  cotton.name='Mop head'
  wet.name='Wet floor'
  drops.name='Soap bubbles'
  const palm=new Vector3(),inverse=new Matrix4(),up=new Vector3(0,1,0),direction=new Vector3()
  return (c,actor)=>{
    const {s,t}=c
    stage.matrix.copy(c.root.matrix).invert().multiply(actor.root.matrixWorld)
    stage.matrixWorldNeedsUpdate=true
    inverse.copy(actor.root.matrixWorld).invert().multiply(c.root.matrix)
    c.palm(s,0,0,palm).applyMatrix4(inverse)
    // Put the shaft between the thumb and fingers, just beyond the cuff.
    palm.x+=s*(c.human?.045:.047)
    palm.y+=.018
    palm.z+=.009
    const floor=c.floor-c.foot.y
    const size=polish(t)
    const q=mop(t)
    reveal(brush,size)
    // A tucked elbow keeps the return stroke inside the diagonal.
    // With room to spare, sweep a wider crescent around the plinth.
    const width=ramp(s*palm.x,.348,.452)*(.176-.113*wipe(t))
    brush.position.set(s*(q.x+width),floor+.193,q.z)
    direction.copy(palm).sub(brush.position)
    const extension=.39+.61*size
    brush.position.lerp(palm,1-extension)
    // The socket telescopes as the mop comes back. The grip stays
    // rigid and moves with the knuckles along the same axis.
    shaft.scale.y=extension*direction.length()/Math.max(size,.001)
    top.position.copy(direction).multiplyScalar(extension/Math.max(size,.001))
    shaft.quaternion.setFromUnitVectors(up,direction.normalize())
    top.quaternion.copy(shaft.quaternion)
    cotton.position.set(0,-.193,0)
    cotton.rotation.y=s*(1.155*wipe(t)-.739*accent(t,first,back,second))
    const puddle=splash(t)
    reveal(wet,puddle)
    wet.position.set(0,floor,mark*(1-advance(t)))
    wet.scale.z*=.61+.39*ramp(t,first,second)
    const a=arc(t,.464,.53),b=arc(t,.553,.639),oops=arc(t,.72,.835)
    const fling=a+b+oops
    reveal(drops,fling)
    drops.position.set(s*(.232+.115*fling),floor+.168*fling+.092*oops,wet.position.z+.294-.224*accent(t,.73,slip,.822))
  }
}}
