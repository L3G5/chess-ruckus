import {Group,Matrix4,Quaternion,Vector3} from 'three'
import type {Clay,Point} from '../../src/art/sculpt'
import {Cameo} from '../../src/art/cameo'
import {accent,arc,beat,phase,ramp} from '../choreography/motion'
import {face,ink,make,reveal,sides,type Builder,type Props} from '../props/frame'
import {boot,caught,crunch,one,split,steps,stocking,three,toss,two} from './index'

const red='#e61327',ruby='#a00622',cherry='#ff3941',cream='#fff3ce',gold='#ffc330',trim='#f1931a'

function spats(m:Clay){
  m.drum(cream,[0,-stocking*.5,0],.088,.076,stocking)
  for(let i=0;i<3;i++)m.drum(i===0?ink:'#17518c',[0,-.044-i*.092,0],.089-.004*i,.087-.004*i,.048)
  m.ball(cream,[0,-stocking,0],.079)
}

function dancingBoot(m:Clay){
  // Turned-up toes, a stack heel, gold horseshoe plates and a brass bell.
  m.lathe(red,[[0,-.245],[.1,-.243],[.106,-.195],[.091,-.15],[.101,-.08],[.117,-.037],[.087,.012],[0,.014]])
  m.drum(ruby,[0,-.039,0],.132,.138,.085)
  for(const y of [-.078,.001])m.ring(gold,[0,y,0],.132,.015)
  m.ball(red,[0,-.211,.073],[.128,.127,.223],[.184,0,0])
  m.ball(cherry,[0,-.227,.196],[.128,.089,.136],[-.131,0,0])
  m.tube(cherry,[[0,-.242,.246],[0,-.22,.289],[0,-.161,.326]],.047,9,7)
  m.ball(gold,[0,-.141,.338],.052)
  m.block(ink,[0,-boot+.048,-.028],[.181,.096,.156],.029)
  m.ball(ink,[0,-boot+.047,.145],[.139,.035,.162])
  m.ring(gold,[0,-.122,0],.1,.019)
  m.block(gold,[0,-.138,.137],[.135,.063,.033],.015,[-.493,0,0])
  m.block(ruby,[0,-.133,.157],[.069,.029,.016],.009,[-.493,0,0])
  const plate:Point[]=[]
  for(let i=-6;i<=6;i++){
    const a=2.12*i/6
    plate.push([.095*Math.sin(a),-boot+.018,.144+.125*Math.cos(a)])
  }
  m.tube(gold,plate,.018,8,15)
  for(const i of [1,4,8,11])m.ball(ink,[plate[i][0],-boot+.006,plate[i][2]],.006)
}

const march:Builder=root=>{
  const waist=new Group()
  waist.matrixAutoUpdate=false
  root.add(waist)
  const legs=sides.map(s=>{
    const thigh=make(waist,spats)
    const shoe=make(thigh,dancingBoot)
    thigh.name=s===1?'Right sock':'Left sock'
    shoe.name=s===1?'Right boot':'Left boot'
    thigh.position.set(.168*s,.001,0)
    shoe.position.y=-stocking
    return {thigh,shoe}
  })
  const frame=new Matrix4(),forward=new Vector3()
  return c=>{
    const {t}=c
    const {lift,scale,first,second,kick,run,last}=steps(t)
    const size=scale*lift
    waist.visible=size>.003
    if(!waist.visible)return
    // Keep the pelvis level as the queen leans and squash affects the
    // dress. The knees pivot in the direction of the queen’s own stride.
    forward.set(0,0,1).transformDirection(c.root.matrix)
    frame.makeRotationY(Math.atan2(forward.x,forward.z)).setPosition(c.foot).scale(forward.setScalar(size))
    waist.matrix.copy(c.root.matrix).invert().multiply(frame)
    waist.matrixWorldNeedsUpdate=true
    for(const [i,s] of sides.entries()){
      const near=c.s===s
      const high=near?first+run:second+last
      const trail=near?second+last:first+run
      const bend=near?accent(t,.408,two,.468):accent(t,.325,one,.399)
      const hip=Math.max(-1.225,-1.19*high-.16*trail+(near?-1.14:.797)*kick-1.18*bend)
      const shin=-.117*high+.573*trail+(near?-1.108:1.367)*kick+.892*bend
      const {thigh,shoe}=legs[i]
      thigh.rotation.x=hip
      shoe.rotation.x=shin-hip
    }
  }
}

