import { readFile } from 'node:fs/promises'
import { test as base, expect } from '@playwright/test'

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.stack || error.message))
    const warning = /WebGL: (?:INVALID_|OUT_OF_MEMORY)|GL_INVALID_|context lost|fallback move after a search error/i
    page.on('console', message => {
      const text = message.text()
      if (message.type() === 'error' || warning.test(text)) errors.push(text)
    })
    await page.goto('/')
    await expect(page.locator('#turn')).toHaveText('Your move')
    await use(page)
    expect(errors, 'Browser, engine and WebGL errors').toEqual([])
  },
})

const button = (scope, name) => scope.getByRole('button', { name, exact: true })

test('a direct preview opens an isolated performance and copies only its clean library link', async ({page,context})=>{
  await page.goto('/?clip=nxn&set=medieval&take=1910&language=true#extra')
  const dialog=page.getByRole('dialog')
  await expect(dialog.locator('#clip-name')).toHaveText('Double toast')
  await expect(dialog.locator('#try-style')).toHaveValue('medieval')
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  await button(dialog,'Copy link to this routine').click()
  await expect(dialog.locator('#clip-id')).toHaveText('Copied')
  const url=await page.evaluate(()=>navigator.clipboard.readText())
  expect(new URL(url).search).toBe('?clip=nxn&set=medieval&take=1910')
  expect(new URL(url).hash).toBe('')
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).toHaveAttribute('data-style','court')
  await expect(page.locator('#turn')).toHaveText('Your move')
  await checkCanvas(page.locator('#board'))
  await page.goto('/?clip=rude&cheeky=true')
  await expect(page.locator('#turn')).toHaveText('Your move')
  await expect(dialog).not.toBeVisible()
})

// Only use the development camera to project square centers. The canvas still
// receives a real pointer event and must resolve it to the right piece or move.
function square(page, name) {
  return page.evaluate(([file, rank]) =>
    window.stage.where('abcdefgh'.indexOf(file) + 8 * (Number(rank) - 1)), name)
}

async function checkCanvas(canvas) {
  await expect(canvas).toBeInViewport()
  const status = await canvas.evaluate(c => {
    const gl = c.getContext('webgl2')
    if (!gl || gl.isContextLost()) return 'WebGL unavailable'
    const error = gl.getError()
    if (error) return 'WebGL error ' + error
    // A tiny sample catches a blank board without pinning colors or animation
    // frames. The partner canvas discards its buffer after presentation.
    if (gl.getContextAttributes().preserveDrawingBuffer) {
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.drawImage(c, 0, 0, 32, 32)
      const data = ctx.getImageData(0, 0, 32, 32).data
      if (data.every((value, i) => value === data[i % 4])) return 'Blank canvas'
    }
    return 'Ready'
  })
  expect(status).toBe('Ready')
}

test('Classic accepts a move on the 3D board, replies and replays the same pair after undo', async ({ page }) => {
  const board = page.locator('#board')
  const dialog = page.getByRole('dialog')
  await expect(page.locator('#format')).toHaveText('Classic')
  await expect(button(page, 'Undo')).toBeDisabled()
  await board.click({ position: await square(page, 'e2') })
  await expect(page.locator('#player p')).toHaveText('Pawn · e2')
  await board.click({ position: await square(page, 'e4') })
  await expect(page.locator('#last')).toHaveText(/^1… \S+/)
  await expect(page.locator('#turn')).toHaveText('Your move')
  const last = await page.locator('#last').innerText()
  const reply = last.replace(/^1… /, '')
  await checkCanvas(board)

  await button(page, 'Undo').click()
  await expect(page.locator('#last')).toBeHidden()
  await button(page, 'Moves').click()
  await button(dialog, 'Redo').click()
  await expect(page.locator('#last')).toHaveText(last)
  await button(page, 'Moves').click()
  await expect(dialog.locator('.history-list button')).toHaveText(['e4', reply])
  const download = page.waitForEvent('download')
  await button(dialog, 'Save PGN').click()
  const file = await download
  const pgn = await readFile(await file.path(), 'utf8')
  expect(pgn).toContain(`1. e4 ${reply} *`)

  await button(dialog, 'Replay e4').click()
  await expect(dialog.locator('#billing')).toContainText('Game replay · e4')
  await expect(button(dialog, 'Next exchange')).toBeHidden()
  await checkCanvas(dialog.locator('#preview'))
  await button(dialog.locator('.takes-bar'), 'Moves').click()
  await expect(button(dialog, 'Replay e4')).toBeVisible()
})

