import {Score} from '../foley/score'
import type {Sound} from '../foley/instruments'
import type {Tie} from '../russian-comedy/ties'

export function scoreTie(reason:Tie,seed:number,seconds:number){
  const score=new Score(seed,seconds,false)
  if(!seconds)return score
  const play=(at:number,sound:Sound,gain:number,pitch:number,pan:number,lead=0)=>{
    score.add(sound,at,gain,pitch,pan,0)
    const hit=score.hits.at(-1)!
    if(lead)hit.attack=lead/pitch
    return hit
  }
  switch(reason){
    case 'stalemate':
      play(.18,'paintRoll',.16,1.09,-.28,.133)
      play(.44,'peel',.141,1,.29,.092)
      play(.72,'paintRoll',.183,.86,-.13,.133)
      break
    case 'threefold':{
      // Do not humanize these repetitions. The third surprise belongs to
      // the dancers, who have by now learned to jump ahead of the record.
      const first=play(.18,'stuckRecord',.143,1,-.19,.17)
      for(const at of [.44,.70])score.hits.push({...first,at:at*seconds})
      break
    }
    case 'fifty-move':
      play(.17,'breathPuff',.089,1.28,.07,.146)
      play(.42,'breathPuff',.146,.86,.02,.149)
      play(.51,'cork',.05,1.44,-.15)
      play(.53,'breathPuff',.066,1.19,.4,.04)
      play(.73,'wick',.129,1,-.16,.004)
      break
    case 'insufficient':
      play(.2,'hinge',.048,1.53,-.18,.114)
      play(.204,'knock',.149,1.79,-.16)
      // No jingling at the shake. The first thing to come out can fly.
      play(.65,'tinyWings',.129,1.02,-.14,.02)
      play(.77,'tinyWings',.084,1.15,.22,.02)
      break
  }
  return score
}
