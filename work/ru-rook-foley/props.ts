import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

export const rookSounds={
  // The first two clicks are partly buried by the motor, then the pawl
  // slips into the last notch with a small squeal. A much bigger crash
  // would leave no space for the inspector to hear the silence under him.
  jack(hz,noise,band){
    const out=band(air(hz,138,noise),1510,1045)
    const bearing=350+7*noise()
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(bearing+3150*t)
      const last=.073
      let a=0
      for(const click of [.006,.027,.045,.06,last]){
        if(t>=click)a+=(click===last?1.12:.58)*Math.exp(-340*(t-click))
      }
      out[i]=a*(out[i]+.34*Math.sin(phase*1.8))+.23*windowed(t,.065,.062)*Math.sin(phase)
    }
    return out
  },
  // Two rails locking, just out of step.
  bolt(hz,noise){
    const out=clang(hz,noise,98,[[368,.93,.019],[1001,.77,.016],[2858,.34,.016]],1)
    const d=Math.round(.014*hz)
    for(let i=out.length-1;i>=d;i--)out[i]+=.77*out[i-d]
    return out
  },
  // Thin steel collapsing, a pitch drop and the two loose feet rattling.
  fold(hz,noise,band){
    const grain=band(air(hz,156,noise),850,1730)
    const out=clang(hz,noise,156,[[172,1,.021],[212,.44,.028],[955,.72,.023],[3010,.41,.012]],.81)
    const d=Math.round(.026*hz)
    for(let i=out.length-1;i>=0;i--){
      const t=i/hz
      const impact=i>=d?out[i-d]:0
      const rattle=Math.exp(-252*Math.abs(t-.055))+.63*Math.exp(-184*Math.abs(t-.07))
      out[i]=impact+.58*grain[i]*rattle+.38*Math.sin(tau*(839-6486*t)*t)*windowed(t,.017,.02)
    }
    return out
  },
  // Short dry ceramic tap with a second, sandier surface underneath.
  terracotta(hz,noise,band){
    const grain=band(air(hz,94,noise),2808,1475)
    const out=clang(hz,noise,94,[[626,.67,.015],[966,1,.012],[1841,.56,.009],[3255,.58,.016]],.53)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      out[i]+=.92*grain[i]*(Math.exp(-102*t)+.25*windowed(t,.021,.013))
    }
    return out
  },
  // A highly resonant foreman.
  helmet(hz,noise){
    return clang(hz,noise,215,[[326,.76,.055],[654,.94,.047],[668,.49,.048],[1502,.37,.033],[2132,.31,.06]],.54)
  },
  // Gravel rushes over the drum. The adhesive strip chirps as it lifts
  // off the road, with a second flapping edge in the last half-turn.
  tarmac(hz,noise,band){
    const grit=air(hz,227,noise)
    const out=band(grit,232,239),spray=band(grit,1565,1007)
    const rise=223+noise()*14
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(rise+t*1317+9*Math.sin(t*138))
      const drum=.78-.22*Math.cos(tau*(14+103*t)*t)
      const flap=windowed(t,.132,.023)+.6*windowed(t,.174,.014)
      out[i]=(out[i]+.71*spray[i])*drum*windowed(t,.12,.119)+flap*(.8*spray[i]+.68*Math.sin(phase))
    }
    return out
  },
  // Officious descending and ascending chirps come from one desk buzzer.
  deny(hz,noise){
    return desk(hz,noise(),-1)
  },
  agree(hz,noise){
    return desk(hz,noise(),1)
  },
  clipboard(hz,noise,band){
    const raw=air(hz,146,noise)
    const out=band(raw,2124,1985),reed=band(raw,803,442)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const edge=windowed(t,.067,.017)
      const click=t<.067?0:Math.exp(-194*(t-.067))
      out[i]=(reed[i]+.52*out[i])*windowed(t,.067,.072)**1.27*(.51+.48*edge)+
        .85*click*Math.sin(tau*2532*t)
    }
    return out
  },
} satisfies Record<string,Instrument>

function desk(hz:number,tune:number,sign:number){
  const out=new Float32Array(Math.round(hz*.151))
  const tone=419+6*tune
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const shift=t>.061
    const f=tone+(shift?1:-1)*sign*67
    const dt=shift?t-.061:t
    const level=(shift?.9:1)*Math.min(1,dt*431)*Math.exp(-dt*(shift?37:67))
    out[i]=(Math.sin(tau*f*dt)+.27*Math.sin(tau*f*dt*2.007)+.13*Math.sin(tau*f*dt*3))*level
  }
  return out
}
