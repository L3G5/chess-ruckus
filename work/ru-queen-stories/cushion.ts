import {PlaneGeometry,Quaternion,Vector3,type Group} from 'three'
import type {Point} from '../../src/art/sculpt'
import {accent,arc,beat,opposite,ramp} from '../choreography/motion'
import {gold,make,reveal,sides,straw,type Builder} from '../props/frame'
import {assembly,sky,teal} from '../ru-props/helpers'
import {fanKit} from './wardrobe'
import {breeze,catchPillow,fanOpen,flight,launch,nestle,slump,swoon} from './walks'

// A stuffed pillow with pulled corners. Both faces meet on the cord.
// The tufting draws the fabric down to a fabric-covered button.
function seam(u:number,v:number):Point{
  return [u*(.164+.026*v*v),0,v*(.126+.023*u*u)]
}

function upholstery(parent:Group){
  const pillow=make(parent,m=>{
    for(const s of sides){
      const cloth=new PlaneGeometry(2,2,20,18)
      const p=cloth.attributes.position
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=-s*p.getY(i)
        const [x,,z]=seam(u,v)
        const fullness=Math.sqrt(Math.max(0,(1-u*u)*(1-v*v)))
        const tuft=.028*Math.exp(-19*(u*u+v*v))
        p.setXYZ(i,x,s*fullness*(.083-tuft),z)
      }
      cloth.computeVertexNormals()
      m.stamp(cloth,s===1?'#14b5b1':'#136387')
      cloth.dispose()
      m.ball(gold,[0,.056*s,0],[.028,.012,.028])
      for(const j of sides){
        const edge=[-1,-.5,0,.5,1].map(n=>j===1?seam(s,n):seam(n,s))
        m.tube(gold,edge,.01,6,12)
      }
    }
  },'matte')
  pillow.name='Blue cushion'
  const tassels=sides.flatMap(s=>sides.map(z=>{
    const braid=make(pillow,m=>{
      m.drum(teal,[0,-.016,0],.009,.009,.034)
      m.ball(straw,[0,-.031,0],.019)
      m.drum(gold,[0,-.066,0],.013,.034,.059)
      m.ring('#e27113',[0,-.056,0],.018,.006)
      m.ball(sky,[0,-.091,0],[.032,.008,.032])
    })
    braid.name='Silk tassel'
    braid.position.set(...seam(s,z))
    return {braid,s,z}
  }))
  return {pillow,tassels}
}

export const faintingKit:Builder=root=>{
  const kit=assembly(root,'Swoon kit')
  const {hinge,sticks}=fanKit(kit)
  const {pillow,tassels}=upholstery(kit)
  const palm=new Vector3(),gravity=new Quaternion()
  return c=>{
    const {s,t}=c
    const amount=beat(t,.071,.159,.856,.952)
    kit.visible=amount>.005
    if(!kit.visible)return
    const fan=breeze(t),sink=slump(t),fly=flight(t)
    const open=beat(t,.14,fanOpen,.518,.69)
    c.grip(hinge,s)
    hinge.position.z+=c.human?.037:.043
    hinge.rotation.set(-.281+.334*fan,s*.141,-s*(.467-.212*fan+.968*sink))
    reveal(hinge,amount*1.224)
    for(const [i,blade] of sticks.entries())blade.rotation.z=(i-4)*(.009+.256*open)
    const crush=accent(t,.373,.417,launch)+accent(t,.658,.698,.758)
    const rebound=arc(t,.699,.788)
    const swivel=ramp(t,launch,catchPillow)
    const side=opposite(s)
    const rest=nestle(t)
    const thickness=c.human?.104:c.plush?.127:.131
    c.palm(side,.017,c.human?.109:.136,palm)
    pillow.position.copy(palm)
    pillow.position.x+=side*(.017+.082*fly+(c.plush?.054:0)*(1-rest)-(c.plush?.05:.149)*rest)
    if(c.plush)pillow.position.x+=side*.031*beat(t,.566,.64,.653,.689)
    pillow.position.y+=thickness*(1-rest)-.033*crush+.485*fly+.01*rebound
    pillow.position.z+=.019+.136*fly+.032*rest
    if(c.plush)pillow.position.z+=.034*beat(t,.566,.649,.693,.735)
    pillow.rotation.set(.222+.311*fly-.22*rest-c.pitch*.619,
      s*(Math.PI*swivel+.103),-s*(.089+.258*fly+(c.plush?1.342:.981)*rest)-.72*c.roll*(1-rest),'ZXY')
    reveal(pillow,amount)
    pillow.scale.y*=1-.32*crush+.074*rebound-.211*accent(t,catchPillow,swoon,.827)
    gravity.copy(pillow.quaternion).invert()
    for(const {braid,s:k,z} of tassels){
      const drift=flight(t-.073)-fly
      braid.quaternion.copy(gravity)
      braid.rotateX(-z*(.131+.571*fly)*(1-2*swivel)-.327*drift-.457*rest)
      braid.rotateZ(k*(.231+.391*fly)*(1-2*swivel)+s*(.846*drift-.233*rebound+.446*rest))
    }
  }
}
