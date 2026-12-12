import { launch, go } from '../critic-play/lab.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const output='work/russian-comedy/screens/'
mkdirSync(output,{recursive:true})
const [which='interlude',style='medieval',take='42',fractions='.29,.38,.48,.58,.66']=process.argv.slice(2)
const frames=fractions.split(',').map(Number)
await launch(async p=>{
  await go(p,{style,frequency:'often',speed:'reduced',cheeky:true})
  await p.getByRole('button',{name:'Move library'}).click()
  const clips=await p.evaluate(which=>game.menu.library.clips.filter(c=>c[which]).map(c=>c.id),which)
  assert.ok(clips.length)
  let page=0
  for(let start=0;start<clips.length;start+=6){
    const names=clips.slice(start,start+6)
    const sheet=await p.evaluate(({names,take,style,frames})=>{
      const l=game.menu.library
      const src=document.getElementById('preview')
      const dst=document.createElement('canvas')
      const w=324,h=Math.round(w*src.height/src.width)
      dst.width=frames.length*w
      dst.height=(h+22)*names.length
      const ctx=dst.getContext('2d')
      ctx.fillStyle='#180f0a'
      ctx.fillRect(0,0,dst.width,dst.height)
      ctx.fillStyle='#ffe3ad'
      ctx.font='14px sans-serif'
      for(const [i,id] of names.entries()){
        const clip=l.clips.find(c=>c.id===id)
        l.style=style
        l.load(clip,undefined,+take)
        for(const [j,t] of frames.entries()){
          l.seek(t)
          const x=w*j,y=i*(h+22)
          ctx.drawImage(src,x,y,w,h)
          ctx.fillText(id+'   '+t+'   '+clip.name,x+5,y+h+16)
        }
      }
      return dst.toDataURL()
    },{names,take,style,frames})
    const name=which+'-'+style+'-'+take+'-'+(++page)
    writeFileSync(output+name+'.png',Buffer.from(sheet.split(',')[1],'base64'))
    console.log(name)
  }
})
