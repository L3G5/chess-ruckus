import {breadRoll,saltPacket,travelIron} from './luggage'
import { Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory } from '../ru-props/helpers'
import { arm, type Routine, type Section } from './stage'

const iron:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const search=beat(t,.124,.287,.442,.627)
    const look=ramp(t,.249,.498)
    const find=ramp(t,.402,.588)
    const worry=ramp(t,.6,.736)
    const drop=last?ramp(t,.341,.547):0
    const waveBack=take?wave(t,2.24):0
    const hold=setup?0:middle?look:1
    p.headYaw=setup?.531*search-.563*worry:take?.409*waveBack:-.327*hold
    p.lookX=1.22*p.headYaw
    p.headRoll=setup?.136*search:middle?.183*find-.193*worry:move?-.16:.083
    p.headPitch=setup?-.131:take?-.112:.174*hold*(1-worry)+.129*drop
    p.stretch=1+.091*search+(middle?.19*worry:move?-.129:last?-.106*drop:.032)
    p.roll=take?.091*waveBack:move?-.098:last?.126*drop:0
    p.face=setup?'oops':middle?(t<.489?'neutral':t<.641?'smile':'scared'):
      last?(t<.5?'smile':'shock'):take?'scared':'angry'
    arm(p,-1,-.376-.041*hold,.384+.086*hold-.112*drop,.211+.066*hold,.26,'fist')
    p.left.grasp=beat(t,.015,.149,last ? .355 : .865,last ? .491 : .993)
    if(last&&t>.415&&t<.878)p.left.gesture='open'
    if(setup)arm(p,1,.401+.058*search,.529+.107*search,.124,-.703,'point')
    if(middle)arm(p,1,.399,.371+.268*worry,.188,-.512,'open')
    if(move)arm(p,1,.389,.343,.202,-.781,'open')
    if(take)arm(p,1,.418+.046*waveBack,.537+.053*waveBack,.161,-.711+.386*waveBack)
    if(last)arm(p,1,.38,.603-.237*drop,.159+.091*drop,-.732-.816*drop,'point')
    blink(p,accent(t,.31,.369,.419))
  },
  build(root){
    const tool=travelIron(root)
    const pot=assembly(root,'Kitchen luggage')
    make(pot,m=>{
      m.drum(cherry,[0,0,0],.092,.085,.109)
      m.ring(ivory,[0,.039,0],.092,.009)
      for(const s of sides)m.tube(coal,[[.087*s,.029,0],[.127*s,.031,0],[.123*s,-.004,0],[.083*s,-.007,0]],.01)
      m.ball(amber,[0,0,.094],[.014,.014,.005])
    })
    const lid=make(pot,m=>{
      m.lathe(ivory,[[0,.051],[.109,.051],[.104,.065],[.049,.087],[0,.087]])
      m.ball(coal,[0,.095,0],[.021,.019,.021])
    })
    const handle=new Vector3()
    return (a,{t,visible,move,last})=>{
      const out=last?ramp(t,.371,.609):0
      tool.position.copy(a.left)
      tool.rotation.set(-.099*(1-out),-.291,.078*(1-out))
      if(a.human){
        // Place the actual midpoint of the grip in its socket at every size.
        handle.set(-.031,.049,0).multiplyScalar(visible).applyQuaternion(tool.quaternion)
        tool.position.sub(handle)
      }else {
        tool.position.x-=.012
        tool.position.y-=.024
        tool.position.z+=.048
      }
      tool.position.x+=out*(-.067-tool.position.x)
      tool.position.y+=out*(.122-tool.position.y)
      tool.position.z+=out*(.406-tool.position.z)
      reveal(tool,visible)
      pot.position.copy(a.right)
      pot.position.y+=.062
      pot.position.z+=.064
      lid.position.y=.055*arc(t,.306,.546)+.025*arc(t,.551,.703)
      lid.rotation.z=.251*arc(t,.306,.546)
      reveal(pot,move?visible:0)
    }
  },
}

