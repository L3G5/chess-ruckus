import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {act,click,lab,last,log,move,nav,pause,photo,pick,save,signal,wait} from '../critic-bughouse-captain/lab.mjs'

const dir='work/room-replay/screens/'
mkdirSync(dir,{recursive:true})

export async function inspect(p,mode,expect){
  const note=p.locator('.live-return')
  await note.filter({hasText:expect}).waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const result=await p.evaluate(()=>{
    const $=s=>document.querySelector(s)
    const news=$('.live-return')
    const {x,y,width:w,height:h}=news.getBoundingClientRect()
    const bottom=y+h
    return {text:news.innerText.replaceAll('\n',' '),button:news.dataset.target,
      time:$('#playhead').value,playing:$('#playhead').getAttribute('aria-valuetext'),
      top:$('.contents').getBoundingClientRect().top,
      fits:news.scrollWidth<=news.clientWidth+1&&news.scrollHeight<=news.clientHeight+1
        &&x>=0&&y>=0&&x+w<=$('.modal-head .close').getBoundingClientRect().left+1
        &&bottom<innerHeight&&bottom<=$('.contents').getBoundingClientRect().top+1,
      hit:document.elementFromPoint(x+w*.5,y+h*.5)?.closest('.live-return')===news,
      sizes:[w,h],n:document.querySelectorAll('.live-return:not([hidden])').length}
  })
  log(mode,result)
  assert.equal(result.n,1)
  assert.equal(result.hit,true)
  assert.equal(result.fits,true)
  await p.screenshot({path:dir+mode+'.png'})
  return result.time
}

if(process.argv[1].endsWith('/room-replay/four.mjs'))await lab('four','w',async({Aw,Ab,Bw,Bb,ps})=>{
  await photo(Bb,0,'d7')
  await Promise.all([move(Aw,'e2','e4','e4'),move(Bw,'e2','e4','e4')])
  await Promise.all([move(Ab,'d7','d5','d5'),move(Bb,'d7','d5','d5')])
  await pick(Aw,'e4')
  await move(Bw,'f1','b5','Bb5+')
  await wait(Bb,'#turn',/Шах!/)
  await signal(Bb,'p')
  await wait(Aw,'#team-live',/Partner asks/)
  await signal(Aw,'yes')
  await wait(Bb,'#team-live',/Хорошо/)
  await click(Bb,'#last')
  await pause(Bb)
  const mark=await Bb.locator('#playhead').inputValue()
  assert.equal(await Bb.locator('.live-return').isVisible(),false)
  await move(Aw,'*','d5','exd5')
  assert.equal(await inspect(Bb,'first',/B · Шах! · Пешка в резерве/),mark)
  await move(Ab,'d8','d5','Qxd5')
  await wait(Bw,'#reserve-live',/Пешка/)
  assert.equal(await inspect(Bb,'also',/B · Шах! · Пешка в резерве/),mark)
  await click(Bb,'[data-film=locale]')
  assert.equal(await inspect(Bb,'changed',/B · Check! · Pawn ready/),mark)
  await click(Bb,'[data-film=enlarge]')
  assert.equal(await inspect(Bb,'full',/Pawn ready/),mark)
  await click(Bb,'[data-film=locale]')
  for(const [width,height] of [[844,390],[568,320],[320,568],[1365,780]]){
    await Bb.setViewportSize({width,height})
    assert.equal(await inspect(Bb,'full-'+width,/Пешка в резерве/),mark)
  }
  await Bb.setViewportSize({width:390,height:844})
  await click(Bb,'.live-return')
  await Bb.locator('dialog[open]').waitFor({state:'detached'})
  await wait(Bb,'#reserve-live',/Пешка/)
  await Bb.locator('.playable [data-drop] img').waitFor()
  await move(Bb,'@0','c6','P@c6')
  await last(Bb,'P@c6')
  await click(Bb,'#last')
  await pause(Bb)
  await nav(Ab,'resign')
  await act(Ab,'giveup')
  await inspect(Bb,'finished',/Ваша команда победила!/)
  await click(Bb,'.live-return')
  const records=await Promise.all(ps.map(async p=>{
    await p.locator('dialog.result[open]').waitFor()
    await act(p,'moves')
    return save(p)
  }))
  assert.equal(new Set(records).size,1)
  assert.match(records[0],/P@c6 1-0/)
  log('Notice kept the check, new pawn, replay time, photo, drop and agreement on the result')
},{sizes:[{width:1050,height:785},{width:390,height:844},{width:640,height:480},{width:680,height:550}]})
