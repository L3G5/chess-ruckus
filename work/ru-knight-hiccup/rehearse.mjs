import {audit} from './audit.mjs'
import { Show,entrance } from '/src/art/show.ts'
import { Match } from '/src/game/match.ts'
import { defaults } from '/src/game/options.ts'
import { center,playAngle } from '/src/art/stage.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue } from '/work/choreography/motion.ts'
import { Theatre } from '/src/library/theatre.ts'
import { catalogue } from '/src/library/catalogue.ts'
import { createPosition } from '/work/chess/index.ts'
import {Matrix4,Vector3} from 'three'
import {limbs} from '../ru-rook-lift/check.mjs'

const canvas=document.querySelector('canvas')
const show=new Show(canvas,{move(){},stop(){}}), stage=show.stage
const sizes={detail:[338,240,338,240],zoom:[390,400,390,400],phone:[390,400,116,96],wide:[680,620,158,140],
  full:[390,400,390,400],theatre:[480,368,480,368],library:[346,195,346,195]}
const beats={6:[.206,.312,.455,.559,.631,.69],9:[.231,.302,.424,.524,.588,.693]}
const square=s=>s.charCodeAt(0)-97+8*(Number(s[1])-1)
function setup(opts,actor,seed,queenside){
  const game=new Match(opts)
  for(const item of queenside?['b1c3','b8c6']:['g1f3','g8f6']){
    const move=game.legal.find(m=>m.from===square(item)&&m.to===square(item.slice(2)))
    if(!move)throw Error('illegal '+item)
    game.push(0,move,seed)
    if(game.turns.at(-1).result.piece.color===actor&&game.turns.at(-1).result.piece.role==='n')return game.turns.at(-1)
  }
  throw Error('no knight')
}
const portrait='data:image/svg+xml,'+encodeURIComponent('<svg width="160" height="160" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="160" fill="#385eb5"/><path d="M40 50v25 M120 50v25 M48 110 Q80 145 112 110" stroke="white" stroke-width="15" fill="none"/></svg>')
export async function frames({mode,seed,seat,actor,styles,variants,times,angle,photo,queenside}){
  const [w,h,tw,th]=sizes[mode],sheet=document.createElement('canvas')
  sheet.width=tw*(times??beats[6]).length;sheet.height=th*styles.length*variants.length
  const ctx=sheet.getContext('2d')
  canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
  const library=mode==='theatre'||mode==='library'
  const photos=new Map()
  if(photo)for(const p of createPosition().board)if(p?.role==='n')photos.set(p.id,portrait)
  const theatre=library?new Theatre(stage,'court',[createPosition()],photos):undefined
  let stats={}
  for(const [i,variant] of variants.entries())for(const [j,style] of styles.entries()){
    const row=i*styles.length+j
    const opts={...defaults(),style,side:seat,speed:'normal',zoomMoves:mode==='zoom',autoZoom:false,antics:true}
    const turn={...setup(opts,actor,seed,queenside),routine:variant,seed},id=turn.result.piece.id
    const position=mode==='detail'?{board:turn.before.board.map((p,i)=>i===turn.result.move.from?p:null)}:turn.before
    let duration
    if(library){
      theatre.load(catalogue().find(c=>c.id==='n'+variant),style,seed)
      theatre.enlarge(mode==='theatre')
      duration=theatre.duration
    }else{
      show.clear(position,opts,photos)
      stage.orient(seat==='w'?0:Math.PI,playAngle(style))
      duration=show.move(turn,null,0)
    }
    if(photo)await new Promise(r=>setTimeout(r,60))
    const state=()=>{const out=[];stage.props.root.traverseVisible(o=>{if(o.isMesh)out.push(...o.matrixWorld.elements)});return JSON.stringify(out)}
    let replay
    for(const [col,mark] of (times??beats[variant]).entries()){
      const t=gestureCue(seed,mark)
      if(library)theatre.draw(t)
      else if(mode==='detail'){
        const pose=sampleMove(show.motion.spec,t),at=center(27)
        const spot=at.clone();spot.y+=.744+pose.lift
        stage.closeup(spot,2,angle??.345,0)
        stage.draw(0,()=>({pose,at,bearing:Math.PI/2,reveal:entrance(t)}),{spec:show.motion.spec,t,lead:id},true)
      }else show.tick(t*duration)
      if(mark>.2&&mark<.735&&state()==='[]')throw Error('missing prop')
      if(!col)replay=state()
      let sx=0,sy=0,sw=w,sh=h
      if(library){sw=tw*h/th; sx=(w-sw)/2}
      else if(!['detail','full','zoom'].includes(mode)){
        const at=stage.actors.get(id).model.root.position.clone()
        at.y+=.55
        const loc=stage.project(at)
        sx=Math.round(loc.x-tw/2);sy=Math.round(loc.y-th/2);sw=tw;sh=th
      }
      const x=tw*col,y=th*row
      ctx.drawImage(canvas,sx,sy,sw,sh,x,y,tw,th)
      ctx.fillStyle='#241920';ctx.fillRect(x,y,tw,1);ctx.fillRect(x,y,1,th)
      if(mode==='detail'||library){
        ctx.fillRect(x,y+th-14,118,14)
        ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText('n'+variant+' '+style+' '+mark,x+3,y+th-2)
      }
    }
    if(mode==='phone'||library){
      const t=gestureCue(seed,(times??beats[variant])[0])
      if(library)theatre.draw(t)
      else show.tick(t*duration)
      if(state()!==replay)throw Error('rewind failed')
      if(!library)for(const override of [{antics:false},{speed:'reduced'}]){
        show.clear(position,{...opts,...override},photos)
        const time=show.move(turn,null,0);show.tick(time*.375)
        if(stage.props.root.visible)throw Error('suppression failed')
      }
    }
    stats[variant]=duration
  }
  if(theatre){theatre.dispose();stage.inLibrary=false;stage.poseView=undefined}
  return {image:sheet.toDataURL().split(',')[1],stats}
}
export function finish(){show.dispose()}

