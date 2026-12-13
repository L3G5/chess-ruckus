// Optional independent move and position comparison. Python package already
// installed under work/chess/.reference for that engine's differential tests.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { legalMoves, squareName, toFen, type Move } from '../chess'
import { inBlack, routes } from './routes'

const uci = (move: Move) => (move.from === null ? move.drop!.toUpperCase() + '@' : squareName(move.from))
    + squareName(move.to) + (move.promotion ?? '')

const games = [...routes()].flatMap(m => [m, inBlack(m)]).map(match => match.turns.map(({board, result, positions}) => ({
  board,
  move: uci(result.move),
  san: result.san,
  positions: positions.map(p => ({fen:toFen(p), legal:legalMoves(p).map(uci).sort()})),
})))
const script = fileURLToPath(new URL('./reference.py', import.meta.url))
console.log(execFileSync('python3', ['-B', script], {input:JSON.stringify(games), encoding:'utf8'}).trim())