test('Chess960 validates its number and allows the opening king and rook swap in position 3', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  await button(page, 'New game').click()
  for (const name of ['Classic', 'White', 'Medium', 'Ebony']) {
    await expect(button(dialog, name)).toHaveAttribute('aria-pressed', 'true')
  }
  for (const name of ['Chess960', 'Bughouse', 'Medieval', '21st century', 'Fantasy']) {
    await expect(button(dialog, name)).toBeVisible()
  }
  await button(dialog, 'Chess960').click()
  const index = dialog.getByRole('spinbutton', { name: 'Position' })
  await index.fill('960')
  await button(dialog, 'Start game').click()
  await expect(index).toBeVisible()
  await index.fill('3')
  await button(dialog, 'Medieval').click()
  await button(dialog, 'Start game').click()
  await expect(page.locator('#format')).toHaveText('Chess960 #3')
  await expect(page.locator('body')).toHaveAttribute('data-style', 'medieval')
  const board = page.locator('#board')
  await board.click({ position: await square(page, 'f1') })
  await expect(page.locator('#player p')).toHaveText('King · f1')
  await board.click({ position: await square(page, 'g1') })
  await button(page, 'Moves').click()
  await expect(button(dialog, 'Replay O-O')).toBeVisible()
  await checkCanvas(board)
})

test.describe('Portrait phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })

  test('Bughouse accepts taps and records moves on both boards', async ({ page }) => {
    const dialog = page.getByRole('dialog')
    await button(page, 'New game').tap()
    await button(dialog, 'Bughouse').tap()
    await button(dialog, 'Start game').tap()
    await expect(page.locator('#format')).toHaveText('Bughouse')
    await expect(page.locator('#my-pocket')).toContainText('Your reserve')
    const board = page.locator('#board')
    await board.tap({ position: await square(page, 'd2') })
    await expect(page.locator('#player p')).toHaveText('Pawn · d2')
    await board.tap({ position: await square(page, 'd4') })
    await expect(page.locator('#last')).toHaveText(/^1… \S+/)
    await expect(page.locator('#turn')).toHaveText('Your move')
    await button(page, 'Enlarge partner board').tap()
    await expect(page.locator('#b-turn')).toHaveText('Ally to move')
    await checkCanvas(page.locator('#other'))
    await page.keyboard.press('Tab')
    await expect(button(page,'Shrink partner board')).toBeFocused()
    await page.keyboard.press('n')
    await expect(page.locator('#modal')).not.toBeVisible()
    await button(page, 'Shrink partner board').tap()
    await button(page, 'Moves').tap()
    await expect(button(dialog, 'Replay d4')).toBeVisible()
    await button(dialog, 'Partner').tap()
    await expect(dialog.locator('.history-list button').first()).toBeVisible()
    await expect(button(dialog, 'Save BPGN')).toBeInViewport()
    await button(dialog, 'Back').tap()
    await button(page, 'Move library').tap()
    await button(dialog, 'Specials').tap()
    await button(dialog, 'Bughouse delivery').tap()
    await expect(dialog.locator('#clip-name')).toHaveText('Bughouse delivery')
    await expect(button(dialog, 'Play animation')).toBeInViewport()
    await checkCanvas(dialog.locator('#preview'))
  })
})

test('Cast assigns a local photo to one pawn and keeps it there after a drag', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  const pawn = button(dialog, 'Pawn d2')
  await button(page, 'Cast & photos').click()
  await pawn.click()

  // Reuse the rendered thumbnail as a test photo. No personal files needed.
  const buffer = await pawn.screenshot()
  const uploads = []
  page.on('request', request => {
    if (request.method() !== 'GET') uploads.push(request.method())
  })
  const chooser = page.waitForEvent('filechooser')
  await button(dialog, 'Add photo').click()
  await (await chooser).setFiles({ name: 'test-pawn.png', mimeType: 'image/png', buffer })
  await dialog.getByRole('slider', { name: 'Zoom' }).press('ArrowRight')
  await button(dialog, 'Use photo').click()
  await expect(pawn.locator('img')).toBeVisible()
  await expect(button(dialog, 'Pawn e2').locator('img')).toHaveCount(0)
  await button(dialog, 'Apply').click()

  const board = page.locator('#board')
  await board.dragTo(board, {
    sourcePosition: await square(page, 'd2'),
    targetPosition: await square(page, 'd4'),
  })
  await button(page, 'Moves').click()
  await expect(button(dialog, 'Replay d4')).toBeVisible()
  await button(dialog, 'Back').click()
  await button(page, 'Cast & photos').click()
  await pawn.click()
  await expect(pawn.locator('img')).toHaveAttribute('src', /^data:image\//)
  await button(dialog, 'Remove').click()
  await expect(pawn.locator('img')).toHaveCount(0)
  await button(dialog, 'Apply').click()
  expect(uploads).toEqual([])
})

