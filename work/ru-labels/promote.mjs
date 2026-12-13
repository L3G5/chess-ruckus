// Traverse the staged geometry without drawing thousands of intermediate frames.
// Cases use only legal promotions at the four corners, looking from either side.
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='work/ru-labels/.cache/'
mkdirSync(dir,{recursive:true})
const server=await createServer({configFile:false,cacheDir:dir+'promote',server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const b=await browser(['--enable-unsafe-swiftshader'])
try{
  const p=await b.newPage({viewport:{width:390,height:844}})
  const url=server.resolvedUrls.local[0]
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.route(url+'study',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><canvas style="width:390px;height:390px"></canvas>'}))
  await p.goto(url+'study')
  await p.evaluate(async()=>{
    const {fromFen,play,legalMoves}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime}=await import('/work/choreography/timing.ts')
    const stageShow=new Show(document.querySelector('canvas'),{move(){}})
    const stage=stageShow.stage
    stage.renderArranged=()=>{}
    const vp=stage.camera.projectionMatrix.clone(),matrix=vp.clone()
    const sample=document.createElement('canvas')
    sample.width=sample.height=16
    const image=sample.toDataURL()
    function distance(root){
      let bottom=1,left=1,top=1,right=1
      root.updateWorldMatrix(true,true)
      root.traverseVisible(m=>{
        if(!m.isMesh)return
        const v=matrix.multiplyMatrices(vp,m.matrixWorld).elements
        const p=m.geometry.attributes.position.array
        for(let i=0;i<p.length;i+=3){
          const x=p[i],y=p[i+1],z=p[i+2]
          const w=v[3]*x+v[7]*y+v[11]*z+v[15]
          const ax=(v[0]*x+v[4]*y+v[8]*z+v[12])/w
          const ay=(v[1]*x+v[5]*y+v[9]*z+v[13])/w
          left=Math.min(left,(1+ax)/2)
          right=Math.min(right,(1-ax)/2)
          bottom=Math.min(bottom,(1+ay)/2)
          top=Math.min(top,(1-ay)/2)
        }
      })
      const d=[left,right,top,bottom]
      const value=Math.min(...d)
      return [value,'LRTB'[d.indexOf(value)]]
    }
    const shots=[]
    for(const black of [false,true])for(const h of [false,true])for(const victim of ['b','q','n','r','']){
      const ranks=[victim?(h?'7'+victim:victim+'7'):'8',victim?(h?'6P1':'1P6'):(h?'7P':'P7'),'8','8','3k4','8','8','3K4']
      const fen=black?ranks.reverse().join('/').replace(/[a-z]/gi,c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase())+' b - - 0 1':ranks.join('/')+' w - - 0 1'
      const before=fromFen(fen)
      for(const promote of ['q','b','n','r']){
        const m=legalMoves(before).find(m=>m.promotion===promote&&!!before.board[m.to]===!!victim)
        if(!m)throw Error(fen)
        shots.push({black,h,before,victim,promote,result:play(before,m)})
      }
    }
    window.check=({style,targets,quick,mode})=>{
      const out=[]
      for(const {black,h,before,result,promote,victim} of shots){
        if(!targets.includes(victim||'-'))continue
        for(const reverse of [false,true])for(const slow of victim?[false,true]:[false]){
          const photos=new Map([[result.piece.id,image]])
          if(victim)photos.set(result.captured.id,image)
          const zoom=mode!=='wide'
          stageShow.clear(before,{...defaults(),players:'local',style,autoZoom:zoom,zoomMoves:zoom,slowCaptures:slow},photos)
          stage.orient(reverse?Math.PI:0)
          const seed=41+Number(h)+2*Number(reverse)
          const duration=stageShow.move({before,result,board:0,seed},null,0)
          const ids=[...photos.keys()]
          const get=id=>stage.actors.get(id).model.root
          const frames=quick?[.11,.162,.2,.225,.356,.5,.605,.794,.827,.839,.85,.861,.87,.881,.893,.91,.927,.941,.96,.989]:
            Array.from({length:64},(_,i)=>(i*2+(i%2)*.5)/128)
          const record={style,black,h,victim,promote,reverse,slow,san:result.san,min:1,side:'',when:0,who:0}
          for(const frame of frames){
            stageShow.tick(duration*clockTime(frame,slow))
            vp.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
            for(const [who,root] of [...ids.map(get),stage.props.root].entries()){
              const [d,side]=distance(root)
              if(d<record.min)Object.assign(record,{min:+d.toFixed(5),when:frame,side,who})
            }
          }
          out.push(record)
        }
      }
      return out
    }
  })
  const tag=process.argv[2]||'zoom'
  const targets=process.env.TARGETS||'bqnr-'
  const all=[]
  for(const style of ['court','festival','modern','medieval']){
    const cases=await p.evaluate(o=>check(o),{style,targets,quick:!process.env.FULL,mode:process.env.MODE})
    const failures=cases.filter(c=>c.min<0)
    const worst=cases.sort((a,b)=>a.min-b.min)[0]
    all.push(...cases)
    console.log(style,cases.length,'cropped',failures.length,'min',worst.min,worst.san,worst.reverse,worst.when,worst.side)
  }
  writeFileSync(dir+'promotions-'+tag+'.json',JSON.stringify(all))
  if(!process.env.REPORT)assert.ok(all.every(d=>d.min>=0))
}finally{await b.close();await server.close()}
