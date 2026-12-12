import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const v=await createServer({server:{host:'127.0.0.1',port:5258,hmr:false},logLevel:'warn'})
await v.listen()
let b
const task=process.argv[2]||'start'
const dimensions={md:[667,400],lg:[1024,500],mini:[600,500],wide:[1440,900],phone:[390,844],land:[568,320],tiny:[320,568],short:[844,390],laptop:[1280,720],tablet:[768,1024]}
const keys=process.argv.slice(3)
try{
  b=await browser(['--enable-unsafe-swiftshader'])
  for(const key of keys.length?keys:['wide','phone','land']){
    const [width,height]=dimensions[key]
    const touch=!['wide','laptop'].includes(key)
    const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
    p.setDefaultTimeout(10000)
    p.on('pageerror',e=>console.log('ERROR',e.message))
    p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text())})
    await p.goto(v.resolvedUrls.local[0])
    await p.waitForFunction(()=>window.game?.time>30)
    await p.evaluate(()=>game.begin({...game.options,speed:'reduced',frequency:'often',sound:false,cheeky:true},new Map()))
    await p.waitForFunction(()=>!game.main.dirty)
    const act=async loc=>touch?loc.tap():loc.click()
    const tap=async sel=>act(p.locator(sel))
    const button=label=>act(p.getByRole('button',{name:label,exact:true}).last())
    const press=key=>p.keyboard.press(key)
    const shot=async name=>{await p.waitForTimeout(180);await p.screenshot({path:'work/critic-enlarge/screens/'+[task,key,name].join('-')+'.png'})}
    const measure=async (name,full=false)=>{
      await p.waitForTimeout(120)
      console.log(key,name,await p.evaluate(full=>{
        const q=s=>document.querySelector(s),xy=s=>{
          const el=q(s)
          if(!el?.clientHeight)return null
          const {left:l,top:t,width:w,height:h}=el.getBoundingClientRect()
          return [l,t,w,h].map(Math.round).join(',')
        }
        const clip=q('#clip-name'),active=document.activeElement,a=game.menu.library
        const c=q('.contents')
        const out={clip:clip?.textContent,xy:xy('#preview'),focus:active.dataset.film||active.id||active.dataset.clip||active.dataset.do||active.tagName,seek:a?.position,scroll:c?[c.scrollTop,c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight]:null}
        if(full)Object.assign(out,Object.fromEntries(['dialog','.close','#exchange','.transport','.takes-bar','.programme','[data-film=compare]','[data-film=enlarge]','[data-film=reset]','#clip-id','#watch'].map(s=>[s,xy(s)])))
        return out
      },full))
    }
    const clip=(id,pos=.53)=>p.evaluate(({id,pos})=>{
      const a=game.menu.library
      a.load(a.find(id),undefined,42);a.seek(pos)
    },{id,pos})
    try{
      await button('Move library')
      await p.waitForTimeout(250)
      const enlarge=await p.locator('[data-film=enlarge]').count()
      console.log(key,'enlarge button',enlarge)
      await clip('nxq',.56)
      await measure('capture',true)
      if(task==='start'){
        await shot('capture')
        await clip('pxp',.58)
        await shot('pawns')
        await tap('[data-reel=rivals]')
        await measure('rivals')
        await shot('rivals')
      }else if(enlarge){
        const test=(await import('./'+task+'.mjs')).default
        await test({p,touch,act,tap,button,press,shot,measure,clip,key})
      }
    }catch(e){console.log('Error running',key,e);await shot('failed')}
    await p.context().close()
  }
}finally{await b?.close();await v.close()}
