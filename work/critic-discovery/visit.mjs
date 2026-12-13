import {createInterface} from 'node:readline'
import {appendFileSync,existsSync} from 'node:fs'
import {build,preview} from 'vite'
import config from '../../vite.config.ts'
import {browser} from '../qa/browser.mjs'

const home='work/critic-discovery'
const outDir=home+'/site'
const common={configFile:false,envFile:false,cacheDir:home+'/.cache',logLevel:'error'}
if(!existsSync(outDir+'/index.html')||process.argv.includes('--rebuild')){
  await build({...config,...common,build:{...config.build,outDir,emptyOutDir:true}})
}
const server=await preview({...common,base:'./',build:{outDir},preview:{host:'127.0.0.1',port:5611,strictPort:true}})
const driver=await browser(['--enable-unsafe-swiftshader'])
let context,page,mobile=false
const report=s=>{console.log(s);appendFileSync(home+'/trace.log',s+'\n')}
const pause=ms=>page.waitForTimeout(Number(ms))
async function start(locale='en-US',device='desktop'){
  await context?.close()
  mobile=device==='phone'
  context=await driver.newContext({locale,viewport:mobile?{width:360,height:800}:{width:1366,height:768},
    isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
  page=await context.newPage()
  page.setDefaultTimeout(4500)
  page.on('pageerror',error=>report('page error '+error))
  page.on('console',message=>{if(message.type()==='error')report('error '+message.text())})
  await page.goto('http://127.0.0.1:5611/')
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  await pause(900)
}
const shot=async name=>{
  if(!name)return
  await page.screenshot({path:home+'/screens/'+name+'.png',scale:'css'})
  console.log('snapshot',name)
}
async function act(row){
  const [op,...args]=row.trim().split(/\s+/)
  const [a,b,c,d]=args
  if(!op)return
  report('['+new Date().toISOString().slice(11,23)+'] '+row)
  switch(op){
    case 'new':await start(a,b);await shot(c);break
    case 'shot':await shot(a);break
    case 'wait':await pause(a);await shot(b);break
    case 'tap':
      if(mobile)await page.touchscreen.tap(+a,+b)
      else await page.mouse.click(+a,+b)
      if(c)await pause(c)
      await shot(d)
      break
    case 'hover':await page.mouse.move(+a,+b);await pause(520);await shot(c);break
    case 'key':await page.keyboard.press(a);if(b)await pause(b);await shot(c);break
    case 'type':await page.keyboard.insertText(args.join(' '));break
    case 'scroll':await page.mouse.move(+a,+b);await page.mouse.wheel(0,+c);await pause(300);await shot(d);break
    case 'button':{
      const label=args.join(' ')
      const btn=page.getByRole('button',{name:label,exact:true}).first()
      if(mobile)await btn.tap()
      else await btn.click()
      break
    }
    case 'labels':{
      const text=await page.locator('button:visible').evaluateAll(nodes=>nodes.map(el=>{
        const title=el.getAttribute('aria-label')||el.title||el.innerText
        const r=el.getBoundingClientRect()
        if(r.bottom<0||r.top>innerHeight||!el.offsetHeight)return ''
        return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+' '+title.replace(/\s+/g,' ')
      }).filter(Boolean).join('\n'))
      report(text)
      break
    }
    case 'text':report((await page.locator('body').innerText()).slice(0,Number(a)||1600));break
    default:throw new Error('unknown command '+op)
  }
}
try {
  const commands=createInterface({input:process.stdin,terminal:false})
  console.log('ready')
  for await(const line of commands){
    if(line.trim()==='quit')break
    try{for(const row of line.split('|'))await act(row)}catch(error){report(error.message)}
    console.log('done')
  }
} finally {
  process.stdin.pause()
  await driver.close()
  await server.close()
}
