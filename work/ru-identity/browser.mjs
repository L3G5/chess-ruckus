import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const root='work/ru-identity/'
const screens=root+'screens/'
await mkdir(screens,{recursive:true})
const v=await createServer({cacheDir:root+'vite',server:{host:'127.0.0.1',port:5262,hmr:false},logLevel:'warn'})
await v.listen()
const b=await browser()
try {
  const page=await b.newPage({viewport:{width:1300,height:900}})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error))
  for(const sheet of ['medieval','medieval-b','modern','modern-b']) {
    const file=sheet+'.webp'
    const live=await readFile('public/art/'+file)
    const local=process.argv.includes('--staged')?await readFile(root+'atlas/'+file):live
    if(!local.equals(live)) {
      console.log('Previewing staged sheet',file)
      await page.route('**/art/'+file,r=>r.fulfill({contentType:'image/webp',body:local}))
    }
  }
  await page.goto(v.resolvedUrls.local[0]+'?lang=ru')
  await page.waitForFunction(()=>window.game?.time>10)
  const shots=await page.evaluate(async()=>{
    const {createPosition}=await import('/work/chess/index.ts')
    const {imageOf,thumb}=await import('/src/ui/portraits.ts')
    const {appearance}=await import('/src/art/player.ts')
    const {likeness}=await import('/work/portraits/likeness.ts')
    const {fitting}=await import('/work/wardrobe/cut.ts')
    const {companyFor}=await import('/work/writers-room/cast.ts')
    const {namesRu}=await import('/work/ru-classic/names.ts')
    const {t}=await import('/src/i18n/index.ts')
    const {productionFor}=await import('/work/eras/index.ts')
    const boards=[createPosition('bughouse'),createPosition('bughouse',518,'B')]
    const actors=companyFor(boards)
    const text=['Board | Name | Имя | Presentation | Medieval job | Modern job','---|---|---|---|---|---']
    let checked=0
    for(const pos of boards) for(const p of pos.board) if(p) {
      const actor=actors.get(p.id)
      const bios=[]
      for(const era of ['medieval','modern']) {
        const person=appearance(p,era)
        const face=likeness(person)
        const body=fitting(person)
        if(face.f!==body.feminine||face.role!==body.role) throw Error(actor.name)
        const profile=productionFor(era).performer(actor)
        for(const line of [profile.bio,profile.sample,profile.move,profile.takes,profile.exits]) {
          if(!/[А-ЯЁа-яё]/.test(t(line)))throw Error('Untranslated '+actor.name+' '+line)
        }
        bios.push(t(profile.bio))
      }
      text.push([p.id,actor.name,namesRu[actor.name],appearance(p,'modern').feminine?'F':'M',...bios].join(' | '))
      if(p.role!=='p')continue
      for(const role of ['q','n','b','r']) for(const style of ['medieval','modern','festival','court']) {
        const promoted={...p,role,promoted:true}
        const human=style==='medieval'||style==='modern'
        const expected=human?p:{...p,role}
        if(imageOf(promoted,style)!==imageOf(expected,style)) throw Error('Wrong tile for '+p.id)
        if(thumb(promoted,style,'synthetic')!==thumb(expected,style,'synthetic')) throw Error('Wrong photo for '+p.id)
        checked++
      }
    }
    return {checked,text}
  })
  assert.equal(shots.checked,512)
  await writeFile(root+'roster.md',shots.text.join('\n')+'\n')
  console.log('All 64 profiles and 512 promotion thumbnails passed')
  for(const style of ['modern','medieval']) {
    await page.evaluate(style=>{
      window.pauseBots=()=>{game.jobs=[];game.bots.forEach(b=>b.cancel())}
      game.begin({...game.options,side:'w',style,variant:'bughouse',seatBoard:0,
        sound:false,frequency:'off',antics:false,speed:'reduced'})
      pauseBots()
    },style)
    await page.waitForFunction(()=>!game.main.dirty)
    await page.keyboard.press('c')
    await page.click('[data-field="color"][data-value="b"]')
    const cast=async(sq,actor,ru)=>{
      await page.click('[data-seat="'+sq+'"]')
      assert.equal(await page.textContent('.performer h3'),ru)
      await page.locator('#modal').screenshot({path:screens+style+'-'+actor+'.png'})
    }
    await cast(52,'Bo','Бо')
    await cast(53,'Mae','Мэй')
    await page.click('[data-field="board"][data-value="1"]')
    await cast(54,'Hal','Хэл')
    await cast(55,'Fay','Фэй')
    await page.click('[data-field="color"][data-value="w"]')
    await cast(9,'Dom','Дом')
    await cast(11,'Zed','Зед')
    await page.click('[data-field="board"][data-value="0"]')
    await page.click('[data-field="color"][data-value="b"]')
    await cast(55,'Una','Уна')
    const card=await page.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=c.height=96
      const ctx=c.getContext('2d')
      ctx.fillStyle='#287268'; ctx.fillRect(0,0,96,96)
      ctx.font='bold 52px sans-serif'; ctx.fillStyle='#fff'; ctx.fillText('У',29,66)
      return c.toDataURL()
    })
    await page.setInputFiles('#photo',{name:'test.png',mimeType:'image/png',buffer:Buffer.from(card.split(',')[1],'base64')})
    await page.click('[data-do="crop"]')
    await page.waitForSelector('.performer img')
    await page.click('[data-do="apply"]')
    const state=async board=>page.evaluate(board=>{
      pauseBots()
      const main=game.main.stage, partner=game.partner.stage
      const stage=board?partner:main
      const actor=stage.actors.get('A:h7')
      const model=actor.model
      return {
        actor:game.director.actor(model.piece).name,
        seed:model.seed, role:model.piece.role, square:actor.square, skin:model.face.skin,
        photo:!!model.url&&model.url===game.photos.get('A:h7')&&!!model.photo,
        duplicate:!!(board?main:partner).actors.get('A:h7'),
        partnerPhoto:!!partner.actors.get('B:h7')?.model.url
      }
    },board)
    const before=await state(0)
    assert.equal(before.photo,true)
    assert.equal(before.actor,'Una')
    await page.evaluate(()=>{
      for(const [from,to,promotion] of [[8,24],[55,39],[24,32],[39,31],[32,40],[31,23],[40,49],[23,14],[49,56,'q'],[14,7,'q']])
        game.match.push(0,{from,to,promotion})
      game.apply(game.options,game.photos); pauseBots()
    })
    assert.deepEqual(await state(0),{...before,role:'q',square:7})
    await page.waitForFunction(()=>!game.main.dirty)
    await page.screenshot({path:screens+style+'-promotion.png'})
    await page.evaluate(()=>{
      game.match.push(0,{from:56,to:7})
      game.match.push(1,{from:12,to:28})
      game.match.push(1,{from:null,to:44,drop:'p',dropId:'A:h7'})
      game.apply(game.options,game.photos); pauseBots()
    })
    assert.deepEqual(await state(1),{...before,square:44})
    await page.waitForFunction(()=>!game.main.dirty)
    await page.screenshot({path:screens+style+'-transfer.png'})
    console.log(style, 'seven Russian cast portraits and Una’s photo through promotion, capture and reserve drop passed')
  }
  if(errors.length)throw new AggregateError(errors)
}finally{await b.close();await v.close()}
