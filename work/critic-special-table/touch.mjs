import {visit,setup,play,square,screenshot,save} from './lab.mjs'
const prefix=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
await visit(async({open,issues})=>{
  const p=await open('en','phone')
  const trials=[]
  await p.evaluate(()=>{
    window.log=[]
    for(const event of ['pointerdown','pointerup','touchend','click','close'])document.addEventListener(event,e=>{
      const target=e.target
      const x=e.clientX,y=e.clientY
      const bb=target.getBoundingClientRect()
      const state={event,target:target.id||target.tagName,do:target.closest('button')?.dataset.do,
        pointer:e.pointerType,open:document.querySelector('#modal').open,x,y,top:Math.round(bb.top),bottom:Math.round(bb.bottom)}
      if(target.id==='board')state.square=game.input.resolve(x-bb.x,y-bb.y)
      log.push(state)
    },true)
    for(const name of ['promote','close']){
      const fn=game.menu[name].bind(game.menu)
      game.menu[name]=(...args)=>{
        log.push({method:name})
        return fn(...args)
      }
    }
  })
  const variants=[
    [390,844,'a8'],[390,844,'a8'],[390,844,'c8'],[360,640,'a8'],[414,896,'c8'],[844,390,'a8'],
    [390,844,'a8','mouse'],[390,844,'a8','drag'],[390,844,'c8','drag'],
  ]
  for(const [width,height,target,method='touch'] of variants){
    await p.setViewportSize({width,height})
    await setup(p,{opening:prefix})
    await p.waitForTimeout(350)
    await p.evaluate(()=>log.length=0)
    if(method==='touch'){
      await square(p,'b7')
      await p.waitForTimeout(175)
      await square(p,target)
    }else if(method==='mouse'){
      for(const sq of ['b7',target]){
        const position=await p.evaluate(([file,rank])=>stage.where('abcdefgh'.indexOf(file)+8*(+rank-1)),sq)
        await p.locator('#board').click({position})
        await p.waitForTimeout(175)
      }
    }else{
      const {start,end}=await p.evaluate(([file])=>{
        const rect=game.main.canvas.getBoundingClientRect()
        const r=s=>({x:rect.x+stage.where(s).x,y:rect.y+stage.where(s).y})
        return {start:r(49),end:r(56+'abcdefgh'.indexOf(file))}
      },target)
      const c=await p.context().newCDPSession(p)
      const dispatch=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
      await dispatch('touchStart',[start])
      await dispatch('touchMove',[end])
      await dispatch('touchEnd',[])
      await c.detach()
    }
    await p.waitForTimeout(440)
    const r=await p.evaluate(()=>({log:[...log],open:document.querySelector('#modal').open,selected:game.selection,last:game.match.turns.at(-1).result.san}))
    const name='touch-'+trials.length+'-'+width+'-'+target+'-'+method
    console.log(name,r.open,r.last,r.log.map(e=>e.method||e.event+'/'+e.target).join(' '))
    trials.push({name,width,height,target,method,...r})
    save('touch',{trials,issues})
    await screenshot(p,name)
    if(r.open)await p.keyboard.press('Escape')
    await p.waitForTimeout(250)
  }
  await p.close()
})
