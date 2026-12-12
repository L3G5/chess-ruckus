import {createServer,preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const dist=process.argv[2]
const out=resolve('work/localization/screens')
mkdirSync(out,{recursive:true})
const v=dist?await preview({base:'/chess-ruckus/',build:{outDir:resolve(dist)},preview:{host:'127.0.0.1',port:5396},logLevel:'error'}):
await createServer({server:{host:'127.0.0.1',port:5396,hmr:false},logLevel:'error'})
if(!dist)await v.listen()
const b=await browser()
const all=[],errors=[],english=new Set(),overflow=new Set()
try{
  const p=await b.newPage({viewport:{width:1230,height:780}})
  const url=v.resolvedUrls.local[0]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,115))})
  const el=s=>p.locator(s)
  const click=s=>el(s).click()
  const nav=s=>click('nav [data-do="'+s+'"]')
  const tab=s=>click('button[data-tab="'+s+'"]')
  const choose=(k,val)=>click('[data-field="'+k+'"][data-value="'+val+'"]')
  const esc=()=>p.keyboard.press('Escape')
  const scan=async (id,save=false)=>{
    await p.waitForTimeout(245)
    const report=await p.evaluate(()=>{
      const root=document.querySelector('dialog[open]')||document.getElementById('game')
      const en=[],out=[]
      const read=s=>{if(s&&/[a-z]{2,}/i.test(s)&&!/^Chess Ruckus$/i.test(s))en.push(s.trim().slice(0,185))}
      for(const node of root.querySelectorAll('*')){
        if(!(node instanceof HTMLElement)||!node.offsetWidth||!node.offsetHeight)continue
        for(const a of ['aria-label','title','placeholder','alt'])read(node.getAttribute(a))
        for(const c of node.childNodes)if(c.nodeType===3)read(c.nodeValue)
        const tooWide=node.scrollWidth>node.clientWidth+2
        if(tooWide&&node.clientWidth>4&&node.tagName!=='CANVAS'&&getComputedStyle(node).display!=='inline'&&!node.classList.contains('screen-reader')){
          out.push([node.id||node.className||node.tagName,node.clientWidth,node.scrollWidth,node.innerText.slice(0,58)].join(' '))
        }
      }
      return {en:[...new Set(en)],out}
    })
    all.push([id,report])
    for(const s of report.en)english.add(s)
    for(const s of report.out)overflow.add(id+' '+s)
    if(save)await p.screenshot({path:out+'/'+id+'.png'})
  }
  await p.goto(url+'?lang=ru')
  await el('#locale').waitFor()
  assert.equal(await el('#turn').textContent(),'Ваш ход')
  await scan('start',true)
  await nav('new')
  await scan('new',true)
  await choose('variant','chess960')
  await scan('960')
  await choose('variant','bughouse')
  await choose('players','local')
  await choose('lineup','four')
  await scan('four',true)
  await choose('players','online')
  await scan('online')
  await choose('access','join')
  await scan('join')
  await tab('cast')
  await scan('cast',true)
  await tab('comedy')
  await scan('comedy',true)
  await esc()
  await nav('settings')
  await scan('settings')
  await esc()
  await click('[data-do=help]')
  await scan('help')
  await esc()
  await p.goto(url+'?clip=nxn&take=42&lang=ru')
  await el('#watch').waitFor()
  await scan('library',true)
  const title=await el('#clip-name').textContent()
  assert.ok(/[а-яё]/i.test(title))
  await click('[data-film=locale]')
  assert.equal(await el('#clip-name').textContent(),'Double toast')
  await click('[data-film=locale]')
  assert.equal(await el('#clip-name').textContent(),title)
  for(const tab of await el('[data-reel]').all()){
    if(!(await tab.isVisible()))continue
    await tab.click()
    await scan('library-'+await tab.getAttribute('data-reel'))
  }
  await click('[data-film=search]')
  await el('#query').fill('ладья берёт ферзя')
  assert.ok(await el('[data-clip=rxq]').count())
  await el('#query').fill('Лен')
  assert.ok(await el('[data-clip=solo-len]').count())
  await click('[data-clip=solo-len]')
  await scan('solo',true)
  await esc()
  if(await el('dialog').isVisible())await esc()
  await p.goto(url)
  await el('#locale').waitFor()
  assert.equal(await el('#turn').textContent(),'Ваш ход')
  await el('#board').focus()
  for(const key of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key)
  await p.waitForFunction(()=>document.querySelector('#last')?.innerText.includes('1…'))
  await scan('game',true)
  await nav('moves')
  await scan('history')
  await tab('banter')
  await scan('banter',true)
  await esc()
  await nav('resign')
  await scan('resign')
  await click('[data-do=giveup]')
  await scan('result')
  await esc()
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
    await p.setViewportSize({width,height})
    await scan('table-'+width,true)
    await nav('new')
    await scan('play-'+width,true)
    await choose('players','local')
    await choose('variant','bughouse')
    await choose('lineup','four')
    await scan('four-'+width,true)
    await click('dialog [data-do=apply]')
    await scan('boards-'+width,true)
    await nav('library')
    await scan('film-'+width,true)
    await esc()
  }
  await click('#locale')
  assert.equal(await p.locator('html').getAttribute('lang'),'en')
  assert.deepEqual(errors,[])
} finally{
  writeFileSync(out+'/labels.json',JSON.stringify(all,null,2))
  console.log([...english].join(' | ').slice(0,1350))
  console.log([...overflow].join('\n').slice(0,1300))
  await b.close()
  await v.close()
}
