import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A hollow door gets the shy first tap. The second reaches the whole building.
const knuckle:Instrument=(hz,noise)=>clang(hz,noise,145,[
  [334,.57,.017],[505,.62,.014],[747,.69,.018],[1119,.40,.011],[2214,.23,.009],
],.15)

// The pin sticks three times on the way down. Slower scrapes go lower.
const gatePin:Instrument=(hz,noise,band)=>{
  const dust=air(hz,237,noise)
  const grit=band(dust,1230,870)
  let phase=0
  return dust.map((_,i)=>{
    const t=i/hz
    const speed=t/.237
    const flex=windowed(t,.024,.024)+.84*windowed(t,.082,.047)+.78*windowed(t,.17,.064)
    const f=(363-205*speed+67*flex+8*Math.sin(tau*34*t)+grit[i]*3)
    phase+=f*tau/hz
    const pin=Math.sin(phase)+.32*Math.sin(phase*2.01)+.37*Math.sin(phase*3)
    return flex*(pin*(.58+.42*Math.cos(tau*(42-t*66)*t))+.27*grit[i]+.28*Math.sin(phase*5))
  })
}

const heel:Instrument=(hz,noise)=>clang(hz,noise,114,[
  [183,.4,.022],[472,.41,.008],[902,.77,.009],[1756,.66,.006],[4186,.34,.003],
],.55)

// A breath of free reeds. The lower reed opens first and the smaller one
// answers just a fraction late. The short release leaves the fall alone.
const tango:Instrument=(hz,noise,band)=>{
  const out=air(hz,224,noise)
  const bellows=band(out,1220,710)
  const pitch=1+.003*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const amp=(1-Math.exp(-t*225))*Math.exp(-t*5.1)*Math.min(1,Math.max(0,(.204-t)*18))
    const reed=(f:number,lag:number)=>{
      const x=Math.max(0,t-lag)
      const p=tau*f*pitch*(x-.00018*(1-Math.exp(-x*60)))
      return Math.sin(p)+.54*Math.sin(p*2)+.41*Math.sin(p*3)+.22*Math.sin(p*4)+.16*Math.sin(p*5)+.1*Math.sin(p*6)
    }
    out[i]=amp*(reed(293.665,0)+.49*reed(294.95,.004)+.59*reed(440,.009)+.44*reed(349.23,.014)+.061*bellows[i])
  }
  return out
}

const nib:Instrument=(hz,noise,band)=>{
  const out=air(hz,112,noise)
  const fine=band(out,3660,1360),wood=band(out,1200,525)
  const grain=145+20*noise()
  let s=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.112
    const pressure=windowed(t,.013,.013)+.64*windowed(t,.056,.049)
    s+=tau/hz*(1820+930*x+175*wood[i])
    const drag=.77+.23*Math.sin(tau*grain*t*(1-.35*x))
    out[i]=(wood[i]*.13+fine[i]*.82+.17*Math.sin(s)+out[i]*.28)*pressure*drag
  }
  return out
}

// The folded stock bows under the thumb and pops open at the crease.
const cardFlip:Instrument=(hz,noise,band)=>{
  const out=air(hz,152,noise)
  const sweep=band(out,2186,1525),flap=band(out,364,160)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const bend=.39*windowed(t,.056,.05)
    const snap=windowed(t,.084,.009)+.29*windowed(t,.107,.033)
    out[i]=sweep[i]*(bend+.33*snap)+flap[i]*(.26*bend+snap)+
      Math.sin(tau*(186+527*t)*t)*(.7*snap+.32*bend)
  }
  return out
}

export const pairSounds={knuckle,gatePin,heel,tango,nib,cardFlip}
