import {run,ready,sync,play,summary,nav,dlg,phone,tiny} from './lab.mjs'

await run(async({room,pages})=>{
  const {Ab,Bw}=await room('team','b')
  await sync(pages,1)
  await summary(Ab,'after-first-en')
  await summary(Bw,'opening-ru')
  await play(Ab,'e7','e5')
  await summary(Ab,'thinking-en')
  await play(Bw,'e2','e4')
  await sync(pages,5)
  await summary(Bw,'replied-ru')
  await summary(Ab,'replied-en')
  for(const p of [Ab,Bw]){
    const fromTo=await p.evaluate(()=>{
      const m=game.match,legal=m.legal, move=legal.find(m=>m.capture!==undefined)??legal.find(m=>m.from!=null)
      const sq=n=>'abcdefgh'[n%8]+(1+(n>>3))
      return [sq(move.from),sq(move.to)]
    })
    await play(p,...fromTo)
  }
  await sync(pages,9)
  await summary(Ab,'nine-en')
  await summary(Bw,'nine-ru')
  await nav(Bw,'resign')
  await dlg(Bw,'giveup')
  await Promise.all(pages.map(p=>p.waitForSelector('dialog.result[open]')))
  await summary(Bw,'resigned-ru')
  await summary(Ab,'friend-resigned-en')
  await dlg(Bw,'again')
  await summary(Ab,'friend-voted-en')
  await dlg(Ab,'again')
  await Promise.all(pages.map(p=>p.waitForFunction(()=>game.room.frame.round===2)))
  await sync(pages,1)
},5472)
