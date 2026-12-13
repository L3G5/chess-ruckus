import {Vector3} from 'three'
import {TAU,accent,arc,beat,opposite,phase,ramp,wave} from '../choreography/motion'
import {ink,make,reveal,sides,type Builder} from '../props/frame'
import {assembly,ivory} from '../ru-props/helpers'
import {breadRoll,saltPacket,travelIron} from '../ru-serial-acting/luggage'
import {pourSalt,shakeSalt,steamPulse,steal,tug} from './pawns'

export const iron:Builder=root=>{
  const tool=travelIron(root)
  tool.children[0].name='Steam iron'
  const plume=Array.from({length:4},(_,i)=>{
    const puff=make(root,m=>{
      m.ball(i%2?'#a7d9ef':'#eaf3fa',[0,0,0],[.081,.054,.064])
      m.ball('#effbff',[.025,.032,.003],[.056,.055,.052])
      m.ball('#f5ffff',[-.033,.026,.016],[.048,.035,.046])
    })
    puff.name='Puff '+i
    return puff
  })
  const grip=new Vector3()
  return c=>{
    const {t,s}=c
    const size=beat(t,.062,.178,.87,.959)
    const thrust=steamPulse(t)
    // Anchor the handle to the fingers. Mirror in the short axis to aim
    // away from the body, so the little plume always clears the sleeve.
    tool.rotation.set(-.482,-.123*s,s*(.079+.271*thrust))
    reveal(tool,size*1.124)
    tool.scale.x*=s
    grip.set(-.031,.049,0).multiply(tool.scale).applyQuaternion(tool.quaternion)
    tool.position.copy(c.palm(s)).sub(grip)
    tool.position.z+=.044+.016*size
    for(const [i,puff] of plume.entries()){
      const big=t>.443
      const u=phase(t,(big?.482:.258)+.043*i,(big?.716:.403)+.043*i)
      // The first burst deliberately stops after two puffs.
      const amount=big?1:i<2?.64:0
      reveal(puff,amount*beat(u,0,.248,.618,1))
      puff.position.set(.134,-.078,0).multiply(tool.scale).applyQuaternion(tool.quaternion).add(tool.position)
      puff.position.x+=s*(.023+.123*u+.061*arc(u))
      puff.position.y+=(.384+.043*i)*u*u
      puff.position.z+=.051*i+.144*u
    }
  }
}

export const packet:Builder=root=>{
  const pack=saltPacket(root)
  pack.name='Packet of salt'
  const grains=Array.from({length:9},(_,i)=>{
    const grain=make(root,m=>m.block(i%2?ivory:'#c9f6ff',[0,0,0],[.044,.046,.044],.005))
    grain.name='Crystal '+i
    return grain
  })
  const end=new Vector3(),start=new Vector3()
  return c=>{
    const {s,t}=c
    const amount=beat(t,.039,.168,.821,.949)
    const pour=pourSalt(t),shake=shakeSalt(t)
    reveal(pack,amount*1.22)
    pack.rotation.set(-.17,-.14*s,s*(.171+2.153*pour+.283*shake))
    pack.position.copy(c.palm(s,0,0))
    pack.position.z+=.105
    start.set(-.044*s,.091,.004).multiplyScalar(pack.scale.x).applyQuaternion(pack.quaternion).add(pack.position)
    for(const [i,g] of grains.entries()){
      const at=.252+i*.029
      c.palm(opposite(s),.028+(Math.floor(i/3)-1)*.041,.093+.027*(i%2),end,(i%3-1)*.046)
      const u=phase(t,at,at+.167)
      const spill=ramp(t,.682+.006*i,.831+.006*i)
      g.position.lerpVectors(start,end,u)
      g.position.x+=s*.069*spill
      g.position.y+=.047*arc(u)-.263*spill
      g.position.z+=.086*arc(u)+.128*spill
      g.rotation.set(.77,TAU*u+i,.342+.821*i)
      reveal(g,amount*beat(t,at,at+.039,.695+.005*i,.826+.006*i))
    }
  }
}

export const pigeon:Builder=root=>{
  const loaf=breadRoll(root)
  loaf.name='Bread roll'
  // The pivot is the tip of the beak. A head bob before contact becomes
  // the handle that lifts the loaf cleanly off the pawn's hand.
  const bird=assembly(root,'Commuter pigeon')
  const body=make(bird,m=>{
    m.ball('#8eabc3',[.176,.126,0],[.128,.106,.081],[0,0,.35])
    m.ball('#426987',[.116,.122,0],[.071,.079,.066],[0,0,-.38])
    m.ball('#167770',[.108,.116,0],[.067,.057,.069])
    m.ball('#735071',[.115,.124,0],[.043,.041,.071])
    m.ball('#435470',[.068,.102,0],[.065,.066,.065])
    m.ball('#2d2e46',[.265,.143,0],[.121,.024,.067],[0,0,.442])
    m.drum('#d18523',[.022,.035,0],.026,.003,.083,[0,0,-.56],10)
    m.ball('#ede2d2',[.026,.06,0],[.022,.015,.027])
    for(const s of sides){
      m.ball('#f8ac40',[.04,.105,.056*s],.019)
      m.ball(ink,[.038,.104,.068*s],.012)
      m.tube('#a84242',[[.166,.057,.038*s],[.17,.023,.038*s],[.196,.014,.041*s]],.008,4,6)
    }
  },'matte')
  body.name='Pigeon'
  const wings=sides.map((s,i)=>{
    const wing=make(bird,m=>{
      m.ball('#657995',[.021,0,s*.083],[.093,.037,.127])
      m.ball('#34425e',[.029,0,s*.138],[.085,.034,.051])
      for(let j=0;j<4;j++)m.ball(j%2?'#8eabc3':'#667992',
        [.028+.037*j,.006,s*(.198-.018*j)],[.027,.019,.111-.012*j],[0,s*.367,0])
    },'matte')
    wing.name='Wing '+i
    wing.position.set(.146,.161,s*.039)
    return wing
  })
  return c=>{
    const {t,s}=c
    const show=beat(t,.041,.174,.779,.892)
    const grab=steal(t),pull=tug(t)
    const away=ramp(t,.668,.921)
    const up=beat(t,.158,.322,.797,.914)
    const peck=accent(t,.274,.329,.384)
    const take=ramp(t,.349,.441)
    const flap=wave(t-.14,5.78)
    reveal(loaf,show)
    loaf.position.copy(c.palm(s,.084,.062))
    loaf.position.y+=.351*away+.043*pull
    loaf.position.x+=s*(.019+.037*grab+.164*away)
    loaf.rotation.set(.143,0,s*(.421-.347*grab+.216*wave(t,1.36)))
    bird.position.copy(loaf.position)
    bird.position.x+=s*(.018+.081*(1-take))
    bird.position.y+=.073+(1-take)*(.283+.077*flap-.239*peck)
    bird.position.z+=.047
    bird.rotation.set(.026*flap,-s*.264,s*(.534-.511*grab-.253*peck+.216*pull),'YXZ')
    reveal(bird,up*.91)
    bird.scale.x*=s
    for(const [i,w] of wings.entries())w.rotation.x=-sides[i]*(.396+.773*flap)
  }
}