const salt:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const inspect=beat(t,.168,.347,.514,.68)
    const end=ramp(t,.526,.731)
    const shake=wave(t-.253,5.31)*beat(t,.215,.297,.583,.722)
    const found=take?ramp(t,.451,.632):1
    const myself=last?ramp(t,.289,.511):0
    p.headYaw=middle?-.316*end:take?-.237*inspect+.306*end:.194*inspect
    p.lookX=middle?-.94*end:take?-.715*inspect+.73*end:.49*inspect
    p.headPitch=.224*inspect+(move?-.153*end:last?.248*end:0)
    p.headRoll=move?.227*end:middle?.143:take?-.162*end:.07*shake
    p.stretch=1+(last?.124*(1-myself)-.128*myself:take?.1*end:move?-.119*end:.032*shake)
    p.face=setup?'oops':middle?'smug':move?'sad':take?(t<.531?'oops':'smile'):t<.427?'shock':'neutral'
    arm(p,1,.386+.05*found+.022*shake,.263+.226*found+.038*shake-.117*myself,.151,-.357,'fist')
    if(setup||move)arm(p,-1,-.289-.072*(move?end:0),.273+.062*(move?end:0),.333,-1.239)
    if(middle)arm(p,-1,-.409-.049*end,.384+.207*end,.07,-.092,'point')
    if(take)arm(p,-1,-.39-.06*end,.271+.249*end,.079,-.451,'open')
    if(last)arm(p,-1,-.324+.038*myself,.306-.041*myself,.295,-1.25,'point')
    // Uncurl only once the palm has come round the edge of the face.
    if(t<.142||t>.841)p.left.gesture='fist'
    blink(p,accent(t,.607,.659,.718))
  },
  build(root){
    const packet=saltPacket(root)
    const grains=Array.from({length:7},(_,i)=>make(root,m=>
      m.block(i%2?ivory:'#cbeaf9',[0,0,0],[.025,.025,.025],.004,[.6,.3,.72])))
    const corner=new Vector3()
    return (a,{t,visible,take,last,middle})=>{
      const shake=wave(t-.253,5.31)*beat(t,.215,.297,.583,.722)
      const pour=middle||last||take?0:beat(t,.172,.287,.564,.748)
      packet.position.copy(a.right)
      packet.position.z+=.075
      packet.rotation.set(-.141,-.197,.114+1.914*pour+.286*shake)
      reveal(packet,visible*(take?ramp(t,.421,.591):1))
      corner.set(-.049,.092,.014).applyQuaternion(packet.quaternion).add(packet.position)
      for(const [i,g] of grains.entries()){
        const v=phase(t,.308+i*.039,.531+i*.039)
        const end=a.left
        g.position.set(corner.x+(end.x-corner.x)*v+.012*(i%3),corner.y+(end.y+.037-corner.y)*v*v,
          corner.z+(end.z+.071-corner.z)*v+.091*arc(v))
        reveal(g,visible*beat(v,0,.12,.805,1)*(middle||last||take?0:1))
      }
    }
  },
}

const crumbs:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const lay=ramp(t,.158,.727)
    const down=beat(t,.129,.313,.596,.772)
    const peck=Math.abs(wave(t-.243,3.51))*down
    const track=2*lay-1
    const alarm=ramp(t,.531,.726)
    p.headYaw=setup?.443*track:move?-.479+.719*alarm:take?.505*wave(t-.096,1.37):.458*track
    p.lookX=1.4*p.headYaw
    p.headPitch=setup?.238*down:middle?.171*down+.162*peck:move?-.172:take?.052:.313*alarm
    p.pitch=.106*down
    p.headRoll=move?-.192:take?.185*down:last?.081*wave(t,3.286):0
    p.stretch=1+(middle?-.114*peck:move?-.129*alarm:last?.139*alarm:.043*down)
    p.face=setup?'smile':middle?'angry':move?'sad':take?'oops':'scared'
    arm(p,-1,-.367,.347+.035*peck,.159,-.216,'fist')
    if(setup||middle)arm(p,1,.235+.125*track,.339-.073*peck,.319,-1.802,middle?'point':'fist')
    if(move)arm(p,1,.347,.403-.093*alarm,.149,-1.298)
    if(take)arm(p,1,.457,.576,.066,-.854)
    if(last)arm(p,1,.402+.045*alarm,.349+.238*alarm,.079,-.814)
    if(t<.113||t>.845)p.right.gesture='fist'
  },
  build(root){
    const bread=breadRoll(root)
    const pieces=Array.from({length:5},(_,i)=>make(root,m=>{
      m.ball('#c25d14',[0,0,0],[.033,.022,.03])
      m.ball(i%2?amber:'#ffdb8d',[0,.013,.004],[.031,.018,.029])
    }))
    return (a,{t,setup,middle,move,take,visible})=>{
      bread.position.copy(a.left)
      bread.position.y+=.045
      bread.position.z+=.097
      bread.rotation.z=.446+.157*wave(t,1.682)
      reveal(bread,visible)
      for(const [i,o] of pieces.entries()){
        const at=(move?4-i:i)*.102+.263
        const drop=setup?phase(t,at-.06,at+.127):1
        const peck=setup?0:phase(t,at,at+.097)
        const x=(i-2)*.111,z=.391+.031*(i%2)
        o.position.set(a.right.x+(x-a.right.x)*drop,
          a.right.y*(1-drop*drop)+.027+.066*arc(peck),a.right.z+(z-a.right.z)*drop)
        o.rotation.z=.487*arc(peck)
        reveal(o,visible*(setup?ramp(drop,0,.182):1-ramp(peck,.474,1))*(middle||setup||take?1:.91))
      }
    }
  },
}

export const pawns:Section={iron,salt,crumbs}
