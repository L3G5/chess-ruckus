import { ExtrudeGeometry, Group, Matrix4, Mesh, Shape, Vector3 } from 'three'
import { halfPi } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { make, reveal, type PropFrame, type Props } from '../props/frame'
import { caught, clutch, give, guard, pluck, show } from './marks'

function present(c:PropFrame,bunch:Group|Mesh) {
  const {t,s}=c
  const open=beat(t,.055,show,.226,.39)
  const keep=guard(t)
  const sweep=beat(t,.707,.808,.848,.95)
  const free=accent(t,pluck,.463,.506)
  bunch.position.copy(c.palm(s,0,.017))
  bunch.position.x+=s*(.041+.008*keep)
  reveal(bunch,1.18*beat(t,.052,.172,.826,.919))
  bunch.scale.y*=.916-.125*free
  bunch.rotation.set(-.122+.107*give(t)+.226*keep+.059*free,s*(halfPi-.024*open-1.315*sweep-.155*keep),
    s*(.845*open+.491*give(t)-.833*keep-.298*sweep),'YXZ')
}

// The loose red petal has curled lips and a notch like a tiny heart.
function keepsake(root:Group) {
  const petal=make(root,m=>{
    const rim=new Shape()
    rim.moveTo(0,-.102)
    rim.bezierCurveTo(-.183,.022,-.068,.139,.001,.068)
    rim.bezierCurveTo(.092,.147,.139,.01,0,-.102)
    const surface=new ExtrudeGeometry(rim,{depth:.008,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:12})
    const p=surface.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+3*p.getX(i)**2+1.5*p.getY(i)**2)
    surface.computeVertexNormals()
    m.stamp(surface,'#af0e37')
    m.stamp(surface,'#ff3156',[0,0,.004],[.951,.961,1.23])
    m.tube('#ffa584',[[-.071,.023,.035],[-.063,.059,.036],[-.028,.071,.026]],.008)
    surface.dispose()
  },'matte')
  petal.name='Whole petal'
  const anchor=new Group()
  const rotation=new Matrix4()
  const shoulder=new Vector3()
  const start=new Vector3()
  return (queen:PropFrame,pawn:PropFrame)=>{
    const {t}=queen
    const u=phase(t,pluck,caught)
    const take=clutch(t)
    const size=pawn.root.matrix.getMaxScaleOnAxis()
    reveal(petal,beat(t,.414,pluck,.742,.779)*size)
    if(!petal.visible)return
    present(queen,anchor)
    anchor.updateMatrix()
    start.set(0,.296,.079).applyMatrix4(anchor.matrix).applyMatrix4(queen.root.matrix)
    const hold=pawn.palm(pawn.s)
    hold.x+=pawn.s*(-.079+(pawn.human?.078:pawn.plush?.106:.119)*take)
    hold.y+=pawn.human?.143-.047*take:.175-(pawn.plush?.054:.043)*take
    hold.z+=.029+.149*(1-ramp(u,0,.811))
    petal.position.copy(hold).applyMatrix4(pawn.root.matrix).lerp(start,1-ramp(u,0,.287))
    petal.position.y+=.219*arc(u)+.101*beat(u,0,.323,.465,.91)
    rotation.extractRotation(pawn.root.matrix)
    petal.quaternion.setFromRotationMatrix(rotation)
    // Show the curved rim, including from the end of the file. Only
    // adjust the wrist within half a radian of its side-on pose.
    let turn=0
    if(pawn.facing!==undefined){
      shoulder.subVectors(queen.foot,pawn.foot).setY(0).normalize()
      turn=.49*(shoulder.x*Math.sin(pawn.facing)+shoulder.z*Math.cos(pawn.facing))
    }
    petal.rotateY(pawn.s*(halfPi-turn+.511*wave(u)))
    petal.rotateX(-.321+.612*wave(u,1.5))
    petal.rotateZ(pawn.s*(.25+.725*wave(u)-.283*take))
  }
}

export function lastPetalProps(roses:(root:Group,side:number)=>Mesh):Props {
  return {lead:root=>{
    const bunch=roses(root,1)
    bunch.name='Three roses'
    const p=bunch.geometry.attributes.position
    for(let i=0;i<p.count;i++)if(p.getY(i)<0){
      p.setY(i,p.getY(i)*.76)
      p.setZ(i,p.getZ(i)-.35*p.getY(i))
    }
    bunch.geometry.computeVertexNormals()
    return c=>present(c,bunch)
  },shared:keepsake}
}
