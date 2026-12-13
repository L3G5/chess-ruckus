import {accent,beat,ramp} from '../choreography/motion'

export const up=.163,first=.252,second=.352,third=.431,rank=.465
export const pull=.526,right=.583,left=.657,gone=.777,land=.795,hiccup=.903

// The board is the lower plate. The king himself is the pedal.
// Each recovery is shorter. On the third stroke he stays down.
export const press=(t:number)=>accent(t,up,first,.303)+accent(t,.303,second,.389)+beat(t,.389,third,.549,.628)
export const pump=(t:number)=>beat(t,.035,up,.578,.651)
export const height=(t:number)=>pump(t)*(.431-.224*press(t))
export const fold=(t:number)=>beat(t,.172,.224,.635,.678)
export const puff=(t:number)=>(.288*ramp(t,.191,.279)+.308*ramp(t,.307,.371)+.404*ramp(t,.394,.451))
  *(1-ramp(t,.55,.682))
export const salute=(t:number)=>beat(t,.333,rank,.511,.556)
export const tether=(t:number)=>.127*ramp(t,.323,.371)+.158*ramp(t,.402,.47)
export const hold=(t:number)=>beat(t,.381,.461,.566,.63)
export const tug=(t:number)=>ramp(t,pull,.571)

export const size=(t:number)=>1-.101*ramp(t,.554,.618)-.899*ramp(t,.626,gone)
export const coatAngle=.557
export const mark=(diagonal:boolean)=>diagonal?1.224:1

// The inflated jacket, the medal socket and the king's fingers all
// use these marks in squares. Its collar stays below the face.
export function uniform(t:number){
  const air=puff(t),reveal=fold(t)
  const width=(.213+.214*air)*reveal
  const depth=(.226+.198*air)*reveal
  const radius=(.069+.167*air)*reveal
  const y=.211+.041*air
  return {y,width,depth,radius,plugY:y-.351*radius,plugZ:Math.max(.269,.926*depth)}
}
