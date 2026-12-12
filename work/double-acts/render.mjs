// Offline inspection in the production renderer. All output stays here.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const folder = 'work/double-acts'
const images = folder + '/screens'
mkdirSync(images, {recursive: true})
const v = await createServer({configFile: false, cacheDir: folder + '/.cache',
  server: {host: '127.0.0.1', port: 5199}, logLevel: 'warn'})
let b
try {
  await v.listen()
  b = await browser()
  const page = await b.newPage()
  page.on('pageerror', e => console.error(e))
  await page.route('**/audition', r => r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto(v.resolvedUrls.local[0] + 'audition')
  const seed = Number(process.env.SEED || 43)
  const rows = process.argv.slice(2)
  const names = rows.length ? rows : ['Dot/Sal','Len/Bo','Brio/Julep','Hush/Inky','Brick/Bolts','Velvet/Sopra','Edwin/Inky','Albie/Encore']
  for (const style of (process.env.STYLES || 'festival,court,medieval,modern').split(',')) {
    const data = await page.evaluate(async ({ names, style, seed }) => {
      const [{ Theatre }, { createPosition }, { doubleActs }] = await Promise.all([
        import('/src/library/theatre.ts'), import('/work/chess/index.ts'), import('/src/library/rivals.ts')])
      const width = 237, height = 166, canvas = document.createElement('canvas')
      Object.assign(canvas.style,{width:width+'px',height:height+'px'})
      document.body.replaceChildren(canvas)
      const theatre = new Theatre(canvas, style, [createPosition()], new Map())
      const clips = doubleActs()
      const sheet = document.createElement('canvas')
      const frames = [.167,.303,.421,.534,.67,.791,.895]
      sheet.width = width * frames.length
      sheet.height = height * names.length
      const g = sheet.getContext('2d')
      theatre.load(clips[0], style, seed)
      await new Promise(resolve => setTimeout(resolve, 420))
      for (const [row, tokens] of names.entries()) {
        const clip = clips.find(p => p.duo.join('/') === tokens)
        if (!clip) throw new Error('Unknown pair ' + tokens)
        theatre.load(clip, style, seed)
        for (const [col, t] of frames.entries()) {
          theatre.draw(t)
          g.drawImage(canvas, col * width, row * height)
          g.fillRect(col * width, row * height, 1, height)
          g.fillRect(col * width, row * height, width, 1)
        }
      }
      theatre.dispose()
      return sheet.toDataURL().split(',')[1]
    }, {names, style, seed})
    const path = images + '/' + style + '-' + seed + '.png'
    writeFileSync(path, Buffer.from(data,'base64'))
    console.log(path)
  }
} finally {
  await b?.close()
  await v.close()
}
