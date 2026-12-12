import {start,go,dest} from './start.mjs'
import {writeFileSync} from 'node:fs'
await start(async p=>{
 await go(p,{cheeky:true})
 await p.keyboard.press('l')
 await p.waitForSelector('#preview')
 await p.waitForTimeout(300)
 const rounds=[
   ['festival',['alarm','shuffle','promote-q','q8','n10','p2','drop-b','q2'],[.233,.46,.767,.9]],
   ['medieval',['nxr','bxn','rxb','kxn','qxp','pxq'],[.28,.47,.64,.8]],
   ['modern',['nxr','bxn','rxb','kxn','qxp','pxq'],[.28,.47,.64,.8]],
   ['court',['nxr','bxn','rxb','kxn','qxp','pxq'],[.28,.47,.64,.8]],
   ...['p','n','b','r','q','k'].map(role=>['court',Array.from({length:12},(_,i)=>role+i),[.28,.46,.6,.78]])
 ]
 for(const [style,ids,frames] of rounds){
   const key=style+'-'+ids[0]
   const img=await p.evaluate(({style,ids,frames})=>{
      const l=game.menu.library,t=l.theatre,s=t.stage
      const sheet=document.createElement('canvas')
      const w=288,h=141,margin=21
      sheet.width=w*frames.length
      sheet.height=(h+margin)*ids.length
      const g=sheet.getContext('2d')
      g.fillStyle='#281B0E'
      g.fillRect(0,0,sheet.width,sheet.height)
      g.font='14px sans-serif'
      const clips=[]
      const preview=document.getElementById('preview')
      for(const [j,id] of ids.entries()){
         const clip=l.clips.find(c=>c.id===id)
         const y=j*(h+margin)
         t.load(clip,style,43)
         for(const [i,f] of frames.entries()){
           t.draw(f)
           g.drawImage(preview,i*w,y+margin,w-1,h-1)
           g.fillStyle='#efbc8f'
           g.fillText(id+' '+clip.name+' '+f,i*w+6,y+15)
         }
      }
      return sheet.toDataURL().split(',')[1]
   },{style,ids,frames})
   writeFileSync(dest+key+'.png',Buffer.from(img,'base64'))
   console.log('Done',key)
 }
})
