import type { anecdotes } from '../anekdot'
import type { Cue, Delivery } from './index'

type Book = {
  [S in typeof anecdotes[number] as S['id']]:
    [readonly Delivery[] & { length: S['lines']['length'] }, ...Cue[]]
}
const L = -.32, R = .32

// The hand strikes first. A rib of the radiator answers and goes on ringing.
function pipe(t: number, pitch: number, gain = 1): Cue[] {
  return [[t,'knock',.164 * gain,.8,-.52], [t+.012,'glass',.092 * gain,pitch,-.54]]
}

// Follow the minute hands in ru-sketch-props/rhythm. The other dial starts
// from zero. The plunger itself is the one sound in the middle of the stage.
function clock(): Cue[] {
  const cues: Cue[] = [[2.461,'shutter',.174,.92,0]]
  for (const [from, to, x] of [[0,2.461,-.38],[2.461,5,.38]]) {
    for (let i = 1; from + i / 4.26 < to; i++)
      cues.push([from+i/4.26,'knock',i%2 ? .091 : .073,i%2 ? 1.77 : 1.32,x])
  }
  return cues
}

// Two bars in D. On the second attempt the orchestra takes the direction
// literally and plays beat two twice. The dancers get the rest of the bar.
function dance(): Cue[] {
  const cues: Cue[] = []
  for (const first of [1.199,4.215]) {
    cues.push([first,'string',.13,.5,-.1], [first,'wood',.094,.93,.1])
    const second = first < 2 ? 1.431 : 4.463
    cues.push([second,'string',.093,1.25,L], [second,'string',.08,1.5,R])
  }
  cues.push([1.663,'string',.09,1.875,.53], [1.663,'air',.115,1.2,R],
    [1.847,'knock',.163,1.06,.5], [4.711,'string',.093,1.25,L],
    [4.711,'string',.08,1.5,R], [4.864,'glove',.124,1.34,.06])
  return cues
}

function needles(): Cue[] {
  const cues: Cue[] = []
  // Needle tips cross when the wrists are level. Stop for the question.
  for (let i = 1; i <= 23; i++) {
    const t = i / (2 * 2.872)
    if (t < 2.09 || t > 3.24)
      cues.push([t,'knock',i%2 ? .074 : .053,i%2 ? 1.91 : 1.67,L])
  }
  return cues
}

