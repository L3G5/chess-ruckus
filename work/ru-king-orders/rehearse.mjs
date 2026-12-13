import { Show,entrance } from '/src/art/show.ts'
import { Match } from '/src/game/match.ts'
import { defaults } from '/src/game/options.ts'
import { center,playAngle } from '/src/art/stage.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue } from '/work/choreography/motion.ts'
import { Theatre } from '/src/library/theatre.ts'
import { catalogue } from '/src/library/catalogue.ts'
import { createPosition } from '/work/chess/index.ts'

const canvas=document.querySelector('canvas')
const show=new Show(canvas,{move(){},stop(){}}), stage=show.stage
const sizes={passing:[240,218,240,218],detail:[240,218,240,218],zoom:[390,400,260,260],phone:[390,400,94,86],wide:[680,620,158,140],
  full:[390,400,390,400],theatre:[590,388,296,280],library:[346,195,346,195]}
const beats={2:[.184,.347,.456,.539,.623,.754,.833],7:[.162,.284,.453,.621,.681,.733,.819]}
const square=s=>s.charCodeAt(0)-97+8*(Number(s[1])-1)
export function setup(opts,actor,seed){
  const game=new Match(opts)
  for(const item of ['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','a2a4','d7d6','a1a3','g8f6','d1e2','d8e7','e1f1','e8f8']){
    const move=game.legal.find(m=>m.from===square(item)&&m.to===square(item.slice(2)))
    if(!move)throw Error('illegal '+item)
    game.push(0,move,seed)
    if(game.turns.at(-1).result.piece.color===actor&&game.turns.at(-1).result.piece.role==='k')return game.turns.at(-1)
  }
  throw Error('no king')
}
export const portraitData='data:image/svg+xml,'+encodeURIComponent('<svg width="160" height="160" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="160" fill="#385eb5"/><path d="M40 50v25 M120 50v25 M48 110 Q80 145 112 110" stroke="white" stroke-width="15" fill="none"/></svg>')
export async function frames({mode,seed,seat,actor,styles,variants,times,angle,photo}){
  const [w,h,tw,th]=sizes[mode],sheet=document.createElement('canvas')
  sheet.width=tw*(times??beats[2]).length;sheet.height=th*styles.length*variants.length
  const ctx=sheet.getContext('2d')
  canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
  const library=mode==='theatre'||mode==='library'
  const photos=new Map()
  if(photo)for(const p of createPosition().board)if(p?.role==='k')photos.set(p.id,portraitData)
  const theatre=library?new Theatre(stage,'court',[createPosition()],photos):undefined
  let stats={}
  for(const [i,variant] of variants.entries())for(const [j,style] of styles.entries()){
    const row=i*styles.length+j
    const opts={...defaults(),style,side:seat,speed:'normal',zoomMoves:mode==='zoom',autoZoom:false,antics:true}
    const turn={...setup(opts,actor,seed),routine:variant,seed},id=turn.result.piece.id
    const position=(mode==='detail'||mode==='passing')?{board:turn.before.board.map((p,i)=>i===turn.result.move.from?p:null)}:turn.before
    let duration
    if(library){
      theatre.load(catalogue().find(c=>c.id==='k'+variant),style,seed)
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
      else if((mode==='detail'||mode==='passing')){
        const spec=mode==='passing'?{...show.motion.spec,distance:Math.SQRT2}:show.motion.spec
        const pose=sampleMove(spec,t),at=center(27)
        const bearing=mode==='passing'?(seat==='b'?-.785:2.356):0
        const spot=at.clone();spot.y+=.651+pose.lift
        stage.closeup(spot,mode==='passing'?2.17:1.95,angle??.345,0)
        stage.draw(0,()=>({pose,at,bearing,reveal:entrance(t)}),{spec,t,lead:id},true)
      }else show.tick(t*duration)
      if(mark>.2&&mark<.79&&state()==='[]')throw Error('missing prop')
      if(library){
        const point=new Vector3()
        stage.props.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const points=m.geometry.attributes.position
          for(let k=0;k<points.count;k++){
            const {x,y}=point.fromBufferAttribute(points,k).applyMatrix4(m.matrixWorld).project(stage.camera)
            const edge=Math.min(1-Math.abs(x),1-Math.abs(y))
            if(edge<0)throw Error('Prop outside the library at '+mark)
            stats.edge=Math.min(stats.edge??1,edge)
          }
        })
      }
      if(!col)replay=state()
      let sx=0,sy=0,sw=w,sh=h
      if(library){sw=tw*h/th; sx=(w-sw)/2}
      else if(!['detail','full','zoom','passing'].includes(mode)){
        const at=stage.actors.get(id).model.root.position.clone()
        at.y+=.55
        const loc=stage.project(at)
        sx=Math.round(loc.x-tw/2);sy=Math.round(loc.y-th/2);sw=tw;sh=th
      }
      const x=tw*col,y=th*row
      ctx.drawImage(canvas,sx,sy,sw,sh,x,y,tw,th)
      ctx.fillStyle='#241920';ctx.fillRect(x,y,tw,1);ctx.fillRect(x,y,1,th)
      if((mode==='detail'||mode==='passing')||library){
        ctx.fillRect(x,y+th-14,118,14)
        ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText('k'+variant+' '+style+' '+mark,x+3,y+th-2)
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
  return {image:sheet.toDataURL('image/jpeg',.96).split(',')[1],stats}
}
export function finish(){show.dispose()}

import { Vector3, Matrix4, Mesh } from 'three'
import { path } from '/src/art/show.ts'
import { Cameo } from '/src/art/cameo.ts'
import { beat, mirror } from '/work/choreography/motion.ts'

export async function inspect({styles,seat,actor,variants,seeds,scan,photo,packed}){
  const values={}
  const view=seat==='w'?0:Math.PI
  const point=new Vector3(),local=new Vector3(),portrait=new Matrix4(),propMatrix=new Matrix4()
  const range=new Vector3()
  const stride=.015
  const score=(key,v,data)=>{
    if(values[key]===undefined||values[key][0]>v)values[key]=[v,...data]
  }
  for(const style of styles){
    const opts={...defaults(),style,side:seat,speed:'normal',zoomMoves:false,autoZoom:false,antics:true}
    const turn=setup(opts,actor,1),id=turn.result.piece.id
    let {from,to}=turn.result.move
    let pos=turn.before
    if(packed){
      from=27
      to=from+Number(packed)
      const others=createPosition().board.filter(p=>p&&p.role!=='p'&&p.id!==id)
      const board=new Array(64).fill(null)
      board[from]=turn.result.piece
      for(const sq of [from,to])for(const d of [1,-1,8,-8,7,-7,9,-9]){
        if(board[sq+d]||sq+d===to)continue
        board[sq+d]=others.pop()
      }
      pos={...pos,board}
    }
    const distance=center(from).distanceTo(center(to))
    show.clear(pos,opts,photo?new Map([[id,portraitData]]):new Map())
    stage.orient(view,playAngle(style))
    const model=stage.actors.get(id).model
    let cameo
    model.head.traverse(o=>{if(o instanceof Cameo)cameo=o})
    if(photo&&!cameo)throw Error('missing portrait')
    stage.arrange()
    const around=[]
    for(const {model:other} of stage.actors.values()){
      if(other===model||other.root.position.distanceTo(center(from))>2.1)continue
      other.root.updateMatrixWorld(true)
      const radii=new Float32Array(132),sections=new Float32Array(132*32),pos=other.root.position
      other.root.traverseVisible(m=>{
        if(!(m instanceof Mesh))return
        const pts=m.geometry.attributes.position
        for(let j=0;j<pts.count;j++){
          const {x,y,z}=range.fromBufferAttribute(pts,j).applyMatrix4(m.matrixWorld).sub(pos)
          const r=Math.sqrt(x*x+z*z)
          for(let k=-2;k<=2;k++){
            const i=Math.floor(y/stride)+k
            if(r>radii[i])radii[i]=r
            const a=Math.round(Math.atan2(x,z)*16/Math.PI)
            for(let j=-1;j<=1;j++){
              const sector=i*32+((a+j+32)%32)
              if(r>sections[sector])sections[sector]=r
            }
          }
        }
      })
      around.push({radii,sections,pos,role:other.piece.role})
    }
    for(const seed of seeds)for(const variant of variants)for(let i=1;i<scan;i++){
      const mark=i/scan, t=gestureCue(seed,mark),spec={role:'k',variant,seed,distance}
      const pose=sampleMove(spec,t),frame=path(pose,from,to,view,entrance(t))
      stage.arrange(undefined,m=>m===model?frame:undefined,{spec,t,lead:id})
      stage.props.root.updateMatrixWorld(true)
      if(cameo)portrait.copy(cameo.matrixWorld).invert()
      let prop
      stage.props.root.traverseVisible(m=>{if(m instanceof Mesh)prop=m})
      const active=stage.props.root.getObjectByName(variant===2?'Bronze':'Handle')
      if(prop&&active)propMatrix.copy(active.matrixWorld).invert()
      if(variant===7&&prop&&mark>=.621&&mark<=.755) {
        const dial=stage.props.root.getObjectByName('Needle')
        const side=mirror(seed)
        const tip=stage.actors.get(id).model.handAnchor(-side)
        const q=new Vector3(0,.143-(Number.isInteger(distance)?0:.104*beat(mark,.221,.332,.626,.741)),.071).applyMatrix4(dial.matrixWorld)
        const pts=tip.geometry.attributes.position
        let d=Infinity
        for(let j=0;j<pts.count;j++)d=Math.min(d,q.distanceTo(point.fromBufferAttribute(pts,j).applyMatrix4(tip.matrixWorld)))
        score(variant+' catch',.032-d,[style,seed,mark.toFixed(3)])
      }
      const check=(mesh,name)=>{
        if(!mesh.visible)return
        const pts=mesh.geometry.attributes.position
        let nearPoint,collision, floor=Infinity,print=Infinity,other=Infinity,role,grip=Infinity
        const nearPieces=around.filter(a=>a.pos.distanceTo(model.root.position)<1.37)
        for(let j=0;j<pts.count;j++){
          point.fromBufferAttribute(pts,j).applyMatrix4(mesh.matrixWorld)
          const y=point.y-center0.y
          floor=Math.min(floor,y)
          if(cameo){
            const {x,y,z}=local.copy(point).applyMatrix4(portrait)
            print=Math.min(print,Math.max(Math.sqrt(x*x+y*y)-1.057,z-.15,-z-.19))
          }
          for(const a of nearPieces){
            const dx=point.x-a.pos.x,dz=point.z-a.pos.z,r=Math.sqrt(dx*dx+dz*dz)
            const h=Math.floor(y/stride)
            if(r-.69>other)continue
            const sector=h*32+((Math.round(Math.atan2(dx,dz)*16/Math.PI)+32)%32)
            const d=r-Math.max(a.sections[sector]||0,.38*(a.radii[h]||0))
            if(d<other){other=d;role=a.role;nearPoint=point.clone();collision=a.pos}
          }
          if(prop&&name==='main'&&mark>=.185&&mark<=.804){
            const {x,y,z}=local.copy(point).applyMatrix4(propMatrix)
            const d=variant===2?Math.max(Math.hypot(y,z)-.021,Math.abs(x)-.061):
              Math.max(Math.hypot(x,z)-.044,(Math.abs(y-.838)-.155)*active.scale.y)
            grip=Math.min(grip,d)
          }
        }
        const coords=q=>q?q.clone().sub(model.root.position).toArray().map(x=>x.toFixed(3)).join('/'):'';const info=[style,seed,mark.toFixed(3),role,coords(nearPoint),coords(collision)]
        const log=(a,n)=>score(variant+' '+name+' '+a,n,info)
        log('floor',floor);log('neighbor',other);if(cameo)log('print',print)
        if(grip<Infinity)log('grip',-grip)
      }
      stage.props.root.traverseVisible(m=>m instanceof Mesh&&check(m,m.name))
      for(const s of [-1,1])check(model.handAnchor(s),s===mirror(seed)?'main':'other')
      const sleeves=model.arms?model.arms.flatMap(a=>[a.upper,a.lower,a.pin]):model.handAnchor(1).parent.children.slice(1)
      for(const o of sleeves)if(o.isMesh&&o!==model.handAnchor(1)&&o!==model.handAnchor(-1))check(o,'sleeve')
    }
  }
  return Object.entries(values).map(([k,[v,...data]])=>[k,v.toFixed(4),...data].join(' ')).join('\n')
}
const center0=center(0)
