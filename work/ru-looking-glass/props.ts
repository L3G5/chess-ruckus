import {Group, Matrix4, Quaternion, Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import type {Clay,Point} from '../../src/art/sculpt'
import {accent,arc,beat,phase,ramp,TAU} from '../choreography/motion'
import {gold,make,reveal,ruby,sides,straw,type Builder,type Props} from '../props/frame'
import {cross,fold,frameAt,puff,sprout,stick,wink} from './index'

// Two nested profiles echo the gilt on a dressing table. The oval is
// open. A short run of icy blue and two highlights suggest silvering.
function glass(m:Clay){
  const trim='#ae551e'
  const oval=(start:number,end:number,rx:number,ry:number,z=0)=>{
    const steps=Math.ceil((end-start)*36)
    return Array.from({length:steps+1},(_,i):Point=>{
      const a=(start+(end-start)*i/steps)*TAU
      return [Math.cos(a)*rx,.675+Math.sin(a)*ry,z]
    })
  }
  m.tube(trim,oval(0,1,.314,.501),.046,8,42)
  m.tube(gold,oval(0,1,.316,.502,.016),.041,8,42)
  m.tube('#5ac7e4',oval(0,1,.274,.461,.007),.018,6,42)
  m.tube(straw,oval(0,1,.295,.488,.043),.013,6,42)
  for(const side of sides){
    const x=.314*side
    m.ball(trim,[x,.671,0],[.06,.086,.063])
    m.ball(straw,[x,.671,.038],[.045,.056,.046])
    m.ball('#0a999f',[x,.671,.067],.032)
    m.tube(gold,[[x*.16,1.186,0],[x*.42,1.206,0],[x*.395,1.252,0],[x*.314,1.235,0]],.019,7,11)
    m.tube(straw,[[x*.19,.146,0],[x*.477,.18,0],[x*.51,.137,0],[x*.4,.142,0]],.014,6,9)
  }
  m.ball(gold,[0,1.209,0],.085)
  m.ball(ruby,[0,1.211,.044],[.06,.063,.054])
  m.ball('#fffad5',[-.021,1.242,.085],.014)
  m.lathe(trim,[[0,.004],[.189,.004],[.213,.029],[.178,.067],[.084,.086],[.053,.174],[.021,.197],[0,.198]])
  m.ring(gold,[0,.033,0],.199,.021)
  m.ball(gold,[0,.139,0],[.087,.056,.081])
  for(const s of sides){
    m.tube('#efffff',oval(s<0?.311:.811,s<0?.423:.923,.27,.46,.019),.014,6,9)
  }
}

// A curled handlebar with a pale edge against the dark velvet costumes.
function whiskers(m:Clay){
  const sable='#170f24'
  for(const s of sides){
    m.ball(sable,[s*.077,-.017,.005],[.089,.051,.036],[0,.08*s,-.247*s])
    const curl:Point[]=[[s*.075,-.013,.001],[s*.148,-.031,0],[s*.215,-.01,0],
      [s*.249,.046,.003],[s*.219,.086,.003],[s*.179,.072,.006],[s*.185,.046,.012]]
    m.ball('#ffd887',[s*.079,-.015,-.008],[.094,.058,.031],[0,.08*s,-.247*s])
    m.tube('#ffdd9a',curl,.037,8,26)
    m.tube(sable,curl.map(([x,y,z])=>[x,y,z+.016]),.028,8,26)
    m.tube('#473952',[[s*.023,.015,.028],[s*.075,.012,.039],[s*.153,-.018,.023]],.006,5,8)
    m.ball(sable,[s*.185,.046,.028],.027)
  }
}

// A lip anchor follows the actual face pivot, including the carved mask
// and the curved print on a single portrait. The mover owns the hair so
// that it stays on her after her partner's track is retired.
function mount(lead:boolean):Builder{
  return root=>{
    const pin=new Group()
    pin.name='Lip'
    pin.matrixAutoUpdate=false
    root.add(pin)
    const hair=lead?make(pin,whiskers,'matte'):undefined
    if(hair)hair.name='Whiskers'
    const back=new Matrix4(),units=new Vector3(),at=new Vector3(),turn=new Quaternion()
    return (c,actor)=>{
      const {t}=c
      const face=actor.mask??actor.head
      const cameo=face.children.find(o=>o instanceof Cameo)
      if(cameo){
        pin.matrix.makeTranslation(0,-.51,.346).premultiply(cameo.matrixWorld)
          .scale(units.setScalar(1/cameo.scale.x))
      }else{
        const y=c.human?-.086:c.plush?-.109:-.084
        const z=c.human?.204:c.plush?.301:.061
        pin.matrix.makeTranslation(0,y,z).premultiply(face.matrixWorld)
      }
      // Preserve the hinge and keep the curl rigid as a carved neck
      // squashes. Otherwise switching to a free rotation shears the tips.
      pin.matrix.decompose(at,turn,units)
      pin.matrix.compose(at,turn.normalize(),units.setScalar(Math.cbrt(units.x*units.y*units.z)))
        .premultiply(back.copy(c.root.matrix).invert())
      pin.matrixWorldNeedsUpdate=true
      if(!hair)return
      const grow=beat(t,wink,sprout,.922,.976)
      const proud=accent(t,.438,sprout,.486)+accent(t,stick,.653,.689)
      const twitch=accent(t,.846,.913,.955)
      reveal(hair,grow)
      hair.scale.x*=1+.154*proud+.092*twitch
      hair.scale.y*=1-.28*proud+.22*twitch
      hair.rotation.z=c.s*(.131*twitch-.074*proud)
    }
  }
}


export const lookingGlassProps:Props={
  lead:mount(true),partner:mount(false),
  shared:root=>{
    const frame=make(root,glass)
    frame.name='Mirror'
    const origin=new Vector3(),target=new Vector3(),size=new Vector3(),front=new Vector3()
    const from=new Quaternion(),to=new Quaternion(),camera=new Quaternion()
    const stamp=new Matrix4(),inv=new Matrix4()
    return (a,b)=>{
      const {t}=a
      const angle=a.facing??Math.atan2(b.foot.x-a.foot.x,b.foot.z-a.foot.z)+a.s*Math.PI/2
      const tap=accent(t,.513,cross,stick)
      const open=beat(t,.092,frameAt,.587,fold)
      frame.position.lerpVectors(a.foot,b.foot,.5)
      frame.position.y=a.floor
      const line=Math.atan2(b.foot.x-a.foot.x,b.foot.z-a.foot.z)
      const steep=ramp(Math.acos(Math.cos(angle-line)),1.62,2.36)
      const setback=a.s*(.331+.038*tap+.127*steep)
      frame.position.x-=setback*Math.cos(line)
      frame.position.z+=setback*Math.sin(line)
      frame.rotation.set(0,line+a.s*(.585+.58*steep+.012*tap),0,'YXZ')
      reveal(frame,open)
      frame.scale.x*=.779
      frame.scale.y*=1+.058*accent(t,.136,frameAt,.196)-.177*tap
      if(t<=wink||t>=stick)return
      const mouth=a.root.getObjectByName('Lip')!,kiss=b.root.getObjectByName('Lip')!
      stamp.multiplyMatrices(b.root.matrix,kiss.matrix)
      if(t>puff){
        // Send the single moustache clear over the crest. Keep it facing
        // the house at the top of its arc before it sticks to the Queen.
        const f=phase(t,puff,stick),flight=arc(f)
        stamp.decompose(origin,from,size)
        stamp.multiplyMatrices(a.root.matrix,mouth.matrix).decompose(target,to,front)
        size.lerp(front,f).multiplyScalar(1+.189*flight)
        camera.setFromRotationMatrix(stamp.makeRotationY(angle))
        from.slerp(to,f).slerp(camera,flight)
        origin.lerp(target,ramp(f,.047,.978))
        origin.y+=(a.floor+1.554-origin.y)*flight
        stamp.compose(origin,from,size)
      }
      mouth.matrix.multiplyMatrices(inv.copy(a.root.matrix).invert(),stamp)
      mouth.matrixWorldNeedsUpdate=true
    }
  }
}
