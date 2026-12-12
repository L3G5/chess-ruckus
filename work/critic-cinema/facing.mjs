import {start,save,image,styles} from './harness.mjs'
import {readFileSync} from 'node:fs'
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
const cases=[['qq',1],['qb',3],['qr',15],['kn',4],['qr',0]]
const picks=cases.map(([id,index])=>({id,...positions[id][index]}))
const patch={name:'critic-cinema-facing',enforce:'pre',transform(code,id){
 if(id.endsWith('/work/ru-props/helpers.ts')){
   const lines='if(window.criticCamera) return window.criticCamera.poseView?.yaw??window.criticCamera.heading'
   return code.replace('export function house(a: PropFrame, b: PropFrame) {','$&\n  '+lines)
 }
}}
await start(async p=>{
 const logs=[]
 await p.evaluate(async()=>window.masks=await import('/work/critic-cinema/prototype.js'))
 for(const style of styles){
   const {data,info}=await p.evaluate(({picks,style})=>{
     setup(style)
     const strip=sheet(picks.length,4,game.main.canvas,354)
     const info=[]
     for(const [i,item] of picks.entries()){
       const before=rules.fromFen(item.fen)
       const result=rules.play(before,{from:item.from,to:item.to})
       const m=game.main
       m.clear(before,game.options,new Map())
       const duration=m.move({before,result,interlude:true,seed:42,board:0},null,0)
       for(const [k,t] of [.37,.53].entries()){
         for(const [j,after] of [false,true].entries()){
           window.criticCamera=after?stage:null
           m.tick(t*duration)
           const prop=stage.props.live.pair.children[0]
           const cos=Math.cos(prop.rotation.y-stage.heading)
           const metrics=masks.measure(stage,stage.props.live.pair)
           m.invalidate();m.tick(t*duration)
           strip.put(i,2*k+j,[item.id,item.move,t,after?'facing viewer':'original',cos.toFixed(2)].join('  '))
           info.push({id:item.id,style,move:item.move,fen:item.fen,t,after,cos,...metrics})
         }
       }
     }
     return {data:strip.get(),info}
   },{picks,style})
   logs.push(...info);save('facing.json',logs);image('reverse-'+style,data)
   console.log(style)
 }
}, {},[patch])
