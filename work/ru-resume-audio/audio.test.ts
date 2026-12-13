import {ordinaryMoves} from '../../tests/expected'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Foley} from '../foley'
import {Score,scoreCue,scoreMove} from '../foley/score'
import {Hz} from '../foley/instruments'
import {stereo} from '../ru-finale-foley/mix'
import {gestureCue,gestureTime} from '../choreography/motion'
import {variantCount,type Role} from '../choreography'

// Keep the game clock separate from elapsed device time, as it is during a
// real pause. Each source can be started once, just like a Web Audio source.
function rig(){
  let time=0
  const f=new Foley(()=>time)
  const starts:{offset:number,buffer:AudioBuffer,stop:()=>void}[]=[]
  const stops=new Set<AudioBuffer>()
  const param={setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}}
  const gain={gain:param,connect(){},disconnect(){}}
  const device={
    state:'running',currentTime:0,createGain(){return gain},
    createBuffer(n:number,len:number,rate:number){
      const channels=Array.from({length:n},()=>new Float32Array(len))
      return {duration:len/rate,getChannelData:(i:number)=>channels[i]}
    },
    createBufferSource(){
      let used=false
      return {
        context:device,buffer:undefined as AudioBuffer|undefined,
        onended:undefined as undefined|(()=>void),
        connect:()=>gain,disconnect(){},
        start(_when:number,offset=0){
          if(used||!this.buffer)throw Error('Invalid source')
          used=true
          starts.push({offset,buffer:this.buffer,stop:()=>this.onended?.()})
        },
        stop(){if(this.buffer)stops.add(this.buffer)},
      }
    },
  }
  Object.assign(f,{context:device,master:gain})
  return {f,starts,stops,wait:(ms:number,paused=false)=>{
    device.currentTime+=ms/1000
    if(!paused)time+=ms/1000
  }}
}

test('a library visit preserves both board tracks, the offset and the original cancel handle',()=>{
  const {f,starts,wait,stops}=rig()
  const beat=scoreCue('slap','p',42)
  const stop=f.line(beat,-.4)
  wait(120)
  f.move({role:'n',captured:'n',seed:42,distance:2},3420,.4)
  wait(125)
  f.pauseBoard(true)
  f.pauseBoard(true)
  assert.equal(stops.size,2)
  assert.equal(starts.length,2)
  wait(4000,true)
  f.preview('slap','p',1500,42,.37,.25)
  assert.equal(starts.length,3)
  f.stopPreview()
  wait(6000,true)
  f.pauseBoard(false)
  f.pauseBoard(false)
  assert.equal(starts.length,5)
  assert.equal(starts[3].buffer,starts[0].buffer)
  assert.equal(starts[4].buffer,starts[1].buffer)
  assert.ok(Math.abs(starts[3].offset-.245)<.00001)
  assert.ok(Math.abs(starts[4].offset-.125)<.00001)
  starts[0].stop() // Late completion from before the menu opened.
  starts[1].stop()
  stop?.()
  wait(80)
  f.pauseBoard(true)
  wait(2000,true)
  f.pauseBoard(false)
  assert.equal(starts.length,6)
  assert.equal(starts[5].buffer,starts[1].buffer)
  assert.ok(Math.abs(starts[5].offset-.205)<.00001)
})

test('finishing a move after a pause stops only that take, with no tail on the next resume',()=>{
  const {f,starts,wait,stops}=rig()
  const partner=f.line(scoreCue('slap','p',42),-.4)
  const cut=f.move({role:'r',captured:'b',encore:true,seed:23,distance:2},3200,.35)
  assert.ok(partner&&cut)
  wait(90)
  f.pauseBoard(true)
  assert.equal(stops.size,2)
  stops.clear()
  wait(4000,true)
  f.pauseBoard(false)
  assert.equal(starts.length,4)
  assert.equal(starts[1].buffer,starts[3].buffer)
  cut()
  cut()
  assert.deepEqual([...stops],[starts[1].buffer])
  f.pauseBoard(true)
  wait(600,true)
  f.pauseBoard(false)
  assert.equal(starts.length,5)
  assert.equal(starts[4].buffer,starts[0].buffer)
  partner()
})

test('new game, cancelled gesture, late pause or a muted return discards pending board sound',()=>{
  for(const why of ['reset','cancel','end','mute','draft']){
    const {f,starts,wait}=rig()
    const stop=f.line(scoreCue('slap','p',42),.1)
    wait(why==='end'?8000:300)
    f.pauseBoard(true)
    if(why==='reset')f.stop()
    if(why==='cancel')stop?.()
    if(why==='mute'||why==='draft')f.configure(false,0)
    if(why==='draft')f.configure(true,.64)
    f.pauseBoard(false)
    assert.equal(starts.length,why==='draft'?2:1,why)
  }
})

