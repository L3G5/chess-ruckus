import type {MoveSpec} from '../choreography'
import type {Score} from '../foley/score'

// Keep the setup well to the left or right of the other actor. Pan only
// the brief contacts at mid-board. The two performers are heard moving
// out again in opposite directions on the last wrist-flick or sidestep.
export function payroll(s:Score,side:number){
  s.accent('fist',.232,.181,1.05,-side)
  s.accent('fist',.361,.193,1.29,side)
  s.accent('payslip',.456,.172,1.11,-side)
  s.accent('watchTick',.467,.097,1.08,-side)
  s.accent('payslip',.536,.142,1.41,-side)
  s.accent('payslip',.605,.192,.92,-side)
  s.accent('pebble',.648,.171,1.16,side)
  s.accent('paper',.795,.114,.74,-side)
  s.accent('payslip',.89,.144,1.45,-side)
}

export function river(s:Score,side:number){
  s.accent('air',.244,.141,.99,-side)
  s.accent('latch',.394,.127,1.53,side)
  s.accent('tautLine',.474,.204,1,0)
  s.accent('wetFin',.537,.208,1.19,side)
  s.accent('wetFin',.618,.149,.93,side)
  s.accent('glove',.712,.091,1.19,-side)
  s.accent('string',.843,.079,1.33,-side)
}

export function ballroom(s:Score,side:number){
  s.accent('glove',.292,.156,1.33,0)
  s.accent('fringe',.353,.123,.88,side)
  s.accent('feltStep',.39,.131,.9,-side)
  s.accent('storey',.459,.187,.88,side)
  s.accent('storey',.522,.153,1.23,side)
  s.accent('liftChime',.522,.122,1.31,side)
  s.accent('air',.591,.087,1.27,-side)
  s.accent('roundDoor',.698,.203,.87,side)
  s.accent('string',.862,.104,1.125,-side)
}

export function ground(s:Score,side:number){
  s.accent('micSwitch',.158,.121,1.4,side)
  s.accent('glove',.291,.116,1.37,-side)
  s.accent('crossWands',.404,.237,1.09,side)
  s.accent('wind',.499,.137,1.4,0)
  s.accent('velvetSeat',.541,.191,.87,side)
  s.accent('launchPad',.561,.171,1,side)
  s.accent('launchPad',.646,.091,1.65,side)
  s.accent('knuckle',.847,.149,1.22,-side)
}

export function perfume(s:Score,side:number){
  s.accent('glass',.171,.084,1.21,-side)
  s.accent('atomizer',.317,.137,1.41,-side)
  s.accent('noseful',.347,.116,1.34,side)
  s.accent('levelBubble',.389,.123,1.51,-side)
  s.accent('atomizer',.439,.226,.88,0)
  s.accent('noseful',.5,.17,.87,side)
  s.accent('petals',.535,.124,1.15,side)
  s.accent('feltStep',.58,.14,1.25,side)
  s.accent('feltStep',.655,.117,1.53,side)
  s.accent('petals',.708,.074,1.54,side)
}

export function treat(s:Score,side:number){
  s.accent('glove',.188,.12,1.34,-side)
  s.accent('noseful',.245,.119,1.23,side)
  s.accent('glint',.335,.105,1.32,0)
  s.accent('sugarBite',.496,.219,1,0)
  s.accent('mittenPull',.592,.165,1.03,-side)
  s.accent('cork',.618,.226,1.14,0)
  s.accent('soreThumb',.84,.174,.94,-side)
}

export function sermon(s:Score,side:number){
  s.accent('latch',.213,.182,1.26,-side)
  s.accent('windKey',.327,.159,.91,-side)
  s.accent('windKey',.462,.17,1.1,-side)
  s.accent('alarmDome',.514,.194,1.13,side)
  s.accent('launchPad',.545,.11,1.36,side)
  s.accent('air',.594,.089,1.48,0)
  s.accent('alarmDome',.675,.162,.89,-side)
  s.accent('clapper',.708,.12,1.38,-side)
  s.accent('clapper',.779,.085,1.19,-side)
  s.accent('micSwitch',.853,.113,1.33,-side)
}

