import type {Act} from '../choreography/duet'
import type {Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,both,clamp,emote,finish,hand,opposite,ramp,random} from '../choreography/motion'
import {again,apart,catchAt,check,faint,first,grip,land,peek,revive,second,size,stopAt,swoon,third} from './marks'

// Undo the performer's lean and the stretch of the costume. This keeps
// one rigid hinge between the two wrists on the third take.
function hold(p:Pose,side:Side,t:number,guest:boolean,wood:boolean,felt:boolean,diagonal:boolean){
  const amount=guest?ramp(t,.533,catchAt):beat(t,.033,.145,third,.663)
  if(!amount)return
  const q=grip(t,guest,diagonal)
  const strength=1+(p.stretch-1)*(felt?1:wood?.68:.73)
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const actor=wood||felt||guest?1:1.027
  const x=side*q.x/actor
  const y=(q.y-finish({...p},guest?'b':'q').lift/Math.max(.001,p.scale))/actor
  const z=q.z/actor
  const out=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const forward=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=y*Math.cos(pitch)+forward*Math.sin(pitch)
  const socket=felt?.3:wood?(guest?.295:.325):.31
  hand(p,side,amount,side*(out*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(strength)-socket,
    (up*Math.cos(roll)-out*Math.sin(roll))/strength-(felt?.381:.37),
    (forward*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(strength)-(felt?.097:.1),
    guest?-.67+q.turn:-.46-q.turn,'fist')
}

export const slate:Act=['Cut!',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',felt=spec.style==='festival'
  const tight=!!spec.crowded
  const diagonal=tight&&Math.abs(spec.distance/Math.SQRT2-Math.round(spec.distance/Math.SQRT2))<1e-5
  const stop=stopAt(diagonal),gap=apart(diagonal)
  const flourish=random(spec.seed,7),vanity=random(spec.seed,5)
  const enter=ramp(t,.013,.127)
  const wind=accent(t,.116,.2,.241)
  const clap=accent(t,.211,first,.298)
  const gasp=accent(t,.246,.275,.32)
  const down=beat(t,.273,faint,.352,.411)
  const spy=accent(t,.338,peek,.395)
  const up=accent(t,.369,revive,.46)
  const repeat=accent(t,.394,.446,.482)
  const cut=accent(t,.451,second,.519)
  const fast=accent(t,.482,.515,.553)
  const spyAgain=accent(t,.513,again,.56)
  const take=accent(t,.537,catchAt,.622)
  const last=accent(t,.595,third,.658)
  const show=beat(t,.627,swoon,.708,.769)
  const checkHouse=accent(t,.697,check,.762)
  p.left.compact=p.right.compact=true
  p.aim=enter
  p.side=p.lift=0
  if(victim){
    // Last words, one finger aloft. He takes a peek before the first
    // take is over and pops up again as soon as she opens the board.
    const prologue=beat(t,.035,.161,.232,.292)
    const appeal=beat(t,.096,.214,.278,.336)
    const hands=beat(t,.271,.318,.359,.401)
    const urge=accent(t,.385,.436,.486)
    const grab=beat(t,.535,.573,.618,.661)
    const grin=beat(t,.624,.658,.696,.739)
    const bow=ramp(t,.695,.734)
    p.forward=-(gap-stop)*enter+(tight?.246:.115)*down+(diagonal?.036:.102)*fast
    p.yaw=near*(.451*enter+.175*wind-.14*down+.212*spy+.269*up+.173*spyAgain-.219*grab+.117*grin-.023*bow)
    p.pitch=-.092*wind-.153*gasp-(tight?.874:1.187)*down+.119*spy+.112*up
      -(diagonal?.282:.435)*fast+.231*spyAgain-.023*grab-.102*grin+.151*bow
    p.roll=near*(.09*wind+.126*gasp-.174*down-.114*up+.187*fast+.135*take-.171*grin+.095*bow)
    p.lift=(felt&&!tight?.028:0)*down+(.131+.096*flourish)*arc(t,.354,.454)+(diagonal?.216:.082)*arc(t,.545,diagonal?.631:.611)+(.109+.087*flourish)*arc(t,.631,.709)
    p.stretch=1+.126*prologue+.113*gasp-.267*down+.162*up+.113*urge-.376*fast+.136*take-.183*last+.121*grin-(felt?.046:.124)*bow
    p.scale=size(t)
    p.headYaw=near*(.573*prologue+.752*down+.312*spy+.487*up+.682*urge+.737*spyAgain+.219*grab+.763*grin+.887*bow)
    // Sneak a look into the lens as the fingers reach the moving
    // rail. This reads from the seat looking up the queen's file too.
    if(!spec.photo)p.headYaw+=near*(.546*beat(t,.437,.476,.501,again)+.754*grab)
    p.headPitch=-.33*wind-.291*gasp+.226*down+.272*spy-.16*up-.213*urge+.213*spyAgain-.084*grab-.277*grin+.128*bow
    p.headRoll=near*(.19*prologue-.232*gasp+(.42+.219*vanity)*down-.417*spy-.219*up+.218*urge-.386*fast-.169*grab+.193*grin)
    p.lookX=near*clamp(.298*prologue+.617*gasp-.926*spy-.647*up+.604*urge-.936*spyAgain-.683*grab+.731*grin,-1)
    p.lookY=clamp(.875*wind+.639*gasp-.647*spy-.834*up+.823*urge+.81*spyAgain-.438*last+.394*grin,-1)
    hand(p,far,appeal,.145,.372+.072*flourish,-.069,-.287,'point',.132)
    hand(p,near,prologue,-.049,.055,.163,-.767)
    hand(p,far,hands,.008,.016,-.013,-.554,'open')
    hand(p,near,hands,.071,.068,.093,-.927,'open')
    hand(p,near,spy,.022,.018,.026,-.091)
    both(p,up,.041,.046,-.122,-.564,'open')
    hand(p,far,urge,.124,.256,-.06,-.315,'point')
    hand(p,near,urge,-.043,.015,.119,-.853)
    both(p,fast,-.026,-.041,-.028,-.674,'open')
    hand(p,far,grab,.053,.081,-.121,-.583,'open')
    hand(p,far,grin,.143,.252,-.133,-.431,'open')
    hand(p,far,bow,.025,.027,-.064,-1.284,'open')
    hand(p,near,accent(t,.531,.556,catchAt),diagonal?.013:-.081,-.105,diagonal?.132:.097)
    hold(p,near,t,true,wood,felt,diagonal)
    blink(p,Math.max(down*(1-spy),fast*(1-spyAgain),last,bow))
    emote(p,'smug',prologue)
    emote(p,'shock',clap+gasp)
    emote(p,'sad',down+urge+fast)
    emote(p,'oops',spy+up)
    emote(p,'angry',spyAgain+grab)
    emote(p,'smug',grin)
    emote(p,'smile',bow)
  }else{
    const walk=ramp(t,.018,.136)
    const mark=clamp(1-stop/Math.max(.01,spec.distance))
    const exit=ramp(t,.738,land)
    const narrow=beat(t,.256,.328,.353,.398)
    const settle=accent(t,.49,.537,.574)
    const startle=accent(t,.605,.645,.69)
    const claim=accent(t,.726,.792,.854)
    const touch=accent(t,.823,land,.911)
    const shame=beat(t,.819,.865,.913,.991)
    // The director demonstrates the correct way to expire. Now she's
    // the one checking whether the audience is still watching.
    p.aim=enter*(1-ramp(t,.894,.997))
    p.advance=mark*walk*(1-exit)+exit
    p.forward=Math.min(0,spec.distance-stop)*walk*(1-exit)+(tight?diagonal?.279:.358:.088)*show
    p.yaw=near*(.382*p.aim+.124*wind-.061*clap+.131*narrow+.253*spy-.132*repeat+.117*cut+.231*settle-.106*take
      +.102*startle-.211*show+.129*checkHouse+(diagonal?.065:.413)*claim+.773*shame)
    p.pitch=-.078*wind+.124*clap+.112*narrow-.112*up-.086*repeat+.092*cut+.127*settle-.067*take
      -(tight?diagonal?.704:.692:1.097)*show+.126*checkHouse+(diagonal?0:.106)*claim
    p.roll=near*(.054*wind-.095*clap-.106*spy+.143*repeat-.106*cut+.101*take-.198*show-(diagonal?0:.116)*claim)
    p.stretch=1+.047*wind-.172*clap+.056*narrow+.155*up-.192*cut+.079*settle-.107*take+.121*startle
      -.196*show+(diagonal&&felt?.254:.092)*claim-.154*touch
    p.lift=(felt&&!tight?.024:0)*show+(.095+.17*mark)*arc(t,.018,.142)+((diagonal?.921:.341)+.064*flourish)*arc(t,.736,land)
    p.headYaw=near*(.181*wind+.277*clap+.223*narrow+.26*spy+.402*up+.106*repeat+.367*cut+.187*settle+.621*take
      +.654*startle+.961*show+.246*checkHouse+.774*claim+.592*shame)
    if(!spec.photo)p.headYaw+=near*.193*settle
    p.headPitch=.123*clap+.233*narrow-.256*up+.222*cut+.262*settle-.239*take-.352*startle
      +.226*show+.426*checkHouse+.171*claim-.211*shame
    p.headRoll=near*(.146*wind-.213*clap+(.146+.233*vanity)*narrow-.151*up+.126*repeat-.272*cut+.212*settle
      -.331*take-.153*startle+.607*show-.478*checkHouse-.213*shame)
    p.lookX=near*clamp(-.716*wind-.623*narrow-.682*up-.714*settle-.572*take+.368*startle+.967*checkHouse-.719*claim+.36*shame,-1)
    p.lookY=clamp(-.814*narrow+.835*up-.824*settle+.586*take+.843*startle-.584*checkHouse-.677*claim+.491*shame,-1)
    hold(p,near,t,false,wood,felt,diagonal)
    hand(p,far,wind,.065,.154,-.02,-.451,'point')
    hand(p,far,clap,.027,-.048,-.087,-.357)
    hand(p,far,narrow,.045,.027,.064,-1.182,'point')
    hand(p,far,up,.061,.131,-.043,-.641,'open')
    hand(p,far,repeat,.056,.102,-.018,-.256,'point')
    hand(p,far,cut,.017,-.094,-.064,-.713)
    hand(p,far,take,.035,.048,-.011,-.716,'open')
    hand(p,far,startle,.047,.084,-.05,-.324,'open')
    both(p,show,.053,.078,.015,-1.058,'open')
    hand(p,near,checkHouse,.025,.014,.023,-.162)
    both(p,claim,.049,.081,-.072,-.73,'open')
    hand(p,far,shame,.076,.106,-.068,-.836,'open')
    if(wood)hand(p,near,show,-.068,-.026,.051,.351)
    if(diagonal){
      hand(p,near,claim,-.174,-.016,.112)
      hand(p,far,claim,-.028,.017,.084)
    }
    hand(p,near,shame,-.045,.045,.184,-.921)
    blink(p,Math.max(clap,cut,show*(1-checkHouse),touch))
    emote(p,'smug',wind)
    emote(p,'angry',clap+narrow)
    emote(p,'oops',spy+up)
    emote(p,'angry',repeat+cut+settle)
    emote(p,'shock',take+last+startle)
    emote(p,'sad',show)
    emote(p,'oops',checkHouse+claim+shame)
  }
  if(felt&&!victim){
    // Keep the felt sleeves clear of the oversized hair and crown.
    const hide=beat(t,.058,.091,.967,.995)
    hand(p,far,hide,0,-.148,.118)
    hand(p,far,wind,0,-.043,.031)
    hand(p,near,beat(t,.713,.762,.849,.88),-.054,diagonal?-.091:-.141,diagonal?.085:.151)
    hand(p,far,beat(t,.819,.865,.913,.991),0,-.012,-.093)
    p.headYaw-=near*.184*accent(t,.605,.645,.69)
  }
  if(felt&&victim){
    // Turn the bulky cuff under the brass tip as the hand closes.
    if(!diagonal)hand(p,near,beat(t,.552,.574,.601,.616),0,0,0,-.675)
    hand(p,near,accent(t,.388,.429,.463),.015,-.053,-.037)
    hand(p,near,accent(t,.517,.539,.56),.008,-.061,-.032)
    hand(p,far,beat(t,.077,.134,.216,.265),-.038,-.114,.239)
    hand(p,far,beat(t,.405,.436,.458,.491),-.025,-.069,.103)
    hand(p,far,beat(t,.607,.648,.703,.725),-.052,-.141,.181)
  }
  if(spec.photo){
    p.headPitch*=felt?.34:.44
    p.headRoll*=.42
    p.headYaw*=wood?.37:.52
  }
}]
