import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-finale-props'
const output = folder + '/screens'
const port = 0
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
    const [{Stage, center}, {finalePose, finaleOffset}, {finales}, {player}, {FinaleProps}] = await Promise.all([
      import('/src/art/stage.ts'), import('/work/ru-finale-acting/index.ts'), import('/work/ru-finales/index.ts'), import('/work/ru-acting/cast.ts'), import('/work/ru-finale-props/index.ts')])
    const width = fine ? 435 : 309, height = fine ? 316 : 224
    const canvas = document.createElement('canvas')
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    document.body.appendChild(canvas)
    const stage = new Stage(canvas, false, 'festival')
    stage.reduced = true
    stage.poseView = {yaw:0, elevation:.348}
    window.stage = stage
    const props = window.props = new FinaleProps()
    stage.scene.add(props.root)
    const times = {
      'mate-p':[.32,1.38,2.19,4.02], 'mate-b':[2.85,3.19,4.48,4.71],
      'mate-r':[.3,1.43,1.73,4.84], 'mate-q':[.32,2.33,4.23,5.52],
      smother:[.24,1.19,2.39,4.48], scholar:[.39,2.3,3.21,4.27],
      fool:[1.31,2.23,3.33,4.66], double:[.25,1.19,3.39,4.45],
      rush:[.31,1.31,3.27,4.65], quiet:[4.21,4.33,4.504,4.648],
      repeat:[.23,2.36,3.24,5.52], fifty:[1.19,2.26,4.3,4.846],
      bare:[1.33,4.24,4.53,5], resign:[1.29,2.26,3.26,5.83]
    }
    const readings=(choices.length?choices:Object.keys(times)).map(id=>finales.find(s=>s.id===id))
    window.count = readings.length
    window.drawSheet = (style, start) => {
      stage.setStyle(style)
      stage.table.labels.visible = stage.markers.mesh.visible = false
      const sheet = document.createElement('canvas')
      const rows = readings.slice(start,start+8)
      sheet.width = width * (fine?.length || 4)
      sheet.height = height * rows.length
      const g = sheet.getContext('2d')
      const spot = center(27)
      props.root.position.copy(spot)
      spot.y += .72
      stage.closeup(spot, 2.25, .348, 0)
      for (const [row, scene] of rows.entries()) {
        const board=Array(64).fill(null)
        scene.cast.forEach((r,i)=>{
          board[27+i]=player(r,i!==seed%2,(i+seed)%2===1)
        })
        stage.sync({board},new Map())
        const len=scene.lines.length
        const frames=fine||times[scene.id]||[.5,1.5,2.5,3.5]
        for (const [col, time] of frames.entries()) {
          const l = Math.min(len-1,Math.floor(time))
          const cast=[], poses=[]
          const acting=stage.arrange(0, (figure,sq) => {
            const actor=sq-27
            const pose=finalePose(scene.id,actor,l,time-l,seed)
            const [x,z]=finaleOffset(scene.id,actor,l,time-l,seed)
            const at=center(27)
            at.x+=(actor-.5)*spacing+x
            at.z+=z
            cast[actor]=figure
            poses[actor]=pose
            return {pose,at,bearing:0,reveal:1}
          })
          props.update(scene.id,l,time-l,cast,poses,style)
          stage.renderArranged(acting,true)
          const x = col*width, y = row*height
          g.fillStyle = '#271833'
          g.fillRect(x,y,width,height)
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
  for (const style of styles) for (let start=0; start<count; start+=8) {
    const data = await page.evaluate(({style,start}) => window.drawSheet(style,start), {style,start})
    const dest = output+'/'+style+'-'+(choices.length?choices[start]+'-':'')+(1+start/8)+'.png'
    writeFileSync(dest, Buffer.from(data,'base64'))
    console.log(dest)
  }
  await page.evaluate(()=>{window.props.dispose();window.stage.dispose()})
} finally {
  await b?.close()
  await server.close()
}
