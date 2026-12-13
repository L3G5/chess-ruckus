import {BufferGeometry, Color, Float32BufferAttribute, Matrix4, Vector3} from 'three'
import {details,part} from '../../src/art/sculpt'
import {accent,beat,ramp} from '../choreography/motion'
import {make,sides,type Builder,type Props} from '../props/frame'
import {away,bow,down,held,jump,open,rolled,spring,thickness,toss} from './index'

const half=.383,length=1.099,sections=104
const ruby='#ec1232',wine='#960431',sun='#ffbf24',straw='#fff3ab',navy='#271538'

// One continuous strip including the gold braid, backing and selvedges.
// Each row follows the local cross section of the roll. No texture map.
function weave(){
  const cloth=new BufferGeometry()
  const colors:number[]=[],indices:number[]=[],offset:number[]=[],height:number[]=[],row:number[]=[]
  function band(x:number,w:number,y:number,h:number,color:string,reverse=false){
    const c=new Color(color)
    for(let j=0;j<=sections;j++){
      const n=row.length
      row.push(j,j)
      offset.push(x,w)
      height.push(y,h)
      colors.push(c.r,c.g,c.b,c.r,c.g,c.b)
      if(j===sections)continue
      if(reverse)indices.push(n,n+1,n+2,n+2,n+1,n+3)
      else indices.push(n,n+2,n+1,n+2,n+3,n+1)
    }
  }
  const top=thickness/2
  band(-.281,.281,-top,-top,wine,true)
  for(const s of sides){
    band(.281*s,.313*s,-top,-top,sun,s>0)
    band(.313*s,.329*s,-top,-top,wine,s>0)
    band(.329*s,.339*s,-top,-top,straw,s>0)
    band(.339*s,half*s,-top,-top,wine,s>0)
  }
  band(-.258,.258,top,top,ruby)
  for(const s of sides){
    let x=.258
    for(const [w,color] of [[.014,straw],[.022,wine],[.043,sun],[.013,straw],[.033,wine]] as const){
      band(x*s,(x+w)*s,top,top,color,s<0)
      x+=w
    }
    band(half*s,half*s,top,-top,wine,s<0)
  }
  for(const j of [5,19,33,47,61,75,89,101]){
    for(const s of sides){
      const n=row.length
      for(let k=-3;k<=3;k++){
        const x=s*.319
        const size=.019*(1-Math.abs(k)*.3)
        row.push(j+k,j+k)
        offset.push(x-size,x+size)
        height.push(top+.002,top+.002)
        colors.push(.83,.021,.028,.83,.021,.028)
        if(k<3){
          const i=n+2*(k+3)
          indices.push(i,i+2,i+1,i+2,i+3,i+1)
        }
      }
    }
  }
  const position=new Float32BufferAttribute(new Float32Array(row.length*3),3)
  cloth.setIndex(indices)
  cloth.setAttribute('color',new Float32BufferAttribute(colors,3))
  cloth.setAttribute('position',position)
  const mesh=part(cloth,details)
  mesh.name='Red carpet'
  const path=Array.from({length:sections+1},()=>new Vector3())
  const across=path.map(()=>new Vector3()),normal=path.map(()=>new Vector3())
  const tangent=new Vector3()
  const basis=new Matrix4()
  const ds=length/sections
  return {mesh,path,faceRotation:basis,bend(t:number,twist:number,tilt:number){
    const extend=beat(t,down,open,.663,rolled)
    const sitUp=beat(t,toss,.54,.653,.696)
    const curtsy=accent(t,.578,bow,.677)
    const about=beat(t,.446,.534,.66,.697)
    const lift=spring*jump(t)*(1-ramp(t,toss,.517))
    for(let j=0;j<=sections;j++){
      const u=j/sections
      const spool=Math.max(0,u-extend)*length
      const coil=spool*(7.28+2.612*spool)
      const rise=sitUp*(1.49-tilt+.148*accent(t,.49,.545,.584))*ramp(u,.267,.557)
      const pitch=rise+curtsy*.66*ramp(u,.407,.691)+coil
      const yaw=twist*about*ramp(u,.284,.632)
      const s=Math.sin(pitch),c=Math.cos(pitch),x=Math.sin(yaw),z=Math.cos(yaw)
      tangent.set(-c*x,s,c*z)
      across[j].set(z,0,x)
      normal[j].set(s*x,c,-s*z)
      if(j>0)path[j].copy(path[j-1]).addScaledVector(tangent,ds)
      if(j===sections)basis.makeBasis(across[j],normal[j],tangent)
    }
    for(let j=0;j<=sections;j++)path[j].y+=lift*ramp(j/sections,.012,.231)
    for(let i=0;i<row.length;i++){
      const j=row[i],a=across[j],b=normal[j],p=path[j]
      const d=offset[i],z=height[i]
      position.setXYZ(i,p.x+a.x*d+b.x*z,p.y+b.y*z,p.z+a.z*d+b.z*z)
    }
    position.needsUpdate=true
    cloth.computeVertexNormals()
    cloth.computeBoundingSphere()
    if(cloth.boundingBox)cloth.computeBoundingBox()
  }}
}

