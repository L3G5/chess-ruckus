// Local rehearsal through Stage with only the two actors on the board.
// Arguments name groups of props. Example: STYLES=festival node work/ru-props/stills.mjs pn,pb,pr,pq
import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-props', output = folder + '/screens'
const seed = Number(process.env.SEED ?? 43)
const styles = (process.env.STYLES || 'court,festival,medieval,modern').split(',')
const elevation = Number(process.env.TILT ?? 22) * Math.PI / 180
const direction = Number(process.env.BEARING ?? 90) * Math.PI / 180
const width = Number(process.env.WIDTH ?? 215)
const frames = process.env.TIMES?.split(',').map(Number) || [.254,.336,.45,.498,.579,.713]
const groups = process.argv.slice(2)
mkdirSync(output, {recursive:true})
const server = await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:5259,hmr:false}})
let b
try {
  await server.listen()
  b = await browser()
  const page = await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/interlude',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'interlude')
  const pairs = await page.evaluate(async ({seed,width,frames,elevation,direction})=>{
    const [{Stage,center},{boardY},{sampleMove,sampleVictim},{player},{interludeProps}]=await Promise.all([
      import('/src/art/stage.ts'),import('/src/art/table.ts'),import('/work/choreography/index.ts'),
      import('/work/ru-acting/cast.ts'),import('/work/ru-props/index.ts')])
    const height = Math.floor(width * .902)
    const canvas = document.createElement('canvas')
    Object.assign(canvas.style,{width:width+'px',height:height+'px'})
    document.body.appendChild(canvas)
    const stage = new Stage(canvas,false,'festival')
    stage.reduced = true
    stage.poseView = {yaw:0,elevation}
    stage.renderer.shadowMap.enabled=false
    window.stage = stage
    const axis=center(27).set(Math.sin(direction),0,Math.cos(direction))
    const side=center(27).set(axis.z,0,-axis.x)
    const rev=direction>0?direction-Math.PI:direction+Math.PI
    window.drawSheet = async (style, rows)=>{
      const changed=stage.style!==style
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      if(changed) {
        stage.draw(0)
        await new Promise(resolve=>setTimeout(resolve,340))
      }
      const sheet=document.createElement('canvas')
      sheet.width=width*frames.length
      sheet.height=height*rows.length
      const g=sheet.getContext('2d')
      for (const [row, id] of rows.entries()) {
        if (!interludeProps[id]) throw Error('Unknown prop '+id)
        const [role,captured]=id
        const a=player(role,true,seed%2===1)
        const b=player(captured,false,seed%2!==1)
        const board=Array(64).fill(null)
        board[27]=a
        board[28]=b
        stage.sync({board},new Map())
        const distance=role==='n'?Math.sqrt(5):role==='b'||role==='p'?Math.SQRT2:1
        const spec={role,captured,interlude:true,distance,seed}
        for(const [col,t] of frames.entries()) {
          const mover=sampleMove(spec,t),victim=sampleVictim(spec,t)
          const at=axis.clone().multiplyScalar(distance*(mover.advance-1))
          const tall=role==='n', high=['qq','kn','br','kr','kq'].includes(id)
          const spot=at.clone().multiplyScalar(.46)
          spot.y=boardY+(tall?1.41:high?.985:.721)
          stage.closeup(spot,tall?3.54:high?2.86:2.56,elevation,0)
          stage.draw(0,(figure,sq)=>{
            const other=sq===28
            const pose=other?victim:mover
            const point=other?at.clone().multiplyScalar(0):at.clone()
            point.y=boardY
            point.addScaledVector(side,pose.side*(other?-1:1))
            return {pose,at:point,bearing:other?rev:direction,reveal:1}
          },{spec,t,lead:a.id,victim:b.id})
          const x=col*width,y=row*height
          g.drawImage(canvas,x,y,width,height)
          g.fillStyle='#28182a'
          g.fillRect(x,y,1,height)
          g.fillRect(x,y,width,1)
          g.fillRect(x,y+height-13,57,13)
          g.fillStyle='#fffcde'
          g.font='11px sans-serif'
          g.fillText(id+' '+t.toFixed(3),x+3,y+height-3)
        }
      }
      return sheet.toDataURL().split(',')[1]
    }
    return Object.keys(interludeProps)
  },{seed,width,frames,elevation,direction})
  if(!groups.length) for(const role of 'pnbrqk') {
    const rows = pairs.filter(id=>id[0]===role)
    if(rows.length) groups.push(rows.join(','))
  }
  for(const style of styles) for(const group of groups) {
    const rows=group.split(',')
    const data=await page.evaluate(({style,rows})=>window.drawSheet(style,rows),{style,rows})
    const path=output+'/'+style+'-'+rows.join('-')+'-'+seed+'.png'
    writeFileSync(path,Buffer.from(data,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>window.stage.dispose())
} finally {
  await b?.close()
  await server.close()
}
