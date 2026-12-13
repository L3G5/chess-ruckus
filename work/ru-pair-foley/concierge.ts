import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The button's little click comes before the bell. Instead of a pure note
// give it two close pitches, as if the bowl weren't entirely round.
const deskBell:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,236,[[469,.49,.016],[1776,.39,.011],[2320,.32,.009]],.32)
  const ring=clang(hz,noise,218,[[964,.77,.119],[971,.64,.099],[2282,.48,.075],[3789,.16,.068]],.075)
  const at=Math.round(hz*(.011+.002*noise()))
  for(let i=0;i<ring.length;i++)out[i+at]+=ring[i]
  return out
}

// The striker hardly moves on the deepest bow. Just a muffled low note
// under the actor’s cheek and the wooden base meeting the floor.
const mutedDome:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,182,[[117,.91,.047],[217,.82,.041],[476,.47,.026],[956,.28,.019]],.32)
  const crush=band(air(hz,182,noise),573,377)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=.7*crush[i]*(windowed(t,.019,.017)+.35*windowed(t,.054,.029))
  }
  return out
}

// The coils release one at a time, then change pitch together. The
// free end of the spring moves fastest as it leaves the desk.
const coilFlight:Instrument=(hz,noise,band)=>{
  const out=air(hz,234,noise)
  const squeak=band(out,3107,903)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const bend=128+642*(1-Math.exp(-14*t))+198*Math.sin(97*t)*Math.exp(-10*t)
    phase+=tau*bend/hz
    const lift=Math.min(1,t*111)*Math.exp(-10*t)
    const metal=.72*Math.sin(phase)+.39*Math.sin(1.73*phase)+.23*Math.sin(2.46*phase)
    out[i]=lift*(metal+.39*squeak[i]*(.54+.46*Math.cos(t*432)))
  }
  return out
}

const capRattle:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,222,[[482,.49,.031],[967,.75,.047],[1838,.44,.042]],.38)
  for(const time of [.038,.066,.088,.105]){
    const button=clang(hz,noise,109,[[514,.51,.044],[1776,.7,.021],[2711,.41,.019]],.42)
    const at=Math.round(hz*(time+noise()*.0016))
    for(let i=0;i<button.length;i++)out[i+at]+=button[i]*(1-time*6.8)
  }
  return out
}
export const conciergeSounds={deskBell,mutedDome,coilFlight,capRattle}
