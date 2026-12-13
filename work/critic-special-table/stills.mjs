import {visit,setup,screenshot,save} from './lab.mjs'
const black=['h2h3','b7b5','a2a4','b5a4','h3h4','a4a3','h4h5','a3b2','h5h6']
const white=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
const cases={
  whiteN:{opening:white,m:'b7a8n'},blackB:{opening:black,m:'b2c1b'},
  whiteR:{opening:white,m:'b7a8r'},whiteQ:{opening:white,m:'b7a8q'},
  queenSide960:{variant:'chess960',index:74,m:'d1c1'},
  mirrorKing:{variant:'chess960',index:96,opening:['f1g3','f8g6','a2a3'],m:'g8h8'},
  blackClassic:{opening:['g1f3','e7e6','a2a3','g8f6','b2b3','f8c5','b3b4'],m:'e8g8'},
  pass:{opening:['e2e4','g8f6','e4e5','d7d5'],m:'e5d6'},
  knightPost:{variant:'bughouse',opening:['e2e4','g8f6','e4e5','f6d5','c2c4','d5b4','a2a3','b4c6','b2b4','c6e5','d2d4','e5c4','f1c4',[1,'e2e4']],m:'n@f3'},
}
await visit(async({open,issues})=>{
  const p=await open('ru','phone')
  await p.evaluate(async()=>{
    window.chess=await import('/work/chess/index.ts')
    window.timing=await import('/work/choreography/timing.ts')
    window.math=await import('/node_modules/three/build/three.module.js')
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
  })
  const runs={}
  for(const [name,conf] of Object.entries(cases)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
    const prefix=await setup(p,conf)
    await p.waitForTimeout(220)
    const info=await p.evaluate(m=>{
      if(m[1]==='@')game.switchBoard()
      const from=m[1]==='@'?null:chess.parseSquare(m.slice(0,2))
      const to=chess.parseSquare(m.slice(2,4))
      const move=game.match.legal.find(a=>a.from===from&&(a.castle?a.rookFrom===to||a.to===to:a.to===to)&&a.promotion===m[4]&&(from!==null||a.drop===m[0]))
      if(!move)throw Error('Illegal '+m)
      game.perform(game.match.view,move,18498)
      const clip=game.main.motion
      return {san:clip.turn.result.san,duration:clip.duration,zoom:clip.zoom,spec:clip.spec}
    },conf.m)
    const steps=conf.m.length===5?[.5,.68,.755,.84,.88,.91,.94,.971]:
      conf.m[1]==='@'?[.175,.26,.33,.411,.51,.6,.74]:[.19,.33,.46,.525,.59,.71,.82]
    const poses=[]
    for(const phase of steps){
      const data=await p.evaluate(phase=>{
        const clip=game.main.motion
        const elapsed=timing.clockTime(phase,clip.spec.slow)
        const when=clip.start+elapsed*clip.duration
        game.time=when
        game.main.tick(when)
        const visible=id=>{
          const figure=stage.actors.get(id)?.model
          if(!figure)return
          let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
          const m=new math.Matrix4()
          const v=new math.Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
          figure.root.updateMatrixWorld(true)
          const point=new math.Vector3()
          figure.root.traverseVisible(mesh=>{
            if(!mesh.isMesh)return
            m.multiplyMatrices(v,mesh.matrixWorld)
            const vertices=mesh.geometry.attributes.position.array
            for(let i=0;i<vertices.length;i+=3){
              point.fromArray(vertices,i).applyMatrix4(m)
              const x=(1+point.x)*stage.width*.5,y=(1-point.y)*stage.height*.5
              x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
            }
          })
          return {role:figure.piece.role,x:Math.round(x0),y:Math.round(y0),w:Math.round(x1-x0),h:Math.round(y1-y0),
            off:[x0,y0,stage.width-x1,stage.height-y1].some(n=>n<0)}
        }
        const r=clip.turn.result
        const second=r.captured?.id??clip.turn.before.board[r.move.rookFrom]?.id
        return {phase,ms:Math.round(when-clip.start),hero:visible(r.piece.id),other:second&&visible(second)}
      },phase)
      poses.push(data)
      await screenshot(p,'still-'+name+'-'+Math.round(phase*1000))
    }
    console.log(name,info.san,info.duration,poses.map(d=>[d.phase,d.hero.h,d.hero.off?'OFF':''].join(':')).join(' '))
    runs[name]={prefix,...info,poses}
    save('stills',{runs,issues})
  }
})
