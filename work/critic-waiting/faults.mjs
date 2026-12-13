import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {server,openBrowser,phone,snapshot,prepared,paths,save,shot} from './local.mjs'
const [id='base',modes='css-busy,js-truncated,css-truncated,image-truncated,js-stall,worker-stall',profile='local']=process.argv.slice(2)
const b=await openBrowser()
const cut=async ({res,doc},rest)=> {
  const mark=Math.floor(doc.data.byteLength/2)
  res.writeHead(200,doc.headers)
  res.write(doc.data.subarray(0,mark))
  if(rest){await rest;if(!res.destroyed)res.end(doc.data.subarray(mark))}
  else{await wait(90);res.destroy()}
  return true
}
try{
  for(const mode of modes.split(',')){
    let unhold
    const held=new Promise(resolve=>unhold=resolve)
    const js=mode.startsWith('js-'),style=mode.startsWith('css-'),worker=mode.startsWith('worker-')
    const target=js?/^assets\/cast-.*\.js$/:style?/\.css$/:worker?/^assets\/worker-.*\.js$/:/\.webp$/
    const documents=()=>srv.requests.filter(r=>r.file==='index.html').length
    const counts=()=>srv.requests.filter(r=>target.test(r.file)).length
    const srv=await server({intercept:async data=>{
      const {file,res}=data
      if(mode==='css-busy'&&file.startsWith('assets/cast-')&&documents()===1){
        return cut(data,held)
      }
      if(!target.test(file))return false
      if(mode==='css-busy'&&documents()===1){
        res.writeHead(503,{'Content-Type':'text/plain'}).end('Unavailable')
        return true
      }
      if(mode.endsWith('-truncated')&&(counts()===1||mode.startsWith('image-')))return cut(data)
      if(mode.endsWith('-stall')&&counts()===1)return cut(data,held)
      return false
    }})
    const label=[id,profile,mode].join('-')
    const {p,errors,unwanted}=await phone(b,srv,profile)
    const marks={},events=[]
    p.on('console',msg=>{if(msg.text().startsWith('boot-'))events.push(msg.text())})
    await p.addInitScript(()=>{
      for(const type of ['load','error'])addEventListener(type,e=>{
        const f=e.target
        if(f?.matches?.('script[src],link[rel=modulepreload],link[rel=stylesheet]'))console.log('boot-'+type,Math.round(performance.now()),f.nodeName,(f.src||f.href).split('/').at(-1))
      },true)
      const replace=history.replaceState
      history.replaceState=function(state,...rest){if(state?.ruckusBootRetry)console.log('boot-retry',state.files?.join(','));return replace.call(this,state,...rest)}
    })
    const start=Date.now()
    const log=async name=>{
      marks[name]={time:Date.now()-start,docs:documents(),count:counts(),...await p.evaluate(()=>{
        const btn=document.querySelector('#welcome button')
        return {status:document.readyState,screen:document.querySelector('#welcome')?.innerText,
          handler:btn?!!btn.onclick:undefined,room:!!location.hash,
          retry:!!btn?.offsetWidth,turn:document.querySelector('#turn')?.textContent,
          last:document.querySelector('#last')?.textContent}
      })}
      console.log(label,name,JSON.stringify(marks[name]))
    }
    try{
      const path=mode==='css-busy'?'?lang=ru#direct=test-only':js?paths.clip:style?paths.room:paths.game
      await p.goto(srv.url+path,{waitUntil:'commit'})
      if(mode==='css-busy'){
        const button=p.locator('#welcome button')
        await button.waitFor()
        await log('visible')
        await button.tap()
        await wait(1250)
        await log('tap')
        if(documents()===1){
          unhold()
          await p.waitForLoadState('domcontentloaded')
          await log('scriptResolved')
          await button.tap()
        }else unhold()
        await p.locator('#join-error').waitFor()
        await log('recovered')
        assert.ok(await p.locator('#join-error').textContent())
      }else if(mode==='js-stall'){
        await wait(1300)
        await log('waiting')
        await wait(14500)
        await log('prolonged')
        await shot(p,label+'-held')
        unhold()
        await prepared(p,'clip')
        await log('recovered')
      }else if(mode==='js-truncated'){
        await prepared(p,'clip')
        await log('recovered')
        assert.match(await p.locator('#exchange').textContent(),/Подержите мне место/)
      }else if(mode==='css-truncated'){
        await prepared(p,'room')
        await log('recovered')
        assert.ok(await p.locator('#join-code').inputValue())
      }else{
        await prepared(p,'game')
        await log('ready')
        await p.touchscreen.tap(215,455)
        await p.waitForFunction(()=>document.querySelector('#player.picked'))
        await log('selected')
        await p.touchscreen.tap(215,390)
        await p.waitForFunction(()=>document.querySelector('#last').textContent.includes('e4'))
        await log('moved')
        if(mode==='worker-stall'){
          await wait(12000)
          await log('delayed')
          unhold()
        }
        await p.waitForFunction(()=>document.querySelector('#last').textContent.startsWith('1…')&&document.querySelector('#turn').textContent.includes('Ваш ход'))
        await log('answered')
        if(mode.startsWith('image-')){
          await shot(p,label+'-played')
          await p.locator('[data-do=cast]').first().tap()
          await p.locator('.seat-grid').waitFor()
          assert.ok(await p.locator('.seat .figure').evaluateAll(els=>els.length===16&&els.every(e=>getComputedStyle(e).backgroundImage.includes('data:image/webp'))))
          await shot(p,label+'-cast')
        }
      }
      assert.deepEqual(errors,[])
      assert.deepEqual(unwanted,[])
      assert.ok(!srv.requests.some(r=>r.file.startsWith('assets/bundler')))
    }finally{
      unhold()
      save(label,{marks,events,requests:srv.requests,errors,unwanted,detail:await snapshot(p).catch(()=>null)})
      await p.close()
      srv.close()
    }
  }
}finally{await b.close()}
