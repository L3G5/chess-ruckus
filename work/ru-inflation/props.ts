import {CubicBezierCurve3,Group,Matrix4,Vector3} from 'three'
import {tau,type Clay} from '../../src/art/sculpt'
import {accent,beat,phase,ramp,wave} from '../choreography/motion'
import {face,flat,make,reveal,sides,type Props} from '../props/frame'
import {fold,height,pull,pump,rank,size,uniform} from './marks'

const red='#fd3027',shadow='#97122c',brass='#ffb82c',light='#fff1a1',dark='#15263d'
const sky='#2fc5ff',blue='#0065cd',navy='#1c397c',white='#fffdf0'

// Gold top plate and pleated rubber are baked at full extension.
// They squash together between the royal plinth and the brass foot.
function base(m:Clay){
  m.lathe(dark,[[0,.003],[.325,.003],[.368,.016],[.368,.052],[.318,.064],[0,.064]])
  m.ring(brass,[0,.047,0],.358,.016)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    m.ball(light,[.361*Math.sin(a),.025,.361*Math.cos(a)],.011)
  }
}
function rubber(m:Clay){
  for(let i=0;i<4;i++){
    const y=i*.217
    m.lathe(shadow,[[.234,y],[.345,.082+y],[.345,.117+y],[.234,.217+y]])
    m.lathe(red,[[.345,.089+y],[.35,.122+y],[.248,.22+y]])
  }
  m.drum(dark,[0,.934,0],.364,.357,.132)
  m.drum(brass,[0,.919,0],.369,.369,.072)
}

// A starchy cerulean uniform with gold braid. Inflating it carries
// the officer's star further out than the king's own orders.
function jacket(m:Clay){
  m.ball(blue,[0,0,0],1)
  m.ring(navy,[0,-.23,0],.98,.077)
  m.ring(brass,[0,-.213,0],1.009,.043)
  for(const s of sides){
    m.tube(brass,[[.638*s,.717,.283],[.527*s,.564,.636],[.326*s,.34,.888],[.051*s,.159,.984]],.083,9,12)
    m.tube(light,[[.632*s,.777,.292],[.527*s,.642,.637],[.326*s,.423,.891],[.051*s,.238,.992]],.028)
    m.ball(sky,[.651*s,.438,.624],[.078,.099,.211],[0,.811*s,0])
  }
}
function medal(m:Clay){
  m.drum(shadow,[0,0,0],.105,.129,.056,face)
  m.drum(red,[0,0,.039],.116,.113,.047,face)
  m.ring(light,[0,0,.062],.109,.012,flat)
  for(let i=0;i<5;i++){
    const a=i*tau/5
    m.drum(brass,[-Math.sin(a)*.061,Math.cos(a)*.061,.079],.005,.055,.119,[0,0,a],8)
  }
  m.ball(light,[0,0,.081],[.052,.052,.022])
}
function coupling(m:Clay){
  m.drum(dark,[0,0,.032],.039,.042,.159,face)
  m.drum(brass,[0,0,.064],.052,.049,.086,face,10)
  m.ring(light,[0,0,.03],.057,.011,flat)
  m.ring(shadow,[0,0,.103],.053,.012,flat)
}
function jet(m:Clay){
  for(const k of [-1,0,1]){
    const h=k===0?.608:.476
    m.tube(k===0?white:sky,[[0,0,0],[k*.059,-.125,.065],[.096*k,-.214,.118],[.123*k,-.342,.106],[.178*k,-h+.071,.172]],.031,7,12)
    m.ball(white,[k*.2,-h,.195],.043)
  }
}

