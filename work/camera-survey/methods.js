import {Box3,Vector3,Raycaster} from 'three'
import {backRank,createPosition,legalMoves,play,parseSquare,squareName,toFen,transfer} from '../chess/index.ts'
import {appearanceKey,companyFor} from '../writers-room/cast.ts'
import {BoardInput} from '../../src/ui/input.ts'
import {center} from '../../src/art/stage.ts'
import {boardY} from '../../src/art/table.ts'

const degree=Math.PI/180
const views=[[54,0],[56,0],[58,0],[60,0],[62,0],[64,0],[66,0],[54,-15],[54,15],[58,-12],[58,12],[60,-12],[60,12],[58,-26],[58,26],[60,-6],[60,6],[62,-6],[62,6]]
const fixtures=new Map()
const add=(key,group,positions,seat=0,line='')=>{
  fixtures.set(key,{key,group,positions,seat,line,pos:positions[seat]})
}
const classic=createPosition()
add('classic','classic',[classic])
// Greedy cover of all attainable side-specific shuffled back-rank seats.
const keys=i=>{const seen=new Set();return backRank(i).map((role,file)=>{
 const key=role+(seen.has(role)?'2':'1')+file;seen.add(role);return key
})}
const available=Array.from({length:960},(_,i)=>keys(i)),remaining=new Set(available.flat())
const chosen=[0,959,607,23,411,782]
for(const i of chosen) for(const k of available[i]) remaining.delete(k)
while(remaining.size){
  const counts=available.map(arr=>arr.filter(k=>remaining.has(k)).length)
  const next=counts.indexOf(Math.max(...counts))
  chosen.push(next)
  for(const k of available[next])remaining.delete(k)
}
for(const i of chosen) {
 const p=createPosition('chess960',i)
 companyFor(p)
 add('960-'+i,'960',[p])
}
function move(pos,uci){
 const drop=uci[1]==='@',to=parseSquare(uci.slice(2,4))
 const m=legalMoves(pos).find(m=>m.to===to&&(drop?m.drop===uci[0]:m.from===parseSquare(uci.slice(0,2))))
 if(!m) throw Error('Bad fixture move '+uci+' at '+toFen(pos))
 return play(pos,m)
}
function series(name,initial,moves,stops){
 let pos=initial,line=[]
 const all=moves.split(' ')
 all.forEach((uci,i)=>{
   const step=move(pos,uci);line.push(step.san);pos=step.position
   if(stops.includes(i+1)||i===all.length-1) add(name+(i===all.length-1?'':'-'+(i+1)),'play',[pos],0,line.join(' '))
 })
}
series('spanish',classic,'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8 h2h3 c6a5 b3c2 c7c5',[5,10])
series('scandi',classic,'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8g4 h2h3 g4f3 d1f3 c7c6',[2])
series('960-play',fixtures.get('960-607').pos,'e2e4 d7d5 e4d5 c7c6 d5c6 b7c6',[3])
const bug=[createPosition('bughouse'),createPosition('bughouse',518,'B')]
add('bugA','bug',[...bug])
add('bugB','bug',[...bug],1)
const line=[]
function sequence(board,moves){
 for(const uci of moves.split(' ')){
   const step=move(bug[board],uci)
   line.push('AB'[board]+'.'+step.san)
   bug[board]=step.position
   if(step.captured)bug[1-board]=transfer(bug[1-board],step.captured)
 }
}
sequence(0,'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 f3e5 d8d4 e5f3 d4e4')
add('exchange','bug',[...bug],0,line.join(' '))
add('reserve','bug',[...bug],1,line.join(' '))
sequence(1,'p@e3 p@e6 b1c3 n@d4')
add('drops','bug',[...bug],1,line.join(' '))
sequence(1,'b@d3 g8f6')
add('packed','bug',[...bug],1,line.join(' '))
export const describe=()=>[...fixtures.values()].map(({key,group,pos,line})=>({key,group,fen:toFen(pos),actors:pos.board.filter(Boolean).length,line}))
export function begin(style,fixture,seat='w'){
 const key={standard:'classic',chess960:'960-607',bughouse:'bugA'}[fixture]||fixture
 const {positions,pos,seat:seatBoard}=fixtures.get(key)
 game.begin({...game.options,style,variant:pos.variant,index:Number(key.split('-')[1])||0,side:seat,seatBoard,
  players:'local',lineup:'four',speed:'reduced',sound:false,frequency:'off',antics:false,turnBoard:false},new Map(),positions)
}
export const orient=(a,offset,seat)=>stage.orient(((seat==='b'?180:0)+offset)*degree,a*degree,1)
export function layout(){
 const extent=s=>[s.canvas.clientWidth,s.canvas.clientHeight]
 return {main:extent(stage),partner:game.partner&&extent(game.partner.stage)}
}

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const at=(obj,x=0,y=0,z=0)=>v(x,y,z).applyMatrix4(obj.matrixWorld)
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const xy=(a,b)=>length(stage.project(a),stage.project(b))
const round=n=>Math.round(n*100)/100
const range=arr=>[Math.min(...arr),Math.max(...arr)].map(round)
const ring=(r,count)=>Array.from({length:count},(_,i)=>[Math.sin(i*2*Math.PI/count)*r,Math.cos(i*2*Math.PI/count)*r])
const badgeSamples=[[0,0],...ring(.09,8)]
const jitter=ring(6,8)
const actors=()=>[...stage.actors.values()]
const projectedBounds=(box)=>{
 const xs=[],ys=[]
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    const p=stage.project(v(x,y,z));xs.push(p.x);ys.push(p.y)
 }
 return [Math.min(...xs),stage.width-Math.max(...xs),Math.min(...ys),stage.height-Math.max(...ys)]
}
function pose(angle,offset,seat,t){
 orient(angle,offset,seat)
 stage.reduced=t===undefined
 stage.arrange(t)
 for(const {model} of actors()) model.root.updateMatrixWorld(true)
}
const margin=(p,a,b)=>Math.abs((p.x-a.x)*(b.y-a.y)-(p.y-a.y)*(b.x-a.x))/length(a,b)
function projection(){
 const inscribed=[],xPitch=[],yPitch=[],size=[],vertical=[],depth=[],clearance=[],edge=[]
 const floor=(x,z)=>stage.project(v(x,boardY,z))
 for(let sq=0;sq<64;sq++){
  const c=center(sq)
  const {x,z}=c,clip=stage.where(sq)
  const corners=[floor(x-.5,z-.5),floor(x+.5,z-.5),floor(x+.5,z+.5),floor(x-.5,z+.5)]
  inscribed.push(2*Math.min(...corners.map((p,i)=>margin(clip,p,corners[(i+1)%4]))))
  xPitch.push(length(floor(x-.5,z),floor(x+.5,z)))
  yPitch.push(length(floor(x,z-.5),floor(x,z+.5)))
  depth.push(length(clip,stage.where(sq,1)))
  for(const {x,y} of corners)edge.push(x,y,stage.width-x,stage.height-y)
 }
 stage.table.root.updateMatrixWorld(true)
 const table=[]
 stage.table.root.traverseVisible(m=>{
   if(!m.isMesh) return
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   table.push(...projectedBounds(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)))
 })
 for(const {model:m} of actors()){
   m.root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    clearance.push(...projectedBounds(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)))
   })
   if(m.medallion){
     const medal=m.medallion
     size.push(xy(at(medal,-.135),at(medal,.135)))
     vertical.push(xy(at(medal,0,-.135),at(medal,0,.135)))
   }
 }
 return {inscribed:range(inscribed),file:range(xPitch),rank:range(yPitch),lift:range(depth),
   badge:size.length?range(size):null,badgeHeight:size.length?range(vertical):null,
   squaresMin:round(Math.min(...edge)),tableAabbMin:round(Math.min(...table)),actorAabbMin:round(Math.min(...clearance))}
}
// Cull behind-target or off-ray bounding boxes, then use Three's exact mesh raycast on survivors.
const probe=new Raycaster(),near=v(),test=v()
function occlusion(){
 const meshes=actors().map(({model,square})=>{
   const bounds=new Box3(),parts=[]
   model.root.traverseVisible(part=>{
     if(!part.isMesh)return
     if(!part.geometry.boundingBox)part.geometry.computeBoundingBox()
     const box=part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld)
     bounds.union(box);parts.push({box,part})
   })
   return {bounds,parts,square,model}
 })
 const camera=stage.camera.position
 const before=(box,d2)=>probe.ray.intersectBox(box,near)&&camera.distanceToSquared(near)<d2
 return (sq,point,medal=false)=>{
   const distance=point.distanceTo(camera)-1e-5
   probe.far=distance
   probe.set(camera,test.subVectors(point,camera).normalize())
   const d2=distance*distance
   let hit=null
   for(const {model,square,parts,bounds} of meshes){
     if((sq===square&&!medal)||!before(bounds,d2))continue
     for(const {part,box} of parts){
       if(part===model.medallion&&sq===square||!before(box,d2))continue
       const closest=probe.intersectObject(part,false)[0]
       if(closest&&closest.distance<probe.far){
         hit=square;probe.far=closest.distance
       }
     }
   }
   return hit
 }
}
function read(pos){
 const blocked=occlusion(),home={home:pos},input={stage,action:{destination:()=>false,match:()=>home}}
 const cast=[]
 const tap=(p,square,stress=false)=>{
   const {x,y}=stage.project(p)
   const pick=(dx=0,dy=0)=>BoardInput.prototype.resolve.call(input,x+dx,y+dy)
   const hit=pick()
   const missed=stress?jitter.filter(([a,b])=>pick(a,b)!==square).length:undefined
   return [hit===square?null:hit,missed]
 }
 for(const {model:m,square:s} of actors()){
   const foot=at(m.root),head=at(m.head),chest=at(m.root,0,.34,0),med=m.medallion
   const role=m.piece.role, stats={s,role,c:m.piece.color}
   stats.head=blocked(s,head)
   stats.chest=blocked(s,chest)
   stats.base=blocked(s,at(m.root,0,.12,0))
   stats.headTap=tap(head,s)
   stats.baseTap=tap(foot,s)
   stats.bodyTap=tap(chest,s,true)
   if(med){
     const rays=badgeSamples.map(([x,y])=>blocked(s,at(med,x,y),true))
     stats.center=rays[0]
     stats.cross=rays.filter(i=>i!=null&&s!==i).length
     stats.self=rays.filter(i=>s===i).length
     stats.medalTap=tap(at(med),s,true)
     const eyes=[-.052,.052].map(x=>at(m.head,x,0,.139))
     stats.eyes=eyes.filter(p=>blocked(s,p)!=null).length
     stats.faceTap=tap(at(m.head,0,0,.139),s,true)
   }
   cast.push(stats)
 }
 return cast
}
export function run(task,style,layout){
 const data=[]
 const dims=[stage.width,stage.height]
 stage.setStyle(style)
 const pickLayout=(pos,width)=>layout.find(l=>l.variant===pos.variant&&l.width===width)
 const smoke=task==='smoke',idle=task==='idle',projectionOnly=task==='projection'
 const keys=smoke?['classic','960-607','packed']:idle?['classic','960-607','spanish','packed']:projectionOnly?['classic','packed']:Array.from(fixtures.keys())
 const subset=idle?views.filter(([a,o])=>!o&&[54,60,62,64].includes(a)):smoke?[[54,0],[60,0],[62,0],[58,-12]]:views
 for(const key of keys){
  const {pos,group}=fixtures.get(key)
  stage.sync(pos,new Map())
  for(const width of projectionOnly?[320,390,844,1366]:[390]){
   ;[stage.width,stage.height]=pickLayout(pos,width).main
   for(const seat of ['w','b'])for(const [a,o] of subset)for(const t of idle?[0,3.7,9.2,15.5]:[undefined]){
    pose(a,o,seat,t)
    const row={key,group,width,seat,a,o,t}
    if(projectionOnly)Object.assign(row,projection())
    else row.cast=read(pos)
    data.push(row)
   }
  }
 }
 ;[stage.width,stage.height]=dims
 stage.reduced=true
 return data
}