test('Comedy settings gate library content independently of capture effects', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  const setting = name => dialog.getByRole('switch', { name })
  await button(page, 'Settings').click()
  await expect(button(dialog, 'Full')).toHaveAttribute('aria-pressed', 'true')
  await expect(setting(/Slow motion/)).toBeChecked()
  await expect(setting(/Auto-zoom/)).toBeChecked()
  await setting(/Auto-zoom/).uncheck()
  await button(dialog, 'Comedy').click()
  await expect(setting(/Strong language/)).not.toBeChecked()
  await expect(setting(/Cheeky jokes/)).not.toBeChecked()
  await expect(setting(/Physical comedy/)).toBeChecked()
  await expect(setting(/Slow motion/)).toBeChecked()
  await expect(setting(/Auto-zoom/)).not.toBeChecked()
  await setting(/Cheeky jokes/).check()
  await button(dialog, 'Off').click()
  await button(dialog, 'Apply').click()
  await button(page, 'Move library').click()
  await expect(button(dialog, 'The royal apology')).toBeVisible()
  await expect(dialog.locator('.patter')).toBeHidden()
  await button(dialog, 'Close').click()
  await button(page, 'Settings').click()
  await expect(setting(/Auto-zoom/)).not.toBeChecked()
  await button(dialog, 'Comedy').click()
  await expect(setting(/Strong language/)).not.toBeChecked()
  await setting(/Cheeky jokes/).uncheck()
  await button(dialog, 'Normal').click()
  await button(dialog, 'Apply').click()
  await button(page, 'Move library').click()
  await expect(button(dialog, 'The royal apology')).toHaveCount(0)
  const exchange = dialog.locator('#exchange')
  await expect(exchange).toBeVisible()
  await expect(exchange).not.toBeEmpty()
  const first = await exchange.textContent()
  await button(dialog, 'Next exchange').click()
  await expect(exchange).not.toHaveText(first)
})

test('Move library plays a chosen capture and keeps preview choices separate from the game', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  await button(page, 'Move library').click()
  await button(dialog, 'Captures').click()
  await button(dialog, 'Knight').click()
  await expect(dialog.getByRole('button', { name: /Knight takes Queen/ })).toHaveCount(2)
  await expect(dialog.getByRole('button', { name: /Tip jar/ })).toHaveCount(0)
  await dialog.getByRole('button', { name: /Flying lesson.*Knight takes Knight/ }).click()
  await expect(dialog.locator('#clip-name')).toHaveText('Flying lesson')
  await dialog.getByRole('button', { name: /Double toast.*Knight takes Knight/ }).click()
  await expect(dialog.locator('#billing')).toHaveText('Knight takes Knight')
  const timeline = dialog.getByRole('slider', { name: 'Animation position' })
  await timeline.press('Home')
  await expect(timeline).toHaveValue('0')
  await dialog.getByLabel('Playback speed').selectOption({ label: '0.25×' })
  await button(dialog, 'Loop').click()
  await expect(button(dialog, 'Loop')).toHaveAttribute('aria-pressed', 'true')
  await button(dialog, 'Replay').click()
  await expect.poll(async () => Number(await timeline.inputValue())).toBeGreaterThan(0)
  await button(dialog, 'Pause animation').click()
  await timeline.press('End')
  await expect(timeline).toHaveValue('1000')
  await button(dialog, 'Next animation').click()
  await expect(dialog.locator('#billing')).not.toHaveText('Knight takes Knight')
  await button(dialog, 'Previous animation').click()
  await expect(dialog.locator('#billing')).toHaveText('Knight takes Knight')
  await dialog.getByLabel('Preview piece set').selectOption({ label: '21st century' })
  await button(dialog, 'Another take').click()
  await button(dialog, 'Reset preview camera').click()
  await checkCanvas(dialog.locator('#preview'))
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('body')).toHaveAttribute('data-style', 'court')
  await expect(button(page, 'Undo')).toBeDisabled()
})
