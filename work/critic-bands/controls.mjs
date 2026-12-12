import assert from 'node:assert/strict'
import {test,save,snap} from './launch.mjs'
await test('controls',async(p,out)=>{
 await p.evaluate(()=>{
   window.soundCalls=[]
   for(const method of ['line','move','cue','stop','preview']){
     const prior=game.sound[method]
     game.sound[method]=function(...args){
       soundCalls.push([method,method==='cue'?args[0]:method==='move'?args[1]:method==='preview'?args[2]:null])
       return prior.apply(game.sound,args)
     }
   }
   window.mini=()=>{const v=info();return [v.time,v.who,v.take,v.tracking,v.archive,v.band,v.words]}
   window.trial=(obj)=>{
     soundCalls.length=0
     const initial=beginTake(obj)
     const moments=[]
     for(const q of [.05,.45,.55,.95,1.001]){at(q);moments.push(mini())}
     const after=game.match.turns.at(-1)
     go(Math.max(duration+50,game.voice.speechEnd-t0+1))
     if(game.voice.current)go(game.voice.speechEnd-t0+1)
     return {initial,moments,sound:soundCalls.slice(),end:mini(),archive:game.voice.archive.map(v=>[v.move,v.piece.id,v.name,v.text]),remarks:after.remarks?.length}
   }
 })
 const variants={
   standard:{},wide:{autoZoom:false},rotate:{turnBoard:true},noAntics:{antics:false},noSpeech:{frequency:'off'},rare:{frequency:'rare'},fast:{speed:'fast'},reduced:{speed:'reduced'},regular:{slowCaptures:false},
   noSpeechFast:{frequency:'off',speed:'fast'},cpu:{players:'cpu'},cpuZoomAntics:{players:'cpu',zoomAntics:true,zoomMoves:true},bug:{variant:'bughouse'},bugSeatB:{variant:'bughouse',seatBoard:1},
   bugOnline:{players:'online',variant:'bughouse'},online:{players:'online'},bugTeam:{variant:'bughouse',lineup:'team'},chess960:{variant:'chess960'},
   dark:{side:'b',style:'modern'},sound:{sound:true},loud:{frequency:'often',language:true,cheeky:true,sound:true}
 }
 out.cases={}
 for(const [id,opt] of Object.entries(variants)){
   const trial=out.cases[id]=await p.evaluate(opt=>trial({opt}),opt)
   const {initial:s,remarks,archive}=trial
   const timed=!['noAntics','noSpeech','fast','reduced','regular','noSpeechFast','bugOnline'].includes(id)
   assert.equal(s.dialogue,timed,id)
   assert.equal(remarks,opt.frequency==='off'?0:2,id)
   assert.equal(archive.length,remarks)
   if(timed){
     assert.equal(trial.moments[0][1],s.lines[0][0])
     assert.equal(trial.moments[2][1],s.lines[1][0])
     assert.equal(trial.moments.at(-1)[2],false)
     assert.equal(trial.end[6],'')
     assert.deepEqual(trial.sound.filter(a=>a[0]==='move'),[['move',s.duration]])
     assert.equal(trial.sound.filter(a=>a[0]==='cue'&&a[1]==='talk').length,0)
   }
   console.log(id,s.duration,s.dialogue,remarks)
 }
 out.cooldown=await p.evaluate(()=>trial({before:'cooldown'}))
 assert.equal(out.cooldown.initial.dialogue,false)
 assert.equal(out.cooldown.remarks,0)
 assert.equal(out.cooldown.archive.length,0)
 out.check=await p.evaluate(()=>{
   for(const [id,list] of Object.entries(positions)){
    const pick=list.findIndex(({fen,from,to})=>rules.play(rules.fromFen(fen),{from,to}).status.check)
    if(pick>=0)return trial({id,pick})
   }
 })
 assert.equal(out.check.initial.check,true)
 assert.equal(out.check.initial.dialogue,false)
 out.aborts={}
 for(const t of [.22,.73]){
   const v=out.aborts[t]=await p.evaluate(t=>{
     beginTake()
     at(t)
     const before=mini()
     game.command('undo')
     const undo=mini()
     game.command('redo')
     const redo=mini()
     game.apply({...game.options,frequency:'off'},game.photos)
     const mute=mini()
     game.apply({...game.options,frequency:'normal'},game.photos)
     const restore=mini()
     return {before,undo,redo,mute,restore}
   },t)
   assert.deepEqual([v.before,v.undo,v.redo,v.mute,v.restore].map(v=>v[4]),[2,0,2,0,2])
   assert.ok([v.undo,v.redo,v.mute,v.restore].every(v=>!v[2]&&!v[3]&&!v[5]&&!v[6]))
 }
 save('controls',out)
 out.toggle=await p.evaluate(()=>{
   beginTake({opt:{turnBoard:true}})
   at(.22)
   const ru=mini(),until=game.voice.speechEnd
   game.command('locale')
   at(.24)
   const en=mini()
   at(.51)
   const en2=mini()
   game.command('locale')
   at(.63)
   return {ru,en,en2,ru2:mini(),clock:until===game.voice.speechEnd}
 })
 assert.ok(out.toggle.clock)
 assert.ok(out.toggle.ru[1]===out.toggle.en[1]&&out.toggle.ru2[1]===out.toggle.en2[1]&&out.toggle.ru[1]!==out.toggle.ru2[1])
 assert.ok(out.toggle.ru[6]!==out.toggle.en[6]&&out.toggle.ru2[6]!==out.toggle.en2[6])
 await snap(p,'rot-before')
 out.rotate=await p.evaluate(async()=>{
    const steps=[]
    freeze=false
    return await new Promise(resolve=>{
      function frame(){
        const v=info()
        steps.push({time:v.time,busy:v.busy,blocked:game.input.action.blocked(),take:v.take,rect:v.rect,actors:v.actors,yaw:+stage.view.yaw.toFixed(2),words:v.words})
        if(v.time<duration+850)requestAnimationFrame(frame)
        else {freeze=true;resolve(steps)}
      }
      requestAnimationFrame(frame)
    })
 })
 await snap(p,'rot-after')
 assert.equal(out.rotate.at(-1).blocked,false)
 assert.equal(out.rotate.at(-1).yaw,3.14)
 out.switch=await p.evaluate(async()=>{
   const initial=beginTake({opt:{variant:'bughouse',seatBoard:1,turnBoard:true}})
   at(.64)
   game.command('switch')
   const pending=game.switching
   freeze=false
   return await new Promise(resolve=>{
     function frame(){
       if(game.main.busy||game.switching)requestAnimationFrame(frame)
       else{
         freeze=true
         const after={now:mini(),view:game.match.view,pocket:game.match.home.pockets.b.map(p=>p.id)}
         game.command('undo')
         const undo={now:mini(),view:game.match.view}
         game.command('redo')
         const redo={now:mini(),view:game.match.view,pocket:game.match.positions[0].pockets.b.map(p=>p.id)}
         resolve({initial,pending,after,undo,redo})
       }
     }
     requestAnimationFrame(frame)
   })
 })
 assert.ok(out.switch.pending)
 assert.equal(out.switch.after.view,0)
 assert.equal(out.switch.undo.view,1)
 assert.equal(out.switch.redo.view,1)
 assert.deepEqual(out.switch.after.pocket,['B:e3'])
 assert.deepEqual(out.switch.after.pocket,out.switch.redo.pocket)
 assert.deepEqual([out.switch.after,out.switch.undo,out.switch.redo].map(v=>v.now[4]),[2,0,2])
 await snap(p,'switch-after')
 console.log('Control assertions passed.')
},{width:390,height:844},{isMobile:true,hasTouch:true,deviceScaleFactor:1})
