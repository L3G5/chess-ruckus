import type {Act} from '../choreography/duet'
import type {MoveSpec,Pose} from '../choreography/model'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const bow=.204, first=.288, second=.419, third=.507, wings=.562
export const catchAt=.606, shutter=.616, open=.667, answer=.726, gone=.784, land=.864
export const stop=1.194

// The palms meet with a short hold. Fold the elbows before closing the
// last inch, or the far arm vanishes behind the hand nearest the camera.
function clap(p:Pose,spec:MoveSpec,ready:number,touch:number,pawn:boolean) {
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const socket=plush?(pawn?.274:.3):wood?(pawn?.259:.325):.31
  const gap=plush?(pawn?.084:.096):wood?.074:(pawn?.072:.062)
  const apart=pawn?.059:.031
  const up=plush?-.033:wood?-.036:pawn?-.015:.021
  both(p,ready,apart,up,(pawn?.218:.253)+(plush?.091:wood?.052:0),-.481,'open')
  both(p,touch,gap-socket-apart,.037,.098,plush||wood?.481:.631)
  p.left.cup=p.right.cup=-(wood||plush?1.5:1.61)*ready
}

export const ovation:Act=['An audience of one',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const chandelier=wood||plush
  const height=random(spec.seed,2),pride=random(spec.seed,6)
  p.left.compact=p.right.compact=true
  p.side=0
  if(victim){
    // He is the entire house. His first polite clap lifts him off
    // the seat. He looks down, checks with her, and gives it his all.
    const watch=beat(t,.021,.149,.519,.558)
    const ask=accent(t,.095,.181,.233)
    const ready=beat(t,.161,.246,.511,.548)
    const one=beat(t,.238,first,.293,.342)
    const two=beat(t,.361,second,.424,.46)
    const three=beat(t,.467,third,.511,.542)
    const bounce=arc(t,first,.386),jump=arc(t,second,.493)
    const look=accent(t,.307,.357,.403)
    const bend=accent(t,.363,.391,second)+accent(t,.465,.495,third)
    const leave=phase(t,third,catchAt)
    const fly=1-(1-leave)**2
    const fan=ramp(t,.508,wings)
    const reach=chandelier?ramp(t,.557,catchAt):0
    const tug=accent(t,.603,.634,.681)
    const drop=ramp(t,.665,gone)
    const beatWing=accent(t,.564,.602,.641)+accent(t,.644,.685,.731)
    const swing=accent(t,catchAt,.66,.728)
    p.aim=.436*watch
    p.forward=.035*watch-.149*beat(t,.321,.35,.379,.409)+.061*fan
    if(plush)p.forward-=.075*beat(t,.427,.443,.488,.516)
    p.pitch=.076*ask-.056*look+.069*bend-.052*fan
    p.roll=near*(-.097*ask-.071*bounce+.092*jump+.173*fan-.33*swing)
    p.yaw=near*(-.128*ask+.061*look)
    p.stretch=1+.076*ask-.117*bend+.089*(one+two+three)-.053*jump+.112*tug
    p.headYaw=near*(.124*ask-.213*look-.124*fan+.479*reach-.693*swing)
    p.headPitch=-.326*watch+.846*look+.128*jump+.354*fan-.692*reach+(chandelier?.816:.273)*swing
    p.headRoll=near*((.196+.117*pride)*ask-.172*jump-.221*fan+.239*tug)
    p.lookX=near*clamp(-.624*watch+.27*look+.975*reach-1.314*swing,-1)
    p.lookY=clamp(.562*watch-1.517*look-.77*fan+1.708*reach-1.889*swing,-1)
    p.lift=(.161+.047*height)*bounce+(.32+.077*height)*jump
      +(1.193+.094*height+(plush?.112:0))*fly-.077*tug+.64*drop
    p.scale=1-drop
    hand(p,near,ask,.065,.021,.122,-.44,'open')
    hand(p,far,ask,.05,-.072,-.016,-.781)
    clap(p,spec,ready,one+two+three,true)
    both(p,accent(t,.511,.524,.545),.057,-.065,.088)
    both(p,fan,.188,.148,-.11,-1.681,'open')
    hand(p,near,reach,.027,.352,.067,1.446,'fist')
    hand(p,far,beatWing,-.014,-.172,.078,-.409,'open')
    hand(p,near,beatWing*(1-reach),-.014,-.172,.078,-.409,'open')
    hand(p,near,tug*reach,.041,.037,-.017)
    blink(p,Math.max(one,two,three,tug))
    emote(p,'smile',watch)
    emote(p,'oops',look)
    emote(p,'smug',two)
    emote(p,'shock',fan)
    emote(p,'scared',swing)
  }else{
    // Deep curtsey. Not a sound. Cup an ear, conduct two increasingly
    // urgent crescendos, then lose sight of the entire audience.
    const run=clamp(1-stop/Math.max(1,spec.distance))
    const arrive=ramp(t,.019,.154),step=ramp(t,answer,land)
    const plant=accent(t,.095,bow,.269)
    const listen=beat(t,.206,.273,.328,.406)
    const more=accent(t,.29,.375,.427)
    const higher=accent(t,.401,.465,.523)
    const stare=beat(t,.488,.571,.644,.692)
    const salute=beat(t,.626,.692,.735,.774)
    const respond=beat(t,.684,answer,.732,.774)
    const leap=arc(t,answer,land)
    const landHard=accent(t,.818,land,.915)
    const hide=beat(t,.805,.881,.921,.99)
    const glance=accent(t,.875,.925,.993)
    p.advance=run*arrive+(1-run)*step
    p.forward=-Math.max(0,stop-spec.distance)*arrive*(1-step)
    if(plush){
      p.forward+=.099*plant+.125*stare
      p.side=-near*(.052*beat(t,.134,.196,.323,.353)+.073*beat(t,.66,.698,.713,.735)
        +.045*beat(t,.733,.755,.792,.817))
    }
    p.aim=.522*beat(t,.027,.159,.735,.839)+.163*stare
    p.yaw=near*(.178*plant-.172*listen+.053*more-.217*leap+.085*hide)
    p.pitch=.329*plant+.076*listen-.059*more-.084*higher-(plush?.062:.169)*stare-.144*leap
    p.roll=near*(-.046*plant-.064*listen+.081*more-.027*higher+(plush?.027:.104)*stare-.179*leap)
    p.lift=(.067+.081*run)*arc(t,.019,.154)+(.627+.083*height+(plush?.16:0))*leap
    p.stretch=1-.196*plant+.089*listen+.12*more+.162*higher-.087*stare
      -.077*respond+.123*leap-.253*landHard+.058*hide
    p.headPitch=.541*plant-.079*listen+.259*more+.338*higher-.453*stare+.144*respond+.43*leap-.177*hide
    p.headYaw=near*(-.099*plant-.338*listen-.154*more+.157*stare+.212*leap-(.34+.16*pride)*glance)
    p.headRoll=near*(-.079*plant+.417*listen-.172*more+.099*higher-.343*stare+.17*glance)
    p.lookX=near*clamp(-.685*listen-.351*more-.48*higher-.761*stare+.457*leap-.973*glance,-1)
    p.lookY=clamp(-.568*plant-.569*more-.421*higher+.933*stare-.944*leap+.114*glance,-1)
    hand(p,near,plant,plush?-.015:.055,-.104,plush?-.026:-.074,plush?-.798:-1.35,'open')
    hand(p,far,plant,plush?.074:wood?-.041:-.185,-.074,plush?-.019:.225,plush?-.92:.359,plush?'fist':'open')
    hand(p,near,listen,plush?.168:wood?.087:.018,.374,.023,-.017,'open',.194)
    hand(p,far,listen,.044,-.079,-.097,-.736)
    if(plush){
      both(p,beat(t,.295,.343,.503,.54),.071,-.046,-.061)
      hand(p,far,beat(t,.29,.343,.639,.681),.045,-.045,.018)
      hand(p,far,beat(t,.314,.342,.379,.401),-.066,.029,.038,.196)
    }
    both(p,more,.054,.218,.14,plush?-.357:-.931,'open')
    both(p,higher,.081,.351,.192,-.653,'open')
    hand(p,near,stare,.051,.067,.152,-1.112,'open')
    hand(p,far,stare,plush?.101:.024,.306,.169,plush?-.177:-.822,'point')
    clap(p,spec,salute,respond,false)
    if(wood||plush)both(p,accent(t,.674,.707,answer),.043,-.077,.027)
    if(plush)both(p,accent(t,.735,.755,.801),.043,-.071,.025)
    both(p,leap,plush?.175:.094,plush?.075:.142,-.055,-1.533,'open')
    both(p,hide,plush?.065:.03,-.047,-.282,-.766)
    if(plush){
      hand(p,near,beat(t,.06,.132,.263,.295),.084,-.046,.032)
      hand(p,near,beat(t,.358,.387,.513,.562),.079,-.01,.013)
      hand(p,near,accent(t,.519,.551,.614),.068,-.019,.028)
      hand(p,far,accent(t,.497,.522,.552),.053,-.014,.017)
      hand(p,near,accent(t,.483,.511,.543),.048,-.067,.019)
    }
    blink(p,Math.max(plant,respond,landHard))
    emote(p,'smug',plant+listen)
    emote(p,'angry',more+higher)
    emote(p,'shock',stare)
    emote(p,'smile',salute)
    emote(p,'oops',leap+landHard)
    emote(p,'neutral',hide)
  }
  if(spec.photo){
    p.headPitch*=.48
    p.headYaw*=.6
    p.headRoll*=.55
  }
}]
