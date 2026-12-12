import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-sketch-props'
const output = folder + '/screens'
const port = 5263
const spacing = Number(process.env.SPACING ?? 1.14)
const seed = Number(process.env.SEED ?? 43)
const styles = (process.env.STYLES || 'festival,court,medieval,modern').split(',')
const choices = process.argv.slice(2).flatMap(s=>s.split(','))
const fine = process.env.FRAMES?.split(',').map(Number)
mkdirSync(output, {recursive:true})
const server = await createServer({configFile:false, cacheDir:folder+'/.cache', logLevel:'error',
  server:{host:'127.0.0.1',port}})
let b
try {
  await server.listen()
  b = await browser()
  const page = await b.newPage()
  page.on('pageerror', e => console.error(e))
  await page.route('**/reading', r => r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0] + 'reading')
  await page.evaluate(async ({spacing, seed, choices, fine}) => {
    const [{Stage, center}, {sketchPose}, {anecdotes}, {player}, {SketchProps}] = await Promise.all([
      import('/src/art/stage.ts'), import('/work/ru-acting/index.ts'), import('/work/anekdot/index.ts'), import('/work/ru-acting/cast.ts'), import('/work/ru-sketch-props/index.ts')])
    const width = fine ? 316 : 206, height = fine ? 231 : 151
    const canvas = document.createElement('canvas')
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    document.body.appendChild(canvas)
    const stage = new Stage(canvas, false, 'festival')
    stage.reduced = true
    stage.poseView = {yaw:0, elevation:.348}
    window.stage = stage
    const props = window.props = new SketchProps()
    stage.scene.add(props.root)
    const readings = (choices.length ? choices.map(id=>anecdotes.find(s=>s.id===id)) : anecdotes)
    window.count = readings.length
    window.drawSheet = (style, start) => {
      stage.setStyle(style)
      stage.table.labels.visible = stage.markers.mesh.visible = false
      const sheet = document.createElement('canvas')
      const rows = readings.slice(start,start+7)
      sheet.width = width * (fine?.length || 6)
      sheet.height = height * rows.length
      const g = sheet.getContext('2d')
      const spot = center(27).lerp(center(28),.5)
      spot.y += .72
      stage.closeup(spot, 2.15, .348, 0)
      for (const [row, scene] of rows.entries()) {
        const a = player(scene.pair[0], seed%2 !== 0, seed%3!==0)
        const b = player(scene.pair[1], seed%2 === 0, seed%3===0)
        const board = Array(64).fill(null)
        board[27] = a
        board[28] = b
        stage.sync({board},new Map())
        const len = scene.lines.length
        const frames = fine || [.35,1.45,2.44,len-1.44,len-.55,len]
        for (const [col, time] of frames.entries()) {
          const l = Math.min(len-1,Math.floor(time))
          const cast=[], poses=[]
          const acting=stage.arrange(0, (figure,sq) => {
            const actor = sq===27 ? 0 : 1
            const side = actor ? -1 : 1
            const at = center(sq)
            at.x = -side * spacing / 2
            const pose = sketchPose(scene.id,actor,l,time-l,side,seed)
            cast[actor]=figure; poses[actor]=pose
            return {pose,at,bearing:side*Math.PI/2,reveal:1}
          })
          props.update(scene.id,l,time-l,cast,poses,style)
          stage.paint.render(acting,true)
          const x = col*width, y = row*height
          g.drawImage(canvas,x,y,width,height)
          g.fillStyle = '#22172e'
          g.fillRect(x,y,width,1)
          g.fillRect(x,y,1,height)
          g.fillRect(x,y+height-14,col===0?119:34,14)
          g.fillStyle = '#fafff6'
          g.font = '11px sans-serif'
          g.fillText(col===0?scene.id:time.toFixed(2),x+3,y+height-3)
        }
      }
      return sheet.toDataURL().split(',')[1]
    }
  },{spacing,seed,choices,fine})
  const count = await page.evaluate(()=>window.count)
  for (const style of styles) for (let start=0; start<count; start+=7) {
    const data = await page.evaluate(({style,start}) => window.drawSheet(style,start), {style,start})
    const dest = output+'/'+style+'-'+(choices.length?choices[start]+'-':'')+(1+start/7)+'.png'
    writeFileSync(dest, Buffer.from(data,'base64'))
    console.log(dest)
  }
  await page.evaluate(()=>{window.props.dispose();window.stage.dispose()})
} finally {
  await b?.close()
  await server.close()
}
