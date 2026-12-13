import { restPose, type Pose, type Role, type Side } from '../choreography/model'
import { accent, beat, finish, hand, mirror, opposite, random } from '../choreography/motion'
import {
  type Wrist, back, belt, cheek, chest, chin, down, ear, finger, fist, high, hip,
  hold, hush, palm, point, pole, scoop, star, stop, wait,
} from '../ru-ensemble/marks'
import type { SetStyle } from '../../src/game/options'
import type { tieBits } from '../ru-ties'

type Cast=Role|'guest'|'child'
type Hands=readonly [Wrist,Wrist]
type Chorus=Record<Exclude<Cast,'k'>,readonly [Hands,Hands,Hands]>

// The lead hand of the reply king is on the left of the screen.
// Other actors can mirror the gesture without changing the common eyeline.
function arms(p:Pose,side:Side,w:number,[a,b]:Hands) {
  hand(p,side,w,a[0]-.31,a[1]-.37,a[2]-.10,a[3],a[4])
  hand(p,opposite(side),w,b[0]-.31,b[1]-.37,b[2]-.10,b[3],b[4])
}

// Keep the bases still while the elbows share the load of the platter.
const platter=palm(.218,.351,.32,1.81)
const grips=fist(.234,.332,.263,.661)
function carry(p:Pose,t:number,grip:Wrist) {
  const w=beat(t,0,.132,.867,1)
  arms(p,1,w,[grip,grip])
  for(const side of [-1,1] as const) {
    const h=side>0?p.right:p.left
    h.x+=.327*p.roll
    h.z-=.294*p.pitch
    h.y+=.27*p.pitch-.245*p.roll*side-.18*(p.stretch-1)
  }
}

const wide=palm(.317,.523,.102,.055)
const flag=palm(.313,.798,.027,.079)
const test=finger(.29,.258,.18,2.83)
const roller=fist(.108,.394,.305,.31)
const paint:Chorus={
  guest:[[test,hip],[flag,wide],[wide,palm(.319,.473,.016,.066)]],
  p:[[chin,chest],[high,high],[stop,down]],
  child:[[down,wait],[wide,wide],[ear,wide]],
  n:[[hold,back],[pole,high],[back,flag]],
  b:[[hush,hip],[ear,wide],[test,wait]],
  r:[[belt,belt],[stop,stop],[wide,wide]],
  q:[[cheek,hip],[high,wide],[flag,cheek]],
}

function wetPaint(p:Pose,part:Cast,t:number,s:Side) {
  const w=beat(t,0,.139,.857,1)
  const sweep=beat(t,.074,.18,.215,.361)+beat(t,.533,.72,.827,.99)
  const stick=accent(t,.34,.44,.567)
  if(part==='k') {
    // He is already planning a second coat as the other foot sticks.
    arms(p,1,w,[roller,hip])
    p.right.x+=.059*sweep
    p.right.y+=.039*stick-.02*sweep
    p.right.roll-=.38*sweep
    p.left.y+=.185*stick
    p.left.z+=.092*stick
    p.pitch=.052*w+.093*sweep-.095*stick
    p.roll=-.042*sweep
    p.headPitch=.189*w+.088*sweep-.09*stick
    p.headYaw=.38*sweep+.489*stick-.079*w
    p.headRoll=.139*stick
    p.stretch+=.077*stick-.126*sweep
    p.face=w<.27?'neutral':stick>.38?'oops':t<.54?'smile':'smug'
    p.blink=accent(t,.476,.515,.56)
  } else {
    const guest=part==='guest'
    const pull=beat(t,.277,.44,.857,1)
    const other=beat(t,.535,.72,.857,1)
    const check=beat(t,.478,.566,.574,.713)
    const [before,catchFoot,tryAgain]=paint[part]
    arms(p,s,w-pull,before)
    arms(p,s,pull-other,catchFoot)
    arms(p,s,other,tryAgain)
    p.pitch=.095*w-.147*pull+.067*other
    p.roll=s*(.135*pull-.275*other)
    p.headRoll=s*(.177*pull-.32*other)
    p.yaw=s*(.141*pull-.32*other)
    p.headYaw=-.34*w+.225*sweep+.381*pull+s*(.388*check-.119*other)
    p.headPitch=.184*w+.138*pull
    p.stretch+=(guest?.223:.164)*pull-.099*accent(t,.194,.289,.407)-.095*accent(t,.562,.642,.717)
    p.left.y+=.064*stick
    p.right.y+=.034*stick
    p.blink=accent(t,.357,.396,.433)
    p.face=w<.22?'neutral':t<.325?'smile':t<.59?'shock':part==='r'?'angry':'scared'
  }
}

