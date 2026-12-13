import {writeFileSync} from 'node:fs'
import {styles,run,screen,save,plan} from './harness.mjs'
const mode=process.env.MODE??'both'
const profiles=process.env.TRIALS?JSON.parse(process.env.TRIALS):{[plan]:'none'}
const frames=(process.env.TIMES??'.31,.441,.501,.565,.613,.655,.704,.78').split(',').map(Number)
const chosen=(process.env.SEEDS??'42,43').split(',').map(Number)
const sizes=(process.env.SIZES??'desktop').split(',')
const quick=process.env.ONE?.split(',')
const keys=(process.env.KEYS??'dense-pq').split(',')
const width=Number(process.env.CELL)||205
const runName=process.env.NAME??'study'
const view=process.env.VIEW??'near'
const logs=[]
function strip(rows,cols,width,zoom,canvas){
  const dst=document.createElement('canvas'),h=Math.round(width*.89)
  dst.width=width*cols
  dst.height=(h+21)*rows
  const context=dst.getContext('2d')
  context.fillStyle='#1b1821'
  context.fillRect(0,0,dst.width,dst.height)
  context.fillStyle='#fff4d1'
  context.font='13px sans-serif'
  window.sheet={
    put(i,j,label){
      const x=width*j,y=(h+21)*i
      const w=Math.min(canvas.width,canvas.height/.89)/zoom
      const z=w*.89
      context.drawImage(canvas,(canvas.width-w)*.5,(canvas.height-z)*.5,w,z,x,y,width-1,h)
      context.fillText(label,x+3,y+h+15)
    },
    out(){return dst.toDataURL('image/png').split(',')[1]}
  }
}
function image(name,a){
  writeFileSync(screen+name+'.png',Buffer.from(a,'base64'))
  console.log('saved',name)
}
await run(async({p,fit,shot})=>{
  await p.evaluate(async({fn,pose})=>{
    window.alt=await import('/work/ru-zucchini/drafts/'+pose+'.js')
    window.timing=await import('/work/choreography/timing.ts')
    window.strip=(0,eval)('('+fn+')')
  },{fn:strip.toString(),pose:process.env.POSE??"try"})
  if(mode!=='library')for(const size of sizes){
    await fit(size)
    for(const style of styles)for(const key of keys)for(const seed of chosen){
      const rows=['w','b'].flatMap(seat=>Object.entries(profiles).map(([name,variant])=>({name,variant,seat})))
      if(!quick){
        const data=await p.evaluate(({style,key,seed,rows,frames,width,view})=>{
          strip(rows.length,frames.length,width,1.04,stage.canvas)
          const notes=[]
          for(const [i,{name,variant,seat}] of rows.entries()){
            alt.use(variant)
            const meta=lab.start({key,style,seed,seat,trial:view,draw:true})
            notes.push(meta)
            for(const [j,t]of frames.entries()){
              lab.at(t)
              sheet.put(i,j,[seat,name,t].join('  '))
            }
          }
          return {notes,png:sheet.out()}
        },{style,key,seed,rows,frames,width,view})
        image([runName,size,key,style,seed].join('-'),data.png)
        logs.push(...data.notes)
      }else for(const {name,variant,seat} of rows){
        if(!quick.includes(seat))continue
        const meta=await p.evaluate(({style,key,seed,variant,seat,view})=>{
          alt.use(variant)
          return lab.start({key,style,seat,seed,trial:view,draw:true})
        },{style,key,seed,variant,seat,view})
        logs.push(meta)
        for(const t of frames){
          await p.evaluate(t=>lab.at(t),t)
          await shot([runName,size,key,style,seed,seat,name,Math.round(t*1000)].join('-'))
        }
      }
      await p.waitForTimeout(140)
    }
  }
  if(mode!=='live'){
    await p.evaluate(()=>{
      game.begin({...game.options,players:'local',sound:false})
      game.menu.rehearse()
      window.library=game.menu.library
      window.clip=library.clips.find(c=>c.id==='pxq-story')
      if(!clip)throw Error('No clip')
    })
    await p.waitForTimeout(280)
    for(const size of sizes){
      await fit(size)
      for(const style of styles)for(const seed of chosen){
        const rows=Object.entries(profiles).map(([name,variant])=>({name,variant}))
        if(!quick){
          const data=await p.evaluate(({style,rows,frames,width,seed})=>{
            strip(rows.length,frames.length,width,1,document.querySelector('#preview'))
            const notes=[]
            for(const [i,{name,variant}] of rows.entries()){
              alt.use(variant)
              library.style=style
              library.load(clip,undefined,seed,false,0)
              library.pause()
              for(const [j,t] of frames.entries()){
                library.seek(timing.clockTime(t,true))
                sheet.put(i,j,[name,t].join('  '))
              }
              notes.push({mode:'library',name,style,seed,spec:library.theatre.spec,duration:library.theatre.duration})
            }
            return {notes,png:sheet.out()}
          },{style,rows,frames,width,seed})
          image([runName,size,'library',style,seed].join('-'),data.png)
          logs.push(...data.notes)
        }else for(const {name,variant} of rows){
          await p.evaluate(({style,seed,variant})=>{
            alt.use(variant)
            library.style=style
            library.load(clip,undefined,seed,false,0)
            library.pause()
          },{style,seed,variant})
          for(const t of frames){
            await p.evaluate(t=>library.seek(timing.clockTime(t,true)),t)
            await shot([runName,size,'library',style,seed,name,Math.round(t*1000)].join('-'))
          }
        }
        await p.waitForTimeout(140)
      }
    }
  }
  save('shots-'+runName,logs)
})
