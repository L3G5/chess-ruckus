import { restPose, type Face, type Gesture, type Pose, type Role, type Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, finish, glove, opposite, ramp, random, wave } from '../choreography/motion'
import { play, type Mark } from '../ru-live-acting/marks'
import type { courtParts } from '../ru-personal-court'
import type { Era } from '../eras'

export type Name = keyof typeof courtParts
type Shape = Exclude<Mark,'finger'>
type Track = readonly [from:Shape, to:Shape, mime:(a:Actor)=>void]
export type Show = Record<Name, readonly [lead:Track, witness:Track, callback:Track]>

/** Line time 0–2 for the conversation, 0–1 for the solo. Positive turn
 * means towards the other player. A raised palm starts at its wrist. */
class Actor {
  readonly p = restPose()
  constructor(readonly t:number, readonly s:Side) {}
  step(at:number, duration=.17) { return ramp(this.t,at-duration,at) }
  hit(at:number, width=.123) { return accent(this.t,at-width,at,at+width) }
  hold(from:number,to:number,width=.125) { return beat(this.t,from-width,from,to,to+width) }
  sway(from:number,to:number,cycles=1) {
    return wave(clamp((this.t-from)/(to-from)),cycles)
  }
  face(face:Face, w:number) { if(w>.43)this.p.face=face }
  shut(w:number) { blink(this.p,w) }
  blink(at:number,width=.061) { this.shut(this.hit(at,width)) }
  look(w:number,x:number,y:number) {
    const p=this.p
    p.headYaw+=w*(this.s*x-p.headYaw-p.yaw)
    p.headPitch+=w*(y-p.headPitch-p.pitch)
  }
  see(at:number,x:number,y:number,duration=.16) { this.look(this.step(at,duration),x,y) }
  nod(at:number,size=.234) { this.p.headPitch+=size*this.hit(at); this.p.stretch-=.17*size*this.hit(at+.022) }
  tilt(value:number) { this.p.roll+=this.s*value; this.p.headRoll+=this.s*.89*value }
  turn(value:number) { this.p.yaw+=this.s*value; this.p.headYaw+=this.s*.66*value }
  rise(value:number) { this.p.stretch+=value }
  bow(at:number,depth=.24,width=.16) {
    const w=depth*this.hit(at,width)
    this.rise(-w*.63); this.p.pitch+=w*.57; this.p.headPitch+=w*1.12
    this.blink(at)
  }
  hop(at:number,height=.103,span=.21) {
    const u=at-span*.5,v=at+span*.5
    this.p.lift+=height*arc(this.t,u,v)
    this.rise(height*(.72*this.hit(at,span*.51)-.97*this.hit(u-.024,.094)-1.17*this.hit(v+.025,.112)))
  }
  startle(at:number,size=1) {
    this.hop(at,.078*size,.16)
    const w=this.hit(at,.139)
    this.blink(at-.054); this.p.headPitch-=.275*w*size; this.face('shock',w)
  }
  hand(side:Side,w:number,out:number,up:number,z:number,turn:number,gesture:Gesture) {
    const h=glove(this.p,side)
    h.x+=w*(side*out-h.x)
    h.y+=w*(up-h.y)
    h.z+=w*(z-h.z)
    h.roll+=w*(side*turn-h.roll)
    if(w>.36)h.gesture=gesture
  }
  far(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    this.hand(opposite(this.s),w,out,up,z,turn,gesture)
  }
  near(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    this.hand(this.s,w,out,up,z,turn,gesture)
  }
  both(w:number,out:number,up:number,z:number,turn=0,gesture:Gesture='open') {
    this.far(w,out,up,z,turn,gesture); this.near(w,out,up,z,turn,gesture)
  }
  // The hand works on something small. Follow its progress with the chin.
  write(at:number,near=false) {
    const w=this.hold(at-.135,at+.12), scribble=this.sway(at-.155,at+.173,2)
    const out=-.193+.147*this.step(at+.14,.253)
    this.hand(near?this.s:opposite(this.s),w,out,.08+.062*scribble,.228,.46+.46*scribble,'point')
    this.look(w,(near?1:-1)*(.56+out*2),.389+.046*scribble)
  }
  tap(at:number,near=false) {
    const w=this.hit(at,.133)
    this.hand(near?this.s:opposite(this.s),w,-.139,-.01,.222,1.81,'point')
    this.nod(at+.027,.167)
  }
  wave(at:number,count=2) {
    const v=this.sway(at-.199,at+.24,count)
    this.far(this.hold(at-.129,at+.168),.012,.327+.052*v,.046,.67*v)
    this.tilt(.054*v)
  }
  signal(at:number) {
    const v=this.hit(at,.133)
    this.far(this.hold(at-.135,at+.078),-.044-.091*v,.348-.31*v,.151+.059*v,-.27+1.79*v,'point')
    this.nod(at+.018)
  }
  spread(at:number) {
    const w=this.step(at,.234)
    this.both(this.hold(at-.227,at+.234),-.192+.241*w,.104+.093*w,.224-.171*w,-.29-.78*w)
    this.rise(.081*this.hit(at,.18))
  }
  clap(at:number) {
    const w=this.hit(at,.11)
    this.both(this.hold(at-.07,at+.064),-.026-.204*w,.116+.02*w,.208,-.59+.58*w)
    this.blink(at)
  }
  grip(at:number,near=false) {
    const v=this.hit(at,.141)
    this.hand(near?this.s:opposite(this.s),v,-.155,.121,.185,.72,'fist')
    this.rise(-.053*v)
  }
  offer(at:number,near=true) {
    this.hand(near?this.s:opposite(this.s),this.step(at),-.106,.063,.205,-1.24,'open')
    this.nod(at,.14)
  }
  taste(at:number) {
    const w=this.hit(at,.176)
    this.far(w,-.165,.152,.219,.591,'fist')
    this.p.headPitch+=.212*w-.194*this.hit(at-.137)
    this.blink(at,.121); this.rise(-.097*w)
  }
  listen(at:number) {
    const w=this.hold(at-.059,at+.115,.167)
    this.near(w,.034,.283,.035,-.06)
    this.tilt(-.109*w)
    this.p.headRoll-=this.s*.214*w
  }
  scan(left:number,right:number,down=.021) {
    this.see(left,-.622,down); this.see(right,.653,down,.212)
  }
  rock(at:number,width=.246) {
    const w=this.sway(at-width,at+width)
    this.tilt(.143*w); this.turn(.174*w)
  }
  wind(at:number) {
    const w=this.hit(at,.208)
    this.rise(.146*w); this.p.headPitch-=.27*w; this.p.pitch-=.124*w
  }
  sneeze(at:number) {
    this.wind(at-.178); this.bow(at,.37,.109)
    const w=this.hit(at,.142)
    this.both(w,-.127,.184,.194,.693); this.face('oops',w)
  }
}

