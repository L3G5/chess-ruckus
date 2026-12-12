import {test,snap} from './browser.mjs'
import {install} from './fixtures.mjs'
await test('offsets',async(p,out)=>{
  await install(p,true)
  await p.evaluate(async()=>{
    const {Raycaster,Vector3}=await import('/node_modules/.vite/deps/three.js')
    window.sample=()=>{
      const tally={}
      for(const piece of game.match.turns.at(-1).scene.exchange.cast){
        const obj=stage.actors.get(piece.id)?.model
        if(!obj?.mask||!obj.expression?.visible)continue
        const row=tally[piece.role]={eyes:0,mouth:0}
        for(const [x,y,z] of [[-.067,.006,.054],[.067,.006,.054],[0,-.079,.012]]){
          const point=obj.mask.localToWorld(new Vector3(x,y,z))
          const direction=point.clone().sub(stage.camera.position)
          const hit=new Raycaster(stage.camera.position,direction.normalize()).intersectObject(obj.root,true).find(h=>h.object.visible)
          row[y>0?'eyes':'mouth']+=Number(hit?.object===obj.expression)
        }
      }
      return tally
    }
    window.adjust=(viewer,add,method)=>{
      for(const piece of game.match.turns.at(-1).scene.exchange.cast){
        if(piece.role==='p')continue
        const obj=stage.actors.get(piece.id)?.model
        if(!obj?.mask||!obj.expression?.visible)continue
        const role=piece.role
        const amount=typeof add==='number'?add:add[role]??0
        if(!obj.initial)obj.initial=obj.mask.position.clone()
        obj.mask.position.copy(obj.initial)
        if(method==='axis')obj.mask.translateZ(amount)
        if(method==='inset')obj.mask.position.z+=amount
        if(method==='angle'){
          obj.mask.position.z+=amount
          obj.mask.position.y-=.029
        }
        obj.root.updateMatrixWorld(true)
      }
      return sample()
    }
    const cast=Object.getPrototypeOf(stage.actors.get('A:e1').model)
    const before=cast.pose
    cast.pose=function(...args){
      before.apply(this,args)
      this.initial=undefined
      if(this.mask?.visible&&window.extra){
        const amount=window.extra[this.piece.role]??0
        this.mask.position.z+=amount
      }
    }
  })
  out.checks=[]
  for(const [key,row] of [['castle',1],['mock',0],['reversal',1]]){
    const values=await p.evaluate(({key,row})=>{
      window.extra=null
      scene(key,row,{style:'court',speed:'normal',sound:false,zoomAntics:true})
      const initial=game.time
      const [first,second]=game.voice.current.performance.beats
      const steps=[]
      for(const target of [.24,.47,.65,1.04,1.42,1.62]){
        jump(initial+first.duration*Math.min(target,1)+second.duration*Math.max(target-1,0)-game.time)
        const options=[]
        for(const method of ['axis','inset','angle'])for(const param of [0,.03,.055,.08,.10,.12,.14,.16,.18,.20]){
          options.push([method,param,adjust(null,param,method)])
        }
        steps.push([target,options])
      }
      const tally={}
      for(const [phase,options] of steps)for(const [method,param,readings] of options)for(const [role,values] of Object.entries(readings)){
        if(role==='p')continue
        const key=role+'-'+method
        const dest=(tally[key]??={})[param]??=[0,0]
        dest[0]+=values.eyes
        dest[1]+=values.mouth
      }
      return tally
    },{key,row})
    out.checks.push({key,row,values})
    console.log(key,JSON.stringify(values))
    for(const amount of [.09,.14]){
      await p.evaluate(([key,row,amount])=>{
        window.extra={k:amount,r:amount,q:amount}
        scene(key,row,{style:'court',speed:'normal',sound:false,zoomAntics:true})
        jump(.56*game.voice.current.performance.beats[0].duration)
        document.querySelector('#bubble').getAnimations().forEach(a=>a.finish())
      },[key,row,amount])
      await snap(p,'offset-'+key+'-'+String(amount))
    }
  }
},{width:960,height:650})
