// node --import tsx work/russian-comedy/couriers-board.mjs
// Use a reproducible clock for the real session, animation and speech channel.
import assert from 'node:assert/strict'
import {withReel} from './preview.mjs'
import {arrivals,checks,nextVisit} from './deliveries.ts'
import {titles, liveBits} from './stories.ts'
await withReel('couriers-play',async({p,engine,el,click,film,snap,view,seek,url})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.keyboard.press('Tab')
  await p.evaluate(async()=>{
    const g=window.game
    const routes=await import('/work/critic-crossing/fixtures.ts')
    Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
    g.sound.unlock()
    const advance=ms=>{
      g.time+=ms
      g.main.tick(g.time)
      g.partner?.tick(g.time)
      g.voice.tick(g.time)
      g.main.tick(g.time)
    }
    window.courierPlay=({kind,role,target,style,firstOnly,generic})=>{
      const route=routes[kind](role,target)
      const {match,first,repeat,id,kingId}=route
      const last=firstOnly?first:repeat??first
      g.begin({...g.options,...match.options,frequency:'often',style,speed:'fast',sound:true,
        autoZoom:false,slowCaptures:false,antics:true},new Map())
      g.openingAt=0
      advance(1900)
      const visits=[]
      for(const [i,step] of match.turns.slice(0,last+1).entries()){
        g.director.random=()=>0
        // General delivery has a few old single lines in the same pool.
        if(generic&&i===first){
          let draw=0
          g.director.random=()=>draw++?.18:0
        }
        g.perform(step.board,step.result.move,generic&&i===first?40:42)
        const end=Math.max(g.main.finalTime,g.partner.finalTime)+1
        g.voice.tick(end-2)
        advance(end-g.time)
        if(i===first||i===last){
          const turn=g.match.turns.at(-1)
          const act=turn.scene?.exchange
          const cast=act?.cast.map(x=>x.id)
          const gestures=cast?.map(id=>g.main.bits.get(id)?.exchange?.act.key)
          visits.push({i,key:act?.key,row:act?.row,cast,gestures,lines:turn.remarks?.map(r=>r.text)})
        }
        if(i!==last)for(let j=0;j<3;j++){
          g.time+=4000
          g.voice.tick(g.time)
        }
      }
      window.visitLine=second=>{
        if(second)advance(g.voice.current.end-g.time+1)
        const performance=g.voice.current.performance
        advance(performance.beats[+second].duration*.42)
        const bubble=document.querySelector('#bubble'),r=bubble.getBoundingClientRect()
        const live=[id,kingId].map(id=>g.main.bits.get(id)?.exchange?.line)
        return {text:bubble.innerText,gestures:live,inside:!bubble.hidden&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}
      }
      return {visits,id,kingId,last,board:g.match.view}
    }
  })
  const screens=[[320,568],[1440,900],[390,844],[844,390],[568,320]]
  const styles=['court','medieval','festival','modern']
  const play=async(kind,role,i,extra={})=>{
    const target=i%2
    await view(...screens[i%5])
    await p.waitForTimeout(110)
    const result=await p.evaluate(cfg=>window.courierPlay(cfg),{kind,role,target,style:styles[i%4],...extra})
    const {visits,id,kingId,board}=result
    assert.equal(board,target)
    const key=kind==='crownBack'?kind:kind==='entryCheck'?checks[role]:extra.generic?'deliver':arrivals[role]
    assert.equal(visits[0].key,key,JSON.stringify(result))
    if(kind==='crossing'&&!extra.firstOnly){
      assert.equal(visits.length,2)
      assert.equal(visits[1].key,nextVisit(key))
      assert.equal(visits[1].row,visits[0].row)
    }
    for(const v of visits){
      assert.deepEqual(v.cast,[id,kingId])
      assert.deepEqual(v.gestures,[v.key,v.key])
      const [,ru,en,reply,answer]=liveBits[v.key][v.row]
      assert.deepEqual(v.lines,[en,answer])
      if(v.i!==result.last)continue
      for(const j of [0,1]){
        const current=await p.evaluate(second=>window.visitLine(second),!!j)
        assert.ok(current.inside,current.text)
        assert.ok(current.text.replace(/\s+/g,' ').includes(j?reply:ru),JSON.stringify([v,current]))
        assert.deepEqual(current.gestures,[j,j])
        if(engine==='chromium')await snap(v.key+'-'+j)
      }
    }
    console.log(engine,id,kingId,visits.map(v=>v.key).join(' → '))
    return result
  }
  for(const [i,role] of ['p','n','b','r','q'].entries()){
    await play('crossing',role,i)
    await play('entryCheck',role,i+1)
  }
  await play('crownBack','q',9)
  await play('crossing','r',8,{generic:true})
  const history=async i=>{
    await p.evaluate(()=>game.menu.show('moves'))
    await click('button[data-tab=banter]')
    await click('[data-part=exchange][data-replay="'+i+'"]')
    await el('#preview').waitFor()
  }
  await play('crossing','q',7,{firstOnly:true})
  await history(4)
  assert.equal(await el('[data-film=visit]').count(),0)
  await p.evaluate(()=>game.menu.close())
  const end=await play('crossing','q',7)
  await history(end.last)
  for(const i of [1,0,1]){
    const {key,row,cast}=end.visits[i]
    assert.equal(await el('#clip-name').innerText(),titles[key][0])
    const saved=await p.evaluate(()=>{
      const {theatre,turn}=game.menu.library
      return {turn:game.match.turns.indexOf(turn),cast:[theatre.cast.lead.id,theatre.cast.partner.id],row:theatre.sequence.row}
    })
    assert.deepEqual(saved,{turn:end.visits[i].i,cast,row})
    await seek(.88)
    await snap('history-'+key)
    assert.ok((await el('#exchange .current').innerText()).includes(liveBits[key][row][3]))
    await el('#try-style').selectOption(i?'modern':'medieval')
    await film('locale')
    assert.equal(await el('[data-film=visit]').innerText(),i?'First visit':'Return visit')
    await film('locale')
    assert.equal(await el('[data-film=visit]').innerText(),i?'Первый визит':'Продолжение')
    await film('visit')
  }
  await film('original')
  assert.equal(await el('#cinema').getAttribute('data-clip-id'),'drop-q')
  await film('exchange')
  assert.equal(await el('#cinema').getAttribute('data-clip-id'),'bit-arrivalQ')
  console.log(engine,'history links use only heard visits and their actual board, casting and row')
})
