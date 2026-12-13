import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, emote, glove, hand, opposite, ramp, random, TAU } from '../choreography/motion'

export const payroll:Act=['Rock, paper, payroll',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const wind=beat(t,.04,.161,.172,.222)+accent(t,.24,.302,.354)+accent(t,.363,.411,.455)
  const count=accent(t,.167,.232,.301)+accent(t,.306,.361,.414)
  const throwHand=beat(t,.411,.456,victim?.517:.831,victim?.612:.91)
  const game=beat(t,.037,.178,.563,.655)
  const attitude=random(spec.seed,3)
  const first=accent(t,.497,.536,.563)
  const second=accent(t,.568,.605,.655)
  const night=beat(t,.557,.614,.82,.931)
  const turn=ramp(t,.013,.179)*(victim?1:1-ramp(t,.882,.988))
  p.aim=turn
  p.side=0
  p.left.compact=p.right.compact=true
  p.pitch=.113*count-.041*wind
  p.roll=near*(.055*wind-.064*count)
  p.stretch=1-.152*count+.072*wind
  p.headPitch=.334*count-.092*wind
  p.headYaw=near*((spec.photo?.142:.59)*turn+.087*wind)
  p.headRoll=near*.146*count
  p.lookX=-.92*near*game
  p.lookY=.215*wind-.748*count
  emote(p,'angry',game)
  blink(p,count)
  // Two closed fists travel in parallel arcs. Leave daylight between
  // them throughout the throw so the losing rock still has a silhouette.
  hand(p,near,wind,spec.photo?.16:.06,plush?.319:.265,.26,-.36,'fist',.243)
  hand(p,near,count,-.05,-.045,.228,-.937,'fist',.283)
  hand(p,far,game,.016,-.021,-.137,-.314)
  hand(p,far,count,.031,.074,-.056,-.396)
  const reach=(human?.435:.389)+(spec.photo?.06:0)-(victim?.064:0)
  const up=(human?.308:plush?.287:.224)
  const width=(wood?-.073:plush?-.122:-.154)
  hand(p,near,throwHand,width,up-(victim?.146:0),reach,-.086,victim?'fist':'open',victim?.514:.344)
  glove(p,near).cup=(human&&!victim?1.73:1.51)*throwHand
  if(victim){
    // The first sight of the slip changes a sore loser into a delighted one.
    // Tuck both hands and roll around the belly on the way off.
    const crook=beat(t,.492,.556,.583,.631)
    const gloat=beat(t,.508,.585,.629,.668)
    const tuck=ramp(t,.564,.647)
    const wheel=ramp(t,.648,.756)
    const shrink=ramp(t,.651,.752)
    p.scale=1-shrink
    p.stretch+=.113*gloat-.284*tuck
    p.pitch+=.057*throwHand-.139*gloat-TAU*wheel
    p.forward=-.239*shrink-.268*Math.sin(p.pitch)*tuck*p.scale
    p.lift=.119*arc(t,.644,.743)
    p.headPitch+=.164*throwHand-.249*gloat+.207*tuck
    p.headYaw+=near*(spec.photo?0:.287*gloat-.22*tuck)
    p.headRoll+=near*((.162+.148*attitude)*gloat)
    p.lookY+=.71*throwHand
    hand(p,near,crook,.147,-.083,-.051,-.55)
    hand(p,near,tuck,-.011,-.041,.074,-1.026)
    hand(p,far,tuck,-.054,-.041,.074,-1.026)
    emote(p,'oops',throwHand)
    emote(p,'smug',gloat+tuck)
    blink(p,tuck)
  }else{
    // Celebrate the day shift. The second clock pulls down on the same
    // wrist just as the smile reaches the top of its arc.
    const pride=beat(t,.402,.47,.527,.58)
    const read=beat(t,.485,.535,.736,.831)
    const yank=accent(t,.53,.583,.628)
    const haul=beat(t,.646,.697,.736,.793)
    const defeat=beat(t,.732,.795,.84,.951)
    const land=accent(t,.751,.795,.873)
    const hop=arc(t,.671,.795)
    const giveBack=accent(t,.81,.881,.942)
    p.advance=ramp(t,.671,.795)
    const win=beat(t,.515,.593,.644,.69)
    p.side=spec.crowded?-near*.117*win:0
    p.lift=.126*hop+(spec.crowded?.257:.128)*arc(t,.521,.678)
    p.stretch+=.093*pride+.071*yank-.068*second-.179*land-.073*defeat
    p.pitch+=-.097*pride+.061*read-.071*yank+.067*night+.073*defeat
    p.roll+=near*(.058*pride-.091*second+.046*haul-.091*land)
    p.headPitch+=-.216*pride+.187*read-.334*second-.233*haul+.235*defeat-.206*giveBack
    p.headYaw+=near*(spec.photo?-.47*beat(t,.473,.526,.847,.905)-.17*land:.118*pride+.321*read+.322*haul+.338*defeat)
    p.headRoll+=near*(-.166*pride+(.189+.155*attitude)*read-.124*night-.181*defeat)
    p.lookY+=.37*pride-.942*read-.981*defeat
    const grip=beat(t,.489,.544,.848,.899)
    hand(p,near,grip,spec.photo?.038:-.013,.066,.008,.029,'fist',-.159)
    hand(p,near,read,-.008,.048,.006,.057)
    hand(p,near,win,-.031,.126,0,.009)
    hand(p,near,yank,0,.038,-.048,.079)
    hand(p,near,night,-.014,.082,-.066,-.044)
    hand(p,near,haul,-.009,.012,.016,.071)
    hand(p,near,land,-.041,.152,-.025,-.196)
    hand(p,near,giveBack,.022,-.051,.148,.167)
    hand(p,far,pride,.049,.135,-.028,-1.08)
    hand(p,far,night,-.051,-.019,-.047,-.37)
    hand(p,far,defeat,.047,-.028,-.062,-.189)
    hand(p,far,second,.073,.159,-.066,-.274,'open')
    hand(p,far,giveBack,.064,.181,-.021,-.444,'open')
    blink(p,first+land)
    emote(p,'smug',pride)
    emote(p,'smile',read)
    emote(p,'shock',night)
    emote(p,'sad',defeat)
    emote(p,'oops',giveBack)
  }
}]
