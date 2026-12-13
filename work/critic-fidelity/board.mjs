export async function board({p,begin,move,snap,fit}){
 for(const [width,height,style] of [[390,844,'medieval'],[390,844,'modern'],[1366,768,'court'],[1366,768,'modern']]){
   await fit(width,height)
   await begin(style,{speed:'reduced',frequency:'off'})
   await move('b1','c3',1)
   await move('g8','f6',2)
   await move('c3','d5',3)
   await move('a7','a6',4)
   console.log(await p.evaluate(()=>{
     game.apply({...game.options,speed:'normal',frequency:'often'},game.photos)
     game.director.random=()=>0
     Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
     game.perform(0,game.match.legal.find(m=>m.from===35&&m.to===45),48)
     const {start,duration,spec}=game.main.motion
     window.freeze=t=>{
       game.time=start+duration*t
       game.main.tick(game.time)
       game.voice.tick(game.time)
     }
     return spec
   }))
   for(const t of [.4226546287536621,.5617032051086426]){
     await p.evaluate(t=>freeze(t),t)
     await snap('live-'+width+'-'+style+'-'+Math.round(t*1000))
   }
   await p.evaluate(()=>{delete game.paused})
   await p.waitForFunction(()=>!game.main.busy)
   await snap('check-'+width+'-'+style)
 }
}
