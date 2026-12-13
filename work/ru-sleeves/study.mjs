import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const root=resolve('work/ru-sleeves'), screens=root+'/screens'
const args=process.argv.slice(2)
const label=process.env.LABEL||'check'
const styles=(process.env.STYLES||'modern,medieval').split(',')
const seeds=(process.env.SEEDS||'42,43,44,52').split(',').map(Number)
const filter=(process.env.CLIPS||'').split(',').filter(Boolean)
const steps=Number(process.env.STEPS||48)
mkdirSync(screens,{recursive:true})
process.env.TMPDIR=root
const source=['work/choreography/routines.ts','work/wardrobe/limbs.ts']
const reference={name:'compare-quiet-moves',enforce:'pre',load(id){
  const file=source.find(path=>resolve(path)===id)
  if(file)return execFileSync('git',['show','dd08624:'+file],{encoding:'utf8'})
}}
const server=await createServer({configFile:false,cacheDir:root+'/vite',
  plugins:args.includes('reference')?[reference]:[],
  server:{host:'127.0.0.1',port:5641,strictPort:true,hmr:false,watch:null},logLevel:'error'})
let chromium
try {
  await server.listen()
  const url=server.resolvedUrls.local[0]
  console.log(url)
  chromium=await browser()
  const page=await chromium.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.goto(url+'?lang='+(process.env.LANG_UI||'en'))
  await page.waitForFunction(()=>window.game?.time>100)
  if(args.includes('photo')){
    await page.keyboard.press('c')
    for(const seat of Array.from({length:16},(_,i)=>i)){
      await page.locator('[data-seat="'+seat+'"]').tap()
      await page.locator('#photo').setInputFiles('public/art/rivals.webp')
      const box=await page.locator('.crop canvas').boundingBox()
      await page.mouse.move(box.x+.15*box.width,box.y+.5*box.height)
      await page.mouse.down()
      await page.mouse.move(box.x+.65*box.width,box.y+.5*box.height)
      await page.mouse.up()
      await page.locator('[data-do=crop]').tap()
    }
    await page.locator('[data-do=apply]').tap()
    console.log('Photos',await page.evaluate(()=>[...game.photos.keys()]))
  }
  if(args.includes('board')){
    if(args.includes('phone'))await page.setViewportSize({width:390,height:844})
    for(const style of styles)for(const seed of [1,34,4,8]){
      const bishop=seed===4||seed===8
      const record=await page.evaluate(({style,seed,bishop})=>{
        const g=game
        g.begin({...g.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,
          sound:false,speed:'normal',frequency:'off',antics:true},g.photos)
        Object.defineProperty(g,'paused',{configurable:true,get:()=>true})
        function play(from,to,roll,elapsed){
          const move=g.match.legal.find(m=>m.from===from&&m.to===to)
          if(!move)throw Error('No legal '+from+' '+to)
          g.perform(0,move,roll)
          const {start,duration,spec}=g.main.motion
          g.time=start+duration*elapsed
          g.main.tick(g.time)
          return spec
        }
        if(bishop){
          play(12,28,2,1.01)
          play(48,40,3,1.01)
        }
        return bishop?play(5,26,seed,.39):play(10,26,seed,.39)
      },{style,seed,bishop})
      assert.equal(record.variant,bishop?1:9)
      const tag=[label,page.viewportSize().width,style,record.role+record.variant,seed,'board'].join('-')
      await page.waitForTimeout(220)
      await page.screenshot({path:screens+'/'+tag+'.png'})
      console.log(tag,JSON.stringify(record))
      await page.evaluate(()=>{delete game.paused})
    }
  }else{
    await page.keyboard.press('l')
    await page.locator('#preview').waitFor()
    await page.evaluate(()=>{window.v=game.menu.library;v.pause()})
    await page.keyboard.press('f')
  }
  if(args.includes('phone'))await page.setViewportSize({width:390,height:844})
  if(args.includes('scan'))for(const style of styles){
    const rows=await page.evaluate(async({style,seeds,steps,filter})=>{
      const {Vector3,Raycaster}=await import('/node_modules/three/build/three.module.js')
      const {mirror}=await import('/work/choreography/motion.ts')
      const t=v.theatre,s=t.stage,render=s.renderArranged
      const rows=[]
      const eye=new Vector3(),direction=new Vector3(),caster=new Raycaster()
      // Keep the full production camera and marks during the numerical sweep.
      // Only skip the final WebGL submission. Still frames use the normal path.
      s.renderArranged=()=>{}
      try{
        for(const clip of v.clips.filter(c=>filter.length?filter.includes(c.id):/^[pnbrqk]\d+$/.test(c.id))){
          for(const seed of seeds){
            t.load(clip,style,seed)
            const model=s.actors.get(t.cast.lead.id).model
            const {head,root,dress,photo}=model
            if(!dress)continue
            const [lu,ll,l,ru,rl,r]=dress.body.children.slice(1)
            const blocks=(x)=>{
              eye.set(x,0,photo?.217:.14).applyMatrix4(head.matrixWorld)
              direction.copy(eye).sub(s.camera.position)
              caster.far=direction.length()
              caster.set(s.camera.position,direction.normalize())
              const hits=caster.intersectObjects([lu,ll,l,ru,rl,r],false)
              return hits.length?1:0
            }
            let reach=0,closest=1,peak=0,near=0,one=[],both=[]
            for(let i=1;i<steps;i++){
              const now=i/steps
              t.draw(now)
              root.updateMatrixWorld(true)
              const arm=Math.max(lu.scale.y,ll.scale.y,ru.scale.y,rl.scale.y)
              if(arm>reach){reach=arm;peak=now}
              const gap=l.position.distanceTo(r.position)
              if(gap<closest){closest=gap;near=now}
              const blocked=blocks(-.052)+blocks(.052)
              if(blocked)one.push(now)
              if(blocked===2)both.push(now)
            }
            const f=x=>x.toFixed(3)
            rows.push([clip.id,seed,mirror(seed),model.piece.id,!!photo,f(reach),f(peak),f(closest),f(near),one.length,both.length,
              both.map(f).join(','),one.map(f).join(',')])
          }
        }
      }finally{s.renderArranged=render}
      return rows
    },{style,seeds,steps,filter})
    console.log(style,'clip seed sign actor photo reach peak gap near one+ both both-at one+-at')
    for(const row of rows)console.log(row.join(' '))
  }
  const scene=async(style,id,when,seed,dx,dy,zoom)=>{
    const width=page.viewportSize().width
    const tag=[label,width,style,id,Math.round(when*1000),seed,...(dx===undefined?[]:['orbit'])].join('-')
    const result=await page.evaluate(({style,id,when,seed,dx,dy,zoom})=>{
      const clip=v.clips.find(c=>c.id===id)
      v.style=style
      document.querySelector('#try-style').value=style
      v.load(clip,undefined,seed)
      v.pause()
      v.seek(when)
      if(dx!==undefined)v.theatre.orbit(dx,dy,zoom)
      const s=v.theatre.stage
      const model=s.actors.get(v.theatre.cast.lead.id).model
      const {piece,dress}=model
      const point=side=>model.handAnchor(side).getWorldPosition(model.root.position.clone())
      const result={actor:piece.id,photo:!!model.photo,gap:+point(-1).distanceTo(point(1)).toFixed(4)}
      if(dress){
        const [lu,ll,l,ru,rl,r]=dress.body.children.slice(1)
        result.sleeves=[lu,ll,ru,rl].map(x=>+x.scale.y.toFixed(3))
      }
      return result
    },{style,id,when,seed,dx,dy,zoom})
    await page.waitForTimeout(235)
    await page.screenshot({path:screens+'/'+tag+'.png'})
    console.log(tag,JSON.stringify(result))
    if(args.includes('photo'))assert.ok(result.photo)
    if(!args.includes('reference')&&['p9','b1','b3'].includes(id)&&result.sleeves){
      assert.ok(Math.max(...result.sleeves)<1.41,tag)
    }
  }
  if(args.includes('review'))for(const style of styles){
    await scene(style,'b3',.525,42)
    await scene(style,'b3',.30,44)
    await scene(style,'rival-brick-julep',.75,42,.1,-.16,1.36)
  }
  for(const arg of args.filter(x=>x.includes(','))){
    const [style,id,when,seed,...orbit]=arg.split(',')
    for(const item of style==='all'?styles:[style]){
      for(const instant of when.split('/'))await scene(item,id,+instant,+seed||42,...orbit.map(Number))
    }
  }
  assert.deepEqual(errors,[])
}finally{
  await chromium?.close()
  await server.close()
}
