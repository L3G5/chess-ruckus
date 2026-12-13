import { restPose, type Pose, type Role } from '../choreography/model'
import { accent, arc, beat, finish, hand, mirror, opposite, ramp, random, wave } from '../choreography/motion'
import type { SetStyle } from '../../src/game/options'
import type { Picture, Score } from './marks'
import { aboard, stranded } from './train'
import { bath, doused } from './water'
import { handsUp, hiding } from './school'
import { insiders, outtakes } from './photo'
import { cooks, guests } from './pancake'
import { partners } from './pawns'

export type EnsembleKind = 'check' | 'alarm' | 'mate' | 'cheer'

/** Shared order for choreography, captions and sound. Times are fractions of a full reaction. */
export const ensembleTakes = [
  { id: 'train', title: ['Двери закрываются!', 'Doors closing!'], cues: [.19, .44, .69] },
  { id: 'water', title: ['Горячую дали!', 'Hot water’s back!'], cues: [.16, .37, .65] },
  { id: 'school', title: ['К доске пойдёт…', 'Up to the blackboard…'], cues: [.28, .52, .75] },
  { id: 'photo', title: ['Сейчас вылетит птичка!', 'Watch the birdie!'], cues: [.19, .43, .73] },
  { id: 'pancake', title: ['Блин на потолке', 'Pancake on the ceiling'], cues: [.12, .31, .68] },
] as const

type SceneId = (typeof ensembleTakes)[number]['id']
const scores: Record<SceneId,readonly [Score,Score]> = {
  train: [aboard,stranded],
  water: [bath,doused],
  school: [handsUp,hiding],
  photo: [insiders,outtakes],
  pancake: [cooks,guests],
}

/** One cue, three held silhouettes. Longer scenes fit an extra pay-off after
 * the last sound. Lead with the eyes and let the second arm catch up. */
function weight(u:number, cues:readonly number[], i:number, long:boolean) {
  const [a,b,c]=cues
  const head=ramp(u,0,a)
  const contact=ramp(u,a+.023,b)
  const answer=ramp(u,b+.043,c)
  const tag=long?ramp(u,c+.019,.835):0
  const exit=ramp(u,long?.876:Math.max(.78,c+.063),1)
  switch(i) {
    case 0:return head-contact
    case 1:return contact-answer
    case 2:return answer-tag-(long?0:exit)
    default:return long?tag-exit:0
  }
}

/** Pick one take for the entire board. Use a separate stable seed per piece.
 * All motion is relative to a fixed square, independent of board orientation. */
