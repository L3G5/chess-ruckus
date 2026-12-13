import { opposite, squareName, type Color, type Piece, type Role } from '../../work/chess/index'
import {bindText,either,t,label,localeCode,localeTitle,pieceName} from '../i18n'
import { type Match, type Selection } from '../game/match'
import { levelName, roleName, sideName, variantName, type Options } from '../game/options'
import { $, button, escapeHTML, glyphs, icon } from './icons'
import type { Signals } from '../online/signals'
import { partnerBrief, signalControl } from './team'
import { preparePortraits, imageOf } from './portraits'
import type { Photos } from '../art/stage'
import type { Show } from '../art/show'
import { Deliveries } from '../../work/room-handoff'

const people = (player:boolean) => `
  <section class="person" id="${player?'player':'opponent'}">
    <div class="medallion"><div class="portrait"></div><i class="side-pip"></i></div>
    <div class="player-data">
      <h2></h2>
      <p></p>
      <div class="takes"></div>
    </div>
  </section>`

export const room = `
  <header class="masthead">
    <div id="lettering"><i></i><h1>Chess Ruckus</h1><i></i></div>
    <img id="wordmark" alt="Chess Ruckus" draggable="false">
  </header>
  <nav class="utility" aria-label="Game settings">
    <button class="icon-btn" id="locale" type="button" data-do="locale"></button>
    ${button('Mute sound','Volume2','sound')}
    ${button('Settings','Settings','settings')}
    ${button('Full screen','Maximize','fullscreen')}
  </nav>
  <div id="players">${people(false)}<div class="versus" aria-hidden="true"><i></i><span>vs</span><i></i></div>${people(true)}</div>
  <div id="arena">
    <canvas id="board" aria-label="Chess board. Use the arrow keys to move and Enter to choose." tabindex="0" role="application"></canvas>
    <div class="ghost" hidden></div>
    <div id="bubble" role="status" hidden></div>
  </div>
  <button id="backdrop" data-do="expand" tabindex="-1" aria-label="Back to your board"></button>
  <section id="partner" aria-label="Partner board" hidden>
    <header><b>Partner</b><button id="switch-board" data-do="switch" aria-keyshortcuts="B" hidden></button><span id="b-turn"></span></header>
    <canvas id="other" aria-label="Live partner board"></canvas>
    <div id="b-reserve"></div>
    ${signalControl}
    <button type="button" id="partner-expand" data-do="expand" aria-controls="other" aria-label="Enlarge partner board">${icon('ZoomIn',18)}</button>
  </section>
  <nav class="actions" aria-label="Game actions">
    ${button('New game','Plus','new','action gold',true)}
    <div class="minor-actions">
      ${button('Undo','Undo2','undo','action',true)}
      ${button('Room','Users','room','action',true).replace('<button','<button hidden')}
      ${button('Flip board','RefreshCw','flip','action',true)}
      ${button('Moves','ScrollText','moves','action',true)}
      ${button('Cast & photos','Drama','cast','action',true)}
      ${button('Move library','BookOpen','library','action',true)}
    </div>
    ${button('Resign','Flag','resign','quiet-action',true)}
  </nav>
  <div id="pockets" hidden>
    <div id="them-pocket"></div>
    <div id="my-pocket"></div>
    <aside id="reserve-card" popover="auto" role="dialog" aria-labelledby="reserve-title" class="board-pop"></aside>
  </div>
  <output id="reserve-live" class="screen-reader" aria-live="polite"></output>
  <div id="news">
    <button type="button" data-do="new" id="format" title="Change game type"></button>
    <i class="diamond"></i>
    <span id="turn"></span>
    <button type="button" id="skip" data-do="skip" aria-keyshortcuts="S" hidden>${icon('SkipForward',16)}<span></span></button>
    <button type="button" id="last" data-do="replay" aria-keyshortcuts="V" hidden>${icon('CirclePlay',17)}<span></span></button>
  </div>
  <div class="view-tools" aria-label="Camera controls">
    ${button('Reset view','Move3D','reset')}
    ${button('Zoom out','Minus','out')}
    ${button('Zoom in','Plus','in')}
  </div>
  ${button('How to play','CircleHelp','help','hint icon-btn')}
  <output id="notice" hidden></output>
  <output id="live" class="screen-reader" aria-live="polite"></output>
  <div id="pop-shield" aria-hidden="true"></div>
  <dialog id="modal"></dialog>
`

