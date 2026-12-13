import type {Routine} from '../choreography/routines'
import {accent,arc,beat,blink,emote,hand,opposite,ramp,wave} from '../choreography/motion'

export const squawk=.209, kingDown=.456, answer=.537, launch=.558, birdDown=.787
export const wingbeat=(t:number)=>wave(t,7.46,.163)
export const imitate=(t:number)=>arc(t,launch,birdDown)

// Polly has the high ground. First the King does an excellent
// impression of a startled bird. Then he gets his own back.
export const birdSchool:Routine=['Who’s Training Whom?',897,({p,t,s})=>{
  const offer=beat(t,.014,.148,.884,.992)
  const listen=accent(t,.079,.172,.274)
  const flee=arc(t,.232,kingDown),duck=accent(t,.361,kingDown,.521)
  const flap=flee*wingbeat(t-.305)
  const yell=accent(t,.463,answer,.628)
  const fly=imitate(t),tap=accent(t,.731,birdDown,.865)
  const grin=beat(t,.591,.686,.853,.972)
  const step=arc(t,.548,.757)
  p.aim=p.faceFront=offer
  p.advance=.126*ramp(t,.114,.226)+.573*ramp(t,.232,kingDown)+.301*ramp(t,.548,.757)
  p.side=s*(.067*listen-.143*flee+.053*step)
  p.lift=.059*arc(t,.114,.226)+.396*flee+.087*step
  p.roll+=s*(-.087*listen+.203*flee-.119*yell+.061*grin)
  p.pitch+=.054*listen-.211*flee+.153*duck+.096*yell-.128*fly+.072*tap
  p.stretch+=.115*flee-.192*duck+.078*yell+.061*fly
  p.headYaw=s*(.178*offer-.381*flee+.118*yell+.112*fly)
  p.headRoll=s*(-.153*listen+.272*flee-.186*yell-.164*grin)
  p.headPitch+=.118*listen-.164*flee+.079*duck+.121*yell-.229*fly-.037*tap
  p.lookX=s*(.841*offer-1.329*flee)
  p.lookY=-.391*listen+.477*flee-.448*yell+.689*fly-.383*tap
  hand(p,s,offer,.17+.015*listen+.057*yell+.047*duck+.051*tap,
    .087+.092*listen-.084*flee+.047*yell-.078*tap,.139+.079*yell,-.194+.129*flee,'fist')
  hand(p,opposite(s),offer,.037+.173*flee+.063*grin,
    .049+.214*flee+.142*flap+.139*yell+.076*grin,.143-.129*flee+.049*yell,
    -.387-.851*flee+.543*flap,yell>.32?'point':'open')
  emote(p,'smug',listen)
  emote(p,'scared',beat(t,.201,.254,.397,kingDown))
  emote(p,'oops',duck)
  emote(p,'angry',yell)
  emote(p,'smile',grin)
  blink(p,accent(t,.412,kingDown,.483)+accent(t,.792,.871,.936))
}]

export const roar=.263, dangle=.388, pounce=.459, swat=.646, retreat=.815
export const strike=(t:number)=>beat(t,pounce,.591,swat,retreat)
export const swing=(t:number)=>arc(t,swat,.876)-.161*arc(t,.876,.918)

