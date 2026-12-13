import type { MoveSpec, Role } from '../choreography/index'
import { clockTime, contactAt, dropAt, moveVariant, promotionAt, reactionDuration } from '../choreography/index'
import { gestureCue, random } from '../choreography/motion'
import type { Sound } from './instruments'
import { isVoice } from './instruments'
import { personalLine } from './speech'
import { scoreInterlude } from '../ru-foley'
import {payroll,river,ballroom,ground,perfume,treat,sermon,heightBar,portrait,airshow,limbo,rainstorm,ponyShow,pendulum,reception,newsstand,roseGale,salute,streetBallet,parcelPost,windfall,flyingCarpet,applause,springClean,filmTake,vanity,dub,boutique,hidingPlace,royalConcert} from '../ru-pair-foley/second'
import { duetScore } from '../ru-pair-foley'
import { doubleToast } from '../ru-toast'

export type Cue = 'select' | 'place' | 'ui' | 'slap' | 'mock' | 'rude' | 'parcel' |
  'shuffle' | 'check' | 'mate' | 'win' | 'draw' | 'talk' |
  'slap-clap' | 'slap-return' | 'mock-crown' | 'mock-bow'

type Hit = {
  sound: Sound
  at: number
  /** Seconds from a soft sound's onset to its audible accent. */
  attack?: number
  sustain?: {until:Sound,start:number,period:number}
  gain: number
  rate: number
  offset: number
  take: number
}

// Relative sizes of the six wooden bases.
const pitch = { p: 1.22, n: .99, b: 1.08, r: .78, q: .94, k: .87 }