// Only the fashion-conscious Modern queen still has the shop tag.
// Its string is tied to the brass setting on the upturned plinth.
const price:Builder=root=>{
  const tag=make(root,m=>{
    m.tube(navy,[[0,0,0],[.024,-.053,.014],[0,-.1,.016]],.009,6,8)
    m.block(sun,[0,-.223,0],[.194,.212,.017],.008)
    m.block(sun,[0,-.153,0],[.141,.141,.015],.007,[0,0,Math.PI/4])
    m.drum(wine,[0,-.105,0],.023,.023,.026,[Math.PI/2,0,0])
    m.drum(navy,[0,-.105,0],.014,.014,.028,[Math.PI/2,0,0])
    m.block('#fff9e8',[0,-.24,0],[.173,.132,.021],.004)
    for(let i=-4;i<=4;i++){
      m.block(navy,[i*.017,-.236,0],[i%3?.007:.014,i%2?.088:.113,.025],.002)
    }
  },'matte')
  tag.name='Sale tag'
  return c=>{
    const {t,s}=c
    tag.visible=c.style==='modern'&&t>=.452
    if(!tag.visible)return
    tag.position.set(.169*s,.038,.285)
    tag.rotation.z=s*(.391+.476*accent(t,.464,.541,.618)-.266*accent(t,.612,.644,.69))
    tag.scale.setScalar(ramp(t,.45,.495))
  }
}

export const carpetProps:Props={partner:price,shared:root=>{
  const rug=weave()
  root.add(rug.mesh)
  const fringe=make(root,m=>{
    m.block(wine,[0,0,-.019],[2*half,.025,.041],.009)
    m.block(sun,[0,.004,-.036],[2*half,.023,.012],.005)
    for(let i=-6;i<=6;i++){
      const x=.056*i
      m.ball(i%2?sun:straw,[x,.002,.028],[.022,.013,.047])
      m.ball(wine,[x,.002,.004],[.023,.014,.009])
    }
  },'matte')
  fringe.name='Fringe'
  const eyes=make(root,m=>{
    for(const s of sides){
      const x=.117*s
      m.ball(navy,[x,.013,0],[.101,.021,.118])
      m.ball('#fffbed',[x,.024,0],[.087,.023,.105])
      m.ball(navy,[x-.009,.045,.006],[.053,.016,.077])
      m.ball(straw,[x+.007,.06,.038],[.018,.007,.021])
      m.tube(navy,[[x-.074,.021,.133-.016*s],[x,.021,.151],[x+.074,.021,.133+.016*s]],.018,6,6)
    }
    m.tube(navy,[[-.069,.019,-.158],[0,.019,-.181],[.086,.019,-.145]],.014,6,8)
  })
  eyes.name='Embroidery'
  const grip=new Vector3(),dir=new Vector3()
  return (a,b)=>{
    const {t}=a
    const show=beat(t,.107,held,rolled,away)
    root.visible=show>.005
    if(!root.visible)return
    const place=beat(t,.178,down,.684,rolled)
    dir.subVectors(b.foot,a.foot)
    dir.y=0
    dir.normalize()
    root.rotation.y=Math.atan2(dir.x,dir.z)
    root.scale.setScalar(show)
    grip.copy(a.between(0,.011)).applyMatrix4(a.root.matrix)
    grip.y-=.111*show+.04*(1-show)
    grip.addScaledVector(dir,(a.plush?.169:a.human?.138:.157)*show+.123*(1-show))
    root.position.copy(a.foot).addScaledVector(dir,.558+.136*beat(t,.476,.59,.667,.702))
    root.position.y=a.floor+thickness/2+.002
    root.position.lerp(grip,1-place)
    const alpha=a.facing===undefined?Math.PI/2:Math.acos(Math.cos(a.facing-root.rotation.y))
    rug.bend(t,a.s*Math.max(.581,Math.min(2.184,Math.PI-alpha-.198)),.412*(1-beat(alpha,0,.89,2.36,Math.PI)))
    fringe.position.copy(rug.path[sections])
    fringe.setRotationFromMatrix(rug.faceRotation)
    fringe.scale.z=beat(t,.302,open,.666,.687)
    fringe.visible=fringe.scale.z>.02
    eyes.position.copy(rug.path[sections-18])
    eyes.setRotationFromMatrix(rug.faceRotation)
    eyes.scale.set(1,1,beat(t,.475,.519,.665,.681)*(1-.88*accent(t,.591,bow,.674)))
    eyes.visible=eyes.scale.z>.04
  }
}}
