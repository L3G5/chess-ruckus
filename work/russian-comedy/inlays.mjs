import {start,go} from '../critic-library/start.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
await start(async p=>{
  await go(p,{style:'court',speed:'reduced',frequency:'often'})
  await p.keyboard.press('l')
  await p.waitForSelector('#preview')
  const report=await p.evaluate(async()=>{
    const {game}=window
    const {Vector3,Raycaster}=await import('/node_modules/.vite/deps/three.js')
    const l=game.menu.library, t=l.theatre, s=t.stage
    const {sequenceFor}=await import('/src/library/stories.ts')
    window.frame=(key,row,value,yaw=0,tilt=.348)=>{
      const clip=l.clips.find(c=>c.id===key)
      const seq=sequenceFor(clip,game.options,row)
      t.load(clip,'court',42,undefined,seq)
      t.angle=yaw
      t.tilt=tilt
      t.draw(value)
      return [...s.actors.values()].map(a=>a.model)
    }
    const report={}
    for(const [key,row] of [['bit-castle',5],['bit-mock',2],['bit-check',3],['bit-near',2],['bit-reversal',6]]){
      for(const time of [.17,.35,.42,.58,.77,.88]){
        const cast=window.frame(key,row,time)
        for(const actor of cast){
          const {role}=actor.piece
          if(!actor.expression.visible)continue
          const stat=report[role]??={samples:0,clear:0}
          actor.root.updateMatrixWorld(true)
          for(const x of [-.067,.067]){
            const point=actor.mask.localToWorld(new Vector3(x,.006,.054))
            const ray=new Raycaster(s.camera.position,point.clone().sub(s.camera.position).normalize())
            const hit=ray.intersectObject(actor.root,true).find(h=>h.object.visible)
            stat.samples++
            stat.clear+=Number(hit?.object===actor.expression)
          }
        }
      }
    }
    return report
  })
  console.log('Eye center visibility with head turns and blinks',report)
  for(const [role,stat] of Object.entries(report))assert.ok(stat.clear>=stat.samples*.74,role)
  for(const [key,row] of [['bit-castle',1],['bit-mock',2],['bit-reversal',1],['bit-near',3]]){
    for(const yaw of [0,.83,1.22]){
      await p.evaluate(args=>{window.frame(...args)},[key,row,.327,yaw])
      await p.waitForTimeout(75)
      await p.locator('#preview').screenshot({path:dir+'/inlay-'+key+'-'+yaw+'.png'})
    }
  }
})