const attacks:Partial<Record<Sound,readonly [number,number]>>={
  ironClick:[.005,.0057],steamJet:[.0581,.083],saltShake:[.0403,.046],saltRain:[.009,.0085],crustCrunch:[.0343,.0361],pigeonCoo:[.1375,.1455],
  peel:[.0962,.0962],aria:[.218,.2188],
  unroll:[.15,.1496],vial:[.0356,.0356],teaRim:[.0055,.0051],teaFoot:[.0055,.0057],combTeeth:[.118,.1641],circusHop:[.0946,.1003],
  yardBark:[.076,.0914],ballValve:[.0051,.0051],placard:[.0051,.0053],billClack:[.005,.0052],mailWing:[.0896,.0881],bristles:[.1163,.0948],greenPrint:[.0125,.0169],
  loveNotes:[.0983,.0975],noteSnap:[.008,.0077],silkToe:[.0054,.0054],maskBead:[.0063,.0062],crownSpring:[.0817,.0822],fanLace:[.068,.0722],cushionPuff:[.0508,.0625],
  pollyCheck:[.0881,.0881],copyCheck:[.0877,.091],perchTap:[.0057,.0057],crestGrowl:[.1254,.0697],kittyCry:[.0961,.0974],yarnBat:[.0404,.0051],standUp:[.0052,.0051],sitDown:[.005,.0052],
  dialRun:[.024,.0466],iceCrack:[.0153,.0168],cordAir:[.1038,.1044],cordTwist:[.0053,.0054],
  sugarBite:[.0133,.0106],mittenPull:[.1865,.1706],soreThumb:[.0076,.0076],
  windKey:[.151,.151],alarmDome:[.0059,.0058],clapper:[.0052,.0051],jackRise:[.1477,.1477],gaugeThud:[.0052,.0052],
  bellows:[.0232,.046],
  canary:[.0368,.0367],
  lensVacuum:[.1869,.201],
  printFeed:[.1904,.0702],
  biplane:[.0599,.0586],
  strutWhistle:[.1117,.1104],
  silkChute:[.0722,.073],
  stirrups:[.0063,.0051],
  hingeFlat:[.1072,.0988],
  shoeOnOak:[.0053,.0053],
  slamGate:[.0154,.0053],
  looseKey:[.0058,.0057],
  operaHat:[.0587,.0971],
  maneSpray:[.0415,.034],
  brimful:[.0085,.0085],
  iceCube:[.0062,.0063],
  fountain:[.0273,.0375],
  carrotTop:[.0388,.0926],
  redBoot:[.0072,.005],
  fanfare:[.0059,.006],
  carrotSnap:[.0054,.0052],
  escapement:[.0053,.0053],
  tenChime:[.0055,.0055],
  noseFlute:[.0393,.0472],
  eiderdown:[.0639,.0757],
  deskBell:[.0163,.018],
  mutedDome:[.0061,.0059],
  coilFlight:[.0153,.0154],
  capRattle:[.0057,.0057],
  rolledDaily:[.0988,.098],
  liftoff:[.0752,.147],
  paperBonk:[.0121,.012],
  broadsheet:[.0201,.005],
  newsFlash:[.0057,.0057],
  petalFlip:[.0085,.0085],
  snivel:[.0915,.0806],
  noseHold:[.0605,.0646],
  ahChoo:[.0361,.0408],
  drillCall:[.1065,.0997],
  peaChatter:[.0051,.005],
  peaChirp:[.0629,.0648],
  rubberHeel:[.0131,.0131],
  conePlop:[.0053,.0053],
  ponyReverse:[.0151,.0171],
  waltzBass:[.0152,.016],
  waltzStrings:[.0097,.0088],
  wingSqueal:[.1117,.1122],
  looseWing:[.0055,.0057],
  paperCavity:[.1148,.138],
  foldFlaps:[.0453,.0396],
  cartonSits:[.0135,.0137],
  pocketPenny:[.0062,.0055],
  coinGrow:[.1064,.1119],
  giantPenny:[.0155,.0154],
  coverEar:[.0336,.034],
  velvetDrop:[.0478,.0488],
  rugRoll:[.1341,.133],
  heelClick:[.005,.005],
  rugWave:[.0857,.0744],
  loneClap:[.0107,.0076],
  balcony:[.0054,.005],
  primaries:[.0601,.0482],
  crystals:[.0092,.0092],
  doubleDoor:[.1174,.0912],
  popCuff:[.0485,.0057],
  towerHeave:[.0101,.01],
  mopSwish:[.0978,.0909],
  suds:[.0052,.0053],
  soapSkid:[.1377,.0958],
  projector:[.0988,.1921],
  cutRail:[.0054,.005],
  swoon:[.1154,.1161],
  peep:[.0353,.0357],
  frameChime:[.0057,.0058],
  copyNote:[.0059,.0059],
  whiskers:[.0993,.0801],
  sneezePuff:[.0406,.0357],
  waxFlick:[.0052,.0051],
  pumpShoe:[.072,.065],
  airPump:[.0053,.0054],
  rankPin:[.0055,.0055],
  valvePop:[.0057,.0057],
  airSquawk:[.0953,.0976],
  sleeveSnap:[.0886,.0813],
  toothPop:[.0249,.0235],
  royalCuff:[.0061,.0054],
  tinkly:[.0466,.079],
  eyePop:[.0247,.0247],
  deskFeet:[.0059,.0055],
  velvetZip:[.064,.0808],
  hideHum:[.1024,.125],
  concertKey:[.0051,.0057],
  royalCopper:[.0054,.0053],
  purseString:[.0583,.0581],
  fallboard:[.0052,.0055],
  sleepyPurr:[.097,.1238],
  crossWands:[.0053,.0051],launchPad:[.0055,.0185],atomizer:[.0172,.0167],noseful:[.0842,.0842],
  tautLine:[.0997,.1002],wetFin:[.0229,.0211],storey:[.0052,.0051],
  roundDoor:[.1929,.193],string:[.0067,.0067],
  foamHand:[.1072,.1541],micSlide:[.119,.119],micTile:[.0053,.0053],wood:[.005,.005],
  petals:[.0057,.0057],quickHeart:[.0312,.0343],lastSip:[.0075,.0074],
  highFive:[.0081,.0082],fist:[.005,.005],payslip:[.0538,.0667],pebble:[.005,.0051],
  stanchion:[.0052,.0054],watchTick:[.0053,.0053],velvetRope:[.0052,.0052],
  felt:[.0653,.0661],cork:[.005,.005],glass:[.0058,.0058],
  timeClock:[.0053,.0053],wetInk:[.0071,.007],inkPop:[.006,.0059],
  pickleJar:[.0062,.0053],lidTwist:[.0272,.0313],sealingPing:[.0052,.0051],
  blindRoll:[.2132,.2083],blindSpring:[.0195,.0342],buckleDown:[.0523,.0726],
  heave:[.0325,.0335],crownSlip:[.0059,.0062],
  micSwitch:[.0052,.0053],micCover:[.0053,.0109],ruleJoint:[.0365,.0368],ruleSnap:[.0054,.0054],
  balconyCreak:[.1012,.0978],galleryDrop:[.0052,.0053],concertA:[.0063,.0051],clericTwang:[.0076,.0077],
  seatSpring:[.0051,.005],velvetSeat:[.0305,.0244],hushBlast:[.025,.0192],
  indicator:[.005,.005],toot:[.0225,.0228],freewheel:[.0213,.0051],
  haloClasp:[.0053,.0053],secret:[.0465,.0488],broadcast:[.0128,.0153],hornStop:[.0053,.0053],
  tenant:[.0051,.005],stethoPop:[.0088,.0088],footlight:[.031,.031],exitChime:[.0061,.0061],
  levelBubble:[.0066,.0066],floorFalls:[.0053,.0053],
  crease:[.058,.055],pagesShut:[.042,.042],
  latch:[.024,.024],carousel:[.012,.011],cabHorn:[.066,.067],cabTurn:[.040,.039],
  buckle:[.006,.006],leather:[.080,.101],fright:[.053,.052],lipTap:[.005,.005],
  knuckle:[.005,.005],gatePin:[.025,.025],heel:[.005,.005],tango:[.031,.031],
  nib:[.012,.012],cardFlip:[.084,.085],knock:[.005,.005],air:[.123,.131],
  redReed:[.045,.047], blueReed:[.054,.05], paperCurl:[.067,.064],
  ski:[.091,.106], tips:[.005,.005], binding:[.038,.038],
  snare:[.011,.005], muteDrum:[.005,.005], axle:[.005,.005], cockerel:[.097,.098],
  flare:[.005,.005], floorProbe:[.005,.005], brassReply:[.034,.035], polish:[.044,.049],
  glint:[.007,.007], twirl:[.058,.062], wool:[.005,.015], earPop:[.043,.045], plinth:[.101,.1],
  medal:[.007,.007], decoration:[.005,.005], north:[.117,.117], compassTap:[.005,.005],
  feltStep:[.006,.015], galosh:[.042,.043], canopy:[.032,.032], wind:[.125,.124],
  inversion:[.028,.029], grunt:[.091,.109],
  yap:[.070,.066], squawk:[.047,.046], pleats:[.086,.088], ribbon:[.005,.005],
  teaBell:[.006,.006], ironDrop:[.006,.005], doorTrack:[.107,.125], liftChime:[.009,.009],
  comedy:[.028,.028], tragedy:[.051,.052], carton:[.005,.005], kernel:[.005,.005],
  lowCourse:[.024,.024], middleCourse:[.021,.018], highCourse:[.019,.02], pearl:[.005,.005],
  fringe:[.045,.042], silkSnap:[.083,.083], gasp:[.034,.038],
  jack:[.07,.074], bolt:[.019,.019], fold:[.031,.031], terracotta:[.005,.005], helmet:[.005,.005],
  tarmac:[.13,.128], deny:[.068,.068], agree:[.067,.067], clipboard:[.066,.067],
  glove:[.128,.117], hic:[.060,.042], paper:[.0866,.0636], whisper:[.061,.069], shutter:[.017,.017],
}

