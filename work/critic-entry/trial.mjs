// Inject the historical or proposed selectors into a local Vite build.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
function swap(source,token,replacement) {
  assert.ok(source.includes(token),'Changed source around '+token)
  return source.replace(token,replacement)
}
export function trial(mode) {
  assert.ok(['baseline','gallery','trial','poster'].includes(mode))
  const hold=mode==='trial'
  const poster=mode==='poster'
  return {name:'defer-obscured-imagery',enforce:'pre',transform(source,id) {
    if(id===resolve('src/library/library.css')){
      const original='#cinema{--backdrop:'
      const next='#cinema[data-set=court],#cinema[data-set=medieval]{--backdrop:'
      return swap(source,source.includes(original)?original:next,mode==='baseline'?original:next)
    }
    if(poster&&id===resolve('src/ui/game.css')){
      return swap(source,'body[data-style=court],body[data-style=medieval]',
        'body[data-style=court]:not(.clip-entry),body[data-style=medieval]')
    }
    if((hold||poster)&&id===resolve('src/main.ts')){
      const entry=swap(source,`  const game=new Session(options)
  const screening=readScreening(location.href)
  const code=readCode(location.hash)`,
        `  const code=readCode(location.hash)
  const screening=code?undefined:readScreening(location.href)
  if(screening) document.body.classList.add('clip-entry')
  const game=new Session(options)`)
      if(hold)return entry
      return swap(entry,'    game.menu.rehearse(undefined,screening)',
        `    game.menu.rehearse(undefined,screening)
    // Start loading the table behind the shared poster when the visitor
    // presses Play. Leaving the viewer directly also restores the table.
    const reveal=()=>document.body.classList.remove('clip-entry')
    $('#watch').addEventListener('click',reveal,{once:true})
    $('#modal').addEventListener('close',reveal,{once:true})`)
    }
    if(hold&&id===resolve('src/ui/hud.ts')){
      return swap(source,`    document.body.dataset.style=options.style
    preparePortraits(options.style==='modern'?'rivals':'players')`,
        `    const showBoardArt=()=>{
      document.body.dataset.style=options.style
      preparePortraits(options.style==='modern'?'rivals':'players')
    }
    // A shared scene covers the opening board until the library closes.
    if(document.body.classList.contains('clip-entry')){
      document.body.classList.remove('clip-entry')
      $('#modal').addEventListener('close',showBoardArt,{once:true})
    }else showBoardArt()`)
    }
  }}
}
