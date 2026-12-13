import { build } from 'vite'
import { resolve } from 'node:path'
import { readFileSync,readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const here=resolve('work/critic-entry')
for(const name of process.argv.slice(2)){
  const outDir=here+'/.cache/'+name
  const plugins=name==='current'?[]:[(await import('./trial.mjs')).trial(name)]
  await build({configLoader:'runner',cacheDir:here+'/vite',plugins,logLevel:'error',build:{outDir,emptyOutDir:true}})
  for(const f of readdirSync(outDir+'/assets').filter(f=>/\.(css|js)$/.test(f))){
    const raw=readFileSync(outDir+'/assets/'+f)
    console.log(name,f,raw.length,gzipSync(raw).length)
  }
}
