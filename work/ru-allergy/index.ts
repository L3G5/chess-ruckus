import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'

export const present=.219,sniff=.304,hold=.389,relief=.448,again=.49,sneeze=.514
export const gust=.541,inverted=.611,caught=.69,gone=.746,land=.795,warning=.846,duck=.887

// The queen somersaults around her waist. Her foot travels toward
// the bishop as her head flies away, leaving the rose on the same mark.
export function tumble(t:number){
  const vanish=ramp(t,.635,gone)
  const flip=Math.PI*ramp(t,.541,.614)+.131*accent(t,.601,.626,.661)-.268*vanish
  return {vanish,flip,forward:.478*Math.sin(flip)*(1-vanish)-.38*vanish}
}

export const allergy:Act=['Allergic to royalty',({p,t,s,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const run=spec.crowded&&spec.distance>2
  const effort=random(spec.seed,7),nerve=random(spec.seed,3)
  const turn=ramp(t,.027,.151)
  const taste=accent(t,.173,sniff,.359)
  const wait=beat(t,.293,.366,.398,.439)
  const whew=accent(t,.393,relief,.481)
  const breath=accent(t,.448,again,sneeze)
  const blast=beat(t,.493,.52,.539,.593)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=0
  if(victim){
    // A perfect flower. She puts her chin in the air for a compliment,
    // recoils from the first "aaah", then offers it right back.
    const show=beat(t,.049,present,sneeze,.571)
    const flourish=accent(t,.114,present,.28)
    const proud=beat(t,.167,.258,.327,.362)+.86*whew
    const brace=accent(t,.485,.522,.552)
    const launch=ramp(t,.523,.572)
    const hang=beat(t,.556,inverted,.655,.699)
    const flap=wave(phase(t,.576,.732),1.75)
    const {flip,vanish,forward}=tumble(t)
    const fling=phase(t,.522,.592)
    p.scale=1-vanish
    p.yaw=near*(.427*turn-.113*flourish+.116*wait+(Math.PI/2-.427)*launch)
    p.pitch=-.066*proud-.132*wait+.076*whew-.062*brace
    // Roll around her middle. Keep her face looking out of the board,
    // including the brief upside-down double take.
    p.roll=-near*(.049*flourish-.063*wait+flip)
    p.forward=forward
    p.lift=(1.037+.077*effort)*fling*(2-fling)+.314*arc(t,.543,.7)+.869*vanish
    p.stretch=1+.102*flourish+.049*proud-.117*wait-.161*brace+.119*accent(t,.524,.553,.587)+.049*hang
    p.headPitch=-.364*proud+.241*wait-.242*brace+(wood?.456:plush?.537:.736)*hang
    p.headYaw=near*(.313*show+.307*wait-.255*taste-.263*hang)
    p.headRoll=near*((.172+.157*nerve)*proud-.148*wait+.077*flap)
    p.lookX=near*(-.846*show+.966*hang)
    p.lookY=.712*proud+.396*wait-.742*blast+.881*hang
    hand(p,far,show,-.047,-.034,.537,-.209)
    hand(p,far,flourish,-.031,.022,-.061)
    hand(p,far,wait,.01,.083,-.116)
    hand(p,far,taste,.009,-.097,.034)
    hand(p,far,beat(t,.494,.531,.544,.565),.169,-.056,-.262)
    hand(p,near,show,plush?.132:.052,-.011,-.111,-1.246,'open')
    hand(p,near,wait,.042,.109,.162,.981)
    hand(p,near,brace,.103,.116,.063,-.22)
    both(p,launch,plush?.182:.107,.115,-.024,-.283,'open',.084)
    hand(p,near,hang,.044,.179,-.132,-.416)
    hand(p,far,hang,.026,.096,.047,-.547)
    hand(p,near,flap,.019,.166,.148)
    hand(p,far,flap,-.011,-.165,-.11)
    blink(p,Math.max(.953*proud,brace))
    emote(p,'smug',show)
    emote(p,'scared',wait)
    emote(p,'shock',brace+launch)
  }else{
    // Start with a dainty sniff. Get it under control. Smile. Disaster.
    // Make room for the stem on a one-square diagonal. A longer
    // approach takes a short first step and pauses on the same mark.
    const space=spec.crowded?1.556:1.612
    const first=Math.max(0,1-space/Math.max(.01,spec.distance))
    const move=ramp(t,.026,.218)
    const travel=run?beat(t,.015,.059,.193,.232):0
    // Clear the neighbours with the projecting brass badge on a human
    // base or the larger portrait on the Festival bishop.
    const crossing=plush&&spec.photo?.622:wood||plush?.187:.324
    const listen=beat(t,.036,.169,.297,.352)
    const stop=accent(t,.297,hold,.449)
    const tremor=wave(phase(t,.34,.417),2)*wait
    const throwBack=accent(t,.527,.582,.664)
    const surprise=beat(t,.541,.589,.65,.736)
    const rescue=beat(t,.581,.681,.921,.991)
    const miss=beat(t,.647,.722,.782,.842)
    const recoil=accent(t,.79,warning,.881)
    const startled=accent(t,.849,duck,.963)
    const seat=accent(t,.745,land,.843)
    const approach=ramp(t,.663,land)
    const leave=1-ramp(t,.936,.998)
    p.advance=first*move+(1-first)*approach
    p.forward=-Math.max(0,space-spec.distance)*beat(t,.026,.18,.663,land)
      +(space-(plush?1.524:spec.photo?1.507:wood?1.49:1.421))*taste
      +(plush&&spec.crowded?.111*wait+.092*breath+.133*accent(t,.525,.559,.651):0)
    p.aim*=leave
    p.yaw=near*(.626*turn+.193*wait-.209*taste-.425*blast+.344*throwBack-.251*rescue+.028*startled)*leave
    p.pitch=.161*taste-(.197+.049*effort)*stop+.033*whew-.302*breath+.238*blast-.081*throwBack
    p.roll=near*(.075*listen-.103*stop+.082*whew-.081*breath+.057*blast)
    p.lift=.061*arc(t,.026,.218)+crossing*travel
      +.127*arc(t,.319,.438)+.092*arc(t,.444,.518)+(.269+.056*effort)*arc(t,.52,.628)+.16*arc(t,.628,land)
    p.stretch=1-.098*accent(t,.012,.072,.131)+.074*listen-.088*taste+.217*stop+.018*tremor-.08*whew
      +.309*breath-.281*blast+.117*throwBack-.131*seat+.182*recoil-.126*startled
    p.headYaw=near*(.25*listen-.052*taste+.227*wait+.264*whew+.851*blast-.149*surprise+(plush&&spec.photo?.141:.456)*miss+.219*recoil+.834*startled)
    p.headRoll=near*(.168*listen-.059*taste+(.193+.113*nerve)*wait-.211*whew+.134*surprise-.17*miss+.28*startled)
    p.headPitch=-.016*taste-.354*stop+.039*tremor+.136*whew-.41*breath+.269*blast-.59*throwBack
      +.131*rescue-.468*miss-.319*recoil+.269*startled
    p.lookX=near*clamp(-.836*listen-.675*wait-.784*surprise-.916*miss+.638*startled,-1)
    p.lookY=clamp(-.524*taste+.941*stop+.894*surprise-.673*rescue+.814*miss+.892*recoil-.781*startled,-1)
    both(p,listen,.051,-.037,-.14,-1.146,'open')
    both(p,travel,-.114,-.041,.091,0,'fist')
    hand(p,near,wait,plush?.079:.089,.218,.137,-.231,'point')
    hand(p,far,wait,.056,.201,.183,-.511,'open')
    both(p,whew,.117,-.056,-.121,-1.35,'open')
    both(p,breath,.082,.249,-.004,-.328,'open')
    both(p,blast,.105,.047,-.26,-.975,'open')
    both(p,throwBack,plush?.048:.058,.164,plush?-.082:-.123,-.461,'open')
    hand(p,far,rescue,-.051,.047,.51,-.316)
    // Tuck the larger mittens past the back rank during the catch.
    if(plush){
      hand(p,far,beat(t,.699,.77,.814,.848),-.041,0,-.134)
      hand(p,far,accent(t,.845,.872,.903),-.032,.035,-.159)
      hand(p,near,accent(t,.539,.565,.594),-.059,-.024,.048)
      hand(p,near,accent(t,.58,.607,.632),-.017,-.03,.063)
    }
    hand(p,near,rescue,.021,-.033,-.053,-.921,'open')
    hand(p,near,miss,-.097,.021,.007,-.133)
    hand(p,far,recoil,.043,.032,-.031)
    hand(p,far,beat(t,.846,.88,.928,.973),-.047,.087,-.217)
    hand(p,near,startled,.112,.165,.081,-.239,'point')
    blink(p,Math.max(taste,.773*stop,blast,.748*recoil))
    emote(p,'smile',listen)
    emote(p,'scared',wait)
    emote(p,'smug',whew)
    emote(p,'shock',breath)
    emote(p,'oops',blast+surprise)
    emote(p,'shock',miss)
    emote(p,'scared',recoil)
    emote(p,'oops',startled)
  }
  if(spec.photo){
    p.headPitch*=victim?.79:.49
    p.headRoll*=.61
  }
}]
