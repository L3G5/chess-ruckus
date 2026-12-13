import type { Act, Scene } from '../choreography/duet'
import type { Side } from '../choreography/model'
import { accent, arc, beat, blink, emote, finish, hand, opposite, phase, ramp, random, wave } from '../choreography/motion'

/** Meet on the camera side. Work back from the shared palm mark to
 * each shoulder after pitching the driver down to take the weight. */
function sharedGrip({p,spec,victim}:Scene, near:Side, reach:number, gap:number, lift:number, weight:number) {
  if (!reach) return
  const wood=spec.style==='court'
  const plush=spec.style==='festival'
  const size=wood||plush||!victim?1:1.027
  const radius=wood?.057:plush?.081:.028+.022*weight
  const socket=wood?victim?.325:.304:plush?.3:.31
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const y=Math.max(.128,Math.min(.896,lift-finish({...p},victim?'q':'n').lift))
  const z=gap*.5-radius
  const x=plush?.4:wood&&spec.photo?.366:.311
  const c=Math.cos(pitch),d=Math.sin(pitch)
  hand(p,near,reach,x/size-socket,
    (y*c+z*d)/size-(plush?.381:.37),
    (z*c-y*d)/size-(plush?.097:.1),
    victim?-.19:-.46,'open')
}

export const carriage:Act=['Royal carriage', scene=>{
  const {p,s,t,spec,victim}=scene
  const front=spec.cameraSide ? victim?opposite(spec.cameraSide):spec.cameraSide : s
  const other=opposite(front)
  const busy=spec.crowded!==false
  const plush=spec.style==='festival'
  const wood=spec.style==='court'
  const horse=plush||wood
  // The open-board pickup is just past three quarters of the route.
  // If another figure is alongside, she takes a running start instead.
  const height=busy?1.462:.681
  const gap=(busy?.91:.914)+(plush?.032:0)+(spec.photo&&horse?.067:0)
  const step=busy?0:gap-.509
  const tight=busy&&plush
  const hail=accent(t,.025,.174,.33)
  const weight=accent(t,.308,.354,.442)
  const ride=ramp(t,.349,.473)
  const reach=beat(t,victim?.182:.223,.33,.439,.5)
  const bend=accent(t,.452,.547,.677)
  const release=ramp(t,.439,.513)
  const stop=accent(t,.724,.758,.822)
  const handHeight=height+.218-.043*weight+(busy?.662:.787)*ride
  p.stretch=1
  if(busy)p.left.compact=p.right.compact=true

  if(victim) {
    // She flags him down and springs up onto the offered arm.
    const jump=(height-.681)*ramp(t,tight?.164:.218,.33)
    const fly=phase(t,.563,.664)
    const glance=accent(t,.565,.621,.681)
    const settle=accent(t,.656,.673,.705)
    p.aim=ramp(t,.013,.185)
    p.forward=-step*ramp(t,.194,.33)-(busy?.018:.445)*ramp(t,.439,.651)
    // The final bit of lift lets her go on waving while he drops.
    const hang=(busy?.088:.219)*ramp(t,.402,.526)
    p.lift=(jump+(busy?.788:.906)*ride+hang)*(1-fly*fly)+.061*arc(t,.664,.718)
    p.pitch=-.094*hail
    // Lean out of the way of a neighbour's muzzle before the jump.
    if(tight){
      p.side=-front*.033*accent(t,.135,.179,.219)
      p.forward+=.065*accent(t,.015,.106,.15)-.087*accent(t,.131,.196,.249)
    }
    p.stretch+=.052*hail-.099*accent(t,tight?.101:.159,tight?.163:.215,tight?.246:.299)-.181*settle
    p.yaw=front*1.532*release
    p.headPitch=-(tight?.129:.31)*hail-.179*weight+(spec.photo&&plush?.128:.403)*glance
    p.headYaw=front*(.399*hail+.256*weight+.605*accent(t,.356,.435,.502)+.357*glance)
    if(spec.photo&&horse)p.headYaw*=.43
    p.lookX=front*(.12*hail+.766*accent(t,.323,.385,.44)-.81*glance)
    p.lookY=.56*hail-.89*glance
    emote(p,'smug',p.aim)
    emote(p,'smile',ride)
    emote(p,'oops',glance)
    blink(p,accent(t,.386,.444,.482)+settle)
    hand(p,front,hail,plush?.17:.076,.491,.168,-.36,'open')
    hand(p,other,beat(t,.026,.17,.316,.386),plush?.017:-.052,-.067,.071,.32)
    if(plush){
      hand(p,front,accent(t,.01,.081,.163),.111,0,0)
      hand(p,other,accent(t,.342,.375,.43),.137,0,0)
    }
    sharedGrip(scene,front,reach,gap,handHeight,weight)

    // She needs both hands for the crowd. The royal wave carries on
    // through the turn, the sudden absence of transport and the bounce.
    for(const side of [front,other]) {
      const free=side===other
      const salute=free?ramp(t,.351,.427):release
      const tick=wave(phase(t,free?.39:.47,.733),free?2.9:2.25,free?0:.32)
      hand(p,side,salute,(plush?.187:busy?.109:.147)+.038*tick,.439-.067*tick,
        .037+(free?.035:0),-.394-.537*tick,'open',.136)
      hand(p,side,glance,.044,-.151,.006,-.541)
    }
    p.scale=1-ramp(t,busy?.58:.669,busy?.706:.777)
  } else {
    // Brake early. With a crowd he stays above the neighbouring hats.
    const high=1.55+.08*random(spec.seed,2)
    const start=accent(t,0,.058,.145)
    const rise=phase(t,.065,.241)
    const dive=ramp(t,.262,.33)
    const land=phase(t,.582,.749)
    const bank=beat(t,.444,.536,.574,.711)
    const glance=beat(t,.659,.764,.823,.976)
    const mark=1-(gap-step)/Math.max(1,spec.distance)
    p.advance=mark*ramp(t,.081,.296)+(1-mark)*ramp(t,busy?.607:.654,.749)
    // Turn and drop first. Wait for the waving arm to clear the
    // landing square before completing the last leg of the L.
    const bankDrop=(busy?.198:.899)*ramp(t,.477,.568)
    const approach=high*(2*rise-rise*rise)
    const pickup=height-.043*weight+(busy?.331:.554)*ride
    p.lift=(approach*(1-dive)+dive*pickup-bankDrop)*(1-land**3)
    p.side=front*((busy?.176:.351)*bend-.051*arc(t,.082,.286))
    p.aim=beat(t,.022,.229,.716,.923)
    p.pitch=-.115*start+.171*arc(t,.079,.285)+.197*weight-.121*ride*(1-release)+.113*stop
    p.roll=-front*.403*bank
    p.yaw=front*1.53*bank
    p.stretch+=-.154*start-.141*stop
    p.headYaw=front*(.266*hail+.269*weight+.309*accent(t,.393,.441,.535)+.483*glance)
    p.headPitch=.446*hail+.481*weight+.219*accent(t,.369,.433,.51)+.174*stop+.427*glance
    if(horse)p.headPitch-=.213*glance
    if(spec.photo)p.headPitch-=.138*stop+.178*glance
    p.headRoll=front*(.16*weight+.176*bend)
    p.lookX=front*(.777*accent(t,.385,.444,.541)-.681*glance)
    p.lookY=-.67*weight+.219*bend-.567*glance
    emote(p,'smile',p.aim)
    emote(p,'angry',bend)
    emote(p,'shock',glance)
    blink(p,start+stop)
    sharedGrip(scene,front,reach,gap,handHeight,weight)
    // The reins pull hard to one side. Then he checks the empty hand.
    hand(p,other,beat(t,.044,.226,.671,.887),-.074,.015+(horse?.094:.211)*bend,horse?.181:.247,-.18)
    hand(p,front,beat(t,.439,.516,.628,.716),-.117,.049-.167*bend,.241,-.19)
    hand(p,front,glance,horse?.079:.014,horse?.027:.162,.215,-.79,'open')
    if(busy&&horse){
      hand(p,front,glance,plush?-.089:-.069,-.046,-.086,.24)
      p.headYaw-=front*.092*glance
    }
    if(wood&&spec.photo){
      hand(p,other,hail,.02,-.048,-.041)
      hand(p,front,beat(t,.658,.697,.731,.782),.089,-.1,-.124)
      hand(p,other,bend,.015,-.047,-.032)
    }
    if(plush)hand(p,front,accent(t,.44,.47,.508),.07,-.086,0)
  }
}]
