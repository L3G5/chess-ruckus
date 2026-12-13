import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector3 } from 'three'
import type { Clay, Point } from '../../src/art/sculpt'
import { beat } from '../choreography/motion'
import { across, bronze, gold, ink, make, reveal, sides, straw, type Builder, type Props } from '../props/frame'
import { book, loops, nib, paper, pen, signature, spine } from './marks'

const leather='#832136', gilt='#e5ad45', ivory='#fff2cc', blue='#171264'

function leaf(m:Clay) {
  m.block(leather,[0,0,-.006],[.61,.367,.025],.012)
  m.block(gilt,[0,0,.006],[.6,.355,.014],.006)
  m.block(ivory,[0,0,.013],[.585,.34,.014],.006)
  for(const s of sides){
    m.block(bronze,[0,s*.145,.021],[.533,.007,.002],.001)
    m.block(bronze,[s*.264,0,.021],[.007,.293,.002],.001)
    for(const i of sides)m.block(gilt,[i*.265,s*.144,.022],[.038,.038,.003],.001,[0,0,.785])
    m.drum(bronze,[s*.17,.18,-.017],.016,.016,.104,across)
    m.drum(straw,[s*.17,.18,-.017],.017,.017,.082,across)
  }
}

/** Short triangles form the actual nib trace. These are all built once.
 * Exposing the prefix of the strip works in either direction on a seek. */
function autograph(m:Clay) {
  const verts:number[]=[],indices:number[]=[]
  for(const [i,p] of loops.entries()){
    const next=loops[Math.min(i+1,loops.length-1)],prev=loops[Math.max(i-1,0)]
    const x=next.x-prev.x,y=next.y-prev.y
    const thickness=(.011+.006*Math.abs(y)/Math.hypot(x,y))*Math.min(1,(i+3)/5,(loops.length-i+1)/6)
    const r=thickness/Math.hypot(x,y)
    for(const s of sides)verts.push(p.x-s*y*r,p.y+s*x*r,paper)
    const v=2*i
    if(i)indices.push(v-2,v,v-1,v-1,v,v+1)
  }
  const strip=new BufferGeometry()
  strip.setAttribute('position',new Float32BufferAttribute(verts,3))
  strip.setIndex(indices)
  strip.computeVertexNormals()
  m.stamp(strip,blue)
  strip.dispose()
}

/** The green panel folds flat against the back of the card until the
 * king gives it a flick. The arrow always points away from the king. */
function pass(m:Clay) {
  const green='#006446',white='#fff8dd'
  m.block(leather,[0,.164,0],[.606,.324,.023],.011)
  m.block(gilt,[0,.164,.011],[.596,.313,.011],.005)
  m.block(green,[0,.164,.018],[.575,.296,.01],.004)
  // A little crown going out through a doorway.
  const base=-.151
  m.tube(white,[[base-.088,.057,.027],[base-.088,.262,.027]],.015,7,1)
  m.tube(white,[[base-.088,.262,.027],[base+.083,.262,.027]],.015,7,1)
  m.tube(white,[[base+.083,.262,.027],[base+.083,.064,.027]],.015,7,1)
  m.block(white,[base,.056,.027],[.21,.03,.012],.004)
  m.block(straw,[base,.141,.027],[.094,.055,.014],.003)
  for(let i=-1;i<=1;i++){
    m.block(straw,[base+.041*i,.178,.027],[.031,.057,.014],.004,[0,0,-i*.329])
    m.ball(gold,[base+.05*i,.205,.026],.018)
  }
  m.block(white,[.094,.166,.028],[.232,.065,.011],.002)
  for(const s of sides)m.block(white,[.192,.166+s*.044,.028],[.16,.064,.013],.003,[0,0,-s*.786])
}

const ticket:Builder=root=>{
  const page=make(root,leaf,'matte')
  const trace=make(page,autograph,'matte')
  const flap=make(page,pass,'matte')
  page.name='Autograph book'
  trace.name='Wet ink'
  flap.name='Exit pass'
  flap.position.set(.014,.181,-.02)
  flap.scale.x=.895
  return c=>{
    const {s,t}=c
    const mark=book(t,c.plush)
    reveal(page,mark.size/(c.human?1.07:1))
    if(!page.visible)return
    page.rotation.set(-mark.tilt,s*Math.PI/2,0,'YXZ')
    page.scale.x*=-s
    // Keep the bottom binding fixed in his thumb as he pulls the
    // book out. The other hand takes its corner once the book is open.
    page.position.copy(c.palm(s))
    page.position.x+=s*(.025*mark.cos-.148*mark.sin)*page.scale.y
    page.position.y+=(.025*mark.sin+.148*mark.cos)*page.scale.y
    page.position.z+=spine*page.scale.y
    flap.rotation.x=-Math.PI*(1-mark.open)
    const stroke=signature(t)
    trace.geometry.setDrawRange(0,stroke.count*6)
    trace.visible=stroke.count>0
  }
}

/** Hand cut plume with a raised central vane. The nib sits on the paper,
 * and the grip stays at the origin as the queen winds up for the stroke. */
function quill(m:Clay) {
  m.drum(ink,[0,.001,0],.019,.016,.315)
  m.drum('#ffcf58',[0,.035-nib,0],.026,.002,.07)
  m.drum(blue,[0,.008-nib,0],.011,.003,.016)
  for(const y of [-.154,-.134,.094,.115])m.drum(gold,[0,y,0],.023,.023,.013)
  const shape=new Shape()
  shape.moveTo(0,.101)
  shape.bezierCurveTo(-.069,.145,-.096,.201,-.097,.263)
  shape.lineTo(-.047,.231)
  shape.lineTo(-.096,.291)
  shape.bezierCurveTo(-.088,.41,.033,.464,.106,.484)
  shape.quadraticCurveTo(.078,.416,.089,.346)
  shape.lineTo(.046,.295)
  shape.lineTo(.09,.319)
  shape.quadraticCurveTo(.103,.265,.083,.227)
  shape.lineTo(.042,.189)
  shape.lineTo(.075,.202)
  shape.quadraticCurveTo(.066,.154,0,.101)
  const plume=new ExtrudeGeometry(shape,{depth:.01,bevelSize:.004,bevelThickness:.003,bevelSegments:1,curveSegments:8})
  m.stamp(plume,'#8c103b',[0,0,-.007],[1.04,1,1])
  m.stamp(plume,'#ed1638',[0,.008,-.003],[.935,.981,1])
  plume.dispose()
  const shaft:Point[]=[[0,.114,.011],[-.015,.258,.012],[.006,.368,.012],[.066,.452,.012]]
  m.tube('#ffc665',shaft,.009)
  for(const s of sides)for(const y of [.197,.263,.339]){
    m.tube(s===1?'#f97240':'#b30e3e',[[-.011,y,.009],[.023*s,y+.024,.009],[.048*s,y+.057,.009]],.006,5,5)
  }
}

const plume:Builder=root=>{
  const feather=make(root,quill,'matte')
  feather.name='Royal quill'
  const axis=new Vector3(),up=new Vector3(0,1,0)
  return c=>{
    const {t,s}=c
    const q=pen(t,c.plush)
    reveal(feather,beat(t,.168,.248,.74,.788)/(c.human?1.027:1))
    if(!feather.visible)return
    feather.position.copy(c.palm(s))
    axis.set(s*q.near,q.up,q.ahead)
    feather.quaternion.setFromUnitVectors(up,axis)
    feather.rotateY(s*Math.PI/2)
  }
}

export const autographProps:Props={lead:ticket,partner:plume}
