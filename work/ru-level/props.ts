import {BackSide, Matrix4, MeshPhongMaterial, Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import type {Clay} from '../../src/art/sculpt'
import {accent,arc,beat,ramp} from '../choreography/motion'
import {across,face,ink,make,reveal,sides,silk,type Builder,type PropFrame,type Props} from '../props/frame'
import {bubbleAt,halfDepth,halfLength,touch} from './marks'
import {Crown,tangent} from './crown'

const liquid=new MeshPhongMaterial({side:BackSide,vertexColors:true,shininess:17})
const glass=new MeshPhongMaterial({color:'#bafa83',transparent:true,opacity:.19,
  depthWrite:false,shininess:38,specular:0xa6ff9c})
const brass='#ffbd2a', shine='#fff28c', shadow='#9f4d0b'

function build(m:Clay){
  // Solid brass sole. The centre is open above the vial so the
  // travelling bubble can also be seen from over the board.
  m.block(shadow,[0,.019,0],[2*halfLength,.038,2*halfDepth],.005)
  m.block(brass,[0,.048,0],[1.76,.033,.202],.007)
  for(const s of sides){
    m.ring('#0b381e',[.106*s,.146,0],.093,.009,[0,Math.PI/2,0],24)
    m.block(brass,[.626*s,.128,0],[.499,.194,.202],.018)
    m.block(shine,[.636*s,.215,0],[.448,.022,.198],.009)
    m.block(ink,[.863*s,.122,0],[.102,.228,.218],.018)
    m.block(shadow,[.417*s,.129,0],[.088,.195,.215],.014)
    m.drum(ink,[.368*s,.146,0],.102,.102,.041,across)
    m.drum(brass,[.347*s,.146,0],.099,.099,.016,across)
    for(const d of sides){
      m.drum(shadow,[.72*s,.14,d*.099],.061,.061,.012,face)
      m.drum(ink,[.72*s,.14,d*.105],.046,.046,.011,face)
      m.drum(shine,[.72*s,.14,d*.112],.029,.029,.012,face)
      m.block(shadow,[.72*s,.14,d*.119],[.053,.008,.003],.001,[0,0,.64])
      for(let i=0;i<6;i++){
        const h=i%2?.038:.079
        m.block(ink,[(.482+i*.029)*s,.038+h*.5,d*.102],[.009,h,.005],.002)
      }
    }
  }
}

// Each slot keeps the posed model for the shared pass. This also works
// with the reverse board traversal and multiple simultaneous stages.
const cast=new WeakMap<PropFrame,Figure>()
const measure:Builder=()=> (cue,actor)=>{
  cast.set(cue,actor)
}

export const boundaryProps:Props={lead:measure,partner:measure,shared:root=>{
  const tool=make(root,build,'metal')
  // Looking into the fluorescent liquid from either side, we see
  // the far wall of the vial through the thin glass at the front.
  const vial=make(tool,m=>m.drum('#59c420',[0,.146,0],.091,.091,.709,across,32))
  vial.material=liquid
  const lens=make(tool,m=>m.drum(silk,[0,.146,0],.093,.093,.706,across,32))
  lens.material=glass
  lens.castShadow=false
  lens.name='Glass'
  const bubble=make(vial,m=>{
    m.ball('#fefff2',[0,0,0],[.094,.074,.074])
    for(const s of sides)m.ball('#ffffff',[-.024,.031,s*.059],[.026,.014,.016])
  })
  bubble.castShadow=false
  tool.name='Spirit level'
  vial.name='Vial'
  bubble.name='Bubble'
  const axis=new Vector3(),up=new Vector3(0,1,0),depth=new Vector3()
  const origin=new Vector3(),hand=new Vector3()
  const frame=new Matrix4(),inverse=new Matrix4()
  const first=new Crown(),second=new Crown()
  return (a,b)=>{
    const {s,t}=a
    const unfold=ramp(t,.145,.211)
    const pocket=ramp(t,.627,.688)
    const size=(.303+.697*unfold-.697*pocket)*beat(t,.074,.124,.687,.724)
    reveal(tool,size)
    if(!tool.visible)return
    // The broad Festival battlements need a longer measure.
    if(a.plush)tool.scale.x*=1+.151*unfold*(1-pocket)
    axis.subVectors(b.foot,a.foot)
    axis.y=0
    axis.normalize()
    depth.crossVectors(axis,up)
    origin.lerpVectors(a.foot,b.foot,.5)
    origin.y=0
    frame.makeBasis(axis,up,depth).setPosition(origin)
    const launch=ramp(t,.141,.218)
    const settle=ramp(t,.622,.69)
    const flight=arc(t,.139,touch)
    const lift=arc(t,.615,.69)
    const free=launch*(1-settle)
    const lead=cast.get(a)!
    let tilt=.615*(1-launch)-.149*settle+.057*flight
    if(free>0){
      inverse.copy(frame).invert()
      first.measure(lead.head,inverse)
      second.measure(cast.get(b)!.head,inverse)
      const {angle,height}=tangent(first,second)
      tilt+=angle*free
      origin.y=height
    }
    tool.quaternion.setFromRotationMatrix(frame)
    tool.rotateZ(tilt)
    tool.position.copy(origin)
    if(free<1){
      hand.copy(a.palm(s)).applyMatrix4(a.root.matrix)
      // Balance the short end on the knuckles. Follow the grip in the
      // moving frame of the brass sole as the palm opens and closes.
      hand.addScaledVector(axis,-tool.scale.x*.53*Math.cos(tilt))
      hand.y-=tool.scale.x*.53*Math.sin(tilt)
      const glove=lead.handAnchor(s)
      const elements=inverse.makeRotationFromQuaternion(tool.quaternion).setPosition(hand)
        .invert().multiply(glove.matrixWorld).elements
      const palm=glove.geometry.attributes.position.array
      let top=0
      for(let i=0;i<palm.length;i+=3){
        top=Math.max(top,elements[1]*palm[i]+elements[5]*palm[i+1]+elements[9]*palm[i+2]+elements[13])
      }
      hand.y+=(top-.008*ramp(size,.18,.29))/Math.cos(tilt)
      tool.position.lerp(hand,1-free)
    }
    // Bring the long Festival level round the brim before lowering
    // its high end into the shallow desktop shot.
    const height=a.plush?.296-.109*ramp(t,.19,.218):.296
    const brim=a.plush?.037*accent(t,.167,.188,.207):0
    tool.position.y+=height*flight+.235*lift+.039*arc(t,touch,.31)
    tool.position.addScaledVector(depth,-s*(.229*flight+.291*lift+brim+.119*accent(t,.139,.166,.203)))
    bubble.position.set(bubbleAt(t),.155+.005*accent(t,.483,.52,.566),0)
  }
}}
