import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { arc, beat, phase, ramp } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, mint, sky } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const leak:Build=root=>{
  const water='#39b4fa'
  const pail=make(root,m=>{
    m.lathe('#2c567a',[[0,.004],[.107,.004],[.14,.197],[.125,.195],[.109,.104],[0,.104]])
    m.drum(sky,[0,.148,0],.12,.12,.011)
    m.ring(ivory,[0,.193,0],.134,.009)
    m.ring(gold,[0,.024,0],.109,.008)
    for(const s of sides)m.ball(gold,[.135*s,.158,0],.014)
    m.tube(coal,[[-.139,.158,0],[-.118,.138,.101],[0,.126,.156],[.118,.138,.101],[.139,.158,0]],.007)
  })
  pail.position.set(.021,.001,.215)
  const drop=make(root,m=>{
    m.lathe(water,[[0,-.076],[.045,-.063],[.066,-.021],[.061,.018],[.027,.069],[0,.135]],undefined,flat,16)
    m.ball('#dcfaff',[-.029,.003,.056],[.013,.026,.007],[0,0,-.22])
  })
  const splash=Array.from({length:8},(_,i)=>make(root,m=>{
    m.ball(i%2?water:sky,[0,0,0],[.024,i%3===0?.061:.042,.024])
    m.ball('#ecf9ff',[0,.011,.018],[.006,.014,.006])
  }))
  const point=new Vector3()
  return (t,a)=>{
    const hit=t<3?.723:5.51
    const u=phase(t,hit-.422,hit)
    // Land at the top of this hat, including the actor's duck.
    point.set(0,a.style==='court'?.17:a.human?.246:.267,.075).applyMatrix4(a.head)
    drop.position.set(point.x,1.578+(point.y+.042-1.578)*u*u,point.z)
    reveal(drop,beat(t,hit-.47,hit-.36,hit-.031,hit+.027))
    const v=phase(t,hit,hit+.437)
    for(const [i,s] of splash.entries()){
      const dx=(i/7-.5)
      s.position.copy(point)
      s.position.x+=dx*(.172+1.034*v)
      s.position.z+=.053+(.479-.632*Math.abs(dx)+(i%3)*.054)*v
      s.position.y+=(.119+.037*(i%3))*arc(v)-.443*v*v
      s.rotation.z=-dx*2.04
      reveal(s,beat(v,0,.103,.576,1))
    }
  }
}

const bouquet:Build=root=>{
  const roses=[.463,2.161,2.552].map((time,i)=>{
    const flower=make(root,m=>{
      m.tube('#268053',[[-.207,0,0],[-.024,.007,0],[.099,0,0]],.011)
      m.ball('#5dc447',[-.102,.012,.036],[.067,.012,.033],[0,.621,0])
      m.ball('#159850',[-.023,.005,-.039],[.061,.016,.031],[0,-.58,0])
      m.ball('#b80934',[.137,.011,0],.053)
      for(let j=0;j<5;j++){
        const a=tau*j/5
        m.ball(i===1?'#ff5274':cherry,[.144+.039*Math.cos(a),.021,.039*Math.sin(a)],[.037,.045,.039])
      }
      m.ball('#ff9291',[.147,.056,0],[.025,.021,.025])
    })
    return {time,flower,i}
  })
  return t=>{
    for(const {time,flower,i} of roses){
      const u=phase(t,time-.166,time+.213)
      const v=phase(t,time+.213,time+.327)
      const from=i===1?-1.22:.38
      const to=[-.433,-.852,-.041][i]
      flower.position.set(from+(to-from)*u,.044+.466*arc(u)+.058*arc(v),.661-.135*u+.054*(i-1))
      flower.rotation.set(.342*arc(u),[.154,-.411,.391][i]+1.987*(1-u),
        (i===1?-1:1)*1.94*arc(u)+.115*arc(v))
      reveal(flower,ramp(t,time-.166,time-.087))
    }
  }
}

const market:Build=root=>{
  const red=assembly(root,'Delivery included')
  make(red,m=>{
    m.ball(cherry,[0,0,0],[.116,.101,.11])
    m.ball('#ff6f40',[-.046,.038,.092],[.018,.021,.006],[0,-.34,.41])
    for(let i=0;i<5;i++){
      const a=tau*i/5
      m.ball('#13804d',[.039*Math.sin(a),.097,.039*Math.cos(a)],[.018,.01,.053],[.143,a,0])
    }
    m.tube(mint,[[0,.086,0],[.004,.121,0],[.036,.143,.007]],.011)
    m.ball('#3e962d',[.061,.157,.008],[.047,.011,.031],[0,0,.463])
    m.ball(amber,[0,-.096,0],.011)
  })
  return t=>{
    // A stray tomato bounces towards the seller. The answer sends it back.
    const enter=phase(t,4.182,4.536)
    const roll=phase(t,4.536,5.071)
    const returnTrip=ramp(t,5.071,5.832)
    const x=-1.153+.694*enter+.761*roll-.906*returnTrip
    const y=.109+.71*(1-enter*enter)+.204*arc(roll)+.102*arc(returnTrip)
    red.position.set(x,y,.478)
    red.rotation.z=-(x+.604)/.142
    red.rotation.y=-.291
    reveal(red,ramp(t,4.182,4.259))
  }
}

export const arrivals:Book={
  'roof-leak':leak,
  'curtain-call':bouquet,
  'market-day':market,
}
