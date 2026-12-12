import {start,save} from './harness.mjs'
import {readFileSync} from 'node:fs'
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
const picks=['qq','qb','qr','kn'].flatMap(id=>positions[id].map(pos=>({id,...pos})))
// In-memory trial. Wire the very same heading as the cast uses to the four
// scenery parts, preserving the prior fallback for out-of-game pose samplers.
const patch={name:'critic-cinema-props',enforce:'pre',transform(code,id){
 if(id.endsWith('/src/art/stage.ts'))return code.replace('this.style,business.victim===model.piece.id)','this.style,business.victim===model.piece.id,facing)')
 if(id.endsWith('/work/props/index.ts'))return code
  .replace('style:SetStyle,victim=false)', 'style:SetStyle,victim=false,facing?:number)')
  .replace('slot.cue.set(actor,','slot.cue.facing=facing\n    slot.cue.set(actor,')
 if(id.endsWith('/work/props/frame.ts'))return code.replace('export class PropFrame {','export class PropFrame {\n  facing?:number')
 if(id.endsWith('/work/ru-props/helpers.ts'))return code.replace('return Math.atan2(b.foot.x-a.foot.x,','return (window.criticOff?undefined:a.facing) ?? Math.atan2(b.foot.x-a.foot.x,')
}}
await start(async p=>{
 const result=await p.evaluate(picks=>{
   const log=[]
   setup('court')
   const render=stage.renderArranged
   stage.renderArranged=()=>{} // sample actual angles without rasterizing 972 frames
   for(const seat of [0,Math.PI]){
     for(const item of picks){
       const before=rules.fromFen(item.fen)
       const result=rules.play(before,{from:item.from,to:item.to})
       const m=game.main
       stage.orient(seat)
       m.clear(before,game.options,new Map())
       const duration=m.move({before,result,interlude:true,seed:42,board:0},null,0)
       for(const t of [.37,.43,.53]){
         const cos=[]
         for(const off of [true,false]){
           window.criticOff=off
           m.tick(t*duration)
           const prop=stage.props.live.pair.children[0]
           if(prop.visible)cos.push(Math.cos(prop.rotation.y-stage.heading))
         }
         if(cos.length===2)log.push({seat,id:item.id,move:item.move,t,before:cos[0],after:cos[1]})
       }
     }
   }
   stage.renderArranged=render
   setup('court')
   game.menu.rehearse()
   const lib=game.menu.library
   const orbit=[]
   for(const id of ['qq','qb','qr','kn']){
      lib.load(lib.clips.find(c=>c.id===id[0]+'x'+id[1]+'-story'),undefined,42,false,0)
      lib.pause(); lib.seek(.43)
      const screen=lib.theatre.stage
      const obj=screen.props.live.pair.children[0]
      const initial=obj.rotation.y
      lib.theatre.orbit(1.42,0,1)
      orbit.push({id,initial,after:obj.rotation.y,changed:Math.abs(obj.rotation.y-initial)>1e-6})
   }
   return {log,orbit}
 },picks)
 save('confirm.json',result)
 console.log('orbit',result.orbit)
 for(const id of ['qq','qb','qr','kn']){
   const entries=result.log.filter(r=>r.id===id)
   console.log(id,entries.length,entries.filter(r=>r.before<0).length,'facing away before',entries.filter(r=>r.after<0).length,'after',Math.min(...entries.map(r=>r.after)))
 }
 if(result.log.some(r=>r.after<0)||result.orbit.some(r=>r.changed))throw Error('Orientation problem')
},{},[patch])
