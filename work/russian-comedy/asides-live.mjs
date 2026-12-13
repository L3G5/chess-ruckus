// A real match and replay. Requires the development-only window.game.
import {withReel} from './preview.mjs'
import {defaults} from '../../src/game/options.ts'
import {ru} from '../../src/i18n/index.ts'
import {availableClips,scriptsFor} from '../../src/library/catalogue.ts'
import {moveAsides} from '../ru-quiet-lines/index.ts'
import assert from 'node:assert/strict'

await withReel('spoken',async({p,engine,el,film,snap,view,url})=>{
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.publicTake=value}}})
  })
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.evaluate(async()=>{
    const {fromFen,parseSquare}=await import('/work/chess/index.ts')
    const g=window.game
    if(g.menu.open)g.menu.close()
    Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
    const move={from:parseSquare('d3'),to:parseSquare('d4')}
    const photo=document.createElement('canvas')
    photo.width=photo.height=12
    const ctx=photo.getContext('2d')
    ctx.fillStyle='#82c'
    ctx.fillRect(0,0,12,12)
    const face=photo.toDataURL()
    window.start=custom=>{
      const board=fromFen('6k1/7p/8/8/8/3P4/8/4K3 w - - 0 1')
      const options={...g.options,players:'local',turnBoard:false,style:'medieval',
        frequency:'normal',language:false,antics:true,speed:'normal',...custom}
      g.begin(options,new Map([[board.board[move.from].id,face]]),[board])
      g.director.random=()=>0
      // This odd seed would pick the other joke on a fresh library visit.
      g.perform(0,move,3)
      g.time=g.main.finalTime+1
      g.main.tick(g.time)
      g.voice.tick(g.time)
      const turn=g.match.last(0)
      return {id:turn.result.piece.role+turn.routine,lines:turn.remarks.map(r=>r.text),
        language:!!turn.scene?.language,photos:g.photos.size}
    }
  })
  const opts={...defaults(),style:'medieval'}
  const clip=availableClips(opts).find(c=>c.id==='p4')
  const pair=moveAsides('p',4,opts.style)
  const first=pair[0].line
  const index=scriptsFor(clip,opts).findIndex(s=>s.line===first)
  assert.ok(index>=0)
  const start=custom=>p.evaluate(data=>window.start(data),custom)
  for(const custom of [{frequency:'off'},{speed:'reduced'},{antics:false}]){
    const result=await start(custom)
    assert.equal(result.id,'p4')
    if(custom.frequency==='off')assert.deepEqual(result.lines,[])
    else assert.equal(result.lines.some(t=>pair.some(s=>s.line===t)),false)
  }
  const result=await start({language:true})
  assert.deepEqual(result,{id:'p4',lines:[first],language:false,photos:1})
  await p.evaluate(()=>game.command('replay'))
  await el('#watch').waitFor()
  const check=async text=>{
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),'p4')
    assert.ok((await el('#exchange p').innerText()).endsWith(text),text)
  }
  await check(ru(first))
  await snap('private')
  await film('link')
  await p.waitForFunction(()=>!!window.publicTake)
  const link=new URL(await p.evaluate(()=>window.publicTake))
  assert.deepEqual([...link.searchParams].sort(),Object.entries({clip:'p4',set:'medieval',take:'3',line:String(index),lang:'ru'}).sort())
  assert.equal(link.hash,'')
  await view(375,756)
  await p.goto(url+link.search)
  await el('#watch').waitFor()
  await check(ru(first))
  await film('locale')
  await check(first)
  assert.equal(await p.evaluate(()=>game.photos.size),0)
  await snap('shared')
  console.log(engine,'Clean live reading survives replay, link, reopening and language change. No match, photo or chat preferences shared. Quiet and reduced modes passed.')
})
