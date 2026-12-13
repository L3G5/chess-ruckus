import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, clamp, emote, hand, opposite, ramp, random } from '../choreography/motion'
import { bell, exam, jump, land, release, thud } from './marks'

export const houseCall:Act=['The walls have ears',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court', plush=spec.style==='festival'
  const human=!wood&&!plush
  const tight=spec.crowded!==false
  const portrait=spec.photo&&!human
  const flair=random(spec.seed,3)
  const q=exam(t,spec.style)
  const hear=beat(t,.166,.293,.466,.525)
  p.left.compact=p.right.compact=true
  if(victim){
    // Hold very still. First the lintel moves, then the entire building.
    const inhale=beat(t,.079,.245,.457,jump)
    const point=beat(t,.29,.425,.458,.508)
    const flail=beat(t,.48,.531,.611,.699)
    const indignation=ramp(t,.584,.655)
    const sink=ramp(t,.661,.761)
    p.aim=ramp(t,.048,.192)
    p.stretch=q.stretch
    p.pitch=q.pitch+.114*accent(t,thud,.688,.726)
    p.forward=-q.back-(tight?.236:.361)*sink-.074*ramp(t,release,.636)
    p.lift=q.lift
    p.yaw=near*(.312*indignation+1.36*sink)
    p.headYaw=near*(.636*beat(t,.079,.245,jump,.552)+.108*q.pulse+.85*q.kick+.407*indignation)
    p.headPitch=-.172*inhale-.211*q.pulse+.158*q.coil-.238*q.kick+.163*indignation
    p.headRoll=near*(.197*inhale-.246*q.pulse-.278*q.kick+.184*indignation)
    if(portrait){
      p.headYaw=near*((wood?1.825:.941)*beat(t,.096,.208,.587,.653)+.482*indignation)
      p.headPitch=-(wood?.278:.245)*inhale-.146*q.pulse-.324*q.kick-.19*indignation
      p.headRoll*=.18
    }
    p.lookX=-near*(.54*inhale+.616*indignation)
    p.lookY=.34*inhale+.62*point-.95*indignation
    hand(p,near,ramp(t,.054,.191),.046,-.052,-.245,-.187)
    hand(p,near,inhale,.009,.064*q.pulse,-.027,.122)
    hand(p,far,inhale,.016,.092,.168,.149)
    hand(p,far,point,.025,.246,.067,-.209,'point')
    if(wood&&portrait){
      // A portrait on the turret hangs lower than its carved mouth.
      hand(p,near,ramp(t,.004,.122),-.029,-.084,-.058)
      hand(p,near,flail,.067,-.018,.019,-.164,'fist')
    }else {
      hand(p,near,flail,tight?-.014:.081,.372,spec.photo?-.031:.043,-.851,'open',.113)
    }
    hand(p,far,flail,tight?.035:.113,.414,.172,-.336,'open',.112)
    hand(p,far,indignation,-.019,-.039,-.027,-.81,'point')
    blink(p,q.coil+.91*accent(t,.645,thud,.691))
    emote(p,'smile',inhale)
    emote(p,'oops',q.pulse)
    emote(p,'shock',flail)
    emote(p,'angry',indignation)
    retire(p,t,.674,.759)
    return
  }

  // Two small nods as he counts. The taut hose yanks his chin up.
  const mark=clamp(1-q.gap/Math.max(1,spec.distance))
  const hop=arc(t,.062,.274)
  const arrive=arc(t,plush?.655:.701,land)
  const pinch=beat(t,.103,.208,.466,.521)
  const pull=beat(t,jump,.541,release,.651)
  const startle=beat(t,.494,.53,.592,.646)
  const check=beat(t,.598,.682,.806,.908)
  const shrug=beat(t,.772,.834,.869,.975)
  p.advance=mark*ramp(t,.054,.276)+(1-mark)*ramp(t,.701,land)
  p.aim=beat(t,.024,.157,.828,.973)
  p.side=0
  p.stretch=1-.105*accent(t,.019,.061,.141)-.082*accent(t,.778,.806,.888)
  if(plush&&tight){
    // Give the plush sleeves room between two watching pawns.
    p.forward=-.082*beat(t,.593,.634,.704,.746)
    p.stretch+=.182*accent(t,.676,.727,.782)
  }
  p.lift=.115*hop+(plush?.128:.148)*arrive
  p.pitch=.068*hop-.041*accent(t,.65,.671,.701)
  p.roll=near*.043*hop
  p.headYaw=near*(.475*pinch+.231*hear+.472*startle+.263*check+.583*shrug)
  p.headPitch=.152*hop+.126*hear+.158*q.pulse-.318*startle+.493*check-.118*shrug
  p.headRoll=near*((.301+.166*flair)*hear-.174*q.pulse-.31*pull+.113*check-.172*shrug)
  p.lookX=-near*(.778*hear+.596*startle+.342*check)
  p.lookY=-.674*hear+.931*startle-.917*check
  if(portrait){
    p.headYaw+=near*(.167*hear+.31*check)
    p.headRoll*=.574
    p.headPitch*=.39
    p.headPitch-=.138*hear+.245*check+.145*shrug
  }
  if(plush)p.headPitch*=.61

  // Hold the stem under the heart. Catch it in both palms and rub.
  const f=bell(t,spec.style)
  const grip=beat(t,.03,.163,.818,.94)
  const loose=beat(t,jump,.534,.61,.653)
  const width=wood?.295:plush?.3:.31
  const palmY=plush?.381:.37, palmZ=plush?.097:.1
  const depth=(f.depth+f.stem+(plush?.057:.116)*f.warm)*(1-loose)+.094*loose
  const height=(f.height-.116+.068*f.warm+.011*f.rub)*(1-loose)+.324*loose
  const reach=(f.reach-f.handle+.109*f.warm)*(1-loose)+.431*loose
  hand(p,near,grip,depth-width,height-palmY,reach-palmZ,-.454-.49*loose,'fist')
  hand(p,near,loose,0,0,0,0,'open')
  hand(p,near,f.warm,0,0,0,.352,'open')
  hand(p,far,pinch,-.016,-.066,-.207,-.116,'fist')
  hand(p,far,hear,0,.039*q.pulse,0,.123*q.pulse)
  hand(p,far,beat(t,.49,.552,.60,.647),-.031,.042,-.156,-.467,'open')
  hand(p,far,f.warm,(plush?.081:.026)-width,(plush?.03:.051)-.069*f.rub,(plush?.388:.435)+.022*f.rub,-.083,'open')
  blink(p,accent(t,.282,.31,.341)+accent(t,.587,.61,.641)+accent(t,.689,.716,.753))
  emote(p,'smug',grip)
  emote(p,'shock',startle)
  emote(p,'oops',check)
  emote(p,'smile',shrug)
}]
