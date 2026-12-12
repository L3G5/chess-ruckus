/**
 * Compare all files from a Vite production build with the tree GitHub actually
 * built. Then test that tree mounted on a local server at the same project path.
 */
import { readFileSync,readdirSync } from 'node:fs'
import { resolve,relative,sep } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { checkGame } from './smoke.mjs'

const outDir=resolve(process.argv[2]??'dist')
const github=path=>JSON.parse(execFileSync('gh',['api','repos/L3G5/chess-ruckus/'+path],{encoding:'utf8'}))
const build=github('pages/builds/latest')
assert.equal(build.status,'built')
const files=github('git/trees/'+build.commit+'?recursive=1')
assert.equal(files.truncated,false)
const published=files.tree.filter(({type})=>type==='blob')
const local=readdirSync(outDir,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()&&!relative(outDir,f.parentPath).split(sep).includes('.git'))
  .map(f=>relative(outDir,resolve(f.parentPath,f.name)).split(sep).join('/')).sort()
assert.deepEqual(local,published.map(f=>f.path).sort())
for(const file of published) {
  const data=readFileSync(resolve(outDir,file.path))
  const hash=createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')
  assert.equal(hash,file.sha,file.path)
}
console.log('Matched all '+published.length+' files with the deployed build '+build.commit)
const srv=await preview({base:'/chess-ruckus/',build:{outDir},preview:{host:'127.0.0.1',port:5227},logLevel:'warn'})
try{await checkGame(srv.resolvedUrls.local[0],'released')}
finally{await srv.close()}