export function heightBar(s:Score,side:number){
  s.accent('micSlide',.144,.116,1.62,0)
  s.accent('ruleSnap',.218,.132,.81,0)
  s.accent('velvetSeat',.288,.121,1.12,-side)
  s.accent('jackRise',.396,.131,1.13,-side)
  s.accent('latch',.451,.157,1.54,side)
  s.accent('jackRise',.514,.158,.91,-side)
  s.accent('gaugeThud',.515,.235,.97,side)
  s.accent('ruleJoint',.557,.121,1.44,side)
  s.accent('gaugeThud',.594,.16,1.26,side)
  s.accent('ruleSnap',.656,.139,1.19,0)
  s.accent('micSwitch',.853,.117,1.65,-side)
}

export function portrait(s:Score,side:number){
  s.accent('bellows',.22,.145,1,-side)
  s.accent('canary',.315,.116,1,-side)
  s.accent('glint',.441,.094,1.1,side)
  s.accent('shutter',.5,.229,1,0)
  s.accent('lensVacuum',.588,.154,1.07,side)
  s.accent('cork',.631,.158,1.31,0)
  s.accent('printFeed',.658,.133,1.04,-side)
  s.accent('paper',.736,.171,1.15,-side)
  s.accent('glint',.857,.087,1.37,-side)
}

export function airshow(s:Score,side:number){
  s.accent('biplane',.126,.147,1,-side)
  s.accent('strutWhistle',.257,.112,1,0)
  s.accent('biplane',.365,.104,1.32,-side)
  s.accent('seatSpring',.404,.146,1.23,side)
  s.accent('helmet',.5,.202,.94,side)
  s.accent('latch',.544,.107,1.39,side)
  s.accent('silkChute',.569,.184,1,side)
  s.accent('stirrups',.604,.152,1,0)
  s.accent('glove',.843,.134,.92,-side)
}

export function limbo(s:Score,side:number){
  s.accent('jackRise',.243,.162,.8,side)
  s.accent('hingeFlat',.333,.119,1,side)
  s.accent('hingeFlat',.431,.092,1,0)
  s.accent('wind',.461,.095,1.26,-side)
  s.accent('shoeOnOak',.515,.192,1,0)
  s.accent('slamGate',.581,.207,.94,side)
  s.accent('looseKey',.659,.095,1.3,-side)
  s.accent('floorFalls',.667,.166,.79,side)
  s.accent('looseKey',.854,.129,1,-side)
}

export function rainstorm(s:Score,side:number){
  s.accent('glove',.187,.088,1.39,side)
  s.accent('operaHat',.257,.163,.96,side)
  s.accent('maneSpray',.296,.135,.89,-side)
  s.accent('maneSpray',.378,.146,1.09,-side)
  s.accent('brimful',.453,.133,.96,side)
  s.accent('air',.477,.088,1.36,-side)
  s.accent('iceCube',.561,.174,.91,side)
  s.accent('micSwitch',.598,.143,.81,side)
  s.accent('fountain',.621,.212,1,0)
  s.accent('iceCube',.847,.102,1.58,-side)
}

export function ponyShow(s:Score,side:number){
  s.accent('carrotTop',.181,.121,1.04,side)
  s.accent('air',.218,.079,1.61,0)
  s.accent('glove',.318,.104,1.39,-side)
  s.accent('redBoot',.368,.149,1.16,side)
  s.accent('redBoot',.444,.168,.98,side)
  s.accent('redBoot',.5,.195,1.25,side)
  s.accent('fanfare',.572,.094,.97,side)
  s.accent('redBoot',.63,.223,.81,side)
  s.accent('carrotTop',.774,.088,.89,-side)
  s.accent('carrotSnap',.839,.179,.93,-side)
}

export function pendulum(s:Score,side:number){
  s.accent('glove',.155,.071,1.24,-side)
  s.accent('escapement',.212,.161,1.12,-side)
  s.accent('escapement',.311,.162,.81,-side)
  s.accent('tenChime',.407,.093,1,0)
  s.accent('noseFlute',.473,.157,1.15,-side)
  s.accent('air',.533,.147,1.56,side)
  s.accent('eiderdown',.626,.245,1.08,0)
  s.accent('fringe',.707,.114,1.34,-side)
  s.accent('eiderdown',.795,.188,.83,0)
  s.accent('noseFlute',.839,.178,.9,side)
}

