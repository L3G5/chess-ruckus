import type { Role } from '../choreography/model'
import { random } from '../choreography/motion'
import type { Era } from '../eras'
import { isVoice, type Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { court } from './court'
import { medieval } from './medieval'
import { modern } from './modern'
import type { Book, Character, Cue, Delivery } from './model'

export type Beats = readonly {start:number, duration:number, speaker:0|1}[]
type Actor = {role:Role, name:string}
export type Cast = readonly [Actor,Actor]
const books: Record<Era,Book> = {court,festival:court,medieval,modern}

// A hard contact needs more peak level than a long note. Leave the foreground
// free for the actual chess move, including when the other board is in play.
const level:Record<Sound,number> = {
  concertKey:.074,royalCopper:.063,purseString:.058,fallboard:.136,sleepyPurr:.094,
  eyePop:.082,deskFeet:.108,velvetZip:.082,hideHum:.064,
  sleeveSnap:.081,toothPop:.129,royalCuff:.088,tinkly:.045,
  pumpShoe:.077,airPump:.092,rankPin:.068,valvePop:.133,airSquawk:.049,
  frameChime:.067,copyNote:.085,whiskers:.074,sneezePuff:.103,waxFlick:.166,
  projector:.059,cutRail:.167,swoon:.051,peep:.104,
  popCuff:.116,towerHeave:.131,mopSwish:.062,suds:.083,soapSkid:.075,
  balcony:.115,primaries:.079,crystals:.091,doubleDoor:.057,
  velvetDrop:.103,rugRoll:.131,heelClick:.081,rugWave:.124,loneClap:.165,
  pocketPenny:.074,coinGrow:.081,giantPenny:.109,coverEar:.117,
  wingSqueal:.071,looseWing:.085,paperCavity:.117,foldFlaps:.114,cartonSits:.113,
  ironClick:.117,steamJet:.087,saltShake:.088,saltRain:.079,crustCrunch:.116,pigeonCoo:.055,
  unroll:.078,vial:.086,teaRim:.108,teaFoot:.061,combTeeth:.079,circusHop:.051,
  yardBark:.061,ballValve:.08,placard:.134,billClack:.156,mailWing:.097,bristles:.101,greenPrint:.086,
  loveNotes:.091,noteSnap:.125,silkToe:.098,maskBead:.071,crownSpring:.065,fanLace:.094,cushionPuff:.083,
  pollyCheck:.068,copyCheck:.072,perchTap:.111,crestGrowl:.079,kittyCry:.05,yarnBat:.115,standUp:.079,sitDown:.101,
  dialRun:.097,iceCrack:.089,cordAir:.141,cordTwist:.096,
  conePlop:.12,ponyReverse:.066,waltzBass:.114,waltzStrings:.076,
  drillCall:.07,peaChatter:.12,peaChirp:.081,rubberHeel:.115,
  petalFlip:.122,snivel:.14,noseHold:.078,ahChoo:.12,
  rolledDaily:.103,liftoff:.109,paperBonk:.124,broadsheet:.13,newsFlash:.053,
  deskBell:.065,mutedDome:.132,coilFlight:.081,capRattle:.115,
  escapement:.101,tenChime:.063,noseFlute:.122,eiderdown:.13,
  carrotTop:.084,redBoot:.118,fanfare:.051,carrotSnap:.115,
  operaHat:.094,maneSpray:.102,brimful:.076,iceCube:.078,fountain:.124,
  bellows:.103,canary:.056,lensVacuum:.07,printFeed:.083,
  biplane:.071,strutWhistle:.054,silkChute:.11,stirrups:.082,
  hingeFlat:.066,shoeOnOak:.122,slamGate:.124,looseKey:.068,
  sugarBite:.118,mittenPull:.071,soreThumb:.066,windKey:.124,alarmDome:.074,clapper:.054,jackRise:.104,gaugeThud:.132,
  crossWands:.138,launchPad:.069,atomizer:.104,noseful:.086,
  tautLine:.093,wetFin:.093,storey:.108,roundDoor:.082,
  foamHand:.062,micSlide:.076,micTile:.128,petals:.072,quickHeart:.077,lastSip:.068,
  highFive:.132,fist:.129,payslip:.106,pebble:.092,stanchion:.107,watchTick:.106,velvetRope:.082,
  timeClock:.132,wetInk:.095,inkPop:.087,
  pickleJar:.075,lidTwist:.066,sealingPing:.082,blindRoll:.08,blindSpring:.076,
  buckleDown:.069,heave:.063,crownSlip:.087,
  micSwitch:.112,micCover:.113,ruleJoint:.052,ruleSnap:.114,balconyCreak:.055,galleryDrop:.132,
  concertA:.051,clericTwang:.059,seatSpring:.083,velvetSeat:.11,hushBlast:.057,
  indicator:.117,toot:.054,freewheel:.106,
  haloClasp:.092,secret:.098,broadcast:.043,hornStop:.117,tenant:.091,
  stethoPop:.084,footlight:.103,exitChime:.059,levelBubble:.061,floorFalls:.101,
  crease:.099,pagesShut:.123,
  latch:.115,carousel:.049,cabHorn:.061,cabTurn:.056,buckle:.085,leather:.105,fright:.083,lipTap:.112,
  knuckle:.131,gatePin:.047,heel:.14,tango:.049,nib:.115,cardFlip:.093,
  redReed:.047,blueReed:.042,paperCurl:.088,ski:.128,tips:.111,binding:.069,
  snare:.114,muteDrum:.145,axle:.101,cockerel:.049,
  flare:.102,floorProbe:.131,brassReply:.062,polish:.088,glint:.045,twirl:.067,
  wool:.116,earPop:.066,plinth:.12,
  medal:.089,decoration:.134,north:.082,compassTap:.107,feltStep:.113,galosh:.053,
  canopy:.119,wind:.097,inversion:.118,
  comedy:.057,tragedy:.06,carton:.115,kernel:.085,
  lowCourse:.083,middleCourse:.083,highCourse:.083,pearl:.06,fringe:.102,silkSnap:.11,
  jack:.101,bolt:.114,fold:.127,terracotta:.115,helmet:.101,
  tarmac:.138,deny:.062,agree:.061,clipboard:.104,
  squawk:.046,pleats:.077,ribbon:.107,teaBell:.08,ironDrop:.129,doorTrack:.081,liftChime:.088,
  paintRoll:.108,peel:.099,stuckRecord:.085,breathPuff:.079,wick:.095,tinyWings:.082,
  bell:.079, bubble:.099, splash:.113, sizzle:.078, splat:.118,
  wood:.121, knock:.123, stamp:.137, cork:.132, glass:.067, string:.062,
  glove:.076, felt:.085, paper:.099, air:.068, clap:.135,
  hinge:.044, skid:.047, spring:.054, reverse:.041, ascend:.027, descend:.026,
  shutter:.122, ratchet:.084, reel:.079,
  grunt:.101, chirp:.084, squeak:.087, hum:.091, gasp:.092, aria:.079,
  yap:.1, ask:.092, mutter:.079, whisper:.106, hic:.108,
}
// In seconds, measured from the start of the sample at its natural pitch.
const rise:Partial<Record<Sound,number>> = {
  redReed:.046,blueReed:.052,paperCurl:.066,ski:.099,tips:.005,binding:.038,
  snare:.008,muteDrum:.005,axle:.005,cockerel:.098,
  flare:.005,floorProbe:.005,brassReply:.035,polish:.047,glint:.007,twirl:.06,
  wool:.01,earPop:.044,plinth:.101,
  medal:.007,decoration:.005,north:.117,compassTap:.005,feltStep:.011,galosh:.043,
  canopy:.032,wind:.125,inversion:.029,
  comedy:.028,tragedy:.052,carton:.005,kernel:.005,
  lowCourse:.024,middleCourse:.02,highCourse:.02,pearl:.005,fringe:.044,silkSnap:.083,
  jack:.072,bolt:.019,fold:.031,terracotta:.005,helmet:.005,
  tarmac:.129,deny:.068,agree:.067,clipboard:.066,
  squawk:.047,pleats:.087,ribbon:.005,teaBell:.006,ironDrop:.006,doorTrack:.116,liftChime:.009,
  paintRoll:.133,peel:.092,stuckRecord:.17,breathPuff:.149,wick:.004,tinyWings:.02,
  glove:.115, felt:.078, paper:.092, air:.134, hinge:.115, skid:.103,
  ascend:.113, descend:.147, grunt:.084, chirp:.045, squeak:.074, hum:.1,
  gasp:.059, aria:.192, yap:.054, ask:.067, mutter:.086, whisper:.063, hic:.065,
}

const fallback:Record<Role,Sound> = {p:'yap',r:'grunt',n:'hic',b:'whisper',q:'aria',k:'hum'}
const delivery:Record<Delivery, [note:'first'|'last'|'question', volume:number, pitch:number, delay?:number]> = {
  tell:['first',.81,1], ask:['question',.79,1.082], call:['last',.89,1.086],
  snap:['last',.84,1.015], soft:['first',.63,.952], flat:['first',.73,.891],
  wait:['last',.78,.973,.53], after:['last',.8,1.033,.696],
}

export function scorePersonal(
  name:string, era:Era, seed:number, beats:Beats, cast:Cast, totalMs:number, voices=true,
):Score {
  const score = new Score(seed,totalMs/1000,voices)
  const book = books[era]
  if (!(totalMs>0) || !Object.hasOwn(book,name)) return score
  const [lines,...business] = book[name as Character]
  const places = [-.32,.32,0] // The returning lead is alone.

  function play([mark,sound,pitch=1,pan,weight=1]:Cue, gain=level[sound]) {
    const i = Math.floor(mark)
    const beat = beats[i]
    if (!beat || beat.duration<=0) return
    const at = beat.start + beat.duration * (mark-i)
    if (!(at>=0 && at<totalMs)) return
    const spread = sound==='string' || sound==='reverse' || sound==='hum' ? 0 : sound==='glass' ? .008 : .031
    score.add(sound,at/totalMs,gain*weight,pitch,pan??places[i],spread)
    const lead = rise[sound]
    if (lead) {
      const hit = score.hits.at(-1)!
      hit.attack = lead/hit.rate
    }
  }

  // Score.add assigns takes in insertion order. Lay down the props first so
  // muting speech also removes the extras without changing any prop takes.
  for (const cue of business) if (!isVoice(cue[1])) play(cue)
  if (voices) {
    for (const cue of business) if (isVoice(cue[1])) play(cue)
    lines.forEach((direction,i)=>{
      if (!beats[i]) return
      const {name,role} = cast[beats[i].speaker]
      const notes = personalLine(role,name)?.filter(([sound])=>isVoice(sound))
      const [which,volume,pitch,delay] = delivery[direction]
      const note = which==='first' ? notes?.[0] : which==='last' ? notes?.at(-1)
        : notes?.find(([sound])=>sound==='ask') ?? notes?.at(-1)
      const [sound,,gain,rate] = note ?? [fallback[role],0,.124,1]
      // A sung vowel has a longer intake of breath than a pawn's chirrup.
      const head = sound==='aria' ? .273 : [.21,.19,.22][i]
      const shift = random(seed,131+i)-.5
      // After a prop gag the long note fits between the impact and the cut.
      const mark = i+(sound==='aria'&&direction==='after' ? .75+.008*shift : (delay??head)+.03*shift)
      play([mark,sound,rate*pitch],gain*volume)
    })
  }
  score.hits.sort((a,b)=>a.at-b.at)
  return score
}
