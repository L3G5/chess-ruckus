import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
mkdirSync('work/critic-play/screens',{recursive:true})
export const asSq=s=>typeof s==='number'?s:'abcdefgh'.indexOf(s[0])+8*(Number(s[1])-1)
export async function launch(main) {
  const v=await createServer({server:{host:'127.0.0.1',port:5217,hmr:false},logLevel:'warn'})
  await v.listen()
  let b
  try {
    b=await browser()
    const p=await b.newPage({viewport:{width:1280,height:800}})
    p.setDefaultTimeout(20000)
    const errors=[]
    p.on('pageerror',e=>{errors.push(e);console.error('PAGE ERROR',e)})
    p.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().includes('stall due')) console.log(m.text().slice(0,900))})
    await p.goto(v.resolvedUrls.local[0])
    await p.waitForFunction(()=>window.game?.time>30)
    await p.evaluate(async()=>{window.rules=await import('/work/chess/index.ts')})
    await main(p)
    if(errors.length)throw new AggregateError(errors,'Unexpected client exceptions')
  }finally{await b?.close();await v.close()}
}
export async function go(p, options={}, fens, extra) {
  await p.evaluate(({options,fens,extra})=>{
    const o={...game.options,variant:'standard',side:'w',level:'casual',sound:false,speed:'reduced',frequency:'off',...options}
    const positions=fens?.map((fen,i)=>rules.fromFen(fen,o.variant,i?'B':'A'))
    game.begin(o,new Map(),positions)
    if(extra?.noJobs){game.jobs=[];game.bots.forEach(b=>b.cancel())}
    if(extra?.yaw!==undefined)stage.orient(extra.yaw,extra.elevation,extra.zoom)
  },{options,fens,extra})
  await p.waitForFunction(()=>!game.main.dirty)
}
export async function point(p,sq,y=0) {
  return await p.evaluate(({sq,y})=>{
    const c=document.querySelector('#board').getBoundingClientRect(),a=stage.where(sq,y)
    const x=c.left+a.x,py=c.top+a.y
    return {x, y:py, hit:stage.pick(a.x,a.y),hover:stage.pick(a.x,a.y,false),el:document.elementFromPoint(x,py)?.id}
  },{sq:asSq(sq),y})
}
export async function click(p,sq,y) {
  const target=await point(p,sq,y)
  await p.mouse.click(target.x,target.y)
  return target
}
export async function drag(p,from,to,height=0,y=0,button='left'){
  const [a,b]=await Promise.all([point(p,from,height),point(p,to,y)])
  await p.mouse.move(a.x,a.y)
  await p.mouse.down({button})
  await p.mouse.move(b.x,b.y,{steps:3})
  await p.mouse.up({button})
  return [a,b]
}
export async function state(p) {
  return await p.evaluate(()=>({
    selected:game.selection, active:[...game.activeMoves.keys()].map(rules.squareName),turns:game.match.turns.map(t=>t.result.san),
    title:stage.canvas.title,turn:document.querySelector('#turn').textContent,outcome:game.match.outcome,
    boards:game.match.positions.map(rules.toFen), view:stage.view, redo:game.match.canRedo
  }))
}
export async function shot(p,name) {await p.screenshot({path:'work/critic-play/screens/'+name+'.png'})}