export class Score {
  readonly hits: Hit[] = []
  constructor(readonly seed: number, readonly seconds: number, private voices = true, private slow = false) {}

  /** t is position in the animation. Durations of actual sounds stay natural. */
  add(sound: Sound, t: number, gain: number, rate = 1, offset = 0, variation?: number) {
    if (!this.voices && isVoice(sound)) return
    const index = this.hits.length * 3 + 50
    const tuned=sound==='string'||sound==='concertKey'||sound==='concertA'||sound==='hingeFlat'||sound==='ponyReverse'||
      sound.startsWith('waltz')||sound==='tango'||sound==='carousel'||sound.endsWith('Course')
    const spread=variation??(tuned?0:sound==='glass'?.03:.064)
    this.hits.push({
      sound, at: clockTime(t, this.slow) * this.seconds, offset,
      take: random(this.seed, index) < .5 ? 0 : 1,
      gain: gain * (.93 + .14 * random(this.seed, index + 1)),
      rate: rate * (1 + spread * (2 * random(this.seed, index + 2) - 1)),
    })
  }

  /** Put the audible accent on this mark. These are the attack lengths of
   * the two synthesized takes at unity pitch, independent of play speed. */
  accent(sound: Sound, t: number, gain: number, rate = 1, offset = 0) {
    const index=this.hits.length
    this.add(sound,t,gain,rate,offset)
    const hit=this.hits[index]
    const lead=attacks[sound]
    if(hit && lead)hit.attack=lead[hit.take]/hit.rate
  }

  /** One attack, held until another audible event damps the note. The
   * region in the source sample is in seconds, independent of tempo. */
  hold(sound:Sound,t:number,gain:number,rate:number,offset:number,until:Sound,start:number,period:number){
    const index=this.hits.length
    this.accent(sound,t,gain,rate,offset)
    if(this.hits[index])this.hits[index].sustain={until,start,period}
  }

  land(role: Role, t: number, force = 1, offset = 0) {
    this.add('wood', t, .38 * force, pitch[role], offset)
    if (role === 'r') this.add('stamp', t + .012, .24 * force, .95, offset)
    if (role === 'n') this.add('knock', Math.min(.996, t + .064), .19 * force, 1.19, offset + .05)
  }
}

/** One caption can be held back by a move close-up. Cut by the moment
 * of emphasis, preserving the sound choices and pitch of the whole scene. */
export function excerpt(score:Score,startMs:number,durationMs:number,spread=1){
  const start=startMs/1000,end=(startMs+durationMs)/1000
  const out=new Score(score.seed,durationMs/1000)
  for(const hit of score.hits) if(hit.at>=start&&hit.at<end)
    out.hits.push({...hit,at:hit.at-start,offset:hit.offset*spread})
  return out
}

/** Small gestures specific to the named routines in choreography/routines.ts.
 * A quiet walk can get by with nothing but feet and a sleeve. */