const woodSocket={p:.259,n:.304,b:.295,r:.307,q:.325,k:.349}
const woodEyes={p:.263,n:.438,b:.39,r:.27,q:.496,k:.574}
const toyEyes={p:.283,n:.422,b:.321,r:.298,q:.366,k:.42}

/** Route a raised hand outside the temple. Keep lower hands in front of
 * the chin. Positive local X points towards the right of the audience. */
function fit(p:Pose,role:Role,era:Era,w:number) {
  const human=era==='modern'||era==='medieval'
  const toy=era==='festival', horse=toy&&role==='n'
  if(horse) {
    // A toy knight's muzzle projects considerably farther than a chin.
    p.pitch=clamp(p.pitch,-.04,.04)
    p.headPitch=clamp(p.headPitch,-.349,.194)
    p.stretch=Math.max(1,p.stretch)
  }
  if(human||toy)p.roll=clamp(p.roll,-.083,.083)
  if(!human) {
    p.pitch=clamp(p.pitch,-.111,toy?.082:.111)
    p.yaw=clamp(p.yaw,-.364,.364)
    if(horse)p.headYaw=clamp(p.headYaw+p.yaw,-.554,.554)-p.yaw
    p.stretch=Math.max(.8,p.stretch)
  }
  const eyes=(toy?toyEyes:woodEyes)[role]-.206*Math.max(-.21,p.headPitch-.08)
  const socket=toy?(role==='p'?.274:.3):woodSocket[role]
  for(const s of [-1,1] as const) {
    const h=glove(p,s)
    if(human) {
      // An elbow in a loose sleeve needs a little extra forward reach.
      const up=ramp(h.y,-.006,.175)*w
      h.z+=up*Math.max(0,.27-h.z)
      const maxX=-.041-.052*up+s*p.roll*.52
      h.x-=s*w*Math.max(0,s*h.x-maxX)
      h.y-=.046*ramp(h.y,.171,.268)
      h.scale-=w*.088+.051*up
      continue
    }
    const close=ramp(h.y,eyes-.343,eyes-.17)*w
    const high=ramp(h.y,eyes-.286,eyes-.073)*w
    const temple=high*(1-ramp(h.z,.083,.22))
    const chin=close*(1-temple)
    const tip=ramp(-s*h.roll,.07,1.268)
    h.x+=s*temple*(.038-s*h.x)
    h.z+=chin*Math.max(0,.284-h.z)
    h.z+=temple*((toy?-.09:-.123)-h.z)
    h.y-=close*(1-temple**3)*Math.max(0,h.y-eyes+(toy?.253:.282))
    h.roll-=s*temple*Math.max(0,s*h.roll+.315)
    h.scale-=w*(.129+.052*tip)+.051*close
    const crowd=toy?.043:role==='p'?-.037:-.018
    const limit=-crowd-.1*tip+s*p.roll*.5-.61*s*p.yaw*(.1+h.z)
    h.x-=s*w*Math.max(0,s*h.x-limit)
    // Leave room for fingers even if the board is viewed at an angle.
    const x=socket+s*h.x,z=.1+h.z
    const radius=.405*Math.sqrt(p.stretch)-Math.max(0,p.pitch)*(.39+h.y)
    const ratio=1-w*Math.max(0,1-radius/Math.hypot(x,z))
    h.x=s*(x*ratio-socket)
    h.z=z*ratio-.1
  }
}

