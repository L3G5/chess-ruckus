import { CubicBezierCurve3, CylinderGeometry, type Group, Vector3 } from 'three'
import { halfPi, tau, type Clay } from '../../src/art/sculpt'
import { face, flat, make, sides } from '../props/frame'

const gold='#ffb439',light='#ffe69b',dark='#4a1045',pink='#e5095b',rose='#ff5192'
const glass='#ff9bb8',shade='#860340'

export function blossom(m:Clay){
  for(let i=0;i<6;i++){
    const a=tau*i/6
    m.ball('#fffbed',[Math.sin(a)*.053,Math.cos(a)*.053,0],[.027,.043,.016],[0,0,-a])
  }
  m.ball('#ed7214',[0,0,0],[.039,.039,.028])
  m.ball('#ffd229',[0,0,0],[.032,.032,.034])
}

export function flacon(m:Clay){
  // The stopper has a narrow waist for the queen's far hand. Facets
  // continue below the bright lip of the flask as a band of dark glass.
  m.lathe(shade,[[0,-.462],[.125,-.462],[.163,-.44],[.203,-.402],[.229,-.324],[.23,-.292]],
    flat,flat,16,[.68,1,1])
  m.lathe(pink,[[.23,-.293],[.222,-.228],[.181,-.165],[.092,-.117],[.058,-.098],[0,-.098]],
    flat,flat,16,[.68,1,1])
  m.lathe(gold,[[0,-.475],[.132,-.475],[.156,-.459],[.144,-.438],[0,-.438]],flat,flat,16,[.68,1,1])
  for(const s of sides){
    const angle=s*halfPi
    m.ball(glass,[.097*s,-.209,-.121],[.016,.05,.023],[-.69,-s*.792,-s*.5])
    m.ball('#ffefec',[.114*s,-.201,-.1],.012)
    m.ball(rose,[.085*s,-.274,.179],[.011,.063,.017],[.19,s*.91,s*.282])
    m.ball(shade,[s*.148,-.287,0],[.036,.129,.128])
    m.ring(gold,[s*.17,-.286,0],.113,.012,[0,angle,0])
    m.ring(light,[s*.176,-.286,0],.1,.004,[0,angle,0])
  }
  m.drum(gold,[0,-.096,0],.076,.111,.045)
  m.ring(dark,[0,-.08,0],.077,.009)
  m.drum(gold,[0,0,0],.044,.047,.163)
  m.tube(gold,[[0,-.039,-.026],[0,-.038,-.132],[0,-.027,-.198],
    [0,.045,-.198],[0,.061,-.127],[0,.056,-.025]],.022)
  m.drum(dark,[0,.087,0],.064,.072,.033)
  m.drum(gold,[0,.137,0],.074,.082,.091)
  m.ring(light,[0,.181,0],.07,.011)
  m.ball(shade,[0,.183,0],[.066,.03,.066])
  m.drum(gold,[0,.135,-.088],.039,.029,.065,face)
}

export function nozzle(m:Clay){
  m.drum(gold,[0,0,.093],.045,.034,.135,face)
  m.drum(dark,[0,0,.134],.05,.051,.023,face)
  m.ring(light,[0,0,.161],.041,.012,flat)
  m.drum(dark,[0,0,.163],.032,.032,.013,face)
}

export function bulb(m:Clay){
  const plum='#5b147e',violet='#c126aa'
  m.lathe(plum,[[0,-.066],[.039,-.055],[.057,.005],[.094,.041],[.122,.106],[.106,.181],
    [.06,.224],[.029,.235],[0,.232]],flat,flat,16)
  for(let i=0;i<10;i++){
    const a=i*tau/10
    m.ball(violet,[.096*Math.sin(a),.112,.096*Math.cos(a)],[.037,.094,.029],[0,a,0])
  }
  m.ball(gold,[0,.229,0],[.06,.035,.06])
  m.drum(light,[0,.255,0],.028,.036,.039)
  m.ring(gold,[0,-.038,0],.055,.008)
}

// Reuse one sectioned sleeve. Its tangent at each end follows the
// brass fitting, even as a squeeze flattens the rubber bulb.
export function hose(root:Group){
  const rings=22,sides=8
  const mesh=make(root,m=>{
    const shape=new CylinderGeometry(1,1,1,sides,rings,true)
    m.stamp(shape,dark)
    shape.dispose()
  },'matte')
  mesh.name='Hose'
  const {geometry}=mesh
  const p=geometry.attributes.position
  const curve=new CubicBezierCurve3()
  const at=new Vector3(),along=new Vector3(),normal=new Vector3(),across=new Vector3()
  return (end:Vector3,start:Vector3,size:number)=>{
    mesh.visible=size>.005
    if(!mesh.visible)return
    curve.v0.copy(start)
    curve.v1.copy(start).addScaledVector(normal.set(0,.934,.362),.164*size)
    curve.v2.copy(end)
    curve.v2.z-=.089*size
    curve.v3.copy(end)
    normal.set(1,0,0)
    for(let i=0;i<=rings;i++){
      const u=i/rings
      curve.getPoint(u,at)
      curve.getTangent(u,along)
      across.crossVectors(normal,along).normalize()
      normal.crossVectors(along,across).normalize()
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j
        const a=j*tau/sides,c=Math.cos(a)*size*.019,d=Math.sin(a)*size*.019
        p.setXYZ(k,at.x+normal.x*c+across.x*d,at.y+normal.y*c+across.y*d,at.z+normal.z*c+across.z*d)
      }
    }
    p.needsUpdate=true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    geometry.computeBoundingBox()
  }
}
