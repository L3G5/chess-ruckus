// A legal capture from the board, its private replay and the clean shared take.
import assert from 'node:assert/strict'
import {withReel} from './preview.mjs'
import {defaults} from '../../src/game/options.ts'
import {ru} from '../../src/i18n/index.ts'
import {availableClips,scriptsFor} from '../../src/library/catalogue.ts'
import {pairReadings,encoreReadings} from './pairs.ts'

const selection=process.argv[2]||'first'
const groups={
 encore:[['pp','court',1],['np','medieval',0],['bp','modern',1],['rr','festival',1],['qn','medieval',1],['kr','court',1]],
 house:[['bq','modern',0],['rn','medieval',0],['rb','festival',1],['rq','court',0],['qb','modern',0],['qr','medieval',1]],
 royal:[['kp','modern',3],['kn','court',0],['kb','medieval',0],['kr','festival',0]],
 radio:[['nb','court',0],['bb','modern',1],['br','medieval',0],['qq','festival',0],['rr','court',0],['pn','modern',0]],
 rides:[['np','court',0],['nr','modern',1],['nq','medieval',0],['bn','modern',0],['pb','festival',0]],
 six:[['pp','court',0],['nn','medieval',1],['bp','modern',1],['rp','festival',0],['pq','court',2],['qp','modern',0]],
 first:[
  ['pr','court',0],['qn','medieval',2],['kq','modern',1],['pr','festival',3],
 ],
}
const encore=selection==='encore'
const checking=selection==='check'||selection.startsWith('check-')
const tests=groups[selection==='check'?'radio':selection.replace(/^check-/,'')]
assert.ok(tests?.length,selection)
process.argv.length=2
await withReel('couples',async({p,url,el,film,view,snap,engine})=>{
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.ticket=value}}})
  })
  for(const [key,style,row] of tests){
    const opts={...defaults(),style}
    const read=(encore?encoreReadings:pairReadings)(key,style)[row]
    const id=key[0]+'x'+key[1]+(encore?'-encore':'')
    const clip=availableClips(opts).find(c=>c.id===id)
    const script=scriptsFor(clip,opts).findIndex(s=>s.line===read.line)
    assert.ok(script>=0)
    const lines=[read.line,read.reply]
    const words=lines.map(ru)
    await view(style==='court'?1216:390,802)
    await p.goto(url+'?lang=ru')
    await p.waitForFunction(()=>!!window.game)
    const details=await p.evaluate(async({key,style,row,checking,encore,script,count})=>{
      const {exercise}=await import('/work/russian-comedy/capture-positions.ts')
      const {productionFor}=await import('/work/eras/index.ts')
      const g=window.game
      if(g.menu.open)g.menu.close()
      Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
      const {match,turn}=exercise(key[0],key[1],encore?'encore':'first',checking)
      g.begin({...g.options,players:'local',turnBoard:false,style,
        frequency:'normal',slowCaptures:true,antics:true,speed:'normal'},new Map(),match.initial)
      const d=g.director
      const draws=[0,encore?(script+.5)/count:(row+.1)/6]
      if(!encore&&productionFor(style).conversation(d.actor(turn.result.piece).name,d.actor(turn.result.captured).name))draws.unshift(0)
      d.random=()=>draws.shift()??0
      g.perform(0,turn.result.move,turn.seed)
      const shot=g.main.motion
      window.readAt=moment=>{
        g.time=shot.start+moment*shot.duration
        g.main.tick(g.time)
        g.voice.tick(g.time)
        const box=document.querySelector('#bubble')
        const rect=box.getBoundingClientRect()
        return {text:box.innerText,shown:!box.hidden,inside:rect.x>=-1&&rect.y>=-1&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1}
      }
      return {take:turn.seed,check:turn.result.status.check,remarks:g.match.last(0).remarks?.map(r=>r.text)??[],
        time:shot.duration,setup:g.voice.current?.capture?.opening}
    },{key,style,row,checking,encore,script,count:scriptsFor(clip,opts).length})
    assert.equal(details.check,checking)
    assert.deepEqual(details.remarks,lines)
    assert.equal(details.setup,Math.round(details.time/2))
    for(const [i,phase] of [.44,.54].entries()){
      const point=await p.evaluate(t=>readAt(t),phase)
      assert.ok(point.shown&&point.inside&&point.text.includes(words[i]),JSON.stringify(point))
      await snap(id+'-'+style+'-'+i)
    }
    const reaction=await p.evaluate(()=>{
      readAt(1.02)
      const delivered=game.match.last(0).reaction
      game.command('replay')
      return delivered
    })
    if(checking)assert.ok(reaction)
    const check=async text=>{
      await el('#exchange p').first().waitFor()
      assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
      const actual=await el('#exchange p').allTextContents()
      assert.equal(actual.length,2)
      for(const [i,t] of text.entries())assert.ok(actual[i].endsWith(t),actual[i]+' / '+t)
    }
    await check(words)
    const voices=await el('#exchange b').allTextContents()
    await film('link')
    await p.waitForFunction(()=>!!window.ticket)
    const link=new URL(await p.evaluate(()=>window.ticket))
    const cast=link.searchParams.get('cast')
    assert.match(cast,/^\d{4}$/)
    assert.deepEqual([...link.searchParams].sort(),Object.entries({clip:id,set:style,take:String(details.take),line:String(script),cast,lang:'ru'}).sort())
    assert.equal(link.hash,'')
    await p.goto(url+link.search)
    await check(words)
    assert.deepEqual(await el('#exchange b').allTextContents(),voices)
    await film('locale')
    await check(lines)
    console.log(engine,key,style,details.time+'ms',words.join(' / '),'survived the game, replay, shared link and language change')
  }
})