export const sketches = {
  'just-asking': [
    ['pair','tell','flat','call'],
    [.138,'wood',.127,1.04,.51], [.351,'air',.125,.88,.1],
    [.61,'wood',.205,.94,R], [.647,'knock',.113,1.34,R], [3.58,'felt',.081,.96,L],
  ],
  'office-hours': [
    ['tell','pair','snap','call','flat'],
    [.16,'paper',.111,1.25,L], [.573,'stamp',.223,.89,L], [.581,'wood',.137,1.22,L],
    [2.46,'stamp',.252,.89,L], [2.468,'wood',.147,1.19,L], [4.417,'paper',.128,.75,-.18],
  ],
  'solemn-oath': [
    ['soft','pair','tell','flat'],
    [1.091,'glove',.084,1.32,R], [2.25,'felt',.093,.89,.04],
  ],
  'quiet-hours': [
    ['call','tell','after','wait'],
    ...pipe(2.167,.584), ...pipe(2.395,.584), ...pipe(2.623,.584),
    ...pipe(3.226,.493,.83),
  ],
  'summer-guest': [
    ['ask','tell','ask','pair'],
    [1.35,'glass',.083,.78,R], [1.471,'cork',.083,.71,R],
    [1.605,'cork',.098,.86,R], [3.89,'felt',.107,.83,R], [3.892,'glass',.061,.861,R],
  ],
  'lights-out': [
    ['soft','flat','ask','snap','soft'],
    ...clock(), [2.808,'wood',.128,.83,R],
  ],
  'anybody-home': [
    ['soft','pair','tell','wait'],
    [2.36,'hum',.09,1.26,L], [2.559,'yap',.154,.92,L],
    [2.88,'glass',.147,1.16,-.65], [2.949,'glass',.066,1.49,-.61],
  ],
  'to-let': [
    ['ask','tell','pair','flat'],
    [1.34,'ratchet',.086,1.75,R], [1.723,'knock',.152,.87,-.09],
    [2.056,'glove',.089,1.16,L], [3.535,'hinge',.055,.84,.02],
  ],
  'lower-bunk': [
    ['tell','pair','ask','call'],
    [.42,'wood',.142,.7,L], [1.176,'knock',.113,1.51,R],
    [3.567,'string',.091,1.875,R], [3.822,'string',.096,.9375,L],
  ],
  'curtain-call': [
    ['tell','ask','call','snap','flat'],
    [.676,'felt',.096,1.12,L], [2.374,'felt',.103,1.04,-.47], [2.765,'felt',.087,1.3,-.08],
    [3.036,'wood',.133,.93,R],
    // The audience of one runs out of enthusiasm.
    [3.304,'clap',.165,1.1,R], [3.661,'clap',.147,.94,R], [4.018,'clap',.094,.86,R],
  ],
  'pay-talk': [
    ['pair','flat','call','wait'],
    [1.387,'wood',.124,1.26,R], [1.633,'shutter',.102,.79,.5],
    [2.091,'skid',.071,1.16,.12], [3.291,'glove',.091,1.45,.19],
  ],
  'moving-day': [
    ['ask','pair','tell','call'],
    [2.129,'felt',.112,.79,0], [2.471,'hinge',.073,.64,0],
    [3.446,'stamp',.258,.71,R], [3.452,'wood',.19,.84,.25], [3.587,'skid',.055,.84,.17],
    [3.654,'knock',.135,.71,R], [3.894,'knock',.085,1.05,.16],
  ],
  'after-dinner': [
    ['ask','pair','tell'],
    [.51,'paper',.104,.82,L], [2.345,'paper',.113,.95,L], [2.551,'air',.098,1.15,0],
    [2.78,'felt',.151,.76,R], [2.78,'stamp',.139,1.2,R], [2.93,'cork',.075,1.56,R],
  ],
  'roof-leak': [
    ['ask','flat','tell','pair','ask','flat'],
    [.723,'cork',.127,1.53,L], [.739,'glass',.052,1.12,L],
    [3.46,'air',.081,1.39,R], [3.679,'wood',.155,.77,R],
    [5.51,'cork',.166,1.24,L], [5.527,'glass',.072,.96,L],
  ],
  'pastry-case': [
    ['pair','ask','flat','soft','ask'],
    [1.491,'glove',.078,1.58,R], [2.38,'air',.115,1.27,-.06], [2.6,'wood',.197,1.02,L],
    [2.635,'knock',.132,1.26,L], [4.314,'glass',.067,.92,L], [4.858,'paper',.074,1.32,.1],
  ],
  'pas-de-deux': [
    ['tell','snap','call','flat','tell'],
    ...dance(),
  ],
  'counting-pawns': [
    ['soft','pair','flat','ask','tell'],
    [1.819,'wood',.086,1.51,.08], [1.978,'wood',.102,1.38,.19], [2.137,'wood',.092,1.44,.29],
    [4.54,'air',.104,1.173,L], [4.728,'wood',.23,.86,L], [4.765,'knock',.125,1.07,L],
  ],
  'anonymous': [
    ['pair','tell','snap','ask','call'],
    [.547,'paper',.118,.81,R], [1.033,'paper',.085,1.39,R],
    [4.479,'paper',.148,.81,R], [4.695,'paper',.099,1.58,.45],
  ],
  'fork': [
    ['pair','call','ask','soft'],
    [.273,'string',.079,.75,-.57], [.279,'string',.083,1.0625,-.14],
    [2.341,'string',.087,1,L], [2.426,'string',.073,1.25,L], [2.511,'string',.084,1.5,L],
    [3.732,'glove',.076,1.19,-.13],
  ],
  'kitchen-duty': [
    ['ask','tell','call','soft'],
    [.18,'felt',.123,.8,.49], [.424,'glass',.045,1.56,.49],
    [.58,'felt',.124,.9,.17], [.824,'glass',.043,1.74,.17],
    [.96,'felt',.117,.76,.43], [1.383,'knock',.117,.71,R],
  ],
  'monument': [
    ['pair','ask','flat','ask','call'],
    [.94,'paper',.095,1.1,R], [1.426,'paper',.09,1.72,R], [2.564,'paper',.116,1.64,R],
    [2.848,'paper',.073,1.85,R], [4.671,'stamp',.18,.67,0], [4.673,'glass',.071,.656,0],
  ],
  'screen-test': [
    ['tell','ask','flat','soft'],
    [.641,'clap',.15,1.22,L], [.641,'knock',.176,.98,L],
    [3.877,'clap',.093,1.08,L], [3.877,'knock',.135,.95,L],
  ],
  'farewell': [
    ['soft','ask','soft','tell'],
    [.521,'felt',.07,.89,L], [1.255,'string',.071,1.5,R],
    [3.645,'string',.082,1.25,.18], [3.855,'string',.094,1,-.133],
  ],
  'eye-test': [
    ['pair','snap','tell','soft','wait','flat'],
    [.809,'cork',.106,1.39,.43], [2.719,'cork',.106,.96,.21], [5.615,'felt',.084,.82,L],
  ],
  'work-party': [
    ['tell','call','flat'],
    [1.216,'felt',.078,1.34,R],
    // Four separate steel blades arrive, followed by one overloaded knight.
    [2.121,'glass',.062,.7,-.22], [2.197,'glass',.065,.84,-.11],
    [2.278,'glass',.068,.93,.02], [2.355,'glass',.078,.77,.14],
    [2.531,'stamp',.239,.72,R], [2.532,'ratchet',.102,.88,R],
  ],
  'market-day': [
    ['ask','tell','snap','call','after','flat'],
    [3.062,'clap',.147,.97,0], [3.38,'glove',.094,1.22,.03],
    // The greenhouse is off left. Its last tomato crosses the stage twice.
    [4.218,'wood',.166,.88,-.63], [4.218,'glass',.133,.779,-.61],
    [4.236,'paper',.115,.84,-.59], [4.256,'glass',.096,1.04,-.69],
    [4.274,'reel',.096,1.24,-.52], [4.314,'glass',.087,1.43,-.49],
    [4.536,'cork',.147,.78,-.28], [5.071,'cork',.093,.85,.17], [5.832,'cork',.079,.74,L],
  ],
  'short-or-long': [
    ['ask','pair','pair','call'],
    [2.238,'glove',.078,1.08,L], [2.397,'wood',.169,.88,R],
    [2.697,'glove',.096,.92,L], [2.876,'wood',.206,.88,R], [2.911,'stamp',.149,.74,L],
  ],
  'knitting': [
    ['tell','pair','ask','tell','flat'],
    ...needles(), [4.365,'felt',.124,.74,L], [4.61,'air',.116,.92,.05], [4.714,'felt',.134,.84,R],
  ],
} satisfies Book
