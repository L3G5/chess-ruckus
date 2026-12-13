import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {availableClips,firstReading,linesFor} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import {ru} from '../../src/i18n/index.ts'
import {gestureCue} from '../choreography/motion.ts'
import assert from 'node:assert/strict'

const folder='work/ru-queen-stories'
const output=folder+'/screens'
const takes=[
  ['q12',[.174,.338,.562,.736]],
  ['q13',[.209,.464,.667,.742]],
  ['q14',[.244,.424,.564,.747]],
]
const language=process.env.LANG_CODE??'ru'
const styles=(process.env.STYLES||'festival,court,medieval,modern').split(',')
mkdirSync(output,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},
  cacheDir:folder+'/.cache/vite',logLevel:'error'})
let b
try{
  await server.listen()
  const url=server.resolvedUrls.local[0]
  b=await browser()
  const page=await b.newPage({viewport:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
  const locator=s=>page.locator(s)
  for(const style of styles){
    const seed=Number(process.env.SEED??43)
    const options={...defaults(),style}
    let frames=''
    for(const [id,marks] of takes){
      if(process.env.CLIP&&!process.env.CLIP.includes(id))continue
      await page.goto(url+'?clip='+id+'&set='+style+'&take='+seed+'&lang='+language)
      await locator('#watch').waitFor()
      assert.equal(await locator('#cinema').getAttribute('data-clip-id'),id)
      await page.waitForTimeout(300)
      const clip=availableClips(options).find(c=>c.id===id)
      const text=linesFor(clip,options,firstReading(clip,options,seed))[0].text
      const subtitle=await locator('#exchange p').first().innerText()
      assert.ok(subtitle.endsWith(language==='ru'?ru(text):text),subtitle)
      for(const field of ['#clip-name','#exchange p']){
        const fits=await locator(field).first().evaluate(e=>{
          // Serif ascenders can extend past the nominal line box.
          // Measure the painted text against its parent panel.
          const text=document.createRange()
          text.selectNodeContents(e)
          const box=text.getBoundingClientRect()
          const panel=e.closest('.film-heading,.patter').getBoundingClientRect()
          return box.width>0&&box.left>=panel.left&&box.right<=panel.right&&box.top>=panel.top&&box.bottom<=panel.bottom
        })
        assert.ok(fits,id+' '+style+' '+language+' '+field)
      }
      await locator('#playhead').evaluate(e=>window.seek=t=>{
        e.value=String(t)
        e.dispatchEvent(new Event('input',{bubbles:true}))
      })
      await page.evaluate(()=>window.seek(532))
      await page.waitForTimeout(175)
      await page.screenshot({path:output+'/'+id+'-'+style+'-'+seed+'.png'})
      await page.addStyleTag({content:'.viewfinder > :not(canvas){visibility:hidden!important}'})
      for(const mark of process.env.MARKS?.split(',').map(Number)??marks){
        await page.evaluate(t=>window.seek(t),Math.round(gestureCue(seed,mark)*1000))
        await page.waitForTimeout(100)
        const image=await locator('#preview').screenshot({type:'png'})
        frames+='<img src="data:image/png;base64,'+image.toString('base64')+'">'
      }
    }
    const sheet=await b.newPage({viewport:{width:1440,height:160}})
    await sheet.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:3px;background:black}img{width:100%}</style>'+frames)
    const file=output+'/phone-'+style+'-'+seed+'.jpg'
    writeFileSync(file,await sheet.screenshot({type:'jpeg',quality:94,fullPage:true}))
    console.log(file)
    await sheet.close()
  }
  assert.deepEqual(errors,[])
}finally{await b?.close();await server.close()}
