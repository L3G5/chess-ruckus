import {start,go,shot} from './start.mjs'
import assert from 'node:assert/strict'
const fixtures=[
 ['slap','4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1','e4',false,'slap'],
 ['rude','4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1','Qd2',true,'rude'],
 ['mock','4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1','Qd2',false,'mock'],
 ['slap-clap','4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1','e4',false,'slap-clap',1],
 ['slap-return','4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1','e4',false,'slap-return',2],
 ['mock-crown','4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1','Qd2',false,'mock-crown',1],
 ['mock-bow','4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1','Qd2',false,'mock-bow',2],
 ['flirt','rnbqkbnr/ppp1pppp/2N5/8/8/8/PPPP1PPP/R1BQKBNR w KQkq - 0 2','Nxd8',true],
 ['alarm','4k3/8/8/8/8/8/8/1R2K3 w - - 0 1','Rb8',false,'alarm'],
 ['mate','7k/5K2/6Q1/8/8/8/8/8 w - - 0 1','Qg7',false,'mate']
]
await start(async p=>{
 for(const [id,fen,san,cheeky,reaction,take=0] of fixtures){
   await go(p,{speed:'normal',frequency:'often',cheeky,language:false,antics:true},[fen])
   const expected=await p.evaluate(({san,take})=>{
     game.director.random=()=>0
     game.voice.hide()
     game.director.ply=-1
     game.director.spoke=-Infinity
     game.voice.cooldown=0
     game.voice.spoken.length=0
     const move=game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
     if(!move) throw Error('missing move '+san)
     // Ten slap and imitation takes, six ensemble takes. Start both cycles
     // at zero so this test still visits the original three gestures.
     // With Nxd8, 30 also draws a capture eligible for the opt-in scene.
     game.perform(0,move,30+take)
     game.jobs=[];game.bots.forEach(b=>b.cancel())
     game.time=game.main.finalTime+1
     game.main.tick(game.time)
     game.endingAt=0
     const turn=game.match.turns[0],stunt=turn.scene?.stunt
     game.command('moves')
     return {lines:turn.remarks.map(s=>s.name+' '+s.text),seed:turn.seed,move:turn.result.move,stunt:stunt&&[stunt.actor.id,stunt.target.id],reaction:turn.reaction}
   },{san,take})
   const replay=async()=>{
     await p.locator('[data-replay="0"]:not([data-part])').click()
     await p.waitForSelector('#preview')
     return p.evaluate(()=>{
       const l=game.menu.library
       l.pause()
       l.seek(.5)
       return {seed:l.seed,clip:l.clip.id,lines:[...document.querySelectorAll('#exchange p')].map(e=>e.textContent),reaction:!!document.querySelector('#after-move:not([hidden]) [data-film=reaction]')}
     })
   }
   const r=await replay()
   assert.equal(r.seed,expected.seed)
   assert.deepEqual(r.lines,expected.lines)
   assert.equal(expected.reaction,reaction)
   assert.equal(r.reaction,!!reaction)
   if(id==='flirt')assert.equal(r.clip,'nxq-flirt')
   if(reaction){
     await p.locator('[data-film=reaction]').click()
     const follow=await p.evaluate(()=>{
       const l=game.menu.library
       l.pause()
       l.seek(.45)
       return {clip:l.clip.id,actors:[l.theatre.cast.lead.id,l.theatre.cast.partner.id],lines:[...document.querySelectorAll('#exchange p')].map(e=>e.textContent)}
     })
     assert.equal(follow.clip,reaction)
     assert.deepEqual(follow.lines,expected.lines)
     if(expected.stunt)assert.deepEqual(follow.actors,expected.stunt)
     await shot(p,'watch-'+id)
     await p.locator('[data-film=reaction]').click()
     assert.equal(await p.evaluate(()=>game.menu.library.clip.id),r.clip)
   }
   await p.keyboard.press('Escape')
   await p.evaluate(()=>{
     game.apply({...game.options,cheeky:false,antics:false},game.photos)
     game.jobs=[];game.bots.forEach(b=>b.cancel())
     game.command('moves')
   })
   const restricted=await replay()
   assert.equal(restricted.reaction,false)
   if(cheeky){
      assert.deepEqual(restricted.lines,[])
      assert.equal(restricted.clip.includes('flirt'),false)
   }
   await p.keyboard.press('Escape')
   const saved=await p.evaluate(()=>{
     game.command('undo')
     const none=game.voice.spoken.length
     game.command('redo')
     const restored=game.voice.spoken.map(s=>s.name+' '+s.text)
     game.jobs=[];game.bots.forEach(b=>b.cancel())
     return {none,restored}
   })
   assert.equal(saved.none,0)
   assert.deepEqual(saved.restored,expected.lines)
   console.log(id,r.clip,'lines',r.lines.length,'reaction',r.reaction,'after opt out',restricted.lines.length)
 }
 await go(p,{speed:'reduced',frequency:'normal',cheeky:false,language:false,antics:true})
 await p.keyboard.press('l')
 const report=await p.evaluate(()=>{
    const l=game.menu.library
    const sample=()=>document.querySelector('#exchange').innerText
    const before=sample(),position=l.position,seed=l.seed
    const button=document.querySelector('[data-film=lines]')
    const title=button.title
    button.click()
    return {title,changed:before!==sample(),samePosition:l.position===position,sameSeed:l.seed===seed}
 })
 console.log('Next exchange',report)
 assert.ok(report.changed&&report.samePosition&&report.sameSeed)
})
