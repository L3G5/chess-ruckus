import { Show,entrance,path } from '/src/art/show.ts'
import { Match } from '/src/game/match.ts'
import { defaults } from '/src/game/options.ts'
import { center,playAngle } from '/src/art/stage.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue, mirror } from '/work/choreography/motion.ts'
import { Theatre } from '/src/library/theatre.ts'
import { catalogue } from '/src/library/catalogue.ts'
import { createPosition } from '/work/chess/index.ts'

const canvas=document.querySelector('canvas')
const show=new Show(canvas,{move(){},stop(){}}), stage=show.stage
const sizes={detail:[264,244,264,244],zoom:[390,400,260,260],phone:[390,400,119,113],wide:[680,620,158,140],
  full:[390,400,390,400],theatre:[590,388,366,241],library:[346,195,346,195]}
const beats={5:[.132,.256,.365,.476,.567,.658,.792],10:[.117,.213,.393,.507,.566,.626,.791]}
const square=s=>s.charCodeAt(0)-97+8*(Number(s[1])-1)
function setup(opts,actor,seed){
  const game=new Match(opts)
  for(const item of ['e2e4','e7e5','e1e2','e8e7']){
    const move=game.legal.find(m=>m.from===square(item)&&m.to===square(item.slice(2)))
    if(!move)throw Error('illegal '+item)
    game.push(0,move,seed)
    if(game.turns.at(-1).result.piece.color===actor&&game.turns.at(-1).result.piece.role==='k')return game.turns.at(-1)
  }
  throw Error('no king')
}
const portraitData='data:image/svg+xml,'+encodeURIComponent('<svg width="160" height="160" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="160" fill="#385eb5"/><path d="M40 50v25 M120 50v25 M48 110 Q80 145 112 110" stroke="white" stroke-width="15" fill="none"/></svg>')
export async function frames({mode,seed,seat,actor,styles,variants,times,angle,photo}){
  const [w,h,tw,th]=sizes[mode],sheet=document.createElement('canvas')
  sheet.width=tw*(times??beats[5]).length;sheet.height=th*styles.length*variants.length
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
    const position=mode==='detail'?{board:turn.before.board.map((p,i)=>i===turn.result.move.from?p:null)}:turn.before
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
    const state=()=>{const out=[];stage.props.root.traverseVisible(o=>{if(o.isMesh)out.push(... o.matrixWorld.elements,...(o.morphTargetInfluences??[]))});return JSON.stringify(out)}
    let replay
    for(const [col,mark] of (times??beats[variant]).entries()){
      const t=gestureCue(seed,mark)
      if(library)theatre.draw(t)
      else if(mode==='detail'){
        const pose=sampleMove(show.motion.spec,t),at=center(27)
        const spot=at.clone();spot.y+=(variant===5?.722+pose.lift*.52:1.02)
        stage.closeup(spot,variant===5?2.05:2.76,angle??.345,0)
        stage.draw(0,()=>({pose,at,bearing:0,reveal:entrance(t)}),{spec:show.motion.spec,t,lead:id},true)
      }else show.tick(t*duration)
      if(mark>.2&&mark<.79&&state()==='[]')throw Error('missing prop')
      if(library){
        const point=new Vector3()
        stage.props.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const points=m.geometry.attributes.position
          for(let k=0;k<points.count;k++){
            const {x,y}=m.getVertexPosition(k,point).applyMatrix4(m.matrixWorld).project(stage.camera)
            const edge=Math.min(1-Math.abs(x),1-Math.abs(y))

            stats.edge=Math.min(stats.edge??1,edge)
          }
        })
      }
      if(!col)replay=state()
      let sx=0,sy=0,sw=w,sh=h
      if(library){sw=w; sx=0}
      else if(!['detail','full','zoom'].includes(mode)){
        const at=stage.actors.get(id).model.root.position.clone()
        at.y+=.87
        const loc=stage.project(at)
        sx=Math.round(loc.x-tw/2);sy=Math.round(loc.y-th/2);sw=tw;sh=th
      }
      const x=tw*col,y=th*row
      ctx.drawImage(canvas,sx,sy,sw,sh,x,y,tw,th)
      ctx.fillStyle='#241920';ctx.fillRect(x,y,tw,1);ctx.fillRect(x,y,1,th)
      if(mode==='detail'){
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
import { Cameo } from '/src/art/cameo.ts'

import {sampleIdle} from '/work/choreography/reactions.ts'

// Three views of the resting figures, with conservative triangle extents
// in each cell. Check the projected moving vertices against all three.
function body(roots,base) {
  const pitch=120, n=154,h=272,k=n*h
  const cells=new Float32Array(6*k).fill(-2)
  const point=new Vector3(),inv=new Matrix4().copy(base.matrixWorld).invert()
  const bx=x=>Math.floor(x*pitch)+n/2, by=y=>Math.floor(y*pitch)+72
  for(const root of roots)root.traverseVisible(m=>{
    if(!m.isMesh)return
    const mat=inv.clone().multiply(m.matrixWorld)
    const attr=m.geometry.attributes.position,ids=m.geometry.index?.array
    const xyz=Array.from({length:attr.count},(_,i)=>point.fromBufferAttribute(attr,i).applyMatrix4(mat).toArray())
    function write(l,r,b,t,offset,mi,ma) {
      for(let j=b;j<=t;j++){
        const end=offset+j*n+r
        for(let i=offset+j*n+l;i<=end;i++){
          if(cells[i]<ma)cells[i]=ma
          if(cells[i+k]<-mi)cells[i+k]=-mi
        }
      }
    }
    for(let i=0;i<(ids?.length??xyz.length);i+=3){
      const a=xyz[ids?ids[i]:i],b=xyz[ids?ids[i+1]:i+1],c=xyz[ids?ids[i+2]:i+2]
      const xl=Math.min(a[0],b[0],c[0]),xr=Math.max(a[0],b[0],c[0])
      const yl=Math.min(a[1],b[1],c[1]),yr=Math.max(a[1],b[1],c[1])
      const zl=Math.min(a[2],b[2],c[2]),zr=Math.max(a[2],b[2],c[2])
      write(bx(zl),bx(zr),by(yl),by(yr),0,xl,xr)
      write(bx(xl),bx(xr),by(yl),by(yr),k*2,zl,zr)
      write(bx(xl),bx(xr),bx(zl),bx(zr),k*4,yl,yr)
    }
  })
  return {
    update(){inv.copy(base.matrixWorld).invert()},
    gap(v){
      const {x,y,z}=point.copy(v).applyMatrix4(inv)
      const xi=bx(x),yi=by(y),zi=bx(z)
      if(xi<0||yi<0||zi<0||xi>=n||yi>=h||zi>=n)return 1
      const u=zi+yi*n,q=xi+yi*n+k*2,p=xi+zi*n+k*4
      return Math.max(x-cells[u],-x-cells[u+k],z-cells[q],-z-cells[q+k],y-cells[p],-y-cells[p+k])
    }
  }
}
export function inspect({packed,seat,actor,styles,seeds,scan,photo,variants}){
  const stats={},point=new Vector3(),photoLocal=new Vector3(),inv=new Matrix4(),palm=new Vector3()
  const view=seat==='w'?0:Math.PI, floor=center(0).y
  let n=0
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
    stage.arrange(undefined,m=>({pose:sampleIdle(m.piece.role,m.seed,3.2),at:center(stage.actors.get(m.piece.id).square)}))
    const near=[]
    for(const {model:other,square} of stage.actors.values()) {
      other.root.updateMatrixWorld(true)
      if(other===model||other.root.position.distanceTo(center(from))>2.6)continue
      near.push({...body([other.root],other.root),pos:other.root.position,tag:other.piece.role+square})
    }
    const base=body(model.shell.children.slice(0,model.dress?3:style==='court'?2:1),model.shell)
    const head=body(model.head.children,model.head)
    for(const seed of seeds)for(const variant of variants)for(let i=1;i<scan;i++){
      const mark=i/scan, t=gestureCue(seed,mark),spec={role:'k',variant,seed,distance}
      const pose=sampleMove(spec,t),frame=path(pose,from,to,view,entrance(t))
      stage.arrange(undefined,m=>m===model?frame:undefined,{spec,t,lead:id})
      stage.props.root.updateMatrixWorld(true)
      head.update();base.update()
      if(cameo)inv.copy(cameo.matrixWorld).invert()
      const s=mirror(seed)
      const hand=model.handAnchor(s)
      hand.getWorldPosition(palm)
      n++
      const check=(m,limb='')=>{
        if(!m.visible)return
        const tag=m.name||limb
        const log=(key,v,other='')=>{
          const name=variant+' '+key
          if(!stats[name]||stats[name][0]>v)stats[name]=[v,style,seed,mark.toFixed(3),tag,other]
        }
        let baseGap=1,headGap=1,print=1,other=1,otherName='',min=2
        const pts=m.geometry.attributes.position
        for(let j=0;j<pts.count;j++){
          m.getVertexPosition(j,point).applyMatrix4(m.matrixWorld)
          min=Math.min(min,point.y-floor)
          if(cameo){
            const {x,y,z}=photoLocal.copy(point).applyMatrix4(inv)
            print=Math.min(print,Math.max(Math.sqrt(x*x+y*y)-1.057,z-.15,-z-.19))
          }
          if(!limb){
            baseGap=Math.min(baseGap,base.gap(point))
            headGap=Math.min(headGap,head.gap(point))
          }
          if(point.y>1.61)continue
          for(const a of near){
            if(Math.abs(a.pos.x-point.x)>.6||Math.abs(a.pos.z-point.z)>.6)continue
            const d=a.gap(point)
            if(d<other){other=d;otherName=a.tag}
          }
        }
        if(!limb){
          log('board',min);log('head',headGap);log('plinth',baseGap)
          if((m.name==='Valenok'||m.name==='Crook')&&mark>.164&&mark<.829) {
            const anchor=m.getWorldPosition(new Vector3())
            log('hold',-palm.distanceTo(anchor))
          }
        }
        if(cameo)log('print',print)
        log(limb?'hand':'neighbor',other,otherName)
      }
      stage.props.root.traverseVisible(o=>{if(o instanceof Mesh)check(o)})
      check(hand,'main');check(model.handAnchor(-s),'free')
    }
  }
  return n+' frames\n'+Object.entries(stats).map(([k,[v,...a]])=>k+' '+v.toFixed(4)+' '+a.join(' ')).join('\n')
}

