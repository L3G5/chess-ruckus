import assert from 'node:assert/strict'
import {room,log,nav,all,wait,val,snap,yours} from './players.mjs'
import {play,compare,resign,rematch,aim} from './controls.mjs'
const variant=process.argv.includes('960')?'chess960':'standard'
const guest=process.argv.find(a=>a==='firefox'||a==='webkit')||'chromium'
const rules={test:variant+'-'+guest,variant,engines:['chromium',guest],side:variant==='chess960'?'b':'w'}
await room(rules,async({ps,Aw,Ab,seats})=>{
 if(variant==='standard'){
   await play(Aw,'f2','f3','f3')
   await play(Ab,'e7','e5','e5')
   await play(Aw,'g2','g4','g4')
   await play(Ab,'d8','h4','Qh4#')
   await all(ps,p=>p.locator('dialog.result[open]').waitFor())
   const titles=await all(ps,p=>val(p,'#modal-title'))
   log('Checkmate results',titles)
   assert.deepEqual(titles,['Opponent wins','Вы победили!'])
   await snap(Ab,'mate')
   assert.match(await compare(ps),/1\. f3 e5 2\. g4 Qh4# 0-1/)
   await all(ps,p=>nav(p,'resign')) // The navigation button now reads Result.
 }else{
   await all(ps,p=>wait(p,'#format',/960.*(?:#|№ )3/))
   await play(Aw,'f1','g1','O-O')
   await play(Ab,'f8','g8','O-O')
   await yours(Aw)
   log('Kings and rooks',await aim(Aw,'g1'),await aim(Aw,'f1'),await aim(Aw,'g8'),await aim(Aw,'f8'))
   await play(Aw,'d2','d4','d4')
   await play(Ab,'d7','d5','d5')
   await yours(Aw)
   await snap(Aw,'both-castled')
   const pgn=await compare(ps)
   assert.match(pgn,/\[Variant "Chess960"\]/)
   assert.match(pgn,/1\. O-O O-O 2\. d4 d5 \*/)
   assert.deepEqual(await resign(Aw,ps),['You win!','Победа соперника'])
 }
 await rematch(ps,seats)
 await play(Aw,'e2','e4','e4')
 await yours(Ab)
 await play(Ab,'e7','e5','e5')
 await yours(Aw)
 assert.match(await compare(ps),/\[Round "2"\]/)
})