import {targets} from '../../src/game/match.ts'
// Exact vertex check of the closest hat, robe or other visible mesh, after conservative culling.
function edgeMargin(){
 let best=Infinity,sq
 const point=v()
 for(const {square,model} of actors()) model.root.traverseVisible(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   const box=g.boundingBox.clone().applyMatrix4(m.matrixWorld)
   if(Math.min(...projectedBounds(box))>=best)return
   const position=g.attributes.position
   for(let i=0;i<position.count;i++){
     const p=point.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld).project(stage.camera)
     const edge=Math.min((1-Math.abs(p.x))*stage.width/2,(1-Math.abs(p.y))*stage.height/2)
     if(edge<best){best=edge;sq=square}
   }
 })
 return {edge:round(best),near:squareName(sq)}
}
function checkTaps(pos){
 const home={home:pos},action={destination:()=>false,match:()=>home}
 const result={}
 function test(key,sq,{x,y}){
   const target=result[key]??={n:0,miss:0,jitter:0}
   const fails=(u=0,v=0)=>BoardInput.prototype.resolve.call({stage,action},x+u,y+v)!==sq
   target.n++;target.miss+=Number(fails())
   for(const [u,v] of jitter)target.jitter+=Number(fails(u,v))
 }
 for(const {model:m,square:s} of actors()) {
   if(m.piece.color!==pos.turn)continue
   test('chest',s,stage.project(at(m.root,0,.34,0)))
   if(m.medallion){
      test('face',s,stage.project(at(m.head,0,0,.139)))
      test('medal',s,stage.project(at(m.medallion)))
   }
 }
 const selection=new Map()
 for(const move of legalMoves(pos)){
   const key=move.drop??move.from
   if(!selection.has(key))selection.set(key,[])
   selection.get(key).push(move)
 }
 for(const moves of selection.values()){
   const legal=targets(moves)
   action.destination=s=>legal.has(s)
   for(const sq of legal.keys())test(moves[0].drop?'drop':'move',sq,stage.where(sq))
 }
 return result
}
export function extra(style,layout){
 const rows=[],dims=[stage.width,stage.height]
 stage.setStyle(style)
 const selected=['classic','960-607','spanish','scandi','drops','packed']
 for(const {pos,key,group} of fixtures.values()){
    stage.sync(pos,new Map())
    for(const seat of ['w','b'])for(const [a,o] of [[54,0],[60,0],[62,0],[64,0],[60,-12],[58,26]]){
      ;[stage.width,stage.height]=layout.find(l=>l.variant===pos.variant&&l.width===844).main
      pose(a,o,seat)
      const row={key,group,seat,a,o,...edgeMargin()}
      if(selected.includes(key)&&style==='medieval'){
        row.sizes=[]
        for(const l of layout.filter(l=>l.variant===pos.variant)){
          ;[stage.width,stage.height]=l.main
          orient(a,o,seat)
          row.sizes.push({width:l.width,...checkTaps(pos)})
        }
      }
      rows.push(row)
    }
 }
 ;[stage.width,stage.height]=dims
 return rows
}

