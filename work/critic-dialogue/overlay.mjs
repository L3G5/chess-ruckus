// In-memory comparison only. Loads edited dialogue in this Node process alone.
// No source files are written. The production module identities and tests are unchanged.
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { transformSync } from 'esbuild'
const manifest=JSON.parse(readFileSync(new URL('./review.json',import.meta.url),'utf8'))
const revisions=new Map()
for(const {file,id,beat,before,after} of manifest){
  const path=new URL('../../'+file,import.meta.url)
  let input=revisions.get(path.pathname)??readFileSync(path,'utf8')
  for(const [k,from] of before.entries()){
    const to=after[k]
    if(from===to||["'",'"'].some(q=>input.includes(q+to+q)))continue
    const candidates=["'",'"'].filter(q=>input.includes(q+from+q))
    if(candidates.length!==1)throw new Error('Missing source for '+id+'#'+beat+' '+from)
    const q=candidates[0]
    if(input.split(q+from+q).length!==2||to.includes(q))throw new Error('Ambiguous source for '+from)
    input=input.replace(q+from+q,q+to+q)
  }
  revisions.set(path.pathname,input)
}
let reported=false
registerHooks({
  load(url,ctx,next){
    if(!url.startsWith('file:'))return next(url,ctx)
    const path=new URL(url).pathname
    const input=revisions.get(path)
    if(!input)return next(url,ctx)
    if(!reported){console.log('Testing the dialogue overlay in memory, '+manifest.length+' draft rows');reported=true}
    return {format:'module',shortCircuit:true,source:transformSync(input,{loader:'ts',format:'esm',target:'es2022'}).code}
  }
})
