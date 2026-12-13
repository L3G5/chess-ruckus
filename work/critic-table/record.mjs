// Run with a local build served on http://127.0.0.1:24401/.
// Entering moves through the actual 375 × 700 mobile touchscreen UI.
import {systemBrowser} from '../qa/browser.mjs'
import {chromium} from 'playwright'
import {mkdirSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('.cache',{recursive:true})
mkdirSync('screens',{recursive:true})
process.env.TMPDIR=resolve('.cache')
const base='http://127.0.0.1:24401/'
const browser=await chromium.launch({
  executablePath:systemBrowser(),
  args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-background-networking','--enable-unsafe-swiftshader']
})
try {
  const context=await browser.newContext({locale:'ru',viewport:{width:375,height:700},hasTouch:true,isMobile:true})
  await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
  await context.routeWebSocket('**/*',s=>s.close({code:1000}))
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:base})
  context.setDefaultTimeout(15_000)
  const host=await context.newPage()
  const guest=await context.newPage()
  const tap=(p,text)=>p.getByText(text,{exact:true}).first().tap()
  const save=async label=>{
    const [file]=await Promise.all([host.waitForEvent('download'),tap(host,'Скачать PGN')])
    const path='.cache/'+label+'.pgn'
    await file.saveAs(path)
    const pgn=readFileSync(path,'utf8')
    console.log(label,pgn)
    return pgn
  }
  const move=async (p,from,to)=>{
    await p.getByText('Ваш ход',{exact:true}).first().waitFor({state:'visible'})
    await p.waitForTimeout(400)
    await p.touchscreen.tap(...from)
    await p.touchscreen.tap(...to)
    await p.waitForTimeout(1100)
  }
  await host.goto(base)
  await tap(host,'Новая игра')
  await tap(host,'Онлайн')
  await tap(host,'Создать комнату')
  await tap(host,'Скопировать ссылку')
  const invite=await host.evaluate(()=>navigator.clipboard.readText())
  assert(invite.startsWith(base))
  await guest.goto(invite)
  await tap(guest,'Войти')
  await tap(host,'Начать')
  await move(host,[246,394],[245,359]) // f3
  await move(guest,[167,394],[168,326]) // e5
  await move(host,[285,394],[282,326]) // g4
  await tap(host,'Ходы')
  await move(guest,[207,429],[56,294]) // Qh4#
  await guest.getByText('Мат',{exact:true}).first().waitFor({state:'visible'})
  await guest.screenshot({path:'screens/test-guest.png'})
  await host.waitForTimeout(2500)
  await host.screenshot({path:'screens/test-before.png'})
  const before=await save('before')
  await tap(host,'Назад')
  await host.getByText('Мат',{exact:true}).first().waitFor({state:'visible'})
  await host.getByText('Ходы',{exact:true}).last().tap()
  await host.screenshot({path:'screens/test-after.png'})
  const after=await save('after')
  assert.match(after,/Qh4# 0-1/)
  assert.equal(before,after,'A post-mate PGN should include every move even if the record was already open')
} finally {
  await browser.close()
}
