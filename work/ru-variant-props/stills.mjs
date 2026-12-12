import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-variant-props'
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
    const [{Stage, center}, {variantPose}, {specials}, {duo}, {VariantProps}] = await Promise.all([
      import('/src/art/stage.ts'), import('/work/ru-variant-acting/index.ts'), import('/work/ru-variants/index.ts'), import('/work/ru-variant-acting/cast.ts'), import('/work/ru-variant-props/index.ts')])
    const width = fine ? 435 : 309, height = fine ? 316 : 224
    const canvas = document.createElement('canvas')
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    document.body.appendChild(canvas)
    const stage = new Stage(canvas, false, 'festival')
    stage.reduced = true
    stage.poseView = {yaw:0, elevation:.348}
    window.stage = stage
    const props = window.props = new VariantProps()
    stage.scene.add(props.root)
    const times = {
      'postcard-pawn':[4.09,4.19,4.43,4.81], 'postcard-knight':[4.136,4.26,4.39,4.89],
      'postcard-bishop':[.34,3.18,3.73,5.89], 'postcard-again':[.39,1.56,4.34,4.83],
      'house-king':[2.32,4.29,4.455,4.68], 'house-rook':[.37,3.235,3.665,5.6],
      'house-swap':[.29,2.42,5.19,5.83], 'house-across':[.35,1.33,4.13,5.31],
      'house-long':[1.29,2.743,2.84,3.72], 'house-standard':[5.16,5.22,5.41,5.77]
    }
    const readings=(choices.length?choices:Object.keys(times)).map(id=>specials.find(s=>s.id===id))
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
        duo(scene.id,scene.cast,seed%2===0).forEach((piece,i)=>{board[27+i]=piece})
        stage.sync({board},new Map())
        const len=scene.lines.length
        const frames=fine||times[scene.id]||[.5,1.5,2.5,3.5]
        for (const [col, time] of frames.entries()) {
          const l = Math.min(len-1,Math.floor(time))
          const cast=[], poses=[]
          const acting=stage.arrange(0, (figure,sq) => {
            const actor=sq-27
            const pose=variantPose(scene.id,actor,l,time-l,seed)

            const at=center(27)
            at.x+=(actor-.5)*spacing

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
