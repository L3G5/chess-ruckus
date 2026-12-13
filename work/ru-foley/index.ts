import type { Role } from '../choreography/model'
import type { Sound } from '../foley/instruments'
import type { Score } from '../foley/score'

type Victim = Exclude<Role, 'k'>
// The two actors sit on opposite sides of the action's stereo center.
// -1 is the arriving piece, +1 is the partner. Values past 1 travel offstage.
type Cue = readonly [sound: Sound, mark: number, gain: number, rate: number, actor: number, spread?: number]
type Cues = readonly Cue[]

// Time to the prominent part of a brushed or voiced sound, in seconds at
// natural speed. Percussion and pitched notes speak on the mark itself.
const lead: Partial<Record<Sound, number>> = {
  glove:.115, felt:.078, paper:.092, whisper:.063, air:.134,
  hinge:.115, skid:.103, ascend:.113, descend:.147,
  grunt:.084, chirp:.045, squeak:.074, hum:.1, gasp:.054, aria:.166,
}

// Two slightly out-of-tune sustained reeds and the quiet key beneath.
// A key closing early makes the two short middle notes sound squeezed.
function reeds(t: number, rate: number, gain: number): Cues {
  return [
    ['reverse',t,gain,rate,-1.22,.002],
    ['reverse',t+.005,gain*.76,rate*1.014,-.79,.002],
    ['string',t,.034,rate*1.21,-1,0],
  ]
}