// Admire the new crest, find out that it's alive, then keep it
// busy with some wool. His other hand pays for the bright idea.
export const hereKitty:Routine=['Here, Kitty, Kitty!',927,({p,t,s})=>{
  const present=beat(t,.018,.156,.864,.982)
  const boast=accent(t,.051,.179,.279)
  const fear=accent(t,.186,.311,.418)
  const tease=beat(t,.277,dangle,.497,.626)
  const prowl=strike(t),jerk=accent(t,.617,.692,.793)
  const settle=accent(t,.749,retreat,.917)
  const skid=arc(t,.193,.412),chase=arc(t,.443,.753)
  p.aim=p.faceFront=present
  p.advance=.394*ramp(t,.137,.414)+.606*ramp(t,.443,.781)
  p.side=s*(.062*boast-.158*skid+.121*chase)
  p.lift=.144*skid+.034*chase+.071*arc(t,swat,.781)
  p.roll+=s*(-.077*boast+.201*fear-.083*tease+.143*prowl-.214*jerk)
  p.pitch+=-.174*boast-.139*fear+.126*tease+.012*prowl-.216*jerk+.138*settle
  p.stretch+=.101*boast+.134*fear-.068*tease-.119*prowl+.142*jerk
  p.headYaw=s*(.241*boast+.272*fear-.229*tease+.147*prowl-.349*jerk+.118*settle)
  p.headRoll=s*(-.103*boast+.208*fear-.177*tease+.142*prowl-.216*jerk)
  p.headPitch+=-.164*boast+.179*fear+.099*tease+.087*prowl-.143*jerk-.051*settle
  p.lookX=s*(.799*(boast+fear)-.803*tease+.389*prowl-1.277*jerk+.793*settle)
  p.lookY=-.529*present+.697*boast+.437*jerk
  hand(p,s,present,.033+.103*boast+.055*fear-.071*prowl,
    .033+.098*boast-.066*fear+.027*prowl,.243+.061*prowl,-.16-.337*jerk,'fist')
  hand(p,opposite(s),present,.086+.042*tease+.046*jerk,
    .025+.139*tease+.119*prowl+.121*jerk,.201+.054*tease+.058*prowl,-.119-.381*jerk,'fist')
  emote(p,'smug',boast)
  emote(p,'shock',fear)
  emote(p,'smile',tease)
  emote(p,'oops',prowl)
  emote(p,'scared',jerk)
  emote(p,'angry',settle)
  blink(p,accent(t,.211,.237,.281)+accent(t,.778,.803,.854))
}]

export const openWide=.228, stand=[.307,.372,.437], sit=[.624,.665,.706], late=.827
export const rise=(t:number,i:number)=>beat(t,stand[i]-.091,stand[i],sit[i]-.091,sit[i])
  +(i===1?beat(t,.747,late,.896,.958):0)

// A toothache's bad enough without a standing ovation. Let the
// middle minister catch the last little sigh after the others sit.
export const allRise:Routine=['Do Stay Seated',909,({p,t,s})=>{
  const show=beat(t,.018,.163,.887,.991)
  const ache=accent(t,.041,.147,.206)
  const speech=beat(t,.154,openWide,.428,.503)
  const scan=beat(t,.311,.451,.774,.923)
  const order=accent(t,.472,.548,.617)
  const sitDown=beat(t,.523,.639,.688,.809)
  const sigh=accent(t,.677,.754,.814),listen=accent(t,.73,.8,.883)
  const surprise=accent(t,.788,.866,.975)
  const step=arc(t,.142,.319),parade=arc(t,.332,.534),brake=arc(t,.568,.755)
  p.aim=p.faceFront=show
  p.advance=.263*ramp(t,.142,.319)+.432*ramp(t,.332,.534)+.305*ramp(t,.568,.755)
  p.side=s*(.083*step-.091*parade+.051*brake)
  p.lift=.124*step+.196*parade+.071*brake
  p.roll+=s*(.086*ache-.14*step+.121*parade-.067*sitDown+.154*surprise)
  // Bend at the waist to look into the mirror. At a low camera angle
  // the lower rim of a print would catch on the tie in a deep nod.
  p.pitch+=.183*ache-.194*speech+.078*scan+.119*sitDown-.123*surprise
  p.stretch+=-.034*ache+.134*speech+.037*order-.109*sitDown+.091*sigh+.144*surprise
  p.headYaw=s*(.192*ache+.165*speech-.246*scan-.156*surprise)
  p.headRoll=s*(.218*ache-.119*speech+.16*order-.094*sitDown-.241*surprise)
  p.headPitch+=.061*ache-.227*speech+.071*scan+.063*sitDown-.047*sigh-.081*listen-.024*surprise
  p.lookX=s*(.739*ache+.562*speech-1.331*scan-.769*surprise)
  p.lookY=.516*speech-.672*scan-.316*sigh-.521*surprise
  hand(p,s,show,.119+.066*speech+.046*surprise,.064+.074*ache+.147*order-.093*sitDown,
    .118+.067*sitDown,-.162+.081*order-.638*sitDown,'fist')
  hand(p,opposite(s),show,.054+.019*scan,
    -.127+.033*parade-.036*sitDown+.029*surprise,.296+.068*scan,-.193,'fist')
  emote(p,'sad',ache+sigh)
  emote(p,'shock',speech)
  emote(p,'angry',order+sitDown)
  emote(p,'oops',surprise)
  blink(p,accent(t,.061,.129,.177)+accent(t,.667,.741,.805))
}]