export function pocketTokens(list:Piece[],small=false) {
  const counts=new Map<Role,number>()
  list.forEach(p=>counts.set(p.role,(counts.get(p.role)??0)+1))
  return [...counts].map(([role,n])=>
    `<span class="take-token" role="img" aria-label="${n} × ${t(roleName[role])}" title="${n} × ${t(roleName[role])}">${icon(role,small?14:18,2)}${n>1?'<small>'+n+'</small>':''}</span>`).join('')
}

export class Hud {
  private noticeTimer=0
  private waitHint?:Animation
  private skipVisible=false
  private nearBlack=false
  private identify:(piece:Piece)=>string=piece=>roleName[piece.role]
  private photos:Photos=new Map()
  private style:Options['style']='court'
  private chrome:()=>void
  constructor(private root:HTMLElement) {
    root.innerHTML=room
    // Touch browsers can dispatch a synthetic click to the control exposed
    // when light dismiss hides this surface on pointerup.
    const shield=$('#pop-shield')
    shield.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
    shield.addEventListener('pointerdown',e=>shield.setPointerCapture(e.pointerId))
    // Some browsers withhold light dismiss after a swipe.
    const dismiss=()=>this.rootPopover?.hidePopover()
    shield.addEventListener('pointerup',dismiss)
    shield.addEventListener('click',dismiss)
    this.chrome=bindText(root)
    this.language()
  }
  allowSkip(allow:boolean){
    if(this.skipVisible===allow)return
    this.skipVisible=allow
    this.waitHint?.cancel()
    const skip=$('#skip'),restore=!allow&&document.activeElement===skip
    $('#turn').hidden=allow
    skip.hidden=!allow
    if(restore)$('#board').focus({preventScroll:true})
  }
  libraryLabel(){
    const short=matchMedia('(max-aspect-ratio:6/5)').matches||
      this.root.classList.contains('tandem')&&matchMedia('(min-height:571px) and (max-height:720px)').matches
    const title=short?either('Move library','Сцены · Библиотека'):t('Move library')
    $('nav [data-do=library]').setAttribute('aria-label',title)
  }
  language(){
    this.chrome()
    this.libraryLabel()
    const skip=$('#skip')
    $('span',skip).textContent=either('Skip','Дальше')
    skip.title=either('Finish this animation (S)','Завершить эту анимацию (S)')
    skip.setAttribute('aria-label',either('Skip this animation','Дальше · Завершить эту анимацию'))
    const button=$('#locale')
    button.textContent=localeCode()
    button.setAttribute('aria-label',button.title=localeTitle())
    delete $('[data-do="resign"]').dataset.ended
    $('#notice').hidden=true
  }
  init(options:Options,identify:(piece:Piece)=>string,photos:Photos) {
    if(this.rootPopover)this.rootPopover.hidePopover()
    this.deliveries.clear()
    this.identify=identify
    $('#reserve-live').textContent=''
    this.photos=photos
    this.style=options.style
    document.body.dataset.style=options.style
    preparePortraits(options.style==='modern'?'rivals':'players')
    const logo=$<HTMLImageElement>('#wordmark')
    if(options.style==='festival'&&!logo.hasAttribute('src')){
      logo.src='./art/wordmark.webp'
      logo.decode().then(()=>document.documentElement.classList.add('art-logo'),
        ()=>logo.removeAttribute('src'))
    }
    const bug=options.variant==='bughouse'
    this.root.classList.toggle('tandem',bug)
    this.root.classList.toggle('local',options.players==='local')
    $('[data-do="room"]').hidden=options.players!=='online'
    $('[data-do="undo"]').hidden=options.players==='online'
    $('#switch-board').hidden=options.players!=='local'
    $('#partner b').hidden=options.players==='local'
    this.expand(false,false)
    $('#partner').hidden=$('#pockets').hidden=!bug
    $('#partner').dataset.ally=opposite(options.side)
    $('#partner b').title=either('Your ally plays '+sideName[opposite(options.side)],
      'Напарник играет '+(options.side==='w'?'чёрными':'белыми'))
    $('#format').innerHTML=label(variantName[options.variant]+(options.variant==='chess960'?' #'+options.index:''))+icon('ChevronDown',15)
    this.sound(options.sound)
  }

  get rootPopover(){
    return typeof this.root.showPopover==='function'?this.root.querySelector<HTMLElement>('.board-pop:popover-open'):null
  }
  get expanded(){return this.root.classList.contains('expanded')}
  expand(on:boolean,focus=true){
    this.root.classList.toggle('expanded',on)
    const partner=$('#partner')
    partner.setAttribute('role',on?'dialog':'region')
    if(on) partner.setAttribute('aria-modal','true')
    else partner.removeAttribute('aria-modal')
    const control=$('#partner-expand')
    control.innerHTML=icon(on?'Minimize':'ZoomIn',18)
    control.setAttribute('aria-expanded',String(on))
    control.setAttribute('aria-label',t(on?'Shrink partner board':'Enlarge partner board'))
    for(const el of this.root.querySelectorAll<HTMLElement>(':scope > :not(#partner, #backdrop, #pop-shield, dialog)')) el.inert=on
    if(focus) control.focus({preventScroll:true})
  }

