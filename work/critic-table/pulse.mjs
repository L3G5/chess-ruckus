// Public controls only. LOCAL_ROOM=tabs keeps the whole session on this machine.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room,nav,dlg,snap,log,yours,all,wait} from '../critic-publicroom/players.mjs'
import {play,rematch,compare,record} from '../critic-publicroom/controls.mjs'

const kind=process.argv[2]||'team'
const variant=kind==='960'?'chess960':kind==='mate'?'standard':'bughouse'
const take=async p=>{
  const [d]=await Promise.all([p.waitForEvent('download'),dlg(p,'download')])
  const data=await readFile(await d.path(),'utf8')
  await d.delete()
  return data
}
const at=(p,tab)=>p.locator('[data-tab="'+tab+'"][aria-pressed]').click()
const close=p=>p.locator('dialog .close[data-do=cancel]').click()
const news=(p,re)=>wait(p,'.record-news:not([hidden])',re)
const visible=async p=>{
  const state=await p.evaluate(()=>{
    const find=s=>document.querySelector(s)
    const panel=find('dialog .shell').getBoundingClientRect()
    const notice=find('.record-news').getBoundingClientRect()
    const items=find('.contents').getBoundingClientRect()
    const button=find('[data-do=download]').getBoundingClientRect()
    return {panel:panel.x>=-1&&panel.y>=-1&&panel.right<=innerWidth+1&&panel.bottom<=innerHeight+1,
      overlap:notice.bottom>items.top+1||items.bottom>button.top+1,displayed:button.width>0&&items.height>12}
  })
  assert.deepEqual(state,{panel:true,overlap:false,displayed:true})
}
const resign=async p=>{await nav(p,'resign');await dlg(p,'giveup')}
const language=kind==='team'?'en':'ru'
const options={variant,test:'live-record-'+kind,lang:language,lineup:kind==='four'?'four':'team',
  sizes:[{width:375,height:700},{width:960,height:740}]}
await room(options,async ({ps,h,Aw,Ab,Bw,Bb,seats})=>{
  assert.equal(h,Aw)
  assert.equal(await h.locator('#notice').isVisible(),false)
  if(kind==='team'){
    await yours(Bb)
    await nav(Aw,'moves')
    await at(Aw,'other')
    await Aw.locator('.history-list button').first().waitFor()
    await at(Aw,'moves')
    await play(Bb,'b7','b6','b6')
    await yours(Bb)
    await news(Aw,/Board B/)
    await at(Aw,'other')
    const shown=Aw.locator('.history-list .incoming')
    await shown.nth(1).waitFor()
    assert.equal(await shown.count(),2)
    assert.equal((await shown.first().innerText()).trim(),'b6')
    await visible(Aw)
    const live=await take(Aw)
    assert.match(live,/1b\. b6 2B\. /)
    assert.equal(live,await record(Bb))
    await snap(Aw,'away')
    await at(Aw,'banter')
    assert.equal(await take(Aw),live)
    await close(Aw)
    await Aw.waitForFunction(()=>document.querySelector('#notice').hidden)
    await nav(Aw,'moves')
    await at(Aw,'other')
    // The first of the two moves may still be playing. Return until the
    // animation queue has emptied, then both must have real replay buttons.
    for(let i=0;i<12&&await Aw.locator('.incoming').count();i++){
      await close(Aw)
      await Aw.waitForTimeout(250)
      await nav(Aw,'moves')
      await at(Aw,'other')
    }
    assert.equal(await Aw.locator('.incoming').count(),0)
    assert.equal(await Aw.locator('.history-list button:not([data-part])').count(),3)
    assert.equal(await take(Aw),live)
    await close(Aw)
    await resign(Bb)
  }else if(kind==='four'){
    await nav(Aw,'moves')
    assert.equal(await Aw.locator('[data-do=download]').isVisible(),false)
    await play(Bw,'d2','d4','d4')
    await news(Aw,/B.+d4/)
    await play(Bb,'d7','d5','d5')
    await news(Aw,/B.+d5/)
    await at(Aw,'other')
    assert.deepEqual((await Aw.locator('.incoming').allTextContents()).map(s=>s.trim()),['d4','d5'])
    await at(Aw,'moves')
    await at(Aw,'other')
    assert.equal(await Aw.locator('.incoming').count(),2)
    await visible(Aw)
    const live=await take(Aw)
    assert.match(live,/1B\. d4 1b\. d5 \*\n$/)
    await snap(Aw,'away')
    await resign(Bw)
    await news(Aw,/сдались/)
    await snap(Aw,'resigned')
    await visible(Aw)
    assert.match(await take(Aw),/1B\. d4 1b\. d5 1-0\n$/)
    await close(Aw)
  }else if(kind==='960'){
    await nav(Ab,'moves')
    await play(Aw,'f1','g1','O-O')
    await news(Ab,/O-O/)
    const start=await take(Ab)
    assert.match(start,/\[Variant "Chess960"\]/)
    assert.match(start,/1\. O-O \*\n$/)
    await close(Ab)
    await yours(Ab)
    await play(Ab,'f8','g8','O-O')
    await yours(Aw)
    await nav(Ab,'moves')
    await resign(Aw)
    await news(Ab,/White resigned/)
    assert.match(await take(Ab),/1\. O-O O-O 0-1\n$/)
    await snap(Ab,'castle')
    await close(Ab)
  }else{
    await play(Aw,'f2','f3','f3')
    await play(Ab,'e7','e5','e5')
    await play(Aw,'g2','g4','g4')
    await nav(Aw,'moves')
    await Aw.locator('.history-list button').first().focus()
    await play(Ab,'d8','h4','Qh4#')
    await news(Aw,/Qh4#.+Мат/)
    assert.equal(await Aw.locator('.history-list button').first().evaluate(n=>n===document.activeElement),true)
    await visible(Aw)
    await snap(Aw,'mate')
    const live=await take(Aw)
    assert.match(live,/1\. f3 e5 2\. g4 Qh4# 0-1\n$/)
    await close(Aw)
  }
  await all(ps,p=>p.locator('dialog.result[open]').waitFor())
  await rematch(ps,seats)
  if(kind==='team')await yours(Bb)
  if(kind==='960'){
    await nav(Aw,'moves')
    await resign(Ab)
    await news(Aw,/сдались/)
    const file=await take(Aw)
    assert.match(file,/\[Round "2"\]/)
    assert.match(file,/\n\n1-0\n$/)
    log('Resignation before the first move exported correctly')
    return
  }
  const black=Ab||Bb
  await nav(black,'moves')
  await play(Aw,'e2','e4','e4')
  await news(black,/e4|New move|Новый ход/)
  if(kind==='team')await yours(Aw)
  const file=await take(black)
  await close(black)
  assert.match(file,/\[Round "2"\]/)
  if(kind!=='team')await yours(Ab)
  assert.equal(await compare(ps),file)
  log('Confirmed while open, then all seats in round 2',kind)
})
