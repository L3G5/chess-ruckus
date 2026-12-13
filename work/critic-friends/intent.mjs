import {run,ready,sync,play,summary,setup,desk,phone,tiny} from './lab.mjs'

await run(async({open,room,pages})=>{
  const p=await open(null,'ru',phone)
  const observe=async p=>p.evaluate(()=>{
    window.timeline=[]
    const watch=()=>{
      const {match:m}=game
      if(!m.bughouse)return
      const active=board=>m.human(board,m.positions[board].turn)?'human':'bot'
      const event={home:active(m.view),away:active(m.away),homeText:document.querySelector('#turn').textContent,
        awayText:document.querySelector('#partner').innerText,awayBusy:game.partner?.busy,
        botPlan:!!game.jobs[m.away]?.move,ply:m.turns.length}
      if(JSON.stringify(event)!==JSON.stringify(window.timeline.at(-1)))window.timeline.push(event)
    }
    setInterval(watch,50)
  })
  await observe(p)
  await setup(p,'local','team','w')
  await play(p,'e2','e4')
  await p.waitForFunction(()=>game.match.turns.length>=3)
  await ready(p)
  console.log('Team, single screen',await p.evaluate(()=>window.timeline))
  await p.evaluate(()=>window.timeline=[])
  await p.setViewportSize(desk)
  await setup(p,'cpu','team','b')
  await p.waitForFunction(()=>game.match.moves(1).length>=3)
  await ready(p)
  await summary(p,'solo-ru')
  console.log('Solo, ally bot',await p.evaluate(()=>window.timeline))
  await p.close()
  pages.pop()
  const {Aw,Bb}=await room('team','w')
  await sync(pages,1)
  await Promise.all(pages.map(observe))
  await Promise.all([play(Aw,'e2','e4'),play(Bb,'e7','e5')])
  await sync(pages,5)
  console.log('Team, two screens',await Promise.all(pages.map(p=>p.evaluate(()=>window.timeline))))
},5476)
