import {accent,beat} from '../choreography/motion'
import {open,slam,strike} from './marks'

export const lidAngle=(t:number)=>1.69*beat(t,.127,open,.535,slam)+.129*accent(t,slam,.61,.629)
export const dip=(t:number)=>.019*accent(t,.343,strike,.422)
