import { Matrix4, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Frame } from '../../src/art/stage'
import type { MoveSpec } from '../choreography/model'
import { beat, glove, ramp } from '../choreography/motion'

const palm = new Vector3()
const intoSleeve = new Matrix4()

/** Match the two open palms to the ends of the cross. The head follows the
 * camera elevation, and the human portrait has its own tilted hat pivot.
 * Run after both figures have been posed, including on a paused rewind. */
export function fitCover(spec:MoveSpec,t:number,king:Figure,pawn:Figure,frame:Frame,facing:number,lookUp:number) {
  const grip = beat(t, .51, .547, .628, .657)
  const loose = ramp(t, .626, .649)
  if (!grip || !frame.pose.left.cup) return
  const wood = !spec.style || spec.style === 'court'
  const plush = spec.style === 'festival'
  const crown = wood || plush ? king.head : king.head.children[1]
  const socket = pawn.handAnchor(1).parent!
  intoSleeve.copy(socket.matrixWorld).invert().multiply(crown.matrixWorld)
  const reach = { ...frame.pose, left:{...frame.pose.left}, right:{...frame.pose.right} }
  for (const side of [-1,1] as const) {
    const hand = pawn.handAnchor(side)
    const h = glove(reach, side)
    const end = wood ? .109 : plush ? .0845 : spec.style === 'modern' ? .087 : .0915
    const level = wood ? .246 : plush ? .521 : .387
    palm.set(-side * end, level, 0).applyMatrix4(intoSleeve)
    const skin = wood || plush ? .064 : spec.style === 'modern' ? .0215 : .028
    if (!wood && !plush) h.roll += side * (spec.style === 'modern' ? .588 : .681) * grip
    h.x += grip * (palm.x + side * (skin * hand.scale.x + loose * .093) - hand.position.x)
    h.y += grip * (palm.y + (wood ? .028 : plush ? .057 : .036) + .232 * loose - hand.position.y)
    h.z += grip * (palm.z - hand.position.z - (wood || plush ? 0 : .011))
  }
  pawn.pose(reach, facing, lookUp, frame.bearing, frame.reveal)
  pawn.root.updateMatrixWorld(true)
}
