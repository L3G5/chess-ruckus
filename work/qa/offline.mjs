// Optional single file. Leave the normal Pages build and its cacheable URLs alone.
import {build} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

const dir='offline'
const name=dir+'/Chess-Ruckus.html'
const contents=file=>readFileSync(file,'utf8')
const art=file=>{
  assert.match(file,/^[a-z-]+\.(webp|svg)$/)
  const mime=file.endsWith('.svg')?'image/svg+xml':'image/webp'
  return 'data:'+mime+';base64,'+readFileSync('public/art/'+file).toString('base64')
}
function replace(source,token,value){
  assert.ok(source.includes(token),'Missing file-mode entry point '+token)
  return source.replace(token,()=>value)
}

// Keep a single worker URL for the page lifetime. Revoking it immediately
// after construction can race the worker script load on WebKit.
const worker=await build({
  configFile:false,envFile:false,logLevel:'warn',
  build:{write:false,target:'es2022',rollupOptions:{
    input:resolve('work/chess/worker.ts'),output:{format:'iife',inlineDynamicImports:true},
  }},
})
assert.equal(worker.output.length,1)
assert.equal(worker.output[0].type,'chunk')
const workerCode=JSON.stringify(worker.output[0].code)

// Portrait sheets get one shared URL per cast, so thumbnails stay small.
const plugin={
  name:'chess-ruckus-offline',enforce:'pre',
  transform(source,id){
    if(id===resolve('work/chess/bot.ts')){
      return 'const chessURL=URL.createObjectURL(new Blob(['+workerCode+'],{type:"text/javascript"}))\n'+
        replace(source,"new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })",'new Worker(chessURL)')
    }
    if(id===resolve('src/ui/portraits.ts')){
      const sheets=['court','medieval','medieval-b','modern','modern-b','festival']
      const data=Object.fromEntries(sheets.map(key=>[key,art(key+'.webp').split(',')[1]]))
      return 'const sheets=Object.fromEntries(Object.entries('+JSON.stringify(data)+').map(([key,value])=>'+
        '[key,URL.createObjectURL(new Blob([Uint8Array.from(atob(value),ch=>ch.charCodeAt(0))],{type:"image/webp"}))]))\n'+
        replace(source,"import.meta.env.BASE_URL+\n    'art/'+style+(partner?'-b':'')+'.webp);",
          "sheets[style+(partner?'-b':'')]+');")
    }
    if(id===resolve('src/art/finish.ts'))return replace(source,"import.meta.env.BASE_URL+'art/woods.webp'",JSON.stringify(art('woods.webp')))
    if(id===resolve('src/ui/hud.ts'))return replace(source,'./art/wordmark.webp',art('wordmark.webp'))
    if(id===resolve('src/library/library.ts'))return replace(source,'previewLink(location.href,',
      "previewLink('https://l3g5.github.io/chess-ruckus/',")
  },
}

const result=await build({
  configFile:false,envFile:false,base:'./',logLevel:'warn',
  plugins:[plugin],
  build:{write:false,target:'es2022',assetsInlineLimit:2_000_000,cssCodeSplit:false,
    modulePreload:false,chunkSizeWarningLimit:6000,
    rollupOptions:{input:resolve('src/main.ts'),output:{inlineDynamicImports:true,format:'iife'}}},
})
const chunks=result.output.filter(f=>f.type==='chunk')
const sheets=result.output.filter(f=>f.type==='asset'&&f.fileName.endsWith('.css'))
assert.equal(chunks.length,1)
assert.equal(sheets.length,1)
assert.equal(result.output.length,2,'All scripts, fonts and art should be embedded')
const js=chunks[0].code.replace(/<\/script/gi,'<\\/script')
const css=String(sheets[0].source).replace(/url\((["']?)(?:[./]*art\/)([a-z-]+\.webp)\1\)/g,
  (_,q,file)=>'url("'+art(file)+'")')
for(const [,uri] of css.matchAll(/url\(([^)]+)\)/g))assert.match(uri,/^["']?data:/)
const unwanted=js.match(/\/home\/|books_comedy|\.epub|file:\/\/\/|\/tmp\/|\.\/art\/|\.\/assets\//i)
assert.equal(unwanted?.[0],undefined,'Unexpected file reference at offset '+unwanted?.index)
const license=contents('public/THIRD_PARTY.txt')
assert.doesNotMatch(license,/<\/script/i)
const page=contents('index.html')
  .replace(/ *<link rel="preload"[^>]*>\n/,'')
  .replace('./art/crest.svg',()=>art('crest.svg'))
  .replace('</head>',()=>'<style>'+css+'</style>\n</head>')
  .replace('<script type="module" src="./src/main.ts"></script>',
    ()=>'<script type="text/plain" id="licenses">'+license+'</script>\n<script>'+js+'</script>')
assert.ok(!/<script[^>]+src=|<link[^>]+href=["']\./i.test(page),'Unexpected external dependency')
mkdirSync(dir,{recursive:true})
writeFileSync(name,page)
console.log('Wrote '+name+' ('+(Buffer.byteLength(page)/1_000_000).toFixed(2)+' MB)')
