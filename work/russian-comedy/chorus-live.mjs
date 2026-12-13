import {withReel} from './preview.mjs'
import {chorus} from './chorus.ts'
import {chorusBits} from '../ru-chorus/index.ts'
import assert from 'node:assert/strict'

await withReel('company',async({p,engine,el,click,film,snap,view,seek,url})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.keyboard.press('Tab')
  await p.evaluate(async()=>{
    const {situation}=await import('/work/russian-comedy/positions.ts')
    const {game:g}=window
    g.sound.unlock()
    window.events=[]
    const line=g.sound.line.bind(g.sound)
    g.sound.line=(score,pan)=>{
      events.push({hits:score.hits.length,pan})
      return line(score,pan)
    }
    Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
    window.advance=delta=>{
      g.time+=delta
      g.main.tick(g.time)
      g.voice.tick(g.time)
      g.main.tick(g.time)
    }
    window.start=({key,take,custom={},block=false})=>{
      if(g.menu.open)g.menu.close()
      const {initial,o,match,move}=situation(key)
      const settings={...o,style:'medieval',speed:'normal',turnBoard:false,...custom}
      g.begin(settings,new Map(),initial)
      g.match=match
      g.apply(settings,new Map(),true)
      g.director.random=()=>0
      if(block)g.voice.cooldown=g.time+8000
      events.length=0
      g.perform(0,move,take+1)
      advance(g.main.finalTime-g.time+.2)
      const turn=g.match.turns.at(-1)
      const props=g.main.stage.ensemble
      const company=g.main.company
      const reply=g.voice.current
      const played={take:turn.ensemble,clips:turn.reaction,heard:turn.remarks.length,chorus:!!turn.scene?.chorus,
        speech:g.voice.speechEnd-g.time,ending:g.endingAt-g.time,cast:g.main.stage.actors.size,
        duration:company?.duration,number:[...g.main.bits.values()].filter(b=>b.ensemble===take).length,
        props:!!company,scores:events.length,text:turn.remarks.map(r=>r.text)}
      if(company){
        advance(company.duration*.46)
        played.shown=props.root.visible
      }
      return played
    }
    window.say=()=>{
      const label=document.querySelector('#bubble')
      const box=label.getBoundingClientRect()
      return {text:label.innerText,visible:!label.hidden&&box.width&&box.height,
        inside:box.left>=-1&&box.top>=-1&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1}
    }
  })
  const start=(key,take,custom,block)=>p.evaluate(v=>window.start(v),{key,take,custom,block})
  for(const key of ['check','mate'])for(const {theme,take,[key]:{id}} of chorus){
    const mate=key==='mate'
    await view(...(take%2?[390,844]:[1160,786]))
    const play=await start(key,take,{style:['medieval','modern','court','festival','medieval'][take]})
    assert.equal(play.clips,id)
    assert.ok(play.shown&&play.props)
    assert.equal(play.number,play.cast)
    assert.equal(play.cast,mate?32:4)
    assert.equal(play.duration,mate?1430:830)
    assert.equal(play.heard,2)
    assert.equal(play.scores,1)
    const [,ru,en,ru2,en2]=chorusBits[theme][key][0]
    assert.deepEqual(play.text,[en,en2])
    const say=await p.evaluate(()=>window.say())
    assert.ok(say.inside&&say.visible&&say.text.includes(ru),JSON.stringify(say))
    if(mate)assert.ok(play.ending>=play.speech&&play.ending>=3640)
    await snap(id+'-one')
    const answer=await p.evaluate(()=>{
      window.advance(game.voice.current.end-game.time+1)
      return {...window.say(),clear:!game.main.stage.ensemble.root.visible}
    })
    assert.ok(answer.clear&&answer.inside&&answer.visible&&answer.text.includes(ru2),JSON.stringify(answer))
    if(!take||take===4){
      await p.evaluate(()=>game.menu.show('moves'))
      await click('[data-tab=banter]')
      await click('[data-part=reaction]')
      assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
      await seek(.73)
      const company=await p.evaluate(()=>{
        const {theatre:t}=game.menu.library
        const turn=game.match.turns.at(-1)
        const cast=turn.result.position.board.filter(Boolean).map(p=>p.id)
        return {size:t.stage.actors.size,real:[...t.stage.actors.keys()].every(id=>cast.includes(id)),
          props:t.stage.ensemble.root.visible,words:document.querySelector('#exchange').innerText}
      })
      assert.ok(company.real&&company.props)
      assert.equal(company.size,mate?6:4)
      assert.ok(company.words.includes(ru)&&company.words.includes(ru2))
      await snap(id+'-record')
      await film('locale')
      const text=await el('#exchange').innerText()
      assert.ok(text.includes(en)&&text.includes(en2))
      await film('locale')
    }
  }
  for(const options of [{frequency:'off'},{speed:'fast'},{antics:false},{speed:'reduced'}]){
    const play=await start('check',4,options)
    const acted=options.antics!==false&&options.speed!=='reduced'
    assert.equal(play.scores,acted?1:0)
    assert.equal(play.props,acted)
    if(options.frequency==='off')assert.equal(play.heard,0)
    if(options.speed==='fast')assert.equal(play.duration,.71*830)
  }
  const interrupted=await start('check',2,{},true)
  assert.equal(interrupted.heard,0)
  assert.equal(interrupted.scores,1)
  assert.ok(interrupted.shown)
  const important=await start('mate',3,{},true)
  assert.equal(important.heard,2)
  assert.ok(important.ending>=important.speech)
  console.log(engine,'Ten actual board reactions, four sets, 4 or 32 players acting once per check or mate, single prop score, mobile, archive, interruption, reduced and muted passed.')
})
