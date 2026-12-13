import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A hard lump breaks between two teeth. The crumbs then hit the board
// randomly in a much thinner, brighter shower than the first crunch.
const sugarBite:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,177,[[379,1,.016],[714,.62,.011],[1339,.27,.007]],.39)
  const grit=band(air(hz,177,noise),2710,1640)
  for(let j=0;j<29;j++){
    const v=j/29
    const start=Math.floor((.005+v*v*.135+.006*Math.abs(noise()))*hz)
    const rate=1823+846*noise()+v*1407
    for(let i=start;i<Math.min(out.length,start+.019*hz);i++){
      const t=(i-start)/hz
      out[i]+=(.9-v*.69)*(.56*grit[i]+.29*Math.sin(tau*rate*t))*Math.exp(-264*t)
    }
  }
  return out
}

// At full stretch the small loops of yarn snap against one another.
// The final harmonics climb in pitch then stop dead.
const mittenPull:Instrument=(hz,noise,band)=>{
  const out=air(hz,230,noise)
  const rub=band(out,1295,489)
  let phase=0
  const base=177+12*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=Math.min(1,t/.202),tension=.41+.59*x
    const rasp=Math.sin(tau*(32*t+95*t*t))
    phase+=tau*(base+546*x*x+17*rasp)/hz
    const tone=Math.sin(phase)+.65*Math.sin(phase*2.03)+.3*Math.sin(phase*4)
    out[i]=(tone*(.55+.45*rasp)+.21*rub[i])*tension*Math.min(x*6,1)*Math.min(1,(.231-t)*32)
  }
  return out
}

// A ridiculous double pulse in the swollen thumb. The second octave is
// quieter. Its small extra wobble comes from a slipping plaster.
const soreThumb:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(.235*hz))
  for(const [j,at] of [0,.108].entries()){
    const low=159+noise()*6
    const start=Math.round(at*hz)
    for(let i=start;i<out.length;i++){
      const t=(i-start)/hz
      const phase=tau*((1+j)*low*t+.94*(1-Math.exp(-46*t)))+.28*Math.sin(t*153)
      out[i]+=(Math.sin(phase)+.45*Math.sin(2*phase))*Math.min(t*274,1)*Math.exp(-29*t)*(j?.65:1)
    }
  }
  return out
}

// The winding pawl speeds up in the middle of the turn, then the last
// tooth stops on the heavy shoulder. One half turn per sound.
const windKey:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(.215*hz))
  for(const [j,at] of [0,.037,.064,.088,.112,.146].entries()){
    const tick=clang(hz,noise,67,[[522,.6,.023],[1703,.68,.012],[3327,.63,.011]],.48)
    const start=Math.round(at*hz)
    for(let i=0;i<tick.length;i++)out[start+i]+=tick[i]*(j===5?1:.33+.04*j)
  }
  return out
}

const alarmDome:Instrument=(hz,noise)=>clang(hz,noise,240,[
  [757,.58,.073],[1520,.93,.094],[1532,.4,.084],[2192,.46,.046],[3621,.34,.037],[4552,.31,.01]
],.51)

// A hammer clatters between two bells. Stop with one light rebound.
const clapper:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(.238*hz))
  for(const [j,at] of [0,.03,.057,.086,.115,.144,.179].entries()){
    const tone=j%2?1521:1194
    const ring=clang(hz,noise,55,[[373,.24,.012],[tone,.68,.019],[tone*2.42,.32,.009]],.57)
    const start=Math.round(at*hz)
    for(let i=0;i<ring.length;i++)out[i+start]+=ring[i]*(j===6?.18:1-j*.069)
  }
  return out
}

// The folding stand opens in a series of metallic squeaks. The two arms
// strike the underside of the board at different times.
const jackRise:Instrument=(hz,noise,band)=>{
  const out=air(hz,210,noise)
  const dust=band(out,1388,772)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,k=windowed(t,.105,.105)
    const friction=.56+.44*Math.cos(tau*(47*t-83*t*t))
    phase+=tau*(335+1094*t+271*k+13*friction+1.6*dust[i])/hz
    out[i]=k*friction*(.54*Math.sin(phase)+.28*Math.sin(phase*2.73)+.24*dust[i])
  }
  for(const at of [.113,.143]){
    const start=Math.round(at*hz)
    const end=clang(hz,noise,65,[[207,.53,.024],[981,.42,.008],[2783,.44,.005]],.52)
    for(let i=0;i<end.length;i++)out[start+i]+=end[i]
  }
  return out
}

// Felt pad on the rook's head, followed by a hollow rattle down the post.
const gaugeThud:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,209,[
    [109,.8,.036],[172,.72,.029],[366,.88,.028],[714,.37,.011],[1184,.26,.006],
  ],.39)
  for(const [j,at] of [.015,.044,.062,.088].entries()){
    const rattle=clang(hz,noise,104,[[267,.72,.018],[978,.43,.021],[2280,.52,.012]],.31)
    const start=Math.round(at*hz)
    for(let i=0;i<rattle.length;i++)out[i+start]+=rattle[i]*(.64-j*.13)
  }
  return out
}

export const fairSounds={sugarBite,mittenPull,soreThumb,windKey,alarmDome,clapper,jackRise,gaugeThud}
