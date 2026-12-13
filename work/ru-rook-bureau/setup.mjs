import {createServer} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
export const base=resolve('work/ru-rook-bureau')
for(const d of ['.cache','screens'])mkdirSync(base+'/'+d,{recursive:true})
process.env.TMPDIR=base+'/.cache'
const patch={
  name:'rook-rehearsal',
  enforce:'pre',
  transform(code,id) {
    if (code.includes('../ru-rook-bureau/')) return
    if (id.endsWith('/work/props/index.ts'))return "import {roadRoller,application} from '../ru-rook-bureau/props'\n"
      +code.replace(/const acts:Record<string,Builder> = \{/,"$&\n  'Road roller':roadRoller, 'Approved':application,")
    if (id.endsWith('/work/choreography/routines.ts'))return "import {rollRoad,approve} from '../ru-rook-bureau/acting'\n"
      +code.replace(/\['Road roller',[\s\S]*?\}\],/,"['Road roller', 687, ({ p,s,u,t,hold })=>{ p.advance=coast(u); rollRoad(p,s,t,hold) }],")
       .replace(/\['Approved',[\s\S]*?\}\],/,"['Approved', 672, ({ p,s,u,t,air })=>{ p.advance=ramp(u,.028,.782); p.lift=.346*arc(u,.093,.858); approve(p,s,t,air) }],")
  }
}
export async function probe(fn) {
  const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',
    plugins:process.env.STOCK?[]:[patch],server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
  let b
  try {
    await server.listen()
    b=await browser(['--enable-unsafe-swiftshader'])
    const page=await b.newPage({viewport:{width:760,height:650}})
    page.on('pageerror',e=>console.error(e))
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
    await page.route('**/test',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}))
    await page.goto(server.resolvedUrls.local[0]+'test')
    await fn(page)
  } finally {await b?.close(); await server.close()}
}
