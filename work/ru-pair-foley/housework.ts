import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The muscle pops the cuff open, then the cufflink lands against the
// sleeve. The queen can match the tower's show of strength after the mop.
const popCuff:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,177,[[348,.47,.029],[1143,.42,.047],[2240,.27,.034]],.3)
  const cloth=band(air(hz,177,noise),1232,674)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=.54*cloth[i]*windowed(t,.05,.045)+.35*Math.sin(tau*t*(640-2465*t))*windowed(t,.054,.046)
  }
  return out
}

// A stack of blocks starts to vibrate from the top down. Only one
// effort, which makes the lift sound embarrassingly easy.
const towerHeave:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,222,[[153,.63,.076],[358,.33,.073],[687,.34,.027]],.2)
  for(const [n,f] of [1376,849,611,396].entries()){
    const grit=clang(hz,noise,110,[[f,.43,.035],[1.73*f,.26,.019]],.31)
    const at=Math.round((.009+.023*n+noise()*.003)*hz)
    for(let i=0;i<grit.length;i++)out[at+i]+=grit[i]
  }
  return out
}

// Reverse pressure at the end of a sweep. The fibres bunch up together
// on a wet tile and the rubber ferrule keeps squeaking as they part.
const mopSwish:Instrument=(hz,noise,band)=>{
  const out=air(hz,216,noise)
  const water=band(out,2940,1925),yarn=band(out,781,474)
  let drag=0
  const curve=noise()*22
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const push=windowed(t,.092,.092),release=windowed(t,.129,.084)
    drag+=tau*(316+curve+push*67+316*release*release+26*Math.sin(t*176))/hz
    out[i]=(.54*water[i]+.64*yarn[i])*Math.pow(push,.81)+
      (.4*Math.sin(drag)+.095*Math.sin(2*drag))*release
  }
  return out
}

// Short pops run from the puddle towards the heel.
const suds:Instrument=(hz,noise)=>{
  const out=air(hz,211,noise)
  for(let i=0;i<out.length;i++)out[i]*=.1
  let at=0
  for(let j=0;j<5;j++){
    const base=437+169*j+noise()*88
    const width=.058-.005*j
    const level=.82-.073*j
    for(let k=0;k<width*hz;k++){
      const t=k/hz
      out[at+k]+=level*Math.sin(tau*base*t*(.76+6*t))*Math.exp(-76*t)
    }
    at+=Math.round((.036+.011*noise())*hz)
  }
  return out
}

const soapSkid:Instrument=(hz,noise,band)=>{
  const out=air(hz,224,noise),wet=band(out,2412,1348)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const skid=windowed(t,.075,.075)
    const tune=.36+.64*windowed(t,.096,.117)
    phase+=tau*(314+549*skid+39*Math.sin(141*t))/hz
    out[i]=skid*(.2*wet[i]+.42*Math.sin(phase)+.13*Math.sin(2.08*phase))*tune+
      .48*windowed(t,.142,.074)*wet[i]
  }
  return out
}
export const houseworkSounds={popCuff,towerHeave,mopSwish,suds,soapSkid}
