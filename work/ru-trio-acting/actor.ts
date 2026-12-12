import type { Gesture, Pose, Role, Side } from '../choreography/model'
import { restPose } from '../choreography/model'
import { accent, beat, blink, finish, hand, ramp, random, wave } from '../choreography/motion'
import { jump, place } from '../ru-acting/business'
import { speak } from '../ru-acting/gestures'
import type { trios } from '../ru-trios'

export type Seat=0|1|2
export type Script=typeof trios[number]
export type Id=Script['id']
export type Play=(a:Actor)=>void
export type Book=Partial<Record<Id,Play>>

/** World offsets are always measured from the unturned mark. X to the right,
 * Z towards the audience. The local arm targets are positive out, up, front. */
export class Actor {
  readonly p=restPose()
  readonly role:Role
  x=0
  z=0
  constructor(readonly scene:Script,readonly i:Seat,readonly t:number,readonly seed:number){
    this.role=scene.cast[i]
    this.p.aim=1
  }
  at(start:number,end:number){return ramp(this.t,start,end)}
  on(start:number,peak:number,stop:number,end:number){return beat(this.t,start,peak,stop,end)}
  hit(start:number,peak:number,end:number){return accent(this.t,start,peak,end)}
  head(dir:number,pitch=0,lean=0,shoulders=.323){
    this.p.yaw+=shoulders*dir
    this.p.headYaw+=(this.role==='n'?.363:.514)*dir
    this.p.headPitch+=pitch
    this.p.headRoll+=lean
  }
  arm(s:Side,w:number,x:number,y:number,z:number,r=0,g:Gesture='open'){
    place(this.p,s,w,x-.31,y-.37,z-.1,r,g)
  }
  both(w:number,x:number,y:number,z:number,r=0,g:Gesture='open'){
    this.arm(-1,w,x,y,z,r,g)
    this.arm(1,w,x,y,z,r,g)
  }
  point(s:Side,w:number,y=.526){
    this.arm(s,w,.393,y,.181,-1.232,'point')
  }
  chest(s:Side,w:number){this.arm(s,w,.128,.468,.258,.728,'fist')}
  lead(t0:number,t1:number,height:number){return jump(this.p,this.t,t0,t1,height)}
  /** Half-strength speech accents, leaving each character's arms and
   * shoulders available for the physical part of their own story. */
  voice(s:Side,intensity=.59){
    const {t,scene,i,seed,p}=this
    const j=Math.floor(t)
    for(let l=Math.max(0,j-1);l<=Math.min(scene.lines.length-1,j+1);l++){
      const [speaker,cue]=scene.lines[l]
      if(speaker!==i||t-l<-.1||t-l>1.06)continue
      const q=restPose()
      speak(q,this.role,s,cue,t-l,seed+37*l+i*103)
      if(q.face!=='neutral')p.face=q.face
      p.stretch+=(q.stretch-1)*intensity
      p.headYaw+=q.headYaw*intensity
      p.headPitch+=q.headPitch*intensity
      p.headRoll+=q.headRoll*intensity
      p.pitch+=q.pitch*intensity
      p.roll+=q.roll*intensity
      p.lift+=q.lift*intensity
      blink(p,q.blink)
      for(const side of [-1,1] as const){
        const h=side===-1?q.left:q.right
        hand(p,side,intensity,h.x*side,h.y,h.z,h.roll*side,h.gesture)
      }
    }
  }
  breathe(){
    const {scene,i,t,p,seed}=this
    const w=this.on(0,.193,scene.lines.length-.637,scene.lines.length)
    p.stretch+=.017*w*wave(t,.614+.106*i,random(seed,21+i))
    p.headRoll+=.021*w*wave(t,.713,random(seed,17+i))
    const l=Math.floor(t),at=.467+.276*random(seed,13*l+i)
    blink(p,accent(t-l,at-.056,at,at+.061))
  }
  pose():Pose{return finish(this.p,this.role)}
}
