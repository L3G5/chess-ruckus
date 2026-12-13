import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,ramp,random,TAU} from '../choreography/motion'
import {first,firstClick,glint,inspect,land,offer,second,secondClick,twirl} from './marks'

export const cufflink:Act=['Royal dentist',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const aplomb=random(spec.seed,6),bounce=random(spec.seed,12)
  const turn=ramp(t,.022,.169)
  const check=accent(t,.043,inspect,.251)
  const firstWind=accent(t,.168,.237,first)
  const blow=accent(t,.227,first,.338)
  const admire=accent(t,.34,firstClick,.466)
  const secondWind=accent(t,.44,.491,second)
  const puff=accent(t,.489,second,.566)
  const one=arc(t,first,firstClick)
  const two=arc(t,second,secondClick)
  p.left.compact=p.right.compact=true
  p.side=0
  p.aim=turn
  const diagonal=spec.distance>1.3
  const room=felt?.119:wood?.084:.041
  p.forward=-room*beat(t,.014,.16,.642,victim?.759:land)
  if(victim){
    // The hussar gives a demonstration. A little wobble, puff, ping.
    // He can do the encore with his eyes closed.
    const point=beat(t,.05,.124,.157,.223)
    const wind=firstWind+secondWind
    const whistle=blow+puff
    const grin=beat(t,.307,.359,.435,.491)
    const eye=accent(t,.382,.465,.508)
    const spring=accent(t,.564,.619,.67)
    const salute=beat(t,.588,.657,twirl,.768)
    const flip=ramp(t,.635,.777)
    const hop=arc(t,.612,.779)
    p.faceFront=turn
    p.yaw=near*(.586*turn+.118*point-.143*whistle+.152*grin-.296*spring+TAU*flip)
    p.pitch=.055*point-.068*wind+.044*whistle-.068*admire+.066*spring
    p.roll=near*(.082*point+.105*firstWind-.119*secondWind-.09*blow+.113*puff-.055*grin+.17*hop)
    p.lift=(.051+.04*bounce)*arc(t,.098,.208)+.127*arc(t,first,.388)+.176*arc(t,second,.607)
      +(.389+.143*aplomb)*hop
    p.stretch=1+.073*point-.177*wind+.127*whistle-.062*admire-.144*spring+.159*hop
    p.scale=1-ramp(t,.632,.745)
    p.headYaw=near*(.447*point-.204*whistle+.522*grin-.385*eye+.341*two+.117*salute)
    p.headPitch=.113*point+.172*wind-.351*whistle-.132*one-.115*two+.388*admire+.201*eye+.312*spring-.237*hop
    p.headRoll=near*((.19+.19*aplomb)*point-.163*firstWind+.188*secondWind-.211*eye+.224*two-.183*salute)
    p.lookX=near*(-.627*point-.734*wind-.856*one+.527*grin-.849*eye-.864*two+.691*salute)
    if(felt){
      const follow=accent(t,second,.599,.675)
      p.pitch-=.071*follow
      p.headYaw+=near*.417*follow
    }
    p.lookY=.628*point-.795*wind+.83*whistle+.814*one-.946*admire-.819*eye+.782*two-.722*spring+.837*hop
    // Point to his broad grin, gather his breath, then present both
    // empty palms. The second puff earns a proper cavalry salute.
    hand(p,near,point,felt?.12:.103,felt?.189:.202,.039,-.325,'point')
    hand(p,far,point,.096,.013,-.117,-.956)
    both(p,wind,.031,-.051,-.076,-.854)
    if(diagonal&&felt)hand(p,near,wind,-.041,-.022,.092)
    both(p,whistle,.106,.119,-.088,-.582,'open')
    hand(p,near,grin,.079,.021,-.135,-.993)
    hand(p,far,grin,.12,.106,-.009,-.661,'open')
    hand(p,near,two,.062,.063,-.047,-.911,'open')
    hand(p,far,two,.041,.134,-.022,-.677,'open')
    hand(p,near,salute,.139,.414,-.033,-.432,'open')
    hand(p,far,salute,.115,-.045,-.108,-1.022)
    blink(p,Math.max(wind,spring))
    emote(p,'smile',turn)
    emote(p,'smug',grin+salute)
    emote(p,'oops',eye)
    emote(p,'kiss',whistle)
  }else{
    // The King is already checking the fit. The second empty sleeve
    // interrupts the hussar's bow. His Majesty would like a pair.
    // A king crossing a diagonal passes two occupied corners. Keep
    // his broad plinth well back until the jump clears both neighbours.
    const extra=diagonal?(felt?.048:.119):0
    const advance=clamp(1-(1+2*room+extra)/spec.distance)
    const step=ramp(t,.663,land)
    const sleeve=beat(t,.088,.238,firstClick,.503)
    const present=beat(t,.37,offer,secondClick,.726)
    const jab=accent(t,.429,offer,.549)
    const catchOne=accent(t,firstClick,.431,.504)
    const catchTwo=accent(t,secondClick,.653,.716)
    const empty=accent(t,.405,.473,.533)
    const proud=beat(t,.592,.739,.901,.984)
    const jump=arc(t,.67,land)
    const down=accent(t,.754,land,.851)
    const taDa=accent(t,land,glint,.949)
    const finish=beat(t,.807,.855,.916,.991)
    const glance=accent(t,.858,.916,.984)
    p.aim*=1-ramp(t,.904,.995)
    if(advance)p.forward=0
    p.advance=advance*ramp(t,.03,.198)*(1-step)+step
    p.yaw=near*(.815*p.aim+.128*check-.078*one+.268*admire+.213*jab+.542*proud+.143*finish)
    p.pitch=.084*check-.088*one+.076*catchOne+.043*jab-.076*two+.077*catchTwo-.096*jump
    p.roll=near*(-.094*check+.085*blow+.065*one-.115*catchOne+.084*jab-.073*two+.104*catchTwo-.143*jump)
    p.lift=.081*arc(t,.032,.196)+(.201+.106*bounce)*jump
    p.stretch=1-.094*check+.084*one-.082*catchOne+.068*jab+.11*two-.144*catchTwo+.155*jump-.138*down+.073*finish
    p.headPitch=.39*check-.309*one+.293*admire+.27*empty-.357*two+.39*catchTwo-.153*jump+.358*down-.244*taDa+.081*glance
    p.headYaw=near*(.547*check-.306*blow+.164*one+.681*admire-.455*empty-.303*puff+.182*two-.39*catchTwo+.351*jump+.124*finish-.324*glance)
    p.headRoll=near*((.228+.128*aplomb)*check-.186*one+.252*admire-.291*empty+.163*two-.199*catchTwo+.163*jump-.168*down+.288*glance)
    p.lookX=near*(.813*check-.752*blow-.463*one+.986*admire-.915*empty-.74*puff-.57*two-.901*catchTwo+.926*down-.873*glance)
    p.lookY=-.892*check+.857*one-.937*admire-.883*empty+.936*two-.957*catchTwo-.828*down+.772*taDa-.395*glance
    hand(p,near,sleeve,felt?.028:-.047,felt?.059:.242,.139,-.757)
    hand(p,near,check,.018,felt?.017:.074,-.042,.245)
    hand(p,far,check,.085,.083,.083,-.939)
    hand(p,near,catchOne,-.021,-.065,-.055,-.246)
    hand(p,near,present,felt?.052:-.011,felt?.07:.143,.081,-.423)
    hand(p,far,present,felt?.021:-.022,felt?.061:.235,.125,-.514)
    hand(p,far,jab,.044,felt?.043:.094,.053,-.273)
    hand(p,far,catchTwo,.014,felt?.037:-.092,-.027,-.526)
    // The second cuff comes out of his pocket as he notices
    // that the first one is rather becoming.
    hand(p,far,beat(t,.121,.225,.361,.422),.086,-.012,.112,-.735)
    if(!wood&&!felt)hand(p,far,accent(t,.368,.403,.441),.016,.022,.013)
    if(felt){
      hand(p,far,accent(t,.56,.624,.675),.047,-.019,.019)
      hand(p,far,accent(t,.623,.663,.706),.027,.071,.007)
    }
    // Land with the new jewellery tucked low, then snap both wrists
    // up to the same height and give the front row a second to look.
    both(p,proud,.018,.127,.116,-.415)
    both(p,jump,felt?.086:.049,felt?.044:.118,-.035,-.282)
    if(diagonal&&!wood&&!felt)hand(p,near,jump,0,.02,-.049)
    if(diagonal&&felt){
      p.lift+=(.299-.09*bounce)*jump
      hand(p,near,jump,.029,-.096,-.171)
      hand(p,near,accent(t,.749,.769,land),-.042,-.016,-.061)
    }
    both(p,down,-.068,-.08,.024,-.224)
    both(p,taDa,felt?.077:.045,felt?.065:.219,-.018,.154)
    both(p,glance,.014,.093,.043,.24)
    hand(p,far,glance,.014,.069,-.014,.246)
    blink(p,Math.max(catchOne,catchTwo,down,.69*taDa))
    emote(p,'angry',check)
    emote(p,'shock',blow+one+catchOne)
    emote(p,'smile',admire)
    emote(p,'smug',present)
    emote(p,'oops',two)
    emote(p,'smile',proud)
    emote(p,'smug',finish)
  }
  p.lookY=clamp(p.lookY,-1)
  p.lookX=clamp(p.lookX,-1)
  if(spec.photo){
    p.headPitch*=felt?.36:.51
    p.headRoll*=.46
    p.headYaw*=wood?.69:.49
  }
}]
