import {test,save} from './launch.mjs'
const plans=[
 [320,568,'bughouse','ru','festival',true],
 [568,320,'bughouse','ru','court',true],
 [320,568,'standard','ru','court',false],
 [320,568,'standard','ru','court',true],
 [844,390,'standard','ru','modern',true],
 [390,844,'standard','en','medieval',true],
 [1280,800,'standard','en','court',true],
 [1280,800,'standard','ru','court',false],
 [667,375,'standard','en','court',true],
 [740,360,'bughouse','en','festival',true],
 [280,600,'bughouse','ru','festival',true],
 [568,320,'standard','ru','festival',false],
 [390,844,'bughouse','en','court',false],
 [320,568,'standard','ru','medieval',false,[1.22,.51,1.75]],
 [320,568,'standard','en','court',false,[Math.PI,1.5,.66]],
 [568,320,'standard','ru','festival',true,[1.22,.51,1.75]],
 [568,320,'bughouse','ru','medieval',true,[Math.PI,1.5,.66]],
 [1280,800,'standard','ru','modern',false,[1.22,.51,1.75]],
 [1280,800,'standard','en','court',true,[Math.PI,1.5,.66]],
 [390,844,'standard','ru','festival',true,[1.22,.51,1.75]],
 [390,844,'bughouse','en','modern',false,[Math.PI,1.5,.66]],
]
const qs=[.01,.03,.05,.07,.08,.10,.125,.15,.175,.24,.32,.42,.5,.501,.57,.64,.71,.79,.875,.94,.99,1.001]
await test('sweep',async(p,out)=>{
 await p.evaluate(()=>{
   // All actors are posed by Show.tick. Skip only the final WebGL raster pass during the sweep.
   stage.renderArranged=()=>{}
   window.picks={}
   for(const [id,list] of Object.entries(positions)){
     const valid=list.map(({fen,from,to},i)=>{
       const result=rules.play(rules.fromFen(fen),{from,to})
       if(result.status.over||result.status.check)return null
       return {i,from,to}
     }).filter(Boolean)
     const far=valid.slice().sort((a,b)=>b.to-a.to)[0]
     const first=valid[0]
     const near=valid.slice().sort((a,b)=>a.to-b.to)[0]
     picks[id]=[first.i,far.i,near.i]
   }
   window.cover=(i,pt)=>{
     if(!pt)return
     const [x,y]=pt,[l,t,r,b]=i.rect
     return x>=l&&x<=r&&y>=t&&y<=b
   }
 })
 for(const [ix,[width,height,variant,lang,style,autoZoom,view]] of plans.entries()){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(ix)))continue
   await p.setViewportSize({width,height})
   const plan={opt:{variant,style,autoZoom,...(process.env.OPTIONAL?{cheeky:true,language:true}:{})},lang,view}
   await p.evaluate(async(plan)=>{
     beginTake(plan)
     if(game.partner)game.partner.stage.renderArranged=()=>{}
     await document.fonts.ready
     game.resize()
   },plan)
   const values=await p.evaluate(({plan,qs})=>{
     const cases=[]
     const b=document.getElementById('bubble')
     for(const id in picks)for(const [i,pick] of picks[id].entries()){
       const row=plan.opt.cheeky?3+i%2:i
       const {seed,t,dialogue,lines}=beginTake({...plan,id,row,pick})
       if(!dialogue)throw Error(JSON.stringify({id,pick,row,lines}))
       const item={id,row,pick,seed,hold:t.opening+t.reply-t.duration,lead:[],victim:[],miss:[],hud:[],off:[],max:0,clip:0}
       let transition
       for(const q of qs){
         const i=at(q)
         if(i.visible&&cover(i,i.lead))item.lead.push(q)
         if(i.visible&&cover(i,i.victim))item.victim.push(q)
         if(!i.visible){
           item.waitUntil=q
           if(q>=.1)throw Error('Late caption '+JSON.stringify({id,row,q,pick,plan}))
         }
         if(i.who!==lines[duration*q<t.opening?0:1][0])item.miss.push(q)
         if(i.overlaps.length&&!(item.hud.length))item.hud=i.overlaps
         if((i.rect[0]<0||i.rect[1]<0||i.rect[2]>innerWidth||i.rect[3]>innerHeight||b.scrollWidth>b.clientWidth+1)&&!item.off.length)item.off=[...i.rect,b.scrollWidth-b.clientWidth]
         item.max=Math.max(item.max,i.height)
         if(i.take)item.clip=Math.max(item.clip,(i.band<0?i.canvas[3]-i.rect[1]:i.rect[3]-i.canvas[1])-i.cap)
         if(q===.5)transition=i
         if(q===.501)item.jump=Math.round(Math.hypot(i.lead[0]-transition.lead[0],i.lead[1]-transition.lead[1]))
         if(q>.99)item.landed=i.actors.length
       }
       cases.push(item)
     }
     return cases
   },{plan,qs})
   const hits=(k,lo=0,hi=1.3)=>values.filter(v=>v[k].some(q=>q>=lo&&q<=hi)).length
   const summary={
     cases:values.length,held:values.filter(v=>v.waitUntil).length,openingHidden:hits('lead',0,.175)+hits('victim',0,.175),
     leadHidden:hits('lead',.24,.79),victimHidden:hits('victim',.24,.79),
     landingHidden:hits('lead',1),longestHold:Math.max(...values.map(v=>v.hold)),
     meanHeadsHiddenAtLanding:+(values.reduce((sum,v)=>sum+v.landed,0)/values.length).toFixed(2),
     hud:values.filter(v=>v.hud.length).length,off:values.filter(v=>v.off.length).length,
     maxHeight:Math.max(...values.map(v=>v.max)),clip:Math.max(...values.map(v=>v.clip)),jump:Math.max(...values.map(v=>v.jump)),
     miss:hits('miss')}
   console.log(ix,JSON.stringify(plans[ix]),summary)
   out[ix]={width,height,...plan,summary,values}
   save('sweep',out)
 }
})