export function reception(s:Score,side:number){
  s.accent('capRattle',.207,.121,.84,0)
  s.accent('deskBell',.268,.121,1.11,side)
  s.accent('deskBell',.395,.134,.882,-side)
  s.accent('fringe',.457,.108,1.43,-side)
  s.accent('mutedDome',.542,.23,.88,0)
  s.accent('coilFlight',.58,.152,.96,0)
  s.accent('capRattle',.624,.111,1.24,side)
  s.accent('air',.702,.12,1.32,-side)
  s.accent('capRattle',.795,.182,.94,-side)
  s.accent('deskBell',.874,.097,1.49,-side)
}

export function newsstand(s:Score,side:number){
  s.accent('rolledDaily',.207,.118,.89,-side)
  s.accent('wool',.326,.092,1.48,-side)
  s.accent('rolledDaily',.398,.182,1.38,0)
  s.accent('liftoff',.417,.148,.86,side)
  s.accent('paperBonk',.533,.203,1.19,side)
  s.accent('air',.612,.075,1.65,0)
  s.accent('paperBonk',.672,.112,.78,-side)
  s.accent('broadsheet',.752,.162,1.17,-side)
  s.accent('newsFlash',.864,.102,1.08,-side)
}

export function roseGale(s:Score,side:number){
  s.accent('petalFlip',.219,.123,1.13,side)
  s.accent('snivel',.304,.17,.87,-side)
  s.accent('noseHold',.389,.109,.89,-side)
  s.accent('air',.448,.119,1.03,-side)
  s.accent('snivel',.49,.145,1.72,-side)
  s.accent('ahChoo',.514,.268,.92,-side)
  s.accent('air',.541,.212,.84,side)
  s.accent('glass',.611,.108,1.12,side)
  s.accent('petalFlip',.69,.116,.87,0)
  s.accent('glove',.795,.125,.94,-side)
  s.accent('snivel',.846,.119,1.33,-side)
  s.accent('petalFlip',.887,.137,1.46,-side)
}

export function salute(s:Score,side:number){
  s.accent('drillCall',.246,.085,.89,-side)
  s.accent('rubberHeel',.368,.141,1.19,side)
  s.accent('drillCall',.421,.104,1.15,-side)
  s.accent('glove',.509,.132,1.51,side)
  s.accent('rubberHeel',.592,.197,.86,side)
  s.accent('air',.61,.108,1.31,side)
  s.accent('latch',.719,.126,1.17,0)
  s.accent('peaChatter',.739,.129,1.26,-side)
  s.accent('rubberHeel',.795,.14,.71,-side)
  s.accent('peaChirp',.846,.089,1.1,-side)
  s.accent('rubberHeel',.924,.115,1.45,-side)
}

export function streetBallet(s:Score,side:number){
  s.accent('conePlop',.243,.181,1.45,-side)
  s.accent('ponyReverse',.277,.069,1,side)
  s.accent('ponyReverse',.357,.078,1,side)
  s.accent('waltzBass',.395,.142,1.4983,side)
  s.accent('conePlop',.428,.198,.81,side)
  s.accent('waltzStrings',.487,.108,.74915,side)
  s.accent('air',.542,.144,1.37,side)
  s.accent('waltzStrings',.609,.091,1.4983,side)
  s.accent('waltzBass',.721,.118,1,-side)
  s.accent('air',.746,.104,1.43,-side)
  s.accent('waltzStrings',.795,.087,1,-side)
  s.accent('conePlop',.795,.124,.98,-side)
  s.accent('waltzStrings',.91,.102,2,-side)
}

export function parcelPost(s:Score,side:number){
  s.accent('looseWing',.246,.093,1.13,0)
  s.accent('wingSqueal',.332,.097,1.22,0)
  s.accent('wingSqueal',.435,.138,.87,0)
  s.accent('looseWing',.5,.17,.79,-side)
  s.accent('paperCavity',.576,.167,.89,side)
  s.accent('paperCavity',.624,.144,1.55,side)
  s.accent('air',.657,.126,1.6,side)
  s.accent('foldFlaps',.707,.168,1.18,side)
  s.accent('cartonSits',.795,.156,.83,-side)
  s.accent('wingSqueal',.867,.113,.684,-side)
}

