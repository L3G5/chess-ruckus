import { Vector3 } from 'three'
import { tau, type Clay } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, up, walnut } from '../ru-props/helpers'
import type { Build } from '../ru-sketch-props/marks-frame'
import { cross } from './headwear'

export const glass:Build=root=>{
  const cup=assembly(root,'Tumbler')
  const ice='#dbf8ff',water='#0c9cdc',foam='#88ebff'
  make(cup,m=>{
    m.drum('#aed8e6',[0,.013,0],.099,.098,.024)
    m.ring(ice,[0,.018,0],.092,.011)
    m.ring(ice,[0,.272,0],.128,.012)
    m.ring('#80cdea',[0,.251,0],.126,.006)
    // Narrow facets and a heavy foot leave the path of the water visible.
    for(let j=0;j<9;j++){
      const a=j*tau/9
      m.block(j%2?ice:'#6eb4cb',[Math.sin(a)*.111,.142,Math.cos(a)*.111],
        [j%2?.016:.009,.256,.009],.003,[.121,a,0])
    }
  })
  const drink=make(cup,m=>{
    m.drum(water,[0,.108,0],.12,.09,.216)
    m.drum(foam,[0,.216,0],.12,.119,.012)
    m.ring(ice,[0,.222,0],.105,.005)
    m.tube(ice,[[-.048,.089,.095],[-.052,.132,.101],[-.056,.191,.108]],.007,5,4)
  })
  drink.name='Water line'
  drink.position.y=.024
  const pour=make(root,m=>{
    m.drum(water,[0,.5,0],.018,.037,1,flat,9)
    m.drum(foam,[.012,.5,.013],.01,.021,1,flat,7)
  })
  pour.name='Spill'
  const splash=make(root,m=>{
    for(let j=0;j<10;j++){
      const a=j*tau/10
      const r=j%2?.173:.265
      const x=r*Math.cos(a),y=r*Math.sin(a)
      m.ball(j%3?foam:water,[x,y,.016*(j%3)],[.029,.068,.025],[0,0,a-Math.PI/2])
      m.ball(ice,[x*1.38,y*1.38,.028],.014)
    }
  })
  splash.name='Spray'
  const crown=new Vector3(),catchAt=new Vector3(),lip=new Vector3(),wet=new Vector3(),dir=new Vector3()
  return (t,a)=>{
    const spill=ramp(t,4.36,4.514)
    const catchCup=ramp(t,4.356,4.562)
    const flung=arc(t,4.282,4.562)
    const tip=beat(t,4.267,4.399,4.479,4.596)
    const rock=accent(t,4.56,4.591,4.712)
    const edge=beat(t,4.187,4.26,4.329,4.411)
    crown.set(0,cross[a.style]+.009+.021*edge,.037*tip).applyMatrix4(a.head)
    catchAt.copy(a.outside)
    catchAt.x-=.029*accent(t,4.477,4.563,4.673)
    catchAt.y-=.064
    catchAt.z+=.088
    cup.position.copy(crown).lerp(catchAt,catchCup)
    cup.position.x-=.375*flung
    cup.position.z+=.291*flung
    cup.rotation.set(.174*tip-.147*catchCup,-.168,-1.797*tip-.133*rock,'YXZ')
    drink.visible=spill<.998
    drink.scale.set(1-.194*spill,1-spill,1-.194*spill)
    lip.set(.121,.272,0).applyQuaternion(cup.quaternion).add(cup.position)
    wet.set(0,a.style==='court'?.095:.011,a.human?.223:a.style==='festival'?.329:.061).applyMatrix4(a.face)
    const hit=ramp(t,4.366,4.441),end=ramp(t,4.452,4.516)
    pour.position.copy(lip).lerp(wet,end)
    dir.copy(lip).lerp(wet,hit).sub(pour.position)
    const length=dir.length()
    pour.visible=length>.003
    pour.scale.set(1,length,1)
    pour.quaternion.setFromUnitVectors(up,dir.normalize())
    const spray=phase(t,4.408,4.788)
    splash.position.copy(wet)
    splash.position.y+=.081*arc(spray)-.312*spray*spray
    splash.position.z+=.057+.136*spray
    splash.rotation.z=.327*spray
    reveal(splash,beat(t,4.408,4.522,4.634,4.788))
  }
}

