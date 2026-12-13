import {air,clang,tau,windowed,type Instrument,type Noise} from '../ru-move-foley/sound'

// A trapped bubble rings higher as it shrinks. Use individual, overlapping
// glides so even the last isolated drop is audible on a phone speaker.
function bubbles(out:Float32Array,hz:number,noise:Noise,start:number,count:number,span:number,base:number,gain:number){
  for(let j=0;j<count;j++){
    const pos=(j+.51+.46*noise())/count
    const f=base*(1+.59*noise()+.81*pos)
    const length=.066/(1+.62*pos)
    const at=Math.round((start+span*pos*pos)*hz)
    for(let i=at;i<Math.min(at+length*hz,out.length);i++){
      const t=(i-at)/hz,x=t/length
      const phase=tau*f*t*(1+.258*x)
      out[i]+=gain*(1-.63*pos)*(Math.sin(phase)+.21*Math.sin(phase*2))*
        Math.min(1,x*31)*Math.exp(-6*x)
    }
  }
}

// A thin metal spring takes the silk cylinder up with it, followed by
// a low puff of air as the top runs out of room.
const operaHat:Instrument=(hz,noise,band)=>{
  const out=air(hz,186,noise)
  const satin=band(out,945,542)
  const tone=211+noise()*22
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const rise=windowed(t,.046,.046)
    const phase=tau*(tone*t+1728*t*t)
    const wire=(Math.sin(phase)+.24*Math.sin(2.83*phase))*(.7+.3*Math.cos(t*206))
    out[i]=(wire+.19*satin[i])*rise+.39*satin[i]*windowed(t,.108,.059)
  }
  const pop=clang(hz,noise,93,[[161,.67,.022],[366,.48,.009],[1751,.13,.017]],.45)
  const at=Math.round(.092*hz)
  for(let i=0;i<pop.length;i++)out[at+i]+=pop[i]
  return out
}

// Spray travels from the mane to the hat in two strokes. The hiss stops
// at the rim and the last few drops continue on their own.
const maneSpray:Instrument=(hz,noise,band)=>{
  const out=air(hz,211,noise)
  const spray=band(out,2579,1279)
  const swish=band(out,718,312)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=(spray[i]*.48+swish[i]*.62)*windowed(t,.064,.064)
  }
  bubbles(out,hz,noise,.024,24,.128,1327,.57)
  return out
}

const brimful:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(.198*hz))
  bubbles(out,hz,noise,.001,7,.14,483,1)
  const felt=clang(hz,noise,121,[[233,.47,.024],[416,.61,.018],[683,.24,.011]],.12)
  for(let i=0;i<felt.length;i++)out[i]+=felt[i]
  return out
}

const iceCube:Instrument=(hz,noise)=>clang(hz,noise,177,[
  [874,.38,.024],[1612,.87,.042],[2161,.75,.029],[3118,.24,.04],[4453,.35,.017],
],.39)

const fountain:Instrument=(hz,noise,band)=>{
  const out=air(hz,238,noise)
  const water=band(out,877,737)
  const hiss=band(out,3094,1324)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const fan=windowed(t,.038,.038)+.62*windowed(t,.088,.071)
    out[i]=fan*(.83*water[i]+.42*hiss[i])+Math.sin(tau*(193-287*t)*t)*Math.exp(-28*t)
  }
  for(let i=0;i<9;i++)bubbles(out,hz,noise,.021+.011*i,5,.061,606+143*i,.37)
  return out
}

export const rainSounds={operaHat,maneSpray,brimful,iceCube,fountain}