  sound(on:boolean) {
    const control=$('[data-do="sound"]')
    control.setAttribute('aria-label',control.title=t(on?'Mute sound':'Enable sound'))
    control.innerHTML=icon(on?'Volume2':'VolumeX')
  }

  fullScreen(on:boolean) {
    const control=$('[data-do="fullscreen"]')
    control.setAttribute('aria-label',control.title=t(on?'Exit full screen':'Full screen'))
    control.innerHTML=icon(on?'Minimize':'Maximize')
  }

  private near(match:Match):Color{
    if(match.bothSides)return this.nearBlack?'b':'w'
    return match.side(match.view)
  }

  private player(match:Match,side:Color,playing:boolean,selected?:Piece) {
    const isPlayer=side===this.near(match)
    const shared=match.bothSides
    const human=match.human(match.view,side)
    const boardName=match.view?'Board B':'Board A'
    const box=$(isPlayer?'#player':'#opponent')
    box.dataset.color=side
    box.classList.toggle('active',match.home.turn===side&&!playing&&!match.outcome&&!match.waiting&&!match.disconnected&&!match.roomClosed)
    const face=$('.portrait',box)
    if(selected?.color===side){
      const photo=this.photos.get(selected.id)
      face.innerHTML=photo?'<img class="chosen-face" alt="" src="'+escapeHTML(photo)+'">':imageOf(selected,this.style)
    }else if(face.firstChild)face.replaceChildren()
    const name=shared?sideName[side]:isPlayer?(match.local&&match.view===1?'Teammate':'You'):
      human?'Opponent':side==='b'?'Oswald':'Edwin'
    box.classList.toggle('teammate',name==='Teammate')
    box.classList.remove('picked')
    $('h2',box).textContent=t(name)
    $('p',box).textContent=label(shared?(match.bughouse?boardName:side==='w'?'Player 1':'Player 2'):
      human?sideName[side]:('CPU · '+levelName[match.options.level]))
    $('.takes',box).innerHTML=match.bughouse?'':pocketTokens(match.capturedBy(side,match.view))
    box.setAttribute('aria-label',t(name)+', '+t(shared&&match.bughouse?boardName:sideName[side]))
  }

