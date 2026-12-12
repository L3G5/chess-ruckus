import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync, writeFileSync} from 'node:fs'
const prefix=process.env.COHORT?process.env.COHORT+"-":""
export const where = name=>new URL(name,import.meta.url)
export const save = (name,content)=>writeFileSync(where(prefix+name+'.json'),JSON.stringify(content,null,2)+'\n')
export const snap = (page,label)=>page.screenshot({path:where('screens/'+prefix+label+'.png').pathname,timeout:15000})
export const click = (page,query)=>page.locator(query).first().click()
export async function test(name,body,viewport={width:1280,height:760},lang='ru'){
  mkdirSync(where('screens/'),{recursive:true})
  const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
  await server.listen()
  const b=await browser()
  const page=await b.newPage({viewport})
  page.setDefaultTimeout(20000)
  const faults=[], output={faults}
  page.on('pageerror',e=>faults.push(e.message))
  page.on('console',m=>{if(m.type()==='error')faults.push(m.text().slice(0,125))})
  try {
    await page.goto(server.resolvedUrls.local[0]+'?lang='+lang)
    await page.waitForFunction(()=>!!window.game)
    await page.evaluate(async()=>{
      const {parseSquare} = await import('/work/chess/index.ts')
      window.coordinates=s=>{
        const c=game.main.canvas.getBoundingClientRect(),point=stage.where(parseSquare(s))
        return [c.x+point.x,c.y+point.y]
      }
      window.liveLog=[]
      const speech=document.querySelector('#bubble')
      let last
      function watch(){
        const text=speech.hidden?'':speech.innerText
        const turn=game.match.turns.at(-1)
        const action=[text,turn?.result.san,game.main.busy,game.main.tracking,game.menu.open,game.selection?.square]
        if(last!==JSON.stringify(action)){
          last=JSON.stringify(action)
          liveLog.push([Math.round(game.time),...action,turn?.scene?.exchange?.key,turn?.remarks?.length])
        }
        requestAnimationFrame(watch)
      }
      watch()
    })
    await body(page,output)
  }catch(e){
    faults.push(String(e))
    await snap(page,name+'-unexpected').catch(()=>{})
    throw e
  }finally{
    output.log=await page.evaluate(()=>window.liveLog).catch(()=>undefined)
    save(name,output)
    await b.close()
    await server.close()
    console.log(name,faults)
  }
}
export async function point(page,s){
  const [x,y]=await page.evaluate(square=>coordinates(square),s)
  await page.mouse.click(x,y)
}
export async function move(page,from,to){
  await page.waitForFunction(()=>!game.main.busy&&!game.tween&&game.match.playersTurn)
  const count=await page.evaluate(()=>game.match.turns.length)
  await point(page,from)
  await point(page,to)
  await page.waitForFunction(n=>game.match.turns.length>n,count)
  await page.waitForFunction(()=>!game.main.busy)
}
