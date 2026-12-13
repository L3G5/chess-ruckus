import assert from 'node:assert/strict'
import {run,save} from './harness.mjs'
await run(async(p,snap)=>{
 const rows=[]
 await p.evaluate(async()=>{
   game.loop=()=>{}
   await new Promise(requestAnimationFrame)
   delete game.paused
   window.clearance=await import('/work/critic-cuts/clearance.js')
   window.pos=name=>{
      const sq=name.charCodeAt(0)-97+8*(+name[1]-1),pt=stage.where(sq,.1)
      const box=stage.canvas.getBoundingClientRect()
      return {x:box.left+pt.x,y:box.top+pt.y}
   }
 })
 const click=async square=>{const {x,y}=await p.evaluate(s=>pos(s),square);await p.mouse.click(x,y)}
 for(const [style,side] of [['modern','b'],['court','w']]){
   await p.evaluate(({style,side})=>{
      game.begin({...game.options,style,side,players:'local',turnBoard:false,sound:false,speed:'normal',zoomMoves:false})
      const push=game.match.push.bind(game.match)
      game.match.push=(board,move)=>push(board,move,[55,42,49,53,47,66,62,23,54,46,21,95][game.match.turns.length])
      game.director.random=()=>.271
      game.main.tick(game.time)
    },{style,side})
   let ply=0
   for(const token of 'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c7c6 f1c4 c8g4'.split(' ')){
      await click(token.slice(0,2))
      await click(token.slice(2))
      const log=await p.evaluate(()=>{
        const m=game.main.motion
        if(!m)throw Error('move failed '+JSON.stringify(game.selection))
        const {piece:lead,captured:partner,san}=m.turn.result
        lab.at(san==="Nc3"?.32:.5)
        return {
          n:game.match.turns.length,id:lead.id,role:lead.role,san,seed:m.spec.seed,variant:m.spec.variant,ms:m.duration,zoom:m.zoom,slow:m.spec.slow??false,
          gap:san==='exd5'?clearance.gap(stage,m.spec.seed,{lead,partner}):undefined,turn:game.match.home.turn,
          view:stage.view,actors:stage.actors.size,active:!!game.main.playing
        }
      })
      ply++
      console.log(style,ply,token,log.san,log.gap??'')
      assert.equal(log.n,ply)
      const capture=!!log.san.includes('x')
      assert.equal(log.zoom,capture)
      assert.equal(log.slow,capture)
      if(ply===3||ply===4||ply===5||ply===7)await snap('played-'+style+'-'+ply)
      const landed=await p.evaluate(()=>{
        lab.at(1.0001)
        game.time+=320
        game.main.tick(game.time)
        game.voice.tick(game.time)
        return {active:game.main.busy,actors:stage.actors.size,view:stage.view,
          placed:game.match.home.board.every((piece,i)=>!piece||stage.actors.get(piece.id)?.square===i)}
      })
      assert.equal(landed.active,false)
      assert.equal(landed.placed,true)
      assert.equal(landed.actors,log.actors-(capture?1:0))
      assert.deepEqual(landed.view,log.view)
      if(ply===3||ply===7){
        await p.keyboard.press('v')
        await p.locator('#preview').waitFor()
        log.replay=await p.evaluate(()=>{
          const v=game.menu.library
          v.pause()
          v.seek(.5)
          const t=v.theatre
          t.stage.scene.updateMatrixWorld(true)
          return {id:t.cast.lead.id,clip:v.clip.id,seed:v.seed,ms:t.duration,gap:t.cast.partner?clearance.gap(t.stage,v.seed,t.cast):undefined}
        })
        assert.equal(log.id,log.replay.id)
        assert.equal(log.seed,log.replay.seed)
        if(ply===3)assert(log.gap.all<.003&&log.replay.gap.all<.003)
        await snap('played-'+style+'-'+ply+'-replay')
        await p.keyboard.press('Escape')
        await p.locator('#preview').waitFor({state:'hidden'})
      }
      rows.push({...log,style,side,token,landed})
      save('played',rows)
   }
 }
})
