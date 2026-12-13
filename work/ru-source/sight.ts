import {parseSquare} from '../chess'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {center} from '../../src/art/stage'
import {spectator} from '../../src/art/framing'
import {camera} from '../ru-angle/harness'

const moves='e2e3 h7h6 g2g4 b7b5 f1b5 b8a6 b5d7 d8d7 c2c4 c8b7 e1e2 a8c8 d2d3 h8h7 c1d2 d7d4 g1h3 d4f4 e3f4 b7h1 f2f3 a6b4 e2e3 b4d3 d2c3 c8d8 c3f6 d3f4 f6g7'
for(const style of ['court','festival'] as const){
 const options={...defaults(),speed:'normal' as const,style,autoZoom:true,antics:true}
 const match=new Match(options)
 for(const m of moves.split(' '))match.push(0,{from:parseSquare(m.slice(0,2)),to:parseSquare(m.slice(2))},42)
 const bishop={...match.turns.at(-1)!,interlude:false,encore:false}
 const shot=camera(options,bishop,Math.PI)
 const actors=new Map()
 bishop.before.board.forEach((p,square)=>{if(p)actors.set(p.id,{model:{piece:p},square})})
 const stage={actors,style} as Parameters<typeof spectator>[0]
 const {from,to}=bishop.result.move
 const seen=[]
 for(let i=1;i<=100;i++){
  const a=spectator(stage,center(from!),center(to),[from!,to],shot.angle!,i/100)
  if(a?.id==='A:f7'&&a.side===1)seen.push(i)
 }
 console.log(style,seen)
}
