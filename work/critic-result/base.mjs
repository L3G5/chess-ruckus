import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export {assert}
const dest=name=>new URL(name,import.meta.url).pathname
const which=process.env.RUCKUS_BROWSER||'chromium'
export const choose=(p,k)=>p.locator(`#modal [data-do=${k}]`).last().click()
export const menu=(p,k)=>p.locator(`#game > :not(dialog) [data-do=${k}]`).first().click()
export const film=(p,k)=>p.locator(`[data-film=${k}]`).click()
export const set=(p,k,v)=>p.locator(`[data-field=${k}][data-value="${v}"]`).click()
export const shot=async (p,name)=>{
  await p.waitForTimeout(220)
  await p.screenshot({path:dest('screens/'+which+'-'+name+'.png')})
}
export const state=p=>p.evaluate(()=>{
  const {room:r,match:m,menu:d,options:o}=game
  const l=d.library
  return {lang:document.documentElement.lang,style:o.style,photos:[...game.photos.keys()],muted:!o.sound,
    speed:o.speed,frequency:o.frequency,clip:l?.clip?.id,actors:l?.theatre?.cast,playing:l?.playing,poster:l?.poster,
    modal:d.open?d.mode:null,headline:document.querySelector('#modal-title')?.innerText,
    result:document.querySelector('.ending')?.innerText,action:[...document.querySelectorAll('#modal footer button')].filter(b=>!b.hidden).map(b=>[b.dataset.do,b.innerText,b.disabled]),
    turn:document.querySelector('#turn')?.innerText,resign:document.querySelector('[data-do=resign]')?.outerHTML.slice(0,160),
    focus:document.activeElement?.outerHTML.slice(0,90),you:r?.frame?.you,round:r?.frame?.round,complete:r?.complete,votes:r?.frame?.votes,signal:r?.signal,problem:r?.problem,
    outcome:m.outcome,history:m.turns.map(t=>t.result.san),board:m.view,
    opening:game.openingAt,ending:game.endingAt}
})
export async function move(p,uci){
  await p.waitForFunction(()=>!game.paused&&!game.main.busy&&!game.tween&&game.match.playersTurn)
  const prev=await p.evaluate(s=>{
    const sq=([c,i])=>c.charCodeAt(0)-97+(Number(i)-1)*8
    const n=game.match.turns.length
    game.touch(sq(s))
    game.touch(sq(s.slice(2)))
    return n
  },uci)
  await p.waitForFunction(n=>game.match.turns.length>n,prev)
}
export async function test(name,run,opts={}){
  mkdirSync(dest('screens/'),{recursive:true})
  const server=await createServer({configFile:false,base:'./',cacheDir:dest('vite-'+name),server:{hmr:false,host:'127.0.0.1',port:0},logLevel:'error'})
  await server.listen()
  let b
  const url=server.resolvedUrls.local[0]
  const out={faults:[],notes:{}}
  const record=(k,v)=>(out.notes[k]=v,writeFileSync(dest(which+'-'+name+'.json'),JSON.stringify(out,null,2)+'\n'),console.log(k,JSON.stringify(v).slice(0,225)))
  try{
    b=await browser()
    const ctx=await b.newContext({viewport:{width:360,height:640},reducedMotion:'reduce',hasTouch:true,...opts})
    await ctx.route('**/*',r=>{const u=r.request().url()
      if(u.startsWith(url)||/^(data|blob|file):/.test(u))return r.continue()
      out.faults.push('External request blocked '+u)
      return r.abort()})
    await ctx.addInitScript(()=>{
      Object.defineProperty(window,'RTCPeerConnection',{value:undefined})
      window.audioCount=[]
      const original=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        window.audioCount.push([this.buffer?.numberOfChannels,this.buffer?.duration])
        return original.apply(this,args)
      }
    })
    const open=async(id,href=url+'?lang=ru')=>{
      let p=await ctx.newPage()
      p.setDefaultTimeout(14000)
      p.on('pageerror',e=>{out.faults.push([id,e.stack||e.message]);console.log('ERROR',id,e.stack)})
      p.on('console',m=>{if(m.type()==='error')out.faults.push([id,m.text().slice(0,255)])})
      await p.goto(href)
      await p.waitForFunction(()=>!!window.game)
      return p
    }
    try{await run({ctx,open,url,record,out})}
    catch(e){
      for(const [i,p] of ctx.pages().entries()){
        await shot(p,name+'-fail'+i).catch(()=>{})
        await state(p).then(s=>record('failure-state-'+i,s)).catch(()=>{})
      }
      throw e
    }
  }catch(e){out.faults.push(String(e));throw e}
  finally{
    record('done',new Date().toISOString())
    console.log('faults',out.faults)
    await b?.close()
    await server.close()
  }
}
