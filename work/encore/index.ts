import {slate} from '../ru-slate'
import {lifting} from '../ru-lifting'
import {ovation} from '../ru-ovation'
import {carpet} from '../ru-carpet'
import {flatpack} from '../ru-flatpack'
import {refund} from '../ru-refund'
import {parking} from '../ru-parking'
import {rollCall} from '../ru-roll-call'
import {allergy} from '../ru-allergy'
import {launchWindow} from '../ru-launch-window'
import {afterYou} from '../ru-after-you'
import {hypnosis} from '../ru-hypnosis'
import {ponyParade} from '../ru-pony-parade'
import {splashZone} from '../ru-splash-zone'
import {drawbridge} from '../ru-drawbridge'
import {flyingLesson} from '../ru-flying-lesson'
import {staffPhoto} from '../ru-staff-photo'
import {clockwork} from '../ru-clockwork'
import {sugar} from '../ru-sugar'
import {gatekeeper} from '../ru-gatekeeper'
import {marshaller} from '../ru-marshaller'
import {perfume} from '../ru-perfume'
import {twirl} from '../ru-twirl'
import {riverbank} from '../ru-riverbank'
import {payroll} from '../ru-payroll'
import type { Act } from '../choreography/duet'
import { retire } from '../choreography/duet'
import type { Pose, Role } from '../choreography/model'
import {
  TAU, accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave,
} from '../choreography/motion'

// The shared approach leaves both actors turned slightly towards the audience.
// Finish the turn for gestures where the hands have to line up across the gap.
function facePartner(p: Pose, weight: number) {
  p.aim += weight * (1 - p.aim)
}