// At rest a performer's pose depends only on square, classic cast seat and camera.
// Freeze one instance per attainable placement, then test the set of possible
// blockers for each ray against the 32 cast IDs actually present in each opening.
export function exhaustive(style){
 stage.setStyle(style)
 const rows=[],signature=(s,p)=>s+'/'+appearanceKey(p)
 const starts=Array.from({length:960},(_,i)=>{
   const p=createPosition('chess960',i)
   companyFor(p)
   return new Set(p.board.flatMap((m,s)=>m?[signature(s,m)]:[]))
 })
 for(const seat of ['w','b'])for(const a of [54,60,62,63,64,66]){
   const catalog=new Map()
   for(const {group,pos} of fixtures.values())if(group==='960'){
     stage.sync(pos,new Map());pose(a,0,seat)
     for(const {model:m,square:s} of actors()){
       const id=signature(s,m.piece)
       if(catalog.has(id))continue
       const bounds=new Box3(),parts=[]
       m.root.traverseVisible(obj=>{
         if(!obj.isMesh)return
         if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
         const part=obj.clone(false)
         part.matrixWorld.copy(obj.matrixWorld)
         const box=obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld)
         bounds.union(box);parts.push({part,box,isMedal:obj===m.medallion})
       })
       catalog.set(id,{bounds,parts,s,medal:badgeSamples.map(([x,y])=>at(m.medallion,x,y))})
     }
   }
   const camera=stage.camera.position
   for(const [id,source] of catalog){
      source.possible=source.medal.map(point=>{
        probe.far=point.distanceTo(camera)-1e-5
        probe.set(camera,test.subVectors(point,camera).normalize())
        const has=box=>probe.ray.intersectBox(box,near)&&camera.distanceTo(near)<probe.far
        const overlaps=[]
        for(const [other,blocker] of catalog){
          if(other!==id&&blocker.s===source.s||!has(blocker.bounds))continue
          if(blocker.parts.some(({part,box,isMedal})=>!(other===id&&isMedal)&&has(box)&&probe.intersectObject(part,false)[0]))overlaps.push(other)
        }
        return overlaps
      })
   }
   starts.forEach((ids,i)=>{
     let centers=0,partial=0,points=0
     for(const id of ids){
       const probes=catalog.get(id).possible.map(list=>list.some(key=>ids.has(key)))
       centers+=Number(probes[0]);partial+=Number(probes.some(Boolean));points+=probes.filter(Boolean).length
     }
     rows.push({seat,a,i,centers,partial,points})
   })
 }
 return rows
}

