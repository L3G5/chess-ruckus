import {Matrix4,Quaternion,Vector3} from 'three'
import {accent,arc,beat,phase,ramp,TAU} from '../choreography/motion'
import {make,reveal,type Builder,type Props} from '../props/frame'
import {bonk,catchAt,launch,offer,throwAt,unroll,wind} from './index'
import {edition,halfHeight} from './paper'

const delivery:Builder=root=>{
  const pose=edition(root)
  return c=>{
    const {t,s}=c
    const paper=pose(t)
    const cock=accent(t,.223,wind,throwAt)
    const toss=accent(t,wind,throwAt,.492)
    const caught=ramp(t,.55,.641)
    const read=unroll(t)
    const pitch=.187*accent(t,.123,offer,.289)-.416*cock+.514*toss
    paper.position.copy(c.palm(s))
    paper.position.y+=.236+.021*accent(t,.334,.37,.396)
    paper.position.z+=.124+.062*toss-.087*cock
    paper.position.x+=s*.038*beat(t,.158,.196,.261,.308)
    paper.position.lerp(c.between(0,0),caught)
    paper.position.z+=caught*(.067+.024*read)+(c.plush?.046*beat(t,.616,.651,.705,.741):0)
    paper.position.y+=caught*(.018-.037*read)
    paper.rotation.set(pitch-.175*read,-s*.113*(1-caught),s*(.197*cock-.15*toss-.153*beat(t,.142,.193,.284,.333)),'YXZ')
  }
}

export const launchWindowProps:Props={lead:delivery,shared:root=>{
  const puffs=Array.from({length:4},(_,i)=>{
    const puff=make(root,m=>{
      m.ball('#e5cabc',[0,0,0],[.144,.084,.108])
      m.ball('#fff8d9',[.073,.049,.009],[.085,.092,.086])
      m.ball('#fff9eb',[-.022,.052,.032],[.107,.115,.103])
      m.ball('#fff7e2',[-.108,.003,.023],.061)
    },'matte')
    puff.name='Launch cloud '+i
    return puff
  })
  const stars=make(root,m=>{
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      const x=Math.sin(a)*.459,z=Math.cos(a)*.459
      m.ball('#ffc224',[x,-.074,z],[.047,.135,.051],[1.38,a,0])
      m.ball('#fff187',[x*1.26,-.049,z*1.26],.063)
    }
  })
  stars.name='Bonk'
  const mat=new Matrix4(),point=new Vector3(),direction=new Vector3(),up=new Vector3(0,1,0)
  const axis=new Vector3(1,0,0),flight=new Quaternion(),turn=new Quaternion()
  const towards=new Vector3(),across=new Vector3(),send=new Vector3(),receive=new Vector3()
  const inverseTurn=new Quaternion(),world=new Matrix4()
  return (a,b)=>{
    const {t}=a
    for(const [i,puff] of puffs.entries()){
      const u=phase(t,launch+.008*i,.52+.017*i)
      const angle=.832+i*1.571,r=.107+.323*u
      const size=1.087*beat(u,0,.221,.59,1)
      reveal(puff,size)
      puff.position.set(b.foot.x+r*Math.sin(angle),b.floor+.097*size+.087*u*u,b.foot.z+r*Math.cos(angle))
      puff.rotation.y=angle+.784*u
    }
    const ping=beat(t,bonk-.003,bonk+.004,bonk+.021,.575)
    stars.scale.setScalar(1.24)
    stars.scale.y=ping
    stars.visible=ping>.08
    stars.position.copy(b.foot)
    stars.position.y-=.183*(1-ping)
    stars.rotation.y=.8+phase(t,bonk,.599)
    if(t<=throwAt||t>=catchAt)return

    const paper=a.root.children[0]
    const u=phase(t,throwAt,bonk),v=phase(t,bonk,catchAt)
    const contact=accent(t,.457,bonk,.594)
    const aim=ramp(t,throwAt,.419)*(1-ramp(t,.625,catchAt))
    const crush=accent(t,.517,bonk,.556)
    // Start from the actual glove. Turn once on the rebound, leaving
    // room for the print to open towards the camera at the catch.
    towards.subVectors(b.foot,a.foot)
    towards.y=0
    towards.normalize()
    across.crossVectors(up,towards)
    mat.copy(a.root.matrix).invert()
    direction.setFromMatrixColumn(mat,1)
    const length=direction.length()
    inverseTurn.setFromRotationMatrix(world.extractRotation(mat)).normalize()
    const theta=Math.atan2(towards.x,towards.z)
    const airborne=.646*(1-u)-TAU*phase(t,bonk,.639)
    flight.setFromAxisAngle(up,theta)
    flight.multiply(turn.setFromAxisAngle(axis,airborne))
    flight.premultiply(inverseTurn)
    // At the instant of contact the centre of the upper rim meets
    // the plinth. Counter the bend and stretch of the waiting bishop.
    flight.slerp(turn.setFromUnitVectors(up,direction.normalize()),contact**15)
    paper.quaternion.slerp(flight,aim)
    paper.scale.y*=1+contact*(length-1)-.215*crush
    point.copy(b.foot).addScaledVector(across,.178*a.s).addScaledVector(towards,-.084)
    point.y=(1-contact)*(b.floor+1.334)+contact*point.y
    point.applyMatrix4(mat).addScaledVector(direction,-halfHeight*paper.scale.y-.002)
    send.copy(a.foot).addScaledVector(towards,.74).addScaledVector(across,.179*a.s)
    send.y=a.floor+.67
    receive.copy(b.foot).addScaledVector(towards,-.51).addScaledVector(across,a.s*.013)
    receive.y=a.floor+.564
    if(t<=bonk){
      send.applyMatrix4(mat)
      // A shallow arc gives the paper time to pass under the rook.
      // Keep the last fraction of its rise for the audible tap.
      const distance=u**1.815
      send.lerp(point,distance)
      send.addScaledVector(direction,((u-distance)*.369+.018*arc(u))*length)
      paper.position.lerp(send,aim)
    }else{
      receive.applyMatrix4(mat)
      point.lerp(receive,v)
      paper.position.lerp(point,aim)
    }
  }
}}
