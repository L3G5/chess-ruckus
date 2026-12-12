import {test,click,snap} from './browser.mjs'
import {install,scene,inspect} from './fixtures.mjs'
await test('filters',async(p,out)=>{
  await install(p,true)
  const press=s=>click(p,s)
  const esc=()=>p.keyboard.press('Escape')
  const setting=async key=>{
    await press('.utility [data-do=settings]')
    await press('[data-tab=comedy]')
    if(['off','often'].includes(key))await press('[data-field=frequency][data-value='+key+']')
    else await press('.toggle:has(input[name='+key+'])')
    await press('dialog [data-do=apply]')
  }
  const capture=async(name,full=false)=>{
    const info=out[name]={}
    info.options=await p.evaluate(()=>{const {frequency,antics,cheeky,language}=game.options;return {frequency,antics,cheeky,language}})
    await press('.actions [data-do=moves]')
    await press('[data-tab=banter]')
    info.dialogue=await p.locator('.remarks').innerText()
    info.watchButtons=await p.locator('dialog [data-part=exchange]').count()
    if(name==='courierBoardB'){
      await press('[data-part=exchange]')
      info.take=await p.evaluate(()=>[game.menu.library.clip.id,game.menu.library.theatre.sequence.row])
      await esc()
      return
    }
    await esc()
    await press('#last')
    info.move=await p.locator('#exchange').innerText()
    info.next=await p.locator('#after-move').innerText()
    if(full){
      await p.waitForTimeout(250)
      await snap(p,name+'-replay')
    }
    if(await p.locator('[data-film=exchange]').count()){
      await press('[data-film=exchange]')
      info.take=await p.evaluate(()=>[game.menu.library.clip.id,game.menu.library.theatre.sequence.row])
      info.private=await p.locator('#clip-id').isDisabled()
      if(full){
        await press('[data-film=script]')
        await p.waitForTimeout(330)
        info.script=await p.locator('#script').innerText()
        await snap(p,name+'-script')
        await press('[data-film=dismiss]')
        await press('[data-film=locale]')
        await p.selectOption('#try-style','modern')
        await press('[data-film=script]')
        await p.waitForTimeout(310)
        info.alternate=await p.locator('#script').innerText()
        await snap(p,name+'-alt')
        await press('[data-film=dismiss]')
        await press('[data-film=locale]')
      }
    }
    await esc()
    console.log(name,info.watchButtons,info.take,info.private)
  }
  await scene(p,'rude',8)
  await capture('rude',true)
  await setting('language')
  await capture('noLanguage')
  await setting('language')
  await setting('cheeky')
  await capture('noCheeky')
  await setting('cheeky')
  await setting('antics')
  await capture('noAntics')
  await setting('antics')
  await setting('off')
  await capture('off')
  await setting('often')
  await capture('restored')
  await scene(p,'home',4)
  await press('#locale')
  out.English=await inspect(p)
  await p.evaluate(()=>jump(game.voice.current.end-game.time+1))
  await press('#locale')
  out.russian=await inspect(p)
  await p.evaluate(()=>game.takeBack())
  out.undone=await inspect(p)
  await p.evaluate(()=>game.takeBack(true))
  out.redone=await inspect(p)
  await capture('restoredHome',true)
  await scene(p,'deliver',3)
  await p.evaluate(()=>game.command('switch'))
  await capture('courierBoardB')
  await scene(p,'mate',5)
  await capture('mate',true)
},{width:320,height:568})
