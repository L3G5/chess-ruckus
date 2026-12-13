import assert from 'node:assert/strict'
import {createPosition,legalMoves,play,opposite,transfer,squareName} from '../chess/index.ts'
import {act,click,lab,log,move,nav,pause,ready,save,shot,signal,txt,wait} from './lab.mjs'
await lab('team','b',async({Ab,Bw,ps})=>{
 const match=[Ab,Bw].map((p,id)=>({p,id,name:id?'B':'A',pos:createPosition('bughouse',518,id?'B':'A'),drops:0,gifts:0}))
 function finish(b,ply) {
   const other=match[1-b.id]
   b.pos=ply.position
   if(ply.captured)other.pos=transfer(other.pos,ply.captured)
   assert.ok(!ply.status.over)
 }
 async function opponent(b) {
   await ready(b.p)
   const san=(await txt(b.p,'#last span')).split(' ').at(-1)
   const ply=legalMoves(b.pos).map(m=>play(b.pos,m)).find(q=>q.san===san)
   assert.ok(ply)
   log('Bot',b.name,san)
   finish(b,ply)
 }
 await opponent(match[0])
 await signal(Ab,'wait')
 await wait(Bw,'#team-live',/Подожди/)
 await signal(Bw,'yes')
 await wait(Ab,'#team-live',/OK/)
 await signal(Bw,'p')
 await wait(Ab,'#team-live',/Pawn/)
 await shot(Ab,'team-signals')
 await shot(Bw,'team-signals-ru')
 const rank=(ply,preferDrop)=>{
   if(ply.move.drop){
     const center=/[cdef][3456]/.test(squareName(ply.move.to))
     return (preferDrop?1000:-10)+(center?30:0)+(ply.status.check?20:0)
   }
   if(ply.captured)return 300+'pnbrq'.indexOf(ply.captured.role)
   const options=['e4','d5','d4','e5','Nf3','Nc6','Bc4','Bc5','Qh5','Qh4','Nf6','Qf6','Qf3']
   const opening=options.indexOf(ply.san)
   const again={...ply.position,turn:opposite(ply.position.turn),ep:null}
   const attacks=legalMoves(again).filter(m=>m.capture!==undefined).length
   return attacks*4+(ply.status.check?7:0)+(opening===-1?0:14-opening)
 }
 async function playHuman(b){
   const p=b.p,other=match[1-b.id]
   const list=legalMoves(b.pos).filter(m=>!m.promotion&&!m.castle).map(m=>play(b.pos,m))
   list.sort((a,c)=>rank(c,!b.drops)-rank(a,!b.drops))
   const best=list[0]
   const m=best.move
   let origin
   if(m.drop){
     const i=b.pos.pockets[b.pos.turn].findIndex(x=>x.role===m.drop)
     await p.locator('.playable [data-drop="'+i+'"]').waitFor()
     origin='@'+i
     b.drops++
   }else origin=squareName(m.from)
   if(best.captured){
     await signal(other.p,best.captured.role)
     await wait(p,'#team-live',/Partner asks|Просьба напарника/)
     await signal(p,'yes')
     await wait(other.p,'#team-live',/Хорошо|OK/)
     b.gifts++
   }
   await move(p,origin,squareName(m.to),best.san)
   finish(b,best)
   if(m.drop&&!b.id){
     await click(p,'#last')
     await pause(p)
     await shot(p,'team-drop-replay')
     await click(p,'[data-film=locale]')
     await shot(p,'team-drop-replay-ru')
     await p.keyboard.press('Escape')
   }
   await opponent(b)
   if(best.captured)await shot(other.p,'team-gift-'+b.name)
 }
 for(let i=0;i<8&&match.some(b=>!b.gifts||!b.drops);i++){
   for(const b of [match[1],match[0]]){
     if(b.gifts&&(!b.pos.pockets[b.pos.turn].length||b.drops))continue
     await playHuman(b)
   }
 }
 log('Captures and drops',match.map(b=>[b.gifts,b.drops]))
 await shot(Bw,'team-after')
 await nav(Ab,'resign')
 await act(Ab,'giveup')
 const files=await Promise.all(ps.map(async p=>{
   await p.locator('dialog.result[open]').waitFor()
   log(await txt(p,'#modal-title'))
   await act(p,'moves')
   return save(p)
 }))
 assert.equal(files[0],files[1])
 log('Same record',files[0].split('\n').at(-2))
 assert.equal(files[0].match(/"CPU"/g).length,2)
 assert.ok(match.every(b=>b.drops>0&&b.gifts>0))
},{firefox:!!process.env.TRY_FIREFOX})
