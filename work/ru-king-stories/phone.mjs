import {mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {gestureCue} from '../choreography/motion.ts'
import assert from 'node:assert/strict'

const dir='work/ru-king-stories'
const set=(process.env.STYLES??'festival,court,modern,medieval').split(',')
const seed=Number(process.env.SEED??43)
const marks=[
  [.209,.346,.537,.678,.79],
  [.263,.388,.597,.646,.761],
  [.162,.307,.477,.624,.827],
]
const picks=process.argv.slice(2).map(Number)
if(!picks.length)picks.push(12,13,14)
mkdirSync(dir+'/screens',{recursive:true})
const server=await createServer({cacheDir:dir+'/.cache/vite',logLevel:'error',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let b
try{
  await server.listen()
  b=await browser()
  const p=await b.newPage({viewport:{width:390,height:844}})
  const url=server.resolvedUrls.local[0]
  await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  const el=selector=>p.locator(selector)
  const paper=await b.newPage()
  await paper.setViewportSize({width:1368,height:490})
  for(const style of set){
    let html=''
    for(const v of picks){
      const id='k'+v
      await p.goto(url+'?clip='+id+'&set='+style+'&take='+seed+'&lang=ru')
      await el('#watch').waitFor()
      assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
      await p.waitForTimeout(500)
      const title=await el('#clip-name').innerText()
      const row=[]
      const times=process.env.FRAMES?.split(',').map(Number)??marks[v-12]
      for(const mark of times){
        await el('#playhead').evaluate((control,t)=>{
          control.value=String(t)
          control.dispatchEvent(new Event('input',{bubbles:true}))
        },Math.round(1000*gestureCue(seed,mark)))
        await p.waitForTimeout(160)
        if(mark===times[2])await p.screenshot({path:dir+'/screens/'+style+'-'+id+'-phone.png'})
        row.push((await el('#preview').screenshot()).toString('base64'))
      }
      assert.equal(new Set(row).size,row.length)
      html+='<section>'+title+'<main>'+row.map(s=>'<img src="data:image/png;base64,'+s+'">').join('')+'</main></section>'
    }
    await paper.setContent('<style>body{margin:0;background:#132438;color:white}main{display:flex;margin:3px;gap:3px}img{min-width:0;flex:1}</style>'+html)
    const path=dir+'/screens/'+style+'-'+seed+'.png'
    await paper.screenshot({path,fullPage:true})
    console.log(path)
  }
  assert.deepEqual(faults,[])
}finally{
  await b?.close()
  await server.close()
}
