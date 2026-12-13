import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const home='work/ru-spectator-reel'
export const screens=home+'/screens/'
mkdirSync(screens,{recursive:true})
export const url='http://127.0.0.1:5589/'
export const styles=['court','medieval','modern','festival']
export const roles=['p','n','b','r','q','k']
export const save=(name,png)=>writeFileSync(screens+name+'.png',Buffer.from(png.split(',')[1],'base64'))
export async function run(rehearsal){
  const server=await createServer({
    configFile:false,envFile:false,cacheDir:home+'/.cache',logLevel:'error',
    optimizeDeps:{entries:[],include:['three','lucide']},
    server:{host:'127.0.0.1',port:5589,strictPort:true,hmr:false,watch:null},
  })
  let driver
  try {
    await server.listen()
    driver=await browser(['--enable-unsafe-swiftshader'])
    const page=await driver.newPage({viewport:{width:1366,height:768}})
    page.on('pageerror',error=>{console.error(error);process.exitCode=1})
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    page.setDefaultTimeout(18000)
    await rehearsal(page)
  } finally {
    await driver?.close()
    await server.close()
  }
}
