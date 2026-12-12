import {strict as assert} from 'node:assert'
import {browser} from '../qa/browser.mjs'
const base='http://127.0.0.1:5327/'
const b=await browser()
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']})
 const eventErrors=[]
 p.on('pageerror',e=>eventErrors.push(String(e)))
 p.setDefaultTimeout(10000)
 const travel=async clip=>{await p.goto(base+'?clip='+clip+'&lang=ru&set=medieval&take=42');await p.waitForSelector('#watch')}
 const act=async a=>p.tap('[data-film='+a+']')
 const key=async k=>p.keyboard.press(k)
 const clip=async()=>p.evaluate(()=>game.menu.library?.clip.id)
 const active=async()=>p.evaluate(()=>document.activeElement.id)
 await travel('a-curtain-call')
 await act('script')
 await key('Escape')
 await key('f')
 await act('script')
 await key('Escape')
 await key('Escape')
 assert.equal(await p.locator('dialog[open]:not(.enlarged)').count(),1)
 await key('f')
 await act('script')
 await key('/')
 assert.equal(await active(),'query')
 for(const q of ['На бис','Curtain Call','Ну как там, за границей?']){
  await p.fill('#query',q)
  await key('Enter')
  assert.equal(await clip(),q.startsWith('Ну')?'bit-home':'a-curtain-call')
 }
 await key('Escape')
 assert.equal(await p.evaluate(()=>game.menu.library===undefined),true)
 await key('ArrowRight')
 assert.equal(await p.locator('#cinema').count(),0)
 console.log('Escape, slash, title search, and cleanup pass.')
 await travel('a-solemn-oath')
 const result=await p.evaluate(async()=>{
  const {catalogue}=await import('/src/library/catalogue.ts')
  const {findClips}=await import('/src/library/find.ts')
  const {sketchSequence,liveSequence,shortScripts,titles,stories}=await import('/work/russian-comedy/stories.ts')
  const opts={...game.options,cheeky:true,language:true}
  const clips=catalogue(true),mismatch=[]
  let tests=0
  for(const c of clips.filter(c=>c.group==='stories')){
   const check=(s,k)=>{
    const r=findClips(clips,s,opts)
    const p=r.findIndex(x=>x.clip===c)
    tests++
    if(p===-1||k===null&&p>0||k!==null&&k!==undefined&&r[p].line!==k)mismatch.push([c.id,k,s,p,r[p]?.line,r[0]?.clip.id])
   }
   for(const title of (c.sketch?stories.get(c.sketch).title:titles[c.table]).slice(0,2))check(title,null)
   for(let j=0;j<(c.table?shortScripts[c.table].length:1);j++){
    for(let {ru,en} of (c.sketch?sketchSequence(c.sketch):liveSequence(c.table,j)).beats){
     check(ru,c.table?j:undefined)
     check(en,c.table?j:undefined)
    }
   }
  }
  return {tests,mismatch}
 })
 assert.deepEqual(result.mismatch,[])
 console.log('Bilingual catalogue matches',result.tests)
 for(const id of ['a-solemn-oath','a-kitchen-duty']){
  await p.tap('[data-clip='+id+']')
  assert.equal(await p.evaluate(()=>game.menu.library.theatre.places.other),36)
 }
 console.log('Both bishops on e5.')
 for(const id of ['bit-castle','nxq-story']){
  await travel(id)
  await act('lines')
  const before=await p.locator('#exchange').textContent()
  await p.selectOption('#try-style','modern')
  const after=await p.locator('#exchange').textContent()
  await act('link')
  await p.waitForTimeout(250)
  const url=new URL(await p.evaluate(()=>navigator.clipboard.readText()))
  console.log(id, 'keeps selected exchange after set change',before===after,url.search)
  await p.goto(url.toString())
  await p.waitForSelector('#watch')
  assert.equal(await p.locator('#exchange').textContent(),after)
 }
 assert.deepEqual(eventErrors,[])
 console.log('Copied links reopen on the selected lines. No browser exceptions.')
} finally {await b.close()}
