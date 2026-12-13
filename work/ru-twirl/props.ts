import {BoxGeometry,ExtrudeGeometry,Shape} from 'three'
import {tau,type Clay} from '../../src/art/sculpt'
import {beat} from '../choreography/motion'
import {make,reveal,type Props} from '../props/frame'
import {floorHeight,lower,sash,upper} from './index'

function storey(m:Clay,balcony:boolean){
  const r=balcony?.276:.313
  const stone=balcony?'#037d8a':'#164675'
  m.lathe(stone,[[0,0],[r+.018,0],[r+.018,.023],[r,.033],[r,.191],[r+.008,.203],[r+.008,.215],[0,.215]],undefined,undefined,36)
  m.ring('#ffbb44',[0,.024,0],r+.011,.009)
  m.ring('#321032',[0,.204,0],r+.009,.009)
  const pane=new Shape()
  pane.moveTo(-.061,0)
  pane.lineTo(.061,0)
  pane.lineTo(.061,.074)
  pane.absarc(0,.074,.061,0,Math.PI,false)
  pane.closePath()
  const arch=new ExtrudeGeometry(pane,{depth:.009,curveSegments:6,bevelEnabled:false})
  const rail=new BoxGeometry(.014,.114,.011)
  for(let i=0;i<9;i++){
    const a=tau*i/9,x=Math.sin(a),z=Math.cos(a)
    m.stamp(arch,'#261530',[x*(r-.002),.041,z*(r-.002)],undefined,[0,a,0])
    m.stamp(arch,i%3===2?'#f9812d':'#ffe98c',[x*(r+.005),.048,z*(r+.005)],[.71,.82,1],[0,a,0])
    m.stamp(rail,'#7d301e',[x*(r+.014),.102,z*(r+.014)],undefined,[0,a,0])
    m.stamp(rail,'#ffcd5e',[x*(r+.017),.047,z*(r+.017)],[1,1.22,1],[0,a,Math.PI/2])
  }
  arch.dispose()
  rail.dispose()
}

export const twirlProps:Props={partner:root=>{
  const levels=[false,true].map(top=>{
    const part=make(root,m=>storey(m,top))
    part.name=top?'Balcony':'Gallery'
    return part
  })
  const belt=make(root,m=>{
    m.lathe('#e41234',[[.201,-.038],[.25,-.038],[.25,.038],[.201,.038]])
    for(const k of [-1,1])m.ring('#ffb937',[0,k*.036,0],.25,.007)
    for(const side of [-1,1]){
      // Give the sash a pair of stiff silk loops around a gilt buckle.
      m.ball('#af0b37',[side*.093,.006,.224],[.099,.064,.048],[0,.34*side,.13*side])
      m.ball('#ef153e',[side*.115,.016,.237],[.061,.046,.041],[0,.34*side,.21*side])
    }
    m.block('#ffce45',[0,0,.262],[.114,.088,.047],.016)
    m.block('#7e102c',[0,0,.286],[.081,.055,.011],.007)
    m.block('#ffd442',[-.021,0,.294],[.062,.013,.011],.003)
  })
  belt.name='Sash'
  return c=>{
    const {t}=c
    const low=lower(t),high=upper(t)
    const [ground,top]=levels
    ground.visible=low>.001
    top.visible=high>.001
    ground.position.y=-floorHeight*(low+high)
    top.position.y=-floorHeight*high
    ground.scale.y=low
    top.scale.y=high
    top.rotation.y=Math.PI/9
    reveal(belt,sash(c.style)*4*beat(t,.218,.354,.609,.687))
    if(c.human)belt.scale.z*=.795
    belt.position.y=.287
  }
}}
