import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// One paper heart opens the next. Uneven little creases go up a scale.
const loveNotes:Instrument=(hz,noise,band)=>{
  const paper=air(hz,216,noise)
  const out=band(paper,1963,957)
  for(let i=0;i<out.length;i++)out[i]*=.22*windowed(i/hz,.099,.096)
  for(const [j,at] of [0,.039,.071,.092,.107].entries()){
    const start=Math.round((at+.001*(1+noise()))*hz)
    const f=[587,698,784,880,1174][j]
    const leaf=clang(hz,noise,103,[[f,.31,.033],[2.09*f,.23,.014],[3.33*f,.12,.009]],.31)
    for(let i=0;i<leaf.length;i++)out[start+i]+=leaf[i]
  }
  return out
}

const noteSnap:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,149,[[393,.41,.031],[793,.33,.022]],.44)
  const crack=band(air(hz,149,noise),2341,1268)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=(.92*windowed(t,.009,.008)+.58*windowed(t,.026,.015))*crack[i]
  }
  return out
}

// A heel catches the floor. A jewel in the mask answers a loose crown.
const silkToe:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,164,[[357,.51,.014],[957,.39,.009],[2217,.26,.017]],.33)
  const fabric=band(air(hz,164,noise),1783,661)
  for(let i=0;i<out.length;i++)out[i]+=.48*windowed(i/hz,.068,.066)*fabric[i]
  return out
}
const maskBead:Instrument=(hz,noise)=>clang(hz,noise,191,[
  [846,.15,.023],[2454,.23,.079],[3092,.216,.071],[3798,.264,.035],
],.16)
const crownSpring:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,230,[[732,.21,.019],[1851,.24,.107],[2477,.213,.06]],.18)
  let slide=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    slide+=tau*(243+736*Math.min(.95,t/.103)+126*Math.sin(113*t)*Math.exp(-12*t))/hz
    out[i]+=.38*Math.sin(slide)*windowed(t,.083,.076)
  }
  return out
}

// A snap of the fan, then a puff of air escaping a tasselled cushion.
const fanLace:Instrument=(hz,noise,band)=>{
  const out=air(hz,175,noise)
  const ruffle=band(out,1373,962)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=(.75*ruffle[i]+.17*out[i])*windowed(t,.069,.069)
  }
  for(const [j,mark] of [.018,.044,.068,.089,.106].entries()){
    const at=Math.round(mark*hz)
    const rib=clang(hz,noise,54,[[718+j*92,.34,.009],[2899,.21,.015]],.24)
    for(let i=0;i<rib.length;i++)out[i+at]+=rib[i]
  }
  return out
}
const cushionPuff:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,222,[[138,.44,.033],[364,.31,.029],[788,.14,.016]],.114)
  const puff=band(air(hz,222,noise),842,477)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=puff[i]*(.78*windowed(t,.049,.047)+.41*windowed(t,.128,.077))
  }
  return out
}
export const queenStorySounds={loveNotes,noteSnap,silkToe,maskBead,crownSpring,fanLace,cushionPuff}
