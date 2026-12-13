import {Group,Matrix4,Vector3} from 'three'
import {type Clay,type Point} from '../../src/art/sculpt'
import {accent,arc,beat,ramp} from '../choreography/motion'
import {across,flat,gold,ink,make,reveal,sides,silk,straw,type Props} from '../props/frame'
import {cellar,found,kick,low,slam,tower} from './index'

const blue='#1d3960', stone='#6293ad',red='#c91136',orange='#ef8426',yellow='#ffca35'
const pin=.473,span=1.229
const nail:Point=[0,-.045,.361]
const stud=.062

function castle(m:Clay){
  m.drum(blue,[0,.5,0],.329,.367,1)
  m.drum(stone,[0,.458,0],.335,.366,.753)
  for(const h of [.107,.741,.91]){
    m.drum(blue,[0,h,0],.391-.042*h,.392-.042*h,.035)
    m.ring(gold,[0,h+.018,0],.38-.043*h,.009)
  }
  m.drum(red,[0,.039,0],.396,.413,.078)
  m.drum(blue,[0,.979,0],.429,.429,.042)
  m.drum(red,[0,.937,0],.414,.403,.047)
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    m.block(blue,[.357*Math.sin(a),.858,.357*Math.cos(a)],[.102,.089,.097],.008,[0,a,0])
  }
  for(const s of sides){
    m.block(ink,[s*.307,.318,0],[.072,.409,.382],.013)
    m.drum(ink,[s*.307,.507,0],.188,.188,.07,across)
    m.block(red,[s*.348,.304,0],[.055,.36,.287],.01)
    m.drum(red,[s*.348,.485,0],.143,.143,.055,across)
    for(let i=-3;i<=3;i++){
      const a=i*Math.PI/7
      m.block(i%2?silk:gold,[s*.331,.483+.156*Math.cos(a),.178*Math.sin(a)],[.122,.071,.078],.009,[a,0,0])
    }
    for(const z of [-.175,.175]){
      m.block(silk,[s*.327,.294,z],[.112,.376,.071],.01)
      m.block(blue,[s*.331,.468,z],[.138,.047,.1],.007)
    }
    m.drum(yellow,[.382*s,.378,0],.096,.096,.018,across)
    m.drum(ink,[.395*s,.403,0],.038,.038,.015,across)
    m.block(ink,[.395*s,.347,0],[.022,.074,.039],.005)
  }
}

function bridge(m:Clay){
  const step=span/7
  m.block(blue,[0,0,-span/2],[.641,.098,span],.018)
  for(let i=0;i<7;i++){
    m.block(i%2?'#ffbb4a':orange,[0,.008,-step*(i+.5)],[.698,.114,step-.016],.012)
  }
  m.drum(blue,[0,0,0],.086,.086,.832,across)
  for(const s of sides){
    m.block(red,[.348*s,.004,-span/2],[.043,.132,span],.01)
    for(const z of [.113,.428,.748,1.067]){
      m.drum(yellow,[.377*s,0,-z],.032,.032,.022,across,9)
    }
    m.drum(gold,[.424*s,0,0],.073,.073,.026,across,16)
    m.drum(red,[.445*s,0,0],.049,.049,.022,across,12)
  }
  m.block(blue,[0,.001,.053-span],[.772,.152,.128],.014)
  m.block(gold,[0,.013,.012-span],[.776,.133,.034],.01)
}

