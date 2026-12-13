import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A turn of the escapement and the final few links of the chain catching
// up with it. The second swing comes back lower than the first.
const escapement:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,166,[[456,.58,.018],[1343,.72,.019],[2834,.58,.009]],.37)
  for(let j=0;j<7;j++){
    const link=clang(hz,noise,46,[[1396+noise()*155,.43,.012],[3334+noise()*122,.48,.008]],.24)
    const at=Math.round(hz*(.011+j*.014+noise()*.004))
    for(let i=0;i<link.length;i++)out[at+i]+=link[i]*(.57-.051*j)
  }
  return out
}

// A miniature carillon in a pocket watch. The second tine is a little flat.
const tenChime:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,239,[[1175,.91,.092],[2457,.34,.064],[3185,.17,.045]],.12)
  const upper=clang(hz,noise,154,[[1756,.91,.067],[3795,.33,.041],[5012,.15,.027]],.11)
  const at=Math.round(hz*(.069+.003*noise()))
  for(let i=0;i<upper.length;i++)out[at+i]+=.64*upper[i]
  return out
}

// Soft palate flutter, a nasal resonance, then one very short whistle.
// Pitch and rate both drift down as the sleeper sinks into the pillow.
const noseFlute:Instrument=(hz,noise,band)=>{
  const out=air(hz,236,noise)
  const airways=band(out,634,398),tip=band(out,1612,322)
  let lip=0,nose=0,whistle=0
  const detune=1+noise()*.085
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.236
    lip+=tau*(31-16*x)*detune/hz
    nose+=tau*(118-34*x+8*Math.sin(lip))*detune/hz
    whistle+=tau*(770+265*Math.exp(-58*Math.abs(t-.192)))*detune/hz
    const snuff=Math.max(0,Math.min(1,87*t,(.171-t)*28))
    const rattle=.32+.68*(.5+.5*Math.sin(lip))**3
    const hum=.29*Math.sin(nose)+.33*Math.sin(3*nose)+.18*Math.sin(4*nose)
    out[i]=snuff*rattle*(hum+.6*airways[i])+windowed(t,.192,.041)*(.18*Math.sin(whistle)+.14*tip[i])
  }
  return out
}

// A mattress would thud. The stuffing here gets squeezed out at the seams.
const eiderdown:Instrument=(hz,noise,band)=>{
  const out=air(hz,219,noise)
  const cloth=band(out,339,278),down=band(out,2322,1110)
  const press=clang(hz,noise,219,[[126,.32,.045],[209,.42,.031],[282,.17,.028]],.036)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const breath=windowed(t,.059,.059)+.37*windowed(t,.118,.087)
    out[i]=press[i]+breath*(cloth[i]*1.32+.26*down[i])
  }
  return out
}

export const pillowSounds={escapement,tenChime,noseFlute,eiderdown}