function walk(s: Score, spec: MoveSpec, antics: boolean) {
  const { role } = spec
  const v = moveVariant(spec)
  const mark = (time:number)=>gestureCue(spec.seed,time)
  const prop = (sound:Sound,time:number,gain:number,rate:number)=>{
    if(antics)s.accent(sound,mark(time),gain,rate)
  }
  const x = (u: number) => .116 + .673 * u
  const stride = (n: number) => {
    for (let i = 1; i < n; i++) s.land(role, x(i / n), .29 + .08 * (i % 2))
  }
  const rustle = (t = .28) => s.add('air', t, .104, 1.11)
  const pluck = (t: number, rate: number) => s.add('string', t, .066, rate)
  const end = role === 'n' ? .827 : role === 'b' || role === 'q' ? .878 : .789
  s.add('felt', .014, .073, pitch[role] * 1.12)
  s.land(role, end)

  switch (role) {
    case 'p':
      if(v===12){
        prop('ironClick',.168,.119,1.21)
        prop('steamJet',.304,.114,1.346)
        prop('felt',.352,.072,1.34)
        prop('ironClick',.441,.137,.962)
        prop('steamJet',.537,.174,.79)
        prop('steamJet',.652,.078,1.272)
        prop('ironClick',.876,.079,.764)
      }else if(v===13){
        prop('paper',.172,.103,1.44)
        prop('saltShake',.305,.157,.95)
        prop('saltShake',.439,.135,1.23)
        prop('saltRain',.562,.157,1.28)
        prop('saltRain',.769,.121,.794)
      }else if(v===14){
        prop('primaries',.221,.137,1.063)
        prop('pigeonCoo',.278,.096,1.173)
        prop('crustCrunch',.329,.114,1.49)
        prop('crustCrunch',.441,.173,.893)
        prop('primaries',.548,.127,1.343)
        prop('glove',.66,.083,1.51)
        prop('pigeonCoo',.713,.106,.94)
        prop('primaries',.824,.143,.801)
      }
      if (v === 1 || v === 3) stride(2)
      if (v === 2) stride(4)
      if (v === 4) {
        prop('yap',.239,.139,1.03)
        prop('squawk',.535,.066,1)
      }
      if (v === 5) {
        if (!antics) rustle()
        prop('pleats',.275,.116,1.08)
        prop('ribbon',.402,.124,1.17)
        prop('pleats',.63,.087,1.3)
        prop('glove',.784,.12,1.41)
      }
      if (v === 6) {
        s.land(role, .402, .4)
        s.land(role, .617, .38)
      }
      if (v === 7) s.add('felt', .28, .062, .8)
      if (v === 8 && antics) {
        prop('teaBell',.325,.107,1.12)
        prop('ironDrop',.719,.178,.94)
      }
      if (v === 8 && !antics || v === 9) s.add('glove', v === 9 ? .17 : .25, .15, 1.37)
      if (v === 10 || v === 11) stride(3)
      if (v === 1) prop('paper',.284,.135,1.08)
      if (v === 3) {
        prop('paper',.604,.127,1.47)
        prop('knock',.742,.096,1.53)
      }
      if (v === 10) prop('glove',.464,.144,1.38)
      if (v === 11) {
        prop('doorTrack',.208,.122,1.25)
        prop('doorTrack',.499,.149,.89)
        prop('knock',.542,.108,1.11)
        prop('liftChime',.799,.18,1)
      }
      break
    case 'n':
      s.add('knock', .08, .183, .91)
      if(v===12){
        prop('dialRun',.206,.129,1.12)
        prop('glass',.435,.111,1.206)
        prop('glove',.536,.091,1.16)
        prop('dialRun',.705,.15,.87)
        prop('ratchet',.819,.093,1.23)
      }else if(v===13){
        prop('knock',.192,.126,1.54)
        prop('iceCrack',.288,.129,1.11)
        prop('air',.481,.118,1.38)
        prop('glove',.681,.134,1.09)
        prop('iceCrack',.704,.084,1.47)
      }else if(v===14){
        prop('cordTwist',.201,.119,1.04)
        prop('cordAir',.376,.156,.94)
        prop('spring',.43,.081,1.19)
        prop('cordAir',.596,.129,1.47)
        prop('cordTwist',.748,.153,1.22)
      }else if (v === 1 && antics) {
        prop('ski',.302,.159,1)
        prop('tips',.451,.153,1.13)
        prop('binding',.602,.083,.93)
      } else if (v === 6) { // The second hiccup escapes on the other side.
        s.accent('hic',mark(.312),.138)
        prop('redReed',.333,.055,1.07)
        prop('glove',.455,.101,1.36)
        s.accent('hic',mark(.631),.096,1.15)
        prop('blueReed',.651,.079,.95)
        prop('paperCurl',.719,.094,1.21)
      } else if (v === 8 && antics) {
        prop('snare',.306,.148,1.01)
        prop('snare',.367,.09,.96)
        prop('snare',.427,.123,1.07)
        prop('snare',.489,.192,.92)
        prop('muteDrum',.587,.172,.91)
        prop('axle',.684,.104,1.03)
      } else if (v === 9 && antics) {
        prop('axle',.221,.089,.73)
        prop('wind',.424,.093,1.38)
        prop('axle',.524,.152,1.29)
        prop('cockerel',.588,.077,.91)
      } else if (v === 10) { // Chasing the cork
        s.add('cork', mark(.243), .28)
        s.accent('glove', mark(.538), .104, 1.42)
      } else {
        if ([2,3,4,7,11].includes(v)) rustle(.255)
        const toast = [0,4,8,9].includes(v) ? .35 : .803
        s.add('glass', toast, .106)
        if (v === 0 || v === 11) s.add('glass', toast + .071, .065, 1.17)
        if (v === 9) s.add('glass', .589, .071, .93)
        // The dive, the loop and one loose stirrup end on the same hoofbeat.
        // Let the rider give himself away on the way there.
        if (v === 5) prop('descend',.521,.078,1.39)
        if (v === 3) prop('ascend',.276,.073,1.11)
        if (v === 7) {
          prop('ratchet',.286,.109,1.35)
          prop('knock',.518,.075,1.69)
        }
      }
      break
    case 'b':
      if(v===12){
        prop('unroll',.233,.156,1.126)
        prop('vial',.269,.093,1.11)
        prop('unroll',.465,.139,1.54)
        prop('vial',.526,.107,1.299)
        prop('unroll',.716,.119,1.18)
        prop('vial',.841,.127,.924)
        break
      }
      if(v===13){
        prop('teaRim',.231,.112,.954)
        prop('teaRim',.322,.146,1.196)
        prop('air',.447,.104,1.11)
        prop('teaRim',.526,.168,.842)
        prop('air',.672,.094,1.316)
        prop('teaFoot',.798,.153,1.107)
        prop('teaFoot',.866,.076,1.212)
        break
      }
      if(v===14){
        prop('combTeeth',.224,.13,1.248)
        prop('circusHop',.435,.11,.832)
        prop('air',.6,.096,1.527)
        prop('glint',.68,.079,1.333)
        prop('glove',.716,.097,1.274)
        prop('combTeeth',.835,.108,.873)
        break
      }
      if (v === 2 && antics) {
        prop('flare',.19,.115,1.35)
        prop('floorProbe',.50,.144,.78)
        prop('floorProbe',.70,.126,1)
        prop('brassReply',.8,.092,1.24)
        break
      }
      if (v === 3 && antics) {
        prop('polish',.22,.115,.99)
        prop('polish',.36,.119,1.18)
        prop('glint',.42,.051,1.05)
        prop('flare',.58,.136,1.43)
        prop('twirl',.68,.078,1.06)
        prop('twirl',.82,.059,.84)
        break
      }
      if (v === 8 && antics) {
        prop('wool',.189,.169,1)
        prop('fringe',.411,.084,1.1)
        prop('earPop',.529,.087,1.05)
        prop('whisper',.618,.092,1.16)
        prop('wool',.741,.198,.85)
        break
      }
      if (v === 11 && antics) {
        prop('flare',.203,.125,.82)
        prop('gasp',.309,.119,.89)
        prop('plinth',.507,.147,.92)
        prop('plinth',.653,.166,1.28)
        prop('glint',.782,.042,.92)
        break
      }
      if (v === 3 || v === 6) s.add('glass', v === 3 ? .38 : .59, .072, 1.34)
      else if (v === 4 || v === 7) {
        rustle()
        if (v === 4) pluck(.35, .75)
      } else if (v === 2 || v === 11) s.add('gasp', v === 11 ? mark(.268) : .171, .118, v === 11 ? .8 : 1)
      else {
        if(v===10)s.accent('whisper',mark(.431),.113,.85)
        else s.add('whisper', v === 8 ? .44 : .241, .113, .85)
        if (v === 0 || v === 9) s.add('whisper', .457, .095, 1.12)
        if (v === 1) { // The zipper sticks halfway.
          prop('reel',.226,.115,1.44)
          prop('ratchet',.437,.101,1.51)
        }
        if (v === 9) prop('paper',.677,.149,1.55)
      }
      break
    case 'r':
      if(v===12){
        prop('yardBark',.178,.136,.997)
        prop('ballValve',.246,.109,1.24)
        prop('placard',.466,.182,.978)
        prop('air',.581,.087,1.277)
        prop('ballValve',.711,.165,.921)
        prop('ballValve',.849,.096,1.133)
        break
      }
      if(v===13){
        prop('billClack',.172,.154,1.056)
        prop('mailWing',.324,.148,.9)
        prop('paper',.521,.163,1.261)
        prop('mailWing',.725,.139,1.2)
        prop('billClack',.828,.11,1.181)
        break
      }
      if(v===14){
        prop('bristles',.212,.133,.974)
        prop('greenPrint',.387,.139,.898)
        prop('greenPrint',.523,.127,1.173)
        prop('greenPrint',.661,.136,.835)
        prop('peel',.796,.159,1.32)
        break
      }
      if (v === 2) {
        if(!antics)stride(3)
        prop('terracotta',.151,.164,.86)
        prop('terracotta',.34,.171,1)
        prop('terracotta',.565,.176,1.17)
        prop('helmet',.789,.194,1.05)
        prop('terracotta',.858,.091,1.34)
      } else if (v === 8) {
        prop('deny',.198,.063,.95)
        prop('clipboard',.472,.155,1.06)
        prop('agree',.64,.069,1.22)
        if(!antics)s.add('stamp',.706,.227,1.35)
      } else if (v === 9) {
        for (let i = 1; i < 4; i++) s.add('knock', x(i / 4), .119, .86)
      } else {
        s.add('felt', v === 7 ? .41 : .234, .14, .64)
        if (v === 1 || v === 11) s.add('grunt', .19, .128)
        if(v===0){
          prop('jack',.13,.142,1.04)
          prop('bolt',.267,.151,1.1)
          prop('fold',.537,.207,.91)
        }
        if(v===6){
          prop('bolt',.238,.148,.72)
          prop('tarmac',.487,.183,1)
          prop('bolt',.63,.115,1.43)
        }
        if (v === 11) prop('reverse',.36,.102,.86)
        if (v === 4 || v === 5) s.add('knock', v === 4 ? .516 : .611, .21, .84)
        if (v === 3 || v === 10) {
          s.add('knock', .297, .111)
          s.add('knock', .546, .109)
          if (v === 10) prop('bubble',.428,.078,1.18)
        }
      }
      break
    case 'q':
      if(v===12){
        prop('waxFlick',.213,.16,1.26)
        prop('loveNotes',.338,.143,.814)
        prop('loveNotes',.559,.127,1.083)
        prop('noteSnap',.738,.152,.98)
        break
      }
      if(v===13){
        prop('silkToe',.218,.12,.953)
        prop('silkToe',.357,.13,1.172)
        prop('maskBead',.464,.107,.887)
        prop('maskBead',.632,.09,1.075)
        prop('crownSpring',.707,.131,.933)
        prop('silkToe',.841,.084,.85)
        break
      }
      if(v===14){
        prop('fanLace',.232,.156,1.426)
        prop('air',.322,.093,1.317)
        prop('fanLace',.433,.129,1.024)
        prop('cushionPuff',.442,.105,1.14)
        prop('cushionPuff',.679,.158,.838)
        prop('aria',.739,.072,.975)
        prop('maskBead',.827,.059,1.061)
        break
      }
      if (v === 0) {
        prop('comedy',.196,.069,1.04)
        prop('tragedy',.426,.074,.91)
        prop('bolt',.717,.104,1.72)
        prop('comedy',.759,.057,1.26)
      } else if(v===4&&antics) {
        prop('carton',.28,.141,1)
        prop('carton',.492,.165,.91)
        prop('kernel',.551,.092,1)
        prop('kernel',.565,.111,1.21)
        prop('kernel',.585,.125,1.47)
        prop('kernel',.608,.115,.78)
        prop('kernel',.748,.064,.73)
        prop('kernel',.797,.061,.81)
        prop('kernel',.844,.049,.71)
      } else if(v===8)s.add('aria',.164,.096,1.15)
      else if (v === 11) {
        if(!antics)[1,1.25,1.5].forEach((rate,i)=>pluck(x((i+.5)/3),rate))
        prop('lowCourse',.228,.122,1)
        prop('middleCourse',.453,.132,1)
        prop('highCourse',.677,.151,1)
        prop('pearl',.727,.082,1)
        prop('pearl',.789,.067,.93)
        prop('pearl',.842,.046,1)
      } else if(v===1&&antics) {
        prop('fringe',.218,.104,1.26)
        prop('silkSnap',.432,.152,1)
        prop('gasp',.563,.125,1.18)
        prop('glove',.719,.113,1.17)
      } else if (v === 3) {
        pluck(.29, 1.5)
        pluck(.581, 1.875)
      } else {
        rustle(v === 2 ? .526 : .239)
        if (v === 9 || v === 1 || v === 5) s.add('glass', .291, .062, 1.22)
        if (v === 5) prop('glove',.468,.136,.85)
        if (v === 6) prop('shutter',.674,.121,1.31)
        if (v === 9) prop('knock',.549,.119,1.75)
        if (v === 7) stride(3)
      }
      break
    case 'k':
      if(v===12){
        prop('pollyCheck',.209,.107,1.11)
        prop('air',.343,.08,1.15)
        prop('sitDown',.456,.158,.915)
        prop('copyCheck',.537,.123,.963)
        prop('mailWing',.678,.114,1.45)
        prop('perchTap',.787,.151,1.03)
        break
      }
      if(v===13){
        prop('crestGrowl',.263,.173,.898)
        prop('wool',.388,.142,1.126)
        prop('kittyCry',.459,.105,1.015)
        prop('yarnBat',.646,.149,1.22)
        prop('placard',.815,.121,1.34)
        break
      }
      if(v===14){
        prop('gasp',.228,.121,.873)
        prop('standUp',.307,.111,.762)
        prop('standUp',.372,.113,.962)
        prop('standUp',.437,.124,1.231)
        prop('sitDown',.624,.122,1.468)
        prop('sitDown',.665,.13,1.209)
        prop('sitDown',.706,.123,.942)
        prop('standUp',.827,.13,.669)
        break
      }
      if (v === 2 && antics) {
        prop('medal',.184,.128,1.34)
        prop('medal',.347,.14,.98)
        prop('decoration',.539,.18,.91)
        prop('grunt',.623,.081,.88)
        prop('medal',.754,.08,1.12)
        break
      }
      if (v === 5 && antics) {
        prop('fringe',.132,.078,1.01)
        prop('feltStep',.256,.113,1.13)
        prop('galosh',.365,.061,1.08)
        prop('feltStep',.476,.094,.98)
        prop('feltStep',.658,.205,.8)
        break
      }
      if (v === 7 && antics) {
        prop('compassTap',.162,.114,.79)
        prop('north',.415,.092,.81)
        prop('compassTap',.621,.15,1.08)
        prop('compassTap',.733,.09,1.43)
        break
      }
      if (v === 10 && antics) {
        prop('canopy',.213,.158,1.06)
        prop('wind',.393,.151,.96)
        prop('inversion',.507,.189,1.09)
        prop('canopy',.626,.108,.77)
        break
      }
      if ([4,11].includes(v)) stride(3)
      else if (v === 8) stride(4)
      else if (v === 5 || v === 7) s.land(role, x(v === 5 ? .4 : .5), .43)
      else if (v === 9 || v === 2) s.add('hum', .11, .115)
      else s.add('felt', .318, .115, 1.5)
      if (v === 6 || v === 3 || v === 9) s.add('squeak', .496, .125)
      if (v === 1 || v === 7) s.add('glass', .711, .067, .82)
      if (v === 4) prop('glass',.513,.088,1.37)
      if (v === 6) prop('glass',.412,.093,.917)
      break
  }
}

