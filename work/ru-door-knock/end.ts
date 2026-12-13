import {models,gap,bounds,styles,studio} from './model'
studio(()=>{
for(const style of styles)for(const busy of [false,true]){
 const {pawn,rook,draw,dispose,spec}=models(style,42,-1,busy,.6,false,process.argv.includes('--photo'))
 for(const promotion of [false,true]){
   spec.special=promotion?'promotion':undefined
   for(const replacement of promotion?['q','n','r','b'] as const:[undefined]){
    spec.promotion=replacement
    let worst=Infinity,mark=0,floor=Infinity,high=0,highMark=0
    for(let i=0;i<60;i++){
     const t=.552+i*.0038
     draw(t)
     const dist=gap(pawn.root,rook.root).dist
     if(worst>dist){worst=dist;mark=t}
     const h=bounds(rook.root)[0]
     if(h<floor)floor=h
     if(h>high&&isFinite(h)){high=h;highMark=t}
    }
    console.log(style,busy,replacement,Math.round(1000*worst),mark.toFixed(3),Math.round(1000*floor),Math.round(1000*high),highMark.toFixed(3))
   }
 }
 dispose()
}
})