test('A repeated seek into the swing preserves the peak and the original score',()=>{
  for(const cue of ['slap','slap-return'] as const){
    const script=scoreCue(cue,'p',42)
    const original=structuredClone(script.hits)
    // Listen to just the swing in the stereo mix so the landing cannot mask the measurement.
    const isolated=new Score(script.seed,script.seconds)
    isolated.hits.push(...script.hits.filter(h=>h.sound==='glove'))
    const {f,starts}=rig()
    for(const rate of [.25,.5,1,1.5])for(const from of [.37,0,.395]){
      f.preview(isolated,'p',1500,42,from,rate)
      const data=starts.at(-1)!.buffer.getChannelData(0)
      let peak=0
      for(let i=1;i<data.length;i++)if(Math.abs(data[i])>Math.abs(data[peak]))peak=i
      assert.ok(Math.abs(peak/Hz-1.5*(.422-from)/rate)<.01, cue+' '+rate+' '+from)
      f.preview(script,'p',1500,42,from,rate)
      assert.deepEqual(script.hits,original)
    }
  }
})

test('Long exchanges use the entire live action clock',()=>{
  for(const ms of [3911,4050,4200,4340]){
    const score=scoreMove({role:'n',captured:'b',distance:2,seed:42,slow:true},ms)
    assert.equal(score.seconds,ms/1000)
    assert.ok(score.hits.some(h=>h.at>3))
  }
})

test('All moves sound distinct in the same take and every gesture mark follows its seed',()=>{
  const roles:Role[]=['p','n','b','r','q','k']
  for(const seed of [0,1,42,43,134,255]){
    const library=new Map<string,string>()
    for(const mark of [.01,.243,.312,.538,.631,.993]){
      assert.ok(Math.abs(gestureTime(seed,gestureCue(seed,mark))-mark)<1e-6)
    }
    for(const role of roles)for(let variant=0;variant<variantCount(role);variant++){
      const spec={role,variant,seed,distance:2}
      // Equalize duration. Neither the label nor a longer runtime counts as a difference.
      const score=scoreMove(spec,1100)
      const id=role+variant
      const sound=JSON.stringify(score.hits.map(({sound,at,gain,rate,attack,offset})=>
        [sound,at,gain,rate,attack,offset]).sort())
      assert.ok(!library.has(sound),id+' repeats '+library.get(sound))
      library.set(sound,id)
      if(seed===42)for(const channel of stereo(score,0)){
        const peak=channel.reduce((v,x)=>Math.max(v,Math.abs(x)),0)
        assert.ok(peak>.01&&peak<.7,id)
      }
    }
    assert.equal(library.size,ordinaryMoves)
  }
})

test('a piano note holds pitch, survives a seek and cuts off as the lid shuts',()=>{
  const rms=(data:Float32Array,begin:number,end:number)=>{
    const lo=Math.round(Hz*begin),hi=Math.round(Hz*end)
    let sum=0
    for(let i=lo;i<hi;i++)sum+=data[i]**2
    return Math.sqrt(sum/(hi-lo))
  }
  for(const seed of [42,43])for(const slow of [false,true])for(const rate of [.25,.5,1,1.5]){
    const ms=4700
    const score=scoreMove({role:'k',captured:'q',distance:1,seed,slow,encore:true},ms)
    const key=score.hits.find(h=>h.sound==='concertKey')!
    const lid=score.hits.find(h=>h.sound==='fallboard')!
    const note=new Score(seed,score.seconds)
    // Only the strings are audible. The silent lid still works as a damper.
    note.hits.push(key,{...lid,gain:0})
    assert.equal(key.rate,1)
    const {f,starts}=rig()
    const inspect=(from:number)=>{
      f.preview(note,'k',ms,seed,from,rate)
      return starts.at(-1)!.buffer.getChannelData(0)
    }
    const full=inspect(0)
    const a=key.at/rate,b=lid.at/rate
    assert.ok(rms(full,b-.055,b-.021)>.00045)
    assert.ok(rms(full,b+.095,b+.155)<.00007)
    // Adjacent 98-cycle passages in the unison G strings should correlate
    // despite decay. Pitch changes and discontinuous loops break this.
    const start=Math.round((a+.164)*Hz)
    let xx=0,yy=0,xy=0
    for(let i=0;i<Hz*.125;i++){
      const x=full[start+i],y=full[start+i+Hz*.125]
      xx+=x*x;yy+=y*y;xy+=x*y
    }
    assert.ok(xy/Math.sqrt(xx*yy)>.9995)
    const seek=(a+b)*.5
    const mid=inspect(seek*rate/score.seconds)
    const after=b-seek
    assert.ok(rms(mid,.015,.04)>.0005)
    assert.ok(rms(mid,after-.055,after-.021)>.00045)
    assert.ok(rms(mid,after+.095,after+.155)<.00007)
    const count=starts.length
    inspect((b+.02)*rate/score.seconds)
    assert.equal(starts.length,count)
  }
})
