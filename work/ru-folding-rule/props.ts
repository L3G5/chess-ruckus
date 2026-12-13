import { Group } from 'three'
import type { Clay } from '../../src/art/sculpt'
import { face, flat, ink, make, reveal, sides, type Props } from '../props/frame'
import { long, pin, rule, short } from './marks'

const red='#c52527', end='#a62116', maple='#ffedbd', edge='#ac6235'
const bronze='#ab6b2d', gold='#e3ac57', steel='#e3ecf0'

function leaf(m:Clay,small:boolean){
  const length=small?short:long
  const k=small?1:-1
  m.block(edge,[k*length*.5,0,0],[length,.133,.032],.006)
  m.block(maple,[k*length*.5,.003,0],[length-.004,.121,.035],.004)
  m.block(end,[k*(length-.044),0,0],[.088,.133,.037],.005)
  m.block(gold,[k*(length-.009),0,0],[.019,.135,.039],.004)
  for(const d of sides){
    // Major divisions in red. Two scales and a fine lacquered border
    // leave a clear strip of pale grain down the centre of each leaf.
    m.block(red,[k*length*.5,-.043,d*.0177],[length-.012,.014,.002],0)
    for(let i=3;i<(small?10:22);i++){
      const big=i%4===0,h=big?.082:i%2?.036:.052
      m.block(big?red:ink,[k*i*long/24,.059-h/2,d*.0177],[big?.021:.009,h,.002],0)
    }
    m.ball(steel,[k*(length-.05),0,d*.018],[.013,.013,.004])
  }
}

function hardware(m:Clay){
  m.drum(bronze,[0,0,0],.073,.073,2*pin+.036,face,32)
  for(const d of sides){
    m.drum(ink,[0,0,d*.041],.083,.083,.013,face,32)
    m.ring(gold,[0,0,d*.048],.068,.007,flat,32)
    m.drum(bronze,[0,0,d*.049],.041,.041,.011,face,24)
    m.drum(steel,[0,0,d*.055],.029,.029,.008,face)
    m.block(ink,[0,0,d*.06],[.052,.008,.003],.001,[0,0,.734])
  }
}

export const straightLineProps:Props={lead:root=>{
  const pivot=new Group()
  root.add(pivot)
  pivot.matrixAutoUpdate=false
  const bar=make(pivot,m=>leaf(m,false),'wood')
  const arm=make(bar,m=>leaf(m,true),'wood')
  const pinHead=make(bar,hardware,'metal')
  arm.position.z=2*pin
  pinHead.position.z=pin
  bar.name='Folding rule'
  arm.name='Short leaf'
  pinHead.name='Hinge'
  return (cue,actor)=>{
    const {t,s}=cue
    const q=rule(t,cue.human)
    reveal(bar,q.size)
    if(!bar.visible)return
    // Keep the hinge square to the path when the inspector leans.
    // Reflect its thickness so the moving leaf is on the audience side.
    pivot.matrix.copy(cue.root.matrix).invert().multiply(actor.root.matrixWorld)
    pivot.matrixWorldNeedsUpdate=true
    bar.rotation.set(s*q.tilt,-Math.PI/2,q.bank,'YXZ')
    bar.scale.z*=-s
    bar.position.set(s*(q.x-pin*q.size*Math.cos(q.tilt)),
      q.y+cue.floor-cue.foot.y-pin*q.size*Math.sin(q.tilt),q.z)
    arm.rotation.z=q.angle
  }
}}