export function perform(track:Track,era:Era,role:Role,part:0|1,solo:boolean,time:number,side:Side,seed:number):Pose {
  const a=new Actor(time,side)
  const p=a.p
  const delay=random(seed,part+7)*.029
  const enter=part?.138+delay:0, stop=solo?1:2
  const w=beat(time,enter,enter+.194,stop-.189,stop)
  if(!w)return p
  const turn=solo?.556:part?1.186:1.493
  const change=a.step(turn+delay,solo?.215:part?.26:.252)
  // Take the static shape from the two-line repertoire after its action.
  p.yaw=side*(solo?.029:.148)
  p.headYaw=side*(solo?.078:.367)
  play(p,side,track[0],.7,1-change)
  play(p,side,track[1],.7,change)
  const talk=time-part
  const stress=accent(talk,.087,.204+delay,.316)
  p.headPitch+=.083*stress
  p.stretch+=.038*stress+.01*wave(time,.74,random(seed,part+21))
  p.headRoll+=side*.023*wave(time,1.02,random(seed,part+27))
  if(!solo)a.blink((part?.937:.826)+delay)
  track[2](a)
  p.pitch=clamp(p.pitch,-.16,.16)
  p.roll=clamp(p.roll,-.125,.125)
  p.stretch=clamp(p.stretch,.742,1.183)
  p.headPitch=clamp(p.headPitch,-.54,.55)
  p.headYaw=clamp(p.headYaw,-.91,.91)
  if(era!=='court')p.roll+=side*.059
  p.pitch*=w; p.roll*=w; p.lift*=w; p.yaw*=w
  p.headYaw*=w; p.headPitch*=w; p.headRoll*=w
  p.stretch=1+(p.stretch-1)*w
  p.blink*=w
  if(w<.24)p.face='neutral'
  for(const h of [p.left,p.right]) {
    h.x*=w; h.y*=w; h.z*=w; h.roll*=w
    if(w<.24)h.gesture='fist'
  }
  fit(p,role,era,w)
  p.aim=w
  p.yaw-=side*Math.PI/2*w
  return finish(p,'k')
}
