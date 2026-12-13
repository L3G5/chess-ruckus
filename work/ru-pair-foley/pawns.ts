import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The fingers make the broad noise. A beat later, the air trapped by
// two cupped palms escapes with a brief pitched pop.
const highFive:Instrument=(hz,noise,band)=>{
  const dry=air(hz,139,noise)
  const crackle=band(dry,2510,1870)
  const body=band(dry,665,395)
  let phase=0
  for(let i=0;i<dry.length;i++){
    const t=i/hz
    phase+=tau*(247+400*Math.exp(-65*t))/hz
    const fingers=.84*windowed(t,.004,.006)+.63*windowed(t,.012,.009)+.37*windowed(t,.019,.013)
    dry[i]=crackle[i]*fingers+.34*body[i]*Math.exp(-29*t)+
      .38*Math.sin(phase)*windowed(t,.02,.016)+.09*dry[i]*Math.exp(-42*t)
  }
  return dry
}

// A full fist tapping the other palm sounds hollow, unlike the high five.
const fist:Instrument=(hz,noise)=>clang(hz,noise,104,[
  [177,.74,.031],[302,.72,.025],[426,.53,.016],[635,.33,.011],[2188,.36,.005],
],.28)

// A freshly printed slip. The front corner hits the air, the paper
// buckles, then the long edge flaps forward with a sharp travelling rip.
const payslip:Instrument=(hz,noise,band)=>{
  const out=air(hz,181,noise)
  const edge=band(out,4608,1655),sheet=band(out,1546,706),flex=band(out,529,278)
  const b=.058+.005*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const pressure=.44*windowed(t,.018,.015)+windowed(t,b,.023)+.41*windowed(t,.106,.027)
    const ripple=.72+.27*Math.sin(580*t+3700*t*t)
    out[i]=pressure*(1.17*edge[i]+.31*sheet[i])*ripple+
      .65*flex[i]*windowed(t,.085,.072)+.24*sheet[i]*windowed(t,.127,.041)
  }
  return out
}

// A procession of contacts at diminishing intervals as the rock rolls
// off the square. The last tick is deliberately tinier than the others.
const pebble:Instrument=(hz,noise)=>{
  const out=air(hz,233,noise)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]*=.072*Math.exp(-10*t)
    for(const [time,pitch,amp] of [[0,202,1],[.066,281,.86],[.116,223,.65],[.154,356,.56],[.183,402,.41],[.206,485,.32]]){
      const x=t-time
      if(x>=0)out[i]+=amp*Math.exp(-179*x)*(Math.sin(tau*pitch*x)+.51*Math.sin(2.81*tau*pitch*x)+.34*noise())
    }
  }
  return out
}

// Brass feet strike the floor in close succession. Include the
// much higher ringing overtone of the hook on the post.
const stanchion:Instrument=(hz,noise)=>clang(hz,noise,195,[
  [235,.94,.029],[513,.40,.031],[1203,.51,.052],[2656,.25,.063],[4617,.29,.019],
],.39)

const watchTick:Instrument=(hz,noise)=>clang(hz,noise,67,[
  [1575,.58,.009],[3330,.74,.005],[5572,.38,.003],
],.38)

// The cord goes taut, then settles. The release excites a second
// short vibration which is stopped by the weight of the velvet.
const velvetRope:Instrument=(hz,noise,band)=>{
  const out=air(hz,224,noise)
  const wool=band(out,1475,877)
  let phase=0
  const pitch=1+.05*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    phase+=tau*pitch*(222+196*Math.exp(-43*t)+45*Math.sin(85*t)*Math.exp(-16*t))/hz
    out[i]=Math.exp(-21*t)*(.83*Math.sin(phase)+.42*Math.sin(phase*2.07))+
      .38*wool[i]*windowed(t,.027,.026)+.13*Math.sin(phase*3.21)*windowed(t,.083,.043)
  }
  return out
}

export const pawnSounds={highFive,fist,payslip,pebble,stanchion,watchTick,velvetRope}
