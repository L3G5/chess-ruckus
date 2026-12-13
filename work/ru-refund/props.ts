import {ExtrudeGeometry,Shape,Vector3} from 'three'
import {halfPi,type Clay} from '../../src/art/sculpt'
import {TAU,accent,arc,beat,clamp,opposite,phase,ramp,wave} from '../choreography/motion'
import {face,flat,make,reveal,sides,type Props} from '../props/frame'
import {catchAt,fortune,interval,leave,pennies,pluck,pop,strike,takeoff} from './index'

const rim='#a54805',gold='#ffce17',glint='#fff8a8',copper='#7f3106'

// Two-sided relief on a milled rim. The numeral is a cut die, readable
// even when the small coins are only a few pixels across.
function mint(m:Clay,large=false){
  const steps=large?48:24
  m.drum(rim,[0,0,0],.5,.5,.102,face,steps)
  m.drum(gold,[0,0,0],.475,.475,.12,face,steps)
  if(large)for(let i=0;i<42;i++){
    const a=TAU*i/42
    m.ball('#ffc64a',[.495*Math.sin(a),.495*Math.cos(a),0],[.016,.011,.049],[0,0,-a])
  }
  for(const s of sides){
    m.ring(glint,[0,0,s*.06],.432,.027,flat,steps)
    if(large){
      m.ring('#b65509',[0,0,s*.057],.398,.014,flat,steps)
      for(let i=0;i<24;i++){
        const a=TAU*i/24
        m.ball('#ffec80',[.358*Math.sin(a),.358*Math.cos(a),s*.063],.015)
      }
    }
    m.block(copper,[s*.025,0,s*.064],[.119,.514,.042],.014)
    m.block(copper,[-s*.055,.159,s*.064],[.227,.112,.041],.012,[0,0,s*.582])
    m.block(copper,[0,-.214,s*.064],[.318,.092,.041],.012)
  }
}

export const refundProps:Props={shared:root=>{
  const change=pennies.map(i=>{
    const coin=make(root,m=>mint(m))
    coin.name='Penny '+(i+1)
    return coin
  })
  const prize=make(root,m=>mint(m,true))
  prize.name='Jackpot'
  // A flash travels over the gold as the full face turns into the light.
  const star=new Shape()
  star.moveTo(0,.145)
  star.quadraticCurveTo(.014,.019,.113,0)
  star.quadraticCurveTo(.016,-.015,0,-.145)
  star.quadraticCurveTo(-.016,-.015,-.113,0)
  star.quadraticCurveTo(-.014,.019,0,.145)
  const cut=new ExtrudeGeometry(star,{depth:.008,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:4})
  const flash=make(prize,m=>{
    m.stamp(cut,'#ffffe2')
    m.stamp(cut,glint,[.087,-.103,0],[.36,.36,1])
  })
  cut.dispose()
  flash.name='Gleam'
  const source=new Vector3(),target=new Vector3(),line=new Vector3(),front=new Vector3(),offset=new Vector3()
  return (rook,bishop)=>{
    const {s,t}=rook
    line.subVectors(bishop.foot,rook.foot).setY(0).normalize()
    front.set(s*line.z,0,-s*line.x)
    const broadside=Math.atan2(front.x,front.z)
    const camera=(rook.facing??broadside)-broadside
    const view=Math.atan2(Math.sin(camera),Math.cos(camera))
    const turn=clamp(view,-.524,.524)*.614
    const yaw=broadside+turn
    // Looking down a file on the wide board can hide the face of a
    // vertical coin. Show the die to that seat before banking away.
    const endOn=ramp(Math.abs(view),1.03,1.54)
    const present=(view-turn)*.832*endOn*(1-ramp(t,.584,.659))
    source.copy(bishop.palm(opposite(bishop.s))).applyMatrix4(bishop.root.matrix)
    target.copy(rook.palm(s,0,.039)).applyMatrix4(rook.root.matrix)
    target.y+=rook.human?.078:rook.plush?.122:.103
    for(const i of pennies){
      const coin=change[i]
      const flight=phase(t,pluck+i*interval,strike+i*interval)
      const stack=ramp(flight,.63,1)
      const size=beat(t,pluck+i*interval,pluck+i*interval+.021,.43,.465)
      const dip=arc(t,strike+i*interval,strike+i*interval+.028)
      reveal(coin,size*.251)
      coin.position.copy(source).lerp(target,flight)
      const ear=source.y+ramp(flight,0,.222)*(bishop.floor+.766-source.y)
      const palm=target.y+(1-ramp(flight,.616,1))*(rook.floor+.552-target.y)
      coin.position.y=ear+(palm-ear)*flight
      coin.position.y+=(.343+.057*i)*arc(flight)+.031*dip+.049*i*stack
      coin.position.addScaledVector(front,.056*arc(flight))
      coin.rotation.set(-.251-(halfPi-.251)*stack+.16*dip,yaw+s*.47*wave(flight),s*(.516-.372*i+TAU*flight),'YXZ')
    }

    // Same little coin at the other ear. On its way across the gap it
    // acquires a lot of purchasing power. Keep the real hand on the rim
    // while the bishop hangs below it like a balloonist.
    const flight=phase(t,pop,catchAt)
    const growth=ramp(t,.478,fortune)
    const tilt=ramp(t,takeoff,.693)
    const size=ramp(t,pop,.484)*(.251+.919*growth)*(1-leave(t))
    reveal(prize,size)
    prize.rotation.set(-.217-.369*tilt,yaw+present+s*(.286*wave(flight)+1.416*tilt),
      s*(.39*(1-flight)+.203*wave(flight)-.18*tilt),'YXZ')
    const gleam=accent(t,.526,fortune,.6)+.59*accent(t,takeoff,.647,.683)
    reveal(flash,gleam)
    const angle=.43+.43*growth+.31*tilt
    flash.position.set(s*.454*Math.cos(angle),.454*Math.sin(angle),.094)
    flash.rotation.z=-s*(.2+.39*wave(flight))
    source.copy(rook.palm(opposite(s))).applyMatrix4(rook.root.matrix)
    target.copy(bishop.palm(opposite(bishop.s))).applyMatrix4(bishop.root.matrix)
    offset.set(s*.076,.488,0).applyQuaternion(prize.quaternion).multiplyScalar(size)
    // Release the flying coin from both arm movements. An early and a
    // late blend put the ends of the parabola on the two actual fingers.
    target.add(offset)
    offset.copy(rook.foot).addScaledVector(front,-.201).addScaledVector(line,.407)
    offset.y=rook.floor+(rook.plush?.706:rook.human?.672:.698)
    source.lerp(offset,ramp(flight,0,.114))
    offset.copy(bishop.foot).addScaledVector(front,-.26).addScaledVector(line,-.576)
    offset.y=bishop.floor+1.54
    target.lerp(offset,1-ramp(flight,.782,1))
    prize.position.copy(source).lerp(target,flight)
    prize.position.y+=.546*arc(flight)
    prize.position.addScaledVector(front,(.069-.545*endOn*growth)*arc(flight))
  }
}}
