import {startingBoards} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {companyFor} from '../writers-room/cast'
import {Director} from '../writers-room'
import {exercise} from '../russian-comedy/capture-positions'
import {ru} from '../../src/i18n'
import {play} from '../chess'
import {productionFor} from '../eras'
import {first} from '../ru-pair-lines/first'
import {pairReadings} from '../russian-comedy/pairs'
import assert from 'node:assert/strict'
const boards=startingBoards({...defaults(),variant:'bughouse'})
const cast=companyFor(boards)
const named=(name:string)=>boards.flatMap(b=>b.board).find(p=>p&&cast.get(p.id)?.name===name)!
for (const [a,b,key,line,style] of [
 ['Jem','Basil','pb',5,'modern'],
 ['Len','Agnes','pb',1,'court'],
 ['Port','Rita','nr',2,'modern'],
] as const){
 const who=named(a),target=named(b)
 const {turn}=exercise(who.role,target.role,'first')
 const start=turn.before
 const move={...turn.result.move}
 if (who.color==='b'){
   start.turn='b'
   start.board=start.board.map((_,sq)=>start.board[sq^56])
   move.from=move.from!^56
   move.to^=56
   move.capture=move.to
   for (const p of start.board)if(p)p.color=p.color==='w'?'b':'w'
 }
 start.board[move.from!]=who
 start.board[move.to]=target
 const result=play(start,move)
 const queue:number[]=[]
 const d=new Director(boards,()=>queue.shift()??0,style)
 if(productionFor(style).conversation(a,b))queue.push(0)
 const row=first[key][line]
 const i=pairReadings(key,style).findIndex(s=>s.line===row[2])
 queue.push(0,(i+.01)/6)
 const scene=d.afterMove(start,result,1,{...defaults(),style},{actedCapture:true})
 assert.equal(scene?.lines[0].text,row[2])
 console.log(result.san,scene?.lines.map(l=>ru(d.actor(l.speaker).name)+' '+ru(l.text)).join(' / '))
}
