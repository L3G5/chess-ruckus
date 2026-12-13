import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const home='work/compare-replay'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache/tools',logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const client=await browser()
mkdirSync(home+'/screens',{recursive:true})
const errors=[]
let state='opening'
try{
  const p=await client.newPage({viewport:{width:390,height:844}})
  p.on('pageerror',e=>errors.push(state+' '+e.message))
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.goto(url+'?clip=pxp&lang=ru&set=court&take=42')
  await p.locator('#watch').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const film=k=>p.locator('[data-film='+k+']')
  const screen=name=>p.screenshot({path:home+'/screens/'+engine+'-'+name+'.png'})
  let tests=0
  for(const [width,height] of [[390,844],[320,568],[360,667],[568,320],[740,390],[780,800],[1320,840]]){
    await p.setViewportSize({width,height})
    for(const wide of [false,true]){
      if(wide)await film('enlarge').click()
      for(const lang of ['ru','en']){
        state=[width,height,wide,lang].join(' ')
        if(await p.locator('html').getAttribute('lang')!==lang)await film('locale').click()
        const name=(wide?'big-':'small-')+width+'-'+lang
        await p.waitForTimeout(87)
        const issues=await p.evaluate(()=>{
          const buttons=[...document.querySelectorAll('.film-actions button')].filter(e=>e.offsetWidth)
          const surface=document.querySelector('#preview').getBoundingClientRect()
          const box=document.querySelector('.viewfinder').getBoundingClientRect()
          const text=[]
          if(surface.width<218||surface.height<88)text.push('small preview')
          for(const [i,b] of buttons.entries()){
            const {left,right,bottom,top}=b.getBoundingClientRect(),label=b.dataset.film
            if(b.scrollWidth>b.clientWidth+1||left<box.left||right>box.right||top<box.top)text.push(label+' clipped')
            if(bottom>surface.top+.2)text.push(label+' in canvas')
            for(const c of buttons.slice(i+1)){
              const p=c.getBoundingClientRect()
              if(p.left<right&&p.right>left&&p.top<bottom&&p.bottom>top)text.push(label+' meets '+c.dataset.film)
            }
          }
          for(const selector of ['.modal','.patter','.transport','.takes-bar','.film-heading','.projection']){
            const el=document.querySelector(selector)
            if(el.scrollWidth>el.clientWidth+2)text.push(selector+' overflow')
          }
          return text
        })
        if(issues.length||[320,390,568,1320].includes(width)&&lang==='ru')await screen(name)
        if(issues.length)console.log(name,issues)
        assert.deepEqual(issues,[],name)
        tests++
      }
      if(wide)await film('enlarge').click()
    }
  }
  await film('watch').click()
  assert.equal(await film('watch').isVisible(),false)
  await film('reset').click()
  assert.deepEqual(errors,[])
  console.log(engine,tests,'sizes, languages and preview modes kept the controls outside the canvas')
}finally{
  await client.close()
  await server.close()
}
