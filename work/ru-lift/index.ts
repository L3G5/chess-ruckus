import { retire, type Act } from '../choreography/duet'
import { accent, beat, blink, clamp, emote, finish, glove, hand, opposite, phase, ramp, random } from '../choreography/motion'

const touch=.371, bottom=.447, release=.508, land=.795
const platform=.658, low=.501, high=.791
const speed=7.54

// Use the same step for both hands and the passenger. The porter bends
// under the weight, then pushes until the king takes off at full speed.
function step(t:number) {
  const dip=phase(t,touch,bottom)
  const u=phase(t,bottom,release)
  const slope=speed*(release-bottom)/(high-low)
  return low+(platform-low)*(1-dip)**2+(high-low)*u*u*(3-slope+(slope-2)*u)
}

function ride(t:number){
  if(t<touch){
    const u=phase(t,.228,touch)
    return platform*u+.247*4*u*(1-u)
  }
  if(t<=release)return step(t)
  const u=phase(t,release,land)
  return (1-u)*(high+(speed*(land-release)+high)*u)
}

export const giveALift:Act=['A lift, please',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!plush&&!wood
  const packed=spec.crowded!==false&&spec.distance>1.1
  const flair=random(spec.seed,4)
  // On the diagonal the two nearest neighbours flank the contact point.
  // Move the knight back a little in the wide Fantasy costume.
  const gap=packed
    ? human?.901:plush?1.069:.97
    : human?.837:plush?(spec.photo?1.051:.99):.946
  const stride=packed?human?.044:plush?-.137:-.018:plush?-.038:.024
  const turn=ramp(t,.019,.194)
  const load=accent(t,touch,bottom,.514)
  const thrust=accent(t,.452,.521,.586)
  const hang=beat(t,.542,.611,.664,.737)
  p.left.compact=p.right.compact=true
  p.side=p.roll=0
  if(victim){
    const present=beat(t,.082,.259,.536,.611)
    const lean=beat(t,.12,.243,.371,.42)
    const offer=beat(t,.06,.191,.326,.388)
    const search=beat(t,.541,.606,.669,.747)
    const shade=beat(t,.545,.608,.69,.795)
    const exit=ramp(t,.633,.746)
    p.aim=turn
    p.forward=stride*turn*(1-ramp(t,.539,.691))-.189*exit
    p.yaw=near*(.41*(plush&&packed?beat(t,.568,.618,.669,.747):search)+.476*exit)
    p.pitch=(plush?.015:.089)*lean+(plush?.016:.094)*load+(human?.105:-.057)*thrust-.066*search
    p.stretch=1+.046*offer-(plush?.095:.208)*load+.109*thrust+.059*search
    p.headYaw=near*((plush?.91:.545)*turn+.135*offer-.213*search+.262*exit)
    p.headPitch=.266*lean+.225*load-.249*thrust-(plush?.27:.466)*search
    p.headRoll=near*(.153*offer-.18*load+.207*search)
    p.lookX=near*(-.644*offer+.234*load-.941*search)
    p.lookY=-.691*lean-.514*load+.556*thrust+.966*search
    // Rotate the open hands in towards each other, and undo the torso
    // lean in board space. Both wrists cushion the same edge of the base.
    const height=1+(p.stretch-1)*(plush?1:wood?.68:.73)
    const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
    const c=Math.cos(pitch),a=Math.sin(pitch)
    const follow=phase(t,release,.541)
    const top=step(t)+speed*.033*(follow-.5*follow*follow)
    // Thickness from wrist centre to the top of an upturned palm.
    const support=human?.0353:plush?.054+.003*load:.039+.004*thrust
    const offerLow=(human?.184:.193)*(1-ramp(t,.286,.353))
    const y=top-finish({...p},'n').lift-support*height-offerLow
    const edge=gap-(human?.28:plush?.266:.273)
    const z=edge-(edge-(human?.398:.495))*(1-ramp(t,.287,.352))-.09*ramp(t,.509,.542)
    const reach=(z*c-y*a)*Math.sqrt(height)-(plush?.097:.1)
    const up=(y*c+z*a)/height-(plush?.381:.37)
    const width=(human?.25:plush?.215:.247)*Math.sqrt(height)-(human?.31:plush?.3:.304)
    const cupped=(human?1.644:1.502)*present
    for(const side of [near,far]){
      hand(p,side,present,width,up,reach,human?1.691:plush?1.484:1.543,'open',human?.076:plush?-.231:-.18)
      glove(p,side).cup=cupped
      hand(p,side,accent(t,.062,.154,.259),plush?.026:.073,-.113,.024,-.416)
      if(!human)hand(p,side,accent(t,.17,.21,.34),.009,-.058,.016)
      if(!human)hand(p,side,accent(t,.53,.579,.604),plush?-.114:-.03,-.157,.022)
    }
    // Follow through into a salute. Turn the near palm over as the
    // knight tries to see where the passenger has gone.
    hand(p,near,shade,plush?.021:wood?.077:-.045,plush?.692:.682,plush?.512:wood?.508:.354,plush?1.362:1.598,'open')
    if(human)glove(p,near).cup=cupped-1.252*shade
    if(plush&&packed)hand(p,near,accent(t,.563,.589,.61),-.013,.141,.041)
    if(plush&&spec.photo)hand(p,near,accent(t,.563,.583,.609),.005,0,.026)
    hand(p,near,accent(t,.671,.712,.76),.119,-.044,.201)
    hand(p,far,search,.038,-.07,.008,-.23)
    blink(p,load+accent(t,.642,.663,.688))
    emote(p,'smile',offer)
    emote(p,'scared',load)
    emote(p,'smug',thrust)
    emote(p,'oops',search)
    retire(p,t,.633,.741)
  }else{
    // He hails the ride, reaches for an invisible saddle, then composes
    // himself for a small, excessively polite bow.
    const hail=beat(t,.012,.113,.178,.266)
    const test=beat(t,.113,.205,.307,.366)
    const takeoff=accent(t,.108,.219,.288)
    const rock=accent(t,.23,.302,.371)
    const reach=beat(t,.508,.551,.565,.624)
    const grasp=beat(t,.553,.607,.647,.71)
    const inspect=beat(t,.557,.623,.668,.745)
    const descend=beat(t,.652,.713,.772,.824)
    const landSoft=accent(t,land,.824,.894)
    const bow=accent(t,.836,.899,.978)
    const cross=ramp(t,.608,land)
    const mark=clamp(1-(gap+stride)/Math.max(1,spec.distance))
    p.advance=mark*ramp(t,.242,.364)+(1-mark)*cross
    p.forward=Math.min(0,spec.distance-(gap+stride))*beat(t,.048,.18,.589,.763)
    p.aim=beat(t,.02,.183,.687,.912)
    p.yaw=near*(.21*turn+.198*test+.524*reach+.716*grasp+.338*descend)*(1-ramp(t,.696,.869))
    p.pitch=-.05*hail+(plush?.048:.134)*test-.084*rock+.009*load-.086*reach+.092*inspect+.094*landSoft
    p.roll=near*(.077*hail-.041*rock+(.121+.046*flair)*reach-.126*hang)
    p.stretch=1-.087*takeoff+.045*rock-.083*load+.058*thrust-.044*grasp-.159*landSoft+.048*bow
    if(plush&&packed){
      const room=beat(t,.632,.674,.737,.791)
      p.stretch+=.068*room
      p.side=-near*.071*room
    }
    // The rim tips onto the offered step. Rocking the plinth in flight
    // must leave the ballistic curve through the landing unchanged.
    const air=ride(t)
    p.lift=0
    p.lift=Math.max(0,air-finish({...p},'k').lift)
    p.headYaw=near*(.575*hail+.16*test+.39*rock+.441*beat(t,.299,.37,.501,.551)+.274*reach-.109*inspect+.338*descend)
    p.headPitch=-.191*hail+.493*test+.254*rock+.169*load-.364*reach+.498*inspect-.221*descend+.406*bow
    p.headRoll=near*(-.206*hail+.079*test-.103*rock-.23*reach+.173*grasp)
    p.lookX=near*(-.513*hail+.338*test+.742*reach-.831*inspect+.111*descend)
    p.lookY=.21*hail-.911*test-.686*rock+.63*reach-.984*inspect+.671*descend
    hand(p,near,hail,plush?.135:.064,plush?.134:.273,plush?-.103:.023,-.397,'open')
    hand(p,far,test,.031,-.042,-.098,-.472)
    for(const side of [near,far]){
      hand(p,side,rock,.049,.011,-.149,-.58)
      hand(p,side,load,plush?-.059:.021,-.08,.035,-.707)
      hand(p,side,reach,.114,side===near?.336:.213,-.05,-.976,'open')
      hand(p,side,grasp,-.093,-.032,plush?.112:.195,-.103)
      hand(p,side,descend,plush?.013:.018,plush?-.126:.071,-.066,plush?-.43:-.804,'open')
    }
    if(plush){
      hand(p,near,accent(t,.202,.23,.266),.033,-.018,-.018)
      hand(p,near,accent(t,.504,.534,.562),.048,-.021,-.083)
      hand(p,near,accent(t,.65,.681,.72),.01,-.09,-.051)
      for(const side of [near,far])hand(p,side,accent(t,.554,.587,.62),.071,-.13,-.064)
    }
    hand(p,near,bow,-.166,.046,.197,1.201)
    if(human){
      hand(p,near,beat(t,.21,.288,.512,.556),.02,.014,-.1,-.64)
      hand(p,far,beat(t,0,.043,.083,.142)+beat(t,.737,.779,.879,.965),.078,-.059,-.03,-.66)
    }
    blink(p,load+accent(t,.667,.694,.72)+landSoft)
    emote(p,'smug',hail+rock)
    emote(p,'oops',test)
    emote(p,'smile',load+thrust)
    emote(p,'shock',reach)
    emote(p,'scared',grasp)
    emote(p,'oops',descend)
    emote(p,'smug',bow)
  }
  if(spec.photo){
    p.headPitch*=human?.61:plush?.32:.489
    p.headYaw*=human?.86:plush&&!victim?1.25:.74
    if(victim)p.headYaw+=near*(wood?.162:plush?-.58:-.34)*beat(t,.55,.59,.698,.742)
    p.headRoll*=.49
  }
}]
