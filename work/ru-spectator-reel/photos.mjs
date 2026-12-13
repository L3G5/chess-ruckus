import {run, screens, url, roles, styles} from './server.mjs'
import assert from 'node:assert/strict'

await run(async page=>{
  await page.setViewportSize({width:320,height:568})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(url+'?lang=ru')
  await page.waitForFunction(()=>!!window.game)
  await page.evaluate(async ()=>{
    const game=window.game
    // Two locally generated initials stand in for cropped JPEG portraits.
    const image=document.createElement('canvas')
    image.width=image.height=154
    const ink=image.getContext('2d')
    const label=(letter,color)=>{
      ink.fillStyle=color
      ink.fillRect(0,0,154,154)
      ink.fillStyle='#fef1cd'
      ink.font='bold 100px serif'
      ink.textAlign='center'
      ink.fillText(letter,77,110)
      return image.toDataURL('image/jpeg',.96)
    }
    const front=label('А','#903429'),guest=label('Б','#34495a')
    for(const person of game.match.initial[0].board)if(person)game.photos.set(person.id,person.color==='w'?front:guest)
    game.menu.rehearse()
  })
  const commands=c=>page.locator('[data-film='+c+']')
  await page.waitForSelector('#cinema[data-clip-id=slap]')
  await page.waitForTimeout(400)
  await page.screenshot({path:screens+'antics.png'})
  await commands('front').click()
  assert.equal(await commands('watch').isVisible(),true)
  const screen=page.locator('#cinema')
  const pawn=new Set()
  for(const set of styles){
    await page.selectOption('#try-style',set)
    for(const role of roles){
      assert.equal(await screen.getAttribute('data-clip-id'),'front-'+role)
      await page.waitForFunction(()=>{
        const {stage}=window.game.menu.library.theatre
        const photos=[]
        for(const {model} of stage.actors.values()){
          if(model.photo?.picture?.material?.map?.image?.complete)photos.push(model.photo)
        }
        return photos.length===2
      })
      const {id,link,readable}=await page.evaluate(()=>{
        const preview=window.game.menu.library
        const theatre=preview.theatre
        let readable=true
        for(const [id,{model}] of theatre.stage.actors){
          const texture=model.photo.picture.material.map.image
          if(texture.src!==window.game.photos.get(id)||texture.naturalWidth!==154)readable=false
        }
        return {id:theatre.cast.partner.id,link:preview.link(),readable}
      })
      assert.ok(readable)
      pawn.add(id)
      const params=new URL(link).searchParams
      assert.deepEqual([...params.keys()],['clip','set','take','lang'])
      assert.equal(params.get('clip'),'front-'+role)
      assert.equal(params.get('set'),set)
      assert.equal(params.get('lang'),'ru')
      if(role==='n'||role==='k'){
        await page.waitForTimeout(240)
        await page.screenshot({path:screens+'avatar-'+set+'-'+role+'.png'})
      }
      await page.keyboard.press('t')
    }
  }
  assert.equal(pawn.size,1)
  assert.equal(await commands('watch').isVisible(),true)
  await commands('watch').click()
  await page.waitForFunction(()=>Number(document.querySelector('#playhead').value)>20)
  assert.ok(await page.locator('#playhead').evaluate(e=>Number(e.value)<500))
  assert.equal(await commands('watch').isVisible(),false)
  console.log('Reduced motion and both local portraits verified on each of 24 previews')
})
