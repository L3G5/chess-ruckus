import {center,playAngle} from '/src/art/stage.ts'
import {entrance,path} from '/src/art/show.ts'
import {createPosition} from '/work/chess/fen.ts'
import {sampleMove} from '/work/choreography/index.ts'
import {gestureCue,mirror} from '/work/choreography/motion.ts'
import {Cameo} from '/src/art/cameo.ts'
import {Matrix4,Vector3} from 'three'
export function limbs(model) {
  const hand=model.handAnchor(1)
  if(model.dress)return hand.parent.children.slice(1)
  return model.arms.flatMap(a=>[a.upper,a.lower,a.pin]).concat(model.handAnchor(-1),hand)
}
const point=new Vector3(),inv=new Matrix4(),local=new Matrix4()
function grip(block,model){
  let depth=Infinity
  const pos=model.geometry.attributes.position
  local.copy(block.matrixWorld).invert().multiply(model.matrixWorld)
  for(let j=0;j<pos.count;j++){
    point.fromBufferAttribute(pos,j).applyMatrix4(local)
    depth=Math.min(depth,Math.max(Math.abs(point.x)-.13,Math.abs(point.z)-.081,point.y-.063,-point.y-.069))
  }
  return depth
}
export function scan(stage,opts){
  const {styles,photo,seed}=opts
  const checks={}
  const vector=new Vector3()
  let poses=0, mark
  for(const style of styles){
    stage.setStyle(style)
    const stats={}
    checks[style]=stats
    const low=(key,value)=>{if((stats[key]?.[0]??Infinity)>value)stats[key]=[+value.toFixed(4),mark]}
    for(const k of [0,63]){
      const pos=createPosition(),piece=pos.board[k],lead=piece.id
      const yaw=k===0?0:Math.PI
      for(const [from,to,board] of [[16,40,true],[31,30,true],[26,29,false]]){
        stage.inLibrary=!board
        const distance=center(from).distanceTo(center(to))
        stage.sync({board:pos.board.map((_,i)=>i===from?piece:null)},photo?new Map([[lead,'/art/rivals.webp']]):new Map())
        const model=stage.actors.get(lead).model
        const arms=limbs(model)
        let portrait
        model.head.traverse(o=>{if(o instanceof Cameo)portrait=o})
        stage.orient(yaw,playAngle(style),1)
        if(!board)stage.closeup(center(from),1.9,.348,yaw)
        const origin=center(from)
        const end=center(to)
        const direction=end.clone().sub(origin).normalize()
        const hat=model.dress?.hat.children[0]??model.head.children[0]
        for(const variant of [0,2])for(let i=1;i<80;i++){
          const time=i/80
          const spec={role:'r',variant,seed,distance},t=gestureCue(seed,time)
          const pose=sampleMove(spec,t)
          const frame=path(pose,from,to,yaw,entrance(t))
          stage.arrange(undefined,m=>frame,{spec,t,lead})
          stage.props.root.updateMatrixWorld(true)
          poses++
          if(portrait)inv.copy(portrait.matrixWorld).invert()
          function test(o,prop) {
            if(!o.visible)return
            const verts=o.geometry.attributes.position
            let photoGap=Infinity,nearSq=Infinity,floor=Infinity
            mark=[k,from,variant,time,prop?o.name:'arm'].join('/')
            for(let j=0;j<verts.count;j++){
              point.fromBufferAttribute(verts,j).applyMatrix4(o.matrixWorld)
              vector.copy(point).sub(origin)
              floor=Math.min(floor,vector.y)
              const a=Math.abs(direction.z*vector.x-direction.x*vector.z)
              const b=vector.dot(direction)
              nearSq=Math.min(nearSq,(1-a)**2+(Math.round(b)-b)**2,a*a+Math.min((b+1)**2,(b-distance-1)**2))
              if(portrait){
                const {x,y,z}=point.applyMatrix4(inv)
                const r=x*x+y*y
                photoGap=Math.min(photoGap,Math.max(r-1.057**2,z-.15,-z-.23))
              }
            }
            const name=prop?'prop':'arm'
            low(name+' Near '+variant,Math.sqrt(nearSq))
            low(name+' Floor '+variant,floor)
            if(portrait)low(name+' Photo '+variant,photoGap)
            if(o.name.startsWith('Brick')){
              const idx=Number(o.name.slice(-1))
              const hand=model.handAnchor(idx===1?-mirror(seed):mirror(seed))
              if(idx<=2&&time>=.16&&time<=.80){
                const d=grip(o,hand)
                low('Palm',d)
                low('Palm gap',-d)
              }
              const d=grip(o,hat)
              const landed=idx===4&&time>=.789
              low(landed?'Seat':'Hat',d)
              if(landed&&time>=.858&&time<=.886)low('Seat gap',-d)
            }
          }
          stage.props.root.traverseVisible(o=>{if(o.isMesh)test(o,true)})
          for(const o of arms)test(o,false)
        }
      }
    }
  }
  for(const stats of Object.values(checks)){
    for(const [label,[value,at]] of Object.entries(stats)){
      if((label.includes('Photo')||label.includes('Floor'))&&value<0)
        throw Error('Contact at '+at+' for '+label)
    }
    if(!('prop Near 0' in stats)||!('prop Near 2' in stats))throw Error('Missing lift or bricks')
  }
  return {poses,checks}
}

