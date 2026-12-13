import assert from 'node:assert/strict'
import {phones,setup,join,ready,seat,tap,act,nav,wait,shot,read,live,move,signal,turn,land,narrow,choice,lang} from './phone.mjs'

// Read the board and legal destinations, then make every play with two taps.
// Bot openings vary. Prefer a trade, then use the first piece that arrives.
async function choose(page,drop=false){
  await turn(page)
  return page.evaluate(drop=>{
    const m=game.match
    const pos=m.home
    const square=n=>'abcdefgh'[n%8]+String((n>>3)+1)
    const moves=m.legal.filter(move=>!move.promotion&&!move.castle).map(move=>{
      const {from,to,capture}=move
      const target=square(to)
      const attack=capture===undefined?'':pos.board[capture]?.role
      const source=move.drop?'@'+pos.pockets[pos.turn].findIndex(p=>p.role===move.drop):square(from)
      let score=attack?100:0
      if(move.drop)score=drop?200:-1
      const opening=['d7d5','e7e5','e2e4','d2d4','c7c5','c2c4','g8f6','g1f3','b8c6','b1c3']
      const i=opening.indexOf(source+target)
      if(i>=0)score+=30-i
      if(/[cdef][3456]/.test(target))score+=5
      if(/[de][45]/.test(target))score+=5
      return {source,target,attack,score}
    })
    return moves.sort((a,b)=>b.score-a.score)[0]
  },drop)
}
async function sendPiece(p,guest){
  for(let n=0;n<7;n++){
    const {source,target,attack}=await choose(p)
    if(attack){
      await signal(guest,attack)
      await wait(p,r=>game.room.frame.signals.partner?.need===r,attack)
      await signal(p,'yes')
      await wait(guest,()=>game.room.frame.signals.mine?.answer==='yes')
    }
    await move(p,source,target)
    if(attack){
      await wait(guest,()=>!game.room.frame.signals.mine)
      await guest.locator('.playable [data-drop="0"]').waitFor()
      console.log('Received',await guest.locator('.playable [data-drop="0"]').getAttribute('aria-label'))
      return
    }
  }
  throw Error('No trade yet')
}
await phones(async open=>{
  if(process.argv.includes('local')){
    const p=await open()
    await lang(p,'ru')
    await setup(p,'local','team','b')
    await turn(p)
    console.log('Opening A',await read(p,'#last'),await read(p,'#turn'))
    const reply=await choose(p)
    await move(p,reply.source,reply.target)
    await tap(p,'#other')
    await wait(p,()=>game.match.view===1)
    await turn(p)
    console.log('Opening B',await read(p,'#player h2'),await read(p,'#turn'))
    await move(p,'e2','e4')
    await turn(p)
    console.log('After B bot',await read(p,'#last'),await read(p,'#turn'))
    await nav(p,'undo')
    await turn(p)
    assert.equal(await p.locator('#last').isVisible(),false)
    await nav(p,'moves')
    await act(p,'redo')
    await turn(p)
    console.log('B restored',await read(p,'#last'))
    await tap(p,'#other')
    await wait(p,()=>game.match.view===0)
    await turn(p)
    console.log('After A bot',await read(p,'#last'),await read(p,'#turn'))
    await nav(p,'resign')
    await act(p,'giveup')
    await p.locator('dialog.result[open]').waitFor()
    await act(p,'again')
    await turn(p)
    console.log('A rematch',await read(p,'#last'),await read(p,'#turn'))
    return
  }
  const h=await open(),invite=await setup(h,'online','team','b')
  const b=await open(undefined,land)
  await lang(b,'ru')
  await nav(b,'new')
  await choice(b,'players','online')
  await choice(b,'access','join')
  const code=new URLSearchParams(new URL(invite).hash.slice(1)).get('room')
  await b.locator('#join-code').fill(code)
  await tap(b,'dialog [data-tab=cast]')
  console.log('Join setup, board choices',await b.locator('.cast-select [data-field=board]').allTextContents())
  await tap(b,'dialog [data-tab=match]')
  await b.locator('#join-code').press('Enter')
  await ready(h,2)
  assert.equal(await seat(b),'Bw')
  console.log('Guest seats',await read(b,'.seating'))
  await act(h,'launch')
  await Promise.all([h,b].map(live))
  await nav(b,'cast')
  console.log('Once playing, board choices',await b.locator('.cast-select [data-field=board]').allTextContents())
  await act(b,'cancel')
  await signal(h,'wait')
  await signal(b,'yes')
  await signal(b,'n')
  await signal(h,'no')
  await wait(b,()=>game.room.frame.signals.mine?.answer==='no')
  await tap(b,'#ask-team')
  console.log('Team signals',await read(b,'#team-live'))
  await shot(b,'signals-land')
  await tap(b,'#team-card .pop-close')
  await b.setViewportSize(narrow)
  await sendPiece(h,b)
  await turn(h)
  await b.reload()
  await ready(h,1)
  await join(b)
  await live(b)
  console.log('After guest reload',await read(b,'#turn'),await read(b,'#my-pocket'))
  const drop=await choose(b,true)
  assert.ok(drop.source.startsWith('@'))
  await move(b,drop.source,drop.target)
  await turn(b)
  await signal(b,'r')
  await wait(h,()=>game.room.frame.signals.partner?.need==='r')
  await h.reload()
  await act(h,'resume')
  await ready(h,2)
  console.log('Guest outstanding signal on host restore',await read(b,'#team-live'))
  if(await h.locator('dialog.room[open]').isVisible())await act(h,'cancel')
  await Promise.all([h,b].map(live))
  await turn(h)
  await turn(b)
  await nav(b,'resign')
  await act(b,'giveup')
  await Promise.all([h,b].map(p=>p.locator('dialog.result[open]').waitFor()))
  console.log('Results',await read(h,'#modal-title'),await read(b,'#modal-title'))
  await act(h,'again')
  await wait(b,()=>game.room.frame.votes.length===1)
  await act(b,'again')
  await Promise.all([h,b].map(p=>wait(p,()=>game.room.frame.round===2&&!game.menu.open)))
  await move(b,'e2','e4')
  await turn(b)
  console.log('Rematch reply',await read(b,'#last'))
})
