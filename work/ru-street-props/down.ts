import { Color, ExtrudeGeometry, Matrix4, PlaneGeometry, Shape, Vector3 } from 'three'
import type { Clay, Point } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { make, reveal, sides } from '../props/frame'
import { assembly, up } from '../ru-props/helpers'
import type { Build } from './index'

const cotton='#fff9e8', piping='#c52d46'
function seam(u:number,v:number,side:number):Point{
  const hem=u*u*v*v
  const puff=.158*Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.49)
  return [.315*u*(1+.113*hem),.238*v*(1+.134*hem),
    .023*wave(u+v*.5)*hem+side*puff*(1-.17*hem)]
}

function cushion(m:Clay){
  const cloth=new PlaneGeometry(2,2,36,24)
  for(const side of sides){
    const p=cloth.attributes.position
    for(let i=0;i<p.count;i++)p.setXYZ(i,...seam((i%37/18-1)*side,1-Math.floor(i/37)/12,side))
    cloth.computeVertexNormals()
    m.stamp(cloth,cotton)
  }
  cloth.dispose()
  for(const s of sides){
    const edge=(axis:'x'|'y')=>Array.from({length:13},(_,i)=>{
      const u=i/6-1
      return axis==='x'?seam(u,s,0):seam(s,u,0)
    })
    for(const path of [edge('x'),edge('y')])m.tube(piping,path,.012,7,18)
  }
}

function plume(m:Clay){
  const fan=new Shape()
  fan.moveTo(-.011,.041)
  fan.quadraticCurveTo(-.061,.055,-.067,.107)
  fan.lineTo(-.035,.084)
  fan.lineTo(-.068,.129)
  fan.lineTo(-.064,.169)
  fan.lineTo(-.032,.129)
  fan.lineTo(-.053,.181)
  fan.quadraticCurveTo(-.036,.23,.063,.274)
  fan.quadraticCurveTo(.07,.22,.057,.166)
  fan.lineTo(.018,.181)
  fan.lineTo(.054,.15)
  fan.lineTo(.04,.109)
  fan.lineTo(.007,.125)
  fan.lineTo(.031,.097)
  fan.quadraticCurveTo(.018,.057,-.011,.041)
  const geo=new ExtrudeGeometry(fan,{steps:1,curveSegments:5,depth:.007,bevelSize:.004,bevelThickness:.004,bevelSegments:1})
  m.stamp(geo,'#91c6ee')
  m.stamp(geo,'#ffffff',[0,.004,.006],[.91,.964,1])
  geo.dispose()
  const shaft:Point[]=[[.007,-.012,.014],[-.023,.109,.014],[.006,.198,.014],[.056,.266,.014]]
  m.tube('#669ac8',shaft,.008,6,12)
  m.tube('#fffdf7',[[.007,-.012,.018],[-.023,.109,.018],[.006,.198,.018]],.005,5,9)
}

export const pillow:Build=root=>{
  const pillow=assembly(root,'Ticking')
  const cloth=make(pillow,cushion,'matte')
  const {position,color}=cloth.geometry.attributes
  const blue=new Color('#328ad1'), white=new Color(cotton)
  for(let j=0;j<2*37*25;j++){
    const ply=j%37
    const tint=ply%6<3?white:blue
    color.setXYZ(j,tint.r,tint.g,tint.b)
  }
  // The corners of the empty case hang down. Keep the piping on the
  // edge of the same cloth even as the last of the stuffing escapes.
  const fold=position.clone()
  for(let i=0;i<fold.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    fold.setXYZ(i,x*.73,-.054+.31*y-.47*x*x+.018*Math.cos(37*x),
      .14*z+.027*Math.sin(35*x-3*y)+.19*y)
  }
  cloth.geometry.morphAttributes.position=[fold]
  cloth.updateMorphTargets()
  cloth.geometry.computeBoundingSphere()
  const tear=make(pillow,m=>{
    m.ball('#70324b',[0,0,0],[.105,.046,.038])
    for(const s of sides){
      m.tube(piping,[[s*.093,0,0],[s*.081,.057,.026],[s*.108,.081,.048]],.008)
    }
  })
  tear.position.set(0,.243,0)
  tear.name='Split seam'
  const feathers=[.637,.686,.633].map((land,i)=>{
    const quill=make(root,plume,'matte')
    quill.name=['Left plume','Right plume','Tickle'][i]
    return {quill,land,i,launch:.375+.016*i}
  })
  const seamAt=new Vector3(),end=new Vector3()
  const x=new Vector3(),y=new Vector3(),z=new Vector3(),basis=new Matrix4()
  return (t,a)=>{
    const rip=accent(t,.326,.385,.451),empty=ramp(t,.389,.539)
    const wind=beat(t,.261,.361,.391,.504)
    const scale=beat(t,.042,.159,.859,.932)
    // The wrists form a hinge. Roll the filling forward over this edge,
    // then let the cloth drop back between the hands as it empties.
    x.subVectors(a.rightHand,a.leftHand).transformDirection(a.root.matrix)
    z.crossVectors(x,up).normalize()
    y.crossVectors(z,x).normalize()
    pillow.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
    pillow.rotateX(.169-.098*wind-.355*empty)
    pillow.position.copy(a.middle).applyMatrix4(a.root.matrix)
    pillow.translateY((.183+.026*wind-.098*empty)*a.size)
    pillow.translateZ((.058+.025*wind-.018*empty)*a.size)
    reveal(pillow,a.size*scale*(1+.054*rip))
    pillow.scale.x*=.866+.134*empty
    cloth.morphTargetInfluences![0]=empty
    reveal(tear,beat(t,.355,.388,.392,.451))
    seamAt.copy(tear.position).multiply(pillow.scale).applyQuaternion(pillow.quaternion).add(pillow.position)
    for(const {quill,land,i,launch} of feathers){
      const nose=i===2,dir=(i===0?-1:1)*a.s
      const u=phase(t,launch,land)
      const breeze=nose?phase(t,.679,.811):0
      const puff=arc(breeze),flutter=arc(u)
      if(nose){
        end.set(.022*dir,-.063,a.cheek+.044+.231*puff)
          .applyQuaternion(a.look).add(a.eyes)
      }else{
        const top=a.plush?.219:a.style==='medieval'?.266:a.human?.205:.166
        end.set(.075*dir,top,.026).applyQuaternion(a.look).add(a.headInBody)
      }
      end.applyMatrix4(a.root.matrix)
      const across=dir*(.193*flutter+.053*wave(u,1.2)*flutter+.067*puff)
      quill.position.lerpVectors(seamAt,end,ramp(u,0,.946))
      quill.position.x+=Math.cos(a.view)*across
      quill.position.z-=Math.sin(a.view)*across
      quill.position.y+=a.size*((nose?.45:.293+.096*i)*flutter+.196*puff)
      const tip=nose?1.317:1.03
      quill.rotation.set(-.249+.538*flutter*wave(u,1.61),a.view+dir*(.24+.645*wave(u,1.54)*flutter),
        -dir*(tip+1.562*flutter*wave(u,1.25,i*.27)+1.292*puff+.164*wave(breeze,2)),'YXZ')
      reveal(quill,a.size*(nose?.84:1)*beat(t,launch,launch+.044,.878,.946))
    }
  }
}
