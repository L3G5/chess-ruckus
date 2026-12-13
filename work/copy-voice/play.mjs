// Recreate both observations from the same eleven legal half-moves.
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ru } from '../../src/i18n/index.ts'

const home='work/copy-voice'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache',logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const client=await browser()
mkdirSync(home+'/screens',{recursive:true})
const errors=[]
const page=async()=>{
  const p=await client.newPage({viewport:{width:390,height:844},locale:'en-US'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(34000)
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
    writeText:async text=>{window.link=text}
  }}))
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  return p
}
const copy=async p=>{
  await p.evaluate(()=>{window.link=''})
  await p.locator('#clip-id').click()
  await p.waitForFunction(()=>!!window.link)
  return new URL(await p.evaluate(()=>window.link))
}
const speech=p=>p.locator('#exchange p').allTextContents()
const photo=async(p,path)=>{
  await p.waitForTimeout(210)
  await p.screenshot({path:home+'/screens/'+engine+'-'+path+'.png'})
}
try{
  const p=await page()
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>!!window.game)
  const lines=await p.evaluate(async()=>{
    const {record}=await import('/src/game/remarks.ts')
    const {castle}=await import('/work/writers-room/repertoire.ts')
    const {shortScripts}=await import('/work/russian-comedy/stories.ts')
    const {Director}=await import('/work/writers-room/index.ts')
    game.begin({...game.options,players:'local',turnBoard:false,style:'court',speed:'normal',frequency:'often'},new Map())
    const m=game.match
    const d=new Director(m.initial,()=>0)
    const moves=[[12,28],[51,35],[28,35],[59,35],[1,18],[35,32],[6,21],[58,37],[5,26],[62,45],[4,6]]
    for(const [from,to] of moves){
      const k=m.turns.length
      const t=m.push(0,m.legal.find(v=>v.from===from&&v.to===to),k===2?1638678810:1797752358)
      const count=shortScripts.castle.filter(s=>!s.language&&!s.cheeky).length
      const n=castle.filter(s=>!s.language&&!s.cheeky).length
      const rolls=k===10?[0,(count+1.4)/(count+n)]:[]
      d.random=()=>rolls.shift()??0
      const scene=d.afterMove(t.before,t.result,k+1,game.options,{encore:t.encore,interlude:t.interlude})
      t.scene=scene
      if(scene)t.remarks=record(scene,k+1,p=>d.actor(p))
    }
    if(m.turns[1].scene.stunt.kind!=='slap')throw Error('No missed slap')
    return [2,10].map(i=>m.turns[i].remarks.map(({name,text})=>[name,text]))
  })
  assert.deepEqual(lines,[[['Len','THAT one landed.']],[['Rita','Your hiding place, sir.'],['Edwin','We prefer “summer residence.”']]])
  for(const [i,slot] of [2,10].entries()){
    await p.evaluate(slot=>game.menu.rehearse(game.match.turns[slot]),slot)
    const id=i?'castle':'pxp'
    const expected=lines[i].map(pair=>pair.join(' '))
    const ruText=lines[i].map(pair=>pair.map(ru).join(' '))
    assert.deepEqual(await speech(p),expected)
    await p.locator('#playhead').evaluate(e=>{e.value='485';e.dispatchEvent(new Event('input',{bubbles:true}))})
    await photo(p,id+'-in-game')
    const ticket=await copy(p)
    assert.equal(ticket.hash,'')
    assert.equal(ticket.searchParams.get('clip'),id)
    assert.deepEqual([...ticket.searchParams.keys()],i?['clip','set','take','line','cast','lang']:['clip','set','take','cast','aside','lang'])
    const fresh=await page()
    await fresh.goto(ticket.href)
    await fresh.locator('#preview').waitFor()
    assert.deepEqual(await speech(fresh),expected)
    await photo(fresh,id+'-opened')
    await fresh.locator('[data-film=reset]').click()
    assert.deepEqual(await speech(fresh),expected)
    assert.equal((await copy(fresh)).href,ticket.href)
    await fresh.locator('[data-film=locale]').click()
    assert.deepEqual(await speech(fresh),ruText)
    const reply=await copy(fresh)
    assert.equal(reply.href,ticket.href.replace('lang=en','lang=ru'))
    await photo(fresh,id+'-ru')
    await fresh.locator('[data-film=lines]').click()
    assert.notDeepEqual(await speech(fresh),ruText)
    const next=await copy(fresh)
    assert.equal(next.searchParams.has('aside'),false)
    await fresh.close()
    await p.keyboard.press('Escape')
    console.log(engine,ticket.search,expected.join(' / '),'→',ruText.join(' / '))
  }
  assert.deepEqual(errors,[])
}finally{
  await client.close()
  await server.close()
}
