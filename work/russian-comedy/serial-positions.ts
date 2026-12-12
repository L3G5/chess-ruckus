import { fromFen, parseSquare as sq, type Role } from '../chess'
import { Match } from '../../src/game/match'
import { proposeChapter } from '../../src/game/serial'
import { defaults,type Options } from '../../src/game/options'
import { series, type SerialId, type Ending } from './serials'

export function rehearsal(id:SerialId,ending:Ending){
  const {role}=series.get(id)!
  const options:Options={...defaults(),style:'medieval',frequency:'often',players:'local'}
  const board:Partial<Record<string,string>>={h8:'k',b1:'K',c7:'p'}
  const marks:Record<Role,string[]>={
    p:['a2','a3','a4','a5','b5','a7'],
    b:['c1','d2','e3','f4','f4','e8'],
    n:['d2','f3','g5','e4','e4','g8'],
    q:['a1','a2','a3','a4','a4','a4'],
    r:['a1','a2','a3','a4','a4','a4'],
    k:['e1','d2','e3','f4','f4','f4'],
  }
  if(role==='q'){
    delete board.h8
    board.h7='k'
  }
  if(role==='k')delete board.b1
  if(role==='p'){delete board.b1;board.e1='K'}
  const [from,first,middle,move,take,exit]=marks[role]
  board[from]=role.toUpperCase()
  if(ending==='take')board[take]='r'
  if(ending==='taken'||ending==='check')board[exit]='r'
  const ranks=Array.from('87654321',rank=>Array.from('abcdefgh',file=>board[file+rank]??'1').join('')
    .replace(/1+/g,empty=>String(empty.length)))
  const start=fromFen(ranks.join('/')+' w - - 0 1')
  const pairs=[[from,first],['c7','c6'],[first,middle]]
  if(ending==='check'||ending==='taken')pairs.push([exit,ending==='check'?'e4':middle])
  else pairs.push(['c6','c5'],[middle,ending==='take'?take:move])
  const moves=pairs.map(([from,to])=>({from:sq(from),to:sq(to)}))
  const match=new Match(options,[start])
  const turn=match.push(0,moves[0],0)
  while(turn.seed<2000&&proposeChapter(match.turns,turn,options)?.id!==id)turn.seed++
  if(turn.seed===2000)throw Error('Could not cast '+id)
  const seeds=moves.map((_,i)=>i?i*146+3:turn.seed)
  return {options,start,moves,seeds}
}