// Each little score follows the two actors in choreography/captures.ts.
// The shared meeting and the winner's landing are added separately below.
type Phrase = [sound: Sound, t: number, gain: number, pitch?: number]
type Victim = Exclude<Role, 'k'>
// Each alternate capture has its own cues at the beats in encore/BEATS.md.
// These are board-space times. Score.add maps them onto a slow camera take.
type Encore = Phrase[] | ((s:Score,side:number,spec:MoveSpec)=>void)
const encores: Record<Role,Record<Victim,Encore>> = {
  p:{
    p:payroll,
    n:treat,
    b:sermon,
    r:heightBar,
    q:portrait,
  },
  n:{
    p:ground,
    n:airshow,
    b:rainstorm,
    r:limbo,
    q:ponyShow,
  },
  b:{
    p:river,
    n:pendulum,
    b:reception,
    r:newsstand,
    q:roseGale,
  },
  r:{
    p:salute,
    n:streetBallet,
    b:windfall,
    r:parcelPost,
    q:flyingCarpet,
  },
  q:{
    p:applause,
    n:perfume,
    b:filmTake,
    r:springClean,
    q:vanity,
  },
  k:{
    p:dub,
    n:boutique,
    b:hidingPlace,
    r:ballroom,
    q:royalConcert,
  },
}

