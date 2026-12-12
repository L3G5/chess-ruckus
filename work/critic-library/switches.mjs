import {start,go} from './start.mjs'
import assert from 'node:assert/strict'
const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
await start(async p=>{
 await go(p,{frequency:'off',speed:'normal'},[fen])
 const state=await p.evaluate(fen=>{
   const out=[]
   for(const [speed,autoZoom,slowCaptures] of [
     ['normal',true,true],['normal',true,false],['normal',false,true],
     ['normal',false,false],['fast',true,true],['reduced',true,true]
   ]){
     for(const undo of [true,false]){
       game.begin({...game.options,speed,autoZoom,slowCaptures},new Map(),[rules.fromFen(fen)])
       stage.orient(.67,.79,1.23)
       const camera=()=>[...stage.camera.projectionMatrix.elements,...stage.camera.matrixWorld.elements]
       const before=camera()
       const move=game.match.legal.find(m=>rules.play(game.match.home,m).san==='exd5')
       const turn=game.match.push(0,move,73)
       const duration=game.main.move(turn,null,game.time)
       game.main.tick(game.time+duration*.5)
       const midway=camera()
       const mask=game.main.canvas.classList.contains('closeup')
       const slow=game.main.motion.spec.slow
       if(undo){game.command('undo');game.main.tick(game.time+1)}
       else game.main.tick(game.time+duration+1)
       const end=camera()
       out.push({speed,autoZoom,slowCaptures,undo,duration,slow,mask,close:before.some((v,i)=>Math.abs(midway[i]-v)>.0001),
         restored:before.every((v,i)=>Math.abs(end[i]-v)<1e-6)&&!game.main.canvas.classList.contains('closeup')&&!game.main.busy,
         turns:game.match.turns.length})
     }
   }
   return out
 },fen)
 console.table(state)
 for(const row of state){
   const expectedZoom=row.autoZoom&&row.speed==='normal'
   assert.equal(row.slow,row.slowCaptures&&row.speed==='normal')
   assert.equal(row.mask,expectedZoom)
   assert.equal(row.close,expectedZoom)
   assert.equal(row.restored,true)
   assert.equal(row.turns,row.undo?0:1)
 }
 await go(p,{frequency:'off',speed:'normal'},[fen])
 await p.evaluate(()=>game.command('settings'))
 for(const selector of ['slowCaptures','autoZoom']) await p.locator('[name='+selector+']').uncheck()
 await p.locator('[data-tab=comedy]').click()
 for(const selector of ['slowCaptures','autoZoom']) assert.equal(await p.locator('[name='+selector+']').isChecked(),false)
 await p.locator('[data-do=apply]').click()
 assert.deepEqual(await p.evaluate(()=>[game.options.autoZoom,game.options.slowCaptures]),[false,false])
 await p.evaluate(()=>game.command('new'))
 await p.locator('[data-tab=comedy]').click()
 for(const selector of ['slowCaptures','autoZoom']) await p.locator('[name='+selector+']').check()
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[game.options.autoZoom,game.options.slowCaptures]),[false,false])
})
