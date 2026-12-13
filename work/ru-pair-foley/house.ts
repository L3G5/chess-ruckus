import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// On air. A plastic switch bottoms out, followed by the sprung capsule.
// The same capsule is suddenly very close when the bishop covers it.
const micSwitch:Instrument=(hz,noise)=>clang(hz,noise,102,[
  [457,.37,.01],[667,.51,.018],[1350,.72,.011],[2810,.51,.007],[4830,.32,.004],
],.48)

const micCover:Instrument=(hz,noise,band)=>{
  const out=air(hz,167,noise)
  const palm=band(out,186,131),wool=band(out,950,727)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    phase+=tau*(119+146*Math.exp(-47*t))/hz
    out[i]=.39*wool[i]*windowed(t,.016,.015)+
      (.73*Math.sin(phase)+.42*palm[i])*Math.exp(-20*t)+.28*palm[i]*windowed(t,.077,.043)
  }
  return out
}

// The brass screw on a folding metre sticks for the first fraction of
// each turn. The leaves meet with two separate lacquer-on-lacquer taps.
const ruleJoint:Instrument=(hz,noise,band)=>{
  const out=air(hz,131,noise)
  const rasp=band(out,2207,867),squeak=.97+.06*noise()
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const x=t/.131
    const pressure=windowed(t,.035,.035)+.69*windowed(t,.093,.033)
    phase+=tau*(1020-550*x+78*Math.sin(156*t)+25*rasp[i])*squeak/hz
    out[i]=pressure*(.4*rasp[i]+Math.sin(phase)+.65*Math.sin(2*phase))*(.78+.22*Math.sin(381*t))
  }
  return out
}

const ruleSnap:Instrument=(hz,noise)=>{
  const wood=clang(hz,noise,147,[
    [376,.57,.018],[651,.79,.027],[1710,.45,.019],[3022,.42,.008],
  ],.41)
  const pin=clang(hz,noise,108,[[823,.63,.016],[1924,.72,.012],[4045,.52,.007]],.31)
  const lag=Math.round(.016*hz)
  pin.forEach((x,i)=>wood[i+lag]+=.87*x)
  return wood
}

// The audience hears the balcony joints give way before the whole
// gallery comes down. The high overtone drags behind the fundamental.
const balconyCreak:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise)
  const rasp=band(out,829,534)
  let p=0,q=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.239
    const grip=.83*windowed(t,.039,.036)+windowed(t,.103,.042)+.74*windowed(t,.18,.069)
    const f=408-202*x+17*Math.sin(86*t)+9*rasp[i]
    p+=tau*f/hz
    q+=tau*(2.42*f+20*x)/hz
    out[i]=grip*(.27*rasp[i]+Math.sin(p)+.42*Math.sin(q)+.17*Math.sin(5*p))*(.8+.2*Math.sin(p/6.9))
  }
  return out
}

const galleryDrop:Instrument=(hz,noise,band)=>{
  const beams=clang(hz,noise,239,[
    [88,.54,.064],[131,.78,.045],[231,.86,.039],[441,.74,.026],[539,.53,.031],[1807,.22,.013],
  ],.31)
  const grains=band(air(hz,239,noise),1583,1069)
  for(let i=0;i<beams.length;i++){
    const t=i/hz
    const early=windowed(t,.042,.034),late=windowed(t,.129,.112)
    beams[i]+=(early+.46*late)*(.43*grains[i]+.52*Math.sin(tau*213*t))
  }
  return beams
}

// A brassy attack gives way to two slightly detuned tines. The bishop
// echoes the note an octave down and slides back up to pitch.
const concertA:Instrument=(hz,noise)=>{
  const out=air(hz,236,noise)
  const f=440+.57*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const p=tau*f*t
    out[i]=(Math.sin(p)+.41*Math.sin(p*1.0045))*Math.exp(-8*t)
      +.33*Math.sin(p*6.255)*Math.exp(-43*t)+.24*out[i]*Math.exp(-216*t)
  }
  return out
}

const clericTwang:Instrument=(hz,noise)=>{
  const out=air(hz,231,noise)
  let phase=0
  const fast=35+3*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const shake=Math.sin(tau*fast*t)
    const f=219.4+Math.exp(-13*t)*(126*shake-36)
    phase+=tau*f/hz
    const voice=Math.sin(phase)+.58*Math.sin(phase*2)+.28*Math.sin(phase*3)+.23*Math.sin(phase*4.026)
    out[i]=voice*(.86+.14*shake)*Math.exp(-9*t)
  }
  return out
}

// A small theatre chair springs up. The broad velvet pad catches on the
// usher's palm. A short second squeak announces the invisible occupant.
const seatSpring:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,217,[[162,.75,.04],[344,.65,.02],[688,.59,.015],[1798,.45,.019]],.43)
  const rattle=band(air(hz,217,noise),1634,560)
  let p=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    p+=tau*(534+221*Math.sin(t*32)*Math.exp(-14*t)+98*Math.exp(-40*t))/hz
    out[i]+=Math.exp(-16*t)*(.52*Math.sin(p)+.37*Math.sin(p*1.986)+.19*rattle[i])
  }
  return out
}

const velvetSeat:Instrument=(hz,noise,band)=>{
  const out=air(hz,186,noise)
  const airbag=band(out,169,114),velvet=band(out,1724,882)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=airbag[i]*windowed(t,.028,.027)+.56*velvet[i]*windowed(t,.062,.059)
      +Math.sin(tau*(271-591*t)*t)*Math.exp(-18*t)
  }
  return out
}

// Two mouths form exactly the same consonant at wildly different levels.
const hushBlast:Instrument=(hz,noise,band)=>{
  const out=air(hz,231,noise)
  const lips=band(out,1602,810),teeth=band(out,4137,1916)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const open=1-Math.exp(-136*t),close=Math.min(1,Math.max(0,(.23-t)*11))
    out[i]=open*close*Math.exp(-4*t)*(.28*teeth[i]+(.53+.25*Math.cos(21*t))*lips[i]+.12*out[i])
  }
  return out
}

export const houseSounds={micSwitch,micCover,ruleJoint,ruleSnap,balconyCreak,galleryDrop,concertA,clericTwang,seatSpring,velvetSeat,hushBlast}