const length=.548
function rootVegetable(m:Clay){
  m.lathe('#ff7619',[[0,-length],[.028,-.53],[.052,-.448],[.081,-.332],[.105,-.215],
    [.12,-.116],[.116,-.071],[.095,-.035],[.057,-.022],[0,-.022]],undefined,undefined,20)
  for(const [y,r] of [[-.133,.119],[-.201,.108],[-.351,.077],[-.427,.058]]){
    m.ring('#d84910',[0,y,0],r,.007,undefined,15)
  }
  m.ball('#ffbf36',[.107,-.124,.056],[.009,.054,.019],[.049,.994,-.094])
}

function greens(m:Clay){
  m.drum('#328224',[0,.021,0],.029,.041,.147)
  for(let i=0;i<5;i++){
    const a=1.257*i
    const x=Math.cos(a),z=Math.sin(a)
    const leaf=i%2?'#28b438':'#78cf24'
    m.ball(leaf,[.051*x,.136,.051*z],[.041,.111,.057],[0,-a,-.525])
    m.ball(leaf,[.108*x,.19,.108*z],[.049,.083,.073],[0,-a,-.731])
    m.tube('#b8ed48',[[0,.062,0],[.08*x,.146,.08*z],[.15*x,.232,.15*z]],.009,6,5)
  }
  m.ring(trim,[0,.081,0],.044,.012)
}

// The whole prop travels with the knight. During the throw the shared
// track blends from the queen's palm into the knight's open glove.
class Carrot extends Group{
  readonly root=make(this,rootVegetable)
  readonly tuft=make(this,greens,'matte')
  constructor(){
    super()
    this.root.name='Carrot'
    this.tuft.name='Leaves'
  }
}

const baton:Builder=root=>{
  const prize=new Carrot()
  root.add(prize)
  const mouth=new Vector3(),end=new Quaternion(),spin=new Vector3()
  const body=new Matrix4(),travel=new Quaternion(),axis=new Vector3(1,0,0)
  const leaf=new Quaternion(),launch=new Vector3()
  return (c,actor)=>{
    const {s,t}=c
    const {first,second}=steps(t)
    const dip=accent(t,.325,one,.404)+accent(t,.406,two,.478)+accent(t,.471,three,.537)
    const point=beat(t,.493,.56,.592,.662)
    const flick=ramp(t,.694,.804)
    const chew=accent(t,.829,.856,.912)
    const left=1-ramp(t,.783,crunch)
    const size=beat(t,.091,.157,.899,.946)
    prize.tuft.scale.setScalar(1-(c.plush?.41:.18)*ramp(t,.751,.832))
    reveal(prize,size)
    prize.root.scale.set(.27+.73*left,left,.27+.73*left)
    prize.root.visible=left>.003
    prize.position.copy(c.palm(s))
    prize.position.z+=.112
    prize.position.y+=.027
    prize.position.x+=s*.026
    prize.rotation.set(-.877+.671*dip-.431*first-.516*second-.407*point,.02*s,-.181*s,'YXZ')
    prize.tuft.rotation.x=-.816*prize.rotation.x*(1-flick)
    if(t>=split){
      // The kick sends the carrot spinning end over end. Stay in the
      // travel frame as the knight ducks underneath it, then turn in
      // towards the mouth. Only the final tap needs the queen present.
      const u=phase(t,split,.779)
      const off=ramp(t,split,.604)
      const lift=c.foot.y-c.floor
      const y=2.162+.471*arc(u)-1.11*u**3
      launch.set(s*(.617+.091*arc(u)),y-lift,.471+.036*arc(u))
      body.copy(actor.head.parent!.matrix).invert()
      prize.position.lerp(launch.applyMatrix4(body),off)
      travel.setFromRotationMatrix(body.extractRotation(body))
      travel.multiply(end.setFromAxisAngle(axis,-1.366-3.7*u))
      prize.quaternion.slerp(travel,off)
      prize.tuft.rotation.x*=1-off
    }
    if(flick){
      // A flying carrot disappears tip-first. A mouthful of leaves stays
      // behind for the bow. Keep the foliage below a mounted photograph.
      const photo=actor.head.children.find(o=>o instanceof Cameo)
      if(photo)mouth.set(0,-.994,c.plush?.225:.37).applyMatrix4(photo.matrix)
      else if(c.plush)mouth.set(0,-.197,.441)
      else if(c.human)mouth.set(0,-.103,.169)
      else mouth.set(0,-.119,.383)
      mouth.z+=.107*beat(t,.68,.739,.786,.827)
      mouth.applyMatrix4(actor.head.matrix)
      const lower=ramp(t,.814,.859)
      end.setFromAxisAngle(spin.set(0,1,0),s*(.427+.26*chew))
      end.premultiply(actor.head.quaternion)
      const upright=.193-actor.head.rotation.x-c.pitch
      const hang=c.plush?2.876:2.006
      end.multiply(leaf.setFromAxisAngle(axis,upright*(1-lower)+(hang+.273*chew)*lower))
      spin.set(0,length*left+.027,0).applyQuaternion(end)
      prize.position.lerp(mouth.add(spin),flick)
      prize.position.y+=.108*arc(t,.693,.814)
      prize.quaternion.slerp(end,flick)
    }
  }
}

