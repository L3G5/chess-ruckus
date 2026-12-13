// Frames from the live viewer at phone size with the buttons hidden.
import {withReel} from '../russian-comedy/preview.mjs'
import {clockTime} from '../choreography/index.ts'
import {gestureCue} from '../choreography/motion.ts'
import {availableClips,firstReading,linesFor} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import {ru} from '../../src/i18n/index.ts'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

export const duets=[
  ['pxr','court',42,[.293,.376,.5,.655]],
  ['qxn','medieval',42,[.265,.413,.523,.645]],
  ['kxq','modern',43,[.255,.42,.537,.63]],
]
export async function proof(stem,shots,titles=false){
  await withReel(stem,async({p,el,url,view,seek})=>{
    let body=''
    let width=0
    for(const [id,style,seed,beats,line] of shots){
      await view(390,844)
      await p.goto(url+'?clip='+id+'&set='+style+'&take='+seed+'&lang=ru'+(line==null?'':'&line='+line))
      await el('#watch').waitFor()
      assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
      await p.addStyleTag({content:'.viewfinder > :not(canvas){visibility:hidden!important}'})
      await p.waitForTimeout(700)
      const title=(await el(titles?'#clip-name':'#billing').innerText()).trim()
      const options={...defaults(),style}
      const clip=availableClips(options).find(c=>c.id===id)
      const lines=linesFor(clip,options,line??firstReading(clip,options,seed)).map(l=>l.text)
      const subtitles=await el('#exchange p').allTextContents()
      for(const [i,t] of lines.entries())assert.ok(subtitles[i].endsWith(ru(t)),t)
      const box=await el('#preview').boundingBox()
      width=4*Math.ceil(box.width)+3*6
      const frames=[]
      for(const phase of beats){
        await seek(clip.group==='moves'?gestureCue(seed,phase):clockTime(phase,true))
        await p.waitForTimeout(150)
        const data=await el('#preview').screenshot({type:'png'})
        frames.push(data.toString('base64'))
      }
      assert.equal(new Set(frames).size,4,id)
      body+='<section><header><b>'+title+'</b><div>'+lines.map(ru).join(' · ')+'</div><em>'+lines.join(' · ')+'</em></header><article>'+
        frames.map(src=>'<img src="data:image/png;base64,'+src+'">').join('')+'</article></section>'
    }
    const paper=await p.context().browser().newPage()
    await paper.setViewportSize({width:width+64,height:400})
    await paper.setContent(`<!doctype html><meta charset="utf-8">
    <style>
    body{margin:0;padding:29px 32px 32px;background:#181510;color:#f6e9d7;font:22px/1.3 Georgia,serif}
    header,article{display:flex;align-items:center}
    header{gap:24px;margin-bottom:15px}
    ${titles?'header{display:grid;grid-template-columns:241px 1.14fr 1fr}header>*{text-wrap:balance}':' '}
    b{font:600 14px/1.5 Arial,sans-serif;text-transform:uppercase;letter-spacing:1.5px;color:#e4b76c}
    em{font-size:18px;margin-left:auto;color:#dbc5ab}
    ${titles?'em{margin-left:0}':' '}
    section+section{margin-top:28px}
    article{gap:6px}
    img{border-radius:5px;min-width:0;flex:1}
    </style>`+body)
    await paper.evaluate(()=>document.fonts.ready)
    const raw=await paper.screenshot({type:'jpeg',quality:92,fullPage:true})
    writeFileSync('docs/'+stem+'.jpg',raw)
    console.log(stem,shots.length*4,'unique phone frames',raw.length,'bytes')
    await paper.close()
  })
}
if(process.argv[1].endsWith('/ru-pair-lines/proof.mjs'))await proof('three-captures',duets)
