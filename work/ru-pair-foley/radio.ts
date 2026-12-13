import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The halo is a bent brass hoop. The low split modes close together
// when the two elbows stop it. The glint above the crown can ring on.
const haloClasp:Instrument=(hz,noise)=>{
  const tap=clang(hz,noise,226,[
    [129,.73,.021],[328,.62,.026],[393,.82,.033],[711,.47,.033],[3207,.31,.013],
  ],.52)
  let a=0
  for(let i=0;i<tap.length;i++){
    const t=i/hz
    a+=tau*(537+166*Math.exp(-t*38)+26*Math.sin(t*129)*Math.exp(-t*19))/hz
    const bend=Math.sin(a)+.87*Math.sin(a*1.037)+.38*Math.sin(a*2.67)
    tap[i]+=bend*.69*Math.exp(-t*19)
  }
  return tap
}

// A quiet sibilant and the same breath projected through a brass bell.
// The vowel cuts off as a glove seals the opening.
const secret:Instrument=(hz,noise,band)=>{
  const breath=air(hz,208,noise)
  const consonant=band(breath,3950,1610)
  const throat=band(breath,925,335)
  return breath.map((_,i)=>{
    const t=i/hz
    const hush=.84*windowed(t,.046,.046)+.63*windowed(t,.14,.064)
    return hush*(.82*consonant[i]+.48*throat[i])
  })
}
const broadcast:Instrument=(hz,noise,band)=>{
  const breath=air(hz,128,noise)
  const edge=band(breath,2059,715)
  const click=band(breath,1195,184)
  let phase=0
  const start=241+12*noise()
  for(let i=0;i<breath.length;i++){
    const t=i/hz
    phase+=tau*(start+79*Math.exp(-t*35)-110*t)/hz
    const syllable=Math.min(1,t*102)*Math.max(0,Math.min(1,(.12-t)*69))
    const note=.61*Math.sin(phase)+Math.sin(phase*3)+.43*Math.sin(phase*6)
    breath[i]=syllable*(Math.tanh(note+.31*edge[i])*(.54+.37*Math.exp(-t*38))+.23*click[i])
  }
  return breath
}
const hornStop:Instrument=(hz,noise)=>{
  const hand=clang(hz,noise,137,[
    [129,.83,.026],[228,.97,.014],[316,.83,.027],[624,.32,.016],[1710,.42,.005],
  ],.59)
  let p=0
  return hand.map((x,i)=>{
    const t=i/hz
    p+=tau*(420-267*Math.min(1,t/.067))/hz
    return x+(Math.sin(p)+.37*Math.sin(2*p))*.75*Math.exp(-t*24)
  })
}

// Two short valve sounds inside the same chest. The little pump starts
// lower than the second beat, leaving room above it for the tubing.
const tenant:Instrument=(hz,noise,band)=>{
  const airColumn=air(hz,162,noise)
  const muffled=band(airColumn,216,182)
  const valve=band(airColumn,562,296)
  let p=0
  for(let i=0;i<airColumn.length;i++){
    const t=i/hz,dt=t-.081
    p+=tau*(97+64*Math.exp(-t*60)+45*Math.exp(-Math.abs(dt)*55))/hz
    const pair=Math.exp(-t*36)+(dt<0?0:.57*Math.exp(-dt*49))
    const hollow=Math.sin(p)+.53*Math.sin(2*p)+.42*Math.sin(3*p)
    airColumn[i]=pair*(hollow+.26*muffled[i])+.39*windowed(t,.016,.016)*valve[i]
  }
  return airColumn
}
const stethoPop:Instrument=(hz,noise)=>{
  const stop=clang(hz,noise,122,[[516,.33,.011],[1826,.27,.015],[2533,.23,.006]],.31)
  let p=0
  for(let i=0;i<stop.length;i++){
    const t=i/hz
    p+=tau*(238+568*(1-Math.exp(-t*60)))/hz
    stop[i]+=Math.sin(p)*Math.min(1,t*120)*Math.exp(-t*32)
  }
  return stop
}

