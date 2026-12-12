// Standalone writers' room check. Run with: node --import tsx work/writers-room/audit.ts
import { createPosition, legalMoves, play, type Position } from '../chess/index'
import { Director, type BanterSettings } from './index'
import * as scenes from './repertoire'
import { captures, flirt } from './captures'
import { rivals } from './rivals'
import { companyFor } from './cast'
import type { Script } from './scripts'

function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
}

function choices(section: unknown): Script[] {
  if (!section || typeof section !== 'object') return []
  return 'line' in section ? [section as Script] : Object.values(section).flatMap(choices)
}

const profiles = [...companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')]).values()]
const scripts = choices([captures, flirt, scenes, rivals])
const lines = scripts.flatMap(s => [s.line, s.reply, s.callback].filter(Boolean) as string[])
const castLines = profiles.flatMap(p => [p.sample, p.move, p.takes, p.exits])
const all = [...lines, ...castLines]
console.log({ actors: profiles.length, scripts: scripts.length, pairs: choices(captures).length,
  rivalries: choices(rivals).length,
  language: scripts.filter(s => s.language).length, lines: lines.length, profileLines: castLines.length,
  distinct: new Set(all).size, duplicate: all.filter((line, i) => all.indexOf(line) !== i).length,
  longest: Math.max(...all.map(s => s.length)),
})
console.log('Long lines', all.filter(line => line.length > 42))
console.log('Long scenes', scripts.filter(s => s.line.length + (s.reply?.length ?? 0) > 68))
console.log('Repeated text', all.filter((line, i) => all.indexOf(line) !== i))

const campaigns = Array.from({ length: 100 }, (_, i) => {
  const pick = rng(100 + i)
  let pos = createPosition(i < 80 ? 'standard' : 'chess960', i * 7)
  const plies: [Position, ReturnType<typeof play>][] = []
  while (plies.length < 70) {
    const moves = legalMoves(pos)
    const captures = moves.filter(m => m.capture !== undefined)
    const pool = captures.length && pick() < 0.29 ? captures : moves
    const result = play(pos, pool[Math.floor(pick() * pool.length)])
    plies.push([pos, result])
    if (result.status.over) break
    pos = result.position
  }
  return plies
})

for (const frequency of ['off', 'rare', 'normal', 'often'] as const) {
  const settings: BanterSettings = { frequency, language: false, cheeky: false, antics: true }
  let spoken = 0, plies = 0, lines = 0, acts = 0, captures = 0, talkingCaptures = 0
  const roles: Record<string, number> = {}
  campaigns.forEach((game, gameIndex) => {
    const director = new Director(game[0][0], rng(1111 + gameIndex))
    const intro = director.opening(game[0][0], settings)
    const show = (frequency === 'normal' && process.argv.includes('--read') && gameIndex < 6)
    if (show) console.log('Game', gameIndex, intro?.lines[0]?.text)
    game.forEach(([pos, result], i) => {
      plies++
      if (result.captured) captures++
      const scene = director.afterMove(pos, result, i + 1, settings)
      if (!scene) return
      if (scene.stunt) acts++
      if (scene.lines.length) {
        spoken++
        lines += scene.lines.length
        if (result.captured) talkingCaptures++
        const role = scene.lines[0].speaker.role
        roles[role] = (roles[role] ?? 0) + 1
      }
      if (show) console.log(i + 1, result.san, scene.stunt?.kind ?? '',
        scene.lines.map(s => director.actor(s.speaker).name + ' “' + s.text + '”').join(' / '))
    })
  })
  console.log(frequency, { plies, spoken, 'speech%': (100 * spoken / plies).toFixed(1),
    lines, acts, 'talkingCaptures%': (100 * talkingCaptures / captures).toFixed(1), roles })
}
