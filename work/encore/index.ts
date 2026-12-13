import {payroll} from '../ru-payroll'
import {sugar} from '../ru-sugar'
import {clockwork} from '../ru-clockwork'
import {gatekeeper} from '../ru-gatekeeper'
import {staffPhoto} from '../ru-staff-photo'
import {marshaller} from '../ru-marshaller'
import {flyingLesson} from '../ru-flying-lesson'
import {splashZone} from '../ru-splash-zone'
import {drawbridge} from '../ru-drawbridge'
import {ponyParade} from '../ru-pony-parade'
import {riverbank} from '../ru-riverbank'
import {hypnosis} from '../ru-hypnosis'
import {afterYou} from '../ru-after-you'
import {launchWindow} from '../ru-launch-window'
import {allergy} from '../ru-allergy'
import {rollCall} from '../ru-roll-call'
import {parking} from '../ru-parking'
import {refund} from '../ru-refund'
import {flatpack} from '../ru-flatpack'
import {carpet} from '../ru-carpet'
import {ovation} from '../ru-ovation'
import {perfume} from '../ru-perfume'
import {slate} from '../ru-slate'
import {lifting} from '../ru-lifting'
import {lookingGlass} from '../ru-looking-glass'
import {inflation} from '../ru-inflation'
import {cufflink} from '../ru-cufflink'
import {counting} from '../ru-counting'
import {twirl} from '../ru-twirl'
import {budget} from '../ru-budget'
import type { Act } from '../choreography/duet'
import type { Role } from '../choreography/model'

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
    b: afterYou,
    r: launchWindow,
    q: allergy,
  },
  r: {
    p: rollCall,
    n: parking,
    b: refund,
    r: flatpack,
    q: carpet,
  },
  q: {
    p: ovation,
    n: perfume,
    b: slate,
    r: lifting,
    q: lookingGlass,
  },
  k: {
    p: inflation,
    n: cufflink,
    b: counting,
    r: twirl,
    q: budget,
  },
}