export async function library(stage,{styles,seed,photo,view,times}){
  const [{Theatre},{catalogue}]=await Promise.all([import('/src/library/theatre.ts'),import('/src/library/catalogue.ts')])
  const board=createPosition(), images=new Map()
  const canvas=stage.renderer.domElement
  const theatre=new Theatre(stage,'court',[board],images)
  const clips=catalogue()
  const sheet=document.createElement('canvas'), ctx=sheet.getContext('2d')
  const draw=view!=='frame'
  const sizes=draw?[view==='library'?[false,346,195]:[true,420,352]]:[[false,346,195],[false,720,640],[true,720,640]]
  const [_,w,h]=sizes[0]
  sheet.width=(times?.length??4)*w
  sheet.height=styles.length*2*h
  ctx.fillStyle='#251815';ctx.fillRect(0,0,sheet.width,sheet.height)
  const save=stage.renderArranged
  if(!draw)stage.renderArranged=()=>{}
  const checks={}
  let total=0
  const vp=new Matrix4()
  try{
    for(const [row,style] of styles.entries())for(const [ix,id] of ['r0','r2'].entries()){
      const pos=board.board[seed%2===0?0:63]
      if(photo)images.set(pos.id,'/art/rivals.webp')
      const clip=clips.find(c=>c.id===id)
      const turn={result:{piece:pos,move:{from:26,to:29}}}
      theatre.load(clip,style,seed,turn)
      if(photo&&draw){
        const mount=stage.actors.get(pos.id).model.photo
        for(let attempt=0;!mount.picture.material.map.image&&attempt<100;attempt++)await new Promise(r=>setTimeout(r,40))
        if(!mount.picture.material.map.image)throw Error('Missing photo fixture')
      }
      const model=stage.actors.get(pos.id).model
      const arms=limbs(model)
      for(const [large,width,height] of sizes) {
        canvas.style.width=width+'px'
        canvas.style.height=height+'px'
        theatre.enlarge(large)
        const marks=draw?times??(id==='r0'?[.26,.491,.606,.757]:[.349,.571,.689,.862]):Array.from({length:89},(_,i)=>(i+1)/90)
        for(const [col,t] of marks.entries()){
          theatre.draw(gestureCue(seed,t))
          if(draw){ctx.drawImage(canvas,col*w,(row*2+ix)*h);continue}
          total++
          stage.props.root.updateMatrixWorld(true)
          vp.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
          const measure=(o,kind)=>{
            if(!o.visible)return
            const label=[large?'large':width,kind,id].join('-')
            local.multiplyMatrices(vp,o.matrixWorld)
            const verts=o.geometry.attributes.position
            let x=0,y=0
            for(let j=0;j<verts.count;j++){
              point.fromBufferAttribute(verts,j).applyMatrix4(local)
              x=Math.max(x,Math.abs(point.x));y=Math.max(y,Math.abs(point.y))
            }
            const worst=Math.max(x,y)
            if(worst>(checks[label]?.[0]??0))checks[label]=[+worst.toFixed(5),style,seed,t.toFixed(3),o.name,x>y?'x':'y']
          }
          stage.props.root.traverseVisible(o=>{if(o.isMesh)measure(o,'prop')})
          for(const o of arms)measure(o,'arm')
          measure(model.dress?.hat.children[0]??model.head.children[0],'hat')
        }
      }
    }
    if(!draw)for(const [key,record]of Object.entries(checks)){
      if(record[0]>=1)throw Error('Clipped '+key+' '+JSON.stringify(record))
    }
    return draw?sheet.toDataURL('image/jpeg',.96):{total,checks}
  }finally{
    stage.renderArranged=save
    theatre.dispose()
  }
}