type Part=Cues|((s:Score,side:number)=>void)
const sounds: Record<Role, Record<Victim, Part>> = {
  p: {
    p(s,side){
      s.accent('stanchion',.112,.123,.97,-side)
      s.accent('stanchion',.123,.096,1.25,side)
      s.accent('watchTick',.162,.156,.84,-side)
      s.accent('watchTick',.21,.142,1.23,-side)
      s.accent('glove',.28,.093,1.57,side)
      s.accent('felt',.418,.141,.93,side)
      s.accent('air',.503,.138,1.51,-side)
      s.accent('velvetRope',.565,.185,1.05,side)
      s.accent('wool',.619,.123,1.14,-side)
    },
    n: [
      ['paper',.329,.08,.88,1], ['felt',.47,.132,.84,1],
      ['squeak',.562,.085,.79,1.2], ['knock',.642,.068,.73,1.72],
    ],
    // A fly buzzes in, gets much louder than expected and disappears.
    b: [
      ['hinge',.305,.034,1.71,-1.6], ['hinge',.448,.054,1.85,-.47],
      ['air',.582,.086,1.52,1.4], ['glove',.621,.081,1.46,-.87],
    ],
    r: [
      ['felt',.318,.114,.94,-.9], ['paper',.325,.061,1.38,-.5],
      ['felt',.489,.123,1.12,.48], ['stamp',.581,.16,.84,1.43], ['glass',.584,.049,1.39,1.51],
    ],
    q: [
      ['grunt',.351,.077,1.39,-1], ['glove',.454,.067,1.36,.08],
      ['stamp',.502,.148,.63,1], ['cork',.64,.113,.84,-1],
    ],
  },
  n: {
    // A hot pan rings under the sizzle. The landing gets a broad wet smack.
    p: [
      ['paper',.215,.103,.84,-1], ['glass',.315,.047,.83,-1],
      ['air',.362,.077,1.74,-.25], ['clap',.506,.154,.72,1], ['felt',.532,.114,1.33,1],
    ],
    n: [
      ['knock',.316,.142,1.49,-1], ['knock',.33,.101,1.72,-.83],
      ['knock',.49,.132,1.36,-1], ['knock',.508,.061,1.71,-.82],
      ['wood',.556,.116,.83,1], ['knock',.632,.108,.81,1.6], ['knock',.731,.088,1.77,-1],
    ],
    b: [
      ['paper',.324,.134,1.19,-1], ['glove',.336,.106,1.43,-.5],
      ['paper',.482,.129,1.14,-.1], ['air',.565,.111,1.6,1], ['air',.629,.078,1.83,1.27],
    ],
    r: [
      ['glass',.265,.073,1.193,-1,.009], ['glass',.391,.081,1.176,-1,.009],
      ['glass',.486,.079,1.213,-1,.009],
      ['air',.532,.093,1.7,.78], ['wood',.537,.102,.62,1],
      ['air',.619,.085,1.86,1.6], ['wood',.626,.082,.7,1.75],
      ['glass',.703,.053,1.185,-1,.009],
    ],
    q: [
      ...reeds(.254,.617,.036), ...reeds(.379,.695,.031),
      ...reeds(.497,.775,.034), ...reeds(.677,.617,.033),
    ],
  },
  b: {
    p: [
      ['knock',.437,.161,1.66,-.93], ['cork',.455,.132,1.58,-.76],
      ['knock',.577,.122,1.53,1.28], ['knock',.628,.102,1.71,1.57], ['knock',.656,.064,1.88,1.94],
    ],
    n: [
      ['felt',.281,.082,.83,-1], ['cork',.47,.155,.724,1],
      ['paper',.588,.131,1.03,.31], ['glove',.649,.074,1.39,-.3],
    ],
    b: [
      ['whisper',.313,.124,.89,-1.26], ['whisper',.422,.116,1.12,1.33],
      ['string',.508,.084,1.71,1.48], ['knock',.562,.073,1.18,1.65],
    ],
    r: [
      ['wood',.321,.156,1.09,-.79], ['wood',.48,.126,.87,-.64],
      ['knock',.54,.106,.88,1], ['knock',.6,.094,.97,1.39], ['knock',.66,.067,1.14,1.86],
    ],
    q: [
      ['paper',.36,.099,1.31,-1], ['chirp',.413,.074,1.29,1,.002],
      ['paper',.472,.076,1.66,-1], ['chirp',.519,.068,1.29,1.27,.002],
      ['chirp',.626,.056,1.29,1.72,.002], ['shutter',.647,.106,.94,-1],
    ],
  },
  r: {
    p: [
      ['paper',.323,.107,1.23,1], ['spring',.468,.062,1.68,1],
      ['skid',.581,.067,1.14,1.6], ['felt',.633,.081,1.38,1.83],
    ],
    n: [
      ['glass',.427,.074,.853,.38], ['hinge',.532,.057,.81,1],
      ['stamp',.641,.128,.76,1.33], ['glass',.684,.052,1.61,-1],
    ],
    b: [
      ['reverse',.302,.054,1.78,-1,.008], ['reverse',.446,.048,1.78,-1,.008],
      ['felt',.526,.11,1.45,.39], ['knock',.53,.091,1.19,.39], ['felt',.6,.119,1.28,1.6],
    ],
    r: [
      ['reel',.279,.128,1.031,.14], ['clap',.474,.114,1.78,-.63],
      ['ratchet',.484,.132,1.59,1], ['cork',.583,.103,1.38,1.7],
    ],
    // Quiet enough for the baby. The queen naps through the second note.
    q: [
      ['aria',.33,.049,1.27,1], ['whisper',.464,.116,1.24,-1],
      ['string',.557,.054,1.875,-1], ['string',.686,.047,1.5,-1],
    ],
  },
  q: {
    // Each new coat is heavier.
    p: [
      ['felt',.28,.094,1.36,1], ['felt',.411,.127,1.07,1],
      ['felt',.501,.148,.846,1], ['grunt',.583,.07,1.26,1.46], ['paper',.66,.065,1.51,-1],
    ],
    n: [
      ['ratchet',.252,.079,1.39,-1], ['string',.33,.058,1.5,.73],
      ['string',.457,.063,2,1.39], ['string',.592,.056,1.875,.73], ['wood',.644,.079,1.34,1.45],
    ],
    b: [
      ['whisper',.311,.142,1.12,1], ['wood',.482,.112,1.58,1],
      ['chirp',.566,.081,1.47,1], ['knock',.63,.129,1.51,.65],
    ],
    r: [
      ['knock',.24,.099,.93,1], ['reverse',.321,.056,1.069,1,.001],
      ['reverse',.463,.056,.898,1,.001], ['knock',.583,.114,.78,1],
    ],
    q: [
      ['felt',.31,.071,1.21,-.57], ['cork',.44,.142,1.18,1],
      ['cork',.551,.12,1.74,1], ['wood',.665,.153,1.19,.47], ['glove',.673,.064,1.67,-.58],
    ],
  },
  k: {
    p: [
      ['knock',.26,.122,1.12,1], ['knock',.37,.12,1.38,1], ['felt',.528,.138,.79,1],
      ['hum',.619,.055,.84,1.43],
    ],
    n: [
      ['glass',.251,.067,.71,.35], ['paper',.332,.109,1.74,1.78], ['paper',.396,.117,1.43,1.28],
      ['hum',.466,.084,1.53,1], ['knock',.55,.147,.72,1], ['wood',.609,.132,.81,1.51],
    ],
    b: [
      ['paper',.308,.101,1.16,.97], ['reverse',.436,.032,.94,.44],
      ['paper',.551,.124,1.69,1], ['cork',.638,.104,1.73,.9], ['knock',.742,.091,.92,-.8],
    ],
    r: [
      ['grunt',.315,.084,.91,-1], ['felt',.415,.091,.76,1], ['cork',.48,.199,.69,.57],
      ['paper',.588,.127,.829,1.34],
    ],
    q: [
      ['string',.283,.047,1.875,-1], ['spring',.45,.071,.978,1],
      ['felt',.55,.127,.971,1.4], ['stamp',.558,.099,.654,1.49],
      ['felt',.63,.118,.833,1.76], ['string',.643,.043,1.875,-1],
    ],
  },
}

export function scoreInterlude(s: Score, role: Role, victim: Victim, side: number): void {
  const part=sounds[role][victim]
  if(typeof part==='function')return part(s,side)
  for (const [sound, mark, gain, rate, actor, spread] of part) {
    const count = s.hits.length
    s.add(sound, mark, gain, rate, actor * side, spread)
    // Preserve the gesture mark for seeking and speed changes. The renderer
    // brings the sample in early by the length of its attack at this pitch.
    const hit = s.hits[count]
    const attack = lead[sound]
    if (hit && attack) hit.attack = attack / hit.rate
  }
}
