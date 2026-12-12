import { defineConfig } from '@playwright/test'
import { systemBrowser } from './work/qa/browser.mjs'

const port = Number(process.env.PLAYWRIGHT_PORT || 5279)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  outputDir: 'work/browser-suite/screens/test-results',
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL,
    viewport: { width: 1120, height: 720 },
    launchOptions: { executablePath: systemBrowser() },
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `node work/browser-suite/server.mjs ${port}`,
    url: baseURL,
    timeout: 60_000,
  },
})
