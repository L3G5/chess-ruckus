import { Group, Matrix4, Vector3 } from 'three'
import { halfPi } from '../../src/art/sculpt'
import { accent, arc, beat, opposite, ramp } from '../choreography/motion'
import { make, reveal, type PropFrame, type Props } from '../props/frame'
import { crank, flop, grab, pull } from './index'
import { fish, flex, float, handle, spool, winder } from './tackle'

export const riverbankProps:Props={shared:root=>{
  const rig=new Group()
  root.add(rig)
  const rod=flex(rig),line=new Group()
  rig.add(line)
  const cord=flex(line,true)
  const cork=make(rig,handle)
  const reel=make(rig,spool)
  const crankArm=make(reel,winder,'metal')
  const bobber=make(rig,float)
  const catchOfTheDay=make(rig,fish)
  const cap=make(rig,m=>m.ball('#ffca4a',[0,0,0],.035),'metal')
  cap.name='Cap'
  cork.name='Cork'
  reel.name='Reel'
  crankArm.name='Crank'
  bobber.name='Float'
  catchOfTheDay.name='Goldfish'
  const inverse=new Matrix4()
  const grip=(frame:PropFrame,point:Vector3,opposed=false)=>{
    point.copy(frame.palm(opposed?opposite(frame.s):frame.s,frame.human?.023:.032,.015))
    point.applyMatrix4(frame.root.matrix).applyMatrix4(inverse)
  }
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3()
  const tail=new Vector3(),mouth=new Vector3(),end=new Vector3()
  return (lead,pawn)=>{
    const {t,s}=lead
    const size=beat(t,.097,.16,.657,.715)
    rig.visible=size>.005
    if(!rig.visible)return
    // +Z runs down the diagonal. Measure both palms here so the line
    // can go taut on the same frame no matter which actor went first.
    rig.position.copy(lead.foot)
    rig.position.y=lead.floor
    rig.rotation.y=Math.atan2(pawn.foot.x-lead.foot.x,pawn.foot.z-lead.foot.z)
    rig.updateMatrix()
    inverse.copy(rig.matrix).invert()
    grip(lead,a)
    grip(pawn,tail,true)
    a.z+=.022
    tail.y+=pawn.human?.019:.031
    const castOut=ramp(t,.139,.31)
    const tug=pull(t),splash=flop(t)
    const flight=arc(t,.161,.328)
    const slack=accent(t,.241,.31,.39)
    const fishSize=beat(t,.132,.202,.637,.696)
    // The fish swings out on its own arc. From the bite onward its
    // tail is in the pawn's fist and the tip flexes with the weight.
    end.copy(pawn.foot).applyMatrix4(inverse)
    end.set(s*.067,.336+.128*flight,end.z-.723)
    end.lerp(tail,ramp(t,.287,grab))
    tail.set(s*.031,.417+.189*flight,Math.min(a.z+.59,end.z+.037)).lerp(end,castOut)
    catchOfTheDay.position.copy(tail)
    catchOfTheDay.rotation.set(-.063,-s*halfPi,s*(.374*flight-.097*slack+.145*tug+.197*splash),'YXZ')
    reveal(catchOfTheDay,fishSize)
    mouth.set(.017,.433,0).multiplyScalar(fishSize).applyQuaternion(catchOfTheDay.quaternion).add(tail)
    d.set(s*.161,1.504+.22*tug+.052*splash,mouth.z+.041+.039*flight)
    d.y=Math.max(d.y,mouth.y+.496*fishSize)
    d.z=Math.max(a.z+.338,d.z)
    d.lerp(a,1-size)
    c.set(d.x,d.y+size*(.132+.201*tug+.115*slack),d.z-Math.min(size*.498,(d.z-a.z)*.44))
    b.set(a.x,a.y+size*(.659+.081*tug),a.z+Math.min(size*(.282+.08*slack),(d.z-a.z)*.323))
    rod(a,b,c,d,size)
    cork.position.copy(a)
    cork.rotation.x=Math.atan2(b.z-a.z,b.y-a.y)
    reveal(cork,size)
    reel.position.set(0,.126,.156).multiplyScalar(size).applyQuaternion(cork.quaternion).add(a)
    reveal(reel,size)
    crankArm.rotation.x=-crank(t)
    cap.position.copy(d)
    reveal(cap,size)
    const swing=.045*slack+.027*flight
    b.lerpVectors(d,mouth,.333)
    c.lerpVectors(d,mouth,.667)
    b.z+=swing
    c.z+=swing
    line.visible=fishSize>.005
    if(line.visible)cord(d,b,c,mouth,fishSize)
    bobber.position.lerpVectors(d,mouth,.564)
    bobber.position.z+=.738*swing
    bobber.rotation.x=Math.atan2(d.z-mouth.z,d.y-mouth.y)
    reveal(bobber,fishSize)
  }
}}