export async function inspect(opts){
  opts.fixture=portrait
  return audit(stage,opts)
}


export function lens({styles,variants,seeds,scan,photo}) {
  const board=createPosition(),photos=new Map()
  if(photo)for(const p of board.board)if(p?.role==='n')photos.set(p.id,portrait)
  const theatre=new Theatre(stage,'court',[board],photos)
  const clips=catalogue()
  const vp=new Matrix4(),mx=new Matrix4(),v=new Vector3()
  const metrics={}
  let frames=0
  const render=stage.renderArranged
  stage.renderArranged=()=>{}
  try{
    for(const style of styles)for(const variant of variants)for(const seed of seeds){
      theatre.load(clips.find(c=>c.id==='n'+variant),style,seed)
      const actor=stage.actors.get(theatre.actors.lead.id).model
      const arms=limbs(actor)
      const hat=actor.dress?.hat.children[0]??actor.head.children[0]
      for(const [w,h,large] of [[346,195,false],[720,640,false],[720,640,true]]){
        canvas.style.width=w+'px';canvas.style.height=h+'px'
        theatre.enlarge(large)
        for(let i=1;i<scan;i++){
          theatre.draw(gestureCue(seed,i/scan))
          stage.props.root.updateMatrixWorld(true)
          vp.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
          function measure(o){
            if(!o.visible)return
            mx.multiplyMatrices(vp,o.matrixWorld)
            const p=o.geometry.attributes.position
            let edge=0
            for(let j=0;j<p.count;j++){
              v.fromBufferAttribute(p,j).applyMatrix4(mx)
              edge=Math.max(edge,Math.abs(v.x),Math.abs(v.y))
            }
            const key=[variant,large?'large':w].join('/')
            if(edge>(metrics[key]?.[0]??0))metrics[key]=[edge,style,seed,i/scan,o.name]
          }
          measure(hat)
          if(actor.head.parent.children[0].isMesh)measure(actor.head.parent.children[0])
          for(const arm of arms)measure(arm)
          stage.props.root.traverseVisible(o=>{if(o.isMesh)measure(o)})
          frames++
        }
      }
    }
    for(const [key,v] of Object.entries(metrics))if(v[0]>=1)throw Error('Clip '+key+' '+v)
    return {frames,metrics}
  }finally{
    stage.renderArranged=render
    theatre.dispose()
  }
}

