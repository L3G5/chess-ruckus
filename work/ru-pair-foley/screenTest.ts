import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Intermittent motion. Each tick has a much softer answer from the other
// sprocket as the film is pulled through the gate.
const projector:Instrument=(hz,noise)=>{
  const out=air(hz,237,noise)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const cog=t%(1/21)
    const touch=Math.exp(-317*cog)
    const catchUp=windowed(cog,.029,.009)
    out[i]=.34*Math.sin(tau*118*t)+.17*Math.sin(tau*236*t)+
      (.61*out[i]+.44*Math.sin(tau*1246*cog))*(touch+.37*catchUp)
  }
  return out
}

// Two strips of hard maple, followed by a little rebound from the hinge.
const cutRail:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,156,[[375,.54,.023],[722,.48,.014],[1691,.43,.018],[2936,.45,.016]],.45)
  const bolt=clang(hz,noise,108,[[1466,.34,.037],[2757,.174,.018]],.09)
  const at=Math.round(hz*(.037+noise()*.005))
  for(let i=0;i<bolt.length;i++)out[at+i]+=bolt[i]
  return out
}

// An overwrought little string section. The second swoon runs through
// it twice as fast. The director gets the last note in the lower key.
const swoon:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise)
  const bow=band(out,1737,539)
  let lead=0,second=0
  const flutter=noise()*.19
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const bend=1-Math.pow(t/.239,1.48)*.39
    const tune=1+.011*Math.sin(46*t+flutter)
    lead+=tau*439*bend*tune/hz
    second+=tau*349*bend*(2-tune)/hz
    const chorus=.48*Math.sin(lead)+.16*Math.sin(2*lead)+.073*Math.sin(3*lead)+
      .36*Math.sin(second)+.14*Math.sin(2*second)+.08*Math.sin(4*second)
    out[i]=(.11*bow[i]+chorus)*Math.min(1,t*34)*Math.min(1,(.239-t)*17)*
      (.32+.74*windowed(t,.12,.12))
  }
  return out
}

// A tiny pizzicato for an actor checking whether anyone is watching.
const peep:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,104,[[622,.38,.019],[1244,.33,.014],[2498,.17,.011]],.142)
  let pluck=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    pluck+=tau*(642+461*Math.min(1,t*24))/hz
    out[i]+=.61*Math.sin(pluck)*windowed(t,.036,.034)
  }
  return out
}
export const screenTestSounds={projector,cutRail,swoon,peep}