export function windfall(s:Score,side:number){
  s.accent('earPop',.226,.098,1.31,side)
  s.accent('pocketPenny',.332,.126,.88,0)
  s.accent('pocketPenny',.376,.12,1.12,0)
  s.accent('pocketPenny',.42,.107,1.48,0)
  s.accent('glove',.458,.118,1.56,-side)
  s.accent('earPop',.466,.135,.76,-side)
  s.accent('coinGrow',.536,.114,1.15,0)
  s.accent('giantPenny',.585,.183,.85,side)
  s.accent('felt',.607,.107,1.32,side)
  s.accent('air',.658,.129,1.11,side)
  s.accent('pocketPenny',.795,.091,.74,-side)
  s.accent('coverEar',.837,.147,.97,-side)
  s.accent('coverEar',.866,.157,1.47,-side)
}

export function flyingCarpet(s:Score,side:number){
  s.accent('fringe',.164,.132,1.38,-side)
  s.accent('velvetDrop',.227,.171,.97,-side)
  s.accent('rugRoll',.304,.13,1.07,0)
  s.accent('heelClick',.359,.157,1.17,side)
  s.accent('rugWave',.435,.185,.92,0)
  s.accent('air',.488,.135,1.26,side)
  s.accent('earPop',.517,.138,1.68,0)
  s.accent('loneClap',.565,.179,1.06,-side)
  s.accent('loneClap',.632,.157,.89,-side)
  s.accent('rugRoll',.695,.147,1.58,0)
  s.accent('velvetDrop',.729,.128,1.35,-side)
  s.accent('fringe',.883,.117,1.013,-side)
}

export function applause(s:Score,side:number,{style}:MoveSpec){
  s.accent('fringe',.204,.084,1.15,-side)
  s.accent('loneClap',.288,.116,1.32,side)
  s.accent('balcony',.419,.142,1.21,side)
  s.accent('balcony',.507,.206,.874,side)
  s.accent('primaries',.562,.133,.883,side)
  // The only spectator in each company hits a different piece of scenery.
  if(style==='modern')s.accent('shutter',.616,.26,1.15,side)
  else if(style==='medieval'){
    s.accent('doubleDoor',.633,.139,1.13,side)
    s.accent('slamGate',.667,.103,1.42,side)
  }else s.accent('crystals',.606,.142,1,side)
  s.accent('balcony',.726,.169,1.28,-side)
  s.accent('primaries',.766,.113,1.28,-side)
  s.accent('fringe',.864,.107,1.13,-side)
}

export function springClean(s:Score,side:number){
  s.accent('popCuff',.232,.124,1.03,side)
  s.accent('felt',.315,.143,.87,-side)
  s.accent('towerHeave',.424,.172,.947,side)
  s.accent('mopSwish',.487,.138,1.28,0)
  s.accent('mopSwish',.532,.087,.92,0)
  s.accent('mopSwish',.577,.134,1.22,0)
  s.accent('suds',.598,.093,1.19,0)
  s.accent('air',.652,.172,1.55,side)
  s.accent('suds',.72,.12,.795,0)
  s.accent('soapSkid',.787,.132,1.25,-side)
  s.accent('popCuff',.91,.168,1.32,-side)
}

export function filmTake(s:Score,side:number){
  s.accent('projector',.155,.067,1.14,0)
  s.accent('cutRail',.247,.159,1.08,-side)
  s.accent('swoon',.332,.117,1.24,side)
  s.accent('peep',.365,.103,1.35,side)
  s.accent('air',.411,.124,1.62,side)
  s.accent('cutRail',.487,.176,1.27,-side)
  s.accent('swoon',.515,.094,1.74,side)
  s.accent('peep',.532,.085,1.62,side)
  s.accent('glove',.578,.102,1.18,0)
  s.accent('cutRail',.623,.204,.901,side)
  s.accent('swoon',.688,.143,.936,-side)
  s.accent('peep',.73,.116,.92,-side)
  s.accent('fringe',.778,.092,1.5,side)
  s.accent('projector',.848,.054,.781,0)
}

