import { halfPi } from '../../src/art/sculpt'
import { accent, ramp } from '../choreography/motion'
import { ink, make, reveal, silk, type Props } from '../props/frame'
import { fitting, grip, heel, radius, release, tube } from './marks'

// The dark lip, warm underside, ruby and moving highlight match
// the bishop's solo. The open centre now fits a pair of shoulders.
export const blessingProps:Props={partner:root=>{
  const ring=make(root,m=>{
    for(const edge of [-1,1])m.ring(ink,[0,0,0],radius+.038*edge,.016,undefined,48)
    m.ring('#ef9000',[0,0,0],radius,tube,undefined,48)
    m.ring('#ffdb1f',[0,.012,0],radius,.041,undefined,48)
    m.ring(silk,[0,.048,0],radius,.009,undefined,48)
    m.ring('#fff080',[0,-.039,0],radius,.011,undefined,48)
    m.ball(ink,[0,0,radius+.018],[.111,.079,.065])
    m.ball('#ed1324',[0,.009,radius+.032],[.105,.075,.059])
    m.ball('#ff8e9a',[-.024,.072,radius+.05],[.039,.016,.019])
  })
  const gleam=make(ring,m=>{
    for(let i=0;i<4;i++){
      const a=i*halfPi
      m.drum(silk,[Math.sin(a)*.064,Math.cos(a)*.064,0],.002,.039,.16,[0,0,-a],6)
    }
  })
  ring.name='Halo'
  gleam.name='Gleam'
  return c=>{
    const {t,s,human,plush}=c
    const q=fitting(t,plush,human)
    reveal(ring,q.size*q.snug)
    if(!ring.visible)return
    const spin=ramp(t,release,.54)
    ring.rotation.set(q.pitch,s*.628*spin,-s*q.bank,'XZY')
    ring.position.set(0,q.y,q.z)
    // The near fist produces the hoop. Ease into two-handed control.
    if(q.size<1){
      const palm=c.palm(s,plush?.047:human?.015:.032,.022)
      ring.position.set(-s*grip*q.size,0,heel*q.size).applyQuaternion(ring.quaternion).add(palm)
      ring.position.lerp(palm.set(0,q.y,q.z),ramp(t,.154,.18))
    }
    const shine=accent(t,.149,.186,.235)
    reveal(gleam,shine)
    gleam.position.set(0,.041,radius+.083)
    gleam.rotation.set(1.49,s*.27,.21+.45*shine)
  }
}}