export function lens({styles,seeds,variants,steps,photo}){
  const results={}
  const render=stage.renderArranged
  stage.renderArranged=()=>{}
  const photos=new Map()
  if(photo)for(const p of createPosition().board)if(p?.role==='k')photos.set(p.id,portraitData)
  const theatre=new Theatre(stage,'court',[createPosition()],photos)
  const point=new Vector3(),mat=new Matrix4(),view=new Matrix4()
  for(const mode of ['theatre','library']) {
    const [w,h]=sizes[mode]
    canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
    for(const variant of variants)for(const style of styles)for(const seed of seeds){
      theatre.load(catalogue().find(c=>c.id==='k'+variant),style,seed)
      theatre.enlarge(mode==='theatre')
      for(let i=0;i<=steps;i++){
        const mark=i/steps,t=gestureCue(seed,mark)
        theatre.draw(t)
        stage.props.root.updateMatrixWorld(true)
        view.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
        stage.props.root.traverseVisible(m=>{
          if(!m.isMesh)return
          mat.multiplyMatrices(view,m.matrixWorld)
          let margin=1,ypos
          for(let j=0;j<m.geometry.attributes.position.count;j++){
            const {x,y}=m.getVertexPosition(j,point).applyMatrix4(mat)
            const edge=1-Math.max(Math.abs(x),Math.abs(y))
            if(edge<margin){margin=edge;ypos=y}
          }
          const k=variant+' '+mode
          if(!results[k]||results[k][0]>margin)results[k]=[margin,style,seed,mark,m.name,ypos]
        })
      }
    }
  }
  stage.renderArranged=render
  theatre.dispose()
  return results
}
