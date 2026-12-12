import {createServer} from 'vite'
import {browser} from './browser.mjs'
import {mkdirSync} from 'node:fs'
mkdirSync('work/qa/screens',{recursive:true})
const v=await createServer({server:{host:'127.0.0.1',port:5190},logLevel:'warn'})
await v.listen()
const b=await browser()
const list=process.argv.slice(2)
try {
  for(const arg of list.length?list:['1440x900']) {
    const [size,mode='start']=arg.split('-')
    const [width,height]=size.split('x').map(Number)
    const p=await b.newPage({viewport:{width,height}})
    p.on('pageerror',error=>console.error(error))
    p.on('console',m=> {if(!m.text().includes('stall due')&&['warning','error'].includes(m.type()))console.log(m.text().slice(0,1000))})
    await p.goto(v.resolvedUrls.local[0]+(mode==='studio'?'work/art/studio.html':('?view='+(['modern','medieval','festival'].includes(mode)?mode:'court'))))
    await p.waitForLoadState('networkidle')
    await p.waitForTimeout(550)
    if(mode==='bug') await p.evaluate(()=>game.begin({...game.options,variant:'bughouse'}))
    if(mode==='library') {await p.getByRole('button',{name:'Move library',exact:true}).click();await p.evaluate(()=>{game.menu.library.pause();game.menu.library.seek(.40)})}
    if(mode==='cast') await p.getByRole('button',{name:'Cast & photos',exact:true}).click()
    if(mode==='setup') await p.getByRole('button',{name:'New game',exact:true}).click()
    if(mode==='settings') await p.getByRole('button',{name:'Settings',exact:true}).click()
    if(mode==='close') await p.evaluate(()=>window.stage?.orient(0,.83,2))
    await p.waitForTimeout(300)
    console.log(arg,await p.evaluate(()=>({viewport:innerWidth,height:innerHeight,stats:window.stage?.renderer.info.render})))
    await p.screenshot({path:'work/qa/screens/'+arg+'.png',timeout:15000})
    await p.close()
  }
}finally{await b.close();await v.close()}