function capture(s: Score, spec: MoveSpec, victim: Victim, antics:boolean) {
  const { role } = spec
  // The mover's prop is heard on -side. Keep the two taps on the hand
  // the camera selected for the live performance.
  const side = spec.propSide ? -.143 * spec.propSide : random(spec.seed, 23) > .5 ? .143 : -.143
  const pass = spec.special === 'enPassant'
  const play=duetScore(spec)
  const encore=spec.encore&&!spec.interlude&&!spec.special?encores[role][victim]:undefined
  s.add('felt', .035, .067, pitch[role], -side)
  if (pass) {
    s.add('glove', .326, .175, .92, -side)
    s.add('yap', .557, .145, 1.08, side * 2)
  } else if (spec.cheeky && (role === 'q' && victim === 'n' || role === 'n' && victim === 'q')) {
    s.add('cork', .442, .154, role === 'q' ? 1.24 : 1.08)
    s.add('glass', .589, .1, 1.175, side)
  } else if (spec.interlude && !spec.special) {
    scoreInterlude(s,role,victim,side)
  } else if(play){
    if(antics)play(s,side,spec)
  } else if(typeof encore==='function'){
    if(antics)encore(s,side,spec)
  } else if(encore) {
    encore.forEach(([sound, t, gain, rate], i) =>
      s.add(sound, t, gain, rate, i % 2 ? side : -side))
  }
  // The first takes carry their own contacts. Two toasting knights always
  // leave the centre of the gesture free of the wooden capture knock.
  const queue=!spec.special&&role==='p'&&victim==='p'&&spec.interlude
  const ownSound=antics&&(!!play||typeof encore==='function')
  if (!queue&&!doubleToast(spec)&&!ownSound) s.add('knock', contactAt, pass ? .123 : .277, (pitch[role] + pitch[victim]) / 2, side)
  if (spec.special !== 'promotion') {
    const t = role === 'q' ? .864 : role === 'n' ? .749 : .795
    // Leave room for the hiccup that jumps from the knight to the bishop.
    const caughtHiccup=antics&&play&&role==='b'&&victim==='n'
    s.land(role, t, caughtHiccup?.45:1.08)
  }
}

