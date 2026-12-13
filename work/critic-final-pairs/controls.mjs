// Screen test in the local viewer. Inject the draft only into a private Vite
// module in memory. Art, camera, names and viewer controls use production code.
import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {readings} from './readings.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const draft=process.env.ORIGINAL!=='1'
const label=draft?'draft':'original'
const server=await createServer({configFile:false,cacheDir:base+'vite-preview',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:draft?[{name:'temporary-readings',enforce:'pre',transform(source,id){
   if(!id.endsWith('/work/ru-pair-lines/first.ts'))return
   return source+'\nfor(const [key,row] of Object.entries('+JSON.stringify(readings)+'))first[key]=Array(6).fill(row)\n'
 }}]:[]})
let b
try{
  await server.listen()
  const url=server.resolvedUrls.local[0]
  b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'ru-RU'})
  p.on('pageerror',e=>console.error(e.stack))
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(6500)
  const out=[]
  const seek=value=>p.locator('#playhead').evaluate((e,n)=>{e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}))},value)
  for(const [index,pair] of Object.keys(readings).entries()){
    if(process.argv[2]&&!pair.match(process.argv[2]))continue
    const id=pair[0]+'x'+pair[1]
    const style=['court','modern','medieval','festival'][index%4]
    await p.goto(url+'?clip='+id+'&set='+style+'&take=42&lang=ru')
    await p.locator('#cinema').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await seek(555)
    const ops=['still','locale']
    if(pair==='qr'||pair==='kb')ops.push('enlarge','enlarge','vary','compare','compare','compare')
    for(const [j,op] of ops.entries()){
      if(op!=='still')await p.locator('[data-film='+op+']').tap()
      await p.waitForTimeout(120)
      const state=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        const bounds=e=>{
          const r=e.getBoundingClientRect()
          return [r.left,r.top,r.width,r.height].map(Math.round)
        }
        return {id:q('#cinema').dataset.clipId,lang:document.documentElement.lang,
          title:q('#clip-name').innerText,count:q('[data-film=compare]').innerText,
          txt:q('#exchange').innerText,seek:q('#playhead').value,
          viewport:[document.documentElement.scrollWidth,innerWidth],
          box:bounds(q('#preview')),overlay:['reset','enlarge','link'].map(name=>bounds(q('[data-film='+name+']'))),
          overflow:[q('#exchange'),...q('#exchange').querySelectorAll('p'),q('#clip-name'),q('[data-film=compare]')].map(x=>[x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])}
      })
      const file=label+'-'+id+'-'+j+'-'+op+'.png'
      out.push({pair,style,op,file,...state})
      await p.screenshot({path:base+'screens/'+file})
      console.log(op,state.id,state.count,state.lang,state.seek,state.txt.replaceAll('\n',' / '))
    }
    writeFileSync(base+'.cache/'+label+'-controls.json',JSON.stringify(out,null,2))
  }
}finally{await b?.close();await server.close()}
