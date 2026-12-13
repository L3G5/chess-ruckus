// Drive four real final moves on the live stage and reopen their exact kings.
import assert from 'node:assert/strict'
import {withReel} from './preview.mjs'
import {ties} from './ties.ts'
import {tieBits} from '../ru-ties/index.ts'

await withReel('tie-live',async({p,engine,el,click,film,snap,view,seek,url})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.keyboard.press('Tab')
  await p.evaluate(async()=>{
    const g=window.game
    const {rehearsal}=await import('/work/ru-finales/positions.ts')
    g.sound.unlock()
    window.tracks=[]
    const line=g.sound.line.bind(g.sound)
    g.sound.line=(score,pan)=>{
      tracks.push(score.hits.map(h=>h.sound))
      return line(score,pan)
    }
    Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
    window.advance=delta=>{
      g.time+=delta
      g.main.tick(g.time)
      g.voice.tick(g.time)
      g.main.tick(g.time)
    }
    window.beginDraw=({key,style,extra={},seed=42})=>{
      if(g.menu.open)g.menu.close()
      const {start,steps}=rehearsal(({stalemate:'quiet',threefold:'repeat','fifty-move':'fifty',insufficient:'bare'})[key])
      const settings={...g.options,players:'local',frequency:'normal',speed:'normal',antics:true,style,turnBoard:false,...extra}
      g.begin(settings,new Map(),[start])
      for(const past of steps.slice(0,-1))g.match.push(0,past.move,seed)
      g.apply(settings,new Map(),true)
      g.director.random=()=>0
      tracks.length=0
      g.perform(0,steps.at(-1).move,seed)
      advance(g.main.finalTime-g.time+.2)
      const turn=g.match.turns.at(-1),show=g.main,company=show.company
      const {position,piece}=turn.result
      const king=color=>position.board.find(v=>v?.role==='k'&&v.color===color).id
      const state={id:turn.reaction,reason:g.match.outcome.reason,mover:piece.role,
        kings:[king(piece.color),king(position.turn)],chorus:!!turn.scene?.chorus,
        speaker:turn.remarks.map(r=>r.piece.id),text:turn.remarks.map(r=>r.text),
        ended:g.endingAt-g.time,speech:g.voice.speechEnd-g.time,
        actors:show.stage.actors.size,active:[...show.bits.values()].filter(b=>b.ensemble===key).length,
        tracks:tracks.slice(),duration:company?.duration,shown:false}
      if(company){
        const at=({stalemate:.46,threefold:.63,'fifty-move':.77,insufficient:.75})[key]
        advance(company.duration*at)
        state.shown=show.stage.ensemble.root.visible
      }
      return state
    }
    window.phrase=()=>{
      const label=document.querySelector('#bubble'),box=label.getBoundingClientRect()
      return {words:label.innerText,visible:!label.hidden&&box.width&&box.height&&
        box.left>=-1&&box.top>=-1&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1}
    }
  })
  const play=(key,style,extra,seed)=>p.evaluate(x=>beginDraw(x),{key,style,extra,seed})
  for(const [i,{key,id}] of ties.entries()){
    const style=['medieval','modern','court','festival'][i]
    await view(...(i%2?[390,844]:[1160,786]))
    const game=await play(key,style)
    console.log(engine,style,id,game.actors,game.mover,game.text)
    const [,ru,en,ru2,en2]=tieBits[key].lines[0]
    assert.equal(game.reason,key)
    assert.equal(game.id,id)
    assert.ok(game.shown&&game.chorus)
    assert.equal(game.duration,1800)
    assert.equal(game.actors,game.active)
    assert.equal(game.tracks.length,1)
    assert.deepEqual(game.speaker,game.kings)
    assert.deepEqual(game.text,[en,en2])
    assert.ok(game.ended>=game.speech&&game.speech>=3640)
    const first=await p.evaluate(()=>phrase())
    assert.ok(first.visible&&first.words.includes(ru),JSON.stringify(first))
    await snap(key+'-board')
    const reply=await p.evaluate(()=>{advance(window.game.voice.current.end-window.game.time+1);return phrase()})
    assert.ok(reply.visible&&reply.words.includes(ru2),JSON.stringify(reply))
    await p.evaluate(()=>window.game.menu.show('moves'))
    await click('[data-tab=banter]')
    await click('[data-part=reaction]')
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
    await seek(.78)
    const record=await p.evaluate(()=>{
      const g=window.game,l=g.menu.library,t=l.theatre
      const cast=g.match.turns.at(-1).result.position.board.filter(Boolean).map(x=>x.id)
      return {link:l.link(),actors:t.stage.actors.size,real:[...t.stage.actors.keys()].every(k=>cast.includes(k)),
        kings:[t.cast.lead.id,t.cast.partner.id],shown:t.stage.ensemble.root.visible,
        words:document.querySelector('#exchange').innerText}
    })
    assert.deepEqual(record.kings,game.kings)
    assert.ok(record.real&&record.shown&&record.actors<=game.actors)
    assert.ok(record.words.includes(ru)&&record.words.includes(ru2))
    const query=new URL(record.link).searchParams
    assert.equal(query.get('clip'),id)
    assert.equal(query.get('line'),'0')
    assert.equal(query.get('lang'),'ru')
    await film('enlarge')
    await snap(key+'-replay')
    await film('locale')
    const text=await el('#exchange').innerText()
    assert.ok(text.includes(en)&&text.includes(en2))
    await film('locale')
    await film('enlarge')
  }
  for(const extra of [{frequency:'off'},{speed:'fast'},{antics:false},{speed:'reduced'}]){
    const g=await play('threefold','court',extra)
    const acted=extra.antics!==false&&extra.speed!=='reduced'
    assert.equal(g.shown,acted)
    if(extra.frequency==='off'){
      assert.equal(g.text.length,0)
      await p.evaluate(()=>window.game.menu.show('moves'))
      await click('[data-part=reaction]')
      assert.equal(await el('#cinema').getAttribute('data-clip-id'),'draw-threefold')
    }
  }
  const quiet=await play('stalemate','medieval',{},3072)
  assert.ok(!quiet.shown&&!quiet.chorus)
  console.log(engine,'Four drawn games, actual kings in the record, link, old exchanges, all comedy settings passed')
})
