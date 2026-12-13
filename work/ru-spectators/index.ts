import type { SetStyle } from '../../src/game/options'
import { restPose, type Pose, type Role, type Side } from '../choreography/model'
import { accent, beat, random } from '../choreography/motion'

// Horizontal component of the upright axis at full lean. Each rig has a
// different neck height. Keep the head about a sixth of a square off center.
const carved = { p:.278, n:.214, b:.198, r:.218, q:.175, k:.158 }
const fantasy = { p:.311, n:.248, b:.256, r:.26, q:.238, k:.219 }
const portrait = { p:.266, n:.216, b:.212, r:.218, q:.2, k:.189 }

// Contact radii at the bottom of the beveled bases, including role scale.
const wood = { p:.249, n:.288, b:.28, r:.291, q:.306, k:.327 }
const boot = { p:.265, n:.302, b:.292, r:.312, q:.3, k:.321 }
const brass = { p:.269, n:.309, b:.309, r:.309, q:.318, k:.331 }

/** A foreground spectator makes room, then steals a look back. Supply
 * actionTime, the direction to clear into and the figure's resting yaw.
 * Keep the base centered on the original square and use bearing/reveal 0. */
export function spectatorPose(role:Role, style:SetStyle, t:number, side:Side, seed:number, restYaw=0):Pose {
  const p=restPose()
  if (!(t>.01 && t<.9)) return p
  const u=t+.016*(random(seed)-.5)*beat(t,.01,.1,.76,.89)
  let lean:number, dip:number
  switch(role) {
    case 'p': { // Gives up the view. Can't quite give up watching.
      lean=beat(u,.036,.184,.67,.825)+.09*accent(u,.073,.147,.211)
      const peek=beat(u,.234,.335,.645,.866)
      dip=.256*beat(u,.047,.202,.692,.846)-.048*peek
      p.headYaw=-side*.32*peek
      p.headRoll=side*.185*peek
      p.headPitch=-.29*peek
      p.blink=accent(u,.108,.155,.212)
      if(peek>.5)p.face='smile'
      break
    }
    case 'n': { // Tries to swallow a laugh. One buck escapes.
      const hiccup=accent(u,.261,.306,.397)
      lean=beat(u,.057,.195,.647,.814)+.075*hiccup
      dip=.211*lean+.052*hiccup
      p.headPitch=-.139*lean+.114*hiccup
      p.headRoll=-side*.083*hiccup
      p.headYaw=-side*.171*lean
      p.blink=hiccup
      if(lean>.55)p.face='smug'
      break
    }
    case 'b': { // A courtly bow conveniently puts an ear closer.
      lean=beat(u,.031,.23,.635,.851)
      const listen=beat(u,.179,.321,.684,.883)
      dip=.225*lean+.058*accent(u,.067,.219,.362)
      p.headPitch=.082*lean-.194*listen
      p.headRoll=-side*.134*listen
      p.headYaw=side*.192*listen
      p.blink=accent(u,.115,.217,.297)
      if(listen>.5)p.face='smug'
      break
    }
    case 'r': { // Clears the aisle in two precise right-angle steps.
      lean=beat(u,.076,.221,.68,.792)
      dip=.24*beat(u,.029,.128,.776,.881)
      p.headRoll=side*.247*lean
      p.headPitch=-.72*dip
      p.headYaw=-side*.19*beat(u,.226,.288,.621,.696)
      break
    }
    case 'q': { // Yields the floor, keeps the crown level.
      lean=beat(u,.048,.232,.642,.872)
      dip=.209*beat(u,.097,.239,.635,.794)
      p.headRoll=side*.243*lean
      p.headPitch=-1.28*dip
      p.headYaw=-side*.261*beat(u,.059,.19,.675,.887)
      p.blink=accent(u,.61,.67,.74)
      if(lean>.55)p.face='smug'
      break
    }
    case 'k': { // Hides first. Checks whether anyone saw. Resumes command.
      lean=beat(u,.027,.147,.688,.837)
      const peek=beat(u,.289,.377,.6,.713)
      dip=.27*beat(u,.043,.161,.697,.812)-.059*peek
      p.headPitch=.109*lean-.414*peek-.113*accent(u,.743,.823,.89)
      p.headYaw=-side*.283*peek
      p.headRoll=side*.151*peek
      p.blink=beat(u,.062,.137,.232,.31)
      if(lean>.5)p.face='scared'
      break
    }
  }
  const court=style==='court', festival=style==='festival'
  if(court) {
    // Even a knight with a photo moves as a single piece of wood.
    p.headPitch=p.headYaw=p.headRoll=p.blink=0
    p.face='neutral'
    if(role==='n')dip*=.77
    if(role==='k')dip*=.87
    if(role==='r')dip*=1.25
  }else if(festival){
    // Tuck the chin without swinging a long muzzle into the next rank.
    // Keep circular photo frames round on this single-piece rig.
    p.scale=1-(role==='n'||role==='k' ? .103 : .084)*lean
    dip*=role==='n'?.10:role==='k'?.33:.52
    if(role==='n'){
      p.aim=.64*lean
      p.headYaw=-side*.253*lean
    }
  }else{
    // Only shoulders and chest compress on the human rigs.
    p.stretch-=.32*dip
  }
  const x=side*lean*(court?carved:festival?fantasy:portrait)[role]
  const y=Math.sqrt(1-x*x-dip*dip)
  // Bring the camera-space lean back to the figure's local YXZ frame.
  // An Ebony knight keeps its profile and forward-facing photo.
  const yaw=restYaw*(1-p.aim)
  const c=Math.cos(yaw), s=Math.sin(yaw)
  const rig=court?.92:1
  p.roll=-Math.asin(x*c-dip*s)/rig
  p.pitch=Math.atan2(x*s+dip*c,y)/rig
  const radius=(court?wood:festival?boot:brass)[role]
  p.lift=p.scale*Math.max(0,radius*Math.hypot(x,dip)-(court?.0016:.005)*y)
  return p
}