// Two accidental jerks, then everybody queues for the next one.
const raised=fist(.267,.853,.136,.18)
const cue=finger(.246,.824,.094,.046)
const listen=palm(.318,.653,.029,.105)
const count:Chorus={
  guest:[[listen,hip],[flag,chest],[listen,hip]],
  p:[[hip,hip],[raised,raised],[point,hip]],
  child:[[ear,ear],[wide,wide],[ear,ear]],
  n:[[hold,hold],[raised,back],[raised,back]],
  b:[[point,chest],[cue,hip],[cue,belt]],
  r:[[belt,belt],[stop,stop],[stop,stop]],
  q:[[cheek,chest],[ear,hip],[ear,hip]],
}

function groove(p:Pose,part:Cast,t:number,s:Side) {
  const w=beat(t,0,.11,.848,1)
  const skip=(u:number)=>beat(u,.108,.18,.202,.294)
  const click=skip(t)+skip(t-.26)
  const early=beat(t,.527,.62,.848,1)
  const lean=click+early
  const eyes=beat(t,.535,.62,.829,.98)
  p.roll=-.183*lean
  p.pitch=.04*w-.073*lean
  p.stretch+=.058*w-.129*lean
  p.headRoll=-.255*lean+.233*eyes
  p.headPitch=.259*w-.188*lean-.046*eyes
  p.headYaw=(part==='k'?.179:-.32)*(w-eyes)+(part==='k'?.544:-.527)*eyes
  p.blink=accent(t,.115,.148,.179)+accent(t,.375,.408,.439)
  p.face=w<.2?'neutral':eyes>.28?part==='k'?'oops':'smug':part==='r'?'neutral':click>.28?'shock':'sad'
  if(part==='k')carry(p,t,grips)
  else {
    const [listen,jerk,waitForIt]=count[part]
    arms(p,s,w-lean,listen)
    arms(p,s,click,jerk)
    arms(p,s,early,waitForIt)
    p.yaw=.19*lean
  }
}

const tunnel=palm(.174,.471,.268,.28)
const party:Chorus={
  guest:[[chest,chest],[tunnel,tunnel],[flag,stop]],
  p:[[pole,pole],[tunnel,tunnel],[high,high]],
  child:[[chin,chin],[stop,stop],[ear,ear]],
  n:[[wide,wide],[back,back],[pole,back]],
  b:[[point,chest],[hush,belt],[cheek,chest]],
  r:[[hip,hip],[hold,hold],[stop,stop]],
  q:[[ear,hip],[chin,chest],[ear,cheek]],
}

function candle(p:Pose,part:Cast,t:number,s:Side) {
  const w=beat(t,0,.17,.857,1)
  const breathe=beat(t,0,.17,.227,.42)
  const guest=part==='guest'
  const puff=beat(t,.227,.42,guest?.724:.515,guest?.809:.676)
  const end=beat(t,.73,.812,.857,1)
  const astonished=beat(t,.719,.775,.879,1)
  p.pitch=-.131*breathe+.14*puff-.162*end
  p.stretch+=.164*breathe-.116*puff+.132*end
  p.headPitch=.279*breathe+.092*puff+.274*end+.097*astonished
  p.headRoll=s*(.073*breathe+.166*end)
  p.blink=beat(t,.342,.402,.466,.515)
  p.face=w<.18?'neutral':t<.325?'oops':t<.73&&(guest||t<.57)?'kiss':t<.73?'smug':'shock'
  if(part==='k'){
    p.headYaw=.143*w
    carry(p,t,platter)
  }else {
    const [inhale,blow,again]=party[part]
    const forward=beat(t,.227,.42,.73,.812)
    arms(p,s,w-forward-end,inhale)
    arms(p,s,forward,blow)
    arms(p,s,end,again)
    p.yaw=-.287*w
    p.roll=s*(.044*breathe-.056*puff)
    p.headYaw=-.213*w-.185*astonished
  }
}

