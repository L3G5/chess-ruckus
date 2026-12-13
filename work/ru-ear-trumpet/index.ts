import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, clamp, emote, finish, hand, opposite, ramp, random } from '../choreography/motion'
import { cover, gap, horn, land, length, stem, thumb } from './marks'

export const gossip:Act=['Two solemn vows', ({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const width=wood?.295:plush?.3:.31
  const palmY=plush?.381:.37, palmZ=plush?.097:.1
  const glance=random(spec.seed,3)
  const q=horn(t,plush,wood)
  const hush=beat(t,.169,.251,.38,.461)
  const shock=beat(t,.444,.485,.563,.66)
  const whisper=beat(t,.179,.291,.397,.452)
  p.left.compact=p.right.compact=true
  p.pitch=p.roll=p.side=p.lift=0
  p.stretch=1
  if(victim){
    const lean=spec.photo ? (plush?-.087:wood?.008:.047) : (plush?.014:wood?.151:.139)
    const check=beat(t,.049,.129,.154,.214)
    const pull=accent(t,.429,.492,.539)
    const rush=beat(t,.467,.543,.618,.689)
    const reach=beat(t,.475,.552,.613,.672)
    const shame=ramp(t,.603,.677)
    const exit=ramp(t,.656,.759)
    const secret=accent(t,.278,.301,.33)+.82*accent(t,.338,.366,.393)
    // First look over the shoulder, then cup the secret in the palm.
    p.aim=ramp(t,.032,.181)
    p.pitch=lean*whisper-.145*pull
    p.yaw=near*(.198*check+1.416*rush+1.217*shame*(1-rush))
    p.headYaw=near*((.843+.146*glance)*check+.216*whisper+.683*pull-.622*rush+.184*shame)
    p.headPitch=.258*whisper+.046*secret-.249*pull+.111*rush+.591*shame
    p.headRoll=near*(.167*check+.112*whisper-.246*pull+.225*rush)
    p.lookX=near*(.917*check-.252*whisper+.671*shock-.873*rush)
    p.lookY=-.147*whisper+.713*pull-.536*rush-.875*shame
    hand(p,near,hush,spec.photo?.106:.01,.198,spec.photo?-.144:.156,-.506,'open')
    hand(p,near,secret,.018,.029,.01,.146)
    hand(p,near,pull,.093,.324,spec.photo?-.211:-.097,-.864,'open')
    hand(p,near,rush,.057,.191,-.052,-.278,'open')
    hand(p,far,hush,.023,.097,.034,-.653,'open')
    hand(p,far,pull,.036,.029,.012,-.932,'open')
    // Turn the palm out and catch the mouth of the bell with the heel
    // of the hand. At this point the secret has already reached the stalls.
    const angle=near*p.yaw,cos=Math.cos(angle),sin=Math.sin(angle)
    const x=q.x+q.dx*(length+(plush?.14:wood?.08:.06)), z=gap-q.z-q.dz*length-(plush?.126:.155)
    const h=q.y+q.dy*length-(plush?.079:wood?.056:.102)
    hand(p,far,reach,z*sin-x*cos-width,h-palmY,x*sin+z*cos-palmZ,-1,'open',.374)
    const under=accent(t,.476,.514,.553)+accent(t,.612,.641,.672)
    hand(p,far,under,-.068,-.232,wood?.199:.145,.076)
    if(wood)hand(p,far,accent(t,.498,.521,.544),.012,-.069,.006)
    hand(p,far,accent(t,.501,.526,.553)+accent(t,.611,.631,.654),0,0,.039)
    hand(p,near,shame,.001,.052,-.098,-.624,'open')
    hand(p,far,shame,.034,.012,-.092,-.218,'open')
    // Try to put the words back. The larger hand passes under the glasses.
    if(!spec.photo){
      hand(p,far,ramp(t,.651,.692),-.266,.049,plush?.412:wood?.303:.273,.476)
      if(plush||wood)hand(p,far,accent(t,.65,.672,.694),.008,-.092,.107)
    }
    p.scale=1-exit
    p.lift=.053*arc(t,.65,.741)
    p.stretch-=.161*accent(t,.609,.666,.71)
    blink(p,accent(t,.313,.341,.374)+accent(t,.537,cover,.581))
    emote(p,'scared',check)
    emote(p,'smug',whisper)
    emote(p,'shock',shock)
    emote(p,'angry',rush)
    emote(p,'oops',shame)
  }else{
    const step=clamp(1-gap/Math.max(1,spec.distance))
    const approach=ramp(t,.023,.216)
    const arrive=ramp(t,.687,land)
    const draw=beat(t,.079,.181,.675,.749)
    const listen=beat(t,.571,.649,.681,.734)
    const salute=beat(t,.726,.798,.858,.953)
    const nod=accent(t,.776,.813,.894)
    const tip=accent(t,.822,.846,.88)
    const prepare=accent(t,.011,.049,.126)
    p.aim=beat(t,.008,.132,.687,.927)
    p.advance=step*approach+(1-step)*arrive
    p.lift=.057*arc(t,.032,.197)+.148*arc(t,.687,land)
    p.stretch-=.104*prepare+.107*accent(t,.761,.8,.888)
    p.pitch=-.101*prepare+.157*nod+.063*hush-.089*q.boom-(plush?.055:0)*accent(t,.388,.421,.458)
    p.yaw=near*.403*salute
    p.headYaw=near*(-.511*hush+.817*q.swivel*(1-listen)*(1-q.fold)+1.233*listen+.489*salute)
    p.headPitch=.08*hush-.263*shock-.295*listen+.202*nod-.26*tip
    p.headRoll=near*(.178*hush-.285*shock+.486*listen-.187*nod)
    p.lookX=near*(.796*hush+.558*shock+.891*listen)
    p.lookY=.279*shock+.948*listen+.685*salute
    // Solve back from the swivel through the tilt of the winner's chest.
    const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
    const h=q.y-stem-finish({...p},'b').lift
    const z=q.z-thumb
    hand(p,near,draw,q.x-width,h*Math.cos(pitch)+z*Math.sin(pitch)-palmY,
      z*Math.cos(pitch)-h*Math.sin(pitch)-palmZ)
    hand(p,far,hush,.034,.023,-.101,-.484)
    hand(p,far,shock,.021,.059,.021,-.884,'open')
    hand(p,far,listen,plush?.111:.093,.362,.152,-.487,'open')
    hand(p,near,salute,.102,.423,spec.photo?-.103:-.025,-.606-.521*tip,'point',.163)
    hand(p,far,salute,-.143,.041,.167,-.97)
    if(plush){
      hand(p,near,accent(t,.718,.761,.811),-.091,-.123,-.099)
      hand(p,near,salute,.019,0,-.026)
      hand(p,near,accent(t,.758,.772,.79),0,-.043,-.031)
    }
    blink(p,accent(t,.27,.298,.33)+accent(t,.759,.798,.828))
    emote(p,'smile',draw)
    emote(p,'smug',hush+shock)
    emote(p,'oops',listen)
    emote(p,'smile',salute)
  }
  if(spec.photo){
    if(!victim){
      const clear=beat(t,.121,.217,.469,.536)
      p.headYaw=p.headYaw*(1-clear)+near*1.275*clear
      hand(p,near,accent(t,.71,.749,.793),plush?-.046:.018,-.118,-.072)
    }
    p.headPitch*=.36
    p.headRoll*=.49
  }
}]
