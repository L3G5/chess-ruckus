import type { Face, Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, hand, opposite, ramp, wave } from '../choreography/motion'
import type { Actor, Sketch } from './gestures'
import { carry, doze, glance, jump, place, wilt } from './business'

/** One unit of t is one line, including the listener's half of that line.
 * s is the inside arm, o the arm facing the wing. "first" selects actor 0.
 * The two expressions are the final picture in performer order. */
type Mark = (p: Pose, s: Side, o: Side, t: number, first: boolean) => void
type Routine = [Face, Face, Mark]

const scenes: Record<Sketch['id'], Routine> = {
  'just-asking': ['shock', 'smug', (p, s, o, t, first) => {
    if (first) {
      // Follow the intruder overhead, then prepare an objection. Lose it.
      const duck = accent(t, .09, .351, .629)
      p.headPitch -= .386 * duck
      p.stretch -= .175 * duck
      const object = beat(t, 3.11, 3.36, 3.54, 3.89)
      place(p, o, object, .048, .273, .077, -.213, 'point')
      wilt(p, s, t, 3.58)
    } else {
      const over = jump(p, t, .138, .61, .275)
      p.roll += s * .145 * over
      carry(p, over, .19, .046, .063)
      place(p, o, beat(t, .835, 1.11, 2.42, 2.87), .047, .325, .074, -.12, 'point')
      const call = ramp(t, 3.18, 3.576)
      p.yaw -= s * .536 * call
      glance(p, s, .93 * call)
      place(p, o, call, .117, .306, .112, -.774)
    }
  }],
  'office-hours': ['angry', 'oops', (p, s, o, t, first) => {
    if (first) {
      const file = beat(t, .012, .249, 4.15, 4.548)
      const stamp = accent(t, .472, .573, .741) + accent(t, 2.32, 2.46, 2.648)
      place(p, s, file, -.094, .034, .167, -.931)
      place(p, o, file, -.102, .195 - .163 * stamp, .145, .692, 'fist')
      p.headPitch += .219 * stamp
      // Change offices by passing the file to the other hand.
      const switchHands = ramp(t, 4.26, 4.566)
      place(p, o, switchHands, -.085, .035, .154, -.8)
      place(p, s, switchHands, -.036, .242, .075, -.03, 'point')
      p.stretch += .089 * switchHands
      p.headPitch -= .176 * switchHands
    } else {
      p.headYaw -= s * .472 * accent(t, 1.27, 1.565, 1.987)
      place(p, s, beat(t, 3.031, 3.168, 3.43, 4.051), -.112, .223, .123, -.944, 'point')
      wilt(p, s, t, 4.599)
    }
  }],
  'solemn-oath': ['scared', 'smug', (p, s, o, t, first) => {
    const floor = beat(t, 1.743, 2.25, 2.813, 3.293)
    p.headPitch += .315 * floor
    if (first) {
      place(p, o, beat(t, .124, .265, .739, 1.056), -.158, .177, .217, .1, 'point')
      place(p, o, floor, .054, -.038, .163, -2.229, 'point')
      const regret = ramp(t, 3.539, 3.852)
      p.headYaw -= s * .518 * regret
      place(p, o, regret, -.153, .155, .192, .541)
      p.stretch -= .13 * regret
    } else {
      // The raised hand never quite comes down, even during the admission.
      const vow = beat(t, .876, 1.183, 2.527, 3.719)
      place(p, o, vow, .084, .329, .088, -.171)
      place(p, s, vow, -.135, .084, .136, .894, 'fist')
      const guilty = ramp(t, 3.111, 3.702)
      p.headRoll += s * .174 * guilty
      glance(p, s, guilty)
      place(p, o, guilty, .139, .091, .044, -1.245)
    }
  }],
  'quiet-hours': ['oops', 'angry', (p, s, o, t, first) => {
    // Three knocks. The conductor steals the rhythm, then scolds the late entry.
    const knocks = [2.167, 2.395, 2.623].reduce((a, k) => a + accent(t, k - .108, k, k + .108), 0)
    const music = beat(t, 1.897, 2.115, 2.69, 3.097)
    if (first) {
      place(p, o, music, .112, .279 - .197 * knocks, .056, -.394, 'fist')
      p.pitch += .073 * knocks
      const late = accent(t, 3.112, 3.226, 3.453)
      place(p, o, late, .077, .062, .077, -.67, 'fist')
      wilt(p, s, t, 3.633)
    } else {
      const conducting = beat(t, 1.197, 1.53, 2.81, 3.27)
      place(p, o, conducting, .156, .296 - .193 * knocks, .086, -.536, 'point')
      place(p, s, conducting, -.059, .09 + .116 * knocks, .114, -.78)
      p.headPitch += .132 * knocks
      p.roll += s * .082 * conducting * wave(t, 1.5)
      const glare = ramp(t, 3.448, 3.741)
      glance(p, s, 1.362 * glare, -.177)
      place(p, o, glare, .136, .334, .095, -.485, 'point')
    }
  }],
  'summer-guest': ['shock', 'smile', (p, s, o, t, first) => {
    if (first) {
      p.headRoll += s * .201 * accent(t, .29, .858, 1.681)
      p.stretch += .092 * ramp(t, 3.279, 3.617)
      glance(p, s, ramp(t, 3.461, 3.879), .084)
    } else {
      const drink = beat(t, 1.036, 1.351, 1.612, 1.959)
      place(p, o, drink, -.164, .114, .204, .599, 'fist')
      p.headPitch -= .254 * drink
      blink(p, accent(t, 1.292, 1.531, 1.776))
      // A wistful glance over the shoulder. Settle in for one more summer.
      const back = beat(t, 2.55, 2.987, 3.354, 3.734)
      p.yaw -= s * .298 * back
      glance(p, s, 1.263 * back)
      const stay = ramp(t, 3.56, 3.912)
      p.stretch -= .152 * stay
      p.headRoll -= s * .155 * stay
      carry(p, stay, -.041, -.101, .176, .631)
    }
  }],
  'lights-out': ['smile', 'angry', (p, s, o, t, first) => {
    const switchClock = ramp(t, 2.403, 2.522)
    const tick = wave(t - 2.461, 2.13) * (first ? 1 - switchClock : switchClock)
    p.headRoll += s * .184 * tick
    p.roll -= s * .065 * tick
    if (first) {
      const press = beat(t, 2.061, 2.422, 2.558, 2.892)
      const raised = beat(t, 1.91, 2.188, 2.612, 2.866)
      place(p, s, raised, -.075, .206 - .245 * press, .159, -.909, 'point')
      p.pitch += .121 * press
      doze(p, s, ramp(t, 3.774, 4.507))
    } else {
      doze(p, s, 1 - switchClock)
      jump(p, t, 2.529, 2.808, .142)
      const glare = ramp(t, 3.376, 4.319)
      p.headYaw += s * .292 * glare
      place(p, o, glare, .067, .162, .049, .243, 'fist')
    }
  }],
  'anybody-home': ['smug', 'shock', (p, s, o, t, first) => {
    const shout = accent(t, 2.298, 2.559, 2.729)
    const hear = ramp(t, 2.666, 2.953)
    // They share one point off to the first actor's side.
    p.headYaw += s * (first ? -.965 : .333) * hear
    p.headRoll += s * (first ? .323 : -.218) * hear
    p.stretch += .093 * hear
    place(p, o, hear, .034, .264, .056, .128)
    if (first) {
      p.pitch += .125 * shout
      place(p, o, shout, -.044, .217, .171, -.19)
      p.stretch += .134 * shout
      p.headPitch -= .212 * shout
      p.headYaw += s * .471 * ramp(t, 3.482, 3.911)
    } else {
      p.headYaw += s * .243 * accent(t, .966, 1.433, 1.872)
      p.stretch -= .148 * shout
      blink(p, shout)
      emote(p, 'shock', hear)
    }
  }],
  'to-let': ['smug', 'smile', (p, s, o, t, first) => {
    const diagonal = ramp(t, 3.21, 3.668)
    if (first) {
      // A tenant is blocking the entrance. Try leaning round the door instead.
      const blocked = accent(t, 1.323, 1.723, 2.191)
      p.pitch += .136 * blocked - .122 * accent(t, 1.697, 2.056, 2.417)
      p.roll -= s * .179 * diagonal
      p.headRoll += s * .31 * diagonal
      p.headPitch += .168 * diagonal
      place(p, s, diagonal, -.031, .105, .106, .479, 'fist')
    } else {
      const grand = beat(t, 1.033, 1.372, 1.69, 2.146)
      place(p, o, grand, .198, .164, .077, -.98)
      const sweep = beat(t, 2.897, 3.236, 3.923, 4.212)
      place(p, o, sweep, -.07 + .19 * diagonal, .316 - .275 * diagonal, .144, -1.813, 'point')
      glance(p, s, .898 * diagonal, .196)
    }
  }],
  'lower-bunk': ['oops', 'smug', (p, s, o, t, first) => {
    if (first) {
      const low = beat(t, .143, .42, 1.161, 1.466)
      place(p, o, low, .108, -.036, .105, -2.184, 'point')
      p.headPitch += .146 * low
      const eyeLevel = ramp(t, 3.398, 3.822)
      p.stretch -= .142 * eyeLevel
      p.headPitch -= .188 * eyeLevel
    } else {
      const high = beat(t, .725, 1.176, 2.218, 2.724)
      place(p, o, high, .054, .337, .041, -.29, 'point')
      p.headPitch -= .151 * high
      const queen = ramp(t, 3.122, 3.567)
      p.headPitch += .08 * queen
      p.stretch += .144 * queen
      hand(p, o, queen, .103, .153, .081, -.902, 'open')
      hand(p, s, queen, -.061, .106, .094, -.752, 'open')
    }
  }],
  'curtain-call': ['sad', 'oops', (p, s, o, t, first) => {
    if (first) {
      const encore = accent(t, 1.939, 2.153, 2.361) + accent(t, 2.372, 2.527, 2.747)
      p.pitch += .233 * encore
      p.headPitch += .251 * encore
      p.stretch -= .184 * encore
      place(p, o, encore, .117, .103, .081, -1.03)
      place(p, s, encore, -.168, .039, .138, .761)
      wilt(p, s, t, 4.341)
    } else {
      const clap = beat(t, 2.563, 2.957, 4.116, 4.704)
      const palms = .5 + .5 * wave(Math.min(4.173, t), 2.8)
      place(p, s, clap, -.082 - .127 * palms, .158, .234, .162)
      place(p, o, clap, -.082 - .127 * palms, .158, .234, .162)
      p.stretch += .117 * clap
      jump(p, t, 2.737, 3.036, .129)
      glance(p, s, ramp(t, 4.252, 4.657))
      blink(p, accent(t, 4.347, 4.436, 4.564))
    }
  }],
  'pay-talk': ['scared', 'smug', (p, s, o, t, first) => {
    if (first) {
      const lunge = beat(t, 1.772, 2.091, 2.726, 3.31)
      p.roll -= s * .111 * lunge
      p.pitch += .061 * lunge
      place(p, s, lunge, -.129, .194, .192, -.78)
      place(p, o, lunge, -.104, .194, .211, .8)
      wilt(p, s, t, 3.45)
    } else {
      const leave = beat(t, 1.057, 1.661, 2.132, 2.929)
      p.yaw -= s * .823 * leave
      glance(p, s, 1.054 * leave)
      hand(p, o, leave, .069, .176, .056, .064, 'open')
      const palm = ramp(t, 2.795, 3.291)
      place(p, s, palm, -.061, .093, .22, -1.144)
      p.headRoll -= s * .217 * palm
      p.stretch += .107 * palm
    }
  }],
  'moving-day': ['scared', 'smile', (p, s, o, t, first) => {
    const wardrobe = beat(t, 1.749, 2.163, first ? 4 : 2.79, first ? 4.5 : 3.191)
    const down = accent(t, 1.787, 2.129, 2.465)
    const lift = ramp(t, 2.144, 2.637)
    carry(p, wardrobe, -.038 + .217 * lift, -.112, .124, -.42)
    p.stretch -= .175 * down
    p.stretch += .067 * lift * wardrobe
    p.pitch += .11 * down
    if (first) {
      const heavy = ramp(t, 3.068, 3.428)
      p.stretch -= .24 * heavy
      p.roll += s * .112 * heavy
      p.headPitch -= .18 * heavy
      p.headYaw -= s * .26 * heavy
    } else {
      p.headPitch -= .195 * accent(t, 1.021, 1.463, 1.964)
      const nextDoor = ramp(t, 2.947, 3.258)
      glance(p, s, 1.417 * nextDoor, -.246)
      place(p, o, nextDoor, .192, .258, .076, -.873, 'point')
    }
  }],
  'after-dinner': ['smug', 'sad', (p, s, o, t, first) => {
    const out = beat(t, 2.117, 2.315, 2.397, 2.662)
    const back = ramp(t, 2.511, 2.781)
    if (first) {
      const map = ramp(t, 2.041, 2.205)
      place(p, o, map, .035 + .114 * out, .154, .126, -.25 - 1.03 * out + .946 * back, 'point')
      place(p, s, map, -.054, .049, .097, -.529)
      p.headYaw -= s * .324 * out
    } else {
      // Trace the exact route a fraction after the finger.
      p.headYaw += s * .263 * out
      glance(p, s, back, .24)
      p.stretch -= .139 * back
    }
  }],
  'roof-leak': ['scared', 'angry', (p, s, o, t, first) => {
    const sky = beat(t, .072, .475, 1.418, 2.106) + ramp(t, 4.744, 5.259)
    p.headPitch -= .404 * sky
    if (first) {
      const drip = accent(t, .565, .723, .931) + accent(t, 5.383, 5.51, 5.771)
      p.stretch -= .175 * drip
      blink(p, drip)
      p.headPitch += .191 * drip
      place(p, o, sky, -.082, .414, .168, .992)
      p.headPitch -= .204 * accent(t, 3.062, 3.469, 3.894)
    } else {
      const dash = jump(p, t, 3.266, 3.679, .166)
      p.headPitch -= .225 * dash
      const crown = ramp(t, 4.863, 5.117)
      place(p, o, crown, -.057, .403, .081, .669, 'point')
      place(p, s, crown, -.071, .394, .092, .679, 'point')
    }
  }],
  'pastry-case': ['oops', 'smug', (p, s, o, t, first) => {
    if (first) {
      const leap = jump(p, t, 2.162, 2.6, .251)
      place(p, o, leap, .123, .302, .095, -.322)
      place(p, s, leap, -.035, .152, .076, -.899)
      const cake = ramp(t, 3.912, 4.183)
      carry(p, cake, .051, -.112, .22, -.954)
      p.stretch -= .132 * cake
      p.headPitch += .151 * cake
      glance(p, s, ramp(t, 4.49, 4.866))
    } else {
      const measure = beat(t, 1.184, 1.491, 2.593, 2.919)
      place(p, o, measure, .146, .107, .121, -1.392)
      p.headPitch -= .261 * accent(t, 2.111, 2.379, 2.784)
      const slice = ramp(t, 4.506, 4.891)
      place(p, s, slice, -.106, .031, .154, -.812)
      p.headPitch += .228 * slice
    }
  }],
  'pas-de-deux': ['smile', 'oops', (p, s, o, t, first) => {
    const dance = beat(t, .794, 1.087, 1.591, 1.896) + ramp(t, 4.005, 4.152)
    const one = accent(t, 1.054, 1.199, 1.314) + accent(t, 4.045, 4.215, 4.346)
    const two = accent(t, 1.321, 1.431, 1.569) + accent(t, 4.346, 4.463, 4.574)
    const three = beat(t, 1.55, 1.798, 2.246, 2.785)
    const catchHer = ramp(t, 4.612, 4.864)
    p.roll += s * (.082 * one - .084 * two)
    p.stretch += .089 * one - .067 * two
    place(p, o, dance, .137, .205 + .117 * one, .086, -.719)
    place(p, s, dance, -.128, .171, .127, -.34)
    if (first) {
      p.roll -= s * .188 * three
      p.stretch -= .172 * three
      p.headRoll += s * .327 * three
      place(p, o, three, .173, .366, .05, -.39)
      place(p, s, three, -.063, -.102, .045, -.45)
      p.roll -= s * .09 * catchHer
      p.headRoll += s * .177 * catchHer
      p.headPitch -= .135 * catchHer
    } else {
      jump(p, t, 1.466, 1.847, .199)
      p.roll += s * .195 * three
      p.yaw -= s * .814 * three
      glance(p, s, .966 * three)
      p.stretch -= .115 * catchHer
      p.headPitch -= .25 * catchHer
      carry(p, catchHer, .179, -.094, .182)
    }
    emote(p, 'shock', three)
  }],
  'counting-pawns': ['sad', 'smile', (p, s, o, t, first) => {
    if (first) {
      const tired = beat(t, .037, .391, 1.702, 2.123)
      p.headPitch += .121 * tired
      p.headRoll += s * .157 * tired
      blink(p, tired)
      p.headYaw += s * .232 * wave(t, 1.622) * beat(t, 2.081, 2.292, 2.59, 3.004)
      const jumpIt = jump(p, t, 4.352, 4.728, .215)
      place(p, o, jumpIt, .186, .197, .049, -.804)
      p.stretch -= .123 * ramp(t, 4.688, 4.951)
    } else {
      const march = beat(t, 1.039, 1.249, 1.829, 2.116)
      const hop = Math.abs(wave(t - 1.164, 1.304))
      place(p, o, march, .141, .058 + .236 * hop, .077, -.894, 'point')
      p.headPitch -= .166 * hop * march
      doze(p, s, ramp(t, 4.146, 4.543))
    }
  }],
  'anonymous': ['angry', 'oops', (p, s, o, t, first) => {
    if (first) {
      const findSomeone = beat(t, 1.949, 2.135, 3.186, 3.677)
      glance(p, s, findSomeone * (.74 + .839 * wave(t - 1.935, .827)))
      p.yaw -= s * .315 * findSomeone
      place(p, o, findSomeone, -.044, .261, .173, .92)
      const empty = ramp(t, 3.901, 4.246)
      place(p, o, empty, .182, .166, .045, -1.124)
      place(p, s, empty, .014, .132, .071, -.918)
      p.stretch += .073 * empty
    } else {
      const paper = ramp(t, .317, .688)
      const hide = ramp(t, 4.269, 4.695)
      carry(p, paper, .09 + .171 * hide, -.059 - .086 * hide, .187, .34)
      p.stretch -= .158 * hide
      p.headYaw -= s * .533 * hide
      p.headPitch += .222 * beat(t, .664, .991, 1.72, 2.414)
    }
  }],
  'fork': ['shock', 'scared', (p, s, o, t, first) => {
    if (first) {
      const fork = beat(t, .063, .273, 1.094, 1.702)
      place(p, o, fork, .169, .253, .016, -.885, 'point')
      place(p, s, fork, -.059, .179, .107, -.759, 'point')
      const love = beat(t, 1.918, 2.341, 2.799, 3.38)
      carry(p, love, .118, -.12, .148, .374)
      p.headRoll += s * .172 * love
      emote(p, 'smile', love)
      glance(p, s, ramp(t, 3.472, 3.862))
      p.stretch += .121 * ramp(t, 3.506, 3.769)
    } else {
      const hide = beat(t, .74, 1.146, 1.853, 2.318)
      place(p, o, hide, .171, .14, .093, -.577)
      place(p, s, hide, -.079, .189, .113, -.322)
      const secret = ramp(t, 2.65, 3.163)
      p.headRoll -= s * .146 * secret
      place(p, o, secret, -.084, .207, .177, .26)
      glance(p, s, 1.123 * ramp(t, 3.525, 3.867))
    }
  }],
  'kitchen-duty': ['smug', 'scared', (p, s, o, t, first) => {
    const clean = beat(t, -.308, .092, 1.027, 1.475)
    const skip = wave(t, 1.298)
    p.headPitch += .254 * clean
    if (first) {
      p.headYaw -= s * (.315 + .415 * skip) * clean
      const payMe = ramp(t, 3.463, 3.866)
      place(p, s, payMe, -.049, .051, .194, -1.194)
      p.headRoll += s * .168 * payMe
    } else {
      // Mop every other square. The mop stops when the pay is mentioned.
      p.pitch += .115 * clean
      p.roll += s * .093 * skip * clean
      place(p, o, clean, -.106 + .071 * skip, .061, .193, .26, 'fist')
      place(p, s, clean, -.105 - .071 * skip, -.102, .19, .307, 'fist')
      const hush = ramp(t, 2.778, 3.091)
      place(p, o, hush, -.161, .142, .234, .172, 'point')
      p.stretch -= .123 * hush
      glance(p, s, .986 * ramp(t, 3.429, 3.826))
    }
  }],
  'monument': ['scared', 'oops', (p, s, o, t, first) => {
    if (first) {
      const bronze = beat(t, .165, .514, 3.247, 3.817)
      place(p, o, bronze, .129, .37, .095, -.515, 'point')
      place(p, s, bronze, -.128, .036, .135, .635, 'fist')
      p.headPitch -= .136 * bronze
      p.stretch += .046 * bronze
      const plinth = ramp(t, 3.751, 4.406)
      p.stretch -= .19 * plinth
      place(p, s, plinth, -.096, -.054, .16, -2.096, 'point')
      place(p, o, plinth, -.113, .166, .174, .569)
      p.roll += s * .077 * plinth
    } else {
      const write = beat(t, .631, .961, 2.805, 3.186)
      place(p, s, write, -.102, .032, .175, -.868)
      place(p, o, write, -.136 + .042 * wave(t, 3.511), .105, .186, .927, 'fist')
      p.headPitch += .225 * write
      p.stretch += .135 * ramp(t, 3.143, 3.737)
      p.headPitch += .29 * ramp(t, 4.238, 4.837)
    }
  }],
  'screen-test': ['oops', 'smile', (p, s, o, t, first) => {
    if (first) {
      const frame = beat(t, .054, .274, 1.522, 1.888) + ramp(t, 3.356, 3.697)
      place(p, o, frame, -.03, .193, .145, .212, 'point')
      place(p, s, frame, -.033, .188, .139, .339, 'point')
      p.headRoll += s * .189 * frame
      glance(p, s, ramp(t, 3.573, 3.959))
    } else {
      p.headYaw -= s * .519 * accent(t, .631, 1.334, 2.013)
      doze(p, s, ramp(t, 3.17, 3.713))
    }
  }],
  'farewell': ['smile', 'smile', (p, s, o, t, first) => {
    const reach = ramp(t, first ? 3.245 : 3.044, first ? 3.855 : 3.645)
    if (t < 3.14) p.face = first ? 'sad' : 'smile'
    if (first) {
      const away = beat(t, .122, .521, 1.243, 1.996)
      p.yaw -= s * .299 * away
      p.headYaw -= s * .533 * away
      p.headPitch -= .162 * reach
      blink(p, accent(t, 3.281, 3.413, 3.574))
    } else {
      place(p, o, beat(t, .919, 1.255, 1.732, 2.227), .169, .196, .078, -.849, 'point')
      p.headPitch += .063 * reach
    }
    p.roll -= s * .084 * reach
    p.headRoll += s * .197 * reach
    place(p, s, reach, -.068, .082, .166, -.529)
    place(p, o, reach, -.106, .052, .164, .476, 'fist')
  }],
  'eye-test': ['oops', 'smile', (p, s, o, t, first) => {
    if (first) {
      const showLeft = beat(t, .078, .253, .725, 1.126)
      const showRight = beat(t, 1.927, 2.214, 2.619, 2.863)
      place(p, o, showLeft, -.169, .223, .23, .23)
      place(p, s, showRight, -.165, .222, .224, .191)
      const pry = beat(t, 3.717, 4.189, 4.896, 5.719)
      place(p, s, pry, -.071, .208, .182, -.395, 'point')
      p.headRoll += s * .227 * pry
      wilt(p, s, t, 5.615)
    } else {
      const left = ramp(t, .359, .809)
      const right = ramp(t, 2.269, 2.716)
      // Keep both hands in front of the eyes even through the refusal.
      p.headYaw *= 1 - .84 * left
      p.headRoll *= 1 - .92 * left
      p.headPitch *= 1 - .87 * left
      p.yaw += s * .144 * left * wave(Math.max(0, t - 5), 1.75)
      place(p, o, left, -.174, .346, .224, .186)
      place(p, s, right, -.174, .346, .224, .186)
      blink(p, right)
      emote(p, 'smile', right)
      p.stretch -= .079 * right
    }
  }],
  'work-party': ['smug', 'scared', (p, s, o, t, first) => {
    const load = ramp(t, 2.26, 2.516)
    if (first) {
      const handOff = beat(t, 1.683, 2.137, 2.327, 2.673)
      carry(p, handOff, .138 - .125 * load, -.089)
      p.headYaw -= s * .495 * load
      p.headPitch -= .18 * load
    } else {
      const flex = beat(t, .874, 1.216, 1.678, 2.227)
      place(p, o, flex, .127, .257, .067, .66, 'fist')
      place(p, s, flex, -.017, .24, .039, .592, 'fist')
      const sink = accent(t, 2.363, 2.531, 2.757)
      p.stretch -= .208 * load + .092 * sink
      p.roll += s * .119 * load
      carry(p, ramp(t, 1.958, 2.284), .155 - .197 * load, -.136, .22, .482)
      blink(p, sink)
    }
  }],
  'market-day': ['shock', 'smug', (p, s, o, t, first) => {
    const deal = beat(t, 2.683, 3.062, 3.534, 3.847)
    const pump = wave(t - 3.095, 2.63) * deal
    place(p, s, deal, -.016, .027 + .065 * pump, .069, -.991, 'fist')
    p.roll -= s * .049 * deal
    const crash = beat(t, 3.716, 4.056, 4.49, 5.224)
    const impact = accent(t, 4.057, 4.218, 4.36)
    p.headYaw += s * (first ? -.997 : .397) * crash
    p.headPitch += .261 * impact
    p.stretch -= .108 * impact
    blink(p, impact)
    if (first) {
      wilt(p, s, t, 5.564)
      place(p, o, ramp(t, 5.458, 5.864), -.169, .12, .168, .881, 'point')
    } else {
      const yours = ramp(t, 4.958, 5.234)
      place(p, s, yours, -.071, .151, .125, -.948, 'point')
      p.headRoll += s * .145 * yours
    }
  }],
  'short-or-long': ['smile', 'shock', (p, s, o, t, first) => {
    const one = accent(t, 2.028, 2.238, 2.416)
    const two = accent(t, 2.479, 2.697, 2.924)
    const sweep = beat(t, 1.954, 2.373, 2.771, 3.042)
    if (first) {
      place(p, o, sweep, .128, .244 - .132 * one + .06 * two, .104, -.826, 'open')
      p.yaw += s * .267 * sweep
      p.headPitch += .141 * one + .124 * two
      p.headRoll += s * .185 * ramp(t, 3.387, 3.857)
    } else {
      const top = beat(t, 1.037, 1.366, 1.663, 1.98)
      place(p, o, top, -.039, .384, .113, .882, 'point')
      jump(p, t, 2.097, 2.397, .12)
      jump(p, t, 2.502, 2.876, .155)
      p.yaw -= s * .748 * sweep
      p.roll += s * .17 * (one - two)
      const surprise = ramp(t, 2.947, 3.262)
      place(p, o, surprise, -.026, .382, .057, .405)
      place(p, s, surprise, -.039, .368, .051, .421)
      glance(p, s, surprise)
    }
  }],
  'knitting': ['smile', 'shock', (p, s, o, t, first) => {
    const spread = ramp(t, 4.118, 4.714)
    if (first) {
      // The needles never stop until the question sinks in.
      const needles = beat(t, -.317, .066, 2.008, 2.195) + beat(t, 2.987, 3.274, 3.951, 4.258)
      const loop = wave(t, 2.872)
      for (const arm of [s, o]) {
        place(p, arm, needles, -.144, .065 + .047 * s * arm * loop, .212, .532 + .19 * loop, 'fist')
      }
      p.headPitch += .223 * needles
      place(p, o, spread, .269, .236, .035, -.942)
      place(p, s, spread, .018, .182, .042, -.57)
      p.headYaw -= s * .581 * spread
    } else {
      const board = ramp(t, 4.341, 4.75)
      carry(p, board, -.069, -.122, .19)
      p.stretch -= .151 * board
      p.headPitch += .245 * board
      p.headYaw -= s * .72 * ramp(t, 4.759, 4.982)
    }
  }],
}

export function perform(scene: Sketch, actor: Actor, p: Pose, s: Side, time: number) {
  const action = scenes[scene.id]
  action[2](p, s, opposite(s), time, actor === 0)
  const last = scene.lines.length - 1
  const delay = scene.lines[last][0] === actor ? .505 : .657
  if (time > last + delay) p.face = action[actor]
}
