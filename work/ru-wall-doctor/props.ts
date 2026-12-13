import { CatmullRomCurve3, DynamicDrawUsage, ExtrudeGeometry, Group, Shape, Vector3, type BufferAttribute } from 'three'
import { tau, type Clay } from '../../src/art/sculpt'
import { accent, beat } from '../choreography/motion'
import { across, face, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { bell, jump, release } from './marks'

const dark='#172141',blue='#104a91',silver='#d7edff',steel='#6785a2',scarlet='#ec183b'

function diaphragm(m:Clay){
  m.lathe(steel,[[0,0],[.113,0],[.119,.006],[.119,.034],[.096,.052],[.088,.06],[0,.06]],[0,0,0],face,32)
  m.drum(dark,[0,0,.009],.124,.124,.018,face,32)
  m.drum(silver,[0,0,.001],.11,.11,.004,face,32)
  m.ring(silver,[0,0,.029],.113,.009,[0,0,0],32)
  m.ring(dark,[0,0,.049],.093,.007,[0,0,0],32)
  m.drum('#fff9dd',[0,0,.059],.085,.085,.006,face,32)
  const shape=new Shape()
  shape.moveTo(0,-.066)
  shape.bezierCurveTo(-.137,.031,-.045,.095,0,.041)
  shape.bezierCurveTo(.045,.095,.137,.031,0,-.066)
  const heart=new ExtrudeGeometry(shape,{depth:.005,bevelSize:.002,bevelThickness:.003,bevelSegments:1,curveSegments:8})
  m.stamp(heart,scarlet,[0,.004,.063])
  heart.dispose()
}

function ear(m:Clay) {
  m.ball(dark,[0,0,0],[.057,.061,.06])
  m.drum(steel,[.049,0,0],.055,.058,.048,across)
  m.drum(silver,[.066,0,0],.055,.055,.018,across)
  m.ball(scarlet,[.077,0,0],[.028,.046,.046])
}

function collar(m:Clay) {
  m.ball(blue,[0,0,0],[.061,.052,.047])
  m.drum(dark,[0,-.039,0],.042,.036,.068)
  m.drum(silver,[0,-.053,0],.04,.04,.018)
}

// A tube with a fixed number of rings. Parallel transport keeps the
// cross section circular as the hose changes from a loop to a taut line.
function tube(root:Group,name:string,color:string,steps:number){
  const knots=Array.from({length:5},()=>new Vector3())
  const curve=new CatmullRomCurve3(knots)
  const ribs=8
  const mesh=make(root,m=>m.tube(color,[[0,0,0],[0,1,0]],.02,ribs,steps,false))
  mesh.name=name
  const geo=mesh.geometry
  const position=(geo.attributes.position as BufferAttribute).setUsage(DynamicDrawUsage)
  const normal=(geo.attributes.normal as BufferAttribute).setUsage(DynamicDrawUsage)
  const p=new Vector3(),u=new Vector3(),v=new Vector3(),axis=new Vector3()
  const ring=Array.from({length:ribs+1},(_,j)=>[-Math.cos(tau*j/ribs),Math.sin(tau*j/ribs)])
  function bend(r:number){
    u.set(0,1,0)
    for(let i=0;i<=steps;i++){
      curve.getPoint(i/steps,p)
      curve.getTangent(i/steps,axis)
      if(!i&&Math.abs(axis.y)>.96)u.set(0,0,1)
      v.crossVectors(axis,u).normalize()
      u.crossVectors(v,axis).normalize()
      for(let j=0;j<=ribs;j++){
        const [a,b]=ring[j],k=i*(ribs+1)+j
        const x=u.x*a+v.x*b,y=u.y*a+v.y*b,z=u.z*a+v.z*b
        position.setXYZ(k,p.x+x*r,p.y+y*r,p.z+z*r)
        normal.setXYZ(k,x,y,z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
    geo.computeBoundingSphere()
    if(geo.boundingBox)geo.computeBoundingBox()
  }
  return {knots,bend}
}

const scope:Builder=root=>{
  const set=new Group()
  root.add(set)
  const drum=make(set,diaphragm)
  drum.name='Cold bell'
  const grip=make(set,m=>{
    m.drum(steel,[0,.076,0],.022,.027,.2)
    m.drum(blue,[0,-.021,0],.028,.032,.105)
    for(const y of [-.066,.014,.088])m.drum(silver,[0,y,0],.033,.033,.013)
  })
  grip.name='Stem'
  const socket=make(set,collar)
  socket.name='Y socket'
  const headset=sides.map(side=>{
    const tip=make(set,ear)
    tip.name='Ear tip'
    return {tip,side,...tube(set,'Binaural',silver,18)}
  })
  const hose=tube(set,'Stethoscope hose',dark,32)
  const up=new Vector3(0,1,0),down=new Vector3(0,-1,0),axis=new Vector3()
  return (c,actor)=>{
    const {s,t}=c
    const size=beat(t,.101,.184,.795,.848)
    set.visible=size>.005
    if(!set.visible)return
    const f=bell(t,c.style)
    const active=beat(t,.126,.174,.795,.845)
    const taut=beat(t,jump,.547,release,.643)
    const reply=accent(t,.593,.655,.709)
    const power=beat(t,.155,.229,.781,.845)
    const palm=c.palm(s)
    reveal(drum,size)
    drum.position.copy(palm)
    axis.set(s*f.depth,f.height,f.reach)
    drum.position.lerp(axis,active)
    drum.rotation.set(-f.tilt,s*(Math.PI-f.angle),0,'XYZ')
    grip.position.copy(drum.position)
    grip.position.x+=s*f.stem*size
    grip.position.y-=.116*size
    grip.position.z-=f.handle*size
    axis.set(s*(.031-f.stem),.116,f.handle-.031)
    grip.scale.set(size,size*axis.length()/.18,size)
    axis.normalize()
    grip.quaternion.setFromUnitVectors(up,axis)

    socket.position.set(s*(.308-.033*taut),.425+.044*taut+.018*reply,.131+.12*taut)
    socket.scale.setScalar(size)
    for(const {tip,side,knots,bend} of headset){
      // Ear tips follow the actual head including its individual turn.
      const width=c.human?.156:c.plush?.244:.171
      tip.position.set(side*width,c.human?-.023:c.plush?-.036:-.052,.015).applyMatrix4(actor.head.matrix)
      tip.quaternion.copy(actor.head.quaternion)
      tip.scale.set(side*size,size,size)
      tip.updateMatrix()
      knots[0].set(.044,0,0).applyMatrix4(tip.matrix)
      knots[1].set(c.plush?.082:.117,-.038,.017).applyMatrix4(tip.matrix)
      knots[2].set(c.plush?.071:.115,-.137,.114).applyMatrix4(tip.matrix)
      knots[3].set(side===s?s*.317:-s*.118,.464,side===s?.121:.285)
      knots[4].copy(socket.position)
      bend(.019*size)
    }
    const k=hose.knots
    k[0].copy(socket.position)
    k[4].copy(grip.position).addScaledVector(axis,-.064*grip.scale.y)
    k[2].lerpVectors(k[0],k[4],.49)
    k[2].x=s*(.271-.016*reply)
    k[2].y=.08+.023*(1-power)+.041*f.warm+.014*f.rub
    k[1].lerpVectors(k[0],k[2],.67)
    k[1].z=k[0].z-.006
    k[3].lerpVectors(k[2],k[4],.51)
    k[3].z=k[4].z-.003
    k[3].y=k[2].y+.032
    for(let i=1;i<=3;i++){
      axis.lerpVectors(k[0],k[4],i*.25)
      axis.y-=.054
      k[i].lerp(axis,taut)
    }
    // Swivel the collar to follow the first span when the line snaps tight.
    socket.quaternion.setFromUnitVectors(down,axis.subVectors(k[1],k[0]).normalize())
    hose.bend((.031-.006*taut)*size)
  }
}

export const houseCallProps:Props={lead:scope}
