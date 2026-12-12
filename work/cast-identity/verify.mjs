import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {launch,go} from '../critic-play/lab.mjs'

const screens='work/cast-identity/screens/'
mkdirSync(screens,{recursive:true})
const path=name=>screens+name+'.png'

await launch(async p=>{
  const cast=async (partner=false)=>{
    await p.keyboard.press('c')
    await p.waitForSelector('.seat-grid')
    if(partner) await p.click('[data-field="board"][data-value="1"]')
    await p.click('[data-seat="1"]')
    await p.evaluate(async()=>{
      const img=new Image()
      img.src=getComputedStyle(document.querySelector('.seat .figure')).backgroundImage.slice(5,-2)
      await img.decode()
    })
    return p.evaluate(()=>[...document.querySelectorAll('.seat .figure')].map(el=>el.getAttribute('style')))
  }
  const read=async (partner=false)=>p.evaluate(partner=>{
    const stage=(partner?game.partner:game.main).stage
    return game.match.initial[Number(partner)].board.filter(Boolean).map(piece=>{
      const {model}=stage.actors.get(piece.id)
      return {name:game.director.actor(piece).name,role:piece.role,seed:model.seed,turn:model.turn,
        angle:model.headAngle,photo:!!model.url}
    })
  },partner)
  const begin=async (variant,index=518,style='modern')=>go(p,{style,variant,index,antics:false},undefined,{noJobs:true})
  await begin('standard')
  const original=await read()
  const sheet=await cast()
  await p.keyboard.press('Escape')
  for(const [variant,index] of [['chess960',0],['bughouse',518]]){
    await begin(variant,index)
    const partner=variant==='bughouse'
    const current=await read(partner)
    await p.screenshot({path:path(variant+'-game')})
    const icons=await cast(partner)
    await p.locator('#modal').screenshot({path:path(variant+'-cast')})
    const mismatches=current.flatMap(({name,seed})=>original.some(actor=>actor.seed===seed&&actor.name===name)?[]:[name])
    console.log(variant,'actors differing from Classic',mismatches.length,
      'distinct white thumbnails',new Set(icons).size,'sheet',icons[0].split(';')[0])
    assert.equal(new Set(icons).size,16)
    if(!partner) {
      assert.deepEqual(mismatches,[])
      assert.deepEqual(icons,current.slice(0,16).map(c=>sheet[original.findIndex(a=>a.name===c.name)]))
    } else {
      assert.equal(mismatches.length,32)
      assert.ok(icons.every(icon=>icon.includes('/modern-b.webp')))
    }
    await p.keyboard.press('Escape')
  }

  const apply=()=>p.click('[data-do="apply"]')
  const upload=async()=>{
    // A local, synthetic test card. No personal photos or network fetches.
    const url=await p.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=c.height=48
      const ctx=c.getContext('2d')
      ctx.fillStyle='#19aca1'
      ctx.fillRect(0,0,48,48)
      ctx.fillStyle='#fff'
      ctx.font='bold 30px sans-serif'
      ctx.fillText('B',13,35)
      return c.toDataURL()
    })
    await p.setInputFiles('#photo',{name:'test.png',mimeType:'image/png',buffer:Buffer.from(url.split(',')[1],'base64')})
    await p.click('[data-do="crop"]')
    await p.waitForSelector('.performer img')
    await apply()
  }
  await begin('chess960',0)
  await cast()
  await upload()
  const live=await read()
  assert.equal(live[1].photo,true)
  for(const commit of [false,true]) {
    await p.keyboard.press('n')
    await p.fill('#scharnagl','4')
    await p.click('[data-tab="cast"]')
    await p.click('[data-seat="2"]')
    assert.equal(await p.textContent('.performer h3'),live[1].name)
    assert.equal(await p.locator('[data-seat="2"] img').count(),1)
    assert.equal(await p.locator('[data-seat="1"] img').count(),0)
    if(!commit) {
      await p.keyboard.press('Escape')
      assert.deepEqual(await read(),live)
    } else {
      await apply()
      const changed=await read()
      assert.deepEqual(changed[2],live[1])
      assert.deepEqual(changed[1],live[0])
    }
  }
  console.log('Setup preview, cancel, apply and same-ID bishop recast passed')

  await begin('bughouse')
  await cast(true)
  await upload()
  const perry=(await read(true))[1]
  assert.equal(perry.photo,true)
  await p.keyboard.press('n')
  for(const variant of ['standard','bughouse']) await p.click('[data-field="variant"][data-value="'+variant+'"]')
  await p.click('[data-tab="cast"]')
  await p.click('[data-field="board"][data-value="1"]')
  assert.equal(await p.locator('[data-seat="1"] img').count(),1)
  await p.keyboard.press('Escape')
  const dropped=await p.evaluate(()=>{
    for(const [from,to] of [[1,18],[51,35],[18,35],[59,35]]) game.match.push(1,{from,to})
    game.match.push(0,{from:null,to:18,drop:'n',dropId:'B:b1'})
    game.apply(game.options,game.photos)
    game.jobs=[]
    game.bots.forEach(bot=>bot.cancel())
    const courier=stage.actors.get('B:b1').model
    return {name:game.director.actor(courier.piece).name,photo:!!courier.url,seed:courier.seed,
      homePhoto:!!stage.actors.get('A:b1').model.url}
  })
  assert.deepEqual(dropped,{name:perry.name,photo:true,seed:perry.seed,homePhoto:false})
  console.log('Partner photo survived variant changes, transfer and drop')

  for(const style of ['court','festival','medieval','modern']) {
    await begin('standard',518,style)
    const actors=await read()
    await begin('chess960',959,style)
    for(const actor of await read()) assert.deepEqual(actor,actors.find(a=>a.name===actor.name))
    await begin('bughouse',518,style)
    const icons=await cast(true)
    const asset=style+(['medieval','modern'].includes(style)?'-b':'')+'.webp'
    assert.ok(icons.every(icon=>icon.includes('/'+asset)))
    await p.keyboard.press('Escape')
    console.log(style,'Chess960 models and Bughouse portrait sheet passed')
  }
})