// A theatre switch snaps into its second notch and the filament sings.
const footlight:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,201,[
    [174,.6,.009],[408,.67,.011],[1283,.49,.013],[2154,.32,.02],[3034,.32,.004],
  ],.57)
  const click=clang(hz,noise,70,[[378,.5,.009],[588,.68,.014],[796,.53,.019]],.21)
  const lag=Math.round(.026*hz)
  for(let i=lag;i<out.length;i++){
    const t=(i-lag)/hz
    const glow=.34*Math.sin(tau*200*t)+.31*Math.sin(tau*400*t)+.17*Math.sin(tau*2400*t)
    out[i]+=glow*Math.exp(-t*12)+(click[i-lag]??0)
  }
  return out
}
const exitChime:Instrument=(hz,noise)=>{
  const signal=clang(hz,noise,233,[
    [734,.71,.074],[738,.33,.069],[1465,.53,.063],[2150,.47,.043],[2935,.24,.013],
  ],.22)
  const second=clang(hz,noise,143,[[490,.69,.058],[980,.46,.057],[1852,.25,.028]],.18)
  const lag=Math.round(.081*hz)
  second.forEach((v,i)=>{signal[i+lag]+=v*.71})
  return signal
}

// The bubble rushes to the far end of the level. Three shrinking
// air pockets pop, each slightly higher and closer to the next.
const levelBubble:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(hz*.173))
  for(const [delay,pitch,volume] of [[0,459,1],[.061,623,.77],[.104,809,.62]]){
    const lag=Math.round(hz*delay)
    let a=0
    for(let i=lag;i<out.length;i++){
      const t=(i-lag)/hz
      a+=tau*(pitch+158*(1-Math.exp(-t*53))+5*noise())/hz
      out[i]+=volume*Math.min(1,t*277)*Math.exp(-t*63)*(Math.sin(a)+.18*Math.sin(2.04*a))
    }
  }
  return out
}
const floorFalls:Instrument=(hz,noise,band)=>{
  const stones=clang(hz,noise,226,[
    [87,.53,.052],[166,.94,.045],[217,.66,.036],[362,.73,.051],[511,.62,.029],
  ],.21)
  const grit=band(air(hz,226,noise),1243,1080)
  return stones.map((x,i)=>{
    const t=i/hz
    const rumble=windowed(t,.022,.022)+.63*windowed(t,.075,.022)+.36*windowed(t,.15,.048)
    return x+.46*grit[i]*rumble
  })
}

// A driving-school indicator. The clockwork relay rocks between two
// positions, and each tick rings through the hollow steering column.
const indicator:Instrument=(hz,noise)=>{
  const column=clang(hz,noise,89,[
    [213,.89,.009],[656,.57,.016],[1161,.55,.01],[2163,.38,.01],[3239,.33,.006],
  ],.59)
  const stop=clang(hz,noise,42,[[367,.58,.012],[853,.39,.008],[1102,.23,.011]],.39)
  const lag=Math.round(hz*.019)
  stop.forEach((x,i)=>{column[i+lag]+=x*.83})
  return column
}

// A breath through a bulb horn loses pressure when the driver lets go.
const toot:Instrument=(hz,noise,band)=>{
  const wind=air(hz,222,noise)
  const hiss=band(wind,2850,1644)
  const tune=371+5*noise()
  let a=0,b=0
  for(let i=0;i<wind.length;i++){
    const t=i/hz
    const squeeze=Math.min(1,t*55)*Math.max(0,Math.min(1,(.201-t)*9))
    const p=tune-107*Math.exp(-t*116)-125*(1-squeeze)**2+4*Math.sin(73*t)
    a+=tau*p/hz
    b+=tau*(1.497*p+2.6)/hz
    const tone=Math.sin(a)+.73*Math.sin(b)+.45*Math.sin(2*a)+.38*Math.sin(3*b)+.25*Math.sin(7*a)
    wind[i]=squeeze*(.095*hiss[i]+Math.tanh(tone)*(1-.33*t/.222))
  }
  return wind
}

const freewheel:Instrument=(hz,noise,band)=>{
  const out=air(hz,216,noise)
  const rubber=band(out,1002,766)
  const catchPin=clang(hz,noise,29,[[437,.43,.009],[1105,.74,.013],[1657,.41,.007]],.38)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=.113*rubber[i]*(1-t/.216)
  }
  for(const [i,start] of [0,.017,.039,.071,.118,.183].entries()){
    const lag=Math.round(start*hz)
    catchPin.forEach((x,j)=>{out[j+lag]+=x*(1-.117*i)})
  }
  return out
}

export const radioSounds={indicator,toot,freewheel,haloClasp,secret,broadcast,hornStop,tenant,stethoPop,footlight,exitChime,levelBubble,floorFalls}
