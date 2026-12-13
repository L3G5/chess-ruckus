// From the repository root, run node work/critic-rules/draws.mjs en or replace en with ru.
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const language=process.argv[2]??'en'
assert.ok(language==='en'||language==='ru','Choose en or ru')
const root='work/critic-rules/.cache'
mkdirSync(root,{recursive:true})
const cacheDir=mkdtempSync(root+'/draws-')
const server=await createServer({
  configFile:false,cacheDir,logLevel:'error',
  server:{host:'127.0.0.1',port:5332,hmr:false},
})
let driver
try {
  await server.listen()
  driver=await browser()
  const page=await driver.newPage({viewport:{width:1280,height:800},locale:language==='ru'?'ru-RU':'en-US'})
  page.on('pageerror',error=>console.error(error))
  await page.goto(server.resolvedUrls.local[0]+'?lang='+language)
  await page.waitForFunction(()=>window.game?.time>30,undefined,{timeout:30000})
  const trials=await page.evaluate(async()=>{
    const {fromFen,parseSquare}=await import('/work/chess/index.ts')
    async function trial(line,fen,variant='standard'){
      game.menu.close()
      game.begin({...game.options,players:'local',variant,side:'w',index:518,
        speed:'fast',sound:false,frequency:'off',antics:true},
        new Map(),fen?[fromFen(fen,variant)]:undefined)
      for(const move of line.split(' ')){
        const count=game.match.turns.length
        game.touch(parseSquare(move.slice(0,2)))
        game.touch(parseSquare(move.slice(2)))
        if(game.match.turns.length!==count+1)throw Error('Move was rejected '+move)
        const deadline=performance.now()+10000
        while(game.main.busy){
          if(performance.now()>=deadline)throw Error('Timed out animating '+move)
          await new Promise(resolve=>setTimeout(resolve,30))
        }
      }
      const end=game.match.turns.at(-1)
      const state={variant,line:game.match.turns.map(t=>t.result.san).join(' '),outcome:game.match.outcome,
        status:end.result.status,live:document.querySelector('#live').textContent,reaction:end.reaction}
      game.command('moves')
      state.history=[...document.querySelectorAll('.history-list button')].slice(-2).map(x=>x.textContent)
      return state
    }
    return [
      // Repeat the checked position three times, starting from the normal opening.
      await trial('e2e4 d7d5 f1b5 b8c6 b5c4 c6b8 c4b5 b8c6 b5c4 c6b8 c4b5'),
      await trial('e4g5','8/7k/8/6r1/4N3/8/8/K7 w - - 0 55'),
      await trial('b2b8','7k/8/8/8/8/8/1R6/K7 w - - 99 76','chess960'),
      // Real mate takes priority when the halfmove clock reaches 100.
      await trial('g6g7','7k/8/5KQ1/8/8/8/8/8 w - - 99 76'),
    ]
  })
  console.log(JSON.stringify(trials,null,2))
  for(const [i,t] of trials.entries()){
    const mate=i===3
    assert.equal(t.outcome.reason,['threefold','insufficient','fifty-move','checkmate'][i])
    assert.equal(t.status.check,true)
    assert.equal(t.status.over,true)
    if(language==='ru')assert.match(t.live,mate?/Мат\. Победа белых\./:/Шах\. Ничья\./)
    else assert.match(t.live,mate?/Checkmate\. White wins\./:/Check\. Draw\./)
    if(mate)assert.match(t.reaction,/^mate(?:-|$)/)
    else assert.equal(t.reaction,'draw-'+t.outcome.reason)
    assert.match(t.line,mate?/#$/:/\+$/)
  }
}finally{
  await driver?.close()
  await server.close()
  rmSync(cacheDir,{recursive:true,force:true})
}
