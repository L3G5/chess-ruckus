import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
const cwd='work/critic-long-play'
mkdirSync(cwd+'/.cache',{recursive:true})
mkdirSync(cwd+'/screens',{recursive:true})
const server=await createServer({configFile:false,cacheDir:cwd+'/vite-probe',server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let b
const errors=[]
const scenario=process.argv[2]||'mini'
try{
  // Vite 6 resolves a zero port to 5173. Let the HTTP server itself bind port 0.
  const online=once(server.httpServer,'listening')
  await server.httpServer.listen(0,'127.0.0.1')
  await online
  const root='http://127.0.0.1:'+server.httpServer.address().port+'/'
  b=await browser()
  const p=await b.newPage({viewport:{width:864,height:628},reducedMotion:'reduce'})
  p.setDefaultTimeout(30000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error|lost context/i.test(m.text()))errors.push(m.text())})
  const cdp=await p.context().newCDPSession(p)
  await p.addInitScript(()=>{
    const refs={}
    const tagged=new WeakSet()
    const tracking={tagged:0,deleted:0,disposed:0}
    const seenRefs=new WeakSet()
    const ref=(kind,obj)=>{if(obj&&!seenRefs.has(obj)){seenRefs.add(obj);(refs[kind]??=[]).push(new WeakRef(obj))}}
    const seen=new WeakSet()
    const canvas=HTMLCanvasElement.prototype
    const ctx=canvas.getContext
    canvas.getContext=function(...args){
      const gl=ctx.call(this,...args)
      if(args[0]==='webgl2'&&gl&&!seen.has(gl)){
        seen.add(gl)
        ref('context',gl)
        const id=this.id
        const buffers=new Map()
        const sizes=new WeakMap()
        for(const k of ['Buffer','Texture','Program','VertexArray']){
          const create=gl['create'+k]
          const del=gl['delete'+k]
          gl['create'+k]=function(...args){
            const obj=create.apply(this,args)
            if(obj){
              ref(id+k,obj)
              sizes.set(obj,{bytes:0,alive:true})
            }
            return obj
          }
          gl['delete'+k]=function(obj){
            if(sizes.has(obj))sizes.get(obj).alive=false
            if(tagged.delete(obj))tracking.deleted++
            return del.call(this,obj)
          }
        }
        const bind=gl.bindBuffer,load=gl.bufferData
        gl.bindBuffer=function(target,obj){
          buffers.set(target,obj?new WeakRef(obj):null)
          return bind.call(this,target,obj)
        }
        gl.bufferData=function(target,data,...args){
          const info=sizes.get(buffers.get(target)?.deref())
          if(info)info.bytes=typeof data==='number'?data:data?.byteLength||0
          return load.call(this,target,data,...args)
        }
        audits[id]=()=>Object.fromEntries(['Buffer','Texture','Program','VertexArray'].map(k=>{
          const live=(refs[id+k]||[]).map(r=>sizes.get(r.deref())).filter(obj=>obj?.alive)
          return [k,k==='Buffer'?[live.length,(live.reduce((a,z)=>a+z.bytes,0)/1048576).toFixed(2)]:live.length]
        }))
      }
      return gl
    }
    const audits={}
    window.probe={
      ref,
      watchPhoto(s,id){
        const picture=s.actors.get(id)?.model.photo?.picture
        const map=picture?.material.map
        const raw=map&&s.renderer.properties.get(map).__webglTexture
        if(!raw||!s.renderer.getContext().isTexture(raw))throw Error('missing uploaded GL texture '+id)
        if(!tagged.has(raw)){
          tagged.add(raw)
          tracking.tagged++
          map.addEventListener('dispose',()=>tracking.disposed++)
          ref('photo',picture.parent)
          ref('texture',map)
        }
      },
      status:()=>({
        tracking,
        park:game.parkedPartner&&[game.parkedPartner.stage.actors.size,game.parkedPartner.photos.size,game.parkedPartner.stage.renderer.domElement.width,game.parkedPartner.stage.renderer.domElement.height,!!game.parkedPartner.onLand,game.parkedPartner.busy,game.parkedPartner.bits.size],
        alive:Object.fromEntries(Object.entries(refs).filter(([k])=>!/Buffer|Texture|Program|VertexArray/.test(k)).map(([k,ls])=>[k,ls.filter(r=>r.deref()).length])),
        gl:Object.fromEntries(Object.entries(audits).map(([k,f])=>[k,f()])),
        listeners:[stage.table.root.children[0].geometry,stage.table.root.children[0].material,stage.table.lid.material.map].map(o=>o._listeners?.dispose?.length),
        focus:document.activeElement?.id,
        st:[stage,game.partner?.stage,game.menu.preview].map(s=>s&&[s.actors.size,s.renderer.info.memory.geometries,s.renderer.info.memory.textures,s.renderer.domElement.width,s.renderer.domElement.height]),
      }),
    }
  })
  await p.goto(root+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>50)
  const begin=async(variant,style='court',index=250)=>{
    await p.evaluate(({variant,style,index})=>{
      game.begin({...game.options,variant,style,index,players:'local',lineup:'four',side:'w',sound:false,frequency:'off',antics:false,speed:'reduced'})
      if(game.partner){
        probe.ref('mini',game.partner)
        probe.ref('stage',game.partner.stage)
        probe.ref('renderer',game.partner.stage.renderer)
      }
    },{variant,style,index})
    await p.waitForFunction(()=>!game.main.dirty&&!game.partner?.dirty)
    assert.ok(await p.evaluate(()=>[stage,game.partner?.stage].every(s=>!s||s.renderer.info.render.calls>0&&s.renderer.getContext().getError()===0)))
  }
  const stats=async label=>{
    await cdp.send('HeapProfiler.collectGarbage')
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
    const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
    const values=await p.evaluate(()=>probe.status())
    console.log(JSON.stringify({label,heap:[usedSize,backingStorageSize].map(n=>(n/1048576).toFixed(2)),nodes,jsEventListeners,...values}))
    return values
  }
  await begin('standard')
  await stats('baseline')
  if(scenario==='mini'){
    for(let i=0;i<5;i++){
      await begin('bughouse')
      await stats('bughouse'+i)
      await begin('chess960')
      await stats('closed'+i)
    }
  }
  const key=k=>p.keyboard.press(k)
  const waitTurn=()=>p.waitForFunction(()=>!game.menu.open&&!game.main.busy&&!game.partner?.busy&&!game.main.dirty&&!game.partner?.dirty)
  const styles=['court','medieval','modern','festival']
  const focus=async()=>await p.evaluate(()=>document.activeElement?.id)
  const newGame=async(variant,style)=>{
    await key('n')
    await p.locator('dialog[open] [data-field=variant][data-value='+variant+']').click()
    await p.locator('[data-field=style][data-value='+style+']').click()
    if(variant==='chess960')await p.locator('#scharnagl').fill('237')
    await p.locator('dialog [data-do=apply]').click()
    await waitTurn()
    const setup=await p.evaluate(()=>{
      if(game.partner){
        probe.ref('mini',game.partner)
        probe.ref('stage',game.partner.stage)
        probe.ref('renderer',game.partner.stage.renderer)
      }
      return [game.options.variant,game.options.style,!!game.partner,stage.actors.size]
    })
    assert.deepEqual(setup,[variant,style,variant==='bughouse',32])
  }
  if(scenario==='retention'){
    await p.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=c.height=128
      const t=c.getContext('2d')
      t.fillStyle='gold'
      t.fillRect(0,0,c.width,c.height)
      game.apply(game.options,new Map([['A:e2',c.toDataURL()]]))
      probe.ref('privatePhotos',game.photos)
    })
    await p.locator('#board').focus()
    for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await key(k)
    await waitTurn()
    await key('v')
    await p.waitForFunction(()=>game.menu.library&&game.menu.preview.actors.size>0)
    await p.evaluate(()=>{
      probe.ref('library',game.menu.library)
      probe.ref('theatre',game.menu.library.theatre)
      game.menu.library.__critic_mark__='replay'
      game.menu.library.theatre.__critic_mark__='saved-cast'
    })
    await key('Escape')
    await waitTurn()
    await stats('closed')
    await p.evaluate(()=>game.apply(game.options,new Map()))
    await waitTurn()
    await p.waitForTimeout(1000)
    const v=await stats('all photos removed')
    if(v.alive.privatePhotos||v.alive.library){
      const chunks=[]
      cdp.on('HeapProfiler.addHeapSnapshotChunk',({chunk})=>chunks.push(chunk))
      await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false})
      writeFileSync(cwd+'/.cache/refs.heapsnapshot',chunks.join(''))
    }
    assert.deepEqual([v.alive.privatePhotos,v.alive.library,v.alive.theatre],[0,0,0])
  }
  if(scenario==='keyboard'){
    const inspect=label=>p.evaluate(label=>({
      label,active:document.activeElement.id,keyboard:game.input.keyboard,
      square:game.input.focused,focus:game.focus,marked:[...stage.markers.marked],
      legal:[...game.activeMoves.keys()],selected:game.selection,aria:stage.renderer.domElement.getAttribute('aria-label')
    }),label)
    for(const variant of ['standard','bughouse']){
      await begin(variant)
      await p.locator('#board').focus()
      for(const k of ['Enter','ArrowUp','ArrowUp'])await key(k)
      console.log(await inspect(variant+' before'))
      await key('c')
      await p.locator('[data-tab=sets]').focus()
      await key('Enter')
      await p.locator('[data-field=style][data-value=medieval]').focus()
      await key('Enter')
      await p.locator('dialog [data-do=apply]').focus()
      await key('Enter')
      await waitTurn()
      const after=await inspect(variant+' after')
      console.log(after)
      await p.screenshot({path:cwd+'/screens/apply-'+variant+'.png'})
      await key('ArrowRight')
      await waitTurn()
      console.log(await inspect(variant+' right'))
      assert.equal(after.active,'board')
      assert.equal(after.focus,28)
      assert.ok(after.marked.includes(28))
      assert.ok(!after.aria.includes('legal destination'))
    }
  }
  if(scenario==='ui'){
    for(const style of [...styles,'modern','modern']){
      await newGame('bughouse',style)
      await p.locator('#board').focus()
      await key('b')
      await waitTurn()
      assert.equal(await focus(),'board')
      assert.equal(await p.evaluate(()=>game.match.view),1)
      await key('b')
      await waitTurn()
      assert.equal(await p.evaluate(()=>game.match.view),0)
      await stats('bughouse '+style)
      await newGame('chess960',style)
      await stats('chess960 '+style)
    }
  }
  if(scenario==='previews'){
    for(let i=0;i<3;i++){
      for(const [n,style] of styles.entries()){
        await newGame(i===1?'chess960':'standard',style)
        await p.locator('#board').focus()
        for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await key(k)
        await waitTurn()
        assert.deepEqual(await p.evaluate(()=>game.match.turns.map(t=>t.result.san)),['e4'])
        await key('v')
        await p.locator('#preview').waitFor()
        await key('f')
        await p.locator('.enlarged #preview').waitFor()
        await key('Escape')
        await p.locator('#try-style').selectOption(styles[(n+1)%4])
        await p.locator('#playhead').focus()
        await key('End')
        await key(',')
        await p.evaluate(()=>{
          const l=game.menu.library
          probe.ref('library',l)
          probe.ref('theatre',l.theatre)
          probe.ref('previewRenderer',l.theatre.stage.renderer)
        })
        assert.equal(await p.evaluate(()=>game.menu.library.theatre.stage.renderer.getContext().getError()),0)
        await key('Escape')
        await waitTurn()
        assert.equal(await focus(),'board')
        await key('l')
        await p.locator('#preview').waitFor()
        await p.locator('[data-reel=captures]').click()
        await p.locator('[data-actor=n]').click()
        await p.locator('[data-clip=nxq]').click()
        await p.locator('#try-style').selectOption(styles[(n+2)%4])
        await p.evaluate(()=>{
          const l=game.menu.library
          probe.ref('library',l)
          probe.ref('theatre',l.theatre)
          probe.ref('previewRenderer',l.theatre.stage.renderer)
        })
        await key('Escape')
        await waitTurn()
        assert.equal(await focus(),'board')
        assert.deepEqual(await p.evaluate(()=>[game.options.style,game.match.turns.length,game.menu.preview.actors.size,game.menu.preview.renderer.domElement.width]),[style,1,0,1])
        await stats('pass '+i+' '+style)
      }
    }
  }
  if(['photos','fixed','repeat','files'].includes(scenario)){
    const dialogButton=action=>p.locator('dialog [data-do='+action+']')
    const settle=async()=>{
      await waitTurn()
      await p.mouse.move(1,1)
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
    }
    await p.evaluate(()=>game.apply({...game.options,frequency:'normal'},new Map()))
    await newGame('bughouse',scenario==='photos'?'modern':'court')
    await p.locator('#board').focus()
    const upload=async(i,board,seat)=>{
      const bytes=await p.evaluate(i=>{
        const c=document.createElement('canvas')
        c.width=200
        c.height=164
        const t=c.getContext('2d')
        t.fillStyle='hsl('+(i*59%360)+' 75% 50%)'
        t.fillRect(0,0,c.width,c.height)
        t.fillStyle='white'
        t.fillRect(56+i,52,48,42)
        return c.toDataURL().split(',')[1]
      },i)
      if(board!==null)await p.locator('[data-field=board][data-value="'+board+'"]').click()
      await p.locator('[data-seat="'+seat+'"]').click()
      await p.evaluate(()=>probe.ref('input',document.querySelector('#photo')))
      if(scenario==='photos'||scenario==='files'&&i<2)await p.locator('#photo').setInputFiles({name:'stamp.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')})
      else await p.evaluate(bytes=>{
        const transfer=new DataTransfer()
        transfer.items.add(new File([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],'stamp.png',{type:'image/png'}))
        const input=document.querySelector('#photo')
        input.files=transfer.files
        input.dispatchEvent(new Event('change',{bubbles:true}))
      },bytes)
      await p.locator('.crop canvas').waitFor()
      await p.evaluate(()=>{
        probe.ref('crop',game.menu.crop)
        probe.ref('image',game.menu.crop.image)
      })
      await key('ArrowLeft')
      await dialogButton('crop').click()
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'upload')
    }
    const faces=async()=>p.evaluate(()=>{
      const check=s=>s&&[...s.actors.values()].filter(({model})=>model.photo).map(({model})=>{
        probe.ref('photo',model.photo)
        probe.ref('texture',model.photo.picture.material.map)
        return model.piece.id
      })
      return [game.photos.size,check(stage),check(game.partner?.stage),check(game.menu.preview)]
    })
    if(scenario==='files'){
      for(let i=0;i<4;i++){
        await key('c')
        await upload(i,0,12)
        await key('Escape')
        await settle()
        await stats((i<2?'Playwright':'DataTransfer')+' '+i)
      }
    }
    if(scenario==='fixed'){
      await key('c')
      await upload(12,0,4)
      await upload(13,1,4)
      await dialogButton('apply').click()
      await settle()
      const stable=[]
      // Use the UI for all switches. Keep the same photos and Chess960 number.
      for(const [n,style] of [...styles,'modern','modern','modern'].entries()){
        if(n)await newGame('bughouse',style)
        await settle()
        const loaded=await p.evaluate(()=>{
          const mini=game.partner
          const s=mini.stage
          const gl=s.renderer.getContext()
          probe.watchPhoto(s,'B:e1')
          return [!game.parkedPartner,!!mini.onLand,s.style,s.actors.size,mini.photos.size,gl.getError(),gl.drawingBufferWidth>80,s.renderer.info.render.calls>0,Math.cos(s.yaw)<0]
        })
        assert.deepEqual(loaded,[true,true,style,32,2,0,true,true,true])
        assert.deepEqual((await faces()).slice(0,3),[2,['A:e1'],['B:e1']])
        if(n===0||n===5)await p.screenshot({path:cwd+'/screens/reopened-'+style+'.png'})
        await newGame('chess960',style)
        await settle()
        const king=await p.evaluate(()=>game.match.home.board.find(p=>p?.color==='w'&&p.role==='k').id)
        assert.deepEqual((await faces()).slice(0,3),[2,[king],undefined])
        const v=await stats('parked '+n+' '+style)
        assert.deepEqual(v.park,[0,0,1,1,false,false,0])
        assert.deepEqual(v.tracking,{tagged:n+1,deleted:n+1,disposed:n+1})
        assert.equal(v.alive.renderer,1)
        assert.equal(v.alive.texture,1)
        assert.equal(v.alive.photo,1)
        assert.ok(v.listeners.every(x=>x<=2))
        if(n>=4)stable.push(v.gl)
      }
      assert.deepEqual(stable[0],stable[1])
      assert.deepEqual(stable[1],stable[2])
      await key('c')
      await dialogButton('clear').click()
      await dialogButton('apply').click()
      await settle()
      const done=await stats('cleared while parked')
      assert.equal(done.alive.texture,0)
      assert.equal(done.alive.photo,0)
      await newGame('bughouse','modern')
      await settle()
      assert.deepEqual((await faces()).slice(0,3),[0,[],[]])
      await key('b')
      await waitTurn()
      assert.equal(await focus(),'board')
      await key('Enter')
      const forward=await p.evaluate(()=>Math.cos(stage.yaw)>0?'ArrowUp':'ArrowDown')
      await key(forward)
      await key(forward)
      await key('Enter')
      await waitTurn()
      assert.deepEqual(await p.evaluate(()=>game.match.turns.map(t=>[t.board,t.result.san])),[[1,'e4']])
      await stats('reopened after clearing')
    }
    if(scenario==='repeat'){
      await key('c')
      await upload(17,0,12)
      await dialogButton('apply').click()
      await settle()
      for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await key(k)
      await settle()
      assert.deepEqual(await p.evaluate(()=>game.match.turns.map(t=>t.result.san)),['e4'])
      const rounds=[]
      for(const [n,style] of [...styles,...styles].entries()){
        await key('v')
        await p.locator('#preview').waitFor()
        await p.locator('#try-style').selectOption(style)
        await key('f')
        await p.locator('.enlarged #preview').waitFor()
        await key('Escape')
        await p.locator('#playhead').focus()
        await key('End')
        await key(',')
        await p.waitForFunction(()=>game.menu.preview.actors.get('A:e2')?.model?.photo?.picture.material.map.image?.complete)
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
        const preview=await p.evaluate(()=>{
          const s=game.menu.preview
          probe.ref('library',game.menu.library)
          probe.ref('theatre',game.menu.library.theatre)
          probe.ref('previewRenderer',s.renderer)
          probe.watchPhoto(s,'A:e2')
          const gl=s.renderer.getContext()
          return [s.style,s.actors.size,gl.getError(),gl.drawingBufferWidth>100,s.renderer.info.render.calls>0]
        })
        assert.deepEqual(preview,[style,1,0,true,true])
        await key('Escape')
        await settle()
        assert.equal(await focus(),'board')
        assert.deepEqual(await p.evaluate(()=>[game.options.style,game.match.turns.length,game.menu.preview.actors.size,game.menu.preview.renderer.domElement.width,game.menu.preview.renderer.domElement.height]),['court',1,0,1,1])
        const v=await stats('closed replay '+n+' '+style)
        assert.deepEqual(v.tracking,{tagged:n+1,deleted:n+1,disposed:n+1})
        assert.equal(v.alive.previewRenderer,1)
        assert.deepEqual([v.alive.library,v.alive.theatre],[0,0])
        assert.equal(v.alive.texture,0)
        assert.equal(v.alive.photo,0)
        if(n>=3)rounds.push(v.gl)
      }
      assert.deepEqual(rounds[0],rounds.at(-1))
      await key('c')
      await dialogButton('remove').click()
      await dialogButton('apply').click()
      await settle()
      assert.deepEqual(await faces(),[0,[],[],[]])
      await stats('removed face')
    }
    if(scenario==='photos'){
      for(let i=0;i<4;i++){
        await key('c')
        await upload(i*2,0,12)
        await upload(i*2+1,1,12)
        await dialogButton('cast-show').click()
        await p.locator('#preview').waitFor()
        assert.ok((await faces())[3].includes('B:e2'))
        await key('Escape')
        await dialogButton('apply').click()
        await settle()
        assert.deepEqual(await faces(),[2,['A:e2'],['B:e2'],[]])
        await key('b')
        await settle()
        assert.deepEqual(await faces(),[2,['B:e2'],['A:e2'],[]])
        await key('b')
        await settle()
        await stats('photo '+i)
        await key('c')
        await dialogButton('clear').click()
        await dialogButton('apply').click()
        await settle()
        assert.deepEqual(await faces(),[0,[],[],[]])
        await stats('cleared '+i)
      }
      await key('c')
      await upload(12,0,4)
      await upload(13,1,4)
      await dialogButton('apply').click()
      await settle()
      for(const style of styles){
        await newGame('chess960',style)
        const keyAt=await p.evaluate(()=>game.match.home.board.find(p=>p?.color==='w'&&p.role==='k').id)
        assert.deepEqual(await faces(),[2,[keyAt],undefined,[]])
        await newGame('bughouse',style)
        assert.deepEqual(await faces(),[2,['A:e1'],['B:e1'],[]])
        await stats('recast '+style)
      }
      await key('c')
      await dialogButton('clear').click()
      await dialogButton('apply').click()
      await settle()
      await stats('all cleared')
    }
  }
  assert.deepEqual(errors,[])
}finally{await b?.close();await server.close()}
