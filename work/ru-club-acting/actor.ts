import type { Gesture, Pose, Side } from '../choreography/model'
import { accent, beat, blink, opposite, ramp, wave } from '../choreography/motion'
import { jump, place } from '../ru-acting/business'
import type { Mark } from '../ru-live-acting/marks'
import type { clubBits } from '../ru-club'

export type Situation = keyof typeof clubBits
type Safe = Exclude<Mark,'finger'>
type Take = readonly [
  readonly [opening:Safe, listening:Safe, answer:Safe, reaction:Safe],
  action:(actor:Actor) => void,
]
export type Scenes<K extends Situation> = {
  [S in K]: readonly Take[] & { length:typeof clubBits[S]['length'] }
}

/** One frame of either part. Far is the arm with space outside the pair.
 * The cues below run in line units, so actors can interrupt and echo each
 * other even when an English caption needs more time than a Russian one. */
export class Actor {
  readonly o: Side
  constructor(
    readonly p:Pose, readonly s:Side, readonly t:number, readonly lead:boolean,
  ) { this.o=opposite(s) }

  hold(from:number, to:number, ease=.15) { return beat(this.t,from,from+ease,to,to+ease) }
  set(from:number, ease=.19) { return ramp(this.t,from,from+ease) }
  hit(at:number, width=.116) { return accent(this.t,at-width,at,at+width) }
  pulse(from:number, to:number, rate:number) {
    return this.hold(from,to,.095)*wave(this.t-from,rate)
  }
  blink(at:number,width=.065) { blink(this.p,this.hit(at,width)) }
  hop(start:number, height=.079, duration=.215) {
    return jump(this.p,this.t,start,start+duration,height)
  }
  // Target angles relative to the camera, including any turn of the base.
  look(w:number, turn:number, nod:number) {
    const {s,p}=this
    p.headYaw+=w*(s*turn-p.headYaw-(p.yaw+s*Math.PI/2))
    p.headPitch+=w*(nod-p.pitch-p.headPitch)
  }
  sway(w:number) {
    this.p.roll+=this.s*w
    this.p.headRoll+=this.s*w*.64
  }
  far(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    place(this.p,this.o,w,out,up,z,turn,gesture)
  }
  near(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    place(this.p,this.s,w,out,up,z,turn,gesture)
  }
  both(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    this.far(w,out,up,z,turn,gesture)
    this.near(w,out,up,z,turn,gesture)
  }
}
