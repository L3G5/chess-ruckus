// Check audio kick-off after the promotion chooser releases the board clock.
// Audio buffers are measured before the master volume and physical outputs.
import {visit,setup,square,save} from './lab.mjs'
import assert from 'node:assert/strict'
const opening=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
await visit(async({open,issues})=>{
  const p=await open('en','phone')
  const clips=[]
  await p.evaluate(()=>{
    const s=game.sound
    const play=s.start.bind(s)
    window.signals=[]
    s.start=(track,from=0)=>{
      play(track,from)
      if(track.channel!=='board')return
      const {buffer}=track
      let max=0,total=0,count=0
      for(let i=0;i<buffer.numberOfChannels;i++)for(const v of buffer.getChannelData(i)){
        max=Math.max(max,Math.abs(v));total+=v*v;count++
      }
      signals.push({from,launched:Array.from(s.active).some(v=>v.track===track),
        peak:+max.toFixed(4),rms:+Math.sqrt(total/count).toFixed(4),seconds:buffer.duration})
    }
  })
  for(const role of ['n','b','r','q']){
    await setup(p,{opening,options:{frequency:'off'},seed:18498})
    await p.waitForTimeout(300)
    await square(p,'b7')
    await square(p,'a8')
    await p.waitForTimeout(380)
    await p.evaluate(()=>signals.length=0)
    await p.locator('[data-do=promote-'+role+']').tap()
    await p.waitForFunction(()=>!game.main.busy&&game.match.turns.length===9)
    const row=await p.evaluate(()=>({san:game.match.turns.at(-1).result.san,audio:signals[0],hits:audioLog.at(-1)?.hits}))
    console.log(role,row.san,row.audio,row.hits.map(h=>h[1]))
    assert.ok(row.audio.launched&&row.audio.peak>.01&&row.audio.rms>.001)
    assert.ok(row.hits.some(([at,sound])=>sound===({n:'hic',b:'whisper',r:'ratchet',q:'string'})[role]))
    clips.push(row)
    save('audio',{clips,issues})
  }
})