// Bend the one rubber hose between two moving fittings. Reuse the
// rings and their normals on every seek. A bulge travels up the tube.
function hose(root:Group){
  const n=16,segments=8
  const pipe=make(root,m=>m.tube(red,[[0,0,0],[0,0,.5],[0,0,1]],.03,segments,n,false))
  pipe.name='Air hose'
  const {position,normal}=pipe.geometry.attributes
  const along=new Vector3(),origin=new Vector3(),x=new Vector3(),y=new Vector3(),unit=new Vector3()
  const curve=new CubicBezierCurve3()
  return (from:Vector3,to:Vector3,side:Vector3,bend:Vector3,r:number,t:number)=>{
    pipe.visible=r>.005
    if(!pipe.visible)return
    curve.v0.copy(from)
    const recoil=ramp(t,.536,.55)
    curve.v1.copy(from).lerp(to,.42+.712*recoil).addScaledVector(side,.008*r)
    curve.v1.y=from.y+.023
    const release=ramp(t,.502,.531)
    curve.v2.copy(to).lerp(from,.206*(1-ramp(t,.309,.388))).addScaledVector(side,(.029+.117*release)*r-.211*recoil)
    curve.v2.y=Math.max(from.y,to.y-.198*r)
    curve.v1.addScaledVector(bend,r)
    curve.v2.addScaledVector(bend,r)
    curve.v3.copy(to)
    const pulse=phase(t,.177,.436)*3
    for(let i=0;i<=n;i++){
      const f=i/n
      const radius=r*(.033+.012*Math.max(0,Math.cos((pulse-f)*tau))**6)
      curve.getPoint(f,origin)
      curve.getTangent(f,along)
      y.crossVectors(along,side).normalize()
      x.crossVectors(y,along)
      for(let j=0;j<=segments;j++){
        const k=i*(segments+1)+j
        const a=tau*j/segments
        unit.copy(x).multiplyScalar(-Math.cos(a)).addScaledVector(y,Math.sin(a))
        normal.setXYZ(k,unit.x,unit.y,unit.z)
        unit.multiplyScalar(radius).add(origin)
        position.setXYZ(k,unit.x,unit.y,unit.z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
    pipe.geometry.computeBoundingSphere()
    if(pipe.geometry.boundingBox)pipe.geometry.computeBoundingBox()
  }
}

export const inflationProps:Props={shared:root=>{
  const pedal=make(root,base),pleats=make(root,rubber)
  const coat=new Group()
  coat.matrixAutoUpdate=false
  root.add(coat)
  const chest=make(coat,jacket),star=make(coat,medal),spray=make(coat,jet)
  const plug=make(root,coupling)
  const tube=hose(root)
  pedal.name='Pump foot'
  pleats.name='Bellows'
  chest.name='Court dress'
  star.name='Gold star'
  spray.name='Escaping air'
  plug.name='Quick release'
  const undo=new Matrix4(),scale=new Vector3(),toward=new Vector3(),side=new Vector3(),palm=new Vector3()
  const bend=new Vector3(),port=new Vector3(),valve=new Vector3(),back=new Vector3(),out=new Vector3(0,0,1)
  return (a,b)=>{
    const {t,s}=a
    const platform=pump(t)
    reveal(pedal,platform)
    pedal.position.copy(a.foot)
    pedal.position.y=a.floor
    reveal(pleats,platform)
    pleats.position.copy(pedal.position)
    pleats.position.y+=.061*platform
    pleats.scale.y=height(t)-.061*platform

    // Undo the torso's nonuniform squash. The dress keeps the same
    // width in board space on all four casts and shrinks with its owner.
    scale.setFromMatrixScale(b.root.matrix)
    const k=size(t)
    coat.matrix.copy(b.root.matrix).multiply(undo.makeScale(k/scale.x,k/scale.y,k/scale.z))
    coat.matrixWorldNeedsUpdate=true
    const q=uniform(t)
    const amount=fold(t)
    const award=beat(t,.422,rank,.621,.696)
    chest.visible=amount>.005
    chest.position.set(0,q.y,0)
    chest.scale.set(q.width,q.radius,q.depth)
    reveal(star,award*(1+.167*accent(t,.439,rank,.497)))
    star.position.set(-s*.53*q.width,q.y+.212*q.radius,.82*q.depth)
    star.rotation.x=-.191
    star.rotation.y=-s*.581
    star.rotation.z=s*.29*accent(t,.429,rank,.488)
    valve.set(0,q.plugY,q.plugZ)
    const hiss=beat(t,.548,.588,.616,.648)
    reveal(spray,hiss)
    spray.position.copy(valve)
    spray.scale.y*=.888+.149*wave(phase(t,.521,.721),4.5)
    spray.rotation.z=.231*wave(phase(t,.521,.725),3)
    spray.rotation.x=-.569
    const taking=beat(t,.188,.222,.541,.566)
    reveal(plug,taking)
    // The metal tip leaves with the king's fist. While attached the
    // barb faces out of the valve. After the pop it swings down.
    const grasp=ramp(t,.481,.51)
    a.palm(s,0,0,palm).applyMatrix4(a.root.matrix)
    back.setFromMatrixColumn(coat.matrix,2).normalize()
    back.y-=.32+.344*ramp(t,pull,.595)
    back.normalize()
    plug.position.copy(valve).applyMatrix4(coat.matrix)
    plug.position.lerp(palm.addScaledVector(back,-.188),grasp)
    plug.quaternion.setFromUnitVectors(out,back)
    toward.setFromMatrixColumn(a.root.matrix,2)
    toward.y=0
    toward.normalize()
    side.set(s*toward.z,0,-s*toward.x)
    port.copy(pedal.position).addScaledVector(toward,.319*platform).addScaledVector(side,.077*platform)
    port.y+=.051*platform
    // Looking straight down a file hides the hose behind the king.
    // Let the loop bow out on the visible side until he pulls it taut.
    bend.set(b.foot.x-a.foot.x,0,b.foot.z-a.foot.z).normalize()
    const view=a.facing
    const aligned=view===undefined?0:Math.abs(bend.x*Math.sin(view)+bend.z*Math.cos(view))
    bend.set(s*bend.z,0,-s*bend.x).multiplyScalar(.411*ramp(aligned,.827,.995)*beat(t,.196,.263,.435,.516))
    tube(port,valve.copy(plug.position).addScaledVector(back,.112*taking),side,bend,taking,t)
  }
}}
