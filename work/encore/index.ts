import {cufflink} from '../ru-cufflink'
import {inflation} from '../ru-inflation'
import {lookingGlass} from '../ru-looking-glass'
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
  accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave,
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
    q:lookingGlass,
  },
  k: {
    p:inflation,
    n:cufflink,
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