  update(match:Match,selection:Selection|null=null,playing=false,nearBlack=false,signals?:Signals) {
    this.nearBlack=nearBlack
    this.root.classList.toggle('shared',match.bothSides)
    const picked=selection&&('square' in selection?match.home.board[selection.square]:selection.reserve)
    this.player(match,'w',playing,picked??undefined)
    this.player(match,'b',playing,picked??undefined)
    const side=match.movable
    const outcome=match.outcome
    const status=match.status(match.view)
    const last=match.last(match.view)
    const turn=$('#turn')
    if(picked&&selection){
      const box=$(picked.color===this.near(match)?'#player':'#opponent')
      const actor=t(this.identify(picked))
      box.classList.add('picked')
      box.style.setProperty('--letters',String(Math.max(1,actor.length)))
      const square='square' in selection?squareName(selection.square):t('reserve')
      box.setAttribute('aria-label',actor+', '+pieceName(picked.color,picked.role)+', '+square)
      $('h2',box).textContent=actor
      $('p',box).innerHTML=t(roleName[picked.role])+('square' in selection?' · '+squareName(selection.square):
        '<span class="reserve-label"> · '+t('reserve')+'</span>')
    }
    const toMove=(side:Color)=>sideName[side]+' to move'
    const action=match.roomClosed?'Room closed':match.disconnected?'Paused':match.waiting?either('Updating…','Обновление…'):
      (match.local||match.online)&&!match.human(match.view,match.home.turn)?either('Bot thinking…','Бот думает…'):
      match.bothSides||match.local?toMove(match.home.turn):
      match.playersTurn?'Your move':match.online?'Their move':'Thinking…'
    const caption=outcome?(match.local||match.online?match.resultTitle():outcome.winner?outcome.winner===match.side(outcome.board)?'You win':'You lose':'Draw')
      :playing?'Moving…':action
    const prefix=match.bughouse&&(match.local||match.online)&&!outcome?(match.view?'B · ':'A · '):''
    const check=status.check&&!outcome&&!playing&&!match.roomClosed?t('Check!')+' ':''
    const statusText=prefix+check+t(caption)
    if(turn.textContent!==statusText)this.waitHint?.cancel()
    turn.textContent=statusText
    turn.classList.toggle('warning',status.check&&!outcome)
    if(!playing)this.announce(match,t(caption))
    $('#last').hidden=!last
    if(last) {
      const text=last.before.fullmove+(last.before.turn==='w'?'. ':'… ')+last.result.san
      $('#last span').textContent=text
      const control=$('#last')
      control.setAttribute('aria-label',control.title=either('Replay '+text+' in close-up (V)','Повторить ход '+text+' крупным планом (V)'))
    }
    $<HTMLButtonElement>('[data-do="undo"]').disabled=!match.canUndo
    $('[data-do="room"]').classList.toggle('rejoin',match.disconnected)
    const resign=$<HTMLButtonElement>('[data-do="resign"]')
    resign.disabled=match.online&&!outcome&&(match.disconnected||match.waiting)
    if(resign.dataset.ended!==String(!!outcome)) {
      resign.dataset.ended=String(!!outcome)
      const label=t(outcome?'Result':'Resign')
      resign.setAttribute('aria-label',resign.title=label)
      resign.innerHTML=icon(outcome?'Crown':'Flag')+'<span>'+label+'</span>'
    }
    if(!match.bughouse) return
    const reserves=match.home.pockets
    const partner=match.positions[match.away]
    const ally=match.side(match.away)
    $('#partner').dataset.ally=ally
    if(match.local){
      const board=match.away?'B':'A'
      const control=$('#switch-board')
      control.innerHTML=t('Board '+board)+icon('ArrowLeftRight',16)
      control.dataset.turn=partner.turn
      control.setAttribute('aria-label',control.title=either('Play on board ','Играть на доске ')+board+' · '+t(toMove(partner.turn))+' (B)')
    }
    partnerBrief(match,signals)
    $('#b-reserve').innerHTML=['w','b'].map(c=>{
      const color=c as Color
      return `<span>${t(match.bothSides?sideName[color]:color===ally?'Ally':'Rival')} ${pocketTokens(partner.pockets[color],true)||'—'}</span>`
    }).join('')
    const lower=$('#my-pocket'),upper=$('#them-pocket')
    const near=this.near(match)
    lower.dataset.color=near
    upper.dataset.color=opposite(near)
    this.deliveries.arrange(match)
    const pocket=side===near?lower:upper
    const other=side===near?upper:lower
    const prev=(document.activeElement as HTMLElement|null)?.dataset.drop
    other.classList.remove('playable')
    pocket.classList.add('playable')
    const theirs=reserves[opposite(side)]
    const labelOther=t(match.bothSides?sideName[opposite(side)]+' reserve':'Their reserve')
    other.classList.toggle('grouped',theirs.length>2)
    pocket.classList.remove('grouped')
    other.innerHTML='<span class="other-label" data-n="'+theirs.length+'" title="'+labelOther+'">'+labelOther+'</span>'+
      (pocketTokens(theirs)||'<span>—</span>')
    const mine=reserves[side]
    const label=t(match.bothSides?sideName[side]+' reserve':'Your reserve')
    const title=label+' · '+mine.length
    const all=either('Show all reserve pieces','Показать весь резерв')
    const more=mine.length>1&&typeof HTMLElement.prototype.showPopover==='function'
    const trigger=more?'<button type="button" id="tray-open" aria-haspopup="dialog" popovertarget="reserve-card" title="'+all+
      '" aria-label="'+all+' · '+title+'"><span>'+label+'</span><b>'+mine.length+'</b>'+icon('ChevronDown',14)+'</button>':'<span>'+label+'</span>'
    const picker=$('#reserve-card')
    const focus=document.activeElement
    const keep=focus?.id==='tray-open'
    const chosen=(focus as HTMLElement|null)?.dataset.pick
    if(this.rootPopover===picker&&(!more||this.activePocket!==pocket||picker.dataset.key!==match.view+side))
      picker.hidePopover()
    const choices:string[]=[]
    const html=trigger+(mine.length?mine.map((p,i)=>{
      const name=escapeHTML(t(this.identify(p))),photo=this.photos.get(p.id)
      const token=(photo?'<img alt="" src="'+escapeHTML(photo)+'">':'')+icon(p.role,22)
      const active=!!(selection&&'reserve' in selection&&p.id===selection.reserve.id)
      if(more)choices.push(`<button data-pick="${i}" aria-pressed="${active}" ${!match.playersTurn||playing?'disabled':''}>
        <i class="pocket-token">${token}</i><span>${name}<small>${t(roleName[p.role])}</small></span></button>`)
      return `<button class="pocket-token" data-drop="${i}" title="${either('Drop ','Из резерва — ')}${t(roleName[p.role])} · ${name}" aria-label="${either('Drop ','Из резерва — ')}${t(roleName[p.role])} ${i+1}, ${name}" aria-pressed="${active}" ${!match.playersTurn||playing?'disabled':''}>${token}</button>`
    }).join(''):'<small>'+t('Waiting for a capture')+'</small>')
    if(html!==this.pocketHTML||this.activePocket!==pocket){
      if(this.activePocket!==pocket){
        this.activePocket=pocket
        pocket.scrollLeft=0
        other.scrollLeft=0
      }
      pocket.classList.toggle('multiple',more)
      other.classList.remove('multiple')
      pocket.innerHTML=this.pocketHTML=html
      picker.dataset.key=match.view+side
      picker.innerHTML=more?'<header><h3 id="reserve-title">'+title+
        '</h3><button type="button" class="pop-close" popovertarget="reserve-card" popovertargetaction="hide" aria-label="'+t('Close')+'">'+
        icon('X',18)+'</button></header><div class="all-pieces">'+choices.join('')+'</div>':''
      if(keep&&more)$('#tray-open').focus({preventScroll:true})
      if(chosen!==undefined&&this.rootPopover===picker)
        picker.querySelector<HTMLButtonElement>('[data-pick="'+chosen+'"]')?.focus({preventScroll:true})
      if(selection&&'reserve' in selection)
        pocket.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
      if(prev!==undefined) pocket.querySelector<HTMLButtonElement>('[data-drop="'+prev+'"]')?.focus({preventScroll:true})
    }
  }
  private activePocket?:HTMLElement
  private pocketHTML=''

