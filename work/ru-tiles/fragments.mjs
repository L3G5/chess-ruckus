// Exercise the boundary between the wood behind the board and the squares.
// The same camera stays fixed for all four combinations and the repeat.
import {run} from '../critic-fps/run.mjs'
import assert from 'node:assert/strict'
const width=Number(process.env.WIDTH||390)
const height=Number(process.env.HEIGHT||844)
const styles=process.argv.slice(2)
const mode=process.env.CONTROL
const patches=mode==='single'?[{name:'single-sample',enforce:'pre',
  transform(src,id){
    if(id.endsWith('/art/stage.ts'))return src.replace('antialias:true','antialias:false')
  }}]:[]
await run(async p=>{
  let changed=0
  for(const style of styles.length?styles:['modern','medieval','court','festival']){
    const rows=await p.evaluate(async({style,mode})=>{
      const {clipFrame,clipHints}=await import('/src/art/scissors.ts')
      const start=(bug)=>{
        const initial=[0,1].slice(0,bug?2:1).map(i=>rules.createPosition(bug?'bughouse':'standard',518,i?'B':'A'))
        const chart=document.createElement('canvas')
        chart.width=96;chart.height=96
        const c=chart.getContext('2d')
        c.fillStyle='#39CC43'
        c.fillRect(0,0,96,96)
        c.fillStyle='#e89677'
        c.fillRect(24,28,64,52)
        const photos=new Map()
        for(const pos of initial)for(const sq of [1,4,6,12,28,35,59]){
          const pc=pos.board[sq]
          if(pc)photos.set(pc.id,chart.toDataURL())
        }
        return setup(style,bug,photos,{},initial)
      }
      const [solo]=start(false)
      const inspect=(s,name)=>{
        const r=s.renderer,gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
        const samples=gl.getParameter(gl.SAMPLES)
        const read=(wood,markers)=>{
          const frame=wood&&clipFrame(r,s.table.frame,s.camera)
          const hints=markers&&clipHints(r,s.markers,s.camera)
          r.render(s.scene,s.camera)
          if(hints)hints()
          if(frame)frame()
          const buf=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
          return buf
        }
        const prior=new Uint8Array(w*h*4)
        if(!name.includes(' '))gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,prior)
        const reference=read(false,false)
        for(const [kind,wood,markers] of [['initial',false,false],['frame',true,false],['hints',false,true],['both',true,true],['repeat',false,false]]){
          if(kind==='initial'&&name.includes(' '))continue
          const compare=kind==='initial'?prior:read(wood,markers)
          let count=0,max=0,peak=0
          for(let i=0;i<reference.length;i++){
            const d=Math.abs(reference[i]-compare[i])
            if(!d)continue
            count++
            if(d>max){peak=i;max=d}
          }
          if(count){
            const k=(peak>>2)*4,x=(peak>>2)%w,y=Math.floor((peak>>2)/w)
            s.ray.setFromCamera({x:(x+.5)*2/w-1,y:(y+.5)*2/h-1},s.camera)
            const parts=s.ray.intersectObject(s.table.root,true).slice(0,5)
              .map(hit=>(hit.object===s.table.frame?'wood':hit.object===s.table.lid?'lid':'trim')+hit.point.y.toFixed(4))
            const hits=s.ray.intersectObjects([...s.actors.values()].flatMap(obj=>[obj.model.root,obj.shadow]),true)
              .filter(hit=>{for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;return true})
              .slice(0,3).map(hit=>[hit.distance.toFixed(4),hit.object.name||hit.object.parent.name,
                hit.object.geometry.attributes.position.count,hit.object.material.name,hit.object.material.color?.getHexString()])
            deltas.push({hits,samples,style,name,w,h,kind,count,max,x,y,parts,
              a:Array.from(reference.subarray(k,k+4)),b:Array.from(compare.subarray(k,k+4))})
          }
        }
      }
      const deltas=[]
      for(const [name,show] of [['main',solo],['partner',null]]){
        const board=show||start(true)[1]
        const s=board.stage
        await raf()
        await raf()
        const images=[]
        s.scene.traverse(o=>{if(o.material?.map?.image?.decode)images.push(o.material.map.image.decode())})
        await Promise.all(images)
        s.paint.slow=true
        if(mode==='compile')await s.renderer.compileAsync(s.scene,s.camera)
        if(mode==='raw')s.paint.render=()=>s.renderer.render(s.scene,s.camera)
        board.invalidate()
        board.tick(0)
        if(mode==='warm')s.renderer.render(s.scene,s.camera)
        inspect(s,name)
        s.markers.paint({hover:28,focus:36})
        inspect(s,name+' markers')
        s.table.labels.visible=false
        for(const obj of s.actors.values())obj.model.root.visible=obj.shadow.visible=false
        inspect(s,name+' bare')
      }
      return deltas
    },{style,mode})
    if(!rows.length)console.log(style,'all draws identical')
    for(const row of rows){console.log(JSON.stringify(row));changed+=row.count}
  }
  if(!process.env.INSPECT)assert.equal(changed,0)
},patches,{viewport:{width,height},deviceScaleFactor:Number(process.env.PHONE||1)})
