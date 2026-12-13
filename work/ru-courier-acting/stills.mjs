import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-courier-acting'
const output = folder + '/screens'
const port = 5467
const boardMode=!!process.env.ON_BOARD
const spacing = Number(process.env.SPACING ?? (boardMode?1:1.14))
const seed = Number(process.env.SEED ?? 43)
const styles = (process.env.STYLES || 'festival,court,medieval,modern').split(',')
const choices = process.argv.slice(2)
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
  await page.evaluate(async ({spacing, seed, choices, fine, boardMode}) => {
    const [{Stage, center}, {courierPose}, {courierBits}, {courierTitles}, {player}, {boardPose}] = await Promise.all([
      import('/src/art/stage.ts'), import('/work/ru-courier-acting/index.ts'), import('/work/ru-couriers/index.ts'), import('/work/ru-couriers/titles.ts'), import('/work/ru-acting/cast.ts'),import('/src/game/exchange.ts')])
    const width = fine ? 284 : 216, height = fine ? 207 : 158
    const canvas = document.createElement('canvas')
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    document.body.appendChild(canvas)
    const stage = new Stage(canvas, false, 'festival')
    stage.reduced = true
    stage.poseView = {yaw:0, elevation:.348}
    window.stage = stage
    const readings = Object.entries(courierBits).flatMap(([key, rows]) => rows.map((entry,index) => ({
      key, index, id:key+'-'+index, pair:courierTitles[key].slice(2)
    }))).filter(({key,id}) => !choices.length||choices.includes(key)||choices.includes(id))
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
        const guest = scene.key==='deliverAgain' ? 'pqrbn'[(seed+scene.index)%5] : scene.pair[0]
        const a = player(guest, seed%2 !== 0, seed%3!==0)
        const b = player(scene.pair[1], scene.pair[2] ? seed%2!==0 : seed%2===0, seed%3===0)
        const board = Array(64).fill(null)
        board[27] = a
        board[28] = b
        stage.sync({board},new Map())
        const len = 2
        const frames = fine || [.28,.65,.95,1.27,1.65,len]
        for (const [col, time] of frames.entries()) {
          const l = Math.min(len-1,Math.floor(time))
          stage.draw(0, (figure,sq) => {
            const actor = sq===27 ? 0 : 1
            const side = actor ? -1 : 1
            const at = center(sq)
            at.x = -side * spacing / 2
            const take = boardMode ? boardPose(scene.key,scene.index,actor,l,time-l,side,seed) :
              {pose:courierPose(scene.key,scene.index,actor,l,time-l,side,seed),reveal:1}
            return {...take,at,bearing:side*Math.PI/2}
          })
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
  },{spacing,seed,choices,fine,boardMode})
  const count = await page.evaluate(()=>window.count)
  for (const style of styles) for (let start=0; start<count; start+=7) {
    const data = await page.evaluate(({style,start}) => window.drawSheet(style,start), {style,start})
    const dest = output+'/'+(boardMode?'board-':'')+style+'-'+(choices.length?choices[0]+'-':'')+(1+start/7)+'.png'
    writeFileSync(dest, Buffer.from(data,'base64'))
    console.log(dest)
  }
  await page.evaluate(()=>window.stage.dispose())
} finally {
  await b?.close()
  await server.close()
}