export function vanity(s:Score,side:number){
  s.accent('frameChime',.168,.101,.919,0)
  // Matching takes and pitches, down to the attack. A solo wink breaks
  // the symmetry, even for a listener watching the queens in profile.
  const pair=(t:number,gain:number,rate:number)=>{
    s.accent('copyNote',t,gain,rate,-side)
    const a=s.hits.at(-1)!
    s.hits.push({...a,offset:side})
  }
  pair(.216,.102,.794)
  pair(.329,.108,1)
  s.accent('copyNote',.404,.156,1.189,-side)
  s.accent('whiskers',.457,.127,1.242,side)
  s.accent('sneezePuff',.517,.192,1.07,side)
  s.accent('air',.571,.14,1.42,0)
  s.accent('waxFlick',.625,.227,.879,-side)
  s.accent('frameChime',.704,.123,.764,0)
  s.accent('fringe',.778,.107,1.39,side)
  s.accent('whiskers',.911,.125,.81,-side)
}

export function dub(s:Score,side:number){
  s.accent('pumpShoe',.163,.108,1.17,-side)
  s.accent('airPump',.252,.153,.857,-side)
  s.accent('airPump',.352,.159,1.13,-side)
  s.accent('airPump',.431,.171,1.4,-side)
  s.accent('rankPin',.465,.124,1.17,side)
  s.accent('valvePop',.526,.235,.958,side)
  s.accent('airSquawk',.583,.115,1.314,side)
  s.accent('airSquawk',.657,.107,.974,-side)
  s.accent('airSquawk',.723,.087,.681,side)
  s.accent('feltStep',.795,.09,.88,-side)
  s.accent('airPump',.903,.115,1.67,-side)
}

export function boutique(s:Score,side:number){
  s.accent('sleeveSnap',.155,.114,.95,-side)
  s.accent('toothPop',.279,.177,.91,side)
  s.accent('air',.337,.104,1.44,0)
  s.accent('royalCuff',.408,.138,1,-side)
  s.accent('sleeveSnap',.478,.133,1.33,-side)
  s.accent('toothPop',.519,.209,1.197,side)
  s.accent('air',.573,.095,1.7,0)
  s.accent('royalCuff',.628,.143,1.499,-side)
  s.accent('fringe',.709,.118,.91,side)
  s.accent('tinkly',.858,.088,.778,-side)
  s.accent('tinkly',.916,.081,1.171,side)
}

export function hidingPlace(s:Score,side:number){
  s.accent('glove',.155,.108,.911,-side)
  s.accent('eyePop',.19,.112,.754,-side)
  s.accent('eyePop',.244,.102,.898,-side)
  s.accent('deskFeet',.313,.172,1.11,side)
  s.accent('velvetZip',.352,.089,1.168,side)
  s.accent('deskFeet',.393,.137,1.39,side)
  s.accent('hideHum',.451,.124,1.154,side)
  s.accent('eyePop',.498,.128,1.504,-side)
  s.accent('glove',.539,.097,1.19,-side)
  s.accent('eyePop',.593,.116,1.781,side)
  s.accent('velvetZip',.641,.127,.84,side)
  s.accent('air',.694,.117,1.09,0)
  s.accent('deskFeet',.795,.181,.884,-side)
  s.accent('velvetZip',.868,.086,1.37,-side)
  s.accent('eyePop',.873,.12,.785,-side)
}

export function royalConcert(s:Score,side:number){
  s.accent('deskFeet',.163,.143,.929,0)
  s.accent('latch',.207,.098,1.248,0)
  s.accent('royalCopper',.251,.127,1.27,-side)
  s.accent('glove',.343,.1,.917,-side)
  s.hold('concertKey',.382,.161,1,side,'fallboard',.083,.125)
  s.accent('purseString',.481,.089,1.37,0)
  s.accent('royalCopper',.551,.077,.766,-side)
  s.accent('fallboard',.596,.192,.922,side)
  s.accent('fringe',.667,.085,1.069,side)
  s.accent('sleepyPurr',.868,.129,.817,-side)
}
