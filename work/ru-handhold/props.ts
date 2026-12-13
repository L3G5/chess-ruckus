import {Group,Matrix4,Quaternion,Vector3} from 'three'
import type {Clay,Point} from '../../src/art/sculpt'
import {accent,beat,ramp} from '../choreography/motion'
import {type PropFrame,across,bronze,face,gold,ink,make,reveal,sides,straw,type Props} from '../props/frame'
import {bar,catchBar,crown,grip,snap,strap} from './marks'

const scarlet='#f41522', bright='#ff5837', brass='#ffbc37', leather='#4f1e20'

function stirrup(m:Clay) {
  const outer=bar+.104
  // The two rounded sides meet at one riveted collar.
  for(const s of sides) {
    const curve:Point[]=[[0,crown-.013,0],[s*.067,crown-.045,0],
      [s*(outer-.029),.107,0],[s*outer,.047,0],[s*(outer-.021),0,-.019],[s*.351,0,-.022]]
    m.tube(scarlet,curve,.047,12,19)
    m.tube(bright,curve.map(([x,y,z])=>[x,y+.009,z+.043]),.008,6,16)
    m.drum(brass,[s*.346,0,-.022],.034,.034,.021,across,14)
    m.drum(brass,[s*.197,0,.022],.036,.036,.024,across,14)
    m.drum(ink,[s*bar,0,0],grip,grip,.141,[0,s*.291,Math.PI/2],14)
  }
  m.drum(scarlet,[0,0,.022],.037,.037,.382,across)
  m.drum(ink,[0,crown,0],.085,.085,.102,face)
  for(const s of sides){
    m.drum(brass,[0,crown,s*.052],.073,.073,.015,face)
    m.drum(bronze,[0,crown,s*.061],.045,.045,.009,face)
    m.ball(straw,[0,crown,s*.066],[.029,.029,.012])
  }
}

function belt(m:Clay) {
  m.block(leather,[0,-strap*.354,0],[.071,strap+.102,.049],.013)
  m.block('#a33e16',[0,-.172,.022],[.086,.199,.022],.008)
  for(const s of sides)m.block(brass,[s*.039,-.162,.034],[.007,.193,.01],.003)
  m.block(gold,[0,.087,0],[.106,.043,.064],.017)
  m.block(gold,[0,-strap+.029,0],[.139,.083,.08],.016)
  m.block(ink,[0,-strap+.031,.034],[.087,.038,.018],.005)
  m.ball(bronze,[0,-.136,.032],.027)
}

function handhold(root:Group){
  const rail=make(root,stirrup,'matte')
  const tag=make(root,belt,'matte')
  rail.name='Passenger handle'
  tag.name='Leather strap'
  const a=new Vector3(),b=new Vector3(),loose=new Vector3(),axis=new Vector3()
  const up=new Vector3(0,1,0),straight=new Quaternion(),rotation=new Matrix4()
  return (knight:PropFrame,pawn:PropFrame)=>{
    const {s,t}=knight
    const offer=beat(t,.151,.205,.634,.694)
    const rise=ramp(t,.192,.249)
    reveal(tag,offer)
    reveal(rail,rise)
    if(!offer&&!rise)return
    // Keep the handle under the fist until the passenger takes it.
    // Then the two grip positions control the bar for the entire exit.
    tag.position.copy(knight.palm(s)).applyMatrix4(knight.root.matrix)
    axis.set(0,0,1).transformDirection(knight.root.matrix)
    axis.y=0
    tag.position.addScaledVector(axis.normalize(),.046+(knight.plush?.024:.008)*ramp(t,snap,.646))
    straight.setFromAxisAngle(up,Math.atan2(axis.x,axis.z)+s*Math.PI/2)
    const pick=ramp(t,.319,catchBar)
    rail.quaternion.setFromRotationMatrix(rotation.extractRotation(pawn.root.matrix))
    rail.quaternion.slerp(straight,1-pick)
    const radius=pawn.human?.87:1
    const scale=axis.setFromMatrixScale(pawn.root.matrix).x/radius
    rail.scale.multiplyScalar(scale*pick+1-pick)
    const grips=pawn.between(pawn.human?.047:pawn.plush?.06:.046,pawn.human?.042:pawn.plush?.028:.022)
    a.copy(grips).applyMatrix4(pawn.root.matrix)
    rail.position.set(0,-crown*rise-strap*offer,0).add(tag.position).lerp(a,pick)
    b.set(0,crown*rail.scale.y,0).applyQuaternion(rail.quaternion).add(rail.position)
    const pop=ramp(t,snap,.526)
    const flap=-.913*accent(t,snap,.56,.63)+.156*accent(t,.63,.668,.697)
    loose.set(s*Math.sin(flap),-Math.cos(flap),0).applyQuaternion(straight)
    axis.subVectors(b,tag.position).lerp(loose.multiplyScalar(strap*offer),pop)
    tag.scale.y=axis.length()/strap
    tag.quaternion.setFromUnitVectors(up,axis.negate().normalize()).multiply(straight)
  }
}

export const allAboardProps:Props={shared:handhold}
