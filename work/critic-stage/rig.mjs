import {browser} from '../qa/browser.mjs'
import {writeFileSync,appendFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
const root='work/critic-stage/'
const b=await browser()
let p
const url='http://127.0.0.1:5327/'
const log=(...args)=>{console.log(...args);appendFileSync(root+'session.log',JSON.stringify(args)+'\n')}
const sleep=t=>p.waitForTimeout(t)
const snap=async name=>{await p.screenshot({path:root+name+'.png'});log(name,await summary())}
const f=id=>p.locator('[data-film="'+id+'"]')
const click=id=>f(id).click()
const sc=id=>p.locator('[data-clip="'+id+'"]').click()
const shelf=id=>p.locator('[data-shelf="'+id+'"]').click()
const summary=()=>p.evaluate(()=>{const d=q=>document.querySelector(q);return {title:d('#clip-name')?.innerText,txt:d('#exchange')?.innerText,pos:d('#playhead')?.value,button:d('[data-film=play]')?.title,focus:document.activeElement?.outerHTML.slice(0,60),count:document.querySelectorAll('#reel-list button').length}})
const travel=async(clip='a-curtain-call',lang='ru',set='medieval',seed=42,extra='')=>{await p.goto(url+'?clip='+clip+'&lang='+lang+'&set='+set+'&take='+seed+extra);await p.waitForFunction(()=>window.game);await sleep(500)}
const fresh=async(width=1280,height=800,options={})=>{await p?.context().close();p=await b.newPage({viewport:{width,height},permissions:['clipboard-read','clipboard-write'],...options});p.setDefaultTimeout(4800);p.on('pageerror',e=>log('PAGEERROR',e.toString(),e.stack));p.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().includes('stall due'))log(m.text().slice(0,500))})}
const resize=async(width,height)=>{await p.setViewportSize({width,height});await sleep(350)}
const key=s=>p.keyboard.press(s)
const link=async()=>{await click('link');await sleep(120);return p.evaluate(()=>navigator.clipboard.readText())}
const seek=async position=>p.locator('#playhead').evaluate((n,v)=>{n.value=String(v);n.dispatchEvent(new Event('input',{bubbles:true}))},position)
const style=async value=>{await p.selectOption('#try-style',value);await sleep(300)}
const query=async q=>{if(!await p.locator('#query').isVisible())await click('search');await p.locator('#query').fill(q);return p.locator('#reel-list button').evaluateAll(ns=>ns.map(n=>n.dataset.clip))}
const run=async cmd=>{try{appendFileSync(root+'steps.log',cmd+'\n');const out=await eval('(async()=>{'+cmd+'})()'); if(out!==undefined)log(out)}catch(e){log('ERROR',String(e).slice(0,800))}console.log('READY')}
const reader=createInterface({input:process.stdin})
await fresh()
for await(const line of reader){if(line==='quit')break;await run(line)}
await b.close()
process.stdin.pause()
