import {test,snap} from './browser.mjs'
import {install} from './fixtures.mjs'
await test('faces',async(p,out)=>{
  await install(p,true)
  await p.evaluate(async()=>{
    const {Raycaster,Vector3}=await import('/node_modules/.vite/deps/three.js')
    // Cast a ray from the real game lens towards the front of each eye.
    // The expression is separate geometry; note what the ray meets first.
    window.eyeCheck=()=>game.match.turns.at(-1).scene.exchange.cast.map(piece=>{
      const obj=stage.actors.get(piece.id)?.model
      if(!obj?.mask||!obj.expression?.visible)return []
      return [-.067,.067].map(x=>{
        const point=obj.mask.localToWorld(new Vector3(x,.006,.054))
        const direction=point.clone().sub(stage.camera.position)
        const hit=new Raycaster(stage.camera.position,direction.normalize()).intersectObject(obj.root,true).find(h=>h.object.visible)
        return hit?.object===obj.expression?'eye':hit?.object?.parent===obj.head?'head':hit?.object?.parent===obj.shell?'shell':'other'
      })
    })
  })
  const cases=out.cases=[]
  for(const key of ['castle','shuffle','mock','rude','near']){
    for(const row of [0,1,3,6]){
      const item={key,row}
      cases.push(item)
      const facts=await p.evaluate(({key,row})=>{
        scene(key,row,{style:'court',speed:'normal',sound:false,zoomAntics:true})
        const initial=game.time
        const [first,second]=game.voice.current.performance.beats
        const steps=[]
        for(const target of [.26,.5,.72,1,1.35,1.58,1.78]){
          jump(initial+first.duration*Math.min(target,1)+second.duration*Math.max(target-1,0)-game.time)
          steps.push([target,eyeCheck()])
        }
        return steps
      },{key,row})
      item.facts=facts
      console.log(key,row,facts.map(x=>x[1].flat().filter(h=>h==='eye').length))
    }
  }
  for(const [key,row] of [['castle',1],['mock',0],['near',3]]){
    await p.evaluate(([key,row])=>{
      scene(key,row,{style:'court',speed:'normal',sound:false,zoomAntics:true})
      jump(.56*game.voice.current.performance.beats[0].duration)
      document.querySelector('#bubble').getAnimations().forEach(a=>a.finish())
    },[key,row])
    await snap(p,'eyes-'+key)
  }
},{width:960,height:650})
