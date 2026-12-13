import type { Act, Scene } from '../choreography/duet'
import type { Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, emote, finish, glove, hand, mirror, opposite, ramp, random } from '../choreography/motion'
import { gap, palm, speech, tilt } from './marks'

// The marks describe the visible crease. Each actor's palm lands just
// outside its edge. Their socket positions differ across the four casts.
function hold({p,spec,victim}:Scene, near:Side, side:Side, amount:number,
              x:number, y:number, z:number, turn:number) {
  const plush=spec.style==='festival'
  const human=spec.style==='modern'||spec.style==='medieval'
  const width=human?.31:plush?victim?.30:.274:victim?.295:.259
  const base=plush?victim?.381:.306:.37
  const scale=human&&!victim?.87:1
  const pitch=tilt(p.pitch,!human&&!plush)
  const sin=Math.sin(pitch),cos=Math.cos(pitch)
  const h=y-(finish({...p},victim?'b':'p').lift-p.lift)
  hand(p,side,amount,side*near*x/scale-width,
    (cos*h+sin*z)/scale-base,(cos*z-sin*h)/scale-(plush?.097:.1),turn,'fist')
}

export const gagOrder:Act=['Gag order', scene=>{
  const {p,s,spec,t,victim}=scene
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const plush=spec.style==='festival'
  const human=spec.style==='modern'||spec.style==='medieval'
  const q=speech(t)
  const ready=beat(t,.066,.166,.519,.591)
  const pride=beat(t,.078,.162,.288,.354)
  const first=beat(t,.366,.42,.445,.475)
  const extra=beat(t,.45,.497,.54,.59)
  const flair=random(spec.seed,3)
  const clampDown=beat(t,.523,.583,.651,.698)
  p.aim=beat(t,.006,.104,.788,.938)
  p.pitch=p.roll=p.side=p.lift=0
  p.stretch=1
  p.left.compact=p.right.compact=true
  if(victim){
    const one=beat(t,.023,.132,.207,.286)
    const protest=beat(t,.413,.48,.535,.58)
    const shrink=.217*ramp(t,.546,.57)+.547*ramp(t,.57,.587)+.042*ramp(t,.587,.6)+.194*ramp(t,.6,.617)
    const snared=ramp(t,.563,.592)
    const dive=accent(t,.538,.573,.594)
    // He assures her with a single upturned finger, then tries to
    // sneak exactly the same finger back up for one last point.
    hand(p,near,one+protest,.043,.294+.091*protest,spec.photo?-.024:.144+.053*protest,
      -.242-.274*one,'point',.08)
    if(plush)hand(p,near,accent(t,.412,.441,.469),.053,0,0)
    hand(p,near,beat(t,.202,.29,.351,.412),.014,-.038,.04,-.731,'open')
    hand(p,near,dive,.012,.055,-.123,-1.51,'open')
    // His chest comes forward with the first page, as if the paper
    // were just a little heavier than he had let on.
    const lean=plush&&spec.photo?.044:.131
    p.pitch=-.064*pride+lean*accent(t,.113,.21,.324)+(spec.photo?-.065:.076)*first-.05*extra
    const b=q.bishop
    const rim=spec.photo&&plush?accent(t,.428,.465,.499):0
    const grip=human?.033+.011*accent(t,.445,.46,.472):plush?.053-.026*rim:.053-.039*q.pivot
    hold(scene,near,far,beat(t,.012,.104,.529,.565),b.x-.026*rim,b.y-.007,gap-b.z-grip,-.439)
    p.headYaw=near*(.51*pride+.172*q.open+(plush?-.045:.31)*first+.62*extra+.19*dive)
    hand(p,near,ramp(t,.559,.591),.038,.037,-.061,-.817,plush?'fist':'open')
    hand(p,far,ramp(t,.559,.591),.02,.038,-.039,-.753,'open')
    p.headPitch=-.256*pride+.483*q.open+.453*first-.363*extra+.14*dive
    p.headRoll=near*(.225*pride-.279*first+.19*extra)
    p.lookX=near*(.45*pride-.77*first+.37*extra)
    p.lookY=.38*pride-.84*q.open-.93*first+.51*extra
    blink(p,accent(t,.162,.198,.241)+accent(t,.392,.414,.446))
    emote(p,'smug',ready)
    emote(p,'oops',first)
    emote(p,'smile',extra)
    emote(p,'shock',ramp(t,.519,.546))
    // The last fold opens towards him. Let him glance at the
    // audience from inside the V before the paper springs shut.
    p.scale=1-shrink
    p.forward=(gap-q.lip.z-.25*p.scale)*snared
    p.side=near*q.lip.x*snared
    p.yaw=near*1.47*ramp(t,.538,.592)
    p.lift=(q.lip.y+.014+.177*q.extra-.61*p.scale)*snared+.151*dive
  } else {
    const promotion=spec.special==='promotion'
    const step=clamp(1-gap/Math.max(1,spec.distance))
    const arrive=ramp(t,.684,.795)
    const listen=beat(t,.055,.156,.195,.247)
    const watch=beat(t,.192,.299,.337,.39)
    const stare=beat(t,.393,.418,.541,.603)
    const check=beat(t,.611,.659,.729,.786)
    const land=accent(t,.765,.802,.912)
    p.advance=step*ramp(t,.018,.104)+(1-step)*arrive
    p.lift=.046*arc(t,.018,.104)+.135*arc(t,.684,.795)
    p.stretch-=.08*accent(t,.003,.027,.063)+.104*land
    // The broad plush sleeves tuck between the last two files.
    if(promotion&&plush)p.stretch+=.22*arc(t,.684,.795)
    p.pitch=.085*land-.095*accent(t,.794,.851,.945)
    p.pitch+=(-.109*watch+.079*first-.083*extra+.119*clampDown-.06*check)*(spec.photo?.36:1)
    // The lower palm catches the last pleat on the bounce. The
    // other waits above the stack, then comes down on his addendum.
    const catchIt=promotion?beat(t,.194,.314,.718,.768):beat(t,.194,.314,.779,.856)
    const press=beat(t,.296,.401,.696,.776)
    const raise=accent(t,.295,.34,.401)
    const top=q.upper, bottom=q.lower
    const radius=palm(human,plush)
    hold(scene,near,near,catchIt,bottom.x,bottom.y-radius,bottom.z-radius,-.98)
    const up=human?.027:plush?.051:radius+.016*q.pivot
    const back=human?.024:plush?.014:.018+.033*q.pivot
    hold(scene,near,far,press,top.x-.024,top.y+up,top.z-back,-.656)
    if(human)glove(p,far).grasp=press
    hand(p,far,raise,.03,.047,.12,-.262)
    hand(p,far,accent(t,.688,.737,.803),-.026,plush?-.185:-.093,-.063,-.202)
    hand(p,near,listen,.029,.055,-.038,-.366,'open')
    if(spec.photo)hand(p,near,accent(t,.748,.799,.865),-.012,-.133,.027,-.276)
    hand(p,far,listen,.041,.039,.019,-.671,'open')
    // The bishop's blessing is a single raised hand. Let it come up
    // clear of the wider heads of the Festival and wooden pawns.
    if(promotion&&!human&&spec.promotion==='b'){
      hand(p,mirror(spec.seed),beat(t,.74,.797,.85,.939),.185,-.033,0)
    }
    p.headYaw=near*(.205*listen+.28*watch+.21*stare+.38*clampDown+.457*check)
    p.headPitch=-.221*listen+.71*watch-.28*stare+.243*clampDown+.788*check
    p.headRoll=near*((.149+.191*flair)*listen+.21*watch-.22*stare-.17*clampDown+.334*check)
    p.lookX=near*(.15*listen-.37*watch+.39*extra-.82*check)
    p.lookY=.65*listen-.93*watch+.62*stare-.91*check
    blink(p,accent(t,.359,.405,.435)+accent(t,.591,.618,.647))
    emote(p,'smile',listen)
    emote(p,'shock',watch)
    emote(p,'smug',first)
    emote(p,'angry',extra+clampDown)
    emote(p,'oops',check)
    emote(p,'smug',beat(t,.751,.802,.875,.951))
  }
  if(spec.photo){
    p.headYaw=near*(victim?.058:1.26)*beat(t,.233,.312,.658,.731)
    p.headPitch*=.15
    if(!victim){
      p.headPitch-=.367*beat(t,.604,.681,.748,.808)
      const tuck=plush&&spec.special==='promotion'?.056*ramp(t,.695,.721):0
      hand(p,far,accent(t,.68,.718,.762),.078-tuck,-.024,.085,-.072)
    }
    p.headRoll*=.5
  }
}]