export const drawbridgeProps:Props={
  lead:root=>{
    const sole=make(root,m=>{
      const path:Point[]=[]
      for(let i=-9;i<=9;i++){
        const a=2.393*i/9
        path.push([.263*Math.sin(a),-.032,.31*Math.cos(a)])
      }
      m.tube(yellow,path,.048,9,24)
      m.ball(red,nail,stud)
      for(let i=-2;i<=2;i++){
        const a=.89*i
        m.drum(ink,[.263*Math.sin(a),-.081,.31*Math.cos(a)],.014,.014,.013)
      }
    })
    sole.name='Golden horseshoe'
    const key=make(root,m=>{
      m.drum(yellow,[0,.081,0],.037,.037,.586)
      m.ring(yellow,[0,.448,0],.112,.039,flat)
      m.ring(straw,[0,.445,0],.132,.014,flat)
      for(const h of [-.103,.106,.321])m.drum(orange,[0,h,0],.05,.05,.031)
      m.block(gold,[.069,-.188,0],[.198,.062,.062],.009)
      m.block(gold,[.144,-.144,0],[.049,.088,.057],.007)
    })
    key.name='Cellar key'
    return c=>{
      const {t,s}=c
      reveal(sole,beat(t,.128,.203,.592,.673))
      const flip=accent(t,.787,found,.947)
      reveal(key,beat(t,.577,.648,.883,.928))
      key.scale.x*=s
      key.position.copy(c.palm(s))
      key.position.x+=s*.014
      key.position.y+=.059
      key.position.z+=.084
      key.rotation.set(c.human?.058:-.165,.182*s,s*(c.style==='court'?-.438+.24*flip:c.plush?.043-.078*flip:.179-.208*flip),'YXZ')
    }
  },
  shared:root=>{
    const rig=new Group()
    root.add(rig)
    const fort=make(rig,castle)
    fort.name='Cellar'
    const deck=make(rig,bridge)
    deck.name='Drawbridge'
    const rope=make(rig,m=>{
      m.drum(ink,[0,.5,0],.017,.017,1,flat,8)
      for(let i=0;i<13;i++){
        m.drum(i%2?orange:yellow,[0,(i+.5)/13,0],.027,.027,.064,flat,8)
      }
      m.ball(gold,[0,0,0],.042)
      m.ball(red,[0,1,0],.072)
      m.ring(gold,[0,1,0],.065,.012)
    })
    rope.name='Windlass'
    const tooth=new Vector3(),cable=new Vector3(),upAxis=new Vector3(0,1,0)
    const path=new Vector3(),inverse=new Matrix4()
    return (knight,rook)=>{
      const {t}=knight
      const h=rook.foot.y-rook.floor
      rig.visible=h>.003
      if(!rig.visible)return
      const dx=rook.foot.x-knight.foot.x,dz=rook.foot.z-knight.foot.z
      const length=Math.hypot(dx,dz)||1
      rig.position.copy(rook.foot)
      rig.position.y=rook.floor
      rig.rotation.y=Math.atan2(dx,dz)
      // The lock throws its key. Start by the arch in board space,
      // then blend to the glove while the tower is still on stage.
      if(t>.577&&t<.659){
        const key=knight.root.getObjectByName('Cellar key')!
        const leap=ramp(t,.577,.659)
        const arcUp=arc(t,.577,.659)
        path.set(knight.s*(.409+.198*arcUp),.421*h+.995*arcUp,0).applyQuaternion(rig.quaternion).add(rig.position)
          .applyMatrix4(inverse.copy(knight.root.matrix).invert())
        key.position.lerp(path,1-leap)
        key.rotation.z-=knight.s*(1-leap)*Math.PI*.91
      }
      const width=beat(t,.061,.157,.615,cellar)
      fort.scale.set(width,h,width)
      // Keep the hinge off center so the underside of the shoe still
      // shows when the whole board is seen from high above the rook.
      deck.position.set(-knight.s*.145*width,h-.04*width,-pin*width)
      const open=beat(t,.184,tower,slam,.631)
      reveal(deck,open)
      const up=1.466
      // Project the foremost shoe stud onto the approach axis. The
      // underside is tangent to its circle when the foot kicks up.
      tooth.set(...nail).applyMatrix4(knight.root.matrix).sub(rook.foot)
      const d=-(tooth.x*dx+tooth.z*dz)/length-pin
      const rise=tooth.y+.04
      const touch=Math.atan2(rise,d)+Math.asin(Math.min(1,(stud+.049)/Math.hypot(rise,d)))
      const lower=ramp(t,.294,low)
      const close=ramp(t,kick,slam)
      deck.rotation.x=up+(touch+.048*(1-ramp(t,.491,kick))-up)*lower*(1-close)
      // The far hand pays out the line. As the fingers open the
      // last bit of rope whips back into the eyelet on the bridge.
      const line=beat(t,.212,tower,.516,.56)
      rope.visible=line>.001
      if(rope.visible){
        rope.position.set(rook.s*.329,.042,-1.035).multiplyScalar(open).applyQuaternion(deck.quaternion).add(deck.position)
        cable.copy(rook.palm(rook.s===1?-1:1))
        cable.y+=.049
        cable.z+=.069
        cable.applyMatrix4(rook.root.matrix)
          .sub(rig.position).applyAxisAngle(upAxis,-rig.rotation.y).sub(rope.position)
        rope.scale.set(line,line*cable.length(),line)
        rope.quaternion.setFromUnitVectors(upAxis,cable.normalize())
      }
    }
  }
}
