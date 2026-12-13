import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Two hollow knocks while the king counts. The same interval, a little
// higher up the keyboard, gives him away when he opens an eye.
const eyePop:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,132,[[494,.45,.031],[989,.298,.023],[1414,.176,.022]],.081)
  let tick=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    tick+=tau*(486+241*Math.min(1,t/.046))/hz
    out[i]+=.721*Math.sin(tick)*windowed(t,.026,.025)
  }
  return out
}

// Only three legs of the table hit the floor at the same time.
const deskFeet:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,197,[[119,.449,.045],[224,.37,.03],[476,.27,.028],[937,.111,.016]],.33)
  const short=clang(hz,noise,122,[[163,.408,.029],[351,.26,.023],[768,.112,.015]],.23)
  const at=Math.round(hz*(.037+noise()*.005))
  for(let i=0;i<short.length;i++)out[i+at]+=short[i]
  return out
}

// The counterweight clicks through its guides as the shade goes up.
// The velvet dies away rapidly, leaving the little rings to rattle.
const velvetZip:Instrument=(hz,noise,band)=>{
  const out=air(hz,191,noise)
  const cloth=band(out,903,489)
  const spacing=.027+.002*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz,u=t%spacing
    const ring=.342*Math.sin(tau*2041*u)+.237*Math.sin(tau*3157*u)
    out[i]=(.47*cloth[i]+.137*out[i])*windowed(t,.071,.113)+
      ring*Math.exp(-235*u)*windowed(t,.092,.119)
  }
  return out
}

const hideHum:Instrument=(hz,noise,band)=>{
  const out=air(hz,207,noise),hush=band(out,3756,512)
  let hum=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    hum+=tau*(294-315*t+9*Math.sin(98*t))/hz
    out[i]=(.241*Math.sin(hum)+.065*Math.sin(2*hum))*windowed(t,.063,.062)+
      (.79*hush[i]+.152*out[i])*windowed(t,.103,.102)
  }
  return out
}

export const deskSounds={eyePop,deskFeet,velvetZip,hideHum}
