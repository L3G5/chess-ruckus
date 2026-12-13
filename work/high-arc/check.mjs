import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const here=dirname(fileURLToPath(import.meta.url))
const out=resolve(here,'screens')
mkdirSync(out,{recursive:true})
mkdirSync(here+'/.cache',{recursive:true})
for(const k of ['TMPDIR','TEMP','TMP','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[k]=here+'/.cache'
const run=process.argv[2]??'all'
const want=k=>run==='all'||run===k
const original=process.argv.includes('--before')
const version=original?'before':'after'
const wiring=[
  ["this.lens?.(clock,stage.width/stage.height)\n      const height","this.lens?.(clock,stage.width/stage.height,this.angle,this.tilt)\n      const height"],
  ["this.clip.group==='moves'}","this.clip.group==='moves'||this.clip.special==='drop'}"],
  ["approach,this.clip.id==='pxp')","approach,this.clip.id==='pxp',\n        this.clip.special==='drop'||(this.clip.group==='moves'&&this.clip.role==='n'))"]
]
const server=await createServer({configFile:false,root:resolve(here,'../..'),cacheDir:here+'/.cache/vite',
  server:{host:'127.0.0.1',port:5390,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
  plugins:!original?[]:[{name:'lens-preview',enforce:'pre',transform(code,id){
    if(!id.endsWith('/src/library/theatre.ts'))return
    for(const [old,next] of wiring){
      if(!code.includes(next))throw Error('Update baseline for '+next)
      code=code.replace(next,old)
    }
    return code
  }}]})
let b
try{
  await server.listen()
  b=await browser(['--disable-background-networking'])
  const p=await b.newPage({viewport:{width:390,height:844},locale:'en-US',reducedMotion:'reduce',hasTouch:true})
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text())})
  await p.goto(server.resolvedUrls.local[0]+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>50)
  await p.evaluate(async()=>{
    window.arc=await import('/work/high-arc/probe.js')
    arc.open()
    await document.fonts.ready
  })
  const save=(name,obj)=>writeFileSync(out+'/'+version+'-'+name+'.json',JSON.stringify(obj,null,2))
  if(want('stills')){
    const rows=[]
    for(const [name,width,height,params] of [
      ['pawn',390,844,{id:'drop-p'}],
      ['knight',320,568,{id:'n6'}],
      ['marker',390,844,{id:'n6',photo:true}],
      ['drum',390,844,{id:'n8',style:'modern'}],
      ['skis',390,844,{id:'n1',style:'festival',yaw:.58,pitch:.12}],
      ['cartwheel',390,844,{id:'drop-n',style:'court',photo:true}],
      ['cork',844,390,{id:'n10',photo:true,style:'modern',seed:43}],
      ['vertical',390,844,{id:'n6',large:true,photo:true}],
      ['castle',390,844,{id:'castle960'}],
    ]){
      await p.setViewportSize({width,height})
      const row=await p.evaluate(args=>arc.preview(args),params)
      await p.evaluate(()=>document.fonts.ready)
      await p.waitForTimeout(240)
      await p.screenshot({path:out+'/'+version+'-'+name+'.png',animations:'disabled'})
      const state=await p.evaluate(()=>arc.state())
      assert.equal(state.playing,false)
      assert.equal(state.at,row.clock)
      assert.equal(state.error,0)
      assert.ok(row.clear>=0)
      if(!original)assert.ok(state.max<1,name)
      rows.push({name,...row,max:state.max})
      console.log(name,row.actorHeight,row.marker,row.clear)
    }
    save('stills',rows)
  }
  if(want('controls')){
    const snapshot=()=>p.evaluate(()=>arc.state())
    const seek=value=>p.locator('#playhead').evaluate((e,value)=>{
      e.value=String(value)
      e.dispatchEvent(new Event('input',{bubbles:true}))
    },value)
    const press=name=>p.locator('[data-film='+name+']').tap()
    for(const id of ['n6','drop-p']){
      await p.setViewportSize({width:390,height:844})
      await p.evaluate(id=>arc.preview({id,photo:true}),id)
      await seek(390)
      const opening=await snapshot()
      await seek(880)
      await seek(390)
      assert.deepEqual(await snapshot(),opening)
      await press('enlarge')
      await p.evaluate(()=>game.menu.library.theatre.orbit(.73,.21))
      const orbit=await snapshot()
      assert.equal(orbit.at,opening.at)
      assert.deepEqual(orbit.model,opening.model)
      assert.notDeepEqual(orbit.frame,opening.frame)
      assert.ok(orbit.max<1||original)
      await p.setViewportSize({width:844,height:390})
      await p.waitForFunction(()=>game.menu.library.theatre.stage.width>600)
      const rotated=await snapshot()
      assert.deepEqual(rotated.framing,orbit.framing)
      assert.equal(rotated.at,opening.at)
      assert.deepEqual(rotated.model,opening.model)
      await press('reset')
      await press('enlarge')
      await p.setViewportSize({width:390,height:844})
      await p.waitForFunction(()=>game.menu.library.theatre.stage.width===340)
      assert.deepEqual(await snapshot(),opening)
      await press('play')
      await p.waitForFunction(()=>game.menu.library.position>.39)
      await press('play')
      const held=await snapshot()
      assert.equal(held.playing,false)
      await p.waitForTimeout(160)
      assert.deepEqual(await snapshot(),held)
      console.log('Seek, orbit, rotate, reset and pause',id)
    }
  }
  if(want('audit')||run==='smoke'){
    const all=[]
    for(const style of run==='smoke'?['medieval']:['medieval','modern','court','festival']){
      for(const seed of run==='smoke'?[111]:[111,43,322,7]){
        const photo=seed===322||seed===7
        const rows=await p.evaluate(a=>arc.measure(...a),[style,seed,photo,90])
        all.push(...rows)
        save(run==='smoke'?'smoke':'audit',all)
        console.log(style,seed,rows.length)
      }
    }
    for(const row of all){
      assert.equal(row.repeated,true)
      assert.equal(row.drift,0)
      assert.ok(Math.abs(row.overshoot)<1e-9)
      if(original)continue
      assert.ok(row.travel>.5)
      assert.ok(row.velocity<7&&row.accel<90)
      assert.ok(row.peaks.flat().every(p=>p.max<1),[row.id,row.style,row.seed])
    }
    for(const [v,view] of all[0].peaks.entries())for(const a of view.keys()){
      const max=r=>r.peaks[v][a].max
      const rows=all.slice().sort((r,s)=>max(s)-max(r))
      console.log(v,a,'outside',rows.filter(r=>max(r)>1).length,'peak',max(rows[0]).toFixed(3),rows[0].id)
    }
  }
  if(want('scan')){
    const data=await p.evaluate(()=>arc.scan())
    save('scan',data)
    console.log('Smallest posters in pixels',data.sort((a,b)=>a.frame-b.frame).slice(0,12).map(r=>[r.id,r.frame]))
  }
  assert.deepEqual(errors,[])
}finally{await b?.close();await server.close()}
