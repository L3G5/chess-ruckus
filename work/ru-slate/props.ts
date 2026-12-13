import {ExtrudeGeometry,Group,Shape,Vector3} from 'three'
import {halfPi,type Clay} from '../../src/art/sculpt'
import {face,make,reveal,sides,type Props} from '../props/frame'
import {director,hinge,player,show,third,tilt} from './marks'

const black='#151529',slate='#24364b',ivory='#fff9e1',red='#ff3937'
const brass='#f6b343',gold='#ffe8a0'

// Opposed inlays read as chevrons only when both rails meet.
function stripes(m:Clay,top:boolean){
  const side=top?1:-1
  const shape=new Shape()
  shape.moveTo(-.056,-.04)
  shape.lineTo(.012,-.04)
  shape.lineTo(.056,.04)
  shape.lineTo(-.012,.04)
  shape.closePath()
  const inlay=new ExtrudeGeometry(shape,{depth:.076,bevelEnabled:false})
  m.block(black,[.338,side*.046,0],[.701,.092,.071],.009)
  for(let i=0;i<5;i++)m.stamp(inlay,ivory,[.073+.138*i,.046*side,-.038*side],undefined,[0,top?0:Math.PI,0])
  inlay.dispose()
}

// Give the hinge a short handle and a large thumb pivot. Mark the takes
// in chalk on both sides. The reverse angle never needs text or a texture.
function board(m:Clay){
  m.block(black,[.333,-.203,0],[.706,.234,.063],.012)
  m.block(slate,[.333,-.2,0],[.682,.213,.068],.009)
  m.block('#b34734',[-.048,-.076,0],[.082,.117,.077],.024)
  stripes(m,false)
  for(const k of sides){
    const z=.035*k
    m.block(ivory,[.329,-.205,z],[.658,.015,.007],.003)
    m.block(ivory,[.214,-.25,z],[.014,.085,.007],.003)
    m.block(ivory,[.418,-.25,z],[.014,.085,.007],.003)
    m.block(ivory,[.298,-.15,z],[.494,.02,.007],.004)
    for(let i=0;i<3;i++)m.block(ivory,[.057+.051*i,-.25,z],[.025,.056,.007],.005,[0,0,-.312])
    m.block(ivory,[.536,-.252,z],[.163,.017,.007],.003)
    m.drum(red,[.611,-.147,z],.038,.038,.015,face,14)
    m.block('#99472a',[0,-.037,k*.044],[.095,.172,.014],.026)
    m.drum(brass,[0,0,k*.053],.052,.052,.022,face,16)
    m.drum(gold,[0,0,k*.067],.033,.033,.014,face,16)
  }
}

export const slateProps:Props={shared:root=>{
  const base=new Group(),slant=new Group()
  root.add(base)
  base.add(slant)
  make(slant,board,'matte').name='Slate'
  const arm=make(slant,m=>{
    stripes(m,true)
    m.block('#96382b',[.691,.046,0],[.047,.092,.083],.01)
    m.drum(brass,[.69,.047,0],.017,.017,.087,face,10)
  },'matte')
  arm.name='Clapper'
  const offset=new Vector3()
  return (a,b)=>{
    const {s,t}=a,q=hinge(t)
    const scale=show(t)
    reveal(base,scale)
    if(!base.visible)return
    // Carry the rigid hinge on a real glove. After the last clap the
    // actor walks off with the board by the opposite end of its rail.
    const guest=t>=third
    const owner=guest?b:a
    const heading=Math.atan2(b.foot.x-a.foot.x,b.foot.z-a.foot.z)
    base.rotation.set(s*tilt,heading-halfPi,0,'YXZ')
    base.scale.z*=-s
    slant.rotation.z=q.bank
    arm.rotation.z=q.angle
    if(guest)offset.set(...player).applyQuaternion(arm.quaternion)
    else offset.set(...director)
    offset.applyQuaternion(slant.quaternion).multiply(base.scale).applyQuaternion(base.quaternion)
    owner.palm(owner.s,0,0,base.position).applyMatrix4(owner.root.matrix).sub(offset)
  }
}}
