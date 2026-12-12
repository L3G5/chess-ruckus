import assert from 'node:assert/strict'
import {test,snap} from './launch.mjs'
await test('mobile',async(p,out)=>{
  out.profiles=[]
  await p.evaluate(()=>{
    game.apply({...game.options,speed:'reduced'},game.photos)
    game.menu.rehearse(undefined,{id:'s-parrot',style:'court',seed:0,line:2})
    window.measure=()=>{
      const get=s=>document.querySelector(s)
      const box=s=>get(s).getBoundingClientRect()
      const clip=box('#modal .contents')
      const edges=r=>[r.x,r.y,r.width,r.height].map(Math.round)
      const outside=Array.from(document.querySelectorAll('#endings button,#collection button,#exchange, [data-film=search], .reels button, [data-film=locale], .takes-bar>*, #playhead, #clip-id, #watch')).flatMap(node=>{
        const r=node.getBoundingClientRect()
        if(!r.width)return []
        const overflow=node.scrollWidth>node.clientWidth+1
        const clipped=r.left<clip.left-2||r.right>clip.right+2||r.bottom>clip.bottom+2||r.top<clip.top-2
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        if(!overflow&&!clipped&&node.contains(hit))return []
        return [{node:node.id||node.dataset.film||node.dataset.reel||node.dataset.shelf||node.dataset.ending||node.tagName,text:node.innerText,overflow,clipped,hit:node.contains(hit)?'ok':hit?.id||hit?.className||null,rect:edges(r)}]
      })
      return {expanded:document.querySelector('#modal').classList.contains('enlarged'),outside,clip:edges(clip),preview:edges(box('#preview')),scroll:[get('.contents').scrollWidth-get('.contents').clientWidth,get('.contents').scrollHeight-get('.contents').clientHeight],list:edges(box('#reel-list'))}
    }
  })
  await p.waitForTimeout(500)
  const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[667,375],[736,414],[740,360],[741,360],[812,375],[844,390],[976,550],[1280,760]]
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(70)
    for(const lang of ['ru','en']){
      await p.evaluate(lang=>{if(document.documentElement.lang!==lang)document.querySelector('[data-film=locale]').click()},lang)
      const normal=await p.evaluate(()=>measure())
      if(lang==='ru'&&[320,568,640,741,844].includes(width))await snap(p,'library-'+width)
      const expanded=await p.evaluate(()=>{document.querySelector('[data-film=enlarge]').click(); return measure()})
      if(lang==='ru'&&[320,568,640,741,844].includes(width))await snap(p,'expanded-'+width)
      await p.evaluate(()=>document.querySelector('[data-film=enlarge]').click())
      out.profiles.push({width,height,lang,normal,expanded})
      console.log(width,height,lang,normal.scroll,normal.outside.map(s=>s.node),expanded.scroll,expanded.outside.map(s=>s.node))
    }
  }
  assert.equal(out.profiles.length,2*sizes.length)
  for(const profile of out.profiles)for(const mode of ['normal','expanded']){
    const measured=profile[mode],at=[profile.width,profile.height,profile.lang,mode].join(' ')
    assert.deepEqual(measured.outside,[],at)
    assert.equal(measured.scroll[0],0,at)
    assert.ok(measured.preview[3]>90,at)
  }
  assert.deepEqual(out.faults,[])
})
