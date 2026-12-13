import type {Act} from '../choreography/duet'
import {accent,beat,blink,both,emote,glove,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const lit=.158, waveBack=.291, halt=.404, snuff=.499, flat=.541, pop=.561
export const release=.602, twang=.646, gone=.739, land=.749, listen=.847

// Give the signals the whole width of the silhouette, then bring both
// wrists up together. The bright ends meet well above the pawn's hat.
const cross=(t:number)=>beat(t,.327,halt,.478,.535)
const wings=(t:number)=>ramp(t,.595,.655)
const sweep=(t:number)=>accent(t,.171,.236,.306)
export const wandAngle=(t:number)=>-.434+.487*sweep(t)+1.269*cross(t)+.387*ramp(t,.484,.543)
const approach=(t:number)=>ramp(t,.111,.431)
const taxi=(t:number)=>ramp(t,.606,land)

export const marshaller:Act=['Ground crew',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival', wood=!spec.style||spec.style==='court'
  const human=!wood&&!plush
  const photo=spec.photo
  const packed=spec.crowded
  const bounce=random(spec.seed,4), wave=random(spec.seed,5)
  const stop=cross(t)
  p.left.compact=p.right.compact=true
  if(victim){
    // The pilot thinks this is a friendly wave. Freeze on a very
    // emphatic STOP. Both lights go out with the first gust.
    const guide=ramp(t,.029,.142)
    const turn=sweep(t)
    const blow=ramp(t,.471,flat)
    const spring=ramp(t,pop,.595)
    const fly=wings(t)
    const up=phase(t,pop,.714)
    p.aim=0
    p.pitch=p.roll=0
    p.stretch=1+.085*turn+.104*stop-(plush?.351:photo?.265:.389)*(blow-spring)+.156*(spring-fly)
    p.headYaw=-near*(photo?.34:1)*(.348*guide+.095*turn-.179*stop-.178*blow+.511*spring)
    p.headPitch=-.227*guide-.168*turn-.078*stop+.367*blow+.196*spring
    p.headRoll=near*(.139*turn-.087*stop+(.23+.17*bounce)*fly)
    p.lookX=-near*(.717*guide-.212*turn-.3*blow)
    p.lookY=.629*guide+.243*stop-1.557*spring
    p.lift=(2.374+.071*bounce)*(1-(1-up)**2.1)
    p.scale=1-ramp(t,.641,gone)
    p.forward=-.205*ramp(t,.68,gone)
    const socket=plush?.274:wood?.259:.31
    const out=packed?(photo?.398:.361):.441
    const high=plush?.643:wood?.533:.635
    const raise=beat(t,.309,.37,.49,.531)
    const join=beat(t,.351,.398,.463,.497)
    const low=ramp(t,.506,.559)
    // The fists come closer in depth at the clack, then part again.
    const depth=.086-(human?.025:.027)*beat(t,.389,halt,.411,.44)
    const height=.227+.094*turn
    const x=out-socket+(.279-out)*join+(.338-out)*low+.134*fly
    const y=height+(high-height)*raise-.238*low+.334*fly
    for(const side of [-1,1] as const){
      hand(p,side,guide,x,y,.036+(.019+side*depth)*raise-.074*low,wandAngle(t))
    }
    both(p,ramp(t,.6,.628),.028,.047,-.049,-1.33,'open')
    blink(p,blow-spring)
    emote(p,'angry',guide)
    emote(p,'scared',stop)
    emote(p,'shock',blow)
  }else{
    // Bank to show the waving hand, then come up short at the X.
    // The crew passes us on the way down. Track it all the way up.
    const bow=accent(t,0,.089,.179)
    const rise=phase(t,.082,.293)
    const fall=phase(t,.617,land)
    const brake=beat(t,.405,.495,.554,.636)
    const salute=beat(t,.159,.239,.364,.43)
    const wave1=accent(t,.214,.252,waveBack)+accent(t,waveBack,.344,.395)
    const wave2=accent(t,.254,waveBack,.344)
    const glide=beat(t,.088,.213,.595,.72)
    const sky=beat(t,.589,.663,.705,.773)
    const bump=accent(t,.716,land,.814)
    const check=beat(t,land,.824,.871,.978)
    const ear=beat(t,.695,.775,.892,.975)
    const tap=accent(t,.788,listen,.906)
    const lean=photo&&plush?-.014:plush&&packed?.116:.198
    p.advance=.423*approach(t)+.577*taxi(t)
    p.lift=(1-(1-rise)**2)*(1.562+.047*bounce-.117*ramp(t,.328,.468))*(1-fall**3.12)
    p.side=near*.054*salute
    p.forward=-(plush&&photo?.179:.092)*beat(t,.593,.631,.666,.74)
    p.aim=beat(t,.038,.168,.858,.993)-(human?.018:.139)*salute-.228*check
    p.stretch=1-.128*bow+.066*salute-.112*brake+.105*sky-.176*bump-.147*check
    p.pitch=-.077*bow+.217*glide-.56*brake-.262*beat(t,.589,.663,.705,land)+lean*check-.145*salute
    p.roll=near*(.279*salute-.212*wave1-.056*brake-(photo&&plush?.001:.046)*check)
    p.headYaw=near*(.346*glide-(human?.344:.143)*salute+.241*brake+.094*check)
    p.headRoll=near*(.189*wave1-.163*wave2+.131*sky+.302*ear)
    p.headPitch=.281*glide+(wood||plush?.447:.315)*brake-.367*sky+.678*check
    p.lookY=-.709*glide+1.013*sky-.939*check
    p.lookX=-near*(.493*glide+.393*check)
    both(p,glide,.217,.047,-.148,-1.32,'open')
    hand(p,near,salute,human?-.045:.072,.381,plush?.716:wood?.688:.405,1.282,'open',.218)
    glove(p,near).cup=1.12*salute
    hand(p,near,wave1,.048,-.076,.126,-(.718+wave*.294),'open')
    hand(p,near,wave2,-.021,.054,human?-.062:-.083,.793,'open')
    both(p,brake,.017,.018,.613,1.24,'open',.156)
    hand(p,near,sky,.121,.176,-.061,-.316,'open')
    hand(p,far,sky,.06,.064,-.061,-.689)
    hand(p,near,accent(t,.422,.467,.499)+accent(t,.552,.591,.634),.101,-.08,.021)
    // One hand to the ear, the other knocks on the empty square.
    hand(p,far,ear,plush?.067:.033,.312,-.166,.217,'open')
    // The carved horse carries its portrait to one side of the head.
    if(wood&&photo)hand(p,far,beat(t,.666,.712,.917,.95),.089,-.064,-.205)
    if(wood&&photo)hand(p,near,beat(t,.645,.691,.755,.787),.108,-.119,-.038)
    hand(p,near,check,.061,-.102,.192,.127)
    const touch=wood?.164:plush?(photo?.188:packed?.163:.159):.187
    hand(p,near,tap,.025,-touch,.032,plush?-1.44:.059)
    hand(p,near,accent(t,.707,.749,.802),.03,.038,.064)
    blink(p,bump)
    emote(p,'smile',glide)
    emote(p,'scared',brake)
    emote(p,'shock',sky)
    emote(p,'oops',ear)
  }
  if(photo){
    p.headPitch*=.41
    p.headRoll*=.53
  }
}]
