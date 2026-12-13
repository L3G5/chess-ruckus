// From the repository root, run node work/critic-rules/redo.mjs.
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const root='work/critic-rules/.cache'
mkdirSync(root,{recursive:true})
const cacheDir=mkdtempSync(root+'/redo-')
const server=await createServer({
  configFile:false,cacheDir,logLevel:'error',
  server:{host:'127.0.0.1',port:5323,hmr:false},
})
let driver
try {
  await server.listen()
  driver=await browser()
  const page=await driver.newPage({viewport:{width:1280,height:800}})
  page.on('pageerror',error=>console.error(error))
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.game?.time>30,undefined,{timeout:30000})
  const trial=await page.evaluate(async()=>{
    function state(){
      return {
        view:game.match.view,
        turns:game.match.turns.map(t=>(t.board?'B':'A')+' '+t.result.san),
        canRedo:game.match.canRedo,
        scheduled:game.jobs.map(job=>job?Math.round(job.readyAt-game.time):null),
      }
    }
    function wait(label,predicate){
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>{
          cancelAnimationFrame(frame)
          reject(Error('Timed out waiting for '+label+' '+JSON.stringify(state())))
        },15000)
        let frame
        function poll(){
          if(!predicate())frame=requestAnimationFrame(poll)
          else {clearTimeout(timeout);resolve()}
        }
        poll()
      })
    }
    game.begin({...game.options,players:'local',lineup:'team',variant:'bughouse',side:'w',
      level:'casual',speed:'normal',sound:false,frequency:'off'})
    // Any of the CPU's White openings on B permits a Black d7-d5 reply.
    await wait('B White to open',()=>game.match.turns.length===1&&!game.partner.busy)
    game.touch(12)
    game.touch(28) // A White e2-e4
    game.command('switch')
    await wait('the handoff to B',()=>game.match.view===1)
    game.touch(51)
    game.touch(35) // B Black d7-d5 before the CPU replies on A
    const interleaved=state()
    await wait('both CPU replies',()=>game.match.turns.length>=5&&!game.partner.busy&&!game.main.busy)
    const initial=state()
    game.command('undo')
    game.command('undo')
    const undo=state()
    game.command('redo')
    const partial=state()
    // Allow enough time for the old automatic reply to erase the second Redo.
    const end=game.time+2200
    await wait('a pause between Redo commands',()=>game.time>end)
    const paused=state()
    game.command('redo')
    return {interleaved,initial,undo,partial,paused,restored:state()}
  })
  console.log(JSON.stringify(trial,null,2))
  assert.deepEqual(trial.interleaved.turns.slice(1),['A e4','B d5'])
  assert.equal(trial.initial.turns.length,5)
  assert.deepEqual(trial.undo.turns,trial.initial.turns.slice(0,1))
  assert.deepEqual(trial.partial.turns,trial.initial.turns.slice(0,2))
  assert.equal(trial.partial.canRedo,true)
  assert.equal(trial.partial.view,1)
  assert.equal(trial.paused.canRedo,true,'One Redo should preserve the remaining line')
  assert.deepEqual(trial.paused.turns,trial.partial.turns)
  assert.deepEqual(trial.restored.turns,trial.initial.turns)
  assert.equal(trial.restored.canRedo,false)
}finally{
  await driver?.close()
  await server.close()
  rmSync(cacheDir,{recursive:true,force:true})
}