  readonly deliveries=new Deliveries()
  received(match:Match,board:0|1,p:Piece,origin?:{show:Show,square:number}){
    const notify=!match.outcome&&(match.bothSides||p.color===match.side(board))
    this.deliveries.receive(match,board,p,notify,origin)
    if(!notify)return
    const dest=match.bothSides?t(sideName[p.color]+' reserve'):board===match.view?t('Your reserve'):t('Teammate')
    const text=t(board?'Board B':'Board A')+' · '+dest+' + '+t(roleName[p.role])
    const target=$('#reserve-live')
    // Repeated deliveries of the same role should be announced separately.
    target.replaceChildren(document.createTextNode(text))
  }

  wait(){
    // Draw attention to the current translated status without leaving a
    // toast behind after the piece lands or covering up a conversation.
    const turn=$(this.skipVisible?'#skip':'#turn')
    this.waitHint?.cancel()
    this.waitHint=turn.animate([{boxShadow:'0 0 0 4px #f5c66180',backgroundColor:'#8b572280'},
      {boxShadow:'0 0 0 4px transparent',backgroundColor:'transparent'}],{duration:650,easing:'ease-out'})
  }

  notice(message:string,ms=2400) {
    const output=$('#notice')
    clearTimeout(this.noticeTimer)
    output.textContent=t(message)
    output.hidden=false
    this.noticeTimer=window.setTimeout(()=>{output.hidden=true},ms)
  }

  drag(piece:Piece|undefined,x:number,y:number) {
    const el=$('.ghost')
    el.hidden=!piece
    if(!piece) return
    el.textContent=glyphs[piece.role]
    el.dataset.color=piece.color
    el.style.left=x+'px'
    el.style.top=y+'px'
  }
  private announce(match:Match,state:string) {
    const board=match.outcome?.board??match.view
    const last=match.last(board)
    const parts:string[]=[]
    if(match.bughouse)parts.push(t(board?'Board B':'Board A'))
    if(last){
      const {piece,move,status}=last.result
      const prep=move.drop?either(' from reserve to ',' из резерва на '):
        move.capture===undefined?either(' to ',' на '):either(' captures on ',' берёт на ')
      const description=move.castle?t(move.castle==='king'?'Kingside castling':'Queenside castling'):
        pieceName(piece.color,piece.role)+prep+squareName(move.to)
      parts.push(description)
      if(move.promotion)parts.push(either('Promotion','Превращение')+' — '+t(roleName[move.promotion]))
      if(status.check)parts.push(status.reason==='checkmate'?either('Checkmate','Мат'):either('Check','Шах'))
    }
    parts.push(state)
    const label=parts.join('. ')+'.'
    const live=$('#live')
    if(live.textContent!==label)live.textContent=label
  }
}