export function detail(style,layout){
 const rows=[],dims=[stage.width,stage.height]
 stage.setStyle(style)
 stage.table.root.updateMatrixWorld(true)
 for(const {pos,key} of fixtures.values()){
   stage.sync(pos,new Map())
   const home={home:pos},input={stage,action:{destination:()=>false,match:()=>home}}
   for(const seat of ['w','b'])for(const a of [54,58,60,64]){
      ;[stage.width,stage.height]=layout.find(l=>l.variant===pos.variant&&l.width===390).main
      pose(a,0,seat)
      const row={key,seat,a,heads:[],n:0,miss:0,jitter:0}
      for(const {model:m,square:s} of actors()){
        if(m.piece.color!==pos.turn) continue
        const {x,y}=stage.project(at(m.head))
        const miss=(dx=0,dy=0)=>BoardInput.prototype.resolve.call(input,x+dx,y+dy)!==s
        row.n++;row.miss+=Number(miss())
        row.jitter+=jitter.filter(([dx,dy])=>miss(dx,dy)).length
      }
      if(key==='classic'||key==='packed'){
        for(const {model:m,square:s} of actors()){
          let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
          const p=v()
          m.head.traverseVisible(part=>{
            if(!part.isMesh)return
            const attr=part.geometry.attributes.position
            for(let i=0;i<attr.count;i++){
              p.fromBufferAttribute(attr,i).applyMatrix4(part.matrixWorld).project(stage.camera)
              left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y)
            }
          })
          row.heads.push({s,role:m.piece.role,w:round((right-left)*stage.width/2),h:round((bottom-top)*stage.height/2)})
        }
        row.margins=[]
        for(const l of layout.filter(l=>l.variant===pos.variant)){
          ;[stage.width,stage.height]=l.main;orient(a,0,seat)
          stage.table.root.updateMatrixWorld(true)
          let edge=Infinity
          const p=v()
          stage.table.root.traverseVisible(part=>{
            if(!part.isMesh)return
            const attr=part.geometry.attributes.position
            for(let i=0;i<attr.count;i++){
              p.fromBufferAttribute(attr,i).applyMatrix4(part.matrixWorld).project(stage.camera)
              edge=Math.min(edge,(1-Math.abs(p.x))*stage.width/2,(1-Math.abs(p.y))*stage.height/2)
            }
          })
          row.margins.push({width:l.width,edge:round(edge),actor:edgeMargin().edge})
        }
      }
      rows.push(row)
   }
 }
 ;[stage.width,stage.height]=dims
 return rows
}
