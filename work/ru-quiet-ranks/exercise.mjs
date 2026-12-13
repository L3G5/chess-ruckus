import assert from 'node:assert/strict'
import { lines } from './lines.ts'
import { fromFen, parseSquare, play } from '../chess/index.ts'
import { Director } from '../writers-room/index.ts'
import { defaults } from '../../src/game/options.ts'
import { ru } from '../../src/i18n/index.ts'

const styles = { court:1, festival:1, medieval:2, modern:3 }
let checks = 0
let scenarios = 0
const seen = new Set()
for (const [key,pairs] of Object.entries(lines)) {
  const role=key[0],routine=Number(key.slice(1))
  for(const white of [true,false]) {
    const fen=white
      ? '6k1/7p/8/8/8/3'+role.toUpperCase()+'4/8/4K3 w - - 0 1'
      : '4k3/8/3'+role+'4/8/8/8/7P/6K1 b - - 0 1'
    const from = parseSquare(white ? 'd3' : 'd6')
    const to = parseSquare((role==='p'?'d':'f')+(white?4:5))
    for(const variant of ['standard','chess960','bughouse']) {
      const boards = (variant==='bughouse'?['A','B']:['A']).map(id=>fromFen(fen,variant,id))
      for(const pos of boards) {
        const result = play(pos,{from,to})
        assert.ok(!result.status.over && !result.status.check && !result.captured)
        for(const [style,part] of Object.entries(styles)) {
          const cfg = {...defaults(), style, variant, language:false, cheeky:false}
          const d = new Director(boards.length===1 ? pos : boards,()=>0,style)
          for(const [ply,index] of [[1,0],[4,part]]) {
            const scene=d.afterMove(pos,result,ply,cfg,{routine})
            const [expectedRu,expectedEn]=pairs[index]
            const name=[key,style,result.piece.id,variant,index].join('/')
            assert.ok(!scene?.language&&!scene?.cheeky)
            assert.equal(scene?.lines.length,1,name)
            assert.equal(scene.lines[0].speaker.id,result.piece.id,name)
            assert.equal(scene.lines[0].text,expectedEn,name)
            assert.equal(ru(scene.lines[0].text),expectedRu,name)
            seen.add(expectedEn)
            checks++
          }
          scenarios++
        }
      }
    }
  }
}
assert.equal(seen.size,96)
console.log('Tested',scenarios,'quiet move scenarios and',checks,'bilingual deliveries across',seen.size,'pairs.')
console.log('Both colors, no queens, one-square pawn steps, knight jumps, all four casts, standard, Chess960 and both Bughouse boards, strong language and cheeky settings off.')
