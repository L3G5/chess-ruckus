import type {Routine} from '../choreography/routines'
import {TAU,accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,wave} from '../choreography/motion'

// Leave the board only after the prop is in sight. Give the horse time
// to spot what has gone wrong before the downward part of the parabola.
function jump(t:number,height:number,up:number,down:number,off:number){
  const rise=phase(t,off,up),fall=phase(t,down,.827)
  return (height-.205)*(1-(1-rise)**2-fall**2)+.205*arc(t,off,.827)
}

export const toss=(t:number)=>arc(t,.288,.685)
export const weigh=(t:number)=>beat(t,.193,.435,.56,.755)
export const skip=(t:number)=>TAU*(.244*ramp(t,.211,.431)+.756*ramp(t,.431,.75))

export const weighIn:Routine=['Weightless',811,({p,s,t,prep,land,recover})=>{
  const read=weigh(t),raise=beat(t,.021,.182,.866,.98)
  const cue=accent(t,.242,.457,.64)
  const jolt=accent(t,.686,.816,.911)
  const proud=beat(t,.383,.499,.624,.753)
  p.aim=.926*raise
  p.faceFront=p.aim
  p.advance=.44*ramp(t,.107,.379)+.56*ramp(t,.393,.794)
  p.side=s*(.07*read-.123*cue)
  p.lift=jump(t,1.688,.311,.545,.087)
  p.headYaw=.312*s*raise-.471*s*proud
  p.headPitch=.279*raise-.533*proud+.137*jolt
  p.roll=-s*(.102*prep-.135*cue+.264*jolt)
  p.pitch+=.117*read-.193*proud+.088*jolt
  p.stretch+=.132*proud-.095*jolt
  p.lookX=s*(.93*raise-.72*proud)
  p.lookY=-.676*raise+.923*proud
  hand(p,s,raise,.169,.074+.13*read-.139*land,.138,-.626,'fist')
  hand(p,opposite(s),raise,.112,.056,.161,-.854,'point')
  hand(p,opposite(s),proud,.112,.207,.015,.691,'open')
  hand(p,opposite(s),recover,.063,-.038,-.021,.173,'open')
  emote(p,'shock',raise)
  emote(p,'smug',proud)
  emote(p,'oops',jolt+recover)
  blink(p,accent(t,.681,.77,.868))
}]

export const iceCatch:Routine=['Catch the ice cream',846,({p,s,t,land,recover})=>{
  const fly=toss(t)
  const aim=beat(t,.012,.128,.918,.993)
  const settle=accent(t,.639,.704,.88)
  const letGo=accent(t,.18,.289,.403)
  p.aim=.923*aim
  p.faceFront=p.aim
  p.advance=ramp(t,.202,.768)
  p.side=s*(.175*arc(t,.123,.528)-.124*arc(t,.507,.798))
  p.lift=jump(t,1.55,.428,.479,.096)
  p.yaw=s*(.27*letGo-.34*settle)
  p.headYaw=s*(.231*aim-.553*fly-.49*settle)
  p.headPitch=.097*aim-.578*fly+.312*settle
  p.headRoll=-s*(.148*letGo+.227*recover)
  p.pitch+=.193*letGo-.174*fly+.118*land
  p.roll=s*(.184*letGo-.175*fly+.114*settle)
  p.stretch+=.128*letGo-.079*settle
  p.lookX=s*(.639*aim-.711*fly-1.07*settle)
  p.lookY=.927*fly-.47*settle
  hand(p,s,aim,.134,.062+.125*letGo-.118*fly,.162,-.282,'fist')
  hand(p,opposite(s),aim,.127,.061+.138*fly-.09*settle,.161,-.548,'open')
  hand(p,opposite(s),settle,.012,.092,.046,-.781,'fist')
  hand(p,s,recover,.033,.135,.068,-.891,'point')
  emote(p,'smug',aim)
  emote(p,'shock',fly)
  emote(p,'oops',settle)
  emote(p,'smile',recover)
  blink(p,accent(t,.621,.675,.749))
}]

export const skipping:Routine=['Four hooves, one rope',874,({p,s,t,land,recover})=>{
  const grip=beat(t,.021,.166,.86,.98)
  const tuck=accent(t,.27,.429,.587)
  const shrug=accent(t,.555,.667,.794)
  const trip=accent(t,.737,.828,.924)
  const angle=skip(t)
  p.advance=.23*ramp(t,.159,.407)+.77*ramp(t,.346,.754)
  p.side=s*(.174*arc(t,.172,.735)+.03*wave(t)*grip)
  p.lift=jump(t,1.814,.368,.585,.129)
  p.aim=.938*grip
  p.faceFront=p.aim
  p.pitch=.193*tuck-.123*shrug+.196*land
  p.roll=s*(.126*tuck-.187*shrug+.107*trip)
  p.headRoll=s*(.211*trip-.161*recover)
  p.headPitch=.201*grip+.184*tuck-.472*shrug-.288*recover
  p.headYaw=s*(.294*grip-.61*shrug-.455*recover)
  p.stretch+=-.169*tuck+.084*shrug-.056*trip
  p.lookX=s*(.68*tuck-.842*shrug)
  p.lookY=.98*shrug-.937*tuck-.62*trip
  both(p,grip,.163+.047*shrug,.031-.08*Math.sin(angle)+.116*recover,
    .117+.087*Math.cos(angle),-.424-.34*Math.cos(angle),'fist')
  blink(p,accent(t,.347,.426,.503)+accent(t,.741,.82,.879))
  emote(p,'smile',grip)
  emote(p,'shock',tuck)
  emote(p,'oops',shrug+trip)
  emote(p,'smug',recover)
}]