// Each reserve entry lands on the same beat, but the trip down is different.
// A pawn beats the air with both hands. The rook arrives with a freight lift.
const deliveries:Record<Victim,Phrase[]>={
  p:[['glove',.102,.126,1.48],['glove',.294,.148,1.48],['spring',.624,.129,1.54],['yap',.782,.102,1.14]],
  n:[['glass',.096,.103,1.02],['air',.17,.12,.81],['glass',.328,.112,1.19],['hic',.755,.17,.88]],
  b:[['paper',.173,.116,.83],['whisper',.381,.148,1.11],['string',.769,.089,1.5]],
  r:[['ratchet',.104,.105,1.11],['descend',.316,.113,1.67],['knock',.862,.113,.91],['knock',.886,.175,.81]],
  q:[['string',.156,.08,1.25],['string',.303,.09,1.5],['string',.449,.089,1.875],['aria',.682,.124,1.22]],
}

const investitures:Record<NonNullable<MoveSpec['promotion']>,Phrase[]>={
  q:[['string',promotionAt,.119,1.25],['string',.893,.094,1.875]],
  n:[['cork',promotionAt,.115,.78],['glass',.893,.146,1.25],['hic',.975,.112,.9]],
  b:[['whisper',promotionAt,.145,1.36],['string',.893,.115,.75]],
  r:[['ratchet',promotionAt,.14,1.46],['stamp',.893,.135,1.04]],
}

export function scoreMove(spec: MoveSpec, durationMs: number, antics = true) {
  const seconds = Number.isFinite(durationMs) ? Math.min(6, Math.max(.08, durationMs / 1000)) : .16
  const s = new Score(spec.seed, seconds, antics, !!(spec.slow && spec.captured && !spec.reduced))
  const { role, captured, special } = spec
  if (spec.reduced || seconds <= .21) {
    if (captured) s.add('knock', .24, .131, pitch[captured])
    s.land(role, .73, .82)
    return s
  }
  if (special === 'drop') {
    s.add('paper', .039, .138)
    if(role!=='k') deliveries[role].forEach(([sound,beat,gain,rate],i)=>
      s.add(sound,beat,gain,rate,i%2?.145:-.145))
    s.land(role, dropAt, 1.17)
    s.land(role, .886, role === 'r' ? .17 : .37)
  } else if (special === 'castle' || special === 'castle960') {
    s.add('felt', .11, .157, .82, .16)
    s.add('air', .255, .143, .84)
    if(spec.stationary==='king'){
      s.add('reel',.115,.124,1.28,.19)
      s.add('glass',.306,.083,1.25,.19)
      s.add('felt',.436,.145,.76,-.19)
    }else if(spec.stationary==='rook'){
      s.add('hinge',.163,.123,.97,-.19)
      s.add('spring',.567,.118,1.37,-.19)
    }else if (special === 'castle960') {
      s.add('knock', .282, .132, .83, .24)
      s.add('knock', .415, .132, 1.14, -.24)
    }
    if(spec.stationary==='rook')s.add('cork',.691,.129,1.14,-.19)
    else s.land('r', .691, .79, -.19)
    s.land('k', .827, spec.stationary==='king'?1.15:.94, .19)
    s.add('glass', .853, .067, .82)
  } else {
    if (captured && captured !== 'k') capture(s, spec, captured, antics)
    else if (special === 'promotion') {
      s.add('felt', .04, .115)
      s.land('p', .596, .77)
    } else walk(s, spec, antics)
    if (special === 'promotion') {
      s.add('air', .608, .119, 1.19)
      const promoted=spec.promotion??'q'
      for(const [sound,beat,gain,rate] of investitures[promoted])s.add(sound,beat,gain,rate)
      s.land(promoted, .958, .84)
    }
  }
  return s
}

function talk(s: Score, role: Role, name?: string) {
  const line = name && personalLine(role, name)
  if (line) {
    // Three readings. Lean into the opening, play it straight or lift the
    // last word. Keep the actor's intervals steadier than a prop impact.
    const read = Math.floor(random(s.seed, 13) * 3) - 1
    for (const [sound, t, gain, rate] of line) {
      const stress = read * (t - .37)
      const vocal = isVoice(sound)
      s.add(sound, t + .048 * stress, gain * (1 + .19 * stress),
        vocal ? rate * (1 + .088 * stress) : rate, 0, vocal ? .012 : undefined)
    }
    return
  }
  const aside = random(s.seed, 13) < .59
  switch (role) {
    case 'p': // Start a fight, reconsider the terms.
      s.add('yap', .061, .145, aside ? .955 : 1.1)
      if (aside) s.add('yap', .31, .103, .768)
      break
    case 'n':
      s.add('glass', .19, .116)
      s.add('hic', .619, .158)
      break
    case 'b':
      s.add('whisper', .09, .159, .87)
      s.add('whisper', .28, .115, 1.12)
      if (aside) s.add('gasp', .465, .118)
      break
    case 'r':
      s.add('grunt', .051, .156)
      s.add('knock', .448, .133, .89)
      s.add('knock', .712, .133, .89)
      break
    case 'q':
      s.add('aria', .111, .121, aside ? .928 : 1.098)
      if (aside) s.add('string', .538, .047, 1.5)
      break
    case 'k':
      s.add('hum', .053, .14, .917)
      s.add('squeak', .508, .115, aside ? 1.071 : .928)
      break
  }
}

