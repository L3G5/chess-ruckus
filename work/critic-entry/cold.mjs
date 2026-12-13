import {preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const here=resolve('work/critic-entry')
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
const b=await browser([])
const slow=process.env.FAST!=='1'
const mode=process.env.RUCKUS_BROWSER||'chromium'
const prefix=(slow?'slow':'fast')+'-'+mode+'-'
const cases=process.argv.slice(2)
try{
for(const spec of cases){
  const [build,lang,style,task='open',round='1']=spec.split('-')
  const label=prefix+spec
  const s=await preview({configFile:false,base:'/chess-ruckus/',cacheDir:here+'/vite',build:{outDir:here+'/.cache/'+build},
    preview:{host:'127.0.0.1',port:0,headers:{'Cache-Control':'max-age=600'}},logLevel:'error'})
  const url=s.resolvedUrls.local[0]
  const p=await b.newPage({viewport:task==='large'?{width:1216,height:798}:{width:390,height:844},locale:lang==='ru'?'ru-RU':'en-US'})
  const errors=[]
  const calls=[]
  const events=[]
  const click=selector=>p.locator(selector).first().click()
  const note=async message=>{const ts=await p.evaluate(()=>Math.round(performance.now()));events.push([message,ts])}
  const snap=async name=>{if(round==='1'&&!process.env.NO_SHOTS){await note('snap-'+name);await p.screenshot({path:here+'/screens/'+label+'-'+name+'.png'})}}
  const pending=new Set()
  p.on('request',r=>{if(r.url().startsWith(url))pending.add(r)})
  p.on('requestfailed',r=>pending.delete(r))
  p.on('requestfinished',r=>pending.delete(r))
  const idle=async()=>{
    for(let t=0;t<120;t++){
      await p.waitForTimeout(180)
      if(pending.size)continue
      await p.waitForTimeout(240)
      if(pending.size===0)return
    }
    throw new Error('Outstanding requests '+[...pending].map(r=>r.url().slice(url.length)))
  }
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url())){
    if(!r.url().startsWith(url))errors.push('external')
    calls.push(r.url().slice(url.length))}})
  p.on('requestfailed',r=>errors.push((r.failure()?.errorText||'error')+' '+r.url().split('/').pop().slice(-50)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status())})
  await p.addInitScript(()=>{
    window.marks={}
    const observer=new MutationObserver(()=>{
      for(const [key,sel] of [['board','#turn'],['viewer','#watch'],['players','.art-players'],['logo','.art-logo']]){
        if(!window.marks[key]&&document.querySelector(sel)){
          window.marks[key]=Math.round(performance.now())
          requestAnimationFrame(()=>{window.marks[key+'Frame']=Math.round(performance.now())})
        }
      }
    })
    observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})
  })
  if(slow){
    const cdp=await p.context().newCDPSession(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:95000,connectionType:'cellular3g'})
  }
  const clip=style!=='board'
  const go=clip?'?clip=draw-stalemate&take=42&line=0&set='+style+'&lang='+lang:'?lang='+lang
  const measure=async(part)=>{
    const record=await p.evaluate(()=>{
      const stats=e=>({name:e.name.split('/').at(-1),start:Math.round(e.startTime),end:Math.round(e.responseEnd),
        bytes:e.transferSize,body:e.encodedBodySize,via:e.initiatorType})
      const rows=performance.getEntriesByType('resource').filter(e=>e.name.startsWith('http:')).map(stats)
      const [doc]=performance.getEntriesByType('navigation').map(stats)
      const paint=performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)])
      return {rows,doc,paint,marks:window.marks}
    })
    const media=record.rows.filter(r=>r.name.endsWith('.webp'))
    const file=here+'/.cache/'+label+'-'+part+'.json'
    writeFileSync(file,JSON.stringify({...record,calls,events,errors,version:b.version()},null,2))
    console.log(label,part,'board',record.marks.boardFrame,'preview',record.marks.viewerFrame,
      'FCP',record.paint.at(-1)?.[1],'body',record.rows.reduce((sum,r)=>sum+(r.bytes?r.body:0),record.doc.body),
      'WebP',media.reduce((sum,r)=>sum+(r.bytes?r.body:0),0),media.map(r=>r.name.replace('.webp','')+'@'+r.start+'-'+r.end+(r.bytes?'':'*')).join(' '),errors)
  }
  const play=async()=>{
    await note('move')
    await p.locator('#board').focus()
    for(const key of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key)
    await p.waitForFunction(()=>document.querySelector('#last')?.textContent?.startsWith('1…'),undefined,{timeout:17000})
    await note('reply')
    await snap('reply')
  }
  try{
    console.log('start',label)
    await p.goto(url+go,{waitUntil:'domcontentloaded'})
    await p.locator(clip?'#watch':'#turn').waitFor()
    assert.equal(await p.locator('html').getAttribute('lang'),lang)
    if(clip)assert.equal(await p.locator('#try-style').inputValue(),style)
    await snap('initial')
    if(task==='play'&&!clip)await play()
    if(task==='play'&&clip){
      await click('#watch')
      await p.waitForFunction(()=>Number(document.querySelector('#playhead').value)>250)
      await note('played')
    }
    await idle()
    await snap('settled')
    await measure('open')
    if(task==='switch'){
      if(!clip){await p.keyboard.press('l');await p.locator('#preview').waitFor()}
      for(const [i,set] of ['modern','festival','medieval','court','modern','festival'].entries()){
        await note('library-'+set)
        await p.locator('#try-style').selectOption(set)
        assert.equal(await p.locator('#cinema').getAttribute('data-set'),set)
        const css=await p.locator('.viewfinder').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)
        assert.ok(css.includes('/art/'+(set==='modern'?'skyline':set==='festival'?'kingdom':'gallery')+'.webp'))
        await snap('library-'+i+'-'+set+'-early')
        await click('[data-film=locale]')
        await idle()
        await snap('library-'+i+'-'+set)
      }
      await measure('switch')
    }
    if(clip&&task!=='open'||task==='switch'){
      await note('return')
      await p.keyboard.press('Escape')
      await p.locator('#preview').waitFor({state:'hidden'})
      await snap('return')
      await idle()
      await snap('board')
      await p.locator('html.art-players').waitFor({state:'attached',timeout:10000})
      await measure('return')
      if(task==='play')await play()
    }
    if(task==='switch'||task==='new'){
      const choices=task==='new'?['festival','modern','court','medieval','festival']:['modern','festival','medieval','court','modern','festival']
      for(const [i,set] of choices.entries()){
        await p.keyboard.press('n')
        const count=await p.locator('.sets .figure').evaluateAll(els=>els.filter(el=>getComputedStyle(el).backgroundImage.startsWith('url("data:image/webp')).length)
        assert.equal(count,8)
        await click('[data-field="style"][data-value="'+set+'"]')
        assert.equal(await p.locator('[data-field="style"][data-value="'+set+'"]').getAttribute('aria-pressed'),'true')
        if(i===0)await snap('picker')
        await note('new-'+set)
        await click('[data-do=apply]')
        await p.locator('body[data-style='+set+']').waitFor()
        await snap('new-'+i+'-'+set+'-early')
        await idle()
        const bg=await p.locator('body').evaluate(el=>getComputedStyle(el).backgroundImage)
        assert.ok(bg.includes('/art/'+(set==='modern'?'office':set==='festival'?'kingdom':'study')+'.webp'))
        assert.equal(await p.locator('#wordmark').isVisible(),set==='festival')
        await snap('new-'+i+'-'+set)
      }
      await measure('new')
      await play()
    }
    if(['play','switch','new'].includes(task))await measure('done')
    assert.deepEqual(errors,[])
  } catch(error){
    console.error(error)
    await snap('error').catch(()=>{})
    await measure('error').catch(()=>{})
    process.exitCode=1
  } finally{await p.close();await s.close()}
}
}finally{await b.close()}
