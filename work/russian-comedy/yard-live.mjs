// node --import tsx work/russian-comedy/yard-live.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {street} from '../ru-street/index.ts'
import {streetPoster} from './street.ts'
import {browser} from '../qa/browser.mjs'

const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await server.listen()
const b=await browser()
const props=new Set(['snowball','string','keeper','pillow','marks','bublik','drum','puppet'])
const styles=['court','medieval','modern','festival']
const windows=[[1180,808],[390,844],[320,568],[844,390]]
try{
  const p=await b.newPage({viewport:{width:1180,height:808}})
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  p.on('console',m=>{if(m.type()==='error')faults.push(m.text().slice(0,110))})
  p.setDefaultTimeout(18000)
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  const snap=async label=>{
    if(process.env.NO_SHOTS)return
    await p.waitForTimeout(130)
    await p.screenshot({path:dir+'/'+engine+'-yard-'+label+'.png'})
  }
  await p.evaluate(async()=>{
    const {fromFen}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {t}=await import('/src/i18n/index.ts')
    const {isVoice}=await import('/work/foley/instruments.ts')
    const g=window.game,show=g.main,s=show.stage
    Object.defineProperty(g,'paused',{configurable:true,get:()=>true})
    const activeProp=s=>s.street.root.children.filter(el=>el.visible).map(c=>c.name)
    const bubble=document.querySelector('#bubble')
    const line=g.sound.line.bind(g.sound)
    g.sound.line=(score,pan)=>{
      const length=score.hits.length
      window.sound={length,voices:score.hits.filter(h=>isVoice(h.sound)).length,pan,seconds:score.seconds}
      const stop=line(score,pan)
      return ()=>{window.sound.stopped=true;stop?.()}
    }
    window.arrange=({kind,index,row,style,zoom,settings={},reverse=false,block=false,yaw=0})=>{
      if(g.menu.open)g.menu.close()
      const pawn=kind==='slap'
      const fen=pawn?'4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1':'4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1'
      const position=fromFen(fen)
      g.begin({...defaults(),players:'local',style,speed:'normal',zoomAntics:zoom,sound:false,...settings},new Map(),[position])
      g.openingAt=0
      s.orient(yaw,.92,1)
      const pick=(row+.2)/3
      const draws=pawn?[0,0,reverse?.96:0,0,pick]:[0,0,0,pick]
      g.director.random=()=>draws.shift()??0
      if(block)g.voice.cooldown=g.time+4000
      window.sound={}
      g.perform(0,pawn?{from:12,to:28}:{from:3,to:11},index+43)
      window.start=show.finalTime+.3
      g.time=window.start
      show.tick(g.time)
      g.voice.tick(g.time)
      const turn=g.match.turns[0]
      const first=turn.scene?.lines[0]
      window.cast=[turn.scene?.stunt?.actor.id,turn.scene?.stunt?.target.id]
      window.duration=show.stuntTime
      return {name:turn.reaction,seconds:show.stuntTime,score:window.sound,cast,first:first?.speaker.id,
        voiced:turn.remarks?.map(r=>t(r.text)),zoom:show.watchingAntics,lang:document.documentElement.lang}
    }
    window.at=q=>{
      g.time=window.start+q*window.duration
      show.tick(g.time)
      g.voice.tick(g.time)
      bubble.getAnimations().forEach(a=>a.finish())
      const {left,top,right,bottom}=bubble.getBoundingClientRect()
      const board=show.canvas.getBoundingClientRect()
      const heads=cast.map(id=>{
        const actor=s.actors.get(id).model
        const pos=actor.head.getWorldPosition(s.camera.position.clone())
        const v=s.project(pos)
        const x=v.x+board.left,y=v.y+board.top
        return {in:x>board.left&&y>board.top&&x<board.right&&y<board.bottom,
          covered:!bubble.hidden&&x>=left&&x<=right&&y>=top&&y<=bottom,x:Math.round(x),y:Math.round(y)}
      })
      return {props:activeProp(s),heads,text:bubble.hidden?'':bubble.innerText,
        fits:bubble.hidden||left>=-1&&top>=-1&&right<=innerWidth+1&&bottom<=innerHeight+1,
        zoom:show.watchingAntics,active:!!show.stuntTime,history:g.voice.archive.length}
    }
    window.watch=()=>{
      const turn=g.match.turns[0]
      g.menu.rehearse(turn)
      const l=g.menu.library
      l.pause()
      const text=()=>Array.from(document.querySelectorAll('#exchange p')).filter(n=>n.offsetWidth&&getComputedStyle(n).visibility==='visible').map(n=>n.innerText)
      const part=text()
      l.command('reaction')
      l.pause()
      l.seek(.27)
      const early=text()
      l.seek(.66)
      const late=text()
      const {actor,target}=turn.scene.stunt
      const saved=l.theatre.cast
      const link=l.link()
      return {part,early,late,clip:l.clip.id,seed:l.seed,row:l.lineIndex,
        cast:saved.lead.id===actor.id&&saved.partner.id===target.id,props:activeProp(l.theatre.stage),
        shared:link?Number(new URL(link).searchParams.get('line')??l.seed)%3:-1}
    }
  })
  const act=(kind,index,row=0,opts={})=>p.evaluate(src=>window.arrange(src),{kind,index,row,style:'medieval',zoom:true,...opts})
  const at=q=>p.evaluate(q=>window.at(q),q)
  const findings=[]
  for(const kind of ['slap','mock'])for(const [index,{id,lines}] of street[kind].entries()){
    const n=kind==='mock'?7+index:index
    const [width,height]=windows[n%4]
    await p.setViewportSize({width,height})
    const row=n%3
    const initial=await act(kind,index,row,{style:styles[(n+Math.floor(n/4))%4],reverse:n%2===0,yaw:n%3===0?Math.PI:0})
    assert.equal(initial.name,kind+'-'+id,JSON.stringify(initial))
    const [who,ru,en,ru2,en2]=lines[row]
    const text=initial.lang==='ru'?[ru,ru2]:[en,en2]
    assert.deepEqual(initial.voiced,text,id+' '+JSON.stringify(initial))
    assert.equal(initial.cast[who],initial.first,id)
    assert.ok(initial.zoom&&initial.seconds===3600&&initial.score.voices>=2&&initial.score.seconds===3.6,id+' '+JSON.stringify(initial))
    let seen=false
    for(const q of [...new Set([.16,.30,.415,.49,.51,.61,.74,.84,streetPoster[id]])].sort((a,b)=>a-b)){
      const frame=await at(q)
      if(frame.props.includes(id))seen=true
      assert.ok(frame.text.includes(text[Number(q>=.5)]),id+' '+q+' '+frame.text)
      if(!frame.fits||frame.heads.some(h=>h.covered||!h.in))findings.push({id,q,frame})
      if(q===streetPoster[id])await snap(id)
    }
    assert.equal(seen,props.has(id),id)
    const end=await at(1.002)
    assert.ok(!end.active&&!end.zoom&&!end.props.length&&!end.text&&end.history===2,id+' '+JSON.stringify(end))
    if(index===0||index===3||index===6){
      const preview=await p.evaluate(()=>window.watch())
      assert.equal(preview.clip,initial.name)
      assert.equal(preview.row,row)
      assert.equal(preview.shared,row)
      assert.equal(preview.part.length,0)
      assert.ok(preview.cast&&preview.early.length===1&&preview.early[0].includes(text[0])&&
        preview.late.length===2&&preview.late[1].includes(text[1]),JSON.stringify(preview))
      await p.evaluate(()=>game.menu.close())
    }
    if(id==='keeper'||id==='puppet'){
      await p.evaluate(()=>game.menu.show('moves'))
      await p.locator('[data-tab=banter]').click()
      const launch=p.locator('[data-part=reaction]')
      assert.equal(await launch.count(),1)
      await launch.click()
      assert.equal(await p.locator('#cinema').getAttribute('data-clip-id'),initial.name)
      assert.equal(await p.evaluate(()=>game.menu.library.lineIndex),row)
      await p.locator('#cinema [data-do=moves]').click()
      assert.equal(await p.locator('[data-part=reaction]:focus').count(),1)
      await p.evaluate(()=>game.menu.close())
    }
    await p.evaluate(()=>game.language())
    console.log(id,width,text[0])
  }
  for(const opts of [{settings:{frequency:'off'}},{block:true}]){
    const record=await act('slap',0,1,{zoom:false,...opts})
    assert.ok(record.seconds===2300&&record.score.voices===0&&!record.voiced.length,JSON.stringify(record))
    const f=await at(.58)
    assert.ok(!f.text&&f.props.includes('snowball')&&!f.history)
    await at(1.01)
  }
  const quick=await act('mock',3,0,{settings:{speed:'fast'}})
  assert.equal(quick.seconds,1640)
  assert.equal(quick.zoom,false)
  await at(.48)
  const cut=await p.evaluate(()=>{
    const g=window.game
    g.perform(0,{from:60,to:61},24)
    g.time+=12;g.main.tick(g.time)
    return [!!g.main.stuntTime,window.sound.stopped,g.main.stage.street.root.children.some(c=>c.visible)]
  })
  assert.deepEqual(cut,[false,true,false])
  for(const settings of [{antics:false},{speed:'reduced'}]){
    const quiet=await act('slap',1,0,{settings})
    assert.ok(!quiet.name&&!quiet.zoom&&!quiet.seconds)
  }
  assert.deepEqual(faults,[])
  assert.deepEqual(findings,[])
  console.log(engine,'14 paired reactions, both sides, all sets, 6 replays and interrupted props passed')
}finally{await b.close();await server.close()}
