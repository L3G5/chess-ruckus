import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, clamp, emote, hand, opposite, ramp, random } from '../choreography/motion'
import { book, pen, setback, spine } from './marks'

export const autograph:Act=['An autograph, please', ({ p, s, spec, t, victim }) => {
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const human=spec.style==='modern'||spec.style==='medieval'
  const plush=spec.style==='festival'
  const scale=human?(victim?1.027:1.07):1
  const width=human?.31:plush?.30:victim?.325:.349
  const palmY=plush?.381:.37, palmZ=plush?.097:.1
  const flair=random(spec.seed,3)
  // Give the front rank's high festival hats a clear sightline under the book.
  const hats=plush&&spec.crowded&&!spec.photo
  const back=hats?.124*beat(t,.116,.264,.498,.539):0
  // Make room for the folio. Both bases stay planted for the stroke,
  // even when the king has approached on a diagonal.
  p.aim=beat(t,.024,victim?.231:.156,victim?.65:.757,victim?.784:.956)
  p.pitch=p.roll=p.side=p.lift=0
  p.forward=-setback(plush)*beat(t,.012,.147,.685,.795)
  p.stretch=1
  if(victim){
    const q=pen(t,plush)
    const arrive=beat(t,.111,.214,.72,.793)
    const admire=beat(t,.095,.237,.307,.373)
    const check=beat(t,.524,.565,.585,.615)
    const leave=ramp(t,.643,.771)
    // The free hand gives a little royal wave in lieu of eye contact.
    // It stops in mid-air when she sees where the arrow points.
    const other=opposite(near)
    hand(p,other,beat(t,.166,.253,.502,.564),.052,.29,.038,-.432,'open')
    hand(p,other,accent(t,.217,.295,.371),.042,.055,.032,.56)
    hand(p,other,beat(t,.536,.585,.648,.736),-.141,spec.photo&&!human?.041:.173,.121,.92,'point')
    hand(p,other,leave,.018,.203,.055,-.664,'open')
    const cross=spec.photo&&!human?arc(t,.498,.543):0
    const depth=(.249+.045*q.poised+.104*q.preen+.057*q.recoil)*(1-q.write)+(q.depth-back)*q.write+.15*cross
    const height=(.534+.183*q.poised+(spec.photo&&!human?-.105:.076)*q.preen-.061*q.recoil)*(1-q.write)+q.height*q.write
    const present=(spec.photo?.171:0)*beat(t,.125,.175,.271,.346)
    const reach=(.237+.072*q.poised-.146*q.preen-.054*q.recoil+present)*(1-q.write)+q.reach*q.write
    hand(p,near,arrive,depth/scale-width,height/scale-palmY,reach/scale-palmZ,
      -.34+1.051*q.write+.56*q.preen,'fist')
    p.headYaw=near*(.94*admire+.317*q.write+.569*q.preen+.107*check+.279*q.recoil)
    p.headPitch=-.29*admire+.566*q.write-.31*q.preen+.622*check-.376*q.recoil
    p.headRoll=near*(-.193*admire+.141*q.write-.211*q.recoil)
    p.lookY=-.91*q.write-.92*check+.23*q.preen
    p.lookX=near*(.51*admire-.64*q.write-.89*check-.78*q.recoil)
    p.pitch=.031*check-(spec.crowded?.103:.211)*q.recoil
    if(plush)p.pitch-=.088*accent(t,.5,.536,.568)
    p.stretch+=.045*admire-.025*check+.082*q.recoil-.117*accent(t,.647,.673,.724)
    blink(p,accent(t,.245,.29,.342))
    blink(p,accent(t,.492,.523,.557))
    emote(p,'smug',arrive)
    emote(p,'oops',check)
    emote(p,'shock',q.recoil+leave)
    // Her feet suddenly obey the arrow. Keep the quill in her hand.
    p.yaw=near*(.468*beat(t,.498,.549,.646,.705)+2.42*leave)
    p.lift=.129*arc(t,.672,.764)
    p.forward-=(spec.crowded?.014:.043)*ramp(t,.498,.53)+(spec.crowded?.313:.438)*leave
    retire(p,t,.668,.784)
  } else {
    const mark=clamp(1-1/Math.max(1,spec.distance))
    p.advance=mark*ramp(t,.068,.302)+(1-mark)*ramp(t,.689,.795)
    const plead=beat(t,.069,.219,.282,.383)
    const follow=beat(t,.283,.38,.49,.538)
    const reveal=beat(t,.498,.559,.672,.754)
    const puff=beat(t,.67,.715,.754,.821)
    const grip=beat(t,.043,.194,.756,.916)
    const card=book(t,plush)
    for(const side of [-1,1] as const){
      const edge=side===near?-.148:.148
      const depth=card.depth-edge*card.sin-.025*card.cos-back
      const height=card.height+(hats?.083*beat(t,.498,.54,.65,.719):0)+edge*card.cos-.025*card.sin
      hand(p,side,grip,near*side*depth/scale-width,height/scale-palmY,
        (card.reach-spine)/scale-palmZ,-.76,'fist')
    }
    p.pitch=.108*accent(t,.065,.142,.252)-.067*reveal+.041*puff
    p.stretch-=.095*accent(t,.022,.098,.204)+.093*accent(t,.761,.803,.918)
    p.headYaw=near*(.44*plead+.238*follow+(.74+.11*flair)*reveal+.12*puff)
    p.headPitch=-.157*plead+.581*follow-.124*reveal+.773*puff
    p.headRoll=near*((.177+.103*flair)*plead-.119*follow+.19*reveal)
    p.lookX=near*(.18*plead+.24*follow-.93*reveal)
    p.lookY=.42*plead-.96*follow-.87*puff
    blink(p,accent(t,.186,.219,.248))
    blink(p,accent(t,.758,.784,.827))
    emote(p,'smile',grip)
    emote(p,'smug',reveal)
    emote(p,'oops',puff)
  }
  if(spec.photo){
    // The circular mount projects beyond the actor's chin. Turn it
    // towards the audience so the quill can pass beside the rim.
    const portrait=beat(t,.055,.187,.486,.555)
    p.headYaw+=near*((plush?1.357:1.16)*p.aim-p.headYaw*near)*portrait
    p.headPitch*=1-.69*portrait
    if(victim)p.headPitch-=.081*arc(t,.116,.213)
    else {
      const blow=beat(t,.662,.697,.825,.87)
      p.headYaw+=near*.784*blow
      p.headPitch*=1-.89*blow
    }
  }
  if(spec.crowded)p.left.compact=p.right.compact=true
}]
