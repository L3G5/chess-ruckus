// Mouse and keyboard handoffs on physical screens, including both reserve trays.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {launch,click,go,asSq} from '../critic-play/lab.mjs'

const dir='work/multiplayer/screens/'
mkdirSync(dir,{recursive:true})
const driver=process.env.RUCKUS_BROWSER||'chromium'
await launch(async p=>{
  const ready=()=>p.waitForFunction(()=>!game.main.dirty&&!game.main.busy&&!game.tween&&!game.handoff)
  const play=async (...args)=>{
    const n=await p.evaluate(()=>game.match.turns.length)
    for(const at of args){
      await ready()
      if(at==='reserve'){
        const token=p.locator('button[data-drop="0"]')
        await token.focus()
        await p.keyboard.press('Enter')
        assert.equal(await p.evaluate(()=>document.activeElement.id),'board')
      }else await click(p,at)
    }
    await p.waitForFunction(n=>game.match.turns.length===n+1,n)
    await ready()
  }
  const press=async k=>{
    await p.keyboard.press(k)
    await ready()
  }
  const side=async expected=>{
    await ready()
    const [bottom,top,near,far,playable,opponent]=await p.evaluate(()=>{
      const color=s=>document.querySelector(s).dataset.color
      return [color('#player'),color('#opponent'),color('#my-pocket'),color('#them-pocket'),
        color('#pockets .playable'),document.querySelectorAll('#pockets>div:not(.playable) button').length]
    })
    const other=expected==='w'?'b':'w'
    const turn=await p.evaluate(()=>game.match.home.turn)
    assert.deepEqual([bottom,top,near,far,playable,opponent],[expected,other,expected,other,turn,0])
    return turn
  }
  const fit=async (width,height,snapshot)=>{
    await p.setViewportSize({width,height})
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForTimeout(210)
    await ready()
    const failures=await p.evaluate(()=>{
      const partner=document.querySelector('#partner').getBoundingClientRect()
      const first=document.querySelector('.playable .pocket-token')
      const fail=[]
      if(first){
        const tray=first.parentElement.getBoundingClientRect(),button=first.getBoundingClientRect()
        const cx=button.x+button.width/2,cy=button.y+button.height/2
        if(!first.contains(document.elementFromPoint(cx,cy)))fail.push('token covered')
        if(button.left<tray.left-1||button.right>tray.right+1)fail.push('first token clipped')
        if(tray.right>partner.left&&tray.top<partner.bottom&&tray.bottom>partner.top)fail.push('tray covers partner board')
      }
      for(const el of document.querySelectorAll('.person h2')){
        const css=getComputedStyle(el)
        if(el.scrollWidth>el.clientWidth+1||el.offsetHeight>1.55*parseFloat(css.lineHeight))
          fail.push(el.innerText+' '+[el.offsetWidth,el.scrollWidth,el.offsetHeight,css.lineHeight])
      }
      return fail
    })
    if(snapshot||failures.length)await p.screenshot({path:dir+driver+'-'+(snapshot||'failure')+'-'+width+'-'+height+'.png'})
    assert.deepEqual(failures,[],width+' × '+height+' '+failures)
  }
  const start=async changes=>{
    await go(p,{players:'local',variant:'bughouse',side:'w',seatBoard:0,lineup:'four',turnBoard:false,...changes})
    await ready()
  }
  const takeBoth=async()=>{
    await play('e2','e4')
    await play('d7','d5')
    await play('e4','d5')
    await play('d8','d5')
    await press('b')
    assert.equal(await p.evaluate(()=>game.match.view),1)
  }
  const screens=[[320,568],[360,640],[375,667],[390,844],[568,320],[844,390],[1024,768],[1440,900]]
  const language=()=>p.locator('#game button[data-do=locale]').first().click()
  if(!process.env.LABELS_ONLY){
    await start()
    await takeBoth()
    assert.equal(await side('b'),'w')
    for(const locale of ['en','ru']){
      assert.equal(await p.locator('html').getAttribute('lang'),locale)
      for(const [w,h] of screens)await fit(w,h,'upper-'+locale)
      if(locale==='en')await language()
    }
    await fit(320,568)
    await press('f')
    await side('w')
    await press('r')
    await side('b')
    await play('reserve','c3')
    assert.equal(await p.evaluate(sq=>game.match.home.board[sq]?.id,asSq('c3')),'A:e2')
    assert.equal(await side('b'),'b')
    await fit(320,568,'lower-ru')
    await play('reserve','c6')
    assert.equal(await p.evaluate(sq=>game.match.home.board[sq]?.id,asSq('c6')),'A:d7')
    assert.equal(await side('b'),'w')
    await press('u')
    assert.equal(await side('b'),'b')
    await press('y')
    assert.equal(await side('b'),'w')
    console.log(driver,'two captures, fixed perspective, manual flip and reset, two playable edges, drop identity, undo and redo')
    await p.setViewportSize({width:1280,height:800})
    await start({turnBoard:true})
    await takeBoth()
    await side('w')
    await play('reserve','c3')
    await side('b')
    await play('reserve','c6')
    await side('w')
    console.log(driver,'four hands and rotating view')
  }else await language()
  for(const style of ['court','modern','medieval','festival']){
    await start({style,side:'b',lineup:'team'})
    await press('b')
    assert.equal(await p.locator('#player h2').innerText(),'Напарник')
    for(const [w,h] of [...screens.slice(0,6),[346,620],[428,926],[640,360],[320,700],[910,640],[932,430],[1180,820],[1440,900]])await fit(w,h)
    await p.setViewportSize({width:1280,height:800})
  }
  console.log(driver,'teammate name fits both directions across all four sets')
})
