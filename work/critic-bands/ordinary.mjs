import {test,save} from './launch.mjs'
const plans=[
 [320,568,'bughouse','ru','festival',true],
 [568,320,'bughouse','ru','court',true],
 [320,568,'standard','ru','court',false],
 [1280,800,'standard','en','court',true],
 [390,844,'standard','en','modern',true],
 [375,667,'bughouse','en','medieval',false],
 [280,600,'standard','ru','modern',true],
]
await test('ordinary',async(p,out)=>{
 await p.evaluate(async()=>{
   stage.renderArranged=()=>{}
   window.catalogue=await import('/src/library/catalogue.ts')
   window.legal={}
   for(const [id,list] of Object.entries(positions)){
     legal[id]=list.findIndex(({fen,from,to})=>{
        const result=rules.play(rules.fromFen(fen),{from,to})
        return !result.status.over&&!result.status.check
     })
   }
   // Keep the actual director and author-selected script. Force the acceptance draw,
   // then select the target row from the director's production.
   window.rowTrial=(plan,key,row)=>{
     const opt={...defaults(),...plan.opt,language:true,cheeky:key.endsWith('flirt')}
     const clip=catalogue.availableClips(opt).find(c=>c.id===key)
     const id=clip.role+clip.partner
     const script=catalogue.scriptsFor(clip,opt)[row]
     const pick=legal[id]
     beginTake({...plan,opt,id,pick,type:clip.encore?'encore':'regular',delay:true})
     const d=game.director
     d.random=()=>0
     d.pick=pool=>pool.find(item=>item.line===script.line)??pool[0]
     const s=perform()
     return {s,pick,script,ok:s.dialogue&&s.lines[0][1]===tr.t(script.line)&&s.lines[1][1]===tr.t(script.reply)}
   }
 })
 for(const [ix,[width,height,variant,lang,style,autoZoom]] of plans.entries()){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(ix)))continue
   await p.setViewportSize({width,height})
   const plan={opt:{style,variant,autoZoom},lang}
   await p.evaluate(async(plan)=>{
     beginTake(plan)
     if(game.partner)game.partner.stage.renderArranged=()=>{}
     await document.fonts.ready
     game.resize()
   },plan)
   const results=await p.evaluate(plan=>{
     const b=document.getElementById('bubble')
     const all=[]
     const options={...game.options,cheeky:true,language:true}
     const clips=catalogue.availableClips(options).filter(c=>c.group==='captures'&&!c.interlude)
     for(const clip of clips){
       const pool=catalogue.scriptsFor(clip,options)
       for(const [row,item] of pool.entries()){
         if(!item.reply)continue
         const key=clip.id
         const {s,pick,ok}=rowTrial(plan,key,row)
         if(!ok){all.push({key,row,pick,skip:true});continue}
         const detail={key,row,pick,seed:s.seed,duration:s.duration,remains:s.t.opening+s.t.reply-s.duration,heights:[],hidden:[],jump:0,hud:[],off:[],bad:[],clip:0}
         let before
         for(const q of [.24,.32,.42,.49,.5005,.501,.57,.63,.71,.79]){
           const i=at(q)
           if(i.who!==s.lines[q<.5?0:1][0])detail.bad.push(q)
           if(i.overlaps.length&&!detail.hud.length)detail.hud=i.overlaps
           if((i.rect[0]<0||i.rect[1]<0||i.rect[2]>innerWidth||i.rect[3]>innerHeight||b.scrollWidth>b.clientWidth+2)&&!detail.off.length)detail.off=[...i.rect,b.scrollWidth-b.clientWidth]
           for(const actor of ['lead','victim']){
             const pt=i[actor]
             if(!pt)continue
             const [x,y]=pt,[l,t,r,a]=i.rect
             if(x>=l&&x<=r&&y>=t&&y<=a)detail.hidden.push([q,actor])
           }
           if(q===.42||q===.63)detail.heights.push(i.height)
           if(i.take)detail.clip=Math.max(detail.clip,i.rect[3]-i.canvas[1]-i.cap)
           if(q===.5005)before=i
           if(q===.501)detail.jump=Math.round(Math.hypot(i.lead[0]-before.lead[0],i.lead[1]-before.lead[1]))
         }
         all.push(detail)
       }
     }
     const accepted=all.filter(a=>!a.skip)
     return {total:all.length,skipped:all.filter(a=>a.skip),
       largestJump:Math.max(...accepted.map(a=>a.jump)),longestHold:Math.max(...accepted.map(a=>a.remains)),
       largestCaption:Math.max(...accepted.flatMap(a=>a.heights)),maxClip:Math.max(...accepted.map(a=>a.clip)),
       wrong:accepted.filter(a=>a.bad.length).length,hud:accepted.filter(a=>a.hud.length).length,
       hidden:accepted.filter(a=>a.hidden.length).length,off:accepted.filter(a=>a.off.length).length,
       issues:accepted.filter(a=>a.bad.length||a.hud.length||a.off.length||a.hidden.length||a.jump>6),
       slowest:accepted.sort((a,b)=>b.remains-a.remains)[0]}
   },plan)
   out[ix]={width,height,...plan,...results}
   const {issues,skipped,slowest,...stats}=results
   console.log(ix,plans[ix],stats,'skipped',skipped.length)
   save('ordinary',out)
 }
})
