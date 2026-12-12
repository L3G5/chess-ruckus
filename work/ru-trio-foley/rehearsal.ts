import { createPosition } from '../chess'
import { trios } from '../ru-trios'
import { companyFor } from '../writers-room/cast'
import { scoreTrio } from './index'

const positions = [createPosition(),createPosition('bughouse',518,'B')]
const names = companyFor(positions)
const actors = positions.flatMap(position => position.board.flatMap(p =>
  p ? [{role:p.role,color:p.color,name:names.get(p.id)!.name}] : []))
export const shows = (seed = 42, speed = 1, pauses = false) =>
  trios.map(({id,lines,cast,teams}, scene) => {
    const select = (seat:0|1|2) => {
      const group = actors.filter(a => a.role === cast[seat] && a.color === teams[seat])
      const previous = cast.slice(0,seat).filter((role,i) => role === cast[seat] && teams[i] === teams[seat])
      return group[(seed+scene+previous.length) % group.length]
    }
    const trio = [select(0),select(1),select(2)] as const
    let totalMs = 0
    const beats = lines.map(([speaker,,ru,en],line) => {
      const start = totalMs
      const extra = pauses ? (line*97+139*scene)%576 : 0
      const duration = (Math.max(1250,670+51*Math.max(ru.length,en.length))
        + (line === lines.length-1 ? 340 : 0) + extra)/speed
      totalMs += duration
      return {start,duration,speaker}
    })
    const mix = (voices=true) => scoreTrio(id,seed,beats,trio,totalMs,voices)
    return {id,trio,beats,totalMs,mix}
  })
