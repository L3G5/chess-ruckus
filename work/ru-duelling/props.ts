import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, Vector3,
} from 'three'
import type { Clay } from '../../src/art/sculpt'
import { accent, beat, ramp, TAU } from '../choreography/motion'
import { bronze, gold, ink, make, reveal, silk, type Props } from '../props/frame'
import { curtain, green, pinch, settle, warm } from './marks'

const haze=new MeshBasicMaterial({
  vertexColors:true, transparent:true, depthWrite:false, side:DoubleSide,
  blending:AdditiveBlending, toneMapped:false,
})
haze.forceSinglePass=true

// A turned volume of light. The bright, soft-edged lower rim can be
// pulled sideways independently of the lens at the top of the shaft.
function shaft(root:Group,name:string,tint:string) {
  const radial=48, rgb=new Color(tint)
  const points:number[]=[],colors:number[]=[],edges:number[]=[]
  const bands=[
    [.15,1,.54],[.23,.93,.294],[.625,.45,.126],[.971,.051,.076],
    [1,.016,.255],[1,0,.704],[.983,-.012,.343],[.94,-.022,.073],[.56,-.024,.022],[0,-.024,0],
  ]
  for(const [j,[r,y,alpha]] of bands.entries())for(let i=0;i<radial;i++){
    const angle=TAU*i/radial
    points.push(r*Math.cos(angle),y,r*Math.sin(angle))
    const dust=.95+.18*Math.sin(9*angle)+.1*Math.cos(15*angle)
    colors.push(rgb.r,rgb.g,rgb.b,alpha*(j<4?dust:1))
    const a=j*radial+i, b=j*radial+(i+1)%radial
    if(j)edges.push(a-radial,b-radial,a,b-radial,b,a)
  }
  const mesh=new Mesh(new BufferGeometry(),haze)
  mesh.geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  mesh.geometry.setAttribute('color',new Float32BufferAttribute(colors,4))
  mesh.geometry.setIndex(edges)
  mesh.matrixAutoUpdate=false
  mesh.name=name
  root.add(mesh)
  return (base:Vector3,lens:Vector3,size:number)=>{
    mesh.visible=size>.005
    if(!mesh.visible)return
    mesh.matrix.set(
      size,lens.x-base.x,0,base.x,
      0,lens.y-base.y,0,base.y,
      0,lens.z-base.z,size,base.z,
      0,0,0,1)
    mesh.matrixWorldNeedsUpdate=true
  }
}

function lamp(m:Clay) {
  m.drum(ink,[0,.106,0],.073,.102,.152)
  m.drum(bronze,[0,.047,0],.086,.124,.087)
  m.drum(silk,[0,.003,0],.102,.099,.017)
  m.ring(gold,[0,.005,0],.116,.012)
  for(const y of [.092,.126,.16])m.ring(gold,[0,y,0],.105-y*.14,.009)
  m.tube(ink,[[-.125,.091,0],[-.113,.189,0],[0,.213,0],[.113,.189,0],[.125,.091,0]],.014)
  for(const s of [-1,1])m.ball(gold,[s*.125,.091,0],.027)
}

function wayOut(m:Clay) {
  const white='#f7fffc', emerald='#008f52'
  m.block('#073a30',[0,0,0],[.533,.235,.067],.027)
  m.block(white,[0,0,.025],[.516,.217,.032],.018)
  m.block(emerald,[0,0,.037],[.498,.201,.019],.012)
  m.block(white,[-.137,0,.047],[.158,.174,.014],.003)
  m.ball(emerald,[-.122,.055,.06],.022)
  m.tube(emerald,[[-.18,.018,.06],[-.166,.035,.06],[-.137,.031,.06],[-.108,.009,.06],[-.088,.01,.06]],.01)
  m.tube(emerald,[[-.14,.021,.06],[-.158,-.012,.06],[-.119,-.028,.06],[-.106,-.074,.06]],.014)
  m.tube(emerald,[[-.151,-.009,.06],[-.183,-.047,.06],[-.227,-.04,.06]],.012)
  m.block(white,[.088,0,.05],[.219,.044,.012],.004)
  for(const s of [-1,1])m.block(white,[.164,.031*s,.05],[.112,.044,.013],.006,[0,0,-s*.795])
  m.block('#61ffbb',[0,-.117,0],[.32,.016,.046],.008)
}

export const duellingProps:Props={shared:root=>{
  const key=make(root,lamp,'metal'),sign=make(root,wayOut)
  key.name='Follow spot'
  sign.name='Way out'
  key.castShadow=sign.castShadow=false
  const amber=shaft(root,'Stolen light','#ffb332')
  const mint=shaft(root,'Green light','#2fff77')
  const bottom=new Vector3(),top=new Vector3(),finger=new Vector3()
  const line=new Vector3(),front=new Vector3(),axis=new Vector3(),down=new Vector3(0,-1,0)
  return (lead,guest)=>{
    const {s,t,floor}=lead
    const {tug,catchUp,dip,exit}=curtain(t)
    const light=beat(t,.103,warm,.677,.724)
    const last=beat(t,.54,green,.709,.762)
    const grip=beat(t,.272,pinch,settle,.544)
    const take=accent(t,.341,.419,.486)
    const yaw=lead.facing??0
    front.set(Math.sin(yaw),0,Math.cos(yaw))
    line.subVectors(guest.foot,lead.foot).setY(0).normalize()
    reveal(key,light)
    reveal(sign,last)
    bottom.lerpVectors(guest.head,lead.head,tug).addScaledVector(front,.122)
    bottom.addScaledVector(line,-.087*(1-tug))
    const h=floor+(lead.plush?.532:.512)
    bottom.y=h
    top.lerpVectors(guest.foot,lead.foot,catchUp).addScaledVector(front,.031)
    top.y=floor+1.451+.074*take
    // Put the bright hem directly between the knuckles. Pull the whole
    // shaft by its lower edge while the heavy brass lantern catches up.
    finger.copy(lead.palm(s,.028,.013)).applyMatrix4(lead.root.matrix)
    const radius=.443+.038*take
    axis.subVectors(bottom,finger).setY(0).normalize()
    finger.addScaledVector(axis,radius)
    bottom.lerp(finger,grip)
    key.position.copy(top)
    key.quaternion.setFromUnitVectors(down,axis.subVectors(bottom,top).normalize())
    amber(bottom.lerp(top,1-light),top,radius*light)

    const away=ramp(t,.63,.742)
    bottom.copy(guest.head).addScaledVector(front,.116).addScaledVector(line,.137*away)
    bottom.y=floor+.49-.059*dip-.106*exit
    top.copy(guest.foot).addScaledVector(front,.049).addScaledVector(line,.051+.207*away)
    top.y=floor+1.433-.218*exit
    sign.position.copy(top)
    sign.position.y+=.108
    sign.rotation.set(-.458,yaw,-s*.078*away,'YXZ')
    sign.scale.x*=-s
    mint(bottom.lerp(top,1-last),top,.365*last)
  }
}}
