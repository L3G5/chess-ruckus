import {CylinderGeometry,Group,Matrix4,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import {halfPi} from '../../src/art/sculpt'
import {accent,arc,beat,clamp,phase,ramp,wave} from '../choreography/motion'
import {across,gold,ink,make,reveal,sides,straw,type Props} from '../props/frame'
import {answer,call,first,gone,last,pocket,rattle,receive,second} from './index'

const red='#ed1231',rim='#ff4750',shade='#94112b'
const broadside:[number,number,number]=[0,halfPi,0]

export const rollCallProps:Props={lead:root=>{
  // The head can tip up steeply. Work in the coach's upright coordinates
  // to keep the whistle under the pupil and the cord hanging down.
  const level=new Group()
  level.matrixAutoUpdate=false
  root.add(level)
  const whistle=new Group()
  level.add(whistle)
  const tube=new CylinderGeometry(.166,.166,.208,36,1,true,-.907,Math.PI+1.814)
  const lining=new CylinderGeometry(.162,.162,.207,36,1,true,Math.PI+.907,-Math.PI-1.814)
  const barrel=make(whistle,m=>{
    // A cutaway round whistle, open at the top, with a brass window
    // on either side. The pea is visible through the near one.
    m.stamp(tube,red,undefined,undefined,[0,0,-halfPi])
    m.stamp(lining,shade,undefined,undefined,[0,0,-halfPi])
    for(const k of sides){
      m.lathe(red,[[.109,.091],[.162,.091],[.172,.098],[.167,.112],[.153,.121],
        [.114,.121],[.104,.109],[.109,.091]],[0,0,0],[0,0,-k*halfPi],36)
      m.ring(gold,[k*.12,0,0],.115,.012,broadside,32)
      m.ring(rim,[k*.115,0,0],.156,.007,broadside,32)
      m.block(shade,[0,.118,k*.112],[.198,.023,.018],.008)
    }
    m.ring(gold,[0,-.149,.081],.039,.012,broadside)
  })
  tube.dispose()
  lining.dispose()
  barrel.name='Whistle'
  const back=make(whistle,m=>m.drum(ink,[0,0,0],.141,.141,.016,across))
  back.name='Window lining'
  const mouth=make(level,m=>{
    m.block(red,[0,0,.5],[.137,.069,1],.024)
    m.block(shade,[0,-.026,.49],[.126,.022,.962],.009)
    m.block(gold,[0,0,.245],[.143,.075,.059],.009)
  })
  mouth.name='Mouthpiece'
  const cord=make(whistle,m=>{
    m.tube('#187cce',[[0,.01,0],[0,-.073,-.048],[0,-.178,-.069],[0,-.232,0],[0,-.172,.057],
      [0,-.082,.045],[0,.01,0]],.015,8,32)
    m.block(gold,[0,-.027,0],[.047,.039,.086],.014)
  })
  cord.name='Coach cord'
  cord.position.set(0,-.177,.081)
  const rays=make(whistle,m=>{
    for(const k of [-1,0,1]){
      const a=k*.613,r=.159
      m.block('#ffb10c',[0,r*Math.cos(a),r*Math.sin(a)],[.028,.139,.042],.014,[a,0,0])
      m.ball('#ffef97',[0,(r+.069)*Math.cos(a),(r+.069)*Math.sin(a)],.019)
    }
  },'matte')
  rays.position.set(0,.123,.047)
  rays.name='Tweet'
  const pea=make(whistle,m=>{
    m.lathe('#ffb826',[[0,-.068],[.052,-.068],[.055,-.054],[.033,-.036],[.019,-.014],[.035,.001],[0,.007]])
    m.ring(straw,[0,-.047,0],.036,.006)
    m.ball('#fff2a5',[0,.029,0],.042)
    for(const k of sides)for(const i of sides)m.ball(ink,[.037*k,.031,.014*i],.008)
  })
  pea.name='Pea'
  const lip=new Vector3(),slot=new Vector3(),axis=new Vector3(),point=new Vector3()
  const forward=new Vector3(0,0,1)
  const matrix=new Matrix4(),local=new Matrix4()
  return (c,actor)=>{
    const {s,t}=c
    const size=beat(t,.129,.212,.912,.957)
    reveal(whistle,size)
    mouth.visible=whistle.visible
    if(!whistle.visible)return
    level.matrix.copy(c.root.matrix).invert().multiply(actor.root.matrixWorld)
    level.matrixWorldNeedsUpdate=true
    local.copy(actor.root.matrixWorld).invert()
    const photo=(actor.mask??actor.head).children.find(m=>m instanceof Cameo)
    if(photo)lip.set(0,-.539,c.human?.391:.341)
    else if(actor.mask)lip.set(0,-.079,.027)
    else if(c.plush)lip.set(0,-.143,.278)
    else lip.set(0,-.112,.162)
    matrix.multiplyMatrices(local,(photo??actor.mask??actor.head).matrixWorld)
    lip.applyMatrix4(matrix)
    const blow=call(t)+last(t)
    const blink=accent(t,gone,rattle,.779)
    const wobble=wave(phase(t,.716,.815),2)
    const grab=receive(t)
    slot.set(s*pocket.side,pocket.height,pocket.forward)
    axis.set(0,0,1).transformDirection(matrix)
    const tilt=Math.atan2(axis.x,axis.z)
    const yaw=.53*tilt+.47*s*.164
    const look=(c.facing??actor.root.rotation.y+s*halfPi)-actor.root.rotation.y-s*halfPi
    const front=clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.86,.86)
    const present=ramp(t,.671,.77)
    // The mouthpiece stays at the lips as the opening turns up to
    // meet the descending pupil. Keep that mark fixed until the catch.
    const distance=.276+.021*blow-(photo&&c.plush?.044:0)-(c.human?.008:c.plush&&photo?.031:.042)*present
    point.set(distance*Math.sin(yaw),-.078+.035*blow+.093*axis.y,distance*Math.cos(yaw))
      .multiplyScalar(Math.cbrt(size)).add(lip).lerp(slot,grab)
    whistle.position.copy(point)
    const turn=.55*yaw+.45*front
    whistle.rotation.set(-.237*blow+.141*wobble,turn*(1-present)+(.76*front+.206*s)*present,s*(.107*blink+.247),'YXZ')
    // Leave room for the wide Festival collar as the coach inhales.
    const tuck=c.plush&&photo?beat(t,.707,.733,.813,.917):0
    whistle.scale.multiplyScalar(1+.123*blow+.089*blink-.099*tuck)
    back.position.x=s*.061
    cord.rotation.x=.161-.53*blow+.231*wobble+.255*wave(phase(t,first,.721),2)
    cord.scale.y=clamp((point.y-.206)/.249,.06,.853)
    axis.set(0,.055,-.042).multiplyScalar(size).applyQuaternion(whistle.quaternion).add(point).sub(lip)
    mouth.position.copy(lip)
    mouth.scale.set(size*(photo?.72:1),size*(photo?.8:1),axis.length())
    mouth.quaternion.setFromUnitVectors(forward,axis.normalize())
    const yelp=accent(t,.222,first,.294)+accent(t,.398,second,.479)+accent(t,.824,answer,.896)
    reveal(rays,yelp)
    reveal(pea,1.155*ramp(t,.716,.725))
    pea.scale.x*=.472
    const u=phase(t,.712,.742),jump=arc(t,.742,.782)+.45*arc(t,.782,.809)
    pea.position.set(s*.103,.09*(1-u*u)-.013+.027*jump+.039*last(t),.018*wobble)
    pea.rotation.x=.426*wobble
  }
}}