/** A question on the left, a measured silence, then the answer on the right.
 * Voices start on the same beats as the actors. Their pitch stays natural
 * even when the preview speed changes or a line takes longer to read. */
export function scoreConversation(
  lead: Role, partner: Role, seed: number, durationMs: number, names?: readonly [string, string?],
) {
  const score = new Score(seed, durationMs / 1000)
  const voice = (role: Role, offset: number, t: number, salt: number, name?: string) => {
    // A named actor has two stresses in double-acts/lines.ts. Let the
    // second one land near .32 or .73, before the silent reaction.
    const stretch = name ? .36 * durationMs / reactionDuration('talk') : 1
    const part = scoreCue('talk', role, seed ^ salt, false, true, stretch, name)
    for (const hit of part.hits) score.hits.push({
      ...hit, offset: hit.offset + offset, at: score.seconds * t + hit.at,
    })
  }
  voice(lead, -.36, .082, 0, names?.[0])
  voice(partner, .36, .503, 0x79dd4, names?.[1])
  return score
}

export function scoreCue(kind: Cue, role: Role, seed: number, fast = false, antics = true, stretch = 1, name?: string) {
  const ms = kind === 'ui' || kind === 'place' ? 100
    : kind === 'draw' || kind === 'win' ? reactionDuration('cheer')
    : kind === 'slap-clap' || kind === 'slap-return' ? reactionDuration('slap')
    : kind === 'mock-crown' || kind === 'mock-bow' ? reactionDuration('mock')
    : reactionDuration(kind)
  const s = new Score(seed, ms / 1000 * (fast ? .71 : stretch), antics || kind === 'talk')
  switch (kind) {
    case 'ui':
      s.add('knock', 0, .097, 1.43)
      break
    case 'select':
      s.add('wood', 0, .189, pitch[role] * 1.1)
      s.add('felt', .032, .084, 1.31)
      break
    case 'place':
      s.land(role, 0, .87)
      break
    case 'talk':
      talk(s, role, name)
      break
    case 'slap-clap':
      s.add('felt', .168, .102, .96, -.2)
      s.add('air', .256, .14, 1.22, .21)
      s.add('clap', .422, .282, .88, -.145)
      s.land('p', .57, .42, .16)
      // Just enough applause to make it worse.
      s.add('clap', .686, .142, 1.16, .295)
      s.add('clap', .81, .169, 1.29, .295)
      break
    case 'slap-return':
      s.add('felt', .129, .106, 1.02, -.24)
      s.accent('glove', .422, .236, .91, .08)
      s.add('spring', .491, .144, 1.36, -.13)
      s.add('hic', .615, .101, 1.41, -.25)
      s.land('p', .81, .48, -.25)
      break
    case 'mock-crown':
      s.add('glass', .16, .102, 1.06, .235)
      s.add('glass', .277, .072, 1.59, -.232)
      s.add('string', .44, .105, .667, .2)
      s.add('gasp', .51, .138, 1.23, -.12)
      s.add('felt', .548, .173, 1.14, -.225)
      s.add('cork', .75, .104, 1.39, -.22)
      break
    case 'mock-bow':
      s.add('aria', .116, .107, 1.22, -.265)
      s.add('string', .453, .146, .75, .265)
      for(const t of [.637,.795]){
        s.add('knock', t - .052, .121, 1.17, .18)
        s.add('squeak', t - .04, .114, t<.7?1.15:.78, -.25)
        s.land('p', t, .38, -.2)
      }
      break
    case 'slap':
      s.add('felt', .129, .117, .91, -.153)
      s.accent('glove', .422, .247, .91, .084)
      // No contact. Give the hanging hand its full, embarrassing pause.
      s.land('p', .81, .59, .241)
      break
    case 'mock':
    case 'rude':
      s.add(kind === 'rude' ? 'cork' : 'yap', .143, .146, 1.135, -.139)
      s.add('string', .436, .102, .66, .181) // royal glare
      s.add('squeak', .484, .121, 1.175, -.139)
      s.land('p', .643, .636, -.139)
      s.add('felt', .798, .081, .95)
      break
    case 'parcel':
      s.add('paper', 0, .101, 1.19, -.456)
      s.add('air', .022, .169, .91, -.189)
      s.add('paper', .298, .167, .861, .088)
      s.add('stamp', .449, .211, 1.23, .123)
      s.add('knock', .717, .118, pitch[role], .131)
      break
    case 'shuffle': {
      s.add('felt', .071, .158, .874, -.414)
      s.add('air', .228, .169, .837, .349)
      // Several landings ripple over the back rank, one actor late.
      const row: Role[] = ['r','b','k','n','q']
      row.forEach((actor, i) =>
        s.land(actor, .662 + i * .022 + random(seed, i) * .008, .42, i * .226 - .452))
      s.add('knock', .867, .145, 1.16, .455)
      break
    }
    case 'check':
      s.add('string', .011, .141, .75)
      s.add('string', .149, .108, 1.0625)
      s.add('gasp', .179, .109)
      s.land('k', .443, .742)
      break
    case 'mate':
      s.add('string', .012, .128, 1.2)
      s.add('string', .151, .115, 1)
      s.add('string', .277, .125, .75)
      s.add('stamp', .472, .291, .915)
      s.add('string', .491, .145, .5)
      s.add('glass', .587, .064, .812)
      break
    case 'win':
      s.add('string', .015, .115, .75)
      s.add('string', .168, .114, 1)
      s.add('string', .277, .106, 1.25)
      s.add('string', .474, .121, 1.5)
      s.land('b', .48, .46, -.16)
      s.land('p', .816, .39, .191)
      break
    case 'draw':
      s.add('string', .014, .118, 1, -.151)
      s.add('string', .193, .118, .75, .151)
      s.add('knock', .465, .137, .973, -.139)
      s.add('knock', .576, .134, .974, .139)
      break
  }
  return s
}
