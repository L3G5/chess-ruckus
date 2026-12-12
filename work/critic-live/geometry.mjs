import {test,snap} from './browser.mjs'
import {install} from './fixtures.mjs'
await test('geometry',async(page,out)=>{
  await install(page,true)
  out.cases=[]
  const spec=[
    [320,568,'ru','court'],
    [390,844,'ru','medieval'],
    [568,320,'en','festival'],
    [667,375,'ru','modern'],
    [844,390,'ru','court'],
    [1280,760,'en','court']
  ]
  for(const [width,height,lang,style] of spec){
    await page.setViewportSize({width,height})
    await page.evaluate(lang=>{if(document.documentElement.lang!==lang)game.language();game.resize()},lang)
    const keys=await page.evaluate(()=>Object.keys(fixtures.liveBits))
    const result={width,height,lang,style,captions:0,overflow:[],obscured:[],covered:[],incorrect:[]}
    out.cases.push(result)
    for(const key of keys){
      const rows=await page.evaluate(({key,style})=>{
        const {liveBits,choices}=fixtures
        const all=choices(key)
        const roll=all.keys().next().value
        const move=scene(key,roll,{style,zoomAntics:false,sound:false})
        const results=[]
        const el=document.querySelector('#bubble')
        const visibleText=x=>x.innerText.replace(/\s+/gu,' ').trim()
        for(const [row,{scene:linePair}] of all){
          game.voice.hide()
          game.voice.say(linePair,game.time,1,true,move,7)
          for(const second of [0,1]){
            if(second)game.voice.tick(game.voice.current.end)
            for(const anim of el.getAnimations())anim.finish()
            const info=inspect()
            const [x,y,w,h]=info.box,covered=info.legallyMovableCovered
            const range=new Range();range.selectNodeContents(el)
            const textOverflow=Array.from(range.getClientRects()).some(rect=>rect.left<x-1||rect.right>x+w+1||rect.top<y-1||rect.bottom>y+h+1)
            const overflow=x<0||y<0||x+w>innerWidth||y+h>innerHeight||textOverflow
            const obscured=info.actors.some(a=>a?.at(-1))
            const lang=document.documentElement.lang
            const expected=liveBits[key][row][(lang==='ru'?1:2)+second*2]
            const wrong=!visibleText(el).includes(expected.replace(/\s+/gu,' '))
            results.push({row,second,text:info.text,box:info.box,overflow,obscured,covered,wrong,expected})
          }
        }
        return results
      },{key,style})
      result.captions+=rows.length
      for(const row of rows){
        const point=[key,row.row,row.second]
        if(row.overflow)result.overflow.push([...point,row.box])
        if(row.obscured)result.obscured.push(point)
        if(row.wrong)result.incorrect.push([...point,row.text,row.expected])
        if(row.covered.length)result.covered.push([...point,row.covered])
      }
    }
    console.log(width,height,result.captions,'outside',result.overflow.length,'speakers',result.obscured.length,'movable',result.covered.length,'mismatch',result.incorrect.length)
    const needs=[result.obscured[0],result.overflow[0],result.covered.sort((a,b)=>b[3].length-a[3].length)[0],result.covered.find(row=>row[0]==='home')].filter(Boolean)
    for(const [key,row,second] of needs){
      await page.evaluate(({key,row,second,style})=>{
        scene(key,row,{style,zoomAntics:false,sound:false})
        if(second)jump(game.voice.current.end-game.time+1)
        jump(800)
        document.querySelector('#bubble').getAnimations().forEach(a=>a.finish())
      },{key,row,second,style})
      await page.waitForTimeout(320)
      await snap(page,'geometry-'+[width,key,row,second].join('-'))
    }
  }
})