export function ensemblePose(kind: EnsembleKind, role: Role, seed: number, t: number, take: number, style?: SetStyle): Pose {
  const p=restPose()
  if (!(t>0 && t<1)) return p
  const count=ensembleTakes.length
  const index=Number.isFinite(take)?(Math.trunc(take)%count+count)%count:0
  const {id,cues}=ensembleTakes[index]
  const win=kind==='check'||kind==='cheer', long=kind==='cheer'||kind==='mate'
  const second=role==='p'&&random(seed,4)<.5
  const seat=win?0:1
  const line=second?partners[id][seat]:scores[id][seat][role]
  const s=mirror(seed), king=role==='k', horse=role==='n'
  // Hold the king to the sound track. Neighbors anticipate or lag without
  // losing the shared dramatic beat. Bring the clock back to 1 on release.
  const ripple=(random(seed,1)-.5)*(king?.009:.104)
  const u=t-ripple*beat(t,0,.18,.795,1)
  const active=beat(u,0,cues[0],long?.876:Math.max(.78,cues[2]+.063),1)
  const lead=active*(king?.014:.017+.024*random(seed,2))
  const voice=.90+.16*random(seed,3)
  const center=role==='p'?.28:role==='k'?.328:.309

  function mark(pic:Picture,i:number) {
    const body=weight(u,cues,i,long), eyes=weight(u+lead,cues,i,long)
    const early=weight(u+lead*.35,cues,i,long), late=weight(u-lead*.67,cues,i,long)
    if (eyes>.34) p.face=pic.face
    p.headYaw+=eyes*(pic.look??0)
    p.headPitch+=eyes*(pic.nod??0)
    p.headRoll+=eyes*(pic.tilt??0)
    p.roll+=body*(pic.lean??0)
    p.pitch+=body*(pic.bow??0)
    p.yaw+=body*(pic.turn??0)
    p.stretch+=body*(pic.rise??0)
    const [x,y,z,r,g]=pic.lead
    const [x2,y2,z2,r2,g2]=pic.trail
    hand(p,s,early,x-center,y-.37,z-.1,r,g)
    hand(p,opposite(s),late,x2-center,y2-.37,z2-.1,r2,g2)
  }
  for(let i=0;i<(long?4:3);i++)mark(line[i],i)
  const [a,b,c]=cues
  const hit=accent(u,b-.066,b,b+.086)
  const answer=accent(u,c-.055,c,c+.087)
  const wind=accent(u,0,a*.695,a+.066)
  switch(id) {
    case 'train': {
      const rail=wave((u-c)*4)*beat(u,c-.17,c-.05,.799,.952)
      const sprint=wave(u,long?3.8:2.7)*beat(u,0,.124,b-.046,b)
      if(win) {
        p.roll+=.063*rail
        p.headRoll-=.158*rail
        p.stretch+=.034*rail-.049*hit
        if(second)p.lift=.145*arc(u,a+.072,b+.065)
      } else {
        p.yaw+=(horse?.33:.137)*sprint
        p.stretch-=.063*wind
        p.lift+=(horse?.162:king?.108:.049)*arc(u,a-.03,b)
        p.headPitch-=.113*hit
        p.roll-=.054*rail
        p.blink=hit
      }
      break
    }
    case 'water': {
      const shower=beat(u,b-.02,b+.106,c+.01,c+.143)
      const shake=wave((u-b)*(long?5.9:4.2))*shower
      if(win) {
        // Shampoo the mane and flutter fingers in the first warm current.
        p.headRoll+=(horse?.219:.075)*shake
        p.left.y+=.052*shake
        p.right.y-=.052*shake
        p.stretch-=.046*wind
        p.blink=role==='q'||horse?shower:hit
      } else {
        p.yaw+=.143*shake
        p.headYaw+=.235*shake
        p.left.y+=.046*shake
        p.right.y+=.046*shake
        p.lift+=(king?.242:role==='r'?.049:.107)*arc(u,b-.081,c-.086)
        p.stretch-=.07*accent(u,c-.094,c-.056,c+.029)
        p.blink=beat(u,c-.034,c,c+.049,c+.109)
      }
      break
    }
    case 'school': {
      const bell=accent(u,c-.096,c,c+.147)
      const fidget=wave(u,long?6:4)*beat(u,a-.134,a,b,b+.154)
      if(win) {
        p.stretch+=.045*bell-.046*wind
        if((role==='p'&&!second)||horse) {
          p.yaw+=.129*fidget
          p.lift=(role==='p'?.204:.149)*arc(u,b+.04,c+.075)
        }
        if(role==='r'||king)p.blink=accent(u,a-.043,a,a+.071)
      } else {
        p.headYaw+=.173*fidget
        if(horse)p.left.y+=.032*fidget
        p.stretch-=.025*hit
        p.blink=king?bell:hit
        if(king)p.lift=.12*arc(u,b-.111,b+.086)
        if(second) {
          p.blink=beat(u,a-.104,a+.04,c-.127,c-.068)
          p.lift=.171*arc(u,c-.113,c+.049)
        }
      }
      break
    }
    case 'photo': {
      // Hold each exposure absolutely still. The second, unplanned pose
      // sneaks in only once the first shutter has closed.
      if(!win) {
        p.blink=king?answer:Math.max(hit,answer)
        p.stretch-=.057*hit
        p.headPitch+=.142*answer
      } else if((role==='p'&&!second)||king) {
        p.lift=(role==='p'?.21:.085)*arc(u,b+.115,c-.028)
        p.stretch-=.102*accent(u,b+.029,b+.095,b+.163)
      }
      break
    }
    case 'pancake': {
      const fly=arc(u,b-.053,c-.036)
      p.headPitch-=.08*fly
      if(win) {
        p.lift=(horse?.207:role==='r'?.057:.112)*arc(u,b-.08,b+.124)
        p.stretch-=.074*wind
        p.yaw+=.173*fly
        p.blink=hit
      } else {
        p.headYaw+=.269*fly
        p.yaw-=.137*fly
        p.blink=answer
        p.roll+=.057*answer
        p.lift=(king?.177:.066)*arc(u,c-.188,c)
      }
      break
    }
  }

  p.yaw*=s
  p.headYaw*=s*voice
  p.headRoll*=s*voice
  p.roll*=s*voice
  p.lift*=voice
  // Counter the horizontal spread that otherwise comes with a deep crouch.
  p.scale-=.033*active+Math.max(0,1-p.stretch)*.44
  if(horse){
    p.headYaw*=.51
    p.roll*=.48
    p.aim=.65*active
  }
  if(style==='medieval'||style==='modern') {
    // Keep elbows in while raising the hand all the way above the head.
    p.left.compact=p.right.compact=true
    p.roll*=.61
    if(king||role==='q')p.scale-=.028*active
  }else if(style==='court'){
    p.roll*=.69
    if(role==='q')p.scale-=.018*active
  }else if(style==='festival'){
    p.roll*=.63
    if(horse) {
      p.aim=.82*active
      p.headYaw*=.72
      p.yaw*=.66
      // Retract the long muzzle before the first glance, including when
      // the train's doors pull the body sharply sideways.
      p.pitch-=.076*beat(t,0,.069,.938,1)
      p.stretch+=.063*active
    }
    if(king||role==='q') {
      p.headRoll*=.72
      p.headPitch*=.86
    }
  }
  finish(p,role)
  // The larger human plinths reach a little further than the lacquer bases.
  const tilt=Math.hypot(p.pitch,p.roll)
  p.lift=Math.max(p.lift,.349*tilt*p.scale)
  return p
}
