import assert from 'node:assert/strict'
export function tests({go,click,drag,state,point,shot,press,human,wait,modal,choice,tap,hide,expectActors,result,say}){
  const put=async p=>{
    await p.locator('#photo').setInputFiles('public/art/players.webp')
    await p.waitForSelector('.crop canvas')
    await p.locator('.crop canvas').focus()
    await p.keyboard.press('ArrowRight')
    await modal(p,'crop')
  }
  return {
    'double click should deselect rather than move to a square behind its head':async p=>{
      const bad=[]
      for(const [degrees,rank,h] of [[54,2,.62],[38,2,.58],[54,5,.7],[54,6,.65],[29,2,.50]]){
        await go(p,{},rank===2?undefined:['7k/8/'+(rank===6?'4P3':'8')+'/'+(rank===5?'4P3':'8')+'/8/8/8/7K w - - 0 1'],{yaw:0,elevation:degrees*Math.PI/180})
        const at=await point(p,'e'+rank,h)
        await p.mouse.dblclick(at.x,at.y)
        const {turns,selected}=await state(p)
        say({degrees,rank,h,at,turns,selected})
        if(turns.length)bad.push([degrees,rank,turns])
      }
      assert.deepEqual(bad,[])
    },
    'default controls, consent toggles, cancel and apply':async p=>{
      await go(p,{sound:true,frequency:'normal'})
      await p.keyboard.press('n')
      await press(p,'[data-tab="comedy"]')
      const input=n=>p.locator('input[name="'+n+'"]')
      const toggle=async n=>await p.locator('label:has(input[name="'+n+'"])').click()
      assert.equal(await input('language').isChecked(),false)
      assert.equal(await input('cheeky').isChecked(),false)
      assert.equal(await input('antics').isChecked(),true)
      await toggle('cheeky')
      await toggle('language')
      await press(p,'dialog footer [data-do=cancel]')
      assert.deepEqual(await p.evaluate(()=>[game.options.cheeky,game.options.language]),[false,false])
      await p.keyboard.press('n')
      await press(p,'[data-tab="comedy"]')
      await toggle('cheeky')
      await choice(p,'frequency','rare')
      await modal(p,'apply')
      assert.deepEqual(await p.evaluate(()=>[game.options.cheeky,game.options.language,game.options.frequency]),[true,false,'rare'])
      await tap(p,'settings')
      await press(p,'[data-tab="comedy"]')
      await toggle('cheeky')
      await choice(p,'frequency','off')
      await modal(p,'apply')
      assert.deepEqual(await p.evaluate(()=>[game.options.cheeky,game.options.language,game.options.frequency]),[false,false,'off'])
    },
    'photo character persists after move, undo, redo and removal':async p=>{
      await go(p)
      await p.keyboard.press('n')
      await press(p,'[data-tab="cast"]')
      await press(p,'[data-seat="12"]')
      await put(p)
      await modal(p,'apply')
      await p.waitForFunction(()=>!game.main.dirty)
      const checkPhoto=()=>p.evaluate(()=>{
        const actor=stage.actors.get('A:e2')
        return {square:actor.square,url:actor.model.url===game.photos.get('A:e2'),photo:!!actor.model.photo,board:game.match.home.board[actor.square].id}
      })
      say('Initial',await checkPhoto())
      assert.deepEqual(await checkPhoto(),{square:12,url:true,photo:true,board:'A:e2'})
      await click(p,'e2',.3)
      await click(p,'e4')
      await wait(p,2)
      assert.deepEqual(await checkPhoto(),{square:28,url:true,photo:true,board:'A:e2'})
      await p.keyboard.press('u')
      assert.deepEqual(await checkPhoto(),{square:12,url:true,photo:true,board:'A:e2'})
      await p.keyboard.press('y')
      assert.deepEqual(await checkPhoto(),{square:28,url:true,photo:true,board:'A:e2'})
      await p.keyboard.press('c')
      await modal(p,'remove')
      await modal(p,'apply')
      assert.deepEqual(await checkPhoto(),{square:28,url:true,photo:false,board:'A:e2'})
    },
    'photo and actor survive promotion then transfer back as pawn':async p=>{
      await go(p,{variant:'bughouse'},['7k/8/8/8/8/8/8/7K w - - 0 1','1r5k/P7/8/8/8/8/8/7K w - - 0 1'],{noJobs:true})
      await p.keyboard.press('c')
      await choice(p,'board','1')
      await press(p,'[data-seat="48"]')
      await put(p)
      await modal(p,'apply')
      await p.evaluate(()=>{game.jobs=[];game.bots.forEach(b=>b.cancel());game.play(1,{from:48,to:56,promotion:'q'});game.jobs=[];game.bots.forEach(b=>b.cancel())})
      await p.waitForFunction(()=>!game.partner.busy)
      const promoted=await p.evaluate(()=>{const m=game.partner.stage.actors.get('B:a7').model; return [m.piece.role,m.url===game.photos.get('B:a7'),!!m.photo]})
      say('Promoted',promoted)
      assert.deepEqual(promoted,['q',true,true])
      await p.evaluate(()=>{game.play(1,{from:57,to:56});game.jobs=[];game.bots.forEach(b=>b.cancel())})
      await press(p,'[data-drop="0"]')
      await click(p,'c3')
      await wait(p,2)
      const dropped=await p.evaluate(()=>{const m=game.main.stage.actors.get('B:a7').model; return [m.piece.role,m.url===game.photos.get('B:a7'),!!m.photo]})
      say('Dropped',dropped)
      assert.deepEqual(dropped,['p',true,true])
    },
    'sound toggle under zero volume':async p=>{
      await go(p,{sound:true,volume:.5})
      await tap(p,'settings')
      await p.locator('[name="volume"]').focus()
      await p.keyboard.press('Home')
      assert.equal(await p.locator('[name="sound"]').isChecked(),false)
      await p.locator('label:has(input[name="sound"])').click()
      await modal(p,'apply')
      const settings=await p.evaluate(()=>({sound:game.options.sound,volume:game.options.volume,enabled:game.sound.audible,label:document.querySelector('[data-do=sound]').getAttribute('aria-label')}))
      say('Volume',settings)
      assert.equal(settings.sound,settings.enabled)
    }
  }
}
