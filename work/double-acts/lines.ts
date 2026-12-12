import type { Pose, Role, Side } from '../choreography/model'
import {
  accent, arc, beat, blink, both, emote, hand, opposite, phase, random, wave,
} from '../choreography/motion'

// Understudies share a piece of physical business with the same motivation.
// Keep names stable when the dialogue, wardrobe or faction changes.
const styles = {
  p: ['measure', 'rally', 'jump', 'wave', 'pay', 'rating', 'tray', 'route', 'sell', 'sit', 'nap', 'palm', 'shrug', 'lapel'],
  n: ['sway', 'march', 'search', 'dance'],
  b: ['hush', 'interview', 'write', 'listen'],
  r: ['floor', 'exit', 'stop', 'inspect'],
  q: ['aria', 'conduct', 'bow'],
  k: ['statue', 'hide', 'decree'],
} as const
type Business = typeof styles[Role][number]
const casting: Partial<Record<string, Business>> = {
  Pip: 'measure', Nell: 'rally', Lou: 'jump', Dot: 'wave',
  Len: 'pay', Kit: 'rating', Gus: 'tray', Winnie: 'pay',
  Vee: 'route', Art: 'shrug', Sal: 'wave', Jem: 'palm',
  Bo: 'sit', Mae: 'lapel', Cal: 'sell', Una: 'route',
  Fizz: 'sway', Brio: 'march', Port: 'search', Julep: 'dance',
  Hush: 'hush', Basil: 'interview', Agnes: 'listen', Inky: 'write',
  Brick: 'floor', Rita: 'exit', Bolts: 'inspect', Fern: 'stop',
  Velvet: 'aria', Sopra: 'conduct', Edwin: 'statue', Oswald: 'hide',
  Tess: 'measure', Dom: 'rating', Ivy: 'sell', Zed: 'nap',
  Jo: 'pay', Max: 'rally', Paz: 'tray', Gail: 'wave',
  Rob: 'shrug', Flo: 'palm', Ted: 'lapel', Nan: 'route',
  Val: 'pay', Ace: 'search', Hal: 'tray', Fay: 'measure',
  Perry: 'search', Cider: 'dance', Dolly: 'sway', Pedro: 'march',
  Vesper: 'interview', Quill: 'write', Pearl: 'listen', Clem: 'hush',
  Moss: 'inspect', Lena: 'stop', Vic: 'exit', Soot: 'floor',
  Taffeta: 'aria', Encore: 'bow', Albie: 'hide', Hector: 'decree',
}

