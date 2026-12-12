const { chromium, firefox } = await import(process.env.CRITIC_DRIVER || 'playwright')
import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const screens = fileURLToPath(new URL('./screens/', import.meta.url))
mkdirSync(screens, {recursive:true})
export async function play(run) {
  const [engine='firefox', size='1280x800', profile='default'] = process.argv.slice(2)
  const [width,height] = size.split('x').map(Number)
  const small = Math.min(width,height)<560
  const bundled = join(homedir(),'.cache','ms-playwright','firefox-1509','firefox','firefox')
  const browser = engine==='firefox'
    ? await firefox.launch({executablePath:existsSync(firefox.executablePath())?undefined:bundled,headless:true})
    : await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage({
      viewport:{width,height},
      hasTouch: small,
      ...(engine==='firefox'?{}:{ isMobile:small }),
      ...(profile.includes('reduce') ? {reducedMotion:'reduce'} : {})
    })
    const button = name => page.getByRole('button',{name,exact:true})
    const action = name => small ? button(name).tap() : button(name).click()
    const key = async (...keys) => {for (const k of keys) await page.keyboard.press(k)}
    const info = () => page.evaluate(()=>({
      label:document.activeElement?.getAttribute('aria-label'),square:document.querySelector('#board')?.getAttribute('aria-label'),
      selected:document.querySelector('#player p')?.innerText,turn:document.querySelector('#turn')?.innerText,
      last:document.querySelector('#last:not([hidden])')?.innerText,
    }))
    const shot = async name => {
      await page.waitForTimeout(220)
      await page.screenshot({path:join(screens,[engine,size,profile,name].join('-')+'.png')})
    }
    const turn = () => page.locator('#turn').filter({hasText:'Your move'}).waitFor({timeout:25_000})
    const wait = ms=>page.waitForTimeout(ms)
    const tab = async (reverse=false) => {
      for(let i=0;i<36;++i){
        if(await page.locator('#board:focus').count()) return
        await key(reverse?'Shift+Tab':'Tab')
        if(i<6)console.log('tab',await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName))
      }
      throw new Error('Board not reached by Tab')
    }
    const start = async (...names) => {
      for(const name of ['New game',...names,'Start game']) await action(name)
      await turn()
    }
    page.on('pageerror',e=>console.log('error',e.message))
    page.on('console',m=>{if(m.type()==='error'||m.type()==='warning') console.log(m.type(),m.text().slice(0,280))})
    page.setDefaultTimeout(8000)
    await page.goto('http://127.0.0.1:5337/')
    console.log(browser.version(),size)
    await page.waitForTimeout(1800)
    await shot('start')
    console.log((await page.locator('body').innerText()).slice(0,230))
    await turn()
    console.log(await page.locator('#board').evaluate(c=>{
      const gl=c.getContext('webgl2')
      const ext=gl?.getExtension('WEBGL_debug_renderer_info')
      return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl?.getParameter(gl.RENDERER)
    }))
    await run({page,button,action,key,info,shot,turn,wait,tab,start,width,height,profile,small})
  } finally {await browser.close()}
}

// Report layout candidates for visual inspection.
export function inspectLayout(){
  const items = [...document.querySelectorAll('button,.person h2,.person p,#news,#partner,#pockets>div,.view-tools,#b-turn')].filter(n=>n.offsetWidth&&n.offsetHeight)
  const name = n=>n.id||n.title||n.innerText||n.className
  return items.flatMap((n,i)=>{
    const a=n.getBoundingClientRect()
    const overlap=items.slice(i+1).filter(m=>{
      if(n.contains(m)||m.contains(n))return false
      const b=m.getBoundingClientRect()
      return Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2
    }).map(name)
    if(a.top<-1||a.left<-1||a.bottom>window.innerHeight+1||a.right>window.innerWidth+1)overlap.push('offscreen')
    if(n.scrollWidth>n.clientWidth+2&&n.tagName==='BUTTON')overlap.push('wide')
    return overlap.length?[[name(n),...overlap]]:[]
  })
}
