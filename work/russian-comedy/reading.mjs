// node --import tsx work/russian-comedy/reading.mjs
// Rehearse a reply with each legal piece and a large partner reserve selected.
import assert from 'node:assert/strict'
import { install } from '../critic-live/fixtures.mjs'
import { withReel } from './preview.mjs'

await withReel('reading',async({p,url,snap,view,engine})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await install(p,true)
  if(process.env.NO_SHOTS)await p.evaluate(()=>{Object.getPrototypeOf(game.main.stage).renderArranged=()=>{}})
  await p.evaluate(async()=>{
    const {fromFen,createPosition,transfer}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    window.setupReading=(key,style,settings={})=>{
      const config={style,sound:false,turnBoard:false,zoomAntics:false,...settings}
      if(key!=='reserve'){
        const row=({chain:3,stable:2,early:3,mirror:2})[key]??0
        scene(key,row,config)
      }else{
        const o={...defaults(),...config,players:'local',lineup:'four',variant:'bughouse',frequency:'often'}
        const second=createPosition('bughouse',518,'B')
        const horse=second.board[62]
        second.board[62]=null
        const first=transfer(fromFen('4k3/7p/8/8/8/8/1P6/4K3 w - - 0 1','bughouse'),horse)
        game.begin(o,new Map(),[first,second])
        // With two kings, two pawns and almost every square available,
        // dropping a knight leaves little space for a speech balloon.
        game.director.random=()=>0
        game.perform(0,game.match.legal.find(m=>m.from===9&&m.to===17),42)
        jump(game.main.finalTime-game.time+1)
        const l=game.match.last(0)
        const a=l.result.piece,b=game.match.home.board[4]
        game.voice.hide()
        game.voice.say({lines:[
          {speaker:a,square:17,text:'I have to recite YOUR poem?!'},
          {speaker:b,square:4,text:'And I have to eat YOUR candy!'},
        ]},game.time,1,true,l.result.move,42)
      }
      game.resize()
      game.main.tick(game.time)
    }
    window.readSelection=(key,second)=>{
      const el=document.querySelector('#bubble')
      const errors=[]
      const c=game.main.canvas.getBoundingClientRect()
      const start=game.time
      const say=game.voice.current
      if(!say||!game.match.playersTurn)return {errors:[{key,noPair:!say,playing:game.match.playersTurn}],n:0}
      if(second)jump(say.end-game.time+1)
      const actor=game.voice.current?.line
      const seats=[...new Set(game.match.legal.map(m=>m.from))]
      const selections=seats.map(sq=>sq===null?{reserve:game.match.home.pockets[game.match.home.turn][0]}:{square:sq})
      let n=0
      for(const pick of selections){
        game.select(pick)
        if(game.voice.current?.line!==actor||!actor||el.hidden){
          errors.push({key,missing:true,remaining:say.remaining.length})
          break
        }
        for(const animation of el.getAnimations())animation.finish()
        const r=el.getBoundingClientRect()
        const covered=[]
        for(const square of game.voice.keepClear){
          const {x,y}=game.main.stage.where(square)
          if(x+c.x>=r.left&&x+c.x<=r.right&&y+c.y>=r.top&&y+c.y<=r.bottom)covered.push(square)
        }
        const outside=r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
        const wrong=!el.textContent.includes(fixtures.t(actor.text))
        if(covered.length||outside||wrong)errors.push({key,second,pick:pick.square??'drop',covered,outside,wrong,
           box:[r.x,r.y,r.width,r.height].map(Math.round),canvas:[c.x,c.y,c.width,c.height].map(Math.round)})
        n++
      }
      if(!seats.length||game.time<start)throw Error('no seats')
      game.main.tick(game.time)
      return {errors,n,read:actor?.text}
    }
  })
  const sizes=[[320,568],[390,844],[568,320],[844,390],[768,1024],[1366,768],[1040,650],[480,600]]
  let seen=0,miss=0
  for(const [i,[width,height]] of sizes.entries()){
    await view(width,height)
    const samples=await p.evaluate(({i})=>{
      if((document.documentElement.lang==='ru')!==(i%3!==2))game.language()
      game.resize()
      const style=['medieval','modern','court','festival'][i%4]
      const results=[]
      for(const key of ['mirror','chain','pin','stable','early','deliver','near','openFile','reserve']){
        setupReading(key,style)
        for(const second of [false,true])results.push(readSelection(key,second))
      }
      return {n:results.reduce((sum,r)=>sum+r.n,0),errors:results.flatMap(r=>r.errors)}
    },{i})
    seen+=samples.n
    miss+=samples.errors.length
    console.log(width,height,samples.n,samples.errors.length,'errors',JSON.stringify(samples.errors.slice(0,5)))
    await snap(width+'-reserve')
    await p.evaluate(()=>{
      setupReading('mirror','medieval')
      readSelection('mirror',false)
      readSelection('mirror',true)
    })
    await snap(width+'-mirror')
  }
  console.log(engine,seen,'selections, errors',miss)
  assert.equal(miss,0)
})