const coins=palm(.2,.31,.279,1.498)
const clasp=fist(.238,.481,.14,.31)
const purse:Chorus={
  guest:[[cheek,hold],[coins,coins],[coins,coins]],
  p:[[high,high],[scoop,scoop],[scoop,scoop]],
  child:[[ear,ear],[hold,hold],[hold,point]],
  n:[[wide,back],[scoop,hip],[scoop,ear]],
  b:[[chin,belt],[ear,scoop],[star,scoop]],
  r:[[chest,chest],[scoop,belt],[scoop,belt]],
  q:[[stop,hip],[coins,chest],[coins,cheek]],
}

function moth(p:Pose,part:Cast,t:number,s:Side) {
  const w=beat(t,0,.2,.877,1)
  const shake=accent(t,.352,.42,.509)
  const up=beat(t,.636,.849,.877,1)
  const peep=beat(t,0,.2,.259,.422)
  const wait=beat(t,.259,.422,.877,1)
  const owner=part==='k'
  p.pitch=.126*peep+.047*wait-.113*up
  p.roll=s*(-.079*peep+.053*up)
  p.headPitch=.151*peep+.332*wait-.624*up
  p.headYaw=owner?.349*w+.117*up:-.441*peep-.456*up
  p.headRoll=s*(.162*peep-.211*up)
  p.stretch+=.098*peep-.062*shake+.143*up
  p.face=w<.21?'neutral':t<.372?'smile':t<.65?'sad':'oops'
  p.blink=accent(t,.469,.501,.536)
  if(owner) {
    const raise=beat(t,.216,.352,.486,.651)
    arms(p,1,w,[clasp,coins])
    p.right.y+=.105*raise-.165*shake
    p.right.roll+=1.8*beat(t,.236,.389,.862,1)
    p.left.y+=.163*peep
    p.left.x+=.094*peep
  } else {
    const [lean,expect,track]=purse[part]
    arms(p,s,peep,lean)
    arms(p,s,wait-up,expect)
    arms(p,s,up,track)
    p.yaw=-.226*peep
  }
}

const scenes={stalemate:wetPaint,threefold:groove,'fifty-move':candle,insufficient:moth}
// These match radiusOf(role) minus the wrist inset on the carved rig.
const carvedWrist={k:.349,q:.325,n:.304,r:.307,b:.295,p:.259}

/** Normalized show clock. The last mover's king carries the prop. All
 * remaining pieces follow the same cues regardless of their color. */
export function tiePose(reason:keyof typeof tieBits, role:Role, seed:number, t:number, first:boolean, style:SetStyle):Pose {
  const p=restPose()
  if(!(t>0&&t<1))return p
  const king=role==='k'
  const part:Cast=king?(first?'k':'guest'):role==='p'&&random(seed,4)<.5?'child':role
  const active=beat(t,0,.112,.887,1)
  const delay=king?0:(random(seed,2)-.5)*.032*active
  const side=king?(first?1:-1):mirror(seed)
  scenes[reason](p,part,t-delay,side)

  // Calibrate the x socket to each physical hand and keep the arms inside a rank.
  const human=style==='modern'||style==='medieval'
  const classic=style==='court'
  const horse=role==='n'
  if(human)p.left.compact=p.right.compact=true
  const socket=classic?carvedWrist[role]:human?.31:role==='p'?.274:.3
  const offset=(.31-socket)*active
  p.left.x-=offset
  p.right.x+=offset
  const weight=king?1:.90+.116*random(seed,3)
  p.roll*=(horse?.32:classic?.69:.65)*weight
  p.pitch*=(horse?.54:.88)*weight
  p.headRoll*=(style==='festival'?.79:1)*weight
  p.headYaw*=horse?.52:weight
  const shrink=human&&king?.066:style==='festival'?.056:.038
  p.scale-=shrink*active+.38*Math.max(0,1-p.stretch)
  if(style==='festival') {
    p.aim=active
    if(part==='k'&&reason==='fifty-move'){
      p.left.y-=.041*active
      p.right.y-=.041*active
    }
    if(king||role==='q'){
      p.headPitch*=.81
      p.headYaw*=.84
      p.roll*=.87
    }
    if(horse) {
      p.pitch-=.089*beat(t,0,.071,.93,1)
      p.headPitch*=.6
      p.stretch+=.075*active
    }
  }else if(classic&&horse)p.aim=.62*active
  finish(p,role)
  p.lift=Math.max(p.lift,.349*Math.hypot(p.pitch,p.roll)*p.scale)
  return p
}
