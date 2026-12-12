import { restPose, type Face, type Gesture, type Side, type Role } from '../choreography/model'
import { accent, beat, blink, emote, finish, ramp, random, wave } from '../choreography/motion'
import { jump, place } from '../ru-acting/business'
import type { finales } from '../ru-finales'

export type Script = typeof finales[number]
export type Seat = 0|1
type Dialogue = {
  readonly cast: readonly [Role,Role]
  readonly lines: ReadonlyArray<readonly [Seat,...unknown[]]>
}
export type Play = (actor:Actor)=>void
export type Book = Partial<Record<Script['id'],Play>>

/** One clock runs through all the lines. Arms use outward, up and forward
 * in the actor's frame. Floor contacts use the audience's frame. */
export class Actor {
  readonly p=restPose()
  readonly role:Role
  readonly s:Side
  x=0
  z=0
  constructor(readonly scene:Dialogue,readonly i:Seat,readonly t:number,seed:number){
    const p=this.p
    this.s=i===0?1:-1
    this.role=scene.cast[i]
    p.aim=1
    const l=Math.floor(t),u=t-l
    const live=beat(t,0,.18,scene.lines.length-.51,scene.lines.length)
    p.stretch+=.013*wave(t,.7+.089*i,random(seed,i))*live
    p.headRoll+=.018*wave(t,.581,random(seed,6+i))*live
    const eye=.5+.27*random(seed,l*7+i)
    blink(p,accent(u,eye-.049,eye,eye+.058))
    if(scene.lines[l]?.[0]===i){
      const start=.133+.096*random(seed,l*11+i)
      const stress=accent(u,.007,start,.362)+.73*accent(u,.401,.49+start,.861)
      p.headPitch+=.064*stress
      p.stretch+=.032*stress
    }
  }
  at(a:number,b:number){return ramp(this.t,a,b)}
  on(a:number,b:number,c:number,d:number){return beat(this.t,a,b,c,d)}
  hit(a:number,b:number,c:number){return accent(this.t,a,b,c)}
  hop(a:number,b:number,h:number){return jump(this.p,this.t,a,b,h)}
  face(f:Face,w=1){emote(this.p,f,w)}
  shut(w:number){blink(this.p,Math.min(1,w))}
  /** Direction to look, with the neck leading and shoulders following. */
  look(dir:number,down=0,tilt=0,turn=.313){
    this.p.yaw+=turn*dir
    this.p.headYaw+=(this.role==='n'?.379:.535)*dir
    this.p.headPitch+=down
    this.p.headRoll+=tilt
  }
  hand(s:Side,w:number,x:number,y:number,z:number,r=0,g:Gesture='open'){
    place(this.p,s,w,x-.31,y-.37,z-.1,r,g)
  }
  both(w:number,x:number,y:number,z:number,r=0,g:Gesture='open'){
    this.hand(-1,w,x,y,z,r,g)
    this.hand(1,w,x,y,z,r,g)
  }
  heart(s:Side,w:number){this.hand(s,w,.109,.484,.286,.73,'fist')}
  /** Invert the body (Euler YXZ) to put a wrist on a shared mark. Glove
   * offsets and reach vary by a few hundredths between the four companies. */
  touch(s:Side,w:number,x:number,y:number,z:number,r=0,g:Gesture='open'){
    if(w<=0)return
    const p=this.p
    const {lift}=finish({...p},this.role)
    const dx=x+this.s*.57-this.x,dy=y-lift,dz=z-this.z
    const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw)
    const cx=Math.cos(p.pitch),sx=Math.sin(p.pitch)
    const cz=Math.cos(p.roll),sz=Math.sin(p.roll)
    const a=cy*dx-sy*dz,b=sy*dx+cy*dz,c=cx*dy+sx*b
    const h=1+.81*(p.stretch-1),k=Math.sqrt(h)
    this.hand(s,w,s*(cz*a+sz*c)*k,(cz*c-sz*a)/h,(cx*b-sx*dy)*k,r,g)
  }
}
