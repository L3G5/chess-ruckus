import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,glove,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'

export const show=.158,pluck=.226,strike=.332,interval=.044,imitate=.458
export const pop=.466,fortune=.56,catchAt=.585,load=.607,takeoff=.618,gone=.723
export const land=.795,seal=.837,other=.866
export const pennies=[0,1,2] as const
export const leave=(t:number)=>ramp(t,.64,gone)

export const refund:Act=['Empty your pockets',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const ease=beat(t,.035,.161,.893,.997)
  const turn=ramp(t,.024,.164)
  const greed=random(spec.seed,2),flair=random(spec.seed,7)
  const payment=beat(t,.158,pluck,.327,.398)
  const shake=wave(phase(t,pluck,.358),3)*payment
  const ring=beat(t,.41,imitate,.476,.533)
  const money=beat(t,.459,.537,.643,.73)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=p.lift=p.roll=p.pitch=0
  p.stretch=1
  if(victim){
    // Empty palms. Pinch an earlobe and shake out a little change.
    const innocent=beat(t,spec.style==='modern'?.032:.036,show,.175,.231)
    const grin=beat(t,.156,.218,.401,.481)
    const count=accent(t,.34,.4,.472)
    const ready=accent(t,.373,.446,.496)
    const reach=ramp(t,felt?.521:.517,catchAt)
    const snatch=arc(t,.494,catchAt)
    const heavy=accent(t,catchAt,load,.641)
    const out=phase(t,takeoff,gone)
    const vanish=leave(t)
    const hang=arc(out)
    const bank=wave(out,.5)
    p.forward=-.116*turn-.13*vanish
    p.scale=1-vanish
    p.yaw=near*(1.128*turn+.186*innocent+.149*payment-.105*count+.081*reach-.721*vanish)
    p.pitch=-.083*innocent+.091*count-.052*reach
    p.roll=near*(-.081*innocent+.106*payment+.018*shake-.107*ready-.044*snatch-.191*bank)
    p.lift=.069*arc(t,.06,show)+(.138+.066*flair)*snatch+.233*hang+.522*out+1.612*vanish
    p.stretch=1+.117*innocent+.067*payment+.016*shake-.117*ready+.087*snatch-.113*heavy+.112*hang
    p.headYaw=near*(.16*innocent+.157*payment-.126*count-.284*money-.218*hang)
    p.headRoll=near*(.196*innocent+(.208+.062*flair)*payment+.103*shake-.235*ready+.265*snatch-.183*hang)
    p.headPitch=-.133*innocent+.081*payment+.281*count-.393*money+.181*heavy+.312*bank
    p.lookX=-near*(.702*grin+.811*money+.58*hang)
    p.lookY=-.822*count+.893*money-.821*hang
    both(p,innocent,.132,.092,-.052,-.794,'open')
    hand(p,far,payment,felt?.108:wood?.015:spec.style==='modern'?.009:-.039,felt?.323:wood?.38:.328,-.061,.183,'fist')
    hand(p,far,shake,.012,.027,.006,-.164)
    hand(p,near,grin,.075,.004,-.108,-.883,'open')
    hand(p,far,count,.125,-.038,.007,-.907,'open')
    hand(p,near,ready,.045,.126,-.073,-.269)
    // Catch by the lower rim. The wrist sags, then the prize hauls the
    // bishop into the air. Wave to the customer with the other hand.
    hand(p,far,reach,felt?.171:.136,.561,-.006,-.3,'open')
    hand(p,far,ramp(t,.537,.576),0,.035,-.029,.163,'fist')
    hand(p,near,reach,.131,.067,-.154,-.942,'open')
    if(felt)hand(p,near,accent(t,catchAt,.621,.64),-.032,0,0)
    hand(p,near,hang,.015,.326,.102,.534,'open')
    hand(p,near,wave(out,2),.015,.038,.012,.421)
    blink(p,Math.max(ready,heavy,.71*accent(t,.215,pluck,.245)))
    emote(p,'oops',innocent)
    emote(p,'smug',grin+ready)
    emote(p,'smile',reach)
    emote(p,'shock',heavy)
    if(spec.photo){
      p.headPitch*=.64
      p.headYaw*=.61
      p.headRoll*=.68
    }
    return
  }

  // Keep the collecting palm open while copying the trick with the free
  // hand. The first three coins fit in one fist. The fourth costs a fortune.
  const stop=1.135
  const stride=clamp(1-stop/Math.max(.01,spec.distance))
  const walk=arc(t,.022,.166)
  const demand=beat(t,.044,.139,.191,.303)
  const offer=beat(t,.105,.229,.431,.512)
  const count=accent(t,.239,.365,.446)
  const impact=pennies.reduce<number>((sum,i)=>sum+accent(t,strike+i*interval-.013,strike+i*interval+.009,strike+i*interval+.03),0)
  const tug=accent(t,.376,imitate,.51)
  const recoil=accent(t,pop,.532,.605)
  const stun=accent(t,.536,.605,.664)
  const miss=beat(t,.544,.635,.718,.781)
  const leap=arc(t,.707,land)
  const flop=accent(t,.761,land,.851)
  const alarm=beat(t,.717,.805,.913,.993)
  const cover=beat(t,.757,seal,.925,.995)
  const second=beat(t,.79,other,.917,.996)
  const wince=accent(t,.801,seal,.854)+accent(t,.854,other,.904)
  p.advance=stride*ramp(t,.023,.164)+(1-stride)*ramp(t,.707,land)
  p.forward=-Math.max(0,stop-spec.distance)*beat(t,.034,.16,.707,land)
  p.aim*=1-ramp(t,.92,1)
  p.yaw=near*(.349*ease-.202*offer+.731*accent(t,.407,imitate,.51)+.756*recoil+.111*miss+1.074*alarm)
  p.pitch=-.014*walk-.038*demand-(felt?.181:.23)*recoil+.052*miss
  p.roll=near*(.094*tug-.125*recoil+.031*miss+.056*leap)
  p.lift=.097*walk+(.234+.092*greed)*arc(t,.485,.592)+.199*leap
  p.stretch=1+.085*demand-.026*impact+.123*tug-.195*recoil-.133*stun+.127*miss-.134*flop-.095*wince
  p.headPitch=-.121*demand+.297*count-.153*tug-.428*money+.194*stun-.318*miss+.133*flop+.087*alarm
  p.headYaw=near*(.476*ease+.422*offer-.163*tug-.417*recoil-.076*miss-.223*alarm)
  p.headRoll=near*(.215*demand-.213*count+.251*tug-.286*recoil+.237*miss+.191*(cover-second)+.071*wince)
  p.lookX=near*(-.471*demand+.677*offer-.92*money-.659*miss+.147*alarm)
  p.lookY=-.896*count+.21*tug+.901*money+.924*miss-.406*alarm
  hand(p,near,offer,wood&&spec.photo?-.058:-.101,.078,.397,-1.604,t<.198?'fist':'open',.117)
  if(wood&&spec.photo)hand(p,near,arc(offer),.092,-.022,0)
  glove(p,near).cup=1.469*offer
  hand(p,near,beat(t,.424,.461,.478,.499),.014,-.044,-.053,.111,'fist')
  hand(p,near,impact,.008,-.056,.007,-.068)
  hand(p,far,demand,felt?.06:.012,felt?.06:.093,.13,-.491,'point')
  hand(p,far,tug,felt?.168:wood?.083:-.03,felt?.241:wood?.246:.226,-.034,.207,'fist')
  hand(p,far,ring,-.003,.032,-.01,-.227)
  both(p,recoil,.063,.117,-.091,-.841,'open')
  if(spec.photo||wood||felt)hand(p,near,arc(miss),felt&&!spec.photo?.039:.069,-.015,0)
  hand(p,near,miss,spec.photo?.064:.011,.368,spec.photo?.157:.227,-.438,'open')
  hand(p,far,miss,.061,.043,-.104,-.891,'open')
  // The second ear might still have something in it.
  for(const side of [near,far]){
    const shut=side===near?cover:second
    hand(p,side,shut,felt?.118:wood?.044:spec.style==='modern'?-.095:-.074,felt?.29:wood?.249:.227,wood||felt?-.094:-.041,wood||felt?.11:-.02,'open')
    hand(p,side,arc(shut),.065,-.027,-.064,-.513)
    if(shut)glove(p,side).cup=-1.35*shut
  }
  blink(p,Math.max(stun,flop,wince))
  emote(p,'angry',ease)
  emote(p,'smug',offer+tug)
  emote(p,'shock',recoil+money+miss)
  emote(p,'scared',alarm)
  if(spec.photo){
    p.headPitch*=.55
    p.headYaw*=(wood?.61-.433*offer:.61)-.344*miss
    p.headRoll*=.64
  }
}]
