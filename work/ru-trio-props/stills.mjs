import {mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder = 'work/ru-trio-props'
const output = folder + '/screens'
const port = 5321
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
    const [{Stage, center}, {trioPose, trioOffset}, {trios}, {player}, {TrioProps}] = await Promise.all([
      import('/src/art/stage.ts'), import('/work/ru-trio-acting/index.ts'), import('/work/ru-trios/index.ts'), import('/work/ru-acting/cast.ts'), import('/work/ru-trio-props/index.ts')])
    const width = fine ? 446 : 311, height = fine ? 234 : 162
    const canvas = document.createElement('canvas')
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    document.body.appendChild(canvas)
    const stage = new Stage(canvas, false, 'festival')
    stage.reduced = true
    stage.poseView = {yaw:0, elevation:.348}
    window.stage = stage
    const props = window.props = new TrioProps()
    stage.scene.add(props.root)
    const times = {
      compartment:[.64,2.32,4.51,5], textbook:[1.31,4.85,5.394,5.64],
      witness:[.26,1.46,3.57,4.67], portrait:[.69,3.76,4.224,5.84],
      promotion:[.14,.69,1.16,5.7], pony:[.56,1.6,3.46,4.69],
      cough:[.39,4.16,5.52,6.78], mirror:[1.4,4.3,6.53,6.86]
    }
    const readings=(choices.length?choices:Object.keys(times)).map(id=>trios.find(s=>s.id===id))
    window.count = readings.length
    window.drawSheet = (style, start) => {
      stage.setStyle(style)
      stage.table.labels.visible = stage.markers.mesh.visible = false
      const sheet = document.createElement('canvas')
      const rows = readings.slice(start,start+8)
      sheet.width = width * (fine?.length || 4)
      sheet.height = height * rows.length
      const g = sheet.getContext('2d')
      const spot = center(27).lerp(center(28),.5)
      spot.y += .68
      spot.z=0
      stage.closeup(spot, 2.22, .348, 0)
      for (const [row, scene] of rows.entries()) {
        const board=Array(64).fill(null)
        scene.cast.forEach((r,i)=>{
          const same=scene.cast[0]===scene.cast[2]||seed===43
          board[26+i]=player(r,scene.teams[i]==='w',same?i===2:(i+seed)%2===1)
        })
        stage.sync({board},new Map())
        const len=scene.lines.length
        const frames=fine||times[scene.id]||[.5,1.5,2.5,3.5]
        for (const [col, time] of frames.entries()) {
          const l = Math.min(len-1,Math.floor(time))
          const cast=[], poses=[]
          const acting=stage.arrange(0, (figure,sq) => {
            const actor=sq-26
            const pose=trioPose(scene.id,actor,l,time-l,seed)
            const [x,z]=trioOffset(scene.id,actor,l,time-l,seed)
            const at=center(sq)
            at.x=(actor-1)*spacing+x
            at.z=z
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
