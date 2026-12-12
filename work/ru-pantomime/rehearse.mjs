// Run from the project root. Sample the same poses on the authored movement clock.
// Example: node work/ru-pantomime/rehearse.mjs after theatre live phone wide
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

const dir='work/ru-pantomime'
mkdirSync(dir+'/screens',{recursive:true})
mkdirSync(dir+'/tmp',{recursive:true})
process.env.TMPDIR=resolve(dir+'/tmp')
const [take='after',...views]=process.argv.slice(2)
if(!views.length)views.push('theatre')
const frames = {
  pp: [.26,.345,.41,.465,.509,.558,.617,.689,.785],
  kb: [.231,.308,.374,.437,.493,.551,.612,.645,.742,.819],
}
const sets=(process.env.SETS||'court,festival,medieval,modern').split(',')
const pairs=(process.env.PAIRS||'pp,kb').split(',')
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
const web=await createServer({configFile:false,cacheDir:dir+'/tmp/vite',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:5352,hmr:false,watch:null},logLevel:'warn'})
await web.listen()
let b
try{
  b=await browser()
  const page=await b.newPage({viewport:{width:1120,height:812}})
  await page.route('**/pantomime',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0;background:#160E0C"><canvas></canvas></body>'}))
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error'||m.type()==='log')console.log(m.text().slice(0,2000))})
  await page.goto(web.resolvedUrls.local[0]+'pantomime')
  await page.evaluate(async take=>{
    const {interludeActs}=await import('/work/ru-staging/index.ts')
    const {royal,queue}=await import('/work/ru-pantomime/index.ts')
    if(take==='before'&&interludeActs.p.p===queue)throw new Error('The game already uses the new choreography. Keep the archived before sheets.')
    if(take==='framed'){
      const {storyBox}=await import('/work/russian-comedy/frame.ts')
      storyBox.pp=[.74,2.39,1.48]
      storyBox.kb=[.82,2.18,2.17]
    }
    if(take!=='before'){
      interludeActs.p.p=queue
      interludeActs.k.b=royal
    }
    const [{Theatre},{Show},{defaults},{availableClips},{clockTime},{createPosition,fromFen,play}]=await Promise.all([
      import('/src/library/theatre.ts'),import('/src/art/show.ts'),import('/src/game/options.ts'),
      import('/src/library/catalogue.ts'),import('/work/choreography/index.ts'),import('/work/chess/index.ts'),
    ])
    const wood=(await import('/src/art/finish.ts')).woodMap()
    for(let i=0;i<100 && !wood.image?.width;i++)await new Promise(resolve=>setTimeout(resolve,25))
    if(!wood.image?.width)throw new Error('Wood map did not finish loading')
    const options={...defaults(),players:'local',sound:false,speed:'normal',slowCaptures:true}
    const clips=availableClips(options)
    window.paint=async ({id,view,times,sets,positions,seed})=>{
      const theatre=view==='theatre'||view==='orbit'||view==='cinema'
      const phone=view==='phone'||view==='wide'
      const [w,h]=view==='cinema'?[648,316]:theatre?[406,296]:phone?[390,485]:[864,666]
      const canvas=document.createElement('canvas')
      document.body.replaceChildren(canvas)
      Object.assign(canvas.style,{width:w+'px',height:h+'px'})
      const size=view==='wide'?138:view==='cinema'?332:216
      const sheet=document.createElement('canvas')
      const g=sheet.getContext('2d')
      sheet.width=size*times.length
      sheet.height=(size+20)*sets.length
      g.fillStyle='#140e0a';g.fillRect(0,0,sheet.width,sheet.height)
      g.fillStyle='#ffc095';g.font='14px sans-serif'
      const player=theatre?new Theatre(canvas,sets[0],[createPosition()],new Map()):new Show(canvas,{move(){}})
      const {stage}=player
      for(const [row,style] of sets.entries()){
        const shot=positions[(view==='live'?0:view==='wide'?1:2)]
        if(theatre){
          player.load(clips.find(c=>c.id===id[0]+'x'+id[1]+'-story'),style,seed)
          if(view==='orbit')player.orbit(.71,.335)
        } else {
          const before=fromFen(shot.fen)
          const result=play(before,{from:shot.from,to:shot.to})
          player.clear(before,{...options,style,autoZoom:view!=='wide'},new Map())
          stage.orient(view==='phone'?Math.PI:0)
          player.move({before,result,interlude:true,seed,board:0},null,0)
        }
        for(const [i,t] of times.entries()){
          const clock=clockTime(t,true)
          if(theatre)player.draw(clock)
          else player.tick(clock*player.motion.duration)
          let x=w*.5,y=h*.5,s=theatre?w:Math.min(h,w)
          if(view==='wide'){
            const pos=stage.where(shot.to)
            x=pos.x;y=pos.y;s=size
          }
          const dpr=canvas.width/w
          g.drawImage(canvas,(x-s*.5)*dpr,(y-s*.5)*dpr,s*dpr,s*dpr,i*size,(size+20)*row,size-1,size)
          g.fillText(style+'  '+(theatre?'':shot.move+'   ')+t.toFixed(3),i*size+3,(size+20)*row+size+14)
        }
      }
      player.dispose()
      return sheet.toDataURL('image/jpeg',.95).split(',')[1]
    }
  },take)
  for (const view of views) {
    if(view==='check'){
      for(const style of sets)for(const degrees of [34,54]) {
        const params=new URLSearchParams()
        for(const arg of ['--'+style,'--sweep','--elevation='+degrees,12,43,44])params.append('arg',arg)
        console.log(style,degrees)
        await page.evaluate(async q=>{await import('/work/ru-staging/check.ts?'+q)},params.toString())
      }
      continue
    }
    const seed=+(process.env.SEED||(['phone','orbit'].includes(view)?43:42))
    await page.setViewportSize(['phone','wide'].includes(view)?{width:390,height:844}:{width:1120,height:812})
    for(const id of pairs){
      const data=await page.evaluate(spec=>paint(spec),{view,id,times:process.env.TIMES?.split(',').map(Number)||frames[id],sets,positions:positions[id],seed})
      const file=dir+'/screens/'+[take,id,view,seed].join('-')+'.jpg'
      writeFileSync(file,Buffer.from(data,'base64')); console.log(file)
    }
  }
}finally{await b?.close();await web.close()}
