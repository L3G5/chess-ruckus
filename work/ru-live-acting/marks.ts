import type { Face, Gesture, Pose, Side } from '../choreography/model'
import { accent, arc, blink, emote, hand, opposite, ramp, wave } from '../choreography/motion'

// Positions are relative to the glove sockets. The far arm has room to sweep.
// The inner arm can reach towards the audience or rise above the shoulder.
type Arm = readonly [out: number, up: number, forward: number, turn: number, sign?: Gesture]
type Body = readonly [height: number, pitch: number, tilt: number]
type Look = readonly [turn: number, nod: number, tilt: number]
type Shape = readonly [Face, Body, Look, far: Arm, near: Arm]
const hip: Arm = [-.058, .004, .031, .62, 'fist']
const heart: Arm = [-.142, .075, .176, .895, 'fist']
const low: Arm = [.008, -.065, .065, -.63]
const present: Arm = [-.088, .084, .189, -1.12]
const ask: Arm = [.096, .124, .089, -1.16]
const chin: Arm = [-.149, .166, .194, .84, 'fist']
const flag: Arm = [.088, .361, .047, -.35]
const point: Arm = [.077, .252, .069, -.49, 'point']
const up: Arm = [-.021, .298, .094, -.31, 'point']
const down: Arm = [.066, -.017, .105, -2.35, 'point']
const grip: Arm = [-.088, .061, .171, -.25, 'fist']
const lens: Arm = [-.105, .257, .203, -.13, 'fist']
const guard: Arm = [-.053, .142, .149, -.16]
const ears: Arm = [.001, .263, .096, .05]
const shh: Arm = [-.159, .212, .211, .37, 'point']
const cradle: Arm = [-.114, .119, .172, -.94]
const pack: Arm = [-.07, -.014, .16, -.73, 'fist']
const proud: Body = [.105, -.089, 0]
const still: Body = [0, 0, 0]
const wide: Look = [-.615, -.029, .028]
const snooty: Look = [-.175, -.188, .126]
const shapes = {
  // Reading the partner
  ear:     ['oops', [.038,.057,-.044], [.092,-.076,-.18], ears, hip],
  lean:    ['neutral', [.025,.092,-.048], [.099,.027,-.145], hip, heart],
  stare:   ['shock', [.102,-.077,.052], wide, [.059,.122,.028,-.426], low],
  squint:  ['angry', [-.069,.081,-.035], [.082,.183,.059], chin, hip],
  gaze:    ['smile', [.071,-.034,-.035], [.116,-.238,-.094], heart, grip],
  doubt:   ['oops', [-.037,-.089,.046], [-.155,.056,.282], chin, hip],
  recoil:  ['shock', [.099,-.12,.136], [-.07,-.139,.093], [.115,.268,.096,-.746], guard],
  lost:    ['oops', [.039,.022,.03], [.021,-.16,-.101], ask, [-.06,.164,.104,-.681]],
  peek:    ['scared', [-.179,.028,.058], [.122,-.163,-.222], ears, guard],
  sniff:   ['angry', [-.067,.083,-.039], [.065,.091,-.216], shh, low],
  fold:    ['angry', [.035,-.075,.012], [.113,.092,.073], heart, [-.146,.055,.23,.81,'fist']],
  gasp:    ['shock', [.133,-.081,.041], [-.32,-.112,-.132], [-.141,.223,.199,.438],guard],
  down:    ['oops', [-.053,.134,-.01], [.04,.38,.082], low, hip],
  sky:     ['shock', [.074,-.178,.044], [-.087,-.341,.03], [.136,.198,.04,-.926],low],
  // Appeals and retreats
  deny:    ['scared', [-.057,-.113,.076], [-.113,.004,-.112], [.091,.206,.105,-.206],guard],
  please:  ['scared', [-.026,.062,-.067], [.121,-.16,-.071], cradle, cradle],
  whisper: ['oops', [.026,.073,-.057], [.11,-.031,-.095], [-.102,.224,.185,.275],hip],
  hush:    ['scared', [-.109,.061,-.047], [.079,.046,.166], shh, guard],
  flail:   ['scared', [.046,-.058,.061], [-.171,-.05,.07], flag, guard],
  flee:    ['scared', [-.098,.097,.107], [-.424,-.084,.121], [.118,.137,.061,-.832],heart],
  tug:     ['angry', [.057,-.116,.137], [.08,.092,-.16], grip, grip],
  clutch:  ['scared', [-.095,-.077,.069], [.111,-.087,.112], heart, heart],
  duck:    ['scared', [-.254,.091,.068], [.136,-.205,-.147], ears,ears],
  slump:   ['sad', [-.158,.118,.108], [-.336,.252,.154],low, low],
  cry:     ['sad', [-.121,.079,.069], [-.273,.145,.211],lens,low],
  small:   ['oops', [-.172,.024,.098], [-.314,.009,.157],grip,grip],
  nope:    ['angry', [.019,-.047,.066], [.038,.082,-.114], [.056,.238,.116,-.271,'point'],hip],
  // Playing to the room
  star:    ['smug', proud, snooty, [.137,.335,.075,-.965], heart],
  strut:   ['smug', [.109,-.127,.067], [-.362,-.131,.067], hip,hip],
  vow:     ['smile', proud, [.039,-.077,.038],flag,heart],
  tease:   ['smug', [-.032,.058,.038], [.139,.052,-.193], point, hip],
  laugh:   ['smile', [.031,-.11,.052], [-.076,-.212,.126], heart,pack],
  grin:    ['smile', [.045,-.049,-.023], [-.584,-.013,-.176], hip,present],
  wave:    ['smile', [.067,-.05,.085], [-.394,-.084,.093], flag,hip],
  curtsey: ['smile', [-.181,.144,-.044], [.028,.127,.064], [.161,.037,.052,-1.115],heart],
  bounce:  ['smile', [.113,-.083,.053], [-.051,-.167,.131],flag,[-.041,.249,.067,-.15,'fist']],
  clap:    ['smile', [.049,.051,-.037], [.052,-.062,.03],cradle,cradle],
  aside:   ['smug', [-.022,-.017,.057], [-.725,.049,.035],low,hip],
  single:  ['smug', [.104,-.072,-.018], [.034,-.114,.097],point,hip],
  shrug:   ['oops', [-.09,-.031,.044], [-.114,.015,.233],ask,present],
  quiz:    ['oops', [.065,.037,-.013], [.098,.049,.136],ask,heart],
  offer:   ['smile', [-.037,.071,-.038], [.055,.078,-.091],heart,present],
  scold:   ['angry', [.046,.096,-.027], [.08,.084,-.072],point,hip],
  call:    ['shock', [.057,.086,.06], [-.287,-.126,-.15], [.006,.249,.166,.364],guard],
  wait:    ['angry', still, [.106,.079,.06], [.059,.269,.073,-.123],hip],
  // Mimed objects and spatial decisions
  pillow:  ['smile', [-.138,.074,.152], [-.307,.112,.351], [-.086,.193,.179,-.961],heart],
  camera:  ['smile', [.022,.051,-.021], [.058,.075,-.036],lens,lens],
  hunt:    ['oops', [.048,.073,.016], [-.137,.075,.089], [-.053,.386,.115,1.041],hip],
  count:   ['smug', [.022,.051,.031], [-.412,.175,.071],ask,[-.139,.111,.185,.968,'point']],
  measure: ['neutral', [.055,.021,-.027], [.097,-.068,-.024],[-.021,.474,.061,1.19],hip],
  floor:   ['angry', [-.067,.126,.041], [-.092,.282,.089],down,hip],
  kick:    ['smug', [.108,-.115,.14], [.003,.182,.109], [.153,.053,.021,-.952],heart],
  push:    ['angry', [-.083,.115,-.054], [.121,.032,.059],guard,guard],
  catch:   ['shock', [-.124,-.056,.033], [.088,-.236,.052], [.131,.221,.107,-.931],present],
  heave:   ['scared', [-.202,.128,.058], [.063,.172,-.154],pack,pack],
  lift:    ['smile', [.108,-.096,.023], [-.02,-.217,.035], [.045,.308,.078,-.931],[-.067,.271,.101,-.925]],
  run:     ['scared', [.051,.177,.051], [-.18,-.095,.149], [.085,.204,.01,-.179,'fist'],pack],
  two:     ['smug', [.097,-.063,.067], [-.225,-.121,.024], [.111,.303,.05,-.662,'point'],up],
  pack:    ['oops', [-.074,.131,-.017], [-.238,.223,.073],pack,grip],
  pour:    ['neutral', [.025,.014,.022], [-.232,.154,.078], [-.027,.174,.167,.912,'fist'],present],
  mug:     ['smug', [.024,-.094,.031], [-.305,-.077,.012],chin,hip],
  drum:    ['angry', [-.037,.131,.034], [-.316,.173,.103],grip,grip],
  stretch: ['smile', [.157,-.013,.031], [.045,-.215,.082], flag,[-.043,.369,.074,-.024]],
  hug:     ['smile', [.042,.087,-.048], [.049,-.066,-.046], [.167,.159,.096,-1.216],[-.119,.159,.126,-.872]],
  tip:     ['smug', [.027,.039,-.041], [.04,.082,-.112], [-.079,.374,.126,.522,'fist'],low],
  sneeze:  ['shock', [-.116,.123,.064], [-.324,.159,.101],chin,low],
  bite:    ['angry', [-.028,.072,-.06], [.037,.043,.082], [.064,.176,.079,-.413,'fist'],grip],
  shield:  ['scared', [-.063,-.073,.134], [.009,.019,.17], lens,guard],
  ring:    ['smile', [.016,.017,.009], [-.286,.103,-.082], [-.079,.214,.181,.58,'point'],present],
  finger:  ['smug', [.073,-.061,.073], [.052,-.07,.087], [.094,.283,.027,-.261,'rude'],hip],
} as const satisfies Record<string,Shape>

