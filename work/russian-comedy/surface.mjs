// node work/russian-comedy/surface.mjs [dist|file]
// Repeatedly leave the player entirely, as a four-person game would do.
import assert from 'node:assert/strict'
import {withReel} from './preview.mjs'

await withReel('surface',async({p,el,engine,mode,url})=>{
  await p.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    const ids=new Map()
    const lost=[]
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      const gl=original.call(this,type,...args)
      if(!gl||!type.startsWith('webgl'))return gl
      if(!ids.has(gl)){
        ids.set(gl,this.id)
        this.addEventListener('webglcontextlost',()=>lost.push(this.id))
      }
      return gl
    }
    window.contexts=()=>({renderers:Array.from(ids.values()),lost})
    window.frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
  })
  await p.goto(url+'?lang=en')
  await el('#board').waitFor()
  if(mode){
    await p.locator('[data-do=new]').first().click()
    await p.locator('[data-field=variant][data-value=bughouse]').click()
    await p.locator('[data-field=players][data-value=local]').click()
    await p.locator('[data-field=lineup][data-value=four]').click()
    await p.locator('#modal .gold').last().click()
    await el('#other').waitFor()
  }else await p.evaluate(async()=>{
    const {defaults}=await import('/src/game/options.ts')
    const options={...defaults(),players:'local',lineup:'four',variant:'bughouse',sound:false,speed:'reduced'}
    const stamp=document.createElement('canvas')
    const ctx=stamp.getContext('2d')
    ctx.fillStyle='#fe3681'
    ctx.fillRect(0,0,300,150)
    game.begin(options)
    const entries=game.match.initial.flatMap(position=>position.board.filter(Boolean).map(piece=>[piece.id,stamp.toDataURL()]))
    game.apply(options,new Map(entries))
  })
  const reports=await p.evaluate(async debug=>{
    const $=selector=>document.querySelector(selector)
    const records=[]
    let first=null
    for(let n=0;n<36;n++){
      const start=$('[data-do=library]')
      if(!start)throw Error('The library control disappeared')
      start.click()
      await window.frame()
      const screen=$('#preview')
      if(!screen||first&&screen!==first)throw Error('Different canvas on visit '+n)
      first=screen
      if(!(n%6)){
        const set=$('#try-style')
        set.value=['medieval','modern','festival','court'][(n/6)%4]
        set.dispatchEvent(new Event('change',{bubbles:true}))
        await window.frame()
      }
      const stage=debug?game.menu.library.theatre.stage:null
      if(debug){
        const faces=[...stage.actors.values()].map(a=>!!a.model.photo)
        if((n<12&&faces.some(f=>!f))||(n>=12&&faces.some(Boolean)))throw Error('Photo state carried over '+[n,faces])
        if(n%6===0)records.push([n,stage.renderer.info.memory.textures,stage.renderer.info.memory.geometries])
      }
      if(screen.width<180||screen.height<80)throw Error('Blank preview after reopening')
      $('#modal .close').click()
      if(first.isConnected||first.onwheel||first.onpointermove||first.onpointerdown||first.onlostpointercapture)
        throw Error('Retained canvas event on visit '+n)
      if(debug&&stage.actors.size)throw Error('Held a cast after closing')
      if(debug&&n===11)game.apply(game.options,new Map())
      await window.frame()
    }
    return {records,...window.contexts()}
  },!mode)
  assert.deepEqual(reports.lost,[])
  assert.deepEqual(reports.renderers.sort(),['board','other','preview'])
  console.log(engine,mode||'dev',36,'players opened, exactly three WebGL contexts',JSON.stringify(reports))
})
