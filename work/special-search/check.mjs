import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const home=fileURLToPath(new URL('.',import.meta.url))
for(const dir of ['.cache','screens'])mkdirSync(home+dir,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=home+'.cache'
const server=await createServer({configFile:false,cacheDir:home+'.cache/vite',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},optimizeDeps:{entries:['index.html']}})
let driver
const issues=[],records=[]
try{
  await server.listen()
  const url=server.resolvedUrls.local[0]
  driver=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
  for(const phone of [false,true]){
    const lang=phone?'ru':'en'
    const page=await driver.newPage({locale:phone?'ru-RU':'en-US',isMobile:phone,hasTouch:phone,
      viewport:phone?{width:390,height:844}:{width:1180,height:764}})
    const select=locator=>phone?locator.tap():locator.click()
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
    await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await page.goto(url+'?lang='+lang+'&clip=pxp&set=court&take=42')
    await page.locator('#watch').waitFor()
    await select(page.locator('[data-film=search]'))
    const input=page.locator('#query')
    await input.fill('Aardvark1234')
    await page.locator('#reel-list .no-clips').waitFor()
    for(const [query,first,count] of [
      ['шведки','parcel'],['Fischer Random','castle960'],['шахматы Фишера','castle960'],
      ['O-O-O','castle-queen',5],['рокировка без хода ладьи','castle960-rook'],
      ['N@','drop-n',1],['B · 1… P@e5','drop-p',1],['вброс слона','drop-b'],
      ['=N','promote-n',1],['5… bxc1=B','promote-b',1],['bxa8=N','promote-n',1],
      ['underpromotion','promote-r'],['превращение пешки в коня','promote-n'],
      ['e.p.','pass',2],['взятие пешки на проходе','pass',2],
    ]){
      await select(input)
      await input.fill(query)
      const rows=page.locator('#reel-list button[data-clip]')
      const ids=await rows.evaluateAll(nodes=>nodes.map(n=>n.dataset.clip))
      assert.equal(ids[0],first,query)
      if(count)assert.equal(ids.length,count,query)
      await select(rows.first())
      await page.locator('#cinema[data-clip-id="'+first+'"]').waitFor()
      assert.equal(await rows.first().getAttribute('aria-pressed'),'true',query)
      records.push({lang,query,first,title:await page.locator('#clip-name').innerText(),count:ids.length})
      if(['шведки','O-O-O','B · 1… P@e5','underpromotion'].includes(query))
        await page.screenshot({path:home+'screens/'+lang+'-'+first+'.png'})
    }
    assert.equal(await page.evaluate(()=>game.match.turns.length),0)
    await page.close()
  }
  assert.deepEqual(issues,[])
  console.log(records.length+' selections passed with mouse and touch')
}finally{
  writeFileSync(home+'.cache/browser.json',JSON.stringify({records,issues},null,2)+'\n')
  await driver?.close()
  await server.close()
}
