import assert from 'node:assert/strict'
import {room,log,nav,all,dlg,wait} from '../critic-publicroom/players.mjs'
import {compare,play} from '../critic-publicroom/controls.mjs'

const four=process.env.FOUR==='1'
const rules={variant:four?'bughouse':'standard',test:'resume',lang:'ru'}
const lobby=async p=>{
  if(!await p.locator('dialog.room[open]').count())await nav(p,'room')
  await p.locator('dialog.room[open]').waitFor()
}
const back=async p=>{
  if(await p.locator('dialog.room[open]').count())await p.locator('footer [data-do=cancel]').click()
  await p.locator('dialog[open]').waitFor({state:'hidden'})
}
await room(rules,async({ps,h,Aw,Ab,Bw,Bb,connect})=>{
  await play(Aw,'e2','e4','e4')
  if(four)await play(Bw,'d2','d4','d4')
  const before=await compare(ps)
  const guest=ps[1]
  await guest.reload({waitUntil:'commit'})
  await wait(guest,'dialog [data-do=apply]',/Вернуться|Rejoin/)
  await lobby(h)
  await wait(h,'.room-title span',(ps.length-1)+' / '+ps.length)
  await connect(h,guest,ps.length-1,'reload')
  await all(ps,back)
  assert.equal(await compare(ps),before)
  log('Guest resumed, held seat and record restored')
  await play(Ab,'e7','e5','e5')
  if(four)await play(Bb,'g8','f6','Nf6')
  const full=await compare(ps)
  await h.reload({waitUntil:'commit'})
  await dlg(h,'resume')
  await h.locator('nav [data-do=room]').waitFor()
  await lobby(h)
  for(const [i,p] of ps.entries()){
    if(!i)continue
    await connect(h,p,i,'return')
  }
  await all(ps,back)
  assert.equal(await compare(ps),full)
  await play(Aw,'g1','f3','Nf3')
  await play(Ab,'b8','c6','Nc6')
  if(four){
    await play(Bw,'c2','c4','c4')
    await play(Bb,'g7','g6','g6')
  }
  assert.match(await compare(ps),/Nc6/)
  log('Host resumed, all seats retained, follow-up moves recorded')
})