export const flower:Build=root=>{
  const pot=assembly(root,'Terracotta')
  make(pot,m=>{
    m.lathe('#bb4b25',[[0,-.104],[.094,-.104],[.126,.048],[.144,.053],
      [.144,.097],[.133,.106],[.12,.102],[.117,.081],[0,.081]])
    m.ring('#ff934c',[0,.089,0],.143,.008)
    m.ring(ivory,[0,.057,0],.142,.007)
    m.drum(walnut,[0,.088,0],.123,.113,.012)
    for(let j=0;j<9;j++){
      const a=j*tau/9
      m.ball(gold,[.111*Math.sin(a),-.013,.111*Math.cos(a)],[.014,.029,.009],[0,a,.218])
    }
    m.tube('#27893f',[[0,.088,0],[.018,.151,0],[0,.216,0]],.014)
    for(const s of sides){
      m.ball(s>0?'#68be35':'#4ca941',[s*.089,.179,.004],[.091,.044,.027],[0,0,s*.548])
      m.tube('#aadd48',[[0,.135,.015],[s*.087,.172,.032],[s*.145,.214,.013]],.006,5,4,false)
    }
  },'matte')
  const neck=assembly(pot,'Bending stem')
  neck.position.y=.215
  make(neck,m=>m.tube('#27893f',[[0,0,0],[-.024,.089,.011],[0,.181,0]],.014))
  const head=make(neck,m=>{
    for(let j=0;j<13;j++){
      const a=j*tau/13
      m.ball(j%2?'#ffe03b':amber,[Math.sin(a)*.121,Math.cos(a)*.121,0],[.039,.078,.024],[.087,0,-a])
    }
    m.ball('#a9420f',[0,0,.012],[.104,.104,.055])
    m.ball('#562c26',[0,0,.038],[.088,.088,.046])
    for(let j=0;j<10;j++){
      const a=j*tau/10
      m.ball('#cd7432',[Math.sin(a)*.062,Math.cos(a)*.062,.071],[.009,.013,.009],[0,0,-a])
    }
  },'matte')
  head.position.y=.181
  head.name='Sunflower'
  return (t,_a,b)=>{
    // Three sunsets in one sentence. The flower lags its source of shade
    // by a fraction of a beat, then nods a little deeper on the last one.
    const day=beat(t,3.088,3.235,3.279,3.365)+beat(t,3.37,3.515,3.554,3.665)+beat(t,3.674,3.815,3.874,3.983)
    const perk=accent(t,3.174,3.235,3.296)+accent(t,3.454,3.515,3.577)+accent(t,3.756,3.815,3.874)
    const sleep=1-day
    const nod=accent(t,3.309,3.365,3.421)+accent(t,3.61,3.665,3.725)+1.7*accent(t,3.913,3.983,4.126)
    pot.position.copy(b.outside)
    pot.position.y+=.034
    pot.position.z+=.116
    neck.rotation.z=.045+1.172*sleep**2.31+.051*nod-.212*perk
    neck.rotation.x=.188*sleep
    head.scale.setScalar(b.style==='festival'?.928:1)
    head.rotation.set(-.299+.497*sleep+.055*nod,-.16-.369*sleep,.201*sleep)
  }
}

function stuffed(m:Clay,bunny:boolean){
  const coat=bunny?'#fff3da':'#b85b20',soft=bunny?'#ffc6b7':'#ffbd63',thread=bunny?cherry:teal
  m.ball(coat,[0,-.037,0],[.097,.113,.082])
  m.ball(soft,[0,-.035,.041],[.069,.087,.055])
  m.ball(coat,[0,.091,.001],[.124,.116,.101])
  for(const s of sides){
    m.ball(coat,[s*.104,-.034,.008],[.045,.082,.048],[.104,0,s*.537])
    m.ball(coat,[s*.068,-.14,.039],[.057,.052,.069])
    m.ball(soft,[s*.067,-.145,.093],[.039,.039,.022])
    if(bunny){
      m.ball(coat,[s*.058,.238,0],[.045,.118,.035],[.042,0,-s*.216])
      m.ball(soft,[s*.058,.244,.026],[.023,.087,.012],[.042,0,-s*.216])
      m.ball(coal,[s*.05,.108,.092],[.012,.018,.013])
      m.ball('#fffef4',[s*.053,.115,.1],.005)
    }else{
      m.ball(coat,[s*.098,.171,-.012],.056)
      m.ball(soft,[s*.098,.171,.022],[.032,.032,.017])
      // A sleepy embroidered lid, distinctly different from the rabbit.
      m.tube(coal,[[s*.031,.113,.098],[s*.054,.101,.095],[s*.074,.11,.081]],.009,5,6)
    }
    m.ball(thread,[s*.034,.008,.08],[.041,.028,.017],[0,0,s*.298])
  }
  m.ball(thread,[0,.01,.091],.021)
  m.ball(bunny?ivory:soft,[0,.069,.095],[.054,.036,.021])
  m.ball(bunny?'#dc4c63':walnut,[0,.079,.119],[.022,.016,.011])
  m.tube(coal,[[-.017,.056,.118],[0,.051,.118],[.017,.056,.118]],.004,5,5)
}

export const toys:Build=root=>{
  const rabbit=make(root,m=>stuffed(m,true),'matte')
  const bear=make(root,m=>stuffed(m,false),'matte')
  rabbit.name='Bedtime rabbit'
  bear.name='Sleeping bear'
  return (t,a,b)=>{
    const found=ramp(t,.029,.284)
    const revealBear=ramp(t,2.104,2.421)
    const cuddle=ramp(t,5.19,5.472)
    const sway=wave(t-5.434,1.624)*cuddle
    rabbit.position.copy(a.middle)
    rabbit.position.z+=.079+.087*cuddle
    rabbit.position.y+=.014
    rabbit.rotation.set(-.093,.142,-.291*(1-found)+.112*cuddle)
    bear.position.copy(b.middle)
    bear.position.z+=.079+.071*cuddle
    bear.position.y+=.023
    bear.rotation.set(-.253,-.216,.267*(1-revealBear)-.409*cuddle+.192*sway)
    reveal(rabbit,found)
    reveal(bear,revealBear)
  }
}
