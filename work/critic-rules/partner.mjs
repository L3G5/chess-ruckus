import {createPosition,legalMoves,play,parseSquare,transfer,toFen} from '../chess/index.ts'
import {analyze} from '../chess/search.ts'
function line(board,text){
  let pos=createPosition('bughouse',518,board)
  for(const move of text.split(' '))pos=play(pos,{from:parseSquare(move.slice(0,2)),to:parseSquare(move.slice(2))}).position
  return pos
}
for(const [a,b] of [
  ['e2e4 e7e5 g1f3 b8c6','f2f4 e7e5 a2a3 f8c5 a3a4'],
  ['d2d4 d7d5 c2c4','e2e4 f7f5 f1c4 a7a6'],
]){
  const pos=line('A',a),partner=line('B',b)
  console.log('A',toFen(pos),'B',toFen(partner))
  for(const move of legalMoves(pos).filter(m=>m.capture!==undefined)){
    const take=play(pos,move)
    const other=transfer(partner,take.captured)
    console.log(take.san,legalMoves(other).filter(m=>m.drop).map(m=>play(other,m).san).filter(san=>san.endsWith('#')))
  }
  for(const level of ['casual','intermediate','strong']){
    for(const book of [true,false]){
      const freq={}
      for(let seed=0;seed<12;seed++){
        const report=analyze(pos,level,{partner,seed,book,depth:2,timeMs:1000})
        const san=play(pos,report.move).san
        freq[san]=(freq[san]||0)+1
      }
      const defaultAnswer=analyze(pos,level,{partner,seed:31,book})
      console.log(level,book,freq,play(pos,defaultAnswer.move).san,defaultAnswer.depth)
    }
  }
}
