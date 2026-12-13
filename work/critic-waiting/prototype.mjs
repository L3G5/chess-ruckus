// Local measurement only. Apply small independent changes to the exact
// dist under test, asserting each replacement. Keep its original URLs.
import {cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const dir=process.env.DIST||here+'cache/original'
for (const id of process.argv.slice(2)){
  assert.match(id,/^[a-z-]+$/)
  const options=id.split('-')
  const out=here+'prototype/'+id
  cpSync(dir,out,{recursive:true})
  const find=name=>out+'/assets/'+readdirSync(out+'/assets').find(f=>f.startsWith(name+'-')&&f.endsWith('.js'))
  const index=find('index'),html=out+'/index.html'
  function replace(file,pattern,replacement){
    const from=readFileSync(file,'utf8')
    const next=from.replace(pattern,replacement)
    assert.notEqual(next,from,'Failed '+pattern)
    writeFileSync(file,next)
  }
  if(options.includes('font')){
    // Remove priming for the opening board. Only Fantasy uses Nunito
    // for canvas lettering, others draw system Georgia. CSS primes its own UI.
    replace(index,/if\(Ro\(\),document\.fonts\?\.load\)\{.{50,380}?450\)\)\]\)\}/,'Ro();')
  }
  if(options.includes('order')){
    const source=readFileSync(html,'utf8')
    const mods=source.match(/  <link rel="modulepreload".*?>/g)
    const sheet=source.match(/  <link rel="stylesheet".*?>/)[0]
    const file=link=>link.match(/href="([^"]+)"/)[1]
    const bytes=link=>gzipSync(readFileSync(out+'/'+file(link))).length
    const lines=[...mods].sort((a,b)=>bytes(b)-bytes(a))
    const preload='  <link rel="preload" as="style" crossorigin href="'+file(sheet)+'">'
    replace(html,mods.join('\n'),preload+'\n'+lines.join('\n'))
  }
  if(options.includes('source')){
    const file=lang=>readdirSync(out+'/assets').find(f=>f.startsWith('source-sans-3-'+lang+'-'))
    const first='  <link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/'+file('latin')+'">'
    const ru='  <script>if(document.documentElement.lang==="ru"){const f=document.createElement("link");f.rel="preload";f.as="font";f.type="font/woff2";f.crossOrigin="anonymous";f.href="./assets/'+file('cyrillic')+'";document.head.append(f)}</script>'
    replace(html,'  <script type="module"',first+'\n'+ru+'\n  <script type="module"')
    replace(index,',document.fonts.load(\'800 24px "Nunito Variable"\',l)','')
  }
  if(options.includes('retry')){
    replace(html,/document\.addEventListener\('DOMContentLoaded',[\s\S]*?\{once:true\}\)/,`document.addEventListener("click",e=>{
        if(e.target?.closest?.("#welcome button")&&(!failed.size||!reloadGame()))location.reload()
      })`)
    replace(html,'if(reloadGame())return','setTimeout(()=>{if(!reloadGame())root.classList.add("load-error")},80);return')
  }
}
