import {payrollProps} from '../ru-payroll/props'
import {sugarProps} from '../ru-sugar/props'
import {clockworkProps} from '../ru-clockwork/props'
import {gatekeeperProps} from '../ru-gatekeeper/props'
import {staffPhotoProps} from '../ru-staff-photo/props'
import {marshallerProps} from '../ru-marshaller/props'
import {flyingLessonProps} from '../ru-flying-lesson/props'
import {splashZoneProps} from '../ru-splash-zone/props'
import {drawbridgeProps} from '../ru-drawbridge/props'
import {ponyParadeProps} from '../ru-pony-parade/props'
import {riverbankProps} from '../ru-riverbank/props'
import {hypnosisProps} from '../ru-hypnosis/props'
import {afterYouProps} from '../ru-after-you/props'
import {launchWindowProps} from '../ru-launch-window/props'
import {allergyProps} from '../ru-allergy/props'
import {rollCallProps} from '../ru-roll-call/props'
import {parkingProps} from '../ru-parking/props'
import {refundProps} from '../ru-refund/props'
import {flatpackProps} from '../ru-flatpack/props'
import {carpetProps} from '../ru-carpet/props'
import {ovationProps} from '../ru-ovation/props'
import {perfumeProps} from '../ru-perfume/props'
import {slateProps} from '../ru-slate/props'
import {liftingProps} from '../ru-lifting/props'
import {lookingGlassProps} from '../ru-looking-glass/props'
import {inflationProps} from '../ru-inflation/props'
import {cufflinkProps} from '../ru-cufflink/props'
import {countingProps} from '../ru-counting/props'
import {twirlProps} from '../ru-twirl/props'
import {budgetProps} from '../ru-budget/props'
import type {Role} from '../choreography/model'
import type {Props} from './frame'

// One matching set for each possible attacker and capturable role in
// ../encore. The scene registry builds the key from two roles at runtime.
type Pair=`${Role}${Exclude<Role,'k'>}`
export const encores:Record<string,Props>={
  pp:payrollProps,
  pn:sugarProps,
  pb:clockworkProps,
  pr:gatekeeperProps,
  pq:staffPhotoProps,

  np:marshallerProps,
  nn:flyingLessonProps,
  nb:splashZoneProps,
  nr:drawbridgeProps,
  nq:ponyParadeProps,

  bp:riverbankProps,
  bn:hypnosisProps,
  bb:afterYouProps,
  br:launchWindowProps,
  bq:allergyProps,

  rp:rollCallProps,
  rn:parkingProps,
  rb:refundProps,
  rr:flatpackProps,
  rq:carpetProps,

  qp:ovationProps,
  qn:perfumeProps,
  qb:slateProps,
  qr:liftingProps,
  qq:lookingGlassProps,

  kp:inflationProps,
  kn:cufflinkProps,
  kb:countingProps,
  kr:twirlProps,
  kq:budgetProps,
} satisfies Record<Pair,Props>