export const ponyParadeProps:Props={
  lead:baton,
  partner:march,
  shared:()=>{
    const mat=new Matrix4(),point=new Vector3(),tip=new Vector3()
    const leg=new Matrix4(),toe=new Vector3(),reach=new Vector3(),down=new Vector3(0,-1,0)
    const tilt=new Quaternion(),q=new Quaternion(),axis=new Vector3(1,0,0)
    return (a,b)=>{
      const {t}=a
      const prize=a.root.children[0] as Carrot
      if(t>=caught){
        const touch=beat(t,.521,split,split,.594)
        if(!touch)return
        // Aim down the root. Its tip just touches the bell at the toe.
        const waist=b.root.children[0],sock=waist.children[b.s===1?1:0],shoe=sock.children[0]
        sock.updateMatrix()
        shoe.updateMatrix()
        leg.copy(a.root.matrix).invert().multiply(b.root.matrix)
          .multiply(waist.matrix).multiply(sock.matrix).multiply(shoe.matrix)
        toe.set(0,-.141,.338).applyMatrix4(leg)
        reach.subVectors(toe,prize.position)
        const d=reach.length()
        const gap=point.copy(toe).applyMatrix4(a.root.matrix).distanceTo(tip.copy(prize.position).applyMatrix4(a.root.matrix))
        prize.quaternion.slerp(q.setFromUnitVectors(down,reach.normalize()),touch)
        const ratio=d*(1-.052/gap)/length
        prize.root.scale.y+=(ratio-1)*touch**8
        return
      }
      const up=accent(t,.123,toss,.294)
      const pass=ramp(t,toss,caught)
      mat.copy(a.root.matrix).invert().multiply(b.root.matrix)
      tilt.setFromAxisAngle(axis,.132+.036*up)
      point.copy(b.palm(b.s))
      point.z+=.081
      point.y+=.032
      point.x+=b.s*.039
      tip.set(0,.437*prize.scale.y,0).applyQuaternion(tilt)
      point.add(tip).applyMatrix4(mat)
      q.setFromRotationMatrix(mat.extractRotation(mat)).multiply(tilt).normalize()
      prize.position.lerp(point,1-pass)
      prize.position.y+=.633*arc(t,toss,caught)
      prize.tuft.rotation.x*=pass
      prize.quaternion.slerp(q,1-pass)
    }
  },
}
