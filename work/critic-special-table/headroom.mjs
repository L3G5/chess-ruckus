import {visit,setup,screenshot,save} from './lab.mjs'
const B=[1,'g1f3']
const cases={
  castle:{opening:['g1f3','e7e6','a2a3','g8f6','b2b3','f8c5','b3b4'],m:'e8g8'},
  swap:{variant:'chess960',index:3,opening:['a2a3'],m:'f8g8'},
  stillK:{variant:'chess960',index:96,opening:['f1g3','f8g6','a2a3'],m:'g8h8'},
  stillR:{variant:'chess960',index:291,opening:['b2b3','g8f6','b3b4'],m:'e8f8'},
  dropN:{variant:'bughouse',opening:['e2e4','b8c6','f1b5','d7d6','b5c6',B],m:'n@g1'},
  dropQ:{variant:'bughouse',opening:['e2e4','d7d5','e4d5','d8d5','d2d4','d5d4','d1d4',B],m:'q@g1'},
  dropB:{variant:'bughouse',opening:['e2e4','d7d5','e4e5','c8g4','d1g4',B],m:'b@g1'},
  dropR:{variant:'bughouse',opening:['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4','b7a8r',B],m:'r@g1'},
  dropP:{variant:'bughouse',opening:['e2e4','d7d5','e4d5',[1,'e2e4']],m:'p@e2'},
}
const checking=process.argv.includes('--source')
const subset=process.argv.slice(2).filter(k=>k!=='--source')
const prefix=checking?'source-room-':'room-'
await visit(async({open,issues})=>{
  const rows=[]
  const p=await open('ru','phone')
  await p.evaluate(async()=>{
    window.chess=await import('/work/chess/index.ts')
    window.math=await import('/node_modules/three/build/three.module.js')
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
    const canvas=game.main.stage
    const render=canvas.renderArranged.bind(canvas)
    canvas.renderArranged=(...args)=>{if(window.draw)return render(...args)}
  })
  for(const [w,h] of [[390,844],[1180,764],[844,390]]){
    await p.setViewportSize({width:w,height:h})
    for(const style of ['court','festival','medieval','modern']){
      if(subset.length&&!subset.includes(style))continue
      for(const [name,conf] of Object.entries(cases)){
        await setup(p,{...conf,options:{style}})
        const info=await p.evaluate(m=>{
          if(m[1]==='@')game.switchBoard()
          const from=m[1]==='@'?null:chess.parseSquare(m.slice(0,2))
          const to=chess.parseSquare(m.slice(2,4))
          const move=game.match.legal.find(a=>a.from===from&&(a.castle?a.rookFrom===to||a.to===to:a.to===to)&&a.promotion===m[4]&&(from!==null||a.drop===m[0]))
          if(!move)throw Error('Illegal '+m)
          const g=game.main
          game.perform(game.match.view,move,18498)
          const c=g.motion
          const model=stage.actors.get(c.turn.result.piece.id).model
          const actor=()=>model.root
          const original=g.spaceForJump(c)
          const room=0
          stage.afterRehearsal()
          const matrix=new math.Matrix4()
          const point=new math.Vector3()
          const metric=(n)=>{
            c.room=n
            let top=Infinity,at=0
            for(let i=1;i<30;i++){
              const t=i/30
              g.tick(c.start+t*c.duration)
              const v=new math.Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
              actor().updateMatrixWorld(true)
              actor().traverseVisible(mesh=>{
                if(!mesh.isMesh)return
                matrix.multiplyMatrices(v,mesh.matrixWorld)
                const vertices=mesh.geometry.attributes.position.array
                for(let j=0;j<vertices.length;j+=3){
                  point.fromArray(vertices,j).applyMatrix4(matrix)
                  const y=(1-point.y)*stage.height*.5
                  if(y<top){top=y;at=t}
                }
              })
            }
            stage.wide()
            return {top:Number(top.toFixed(1)),at:Number(at.toFixed(3))}
          }
          const base=metric(original),trial=metric(room)
          const b=game.main.canvas.getBoundingClientRect()
          const panel=document.querySelector('#partner').getBoundingClientRect()
          return {width:stage.width,height:stage.height,overlap:Math.max(0,Math.round(panel.bottom-b.top)),san:c.turn.result.san,original,room,base,trial}
        },conf.m)
        rows.push({w,h,style,name,...info})
        if(w===390&&style==='court'||w===1180&&style==='festival'&&['castle','dropN'].includes(name)){
          for (const trial of [false,true]){
            await p.evaluate(({trial,info})=>{
              window.draw=true
              const c=game.main.motion
              stage.wide()
              c.room=trial?info.room:info.original
              game.time=c.start+c.duration*info.trial.at
              game.main.tick(game.time)
              game.partner?.tick(game.time)
              window.draw=false
            },{trial,info})
            await screenshot(p,prefix+w+'-'+style+'-'+name+'-'+(trial?'fixed-view':'current'))
          }
        }
      }
      console.log(w,style,rows.slice(-9).map(r=>r.name+' '+r.trial.top+' → '+r.base.top).join(' | '))
      save(prefix+(subset.join('-')||'all'),{rows,issues})
    }
  }
  if(checking&&rows.some(r=>r.base.top<0))throw Error('At least one special move crosses the current canvas top.')
})
