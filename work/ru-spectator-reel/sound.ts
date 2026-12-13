import { Score } from '../foley/score'
import type { Role } from '../choreography/model'
import { rowTiming } from './index'

// A small stereo stage. Voice settings apply to both seats. The remaining
// sounds come from the audience, never the unseen show they're watching.
export function rowSound(role:Role,seed:number,voices:boolean){
  const s=new Score(seed,rowTiming.duration/1000,voices)
  const front=-.29, back=.29
  s.add(role==='b'?'whisper':role==='n'?'yap':'ask',.071,.136,1.12,back)
  switch(role){
    case 'p':
      s.add('paper',.173,.13,1.16,back)
      s.add('yap',.43,.124,.84,front)
      s.add('paper',.576,.093,.85,back)
      break
    case 'n':
      s.add('knock',.141,.122,.78,front)
      s.add('knock',.261,.097,1.15,back)
      s.add('hic',.41,.166,.91,front)
      s.add('knock',.498,.147,1.03,back)
      s.add('knock',.624,.089,1.27,back)
      break
    case 'b':
      s.add('felt',.333,.117,1.16,front)
      s.add('whisper',.424,.148,.81,front)
      s.add('glove',.506,.081,1.26,back)
      break
    case 'r':
      s.add('stamp',.304,.128,.79,front)
      s.add('stamp',.375,.151,.84,front)
      s.add('grunt',.439,.135,.86,front)
      s.add('knock',.568,.092,1.24,back)
      s.add('knock',.676,.107,1.47,back)
      break
    case 'q':
      s.add('aria',.419,.116,1.03,front)
      s.add('clap',.603,.173,1.12,back)
      s.add('clap',.699,.151,1.24,back)
      break
    case 'k':
      s.add('glass',.321,.139,1.24,front)
      s.add('squeak',.438,.14,.87,front)
      s.add('gasp',.55,.118,1.14,back)
      break
  }
  s.land('p',.951,.31,back)
  return s
}
