import { beat, ramp } from '../choreography/motion'

export const show=.185, offer=.39, pluck=.432, caught=.522, heart=.596, swoon=.682, land=.864
export const give=(t:number)=>beat(t,.239,offer,pluck,.504)
export const guard=(t:number)=>beat(t,pluck,.504,.72,.864)
export const clutch=(t:number)=>ramp(t,.553,heart)