export function speak(
  p: Pose, role: Role, partner: Role, s: Side, u: number, seed: number, name?: string,
) {
  if (u === 0 || u === 1) return
  const choices = styles[role]
  const action = (name && casting[name]) || choices[Math.floor(random(seed, 0) * choices.length)]
  const o = opposite(s)
  // Most gestures are framed against open air by the arm away from the
  // other actor. The inside arm works near the lapel or waist.
  const speaking = beat(u, .033, .23, .788, 1)
  const first = accent(u, .09, .28, .47)
  const second = accent(u, .49, .69 + .094 * random(seed, 3), .937)
  const stress = .66 + .34 * random(seed, 4)
  const finish = beat(u, .442, .62, .806, 1)
  const pause = accent(u, .315, .472, .565)
  p.headPitch += .099 * stress * (first + second) - .053 * pause
  p.headYaw += s * .064 * speaking
  emote(p, 'smile', speaking)
  switch (action) {
    case 'measure': { // Pip shows exactly how much room is left. Fay frames the shot.
      const frame = name === 'Fay'
      const width = frame ? first : finish
      both(p, speaking, -.053, frame ? .254 : -.058, .131, -.077, 'open')
      both(p, width, -.08, .016, .053)
      p.headPitch += (frame ? -.078 : .193) * finish
      p.headYaw -= s * .418 * speaking
      p.stretch -= .102 * finish
      emote(p, frame ? 'smile' : 'angry', finish)
      break
    }
    case 'rally':
      hand(p, o, speaking, .061, .249, .044, .27)
      hand(p, o, first + second, .027, .167, -.031, -.47)
      hand(p, s, speaking, -.103, -.058, .073, .46)
      p.roll += s * .098 * speaking
      p.stretch += .118 * (first + second) - .063 * pause
      emote(p, 'angry', finish)
      break
    case 'jump': { // Lou demonstrates the stunt, including the landing.
      const crouch = accent(u, .034, .184, .285)
      const flight = arc(u, .218, .589)
      const land = accent(u, .554, .623, .749)
      p.lift += .328 * flight
      p.stretch += .123 * flight - .203 * crouch - .278 * land
      p.pitch += .16 * (land + crouch) - .178 * flight
      p.roll += s * .187 * flight
      p.headRoll -= s * .296 * finish
      hand(p, o, flight, .105, .363, -.052, -.72, 'open')
      hand(p, s, flight, -.09, .222, .027, .164, 'open')
      both(p, land, -.057, -.104, .091)
      blink(p, land)
      emote(p, 'smug', finish)
      break
    }
    case 'wave': { // Dot practises the royal wave. Sal waves to Mum.
      const live = name === 'Sal'
      const flick = wave(phase(u, .137, .937), live ? 2.65 : 1.67)
      hand(p, o, speaking, .095, .311 + .048 * first, .037, -.18 + .496 * flick, 'open')
      hand(p, s, speaking, -.158, .021, .121, .84)
      p.headYaw -= s * .694 * (live ? speaking : finish)
      p.roll += s * .057 * flick * speaking
      p.stretch += .135 * speaking
      p.headPitch -= .133 * finish
      emote(p, 'smug', !live ? finish : 0)
      break
    }
    case 'pay': { // Look down into a hopeful, conspicuously empty palm.
      const ask = first + second
      hand(p, o, speaking, -.028, -.028, .242, -1.17, 'open')
      hand(p, o, ask, .082, .094, .063, .18)
      hand(p, s, speaking, -.119, -.071, .067, .91)
      p.headYaw -= s * (1.01 * first + .31 * pause)
      p.headPitch += .312 * first
      p.stretch += .081 * second
      emote(p, 'sad', first)
      emote(p, 'oops', finish)
      break
    }
    case 'rating':
    case 'sell':
      hand(p, o, speaking, .081, .206, .106, .162, 'point')
      hand(p, o, second, .021, .133, -.045, -.451)
      p.headRoll += s * .253 * speaking
      p.headYaw -= s * .551 * pause
      p.stretch += .096 * finish
      emote(p, action === 'sell' ? 'smug' : 'angry', speaking)
      break
    case 'tray': // Keep both hands level, even during the wobble.
      both(p, speaking, -.086, .083, .215, .826)
      p.roll += s * .131 * (first - second)
      hand(p, o, first - second, .06, .051, .026, -.13)
      hand(p, s, first - second, -.02, -.051, -.016, .13)
      p.headPitch += .214 * pause
      p.headYaw -= s * .717 * pause
      emote(p, 'oops', pause)
      break
    case 'route':
      hand(p, o, speaking, .168, .114, .031, -1.066, 'point')
      p.headYaw -= s * 1.106 * beat(u, .194, .334, .548, .712)
      p.roll += s * .129 * speaking
      p.headRoll -= s * .187 * finish
      emote(p, 'smug', finish)
      break
    case 'sit': // Bo keeps testing for a chair.
    case 'nap': {
      const sleepy = action === 'nap'
      const low = beat(u, .143, .39, sleepy ? .772 : .582, .854)
      p.stretch -= .352 * low
      p.headRoll += s * (sleepy ? .49 : .145) * low
      p.headPitch += (sleepy ? .36 : -.174) * low
      both(p, low, .013, -.126, .099, -.406)
      blink(p, sleepy ? low : pause)
      emote(p, 'sad', low)
      emote(p, 'oops', second)
      break
    }
    case 'lapel':
      both(p, speaking, -.172, .018, .165, .61)
      both(p, first + second, .032, .058, -.012)
      p.headYaw -= s * .551 * speaking
      p.stretch += .143 * finish
      p.headPitch -= .199 * finish
      emote(p, 'smug', speaking)
      break
    case 'palm':
      hand(p, o, speaking, .113, .248, .067, -.044, 'open', .21)
      p.headYaw -= s * 1.041 * first
      p.roll += s * .103 * first
      p.headRoll -= s * .189 * finish
      emote(p, 'smug', finish)
      break
    case 'shrug':
      hand(p, o, speaking, .123, .114, .091, -.967, 'open')
      hand(p, s, speaking, -.078, -.024, .071, -.033)
      both(p, first + second, -.016, .062, .016)
      p.stretch -= .152 * speaking
      p.headRoll += s * .246 * speaking
      emote(p, 'oops', first)
      emote(p, 'smile', finish)
      break
    case 'sway': {
      const tip = .218 * first - .083 * pause + .117 * second
      p.roll += s * tip
      p.headRoll -= s * .249 * finish
      p.stretch -= .104 * pause
      p.lift += .083 * arc(u, .549, .765)
      hand(p, o, speaking, .112, .173, .056, -.64, 'open')
      hand(p, s, speaking, -.068, .109, .057)
      hand(p, s, tip, .256, -.334, -.214, -1)
      blink(p, pause)
      emote(p, 'oops', second)
      break
    }
    case 'march':
    case 'dance': {
      const dancing = action === 'dance'
      const step = arc(u, .115, .385)
      const skip = arc(u, .483, .829)
      const weight = accent(u, .327, .411, .516) + accent(u, .783, .858, .955)
      p.lift += (dancing ? .105 : .065) * (step + 1.39 * skip)
      p.roll += s * (dancing ? .195 * step - .058 * skip : .079 * skip)
      p.stretch += .079 * (step + skip) - .124 * weight
      p.headPitch -= .145 * skip
      p.headRoll += s * .201 * skip
      hand(p, o, speaking, .109, .119, .068, -.63, dancing ? 'open' : 'point')
      hand(p, o, step, .027, .223, -.061, .32)
      hand(p, o, skip, .022, dancing ? -.191 : .14, .051, -.461)
      hand(p, s, skip, -.083, .235, .048, .12)
      if (partner === 'q') emote(p, 'smug', skip)
      break
    }
    case 'search': // Port scans the horizon, then looks down at himself.
      hand(p, o, speaking, .043, .41, .122, .53, 'open')
      p.headYaw -= s * 1.135 * beat(u, .14, .331, .462, .673)
      p.headPitch += .292 * finish
      p.roll += s * .14 * first
      p.stretch -= .153 * finish
      emote(p, 'shock', finish)
      break
    case 'hush':
      hand(p, o, speaking, -.018, .197, .171, .092, 'open')
      p.headRoll += s * .237 * speaking
      p.pitch += .148 * speaking
      p.headYaw -= s * .616 * second
      p.stretch -= .126 * finish
      emote(p, 'oops', speaking)
      break
    case 'interview':
      hand(p, o, speaking, -.183, .12, .284, .736)
      hand(p, o, finish, .067, -.034, .062, -.39)
      hand(p, s, finish, -.084, .082, .091, .132)
      p.headRoll -= s * .239 * finish
      p.stretch += .127 * first
      emote(p, 'angry', first)
      emote(p, 'smug', finish)
      break
    case 'write': {
      const scrawl = wave(phase(u, .148, .648), 2.4) * speaking
      hand(p, s, speaking, -.157, -.056, .174, .915)
      hand(p, o, speaking, -.172, .104, .199, .887)
      hand(p, o, scrawl, .05, -.021, .012, .188)
      p.headYaw -= s * .684 * (speaking - finish)
      p.headPitch += .391 * (speaking - finish)
      p.headRoll -= s * .237 * finish
      emote(p, 'smug', finish)
      break
    }
    case 'listen':
      p.headRoll -= s * .301 * speaking
      p.headPitch -= .198 * finish
      p.stretch += .142 * finish
      hand(p, o, speaking, .059, .308, .016, .136, 'open')
      hand(p, s, finish, -.141, .102, .166, .638)
      emote(p, 'shock', first)
      emote(p, 'smug', finish)
      break
    case 'floor': // Brick finds the scuff, points it out twice.
      hand(p, o, speaking, .11, .079, .071, -2.486, 'point')
      hand(p, o, first + second, -.046, -.141, .096, -.231)
      p.headYaw -= s * .956 * first
      p.headPitch += .402 * first
      p.pitch += .122 * (first + second)
      p.stretch -= .109 * second
      emote(p, 'angry', speaking)
      break
    case 'exit':
      hand(p, o, speaking, .149, .137, .041, -.05, 'open')
      hand(p, o, finish, .041, .062, .016, -1.057, 'point')
      p.headRoll -= s * .139 * finish
      p.stretch += .135 * first
      p.pitch += .097 * finish
      emote(p, 'angry', finish)
      break
    case 'stop':
      hand(p, o, speaking, .069, .169, .19, -.035, 'open', .15)
      hand(p, s, speaking, -.137, .096, .167, .512)
      p.stretch += .121 * first
      p.headYaw -= s * .598 * pause
      p.headPitch += .196 * pause
      emote(p, 'angry', speaking)
      break
    case 'inspect':
      p.headRoll += s * (.091 * first - .413 * finish)
      p.roll += s * .147 * finish
      p.stretch -= .111 * finish
      hand(p, o, speaking, .116, .237, .059, .132, 'point')
      hand(p, o, finish, 0, -.11, 0, -.84)
      blink(p, pause)
      emote(p, 'angry', first)
      emote(p, 'smug', finish)
      break
    case 'aria': // Velvet starts with a hand to the heart, then claims the house.
      hand(p, s, speaking, -.154, .117, .164, .691)
      hand(p, o, speaking, .134, .061, .072, -1.003, 'open')
      hand(p, o, finish, .023, .298, -.104, .586)
      p.stretch += .157 * finish - .081 * first
      p.headYaw -= s * .62 * finish
      p.headPitch -= .276 * finish
      p.roll += s * .113 * finish
      blink(p, second)
      emote(p, 'smug', finish)
      break
    case 'conduct':
      hand(p, o, speaking, .137, .401, .068, .012, 'point')
      hand(p, o, first + second, .003, -.274, .097, -.751)
      hand(p, s, speaking, -.089, .104, .139, .229)
      p.headRoll -= s * .222 * pause
      p.stretch -= .128 * second
      p.headPitch += .183 * (first + second)
      emote(p, 'angry', first)
      emote(p, 'smug', finish)
      break
    case 'bow':
      hand(p, o, speaking, .119, .108, -.091, -.81, 'open')
      hand(p, s, speaking, -.158, .084, .154, .765)
      p.yaw -= s * .347 * speaking
      p.pitch += .471 * finish
      p.headPitch += .218 * finish
      p.stretch -= .217 * finish
      blink(p, finish)
      emote(p, 'smug', speaking)
      break
    case 'statue': // Edwin becomes his own monument.
    case 'decree':
      hand(p, o, speaking, .112, .373, .055, -.35, action === 'decree' ? 'open' : 'point')
      hand(p, s, speaking, -.141, .031, .144, .77)
      p.headYaw -= s * (action === 'decree' ? .478 : 1.082) * finish
      p.stretch += .102 * speaking
      p.headPitch -= .268 * finish
      p.roll += s * .079 * finish
      emote(p, 'smug', finish)
      break
    case 'hide':
      both(p, speaking, -.132, .153, .176, .316)
      p.stretch -= .278 * speaking
      p.headYaw -= s * .984 * first
      p.headRoll -= s * .247 * finish
      p.roll += s * .118 * speaking
      blink(p, pause)
      emote(p, 'scared', speaking)
      break
  }
}