export const encores: Record<Role, Record<Exclude<Role, 'k'>, Act>> = {
  p: {
    p: payroll,
    n: sugar,
    b: clockwork,
    r: gatekeeper,
    q: staffPhoto,
  },
  n: {
    p: marshaller,
    n: flyingLesson,
    b: splashZone,
    r: drawbridge,
    q: ponyParade,
  },
  b: {
    p: riverbank,
    n: hypnosis,
    b:afterYou,
    r: launchWindow,
    q: allergy,
  },
  r: {
    p:rollCall,
    n:parking,
    b:refund,
    r:flatpack,
    q:carpet,
  },
  q: {
    p:ovation,
    n: perfume,
    b:slate,
    r:lifting,
    q: ['Mirror rehearsal', ({ p, s, t, offer, meet, reply, victim }) => {
      const sway = beat(t, .065, .216, .267, .42) - beat(t, .283, .417, .482, .612)
      const pose = beat(t, .077, .226, .485, .604)
      facePartner(p, pose)
      p.roll += .387 * s * sway
      p.headRoll -= .267 * s * sway
      hand(p, s, pose, -.039, .245 + .157 * sway, .193, -.385, 'open')
      hand(p, opposite(s), pose, -.039, .245 - .157 * sway, .193, -.385, 'open')
      emote(p, 'smile', offer + meet)
      if (victim) {
        const panic = wave(phase(t, .482, .695), 1.5)
        p.side -= .231 * s * panic
        p.roll += .316 * s * panic
        p.yaw -= .728 * s * panic
        p.stretch -= .545 * ramp(t, .547, .647)
        both(p, ramp(t, .514, .587), .137, .436, -.049, -.815, 'open')
        emote(p, 'scared', ramp(t, .463, .525))
        retire(p, t, .573, .711)
      } else {
        blink(p, accent(t, .435, .489, .543))
        p.headPitch += .319 * reply
        p.headRoll += .517 * s * reply
        p.roll -= .194 * s * reply
        hand(p, s, reply, -.147, .145, .194, -.686, 'point')
        emote(p, 'smug', reply)
      }
    }],
  },
  k: {
    p: ['I dub thee', ({ p, s, t, meet, reply, victim }) => {
      const one = accent(t, .184, .319, .388)
      const two = accent(t, .359, .448, .504)
      const prick = accent(t, .457, .511, .575)
      facePartner(p, meet)
      if (victim) {
        const leak = ramp(t, .508, .585)
        const whirl = phase(t, .504, .744)
        p.roll += .22 * s * (one - two)
        p.stretch += .379 * meet - .461 * leak
        both(p, meet, .109, .026, .088, -1.221, 'open')
        p.lift += .691 * arc(t, .514, .751)
        p.side -= .222 * s * wave(whirl)
        p.yaw += s * 1.39 * TAU * whirl
        p.pitch -= .628 * leak
        p.headPitch -= .163 * meet
        emote(p, 'smile', meet)
        emote(p, 'shock', prick + leak)
        retire(p, t, .552, .724, .382 * s)
      } else {
        hand(p, s, one, -.063, .067, .31, -1.16, 'open')
        hand(p, opposite(s), two, -.072, .147, .321, -1.14, 'open')
        hand(p, s, prick, -.164, .256, .433, -1.108, 'point', .139)
        p.roll += s * .259 * (one - two)
        p.headPitch += .156 * meet
        p.pitch -= .227 * reply + .103 * accent(t, .508, .571, .654)
        p.yaw += s * .925 * reply
        hand(p, s, reply, -.13, .255, .207, -.267, 'point')
        p.headYaw += .713 * s * reply
        emote(p, 'smug', meet)
        emote(p, 'oops', reply)
      }
    }],
    n: ['Royal dentist', ({ p, s, t, offer, meet, reply, victim }) => {
      const pull = beat(t, .486, .539, .57, .673)
      const examine = beat(t, .206, .368, .52, .641)
      facePartner(p, examine)
      if (victim) {
        p.pitch -= .226 * offer + .179 * examine + .116 * accent(t, .024, .106, .197)
        p.headPitch -= .256 * examine
        p.stretch += .117 * meet - .356 * pull
        p.headYaw -= s * 1.19 * pull
        p.roll += .67 * s * pull
        p.lift += .243 * arc(t, .483, .647)
        both(p, pull, -.063, .316, .147, -.21, 'open')
        // Keep the sore cheek covered through the retreat.
        hand(p, s, ramp(t, .565, .655), -.111, .231, .214, -.471, 'open')
        blink(p, pull)
        emote(p, 'smile', examine)
        emote(p, 'sad', ramp(t, .478, .528))
        retire(p, t, .58, .731, -.534 * s)
      } else {
        p.roll += s * .246 * offer
        p.stretch -= .184 * examine
        p.pitch -= .457 * pull
        p.headPitch += .314 * examine
        hand(p, s, examine, -.255, .513, .496, -.493)
        hand(p, s, pull, .24, -.057, -.347, .392)
        hand(p, opposite(s), pull, .141, .288, -.057, -.37, 'open')
        p.lift += .146 * arc(t, .498, .651)
        hand(p, s, reply, -.057, .273, .216, -.081)
        p.headYaw += s * .846 * reply
        p.headRoll -= s * .312 * reply
        emote(p, 'angry', examine)
        emote(p, 'scared', pull)
        emote(p, 'smug', reply)
      }
    }],
    b: ['Hide and seek', ({ p, s, t, offer, meet, reply, victim }) => {
      const peer = beat(t, .402, .487, .605, .717)
      if (victim) {
        const hide = ramp(t, .276, .422)
        const curl = ramp(t, .483, .606)
        p.headYaw += .812 * s * wave(phase(t, .046, .283))
        p.stretch -= .492 * curl
        p.lift += .009 * curl
        facePartner(p, hide)
        p.pitch -= .386 * hide
        p.headPitch += .617 * curl
        p.roll += s * .571 * curl
        both(p, hide, -.174, .279, .214, -.267, 'open', .256)
        p.side -= .186 * s * offer
        blink(p, hide)
        emote(p, 'scared', hide)
        retire(p, t, .547, .698, -.59 * s)
      } else {
        const count = beat(t, .077, .19, .457, .614)
        p.yaw -= s * 1.306 * count
        p.stretch -= .237 * count
        blink(p, count * (1 - peer))
        both(p, count, -.181, .347, .243, -.43, 'open', .227)
        hand(p, s, peer, .209, -.058, -.061, -.319, 'open')
        p.roll -= .406 * s * peer
        p.headYaw += .669 * s * peer
        p.headPitch += .47 * reply
        hand(p, opposite(s), reply, -.017, .038, .277, -1.184, 'point')
        emote(p, 'smile', meet)
        emote(p, 'smug', reply)
      }
    }],
    r: twirl,
    q: ['The royal budget', ({ p, s, t, offer, meet, reply, victim }) => {
      const quote = beat(t, .083, .259, .363, .483)
      const coin = beat(t, .282, .415, .569, .696)
      if (victim) {
        const rage = ramp(t, .454, .529)
        facePartner(p, rage)
        both(p, quote, .252, .317, .088, -.682, 'open')
        p.stretch += .157 * quote
        p.headPitch += .347 * coin
        p.pitch -= .281 * rage
        both(p, rage, .091, .486, -.078, -.386, 'open')
        p.lift += .262 * arc(t, .462, .56) + .232 * arc(t, .56, .66)
        p.stretch -= .221 * (accent(t, .524, .56, .594) + accent(t, .629, .66, .695))
        p.yaw += s * 1.752 * ramp(t, .514, .661)
        p.roll += s * .294 * wave(phase(t, .48, .676))
        emote(p, 'smile', quote)
        emote(p, 'angry', rage)
        retire(p, t, .608, .754, .553 * s)
      } else {
        facePartner(p, coin)
        p.stretch -= .247 * offer
        p.pitch -= .211 * meet
        hand(p, s, coin, -.109, .167, .322, -.036)
        hand(p, opposite(s), coin, -.132, .044, .181, -.741)
        // Back into the pocket before she can change her mind.
        p.yaw -= s * .924 * reply
        p.headYaw += s * 1.219 * reply
        hand(p, s, reply, -.097, -.111, -.191, -.281)
        hand(p, opposite(s), reply, -.142, .278, .189, -.882, 'open')
        emote(p, 'scared', offer)
        emote(p, 'smile', coin)
        emote(p, 'smug', reply)
      }
    }],
  },
}
