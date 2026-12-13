import {opposite} from '../choreography/motion'
import {Color,Mesh,Vector3} from 'three'
import {gold,ink,make,reveal,straw,type Props} from '../props/frame'
import {bend,flex,fork,half,radius,tip} from './marks'

// The silver yoke and the tines share a continuous polished surface.
// Flex just the two free ends, rotating their normals with the curve.
function spring(metal:Mesh){
  const {position,normal}=metal.geometry.attributes
  const rest=position.array.slice(),direction=normal.array.slice()
  const n=new Vector3()
  metal.geometry.boundingSphere!.radius+=.09
  return (amplitude:number)=>{
    for(let i=0;i<position.count;i++){
      const j=3*i
      if(rest[j+1]<=bend)continue
      const y=rest[j+1],z=rest[j+2]
      const shift=Math.sign(z)*amplitude
      const u=(y-bend)/(tip-bend)
      const slope=shift*1.5*u*(2-u)/(tip-bend)
      n.fromArray(direction,j)
      n.y-=n.z*slope
      n.normalize()
      normal.setXYZ(i,n.x,n.y,n.z)
      position.setZ(i,z+shift*flex(y))
    }
    normal.needsUpdate=position.needsUpdate=true
  }
}

export const tuningProps:Props={lead:root=>{
  const silver='#caebff'
  const grip=make(root,m=>{
    m.lathe(ink,[[0,-.155],[.034,-.151],[.047,-.14],[.048,-.122],[.037,-.101],
      [.036,.062],[.045,.079],[.044,.104],[0,.106]])
    m.drum(gold,[0,.098,0],.039,.048,.041)
    m.drum(silver,[0,.133,0],.04,.026,.065)
    m.ring(straw,[0,.084,0],.046,.006)
    m.ring(gold,[0,-.125,0],.046,.009)
    m.ring(gold,[0,-.098,0],.039,.005)
    m.ball('#bd172a',[0,-.154,0],[.029,.016,.029])
  },'metal')
  grip.name='Tuning fork'
  const steel=make(grip,m=>{
    const bottom=Array.from({length:13},(_,i)=>{
      const a=i*Math.PI/12
      return [0,bend-half*Math.sin(a),-half*Math.cos(a)] as [number,number,number]
    })
    m.tube(silver,[[0,tip-.022,-half], [0,.481,-half],...bottom,[0,.481,half],[0,tip-.022,half]],radius,16,48,false)
    for(const side of [-1,1]){
      m.lathe(silver,[[radius,-.026],[radius,-.009],[.039,-.002],[.032,0],[0,0]],[0,tip,side*half])
    }
  },'metal')
  steel.name='Steel tines'
  // A narrow cool reflection borders the light along both cheeks.
  // The darker strip lets the steel read against the pale squares.
  const {normal,color}=steel.geometry.attributes
  const sheen=new Color()
  let vertex=0
  while(vertex<normal.count){
    const band=Math.abs(normal.getX(vertex))
    const stripe=band>.8?'#e5f8ff':band>.52?'#86a5c2':'#465876'
    sheen.set(normal.getY(vertex)>.92?'#fbffff':stripe)
    color.setXYZ(vertex++,sheen.r,sheen.g,sheen.b)
  }
  const vibrate=spring(steel)
  return c=>{
    const q=fork(c.t,c.plush,c.human)
    reveal(grip,q.size)
    if(!grip.visible)return
    grip.position.copy(c.palm(opposite(c.s)))
    grip.position.x+=c.s*q.thumb
    grip.position.z+=q.inset
    grip.position.y+=.119*(1-q.size)
    grip.rotation.x=q.angle
    vibrate(q.vibrate)
  }
}}
