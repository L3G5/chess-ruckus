// Reuse the board projection and the real meshes without creating a WebGL renderer.
// Run with node --import tsx. The data stress the two back ranks from both seats.
import {PerspectiveCamera,Matrix4,Mesh} from 'three'
import {Stage,playAngle} from '../../src/art/stage.ts'
import {Show,movement} from '../../src/art/show.ts'
import {jumpWeight} from '../../src/art/jump.ts'
import {promotionAt} from '../choreography/moves.ts'
import {clockTime} from '../choreography/timing.ts'
import {styles,studio,board} from '../ru-door-knock/model.ts'
import {castleTrial} from '../russian-comedy/variant-positions.ts'
import {defaults} from '../../src/game/options.ts'
import assert from 'node:assert/strict'

const projected=new Matrix4(),vp=new Matrix4()
function upper(camera,model){
  model.root.updateMatrixWorld(true)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  let y=-Infinity
  model.root.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return
    const m=projected.multiplyMatrices(vp,mesh.matrixWorld).elements
    const a=mesh.geometry.attributes.position.array
    for(let j=0;j<a.length;j+=3){
      const top=m[1]*a[j]+m[5]*a[j+1]+m[9]*a[j+2]+m[13]
      const depth=m[3]*a[j]+m[7]*a[j+1]+m[11]*a[j+2]+m[15]
      if(top>y*depth)y=top/depth
    }
  })
  return (1-y)/2
}

const base=(style,mini=false)=>{
  const stage=Object.assign(Object.create(Stage.prototype),{style,mini,width:860,height:640,
    table:{flip(){}},camera:new PerspectiveCamera(26,1,.1,70),actors:new Map(),paint:{reset(){}}})
  const show=Object.assign(Object.create(Show.prototype),{stage,mini,canvas:{classList:{add(){}},style:{setProperty(){}}},bits:new Map(),captionBand:0,options:{...defaults(),style,speed:'normal',autoZoom:false}})
  return {stage,show}
}

function stressTurn(piece,move,captured){
  const before={variant:move.drop?'bughouse':'standard',board:board.map(()=>null)}
  if(move.from!==null)before.board[move.from]=piece
  if(captured)before.board[move.to]=captured
  const position={...before,board:before.board.slice()}
  position.board[move.to]={...piece,role:move.promotion??piece.role}
  return {board:0,before,result:{move,piece,captured,position},seed:42}
}

function* suite(color){
  const black=color==='b'
  const far=black?0:56
  const man=role=>board.find(p=>p?.role===role&&p.color===color)
  // Imagined empty destinations allow the same stress test for each role and square.
  for(const role of 'pnbrq'){
    const to=(role==='p'?(black?8:48):far)
    for(const file of [0,3,7])yield ['drop-'+role,stressTurn(man(role),{from:null,to:to+file,drop:role})]
  }
  const pawn=man('p'),newRank=black?8:-8
  for(const promotion of 'qnrb'){
    const to=far+7
    yield ['promote-'+promotion,stressTurn(pawn,{from:to+newRank,to,promotion})]
    for(const role of ['r','b','q','n']){
      const rival=board.find(p=>p&&p.role===role&&p.color!==color)
      yield ['take-'+promotion,stressTurn(pawn,{from:to+newRank-1,to,promotion,capture:to},rival)]
    }
  }
  for(const index of [518,3,74,96,291])for(const side of ['king','queen']){
    const turn=castleTrial(index,side,color).turns[0]
    if(index===518)turn.before.variant='standard'
    yield ['castle',turn]
  }
}

export function analyze({seeds=[42,43],frames=70,photo=false,mini=false,zoom=false,pick=()=>true,sets=styles}={}){
 return studio(()=>{
  const results=[]
  for(const style of sets){
    const {stage,show}=base(style,mini)
    const types=new Map()
    const get=piece=>{
      const key=piece.id+piece.role
      if(!types.has(key)){
        const figure=stage.make(piece)
        if(photo)figure.setPhoto('fixture')
        types.set(key,figure)
      }
      return types.get(key)
    }
    for(const color of ['w','b'])for(const [label,turn] of suite(color))for(const seed of seeds){
      if(!pick(label,turn,seed,style,color))continue
      const angle=color==='w'?Math.PI:0
      const {move,piece,position}=turn.result
      // A promotion travels away from the player, a drop can arrive at either end.
      stage.orient(move.castle?angle:Math.PI-angle,playAngle(style),1)
      turn.seed=seed
      const spec=movement(turn,show.options,null,!mini)
      const clip={turn,spec,start:0,duration:1000,zoom}
      const first=get(piece),second=get(position.board[move.to])
      const partner=move.castle?get(turn.before.board[move.rookFrom]):undefined
      stage.actors.clear()
      stage.actors.set(piece.id,{model:first,square:move.from??move.to})
      if(partner)stage.actors.set(partner.piece.id,{model:partner,square:move.rookFrom})
      if(zoom)clip.angle=show.planView(clip)
      const room=zoom?0:show.spaceForJump(clip)
      let clearance=1,time=0,who=''
      for(let i=1;i<frames;i++){
        const t=i/frames
        if(zoom)show.track(clip,clockTime(t,spec.slow),t)
        if(room)stage.widen(room*jumpWeight(t,!!spec.promotion))
        const facing=stage.heading
        for(const model of [t<promotionAt?first:second,partner]){
          if(!model)continue
          const {at,pose,bearing,reveal}=show.moving(model,clockTime(t,spec.slow)*clip.duration,clip)
          model.root.position.copy(at)
          model.root.position.y+=pose.lift
          const look=Math.min(stage.shotAngle*.63,.9)+(at.x*Math.sin(facing)+at.z*Math.cos(facing))*.032
          model.pose(pose,facing,look,bearing,reveal)
          const y=upper(stage.camera,model)
          if(y<clearance){clearance=y;time=t;who=model.piece.role}
        }
      }
      stage.wide()
      assert.equal(stage.view.zoom,1)
      results.push({label,style,color,seed,to:move.to,clearance,time,who,room})
    }
    for(const model of types.values())model.dispose()
  }
  return results
 })
}

if(process.argv[1]?.endsWith('/jump-clearance/measure.mjs')){
  const only=process.argv[2]??''
  const all=analyze({photo:process.env.PHOTO==='1',mini:process.env.MINI==='1',zoom:process.env.ZOOM==='1',
    pick:label=>new RegExp(only).test(label),frames:Number(process.env.FRAMES)||70})
  console.log(all.length,'cases')
  for(const label of new Set(all.map(r=>r.label))){
    const group=all.filter(r=>r.label===label).sort((a,b)=>a.clearance-b.clearance)
    const {style,color,who,time,clearance}=group[0]
    console.log(label,group.length,group.filter(r=>r.clearance<0).length,'above frame. Min %',+(clearance*100).toFixed(2),style,color,who,+time.toFixed(2))
  }
  if(all.some(r=>r.clearance<0))process.exitCode=1
}
