// Compare the deployed silhouettes before and after tailoring in the live renderer.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { original } from './original.mjs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const [label='final',...only]=process.argv.slice(2)
const folder='work/atelier-fit/'
const out=folder+'screens/'+label+'/'
mkdirSync(out,{recursive:true})
mkdirSync(folder+'drafts/',{recursive:true})
const reference={name:'old-tailoring',enforce:'pre',transform:(_,id)=>original(id)}
const server=await createServer({cacheDir:folder+'.cache/'+label,plugins:label==='before'?[reference]:[],
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const b=await browser()
const includes=key=>!only.length||only.includes(key)
const cast=[
  ['office','who-nell',.54,[.13,-.17,1.38],'modern'],
  ['guard','who-nell',.54,[.13,-.17,1.38],'medieval'],
  ['court','a-curtain-call',.47,[0,-.17,1.30],'medieval'],
  ['queen','a-curtain-call',.68,[-.68,-.08,1.28],'modern'],
  ['bishop','bxb',.48,[-.29,-.14,1.29],'modern'],
  ['king','who-oswald',.46,[.4,-.17,1.38],'medieval'],
  ['office-back','who-nell',.54,[2.65,-.06,1.44],'modern'],
  ['helmet','pxp',.32,[-.12,-.13,1.52],'medieval'],
  ['hands','pxp',.5,[-.12,-.14,1.58],'modern'],
  ['hussar','nxn',.468,[-.27,-.13,1.47],'medieval'],
  ['racer','nxn',.525,[.11,-.1,1.41],'modern'],
  ['tower','rxr',.47,[.18,-.14,1.42],'medieval'],
  ['folded','r0',.03,[.32,-.07,1.23],'modern'],
  ['reach','q10',.51,[.25,-.18,1.31],'modern'],
  ['lean','slap',.486,[.2,-.1,1.33],'modern'],
  ['cloak','who-oswald',.46,[-.58,-.13,1.34],'modern'],
  ['queen-rear','a-curtain-call',.69,[2.57,-.16,1.27],'medieval'],
  ['photo','who-nell',.54,[.13,-.17,1.38],'modern',true],
  ['photo-guard','who-nell',.54,[.13,-.17,1.38],'medieval',true],
  ['photo-queen','a-curtain-call',.68,[.07,-.08,1.28],'modern',true],
]
try{
  const p=await b.newPage({viewport:{width:1440,height:900},locale:'en-US',hasTouch:true})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,170))})
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(50000)
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(()=>document.fonts.ready)
  const stats={}
  const shot=async(key,board=false)=>{
    await p.waitForTimeout(185)
    stats[key]=await p.evaluate(async board=>{
      const {renderer}=active
      const {calls,triangles}=renderer.info.render
      if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('GL issue')
      if(!board)return {calls,triangles}
      const {report}=await import('/work/critic-human/measure.mjs')
      const marks=report(active),sum=k=>marks.reduce((a,m)=>a+m[k],0)
      return {calls,triangles,eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross'),meanHeight:sum('range')/marks.length}
    },board)
    if(board){
      console.log(key,JSON.stringify(stats[key]))
      if(label!=='before'){
        assert.equal(stats[key].eyes,64)
        assert.equal(stats[key].brows,64)
      }
    }
    assert.deepEqual(errors,[])
    await p.screenshot({path:out+key+'.png',clip:board?undefined:{x:210,y:85,width:1020,height:610}})
  }
  await p.setViewportSize({width:390,height:844})
  for(const style of ['modern','medieval'])for(const index of [518,3,956]){
    const key=style+'-'+index
    if(!includes(key)&&!only.includes('phone'))continue
    await p.evaluate(({style,index})=>{
      game.begin({...game.options,players:'local',side:'w',style,variant:index===518?'standard':'chess960',index,
        turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
      window.active=game.main.stage
    },{style,index})
    for(const seat of ['w','b']){
      await p.evaluate(seat=>{active.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
      await p.waitForFunction(()=>!game.main.dirty)
      await shot(key+'-'+seat,true)
    }
  }
  await p.setViewportSize({width:1440,height:900})
  const preview=async photos=>{
    await p.evaluate(photos=>{
      if(game.menu.open)game.menu.close()
      const portraits=new Map()
      if(photos)for(const piece of game.match.initial[0].board){
        if(piece)portraits.set(piece.id,'/art/rivals.webp')
      }
      game.begin({...game.options,players:'local',style:'modern',variant:'standard',turnBoard:false,
        sound:false,speed:'normal',frequency:'normal'},portraits)
      game.menu.rehearse()
      window.v=game.menu.library
      v.pause()
      v.enlarge(true)
      window.active=v.theatre.stage
    },photos)
    await p.waitForTimeout(270)
  }
  let current
  for(const [name,id,t,orbit,style,photos=false] of cast){
    if(!includes(name))continue
    if(photos!==current){current=photos;await preview(photos)}
    await p.evaluate(({style,id,t,orbit})=>{
      v.style=style
      document.querySelector('#try-style').value=style
      v.load(v.clips.find(c=>c.id===id),undefined,42)
      v.pause()
      v.seek(t)
      v.theatre.orbit(...orbit)
    },{style,id,t,orbit})
    await shot(name)
  }
  writeFileSync(folder+'drafts/'+label+'.json',JSON.stringify(stats,null,2))
  console.log(label,'saved',Object.keys(stats).length,'frames')
}finally{await b.close();await server.close()}