export async function playback({styles}) {
  const [{Show},{Match},{defaults}]=await Promise.all([import('/src/art/show.ts'),import('/src/game/match.ts'),import('/src/game/options.ts')])
  const show=new Show(document.createElement('canvas'),{move(){},stop(){}})
  const props=show.stage.props.root
  const canvas=show.canvas
  document.body.appendChild(canvas)
  canvas.style.cssText='width:390px;height:390px'
  show.resize()
  show.stage.renderArranged=()=>{}
  let replays=0,suppressed=0,cleared=0,built=0,disposed=0
  const snapshot=()=>{
    props.updateMatrixWorld(true)
    const m=[]
    props.traverseVisible(o=>{if(o.isMesh)m.push(...o.matrixWorld.elements)})
    return JSON.stringify(m)
  }
  for(const style of styles)for(const side of ['w','b']){
    const base={...defaults(),style,side,speed:'normal',zoomMoves:false,antics:true}
    const game=new Match(base)
    game.push(0,{from:8,to:24},412)
    game.push(0,{from:55,to:39},414)
    const turns=[game.push(0,{from:0,to:16},42),game.push(0,{from:63,to:47},43)]
    for(const turn of turns)for(const routine of [0,2]){
      for(const override of [{},{zoomMoves:true},{speed:'fast'},{antics:false},{speed:'reduced'}]){
        const options={...base,...override}
        show.clear(turn.before,options,new Map())
        show.stage.orient(side==='w'?0:Math.PI,playAngle(style))
        const duration=show.move({...turn,routine},null,0)
        const seek=mark=>{show.tick(gestureCue(turn.seed,mark)*duration);return snapshot()}
        const a=seek(.35),b=seek(.57),c=seek(.35)
        if(options.antics&&options.speed!=='reduced'){
          if(a==='[]'||b==='[]'||a===b||a!==c)throw Error('Unstable seek '+[style,side,routine,turn.seed,options.speed])
          replays++
        }else{
          if(a!=='[]'||b!=='[]'||c!=='[]')throw Error('Opt-out failed')
          suppressed++
        }
        show.tick(duration+1)
        if(snapshot()!=='[]')throw Error('Leaked through touchdown')
        cleared++
      }
    }
  }
  props.traverse(o=>{
    if(o.isMesh){
      built++
      o.geometry.addEventListener('dispose',()=>disposed++)
    }
  })
  show.dispose()
  canvas.remove()
  if(!built||built!==disposed||props.children.length)throw Error('Cache retained')
  return {replays,suppressed,cleared,built,disposed}
}

export async function gameViews({styles,seed,view}){
  const [{Show},{Match},{defaults}]=await Promise.all([import('/src/art/show.ts'),import('/src/game/match.ts'),import('/src/game/options.ts')])
  const canvas=document.createElement('canvas')
  const size=view==='wide'?720:390
  const tile=view==='wide'?165:size
  canvas.style.cssText='width:'+size+'px;height:'+size+'px'
  document.body.appendChild(canvas)
  const show=new Show(canvas,{move(){},stop(){}})
  const sheet=document.createElement('canvas'), ctx=sheet.getContext('2d')
  sheet.width=4*tile
  sheet.height=styles.length*tile
  ctx.fillStyle='#3a2c24';ctx.fillRect(0,0,sheet.width,sheet.height)
  for(const [row,style] of styles.entries())for(const [idx,side] of ['w','b'].entries()){
    const options={...defaults(),style,side,speed:'normal',zoomMoves:view==='zoom',antics:true}
    const game=new Match(options)
    game.push(0,{from:8,to:24},412)
    game.push(0,{from:55,to:39},414)
    const turns=[game.push(0,{from:0,to:16},seed),game.push(0,{from:63,to:47},seed)]
    const turn=turns[idx]
    for(const routine of [0,2]){
      show.clear(turn.before,options,new Map())
      show.stage.orient(side==='w'?0:Math.PI,playAngle(style))
      const duration=show.move({...turn,routine},null,0)
      const mark=routine===0?(idx?.602:.302):(idx?.81:.566)
      show.tick(gestureCue(seed,mark)*duration)
      const actor=show.stage.actors.get(turn.result.piece.id).model
      const {x,y}=show.stage.project(actor.root.position.clone().add(new Vector3(0,.42,0)))
      ctx.drawImage(canvas,size===tile?0:Math.round(x-tile/2),size===tile?0:Math.round(y-tile/2),tile,tile,
        (routine+idx)*tile,row*tile,tile,tile)
    }
  }
  show.dispose()
  canvas.remove()
  return sheet.toDataURL('image/jpeg',.965)
}