export type Mark = keyof typeof shapes

/** Enter a silhouette, play its small action, then hold the resulting picture. */
export function play(p: Pose, s: Side, key: Mark, v: number, weight: number) {
  if (!weight) return
  const o = opposite(s)
  const w = weight
  const [face, [height, pitch, tilt], [turn, nod, cant], far, near]: Shape = shapes[key]
  emote(p, face, w)
  p.stretch += w * height
  p.pitch += w * pitch
  p.roll += w * tilt * s
  p.headPitch += w * nod
  p.headYaw += w * turn * s
  p.headRoll += w * cant * s
  hand(p,o,w,far[0],far[1],far[2],far[3],far[4] ?? 'open')
  hand(p,s,w,near[0],near[1],near[2],near[3],near[4] ?? 'open')

  const a = accent(v,.04,.162,.29)
  const b = accent(v,.212,.325,.453)
  const c = accent(v,.336,.44,.536)
  const tap = a + .7 * c
  const sway = wave(v,3.85,.125) * (1-ramp(v,.32,.536))
  const air = (h:number) => {
    const leap = arc(v,.086,.403)
    p.lift += w * h * leap
    p.stretch += w * (.015 * leap - .141 * accent(v,.314,.416,.523))
    p.headPitch += w * (.119 * c - .08 * leap)
  }
  switch (key) {
    case 'pillow': blink(p,w); break
    case 'cry': case 'sniff': case 'sneeze':
      p.headPitch += w * (.163 * b - .116 * a)
      hand(p,o,w * tap,.054,.031,.027,.261)
      blink(p,w * b)
      break
    case 'camera':
      blink(p,w * b)
      hand(p,o,w * b,0,-.058,.027,.116)
      p.headPitch += w * .081 * b
      break
    case 'hunt': case 'lost': case 'two': case 'flee':
      p.headYaw += w * s * (.295 * a - .682 * b + .188 * c)
      p.yaw -= w * s * .294 * b
      break
    case 'down': case 'floor': case 'measure':
      p.headPitch += w * .161 * (b-a)
      hand(p,o,w*tap,.029,.061,0,.174)
      break
    case 'push': case 'tug': case 'heave':
      p.pitch += w * (key==='push' ? -.09 : .151) * tap
      p.stretch -= w * .041 * b
      break
    case 'recoil': air(.099); break
    case 'bounce': air(.168); break
    case 'kick': air(.121); p.roll += w * s * .088 * b; break
    case 'run': case 'pack': case 'drum': case 'flail':
      p.roll += w * s * .081 * sway
      hand(p,s,w*sway,.006,.104,.041,.314)
      hand(p,o,-w*sway,.008,.101,.044,.418)
      break
    case 'deny': case 'nope':
      p.headYaw += w * s * .307 * sway
      hand(p,o,w*sway,.049,0,0,.461)
      break
    case 'wave': case 'call': case 'scold':
      hand(p,o,w*sway,.042,.041,.04,.409)
      p.headRoll += w * s * .061 * b
      break
    case 'laugh':
      p.stretch += w * .063 * sway
      p.headPitch += w * .138 * sway
      blink(p,w * (a+c))
      break
    case 'clap':
      for (const h of [s,o]) hand(p,h,w*(a+c),-.082,.026,.01,.177)
      p.stretch += w * .062 * tap
      break
    case 'count': case 'ring':
      hand(p,s,w*tap,-.029,-.074,.028,.412)
      p.headPitch += w * .115 * tap
      break
    case 'pour': case 'tip': case 'mug':
      hand(p,o,w*b,.057,.091,.008,.474)
      p.headPitch -= w * .167 * b
      break
    case 'finger':
      hand(p,o,w*b,.047,.116,.041,.165)
      p.stretch += w * .048 * b
      break
    case 'bite':
      p.headPitch += w * (.201 * b - .139 * a)
      p.stretch += w * (.083 * a - .105 * b)
      break
    case 'peek': case 'duck': case 'curtsey': case 'slump':
      blink(p,w * a)
      p.stretch += w * .085 * a
      break
    default:
      p.headRoll += w * s * (.054 * b - .023 * a)
      p.stretch += w * .034 * tap
  }
}