export function playback({styles,variants,seeds,photo,queenside}){
  const render=stage.renderArranged
  stage.renderArranged=()=>{}
  const root=stage.props.root
  const photos=new Map()
  if(photo)for(const p of createPosition().board)if(p?.role==='n')photos.set(p.id,portrait)
  let replays=0,suppressed=0,released=0,disposal=0
  const snapshot=()=>{
    root.updateMatrixWorld(true)
    const out=[]
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      out.push(...o.matrixWorld.elements)
      if(o.name.endsWith('curl'))out.push(...o.geometry.attributes.position.array)
    })
    return JSON.stringify(out)
  }
  for(const style of styles)for(const side of ['w','b'])for(const actor of ['w','b'])for(const seed of seeds){
    const base={...defaults(),side,style,speed:'normal',zoomMoves:false,autoZoom:false,antics:true}
    const turn={...setup(base,actor,seed,queenside),seed}
    for(const routine of variants)for(const override of [{},{zoomMoves:true},{speed:'fast'},{speed:'reduced'},{antics:false}]){
      const opts={...base,...override}
      show.clear(turn.before,opts,photos)
      stage.orient(side==='w'?0:Math.PI,playAngle(style))
      const duration=show.move({...turn,routine},null,0)
      function at(mark){show.tick(gestureCue(seed,mark)*duration);return snapshot()}
      const a=at(.312),b=at(.651),c=at(.312)
      if(opts.antics&&opts.speed!=='reduced'){
        if(a==='[]'||b==='[]'||a===b||a!==c)throw Error('Seek '+[style,side,actor,seed,routine,opts.speed])
        replays++
      }else{
        if([a,b,c].some(s=>s!=='[]'))throw Error('Suppression failed')
        suppressed++
      }
      show.tick(duration+1)
      if(snapshot()!=='[]')throw Error('Props still visible')
      released++
    }
  }
  const all=new Set()
  root.traverse(o=>{if(o.isMesh){all.add(o.geometry);o.geometry.addEventListener('dispose',()=>disposal++)}})
  stage.renderArranged=render
  show.dispose()
  if(disposal!==all.size||!all.size||root.children.length)throw Error('Disposal failed')
  return {replays,suppressed,released,disposal}
}

export function live({styles,variants,seeds,scan,photo,queenside}){
  const render=stage.renderArranged
  const props=stage.props.root
  const photos=new Map()
  if(photo)for(const p of createPosition().board)if(p?.role==='n')photos.set(p.id,portrait)
  const v=new Vector3(),matrix=new Matrix4(),vp=new Matrix4()
  let frames=0
  const values={}
  try{
    stage.renderArranged=()=>{}
    for(const [w,h] of [[390,400],[680,620]]){
      canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
      for(const style of styles)for(const side of ['w','b'])for(const actor of ['w','b'])for(const seed of seeds){
        const opts={...defaults(),style,side,speed:'normal',zoomMoves:true,autoZoom:false,antics:true}
        const turn={...setup(opts,actor,seed,queenside),seed}
        for(const routine of variants){
          show.clear(turn.before,opts,photos)
          stage.orient(side==='w'?0:Math.PI,playAngle(style))
          const duration=show.move({...turn,routine},null,0)
          for(let i=1;i<scan;i++){
            const mark=i/scan
            show.tick(gestureCue(seed,mark)*duration)
            props.updateMatrixWorld(true)
            vp.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
            const metrics=values[routine+'/'+w]??={x:[0],y:[0]}
            props.traverseVisible(o=>{
              if(!o.isMesh)return
              const a=o.geometry.attributes.position
              matrix.multiplyMatrices(vp,o.matrixWorld)
              let u=0,b=0
              for(let j=0;j<a.count;j++){
                v.fromBufferAttribute(a,j).applyMatrix4(matrix)
                u=Math.max(u,Math.abs(v.x))
                b=Math.max(b,Math.abs(v.y))
              }
              if(u>metrics.x[0])metrics.x=[u,style,side+actor,seed,+mark.toFixed(3),o.name]
              if(b>metrics.y[0])metrics.y=[b,style,side+actor,seed,+mark.toFixed(3),o.name]
            })
            frames++
          }
        }
      }
    }
    return {frames,values}
  }finally{stage.renderArranged=render}
}
