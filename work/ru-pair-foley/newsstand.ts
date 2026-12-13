import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A rolled daily whistles as it turns. A couple of the loose outer pages
// keep slapping the tube after each rotation.
const rolledDaily:Instrument=(hz,noise,band)=>{
  const out=air(hz,193,noise)
  const edge=band(out,2868,1201),roll=band(out,730,415)
  const wobble=1+.06*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const sweep=windowed(t,.089,.089)
    const flap=.52+.48*Math.sin(wobble*(154*t-180*t*t))
    out[i]=(flap**2+.13)*sweep*(edge[i]*.67+roll[i]+.065*Math.sin(tau*t*(946-1945*t)))
  }
  return out
}

// A climbing, breathy comic glissando blending into the roar of a crowd.
// The crowd comes from six overlapping bands of gradually rising vowels.
const liftoff:Instrument=(hz,noise,band)=>{
  const out=air(hz,238,noise)
  const roar=band(out,286,234),rush=band(out,1245,671)
  const stack=Array.from({length:6},()=>({phase:noise()*tau,base:128+noise()*58}))
  for(let i=0;i<out.length;i++){
    const t=i/hz
    let cheer=0
    for(const voice of stack){
      voice.phase+=tau*voice.base*(1+6*t)/hz
      cheer+=Math.sin(voice.phase)+.35*Math.sin(voice.phase*3)
    }
    const fade=Math.max(0,Math.min(1,t*41,(.235-t)*11))
    out[i]=fade*(1.83*roar[i]+.67*rush[i]+.052*cheer)
  }
  return out
}

const paperBonk:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,177,[[317,.76,.043],[438,.69,.029],[962,.25,.027]],.43)
  const fold=band(air(hz,177,noise),2073,1307)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=fold[i]*(windowed(t,.018,.014)+windowed(t,.057,.04)*.56)
  }
  return out
}

// A stiff centre fold cracking open, with the edges flapping on both
// sides. The quicker, quieter crinkles all arrive after the first crack.
const broadsheet:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,219,[[186,.51,.031],[423,.42,.035],[953,.29,.017]],.63)
  const folds=band(air(hz,219,noise),1459,1175)
  for(let j=0;j<19;j++){
    const at=Math.round(hz*(.005+j*.0085+noise()*.004))
    for(let i=0;i<Math.round(hz*.036);i++){
      out[i+at]+=.82*(1-j/21)*folds[i+at]*Math.exp(-162*i/hz)
    }
  }
  return out
}

// The newspaper drawing is going up too. Give it a tiny three-note scale.
const newsFlash:Instrument=(hz,noise)=>{
  const out=air(hz,234,noise).fill(0)
  for(const [j,f] of [784,1175,1568].entries()){
    const note=clang(hz,noise,116,[[f,.74,.049],[f*2.01,.24,.022],[f*3.18,.17,.016]],.047)
    const at=Math.round(hz*j*.056)
    for(let i=0;i<note.length;i++)out[at+i]+=note[i]*(1-.11*j)
  }
  return out
}

export const newsstandSounds={rolledDaily,liftoff,paperBonk,broadsheet,newsFlash}
