/** Check the raised hands against the reset button on a 340 by 201 canvas. */
import {run} from './review.mjs'
import {writeFileSync} from 'node:fs'
await run(async p=>{
  const data=await p.evaluate(async()=>{
    const {Vector3}=await import('/node_modules/three/build/three.module.js')
    const {mockPhotos}=await import('/work/ru-carriage/mesh.js')
    const st=reel.stage
    st.renderArranged=()=>{}
    const v=new Vector3(), reports=[]
    for(const photo of [false,true])for(const style of ['court','festival','medieval','modern']){
      reel.photos=photo?mockPhotos(game.match.initial[0]):new Map()
      reel.load(clip,style,43)
      const queen=st.actors.get(reel.cast.partner.id).model
      let hit={distance:999},lowest=999
      for(let i=440;i<=665;i+=3){
        const t=i/1000
        reel.draw(timing.clockTime(t,true))
        st.scene.updateMatrixWorld(true)
        for(const s of [-1,1]){
          const hand=queen.handAnchor(s)
          const a=hand.geometry.attributes.position
          for(let j=0;j<a.count;j++){
            v.fromBufferAttribute(a,j).applyMatrix4(hand.matrixWorld).project(st.camera)
            const x=(v.x+1)*st.width/2,y=(1-v.y)*st.height/2
            const distance=Math.max(st.width-89-x,y-46)
            if(distance<hit.distance)hit={distance,t,s,x,y}
            lowest=Math.min(lowest,y)
          }
        }
      }
      reports.push({photo,style,hit,lowest})
    }
    return reports
  })
  for(const row of data)console.log(JSON.stringify(row))
  writeFileSync('work/ru-carriage/.cache/buttons.json',JSON.stringify(data))
})
