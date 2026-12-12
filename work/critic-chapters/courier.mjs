import assert from 'node:assert/strict'
import {test,snap} from './launch.mjs'
await test('courier',async(p,out)=>{
  await p.evaluate(()=>{
    window.bug=(players='online',slowCaptures=true,other=false,seatBoard=0)=>{
      const {start,options,moves,seeds}=rehearsal('iron','taken')
      const o={...options,variant:'bughouse',players,seatBoard,lineup:'four',sound:false,slowCaptures,autoZoom:true}
      const initial=[{...start,variant:'bughouse'},other?fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR[P] w KQkq - 0 1','bughouse','B'):createPosition('bughouse',518,'B')]
      game.begin(o,new Map(),initial)
      game.director.random=()=>0
      game.openingAt=0
      const record=new Match(o,initial)
      moves.forEach((m,i)=>record.push(0,m,seeds[i]))
      const id=record.turns[0].result.piece.id
      record.push(1,{from:null,drop:'p',to:parseSquare('a3'),dropId:other?initial[1].pockets.w[0].id:id},317)
      record.push(1,{from:parseSquare('g7'),to:parseSquare('g6')},512)
      record.push(1,{from:parseSquare('a3'),to:parseSquare('a4')},778)
      game.room=players==='online'?{record,complete:true,close(){}}:undefined
      Object.assign(window,{id,record})
      window.scene=i=>{
        const t=record.turns[i]
        if(players==='online')game.onlineStep()
        else game.perform(t.board,t.result.move,t.seed)
      }
      for(let i=0;i<3;i++){scene(i);if(seatBoard===1)advance(game.partner.finalTime-game.time+.1);else complete();finishLine()}
      window.info=()=>{
        const actor=game.main.stage.actors.get(id)
        const partner=game.partner.stage.actors.get(id)

        return {
          parcels:[...document.querySelectorAll('.parcel')].map(n=>n.dataset.parcel),
          turns:game.match.turns.map(t=>t.result.san),
          mainStage:actor&&{square:actor.square,role:actor.model.piece.role},
          secondStage:partner&&{square:partner.square,role:partner.model.piece.role},
          actorId:id,mainBusy:game.main.busy,otherBusy:game.partner.busy,
          waiting:game.main.motion?.waiting,remaining:Math.round(game.main.finalTime-game.time),
          nextMoveBlocked:game.match.waiting,activity:game.main.solo?.chapter.steps.at(-1)?.moment,
          saved:game.match.turns.flatMap(t=>recordedStory(t,game.options)?.steps.at(-1)?.moment??[]),
          archive:game.voice.archive.length, caption:document.querySelector('#bubble').innerText,
          firstReserve:game.match.positions[0].pockets.w.map(p=>p.id),
          secondReserve:game.match.positions[1].pockets.w.map(p=>p.id),
          view:game.match.view
        }
      }
    }
  })
  out.online=await p.evaluate(()=>{
    bug()
    scene(3)
    advance(80)
    const start=info()
    scene(4)
    const immediate=info()
    advance(game.partner.finalTime-game.time+.1)
    const dropped=info()
    return {start,immediate,dropped}
  })
  await snap(p,'drop-while-speaking')
  out.online.next=await p.evaluate(()=>{
    scene(5)
    advance(game.partner.finalTime-game.time+.1)
    scene(6)
    advance(game.partner.finalTime-game.time+.1)
    const after=info()
    complete()
    finishLine()
    const done=info()
    return {after,done}
  })
  out.parcel=await p.evaluate(()=>{
    bug()
    scene(3)
    complete()
    const flying=info()
    scene(4)
    const dropped=info()
    return {flying,dropped}
  })
  out.unrelated=await p.evaluate(()=>{
    bug('online',true,true)
    scene(3)
    advance(80)
    scene(4)
    const dropped=info()
    complete()
    const finished=info()
    return {dropped,finished}
  })
  out.reverse=await p.evaluate(()=>{
    bug('online',true,false,1)
    scene(3)
    advance(80)
    const outgoing=info()
    scene(4)
    const immediate=info()
    complete()
    return {outgoing,immediate,done:info()}
  })
  out.local=await p.evaluate(()=>{
    bug('local')
    scene(3)
    const before=info()
    game.command('switch')
    const pendingSwitch=!!game.switching
    complete()
    advance(900)
    if(game.switching)game.switchBoard()
    const switched=info()
    for(let i=4;i<=6;i++){
      scene(i)
      complete()
      finishLine()
    }
    const dropped=info()
    for(let i=0;i<4;i++)game.command('undo')
    const undone=info()
    for(let i=0;i<4;i++)game.command('redo')
    const redone=info()
    return {before,pendingSwitch,switched,dropped,undone,redone}
  })
  await p.evaluate(()=>game.menu.show('moves'))
  await p.locator('[data-tab=banter]').click()
  await p.locator('[data-part=serial]').last().click()
  out.found=await p.evaluate(()=>{
    const lib=game.menu.library
    return {origin:lib.turn.board,actor:lib.theatre.cast.lead.id,
      beats:lib.theatre.sequence.beats.length,historyAvailable:!!document.querySelector('#modal [data-do=moves]')}
  })
  await p.locator('[data-film=script]').click()
  await snap(p,'transfer-record')
  await p.locator('#modal [data-do=moves]').click()
  out.focused=await p.locator('[data-part=serial]:focus').count()
  const {online,local,parcel,unrelated,reverse}=out
  const id='A:a2',whole=['setup','middle','taken']
  assert.equal(online.start.waiting,false)
  assert.equal(online.start.mainBusy,true)
  assert.deepEqual(online.start.secondReserve,[id])
  for(const state of [online.immediate,online.dropped,online.next.after,online.next.done]){
    assert.equal(state.mainStage,undefined)
    assert.equal(state.mainBusy,false)
    assert.equal(state.activity,undefined)
    assert.ok(state.secondStage)
    assert.deepEqual(state.parcels,[])
    assert.deepEqual(state.secondReserve,[])
    assert.deepEqual(state.saved,whole)
  }
  assert.equal(online.next.done.secondStage.square,24)
  assert.deepEqual(parcel.flying.parcels,[id])
  assert.deepEqual(parcel.dropped.parcels,[])
  assert.equal(unrelated.dropped.mainBusy,true)
  assert.ok(unrelated.dropped.mainStage)
  assert.deepEqual(unrelated.dropped.secondReserve,[id])
  assert.deepEqual(unrelated.finished.parcels,[id])
  assert.equal(reverse.outgoing.otherBusy,true)
  assert.ok(reverse.outgoing.secondStage)
  for(const state of [reverse.immediate,reverse.done]){
    assert.equal(state.otherBusy,false)
    assert.equal(state.secondStage,undefined)
    assert.equal(state.mainStage.square,16)
    assert.deepEqual(state.parcels,[])
    assert.deepEqual(state.secondReserve,[])
  }
  assert.equal(local.before.waiting,true)
  assert.equal(local.before.activity,'taken')
  assert.equal(local.pendingSwitch,true)
  assert.equal(local.switched.view,1)
  assert.deepEqual(local.switched.secondReserve,[id])
  assert.deepEqual(local.dropped.saved,whole)
  assert.deepEqual(local.undone.saved,['setup','middle'])
  assert.equal(local.undone.view,0)
  assert.equal(local.redone.view,1)
  assert.deepEqual(local.redone.saved,whole)
  assert.equal(local.redone.archive,local.dropped.archive)
  assert.deepEqual(out.found,{origin:0,actor:id,beats:3,historyAvailable:true})
  assert.equal(out.focused,1)
  assert.deepEqual(out.faults,[])
  console.log('Immediate drop, spent parcel, unrelated pawn, reverse seat, local switch, undo/redo and archive passed.')
})
