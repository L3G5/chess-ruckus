import {existsSync,readdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright'

export function systemBrowser() {
  if(process.env.CHROME_PATH) return process.env.CHROME_PATH
  if(existsSync(chromium.executablePath())) return
  const cache=join(homedir(),'.cache/ms-playwright')
  if(!existsSync(cache)) return
  const shell=readdirSync(cache).filter(name=>name.startsWith('chromium_headless_shell-')).sort().pop()
  if(shell) return join(cache,shell,'chrome-headless-shell-linux64/chrome-headless-shell')
}

export async function browser(args=[]) {
  return chromium.launch({executablePath:systemBrowser(),headless:true,args})
}
