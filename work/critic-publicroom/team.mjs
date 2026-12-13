// Use locally reconstructed positions to follow variable bot replies. All moves
// are read from the public Last move button. Both humans use the real board.
import assert from 'node:assert/strict'
import {createPosition,legalMoves,squareName,play as chess,transfer,opposite} from '../chess/index.ts'
import {room,log,all,val,snap,yours} from './players.mjs'
import {play,signal,signalSeen,cleanSignal,compare,resign,rematch} from './controls.mjs'
const side=process.argv.includes('white')?'w':'b'
const rules={test:'team-'+side,lineup:'team',lang:'ru',side}
await room(rules,async ({ps,h,Aw,Ab,Bw,Bb,seats})=>{
 const black=Ab||Bb,white=Aw||Bw
 const boards=[black,white].map(p=>{
   const board=p===h?'A':'B'
   return {p,board,pos:createPosition('bughouse',518,board),delivered:0,drops:0}
 })
 const partner=b=>boards.find(other=>other!==b)
 const follow=(b,played)=>{
   const other=partner(b)
   b.pos=played.position
   if(played.captured)other.pos=transfer(other.pos,played.captured)
 }
 async function bot(b) {
   await yours(b.p)
   const last=await val(b.p,'#last span')
   const san=last.split(' ').at(-1)
   const played=legalMoves(b.pos).map(m=>chess(b.pos,m)).find(s=>s.san===san)
   assert(played,'Unexpected bot move '+last)
   follow(b,played)
   log('Bot on',b.board,last)
 }
 function pick(b,drop) {
   const {pos}=b
   const prefers=pos.turn==='w'?['e4','d4','Qh5','Qf3','Bc4','Nf3']:['d5','e5','Qh4','Qf6','Bc5','Nf6']
   const score=played=>{
     if(played.captured)return 500
     if(played.move.drop) {
       const s=squareName(played.move.to)
       return (played.status.check?100:0)+(/[cdef][3456]/.test(s)?40:0)+(/d[45]/.test(s)?30:0)
     }
     const pos2={...played.position,turn:opposite(played.position.turn),ep:null}
     const threats=legalMoves(pos2).filter(m=>m.capture!==undefined).length
     return threats*3+(played.status.check?4:0)+Math.max(0,15-3*prefers.indexOf(played.san))*(prefers.includes(played.san)?1:0)
   }
   const moves=legalMoves(pos).filter(m=>!m.castle&&!m.promotion&&!!m.drop===drop)
   return moves.map(m=>chess(pos,m)).sort((a,b)=>score(b)-score(a))[0]
 }
 async function turn(b,drop=false) {
   const other=partner(b)
   const chosen=pick(b,drop)||pick(b,false)
   assert(chosen,'No reply available')
   const {move:m,san,captured}=chosen
   let from
   if(m.drop){
     const index=b.pos.pockets[b.pos.turn].findIndex(p=>p.role===m.drop)
     const label=await b.p.locator('#my-pocket [data-drop="'+index+'"]').getAttribute('aria-label')
     log('Choosing',label,'on board',b.board)
     from='@'+index
     b.drops++
   }else from=squareName(m.from)
   if(captured){
     await signal(other.p,captured.role)
     await signalSeen(b.p,/Partner asks|Просьба напарника/)
     await signal(b.p,'yes')
     await signalSeen(other.p,/OK|Хорошо/)
   }
   await play(b.p,from,squareName(m.to),san)
   follow(b,chosen)
   if(captured){
     await all(ps,cleanSignal)
     const n=other.pos.pockets[other.pos.turn].length
     await other.p.locator('#my-pocket [data-drop]').nth(n-1).waitFor()
     other.delivered++
     log('Received on',other.board,await val(other.p,'#reserve-live'))
   }
   await bot(b)
 }
 const [dark,light]=boards
 await bot(dark)
 await all(ps,yours)
 await Promise.all([signal(h,'q'),signal(ps[1],'wait')])
 await signalSeen(h,/Подожди/)
 await signalSeen(ps[1],/Queen/)
 await signal(ps[1],'no')
 await signalSeen(h,/Не могу/)
 await snap(h,'two-signals')
 await signal(h,'withdraw')
 await turn(light)
 await all(ps,cleanSignal)
 for(let cycle=0;cycle<8&&boards.some(b=>!b.drops);cycle++) {
   for(const b of boards) {
     if(!b.drops&&b.pos.pockets[b.pos.turn].length)await turn(b,true)
     else if(!partner(b).delivered)await turn(b)
   }
 }
 assert(boards.every(b=>b.drops>0&&b.delivered>0))
 await all(ps,yours)
 await snap(ps[1],'after-drops')
 const data=await compare(ps)
 assert.match(data,/\[Variant "Bughouse"\]/)
 assert.match(data,/\d+[ab]\. [PNBRQ]@/)
 assert.match(data,/\d+[AB]\. [PNBRQ]@/)
 assert.equal(data.match(/"CPU"/g)?.length,2)
 assert.deepEqual(await resign(ps[1],ps),['Победа соперников','Rivals win'])
 await rematch(ps,seats)
 await all(ps,yours)
 assert.match(await compare(ps),/\[Round "2"\]/)
})
