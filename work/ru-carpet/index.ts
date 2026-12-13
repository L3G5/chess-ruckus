import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'

export const held=.164,down=.227,open=.346,step=.359,toss=.435,aloft=.53
export const clap=.565,again=.632,bow=.643,rolled=.729,away=.753,gone=.762,land=.795
export const stop=1.177,thickness=.024
export const closeIn=(t:number)=>ramp(t,.692,land)
export const jump=(t:number)=>ramp(t,.394,toss)
export const spring=.197

export const carpet:Act=['Red carpet inspection',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const turn=ramp(t,.017,.131)
  const pomp=random(spec.seed,9),height=random(spec.seed,3)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=0
  if(victim){
    // One immaculately poised step. The hand goes on waving even
    // after the carpet has pulled away and the feet are overhead.
    const inspect=accent(t,.05,.168,.266)
    const order=beat(t,.059,.153,.209,.302)
    const tuck=accent(t,.187,.243,.286)
    const stride=arc(t,.243,step)
    const crush=accent(t,step,.378,.41)
    const pose=beat(t,.218,.33,.41,.473)
    const smile=beat(t,.23,.317,.455,.485)
    const waft=wave(phase(t,.297,.516),1.5)
    const pop=jump(t)
    const flip=ramp(t,toss,.54)
    const float=arc(t,toss,.814)
    const slip=beat(t,.417,.518,.642,.761)
    const recoil=accent(t,.493,.557,.632)
    const protest=ramp(t,.555,.643)
    const face=ramp(t,.428,.529)
    p.aim*=1-.83*face
    const retire=ramp(t,.597,gone)
    p.forward=-.045*order+.104*ramp(t,.243,step)+.587*slip-.085*retire
    p.yaw=near*(.469*turn+1.012*ramp(t,.21,.343)-1.221*face-.113*protest)
    p.roll=near*(.11*inspect-.087*tuck+.102*stride-1.503*flip-.154*recoil+.214*protest)
    p.pitch=.065*inspect-.073*stride
    p.headYaw=near*(.387*inspect-.221*order+.151*pose-.473*recoil+.118*protest)
    p.headPitch=.432*inspect-.324*stride+.291*crush-.076*pose+.113*pop-.317*recoil+.085*protest
    p.headRoll=near*(-.179*order+(.264+.103*pomp)*pose-.11*waft-.209*pop+.303*protest)
    p.lookX=near*clamp(.514*order-.448*pose+.605*pop+.327*protest,-1)
    p.lookY=clamp(-.91*inspect+.844*stride-.363*crush+.536*smile-.798*pop+.356*recoil,-1)
    p.stretch=1+.091*order-.133*tuck+.135*stride-.164*crush+.064*pose-.061*recoil+.148*retire
    p.lift=(.337+.069*height)*stride+thickness*phase(t,.243,step)+spring*pop
      +(.874+.07*height)*float+.192*flip+.182*retire
      +(plush?.214:.126)*beat(t,.443,.522,.556,.624)
    p.scale=1-retire
    hand(p,near,order,plush?.154:.098,.143,.119,-1.627,'point')
    hand(p,far,order,.054,-.068,-.042,-.481)
    both(p,tuck,.046,-.033,-.102,-.257)
    hand(p,far,pose,.071,-.063,-.066,-.531)
    hand(p,near,smile,.158,.387,-.082,-.055,'open')
    hand(p,near,waft,.035,.063,.084,.514)
    hand(p,far,pop,.096,.174,.034,-.921,'open')
    hand(p,near,pop,.121,.163,.06,-.593,'open')
    hand(p,near,recoil,.037,.168,-.121,.427)
    hand(p,far,recoil,.017,-.146,.093,-.476)
    hand(p,far,protest,.068,.124,-.046,-.336,'point')
    hand(p,near,protest,-.018,-.212,.086,-.759,'point')
    if(plush){
      hand(p,near,accent(t,.049,.093,.152),.076,-.049,.027)
      hand(p,near,accent(t,.24,.272,.318)+accent(t,.35,.383,.431),.114,-.048,-.102)
      hand(p,near,accent(t,.397,.429,.466),-.089,-.029,-.014)
      hand(p,far,beat(t,.362,.417,.451,.491),-.088,-.206,-.163)
      hand(p,far,accent(t,.437,.495,.551),.131,-.098,-.181)
      hand(p,far,accent(t,.542,.603,.641),.054,-.079,-.081)
    }
    blink(p,Math.max(tuck,crush))
    emote(p,'angry',order)
    emote(p,'smug',pose)
    emote(p,'smile',smile)
    emote(p,'shock',flip)
    emote(p,'angry',protest)
  }else{
    const run=clamp(1-stop/Math.max(1,spec.distance))
    const offer=beat(t,.033,held,down,.322)
    const plant=accent(t,held,down,.32)
    const send=accent(t,.203,.293,.356)
    const flourish=beat(t,.243,.333,.384,.42)
    const flick=accent(t,.376,.419,.47)
    const jumpBack=accent(t,.423,.485,.551)
    const watch=beat(t,.417,.508,.54,.586)
    const cheer=beat(t,.47,.532,.655,.698)
    const applaud=accent(t,.53,clap,.596)+accent(t,.598,again,.667)
    const catchIt=beat(t,.656,.718,.742,.788)
    const beatStep=arc(t,.692,land)
    const sit=accent(t,.747,land,.859)
    const look=accent(t,.802,.883,.985)
    const curtain=ramp(t,.794,.987)
    p.advance=run*ramp(t,.024,.156)+(1-run)*closeIn(t)
    p.forward=-Math.max(0,stop-spec.distance)*turn*(1-closeIn(t))
    p.aim*=1-curtain
    p.yaw=near*(.274*flourish+.41*watch+.276*cheer+.458*look)
    p.roll=near*(.049*send+.082*flourish-.071*flick+.088*jumpBack)
    p.pitch=.124*plant+.106*send+(plush?.023:-.059)*flourish+.074*flick-.071*jumpBack
      -.033*cheer+.074*catchIt
    p.stretch=1-.102*plant-.097*send+.131*flourish-.115*flick+.117*watch-.071*applaud-.117*catchIt-.194*sit+.155*look
    p.lift=(.088+.086*run)*arc(t,.024,.156)+(.144+.047*height)*beatStep
    p.headPitch=.153*offer+.264*send-.197*flourish+.543*flick-.447*watch+.164*cheer
      +.134*applaud+.213*catchIt+.258*sit-.361*look
    p.headYaw=near*(.215*offer+.487*flourish-.042*flick-.297*watch+.459*cheer-.529*look)
    p.headRoll=near*(-.197*offer+.234*flourish-.276*flick+.213*watch-.118*applaud+(.321+.154*pomp)*look)
    p.lookX=near*clamp(.66*offer-.75*flourish+.254*flick-.192*watch-.721*cheer-.523*look,-1)
    p.lookY=clamp(-.824*offer+.45*flourish-.903*flick+.934*watch-.715*cheer+.486*look,-1)
    both(p,offer,-.022,.011,.242)
    both(p,accent(t,.054,.127,.167),.037,-.107,.03)
    // The human attendants start with their arms folded. Let the
    // wrists unfold before bringing both hands under the roll.
    if(!wood&&!plush)both(p,beat(t,.012,.049,.074,.119),.036,.085,.082)
    both(p,plant,.025,-.152,plush?-.008:wood?.005:.029,-.381)
    both(p,send,.064,-.051,.033,-.542,'open')
    hand(p,near,flourish,.078,-.054,-.131,-.66,'open')
    hand(p,far,flourish,plush?.024:.094,.218,.083,-1.013,'open')
    both(p,flick,.061,-.037,-.048,-.644,'open')
    both(p,jumpBack,plush?.006:.109,.134,.038,-.275,'open')
    both(p,cheer,.034,.015,.32,-.483,'open')
    both(p,applaud,plush?-.242:wood?-.271:-.300,.006,.112,plush||wood?.526:.313)
    p.left.cup=p.right.cup=-(wood||plush?1.47:1.6)*cheer
    if(plush)hand(p,far,accent(t,.426,.466,.511),.042,-.04,.208)
    hand(p,far,accent(t,.486,.532,.565),-.039,-.042,-.127)
    if(wood&&spec.photo)hand(p,far,accent(t,.537,.553,.565),.03,-.144,.045)
    both(p,catchIt,-.003,-.107,.218,-.21)
    both(p,sit,.047,-.041,.012,-.511)
    hand(p,far,look,.036,-.047,-.059,-.348)
    hand(p,near,look,.156,.326,-.071,.074,'open')
    hand(p,near,look*wave(phase(t,.802,.985)),.048,.061,.048,.537)
    blink(p,Math.max(plant,applaud,sit))
    emote(p,'smile',offer+flourish)
    emote(p,'oops',flick)
    emote(p,'shock',watch)
    emote(p,'smile',cheer)
    emote(p,'oops',catchIt)
    emote(p,'smug',look)
  }
  if(spec.photo){
    p.headPitch*=plush?.36:.55
    p.headRoll*=.55
    p.headYaw*=.6
  }
}]
