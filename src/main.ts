import './ui/game.css'
import './ui/dialogs.css'
import './ui/responsive.css'
import './ui/language.css'
import './ui/team.css'
import './ui/thumbnails.css'
import {initLocale,russian,localize} from './i18n'
import { Session } from './game/session'
import { defaults } from './game/options'
import { $ } from './ui/icons'
import { readScreening } from './library/links'
import { readCode } from './online/invite'
import {takeInvitation} from './online/nearby'

async function start() {
  // The standalone build embeds its styles. The site starts with a
  // nonblocking sheet, and switches to it before measuring fonts or the board.
  const sheets=document.querySelectorAll<HTMLLinkElement>('link[data-board-style]')
  await Promise.all([...sheets].map(async sheet=>{
    if(!sheet.sheet&&!document.documentElement.classList.contains('load-error')){
      await new Promise<void>(done=>{
        sheet.addEventListener('load',()=>done(),{once:true})
        sheet.addEventListener('error',()=>done(),{once:true})
      })
    }
    sheet.media='all'
  }))
  if(document.documentElement.classList.contains('load-error'))return
  // A failed stylesheet can still need a full reload. Consume the private
  // invitation only when the app can open it, before creating any UI.
  const direct=takeInvitation()
  initLocale()
  // Board labels are drawn once on a canvas. Prime Latin coordinates along
  // with the UI, requesting one alphabet per call. WebKit can keep a mixed
  // range (even a Cyrillic phrase with a space) pending after both load.
  if(document.fonts?.load){
    const samples=russian()?['Ход','e4']:['e4']
    const ready=Promise.allSettled(samples.flatMap(word=>[
      document.fonts.load('700 17px Source',word),
      document.fonts.load('800 24px "Nunito Variable"',word),
    ]))
    // A missing or slow font must never prevent a game from starting.
    await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,450))])
  }
  const options=defaults()
  if(import.meta.env.DEV) {
    const view=new URLSearchParams(location.search).get('view')
    if(view==='modern'||view==='medieval'||view==='festival') options.style=view
  }
  const game=new Session(options)
  const screening=readScreening(location.href)
  const code=readCode(location.hash)
  if(direct)game.menu.invitation('',direct)
  else if(code)game.menu.invitation(code)
  else if(screening){
    // A viewer pauses the match. Draw the opening position behind it first.
    game.main.tick(game.time)
    game.menu.rehearse(undefined,screening)
  }
  if(import.meta.env.DEV) {
    Object.assign(window,{stage:game.main.stage,game})
    import.meta.hot?.dispose(()=>game.dispose())
  }
}
start().catch(err=>{
  console.error(err)
  $('#game').innerHTML='<div class="fatal"><h1>Chess Ruckus</h1><p>The 3D board couldn’t load. Try reloading with WebGL enabled.</p><button type="button" class="action gold">Reload</button></div>'
  localize($('#game'))
  $('.fatal button').onclick=()=>location.reload()
})
