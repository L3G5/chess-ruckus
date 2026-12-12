import { Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal } from '../ru-props/helpers'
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
    p.headYaw=setup?.704*search-.732*worry:take?.46*waveBack:-.397*hold
    p.headRoll=setup?.136*search:middle?.183*find-.193*worry:move?-.16:.083
    p.headPitch=setup?-.131:take?-.112:.303*hold*(1-worry)+.283*drop
    p.stretch=1+.091*search+(middle?.19*worry:move?-.129:last?-.167*drop:.032)
    p.roll=take?.091*waveBack:move?-.098:last?.126*drop:0
    p.face=setup?'oops':middle?(t<.489?'neutral':t<.641?'smile':'scared'):
      last?(t<.5?'smile':'shock'):take?'scared':'angry'
    arm(p,-1,-.261+.087*hold,.435+.104*hold-.121*drop,.189+.081*hold,.26,'fist')
    p.left.grasp=beat(t,.015,.149,last ? .355 : .865,last ? .491 : .993)
    if(last&&t>.415)p.left.gesture='open'
    if(setup)arm(p,1,.31,.551+.113*search,.178,-.654,'point')
    if(middle)arm(p,1,.176,.401+.272*worry,.234,-.259,'open')
    if(move)arm(p,1,.207,.376,.207,-.62,'open')
    if(take)arm(p,1,.291+.063*waveBack,.581+.059*waveBack,.173,-.42+.418*waveBack)
    if(last)arm(p,1,.191,.654-.252*drop,.185+.09*drop,-.513-.957*drop,'point')
    blink(p,accent(t,.31,.369,.419))
  },
  build(root){
    const tool=assembly(root,'Did I leave it on?')
    make(tool,m=>{
      m.lathe('#5c6677',[[0,-.118],[.142,-.118],[.155,-.102],[.151,-.084],[0,-.084]],undefined,flat,20,[1,1,.61])
      m.lathe(teal,[[0,-.086],[.15,-.086],[.139,-.069],[.096,-.017],[0,-.017]],undefined,flat,20,[1,1,.61])
      m.block(teal,[-.076,-.048,0],[.108,.093,.103],.018)
      m.tube('#f4c168',[[-.103,-.034,0],[-.088,.043,0],[.019,.051,0],[.071,-.043,0]],.023)
      m.tube(coal,[[-.114,-.044,-.004],[-.167,-.03,-.002],[-.166,-.084,.027]],.011)
      m.drum(cherry,[.035,-.014,0],.036,.039,.025)
      m.ring(gold,[.035,-.004,0],.032,.005)
      m.ball(cherry,[-.081,-.041,.057],[.014,.012,.007])
    })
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
    p.headYaw=middle?-.743*end:take?-.421*inspect+.456*end:.21*inspect
    p.headPitch=.224*inspect+(move?-.153*end:last?.248*end:0)
    p.headRoll=move?.227*end:middle?.143:take?-.162*end:.07*shake
    p.stretch=1+(last?.124*(1-myself)-.128*myself:take?.1*end:move?-.119*end:.032*shake)
    p.face=setup?'oops':middle?'smug':move?'sad':take?(t<.531?'oops':'smile'):t<.427?'shock':'neutral'
    arm(p,1,.318-.027*found+.027*shake,.263+.283*found+.043*shake-.176*myself,.195,-.357,'fist')
    if(setup||move)arm(p,-1,-.11-.145*(move?end:0),.348+.16*(move?end:0),.237,-.725)
    if(middle)arm(p,-1,-.282-.062*end,.426+.218*end,.135,1.131,'point')
    if(take)arm(p,-1,-.241,.294+.299*end,.167,.617,'open')
    if(last)arm(p,-1,-.167+.084*myself,.466-.021*myself,.213,-.871,'point')
    blink(p,accent(t,.607,.659,.718))
  },
  build(root){
    const packet=make(root,m=>{
      m.block('#f5f2dd',[0,0,0],[.137,.161,.076],.014)
      m.block('#2155af',[0,-.014,.038],[.14,.081,.019],.005)
      m.block('#2176cf',[0,-.078,0],[.151,.028,.078],.007)
      m.block('#b6dff1',[0,.094,.003],[.151,.039,.018],.005,[.463,0,0])
      m.block(ivory,[0,-.016,.052],[.04,.04,.011],.003,[0,0,.785])
    },'matte')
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
          corner.z+(end.z+.071-corner.z)*v)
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
    p.headYaw=setup?.443*track:move?-.479+.719*alarm:take?.859*wave(t-.096,1.37):.649*track
    p.headPitch=setup?.238*down:middle?.171*down+.162*peck:move?-.172:take?.052:.313*alarm
    p.pitch=.106*down
    p.headRoll=move?-.192:take?.185*down:last?.081*wave(t,3.286):0
    p.stretch=1+(middle?-.114*peck:move?-.129*alarm:last?.139*alarm:.043*down)
    p.face=setup?'smile':middle?'angry':move?'sad':take?'oops':'scared'
    arm(p,-1,-.184,.416+.034*peck,.204,-.216,'fist')
    if(setup||middle)arm(p,1,.119+.147*track,.427-.096*peck,.267,-1.802,middle?'point':'fist')
    if(move)arm(p,1,.269,.427-.094*alarm,.154,-1.298)
    if(take)arm(p,1,.139,.699,.145,.849)
    if(last)arm(p,1,.292,.389+.258*alarm,.097,-.622)
  },
  build(root){
    const bread=make(root,m=>{
      m.ball('#b5521d',[0,0,0],[.112,.085,.082])
      m.ball('#f6c96b',[.019,.004,.045],[.095,.071,.052])
      for(let i=-1;i<=1;i++)m.ball('#ad5523',[.048*i,.016,.096],[.009,.037,.006],[0,0,-.343])
    })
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
