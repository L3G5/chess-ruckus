/** Exercise a production bundle and its workers in Chromium, without a server. */
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { build } from 'vite'

const bundle = await build({
  configFile: false,
  publicDir: false,
  base: './',
  logLevel: 'warn',
  build: {
    write: false,
    target: 'es2022',
    rollupOptions: {
      input: fileURLToPath(new URL('../index.ts', import.meta.url)),
      preserveEntrySignatures: 'strict',
    },
  },
})
const entry = bundle.output.find(asset => asset.isEntry).fileName
const assets = new Map(bundle.output.map(asset => [asset.fileName, asset.code ?? asset.source]))
if (process.argv[2] === '--build-only') {
  console.log(Array.from(assets, ([name, content]) => [name, content.length]))
  process.exit(0)
}

const browser = await chromium.launch({ executablePath: process.argv[2] })
try {
  const page = await browser.newPage()
  const requests = []
  const errors = []
  const workers = []
  page.on('worker', worker => workers.push(worker.url()))
  page.on('pageerror', error => errors.push(String(error)))
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname.slice(1)
    if (!path) return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>CPU verification</title>' })
    requests.push(path)
    if (assets.has(path)) return route.fulfill({ contentType: 'text/javascript', body: assets.get(path) })
    return route.abort()
  })
  await page.goto('https://game.invalid/')
  const results = await page.evaluate(async url => {
    const { createBot, createPosition, fromFen, play, transfer } = await import(url)
    const bots = [createBot(), createBot()]
    const pos = createPosition('chess960', 411)
    const pending = bots[0].choose(pos, 'strong', { timeMs: 450 })
    bots[0].cancel()
    if (await pending !== null) throw new Error('Stale result after cancellation')
    const move = await bots[0].choose(pos, 'intermediate', { seed: 42, timeMs: 50 })
    const chess960 = play(pos, move).san
    const mate = fromFen('1B6/6P1/5N1k/8/8/5KR1/4n3/8 w - - 0 1')
    const promotion = play(mate, await bots[0].choose(mate, 'strong')).san
    const boards = ['A', 'B'].map(id => createPosition('bughouse', 518, id))
    let transfers = 0
    let drops = 0
    let plies = 0
    rounds: for (let round = 0; round < 64; round++) {
      const moves = await Promise.all(boards.map((board, i) => bots[i].choose(board, 'casual', {
        seed: round * 2 + i, timeMs: 12, partner: boards[1 - i],
      })))
      // Board B may receive a piece while its player is thinking. The move
      // selected before this new information must still work on the new state.
      for (let i = 0; i < 2; i++) {
        const result = play(boards[i], moves[i])
        boards[i] = result.position
        plies++
        if (result.captured) {
          boards[1 - i] = transfer(boards[1 - i], result.captured)
          transfers++
        }
        if (result.move.drop) drops++
        if (result.status.over) break rounds
      }
    }
    bots.forEach(bot => bot.dispose())
    const pieces = boards.flatMap(b => [...b.board, ...b.pockets.w, ...b.pockets.b]).filter(Boolean)
    return { chess960, promotion, transfers, drops, plies, distinct: new Set(pieces.map(p => p.id)).size }
  }, '/' + entry)
  assert.deepEqual(errors, [])
  assert.ok(workers.length >= 2, 'expected two real module workers')
  assert.equal(requests.some(path => path.includes('search-')), false, 'worker unexpectedly fell back to UI thread')
  assert.equal(results.promotion, 'g8=N#')
  assert.equal(results.distinct, 64)
  assert.ok(results.transfers > 0)
  assert.ok(results.drops > 0)
  console.log({ workers: workers.length, ...results })
} finally {
  await browser.close()
}
