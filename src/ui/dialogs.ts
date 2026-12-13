import { squareName, type Move, type Position, type Color } from '../../work/chess/index'
import { Director } from '../../work/writers-room/index'
import type { Session } from '../game/session'
import { Match, promotions, startingBoards, type BoardId } from '../game/match'
import { roleName, shuffledIndex, sideName, type Options } from '../game/options'
import { Stage, type Photos } from '../art/stage'
import { $, button, escapeHTML, icon, type Icon } from './icons'
import { castPanel, comedyPanel, matchPanel, settingsPanel, tips, wardrobes } from './panels'
import { Crop, loadPhoto, recastPhotos, sample, thumb } from './portraits'
import { Library, libraryMarkup, type Programme, type ReplayPart } from '../library/library'
import {availableClips,clipFromTurn} from '../library/catalogue'
import { curtainFor } from '../game/finale'
import { storyLabels } from '../library/timeline'
import { variantStory } from '../library/variants'
import { specialPlays } from '../../work/russian-comedy/variants'
import { curtains } from '../../work/russian-comedy/finales'
import {recordSignal} from './team'
import {currentRecord,refreshRecord} from './record'
import {showProgress} from '../../work/room-seats/progress'
import {refreshReplay} from '../../work/room-replay'
import {banter,silentTakes} from './banter'
import type { Screening } from '../library/links'
import type { Turn } from '../game/match'
import {bindText,languages,localize,localeCode,localeTitle,otherLocale,russian,t} from '../i18n'
import {guideRu} from '../i18n/guide'
import { Room } from '../online/room'
import { pretty } from '../online/invite'
import { humans,type Seat,seats } from '../online/table'
import {outgoing} from './nearby'
import { roomPanel, inviteLink, joinPrompt, connectionNote } from './rooms'

type Tab = [string,string,Icon]
const castTab:Tab=['cast','Cast & photos','Drama']
const comedyTab:Tab=['comedy','Comedy','Speech']
const newTabs:Tab[]=[['match','Match','k'],castTab,comedyTab]
const settingsTabs:Tab[]=[['settings','Game','Settings'],['sets','Pieces','n'],comedyTab]
const danger='action danger'
const primary='action gold'
const mainButton=(text:string,action:string,stamp:Icon='Check',cl=primary)=>button(text,stamp,action,cl,true)
const joinButton=(prompt:ReturnType<typeof joinPrompt>)=>prompt.resume?
  mainButton(prompt.label,'resume','RotateCcw'):mainButton(prompt.label,'apply','Users')
const cancel='<button class="simple" data-do="cancel">Cancel</button>'
const reasons={
  resign:'You resigned',checkmate:'Checkmate',stalemate:'Stalemate',insufficient:'Insufficient material',
  threefold:'Threefold repetition','fifty-move':'Fifty-move rule',
}
function giveUpTitle(game:Session) {
  const m=game.match
  if(m.bothSides||m.local&&m.bughouse)return 'Resign as '+sideName[m.movable]+(m.bughouse?' on board '+(m.view?'B':'A'):'')+'?'
  return m.bughouse?'Resign for the team?':'Resign game?'
}

const message=(text:string)=>'<p class="empty">'+text+'</p>'

export class Dialogs {
  private dialog=$<HTMLDialogElement>('#modal')
  private mode=''
  private active=''
  private draft!:Options
  private photos:Photos=new Map()
  private positions!:Position[]
  private director!:Director
  private board:BoardId=0
  private side:Color='w'
  private seat=12
  private moves:Move[]=[]
  private randomSide=false
  private crop?:Crop
  private cropLabels?:()=>void
  private casting?:{mode:string,scroll:number}
  private library?:Library
  private preview?:Stage
  private bookmark?:{tab:string,scroll:number,turn:number,part?:ReplayPart}
  private io=0
  private joining=false
  private wifi=false
  private roomBody=''
  private invite=''
  private positionText?:string

  constructor(private game:Session) {
    const d=this.dialog
    d.addEventListener('keydown',e=>{
      // A second native Escape can issue a non-cancelable dialog dismissal.
      // Consume each inner layer before handing the dialog back to the browser.
      if(e.key==='Escape'&&!e.isComposing&&this.library&&(e.repeat||this.library.restoreList())){
        e.preventDefault()
        return
      }
      if(e.key==='Enter'&&!e.isComposing&&(e.target as HTMLElement).id==='pair-input'){
        e.preventDefault()
        this.click('pair-submit')
      }
      if(e.key==='Enter'&&!e.isComposing&&(e.target as HTMLElement).id==='join-code'){
        e.preventDefault()
        this.click(joinPrompt(this.invite).resume?'resume':'apply')
      }
    })
    d.addEventListener('cancel',e=>{
      e.preventDefault()
      if(!this.library?.restoreList())this.cancel()
    })
    d.addEventListener('close',()=>{
      // System back gestures may close the native element directly. An older
      // close event can also arrive after the same dialog was reopened.
      if(!d.open&&this.library)this.close()
    })
    d.addEventListener('click',e=>{
      const target=e.target as HTMLElement
      if(target===d) {
        const bounds=d.getBoundingClientRect()
        if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom) this.cancel()
        return
      }
      const b=target.closest<HTMLButtonElement>('button')
      if(!b||b.disabled) return
      const {tab,field,value,seat,do:action}=b.dataset
      if(b.dataset.replay!==undefined){
        this.rehearse(this.game.match.turns[Number(b.dataset.replay)],undefined,b.dataset.part as ReplayPart|undefined)
        return
      }
      if(tab) {
        if(!this.valid()) return
        this.active=tab
        this.render()
        this.dialog.querySelector<HTMLButtonElement>('button[data-tab="'+tab+'"]')?.focus({preventScroll:true})
        return
      }
      if(seat) {this.seat=Number(seat);this.refreshCast();return}
      if(field&&value!==undefined) this.set(field,value)
      if(action) this.click(action)
    })
    d.addEventListener('change',e=>{
      const input=e.target as HTMLInputElement
      if(input.type==='checkbox') {
        Object.assign(this.draft,{[input.name]:input.checked})
        if(input.name==='sound') {
          if(this.draft.sound&&!this.draft.volume) {
            this.draft.volume=.64
            $<HTMLInputElement>('[name=volume]',d).value=String(this.draft.volume)
          }
          this.previewSound(true)
        }
      }
      if(input.type==='file') {
        const file=input.files?.[0]
        input.value=''
        if(file) void this.upload(file)
      }
    })
    d.addEventListener('input',e=>{
      const input=e.target as HTMLInputElement
      if(input.id==='pair-input'&&this.game.room)this.game.room.nearby.input=input.value
      if(input.id==='join-code'){
        const before=connectionNote(joinPrompt(this.invite))
        this.invite=input.value
        input.setCustomValidity('')
        $('#join-error',d).textContent=''
        const prompt=joinPrompt(this.invite)
        if(prompt.offer)input.value=pretty(prompt.code!)
        input.readOnly=prompt.offer
        $('#replace-code',d).hidden=!prompt.offer
        if(before!==connectionNote(prompt)){
          $('.network-note',d).outerHTML=connectionNote(prompt)
          localize($('.network-note',d))
        }
        const tip=$('#join-tip',d)
        if(tip.textContent!==t(prompt.tip))tip.textContent=t(prompt.tip)
        $('.guest-option',d).hidden=!prompt.resume
        const apply=$('footer [data-do=apply],footer [data-do=resume]',d)
        if(apply.getAttribute('aria-label')!==t(prompt.label)){
          apply.outerHTML=joinButton(prompt)
          localize($('footer',d))
        }
      }
      if(input.id==='scharnagl'){
        this.positionText=input.value
        if(this.checkPosition(input)){
          this.draft.index=input.valueAsNumber
          this.recast()
        }
      }
      if(input.name==='volume') {
        this.draft.volume=Number(input.value)
        this.draft.sound=this.draft.volume>0
        $<HTMLInputElement>('[name=sound]',d).checked=this.draft.sound
        this.previewSound()
      }
      if(input.name==='zoom') this.crop?.change(Number(input.value))
    })
  }

  get open(){return this.dialog.open}
  private previewSound(test=false) {
    const v=this.draft
    this.game.sound.configure(v.sound,v.volume,v)
    if(!v.sound) return
    this.game.sound.unlock()
    if(test) this.game.sound.cue('select')
  }
  private checkPosition(field:HTMLInputElement){
    // The browser locale can differ from the language chosen for the game.
    const n=field.valueAsNumber
    const valid=Number.isInteger(n)&&n>=0&&n<=959
    const text=valid?'':t('Enter a whole number from 0 to 959.')
    field.setCustomValidity(text)
    field.setAttribute('aria-invalid',String(!valid))
    const warning=$('#position-warning')
    warning.hidden=valid
    if(warning.textContent!==text)warning.textContent=text
    return valid
  }

  private valid(){
    const field=this.dialog.querySelector<HTMLInputElement>('#scharnagl')
    if(!field||this.checkPosition(field))return true
    field.focus()
    return false
  }

  private cancel() {
    if(this.casting&&this.library){
      const mark=this.casting
      this.casting=undefined
      this.mode=mark.mode
      this.active='cast'
      this.render()
      $('.contents',this.dialog).scrollTop=mark.scroll
      this.dialog.querySelector<HTMLButtonElement>('[data-do=cast-show]')?.focus({preventScroll:true})
      return
    }
    if(this.library?.curtain&&this.game.match.outcome){this.click('result');return}
    if(this.mode==='replace-room'){this.returnToGame();return}
    if(this.mode==='leaving'){this.showRoom();return}
    if(this.mode==='room'&&this.game.room){
      if(this.game.room.nearby.active)this.game.room.stopPairing()
      else if(this.game.room.playing)this.returnToGame()
      else this.click('leave')
      return
    }
    if(this.crop){
      this.crop=undefined
      this.render()
      this.dialog.querySelector<HTMLButtonElement>('[data-do=upload]')?.focus({preventScroll:true})
      return
    }
    const o=this.game.options
    this.game.sound.configure(o.sound,o.volume,o)
    this.close()
  }

  dispose(){
    this.close()
    if(this.preview){
      this.preview.dispose()
      if(!this.preview.renderer.getContext().isContextLost())this.preview.renderer.forceContextLoss()
      this.preview=undefined
    }
  }

  private releasePreview(){
    this.library?.dispose()
    this.library=undefined
  }
  private close(){
    this.invite=''
    this.roomBody=''
    this.releasePreview()
    this.bookmark=undefined
    this.casting=undefined
    this.cropLabels=undefined
    this.io++
    this.crop=undefined
    this.dialog.close()
    this.dialog.replaceChildren()
    this.photos.clear()
    this.game.main.invalidate()
  }

  private frame(title:string,body:string,actions='',tabs:Tab[]=[]){
    this.releasePreview()
    const last=this.dialog.querySelector('.contents')?.scrollTop??0
    const old=this.dialog.dataset.tab
    this.dialog.dataset.tab=this.active
    const strip=tabs.length?'<div class="tabs">'+tabs.map(([key,label,stamp])=>
      `<button type="button" data-tab="${key}" aria-pressed="${key===this.active}">${icon(stamp,19)}<span>${label}</span></button>`
    ).join('')+'</div>':''
    const localeControl=['new','settings','cast','room','help'].includes(this.mode)?
      '<button data-do="locale" title="'+localeTitle()+'" aria-label="'+localeTitle()+'" class="locale-choice">'+
        '<span class="short-lang">'+localeCode()+'</span><span class="long-lang">'+languages[otherLocale()]+'</span></button>':''
    this.dialog.className='modal '+this.mode
    this.dialog.setAttribute('aria-labelledby','modal-title')
    this.dialog.innerHTML=`<div class="shell">
      <header class="modal-head">${localeControl}<h2 id="modal-title">${title}</h2>${button('Close','X','cancel','close')}</header>
      ${strip}<div class="contents">${body}</div>
      ${actions?'<footer>'+actions+'</footer>':''}</div>`
    this.cropLabels=undefined
    if(title==='Fit the photo'){
      // Replacing the modal here would throw away a partially framed image.
      const update=bindText(this.dialog)
      this.cropLabels=()=>{
        update()
        const locale=$('[data-do=locale]',this.dialog)
        locale.setAttribute('aria-label',locale.title=localeTitle())
        $('.short-lang',locale).textContent=localeCode()
        $('.long-lang',locale).textContent=languages[otherLocale()]
      }
      this.cropLabels()
    }else if(this.mode!=='library')localize(this.dialog)
    if(!this.open){
      this.dialog.showModal()
      this.game.sound.pauseBoard(true)
    }
    if(old===this.active) $('.contents',this.dialog).scrollTop=last
  }

  showRoom(){
    if(!this.game.room)return
    this.mode=this.active='room'
    this.refreshRoom()
  }

  changeGame(fromRoom=false){
    const r=this.game.room
    if(!r)return
    this.mode=this.active=fromRoom?'leaving':'replace-room'
    const title=fromRoom?(r.host?'End this room?':'Leave this room?'):'Start another game?'
    const warning=r.problem==='closed'?'This room is closed. You can still save the moves before leaving.':
      r.host?'This ends the game for everyone.':r.connected?'Your seat will open for another player.':
      'This tab will forget your seat. Ask the host to open it for another player.'
    const next=fromRoom?'':message('Leave to choose a new game, or cancel to go back.')
    this.frame(title,message(warning)+next,cancel+mainButton(r.host?'End room':'Leave room','exit','X',danger))
    this.dialog.querySelector<HTMLButtonElement>('footer [data-do=cancel]')?.focus({preventScroll:true})
  }

  refreshRoom(){
    const r=this.game.room
    if(!r)return
    if(this.mode==='library'&&this.game.match.online){
      this.livePreview()
      return
    }
    if(this.mode==='moves'&&this.game.match.online){
      this.updateRecord()
      return
    }
    if(this.mode==='result'&&this.game.match.online){
      this.refreshRematch(r)
      return
    }
    if(this.mode!=='room')return
    const pairing=this.dialog.querySelector<HTMLElement>('.pairing')
    const key=r.nearby.step+'-'+(r.nearby.message??'')+'-'+document.documentElement.lang
    // A room service retry or a guest joining must not erase a manual reply.
    if(pairing&&pairing.dataset.key===key&&
      (this.dialog.querySelector<HTMLInputElement>('#pair-input')?.value??'')===r.nearby.input)return
    const typing=document.activeElement?.id==='pair-input'
    const focus=this.dialog.contains(document.activeElement)?(document.activeElement as HTMLElement).dataset.do:undefined
    const previous=this.dialog.querySelector<HTMLElement>('.seat-change [data-do]')?.dataset.do
    const {body,actions}=roomPanel(r)
    const progress=!r.nearby.active&&r.playing&&r.connected?r.record:undefined
    const mark=progress?document.documentElement.lang+body+actions:''
    if(progress&&mark===this.roomBody&&this.dialog.open&&this.dialog.querySelector('.room-now')){
      showProgress(this.dialog,progress)
      return
    }
    this.roomBody=mark
    this.frame(r.nearby.active?'Same Wi-Fi':r.host?'Your room':'Online room',body,actions)
    if(progress)showProgress(this.dialog,progress)
    const next=this.dialog.querySelector<HTMLElement>('.pairing')
    if(next)next.dataset.key=key
    if(pairing?.dataset.step!==next?.dataset.step)$('.contents',this.dialog).scrollTop=0
    if(typing||next?.querySelector('.pair-error'))this.dialog.querySelector<HTMLInputElement>('#pair-input')?.focus()
    else if(next&&!focus)next.querySelector<HTMLElement>('[data-do=pair-copy],#pair-input')?.focus({preventScroll:true})
    const response=this.dialog.querySelector<HTMLButtonElement>('.seat-change [data-do]')
    if(response&&response.dataset.do!==previous){
      response.closest('.seat-change')!.scrollIntoView({block:'nearest'})
      if(focus?.startsWith('swap-'))response.focus({preventScroll:true})
    }
    if(focus&&!next?.querySelector('.pair-error'))this.dialog.querySelector<HTMLButtonElement>('[data-do="'+focus+'"]')?.focus({preventScroll:true})
  }

  private refreshRematch(r:Room){
    const vote=this.dialog.querySelector<HTMLButtonElement>('[data-do=again]')
    const ready=this.dialog.querySelector<HTMLElement>('#rematch-status')
    if(!vote||!ready)return
    const f=r.frame
    const chosen=f?.votes.includes(f.you)
    const paused=!r.complete
    vote.hidden=paused||!!chosen
    vote.disabled=r.blocked||!!chosen
    const tally=f&&(f.votes.length||paused)?f.votes.length+'/'+humans(f.rules).length:''
    ready.hidden=!chosen&&!paused
    ready.classList.toggle('waiting',paused)
    // A departure withdraws that vote. Keep the other votes and the
    // reason the last player cannot start a rematch visible together.
    const status=r.problem==='closed'?t('Room closed'):!r.connected?t('Reconnect in Room'):
      [t(chosen?'Ready':'Rematch'),tally,paused&&t('Waiting for players…')].filter(Boolean).join(' · ')
    if(ready.textContent!==status)ready.textContent=status
    const name=t('Rematch')+(!chosen&&tally?' · '+tally:'')
    vote.setAttribute('aria-label',name)
    const text=vote.querySelector('span')
    if(text)text.textContent=name
    if(vote.hidden&&document.activeElement===vote)
      this.dialog.querySelector<HTMLButtonElement>('[data-do=room]')?.focus({preventScroll:true})
  }

  returnToGame(){
    this.mode=this.active=''
    this.close()
  }

  invitation(code:string,direct=''){
    this.show('new')
    this.draft.players='online'
    this.joining=true
    this.recast()
    this.invite=direct||pretty(code)
    if(direct&&!joinPrompt(direct).code)this.invite=''
    this.render()
    this.dialog.querySelector<HTMLButtonElement>('footer [data-do="resume"],footer [data-do="apply"]')?.focus({preventScroll:true})
    if(direct&&!this.invite)$('#join-error',this.dialog).textContent=t('That text looks incomplete. Copy it again, all the way to the end.')
    $('#join-code',this.dialog).scrollIntoView({block:'nearest'})
  }

  show(mode:string) {
    if(mode==='library'){this.rehearse();return}
    if(mode==='resign'&&this.game.match.outcome) {this.result();return}
    this.mode=mode
    this.joining=false
    this.wifi=false
    this.invite=''
    this.positionText=undefined
    this.active=mode==='new'?'match':mode==='moves'&&this.game.match.view===1?'other':mode
    this.board=mode==='new'?0:this.game.match.view
    this.side=this.game.options.side
    this.draft={...this.game.options}
    if(mode==='new')this.draft.seatBoard=0
    this.photos=new Map(this.game.photos)
    this.positions=this.game.match.initial
    this.randomSide=false
    this.seat=this.side==='w'?12:52
    this.recast()
    this.render()
  }

  rehearse(turn?:Turn,screening?:Screening,part?:ReplayPart,programme?:Programme) {
    if(turn&&this.open&&this.mode==='moves'){
      this.bookmark={tab:this.active,scroll:$('.contents',this.dialog).scrollTop,turn:this.game.match.turns.indexOf(turn),part}
    }
    this.mode=this.active='library'
    this.frame('Move library',libraryMarkup(!!turn,this.bookmark?.tab==='banter',part==='finale',!!programme))
    // WebKit can count discarded canvases towards its WebGL limit long
    // after forceContextLoss. Reattach one stage for the whole session.
    const slot=$<HTMLCanvasElement>('#preview')
    if(this.preview){
      const canvas=this.preview.renderer.domElement
      canvas.setAttribute('aria-label',slot.getAttribute('aria-label')!)
      slot.replaceWith(canvas)
      this.preview.resize()
    }else this.preview=new Stage(slot,false,screening?.style??this.game.options.style)
    this.library=new Library(programme??this.game,this.preview,turn,screening,part)
    this.livePreview()
  }

  livePreview(){
    const {match,room}=this.game
    if(room&&this.library&&this.open&&match.online)
      refreshReplay(this.dialog,match,room.record,room.frame?.signals)
  }

  // A room code contains no game rules. Guests can cast either board
  // before joining, even if their last local game was Classic.
  private get guestCast(){return this.mode==='new'&&this.draft.players==='online'&&this.joining}
  private recast(){
    const previous=this.positions[0]
    this.positions=this.mode==='new'?startingBoards(this.draft,this.guestCast):this.game.match.initial
    this.director=new Director(this.positions,undefined,this.draft.style)
    if(this.mode==='new'&&this.photos.size) this.photos=recastPhotos(this.photos,previous,this.positions[0])
    if(!this.positions[this.board]) this.board=0
    const pos=this.positions[this.board]
    if(pos.board[this.seat]?.color!==this.side) this.seat=pos.board.findIndex(p=>p?.color===this.side)
  }

  private render(){
    if(this.mode==='new'||this.mode==='settings'||this.mode==='cast') {
      const isNew=this.mode==='new',isSettings=this.mode==='settings'
      const title=isNew?'New game':isSettings?'Settings':'Meet the cast'
      const tabs:Tab[]=isNew?newTabs:isSettings?settingsTabs:[castTab,['sets','Pieces','n'],comedyTab]
      const online=isNew&&this.draft.players==='online'
      const join=online&&this.joining?joinPrompt(this.invite):undefined
      const body=this.active==='match'?matchPanel(this.draft,this.randomSide,join,this.wifi):
        this.active==='sets'?wardrobes(this.draft):
        this.active==='settings'?settingsPanel(this.draft):
        this.active==='comedy'?comedyPanel(this.draft):this.castBody()
      const info=isNew&&this.game.match.turns.length>0&&!this.game.match.outcome?'<span class="caution">Starting replaces this game.</span>':''
      const label=online?'Create room':isNew?'Start game':'Apply'
      const primary=join?joinButton(join):mainButton(label,'apply',online?'Users':isNew?'Play':'Check')
      this.frame(title,body,info+cancel+primary,tabs)
      const field=this.dialog.querySelector<HTMLInputElement>('#scharnagl')
      if(field&&this.positionText!==undefined){
        field.value=this.positionText
        this.checkPosition(field)
      }
      return
    }
    if(this.mode==='moves') {this.history();return}
    if(this.mode==='resign') {
      const warning=this.game.match.bughouse?
        'Both boards will stop. The other team wins.':'This gives the win to your opponent.'
      this.frame(giveUpTitle(this.game),message(warning),cancel+mainButton('Resign','giveup','Flag',danger))
      return
    }
    if(this.mode==='help'){
      this.frame('How to play',russian()?guideRu:tips,mainButton('Back to game','cancel','ArrowLeft'))
      const game=$('.guide',this.dialog)
      // Put the applicable rules before the much longer library notes.
      const specific=game.querySelector('[data-rules="'+this.game.match.options.variant+'"]')
      if(specific)game.prepend(specific)
    }
  }

  private castBody() {
    const hint=this.guestCast?'<p class="footnote guest-boards">Use board A for Classic and Chess960. In Bughouse you can add photos to both boards.</p>':''
    return hint+castPanel(this.draft,this.photos,this.positions,this.director,this.board,this.side,this.seat)
  }

  private refreshCast(){
    const box=$('.contents',this.dialog)
    const scroll=box.scrollTop
    box.innerHTML=this.castBody()
    localize(box)
    box.scrollTop=scroll
    this.dialog.querySelector<HTMLButtonElement>('[data-seat="'+this.seat+'"]')?.focus({preventScroll:true})
  }

  private set(field:string,value:string) {
    if(field==='color'||field==='board') {
      if(field==='board') this.board=Number(value) as BoardId
      else {
        this.side=value as Color
        this.seat=(7-(this.seat>>3))*8+this.seat%8
      }
      this.recast()
      this.refreshCast()
      return
    }
    if(field==='access'){
      this.joining=value==='join'
      this.wifi=value==='wifi'
    }
    else if(field==='side') {
      this.randomSide=value==='random'
      if(!this.randomSide) {
        this.side=value as Color
        this.draft.side=this.side
      }
    } else Object.assign(this.draft,{[field]:value})
    this.recast()
    this.render()
    this.dialog.querySelector<HTMLButtonElement>('[data-field="'+field+'"][data-value="'+value+'"]')?.focus({preventScroll:true})
  }

  private async upload(file:File) {
    const token=++this.io
    const selected=this.positions[this.board].board[this.seat]!
    try {
      const image=await loadPhoto(file)
      if(token!==this.io||!this.open||this.active!=='cast'||selected!==this.positions[this.board].board[this.seat]) return
      this.frame('Fit the photo',`
        <div class="crop"><canvas width="384" height="384" tabindex="0" aria-label="Drag the photo or use the arrow keys to center it."></canvas>
        <p>Drag to position the face.</p><label>Zoom <input type="range" name="zoom" min="1" max="4" value="1" step=".01"></label></div>`,
      cancel+mainButton('Use photo','crop'))
      this.crop=new Crop(image,$('.crop canvas'))
      $('.crop canvas').focus({preventScroll:true})
    } catch(err) {
      if(this.open&&this.active==='cast'&&this.io===token&&this.dialog.querySelector('#photo-note')) {
        $('#photo-note').textContent=t(err instanceof Error?err.message:'The photo could not be loaded.')
      }
    }
  }

  private async copyInvite(b:HTMLElement,link:string,fallback='#manual-link'){
    if(!link)return
    try {
      await navigator.clipboard.writeText(link)
      if(!b.isConnected)return
      const label=$('span',b)
      const previous=label.textContent
      label.textContent=t('Copied')
      setTimeout(()=>{label.textContent=previous},2200)
    } catch {
      const input=this.dialog.querySelector<HTMLInputElement>(fallback)
      if(!input||!b.isConnected)return
      input.value=link
      input.hidden=false
      input.focus()
      input.select()
      input.scrollIntoView({block:'nearest'})
    }
  }

  private click(action:string){
    const g=this.game
    if(action==='record-signal'&&this.mode==='moves'&&g.room?.complete){
      this.returnToGame()
      const ask=$<HTMLButtonElement>('#ask-team')
      ask.focus({preventScroll:true})
      ask.click()
      return
    }
    if(action==='live-return'&&this.library){
      const room=this.dialog.querySelector<HTMLElement>('.live-return')?.dataset.target==='room'
      const o=g.options
      g.sound.configure(o.sound,o.volume,o)
      if(room&&g.room)this.showRoom()
      else this.returnToGame()
      return
    }
    if(action==='replace-code'){
      const field=$<HTMLInputElement>('#join-code',this.dialog)
      field.value=''
      field.dispatchEvent(new Event('input',{bubbles:true}))
      field.focus()
      return
    }
    if(action==='locale'){
      this.game.language()
      if(this.cropLabels)this.cropLabels()
      else if(this.mode==='room')this.refreshRoom()
      else this.render()
      this.dialog.querySelector<HTMLButtonElement>('[data-do=locale]')?.focus({preventScroll:true})
      return
    }
    if(action==='cancel'||action==='cast-back'){this.cancel();return}
    if(action==='cast-show'){
      const actor=this.director.actor(this.positions[this.board].board[this.seat]!)
      const preview={id:'who-'+actor.name.toLowerCase(),style:this.draft.style,seed:Math.floor(Math.random()*0x7fffffff)}
      // The draft can belong to a future Chess960 position or Bughouse
      // team. Give the stage that lineup and only the local draft photos.
      this.casting={mode:this.mode,scroll:$('.contents',this.dialog).scrollTop}
      this.previewSound()
      this.rehearse(undefined,preview,undefined,{
        options:this.draft,match:new Match(this.draft,this.positions),photos:this.photos,
        director:this.director,sound:g.sound,language:()=>g.language(),
        command:()=>{
          this.draft.sound=!this.draft.sound
          if(this.draft.sound&&!this.draft.volume)this.draft.volume=.64
          this.previewSound()
        },
      })
      return
    }
    const r=g.room
    if(r&&(this.mode==='leaving'||this.mode==='replace-room')&&action==='exit'){
      this.returnToGame()
      g.leaveRoom()
      this.show('new')
      return
    }
    if(r&&this.mode==='room'){
      if(action==='invite')void this.copyInvite($('[data-do=invite]',this.dialog),inviteLink(r.code))
      if(action==='pair')r.pair()
      if(action==='pair-copy')void this.copyInvite($('[data-do=pair-copy]',this.dialog),outgoing(r.nearby),'#pair-output')
      if(action==='pair-submit')void r.nearby.submit(r.nearby.input)
      if(action==='retry'||action==='fresh')r.reconnect(action==='fresh')
      if(action==='launch')r.act({type:'start'})
      if(action==='rematch'&&r.frame)r.act({type:'again',round:r.frame.round})
      if(action.startsWith('accept-')||action.startsWith('decline-')){
        const id=Number(action.split('-')[1])
        if(id===r.frame?.swap?.id)r.act({type:action.startsWith('accept-')?'accept':'decline',id})
      }
      if(action.startsWith('seat-')||action.startsWith('release-')||action.startsWith('swap-')){
        const seat=action.split('-')[1] as Seat
        if(seats.includes(seat))r.act({type:action.startsWith('seat-')?'seat':action.startsWith('swap-')?'swap':'release',seat})
      }
      if(action==='leave'){
        if(r.problem==='closed'||!r.playing&&(!r.host||!r.frame||r.frame.online.length<2)){
          this.returnToGame()
          g.leaveRoom()
          this.show('new')
        }else this.changeGame(true)
      }
      return
    }
    if(action==='apply'||action==='resume'||action==='guest') {
      if(!this.valid()) return
      if(this.randomSide) this.draft.side=Math.random()<.5?'w':'b'
      const draft=this.draft,photos=new Map(this.photos)
      if(this.mode==='new'&&draft.players==='online'){
        const prompt=joinPrompt(this.invite)
        const {code}=prompt
        let room:Room|undefined
        if(!this.joining)room=Room.host(draft,this.wifi)
        else if(code&&!prompt.reply)room=action==='resume'?Room.restore(code):Room.join(code,prompt.wifi)
        if(!room){
          this.active='match'
          this.render()
          $('#join-error').textContent=t(prompt.reply?prompt.tip:'Enter a valid room code or invitation link.')
          $('#join-code').focus()
          return
        }
        this.close()
        g.join(room,draft,photos)
        if(!room.host&&room.wifiOnly)room.pair(prompt.offer?prompt.value:'')
        return
      }
      this.close()
      if(this.mode==='new') g.begin(draft,photos)
      else g.apply(draft,photos)
      g.sound.unlock()
      g.sound.cue('place')
    }
    if(action==='shuffle') {
      this.positionText=undefined
      this.draft.index=shuffledIndex(this.draft.index)
      this.recast()
      this.render()
      this.dialog.querySelector<HTMLButtonElement>('[data-do=shuffle]')?.focus({preventScroll:true})
    }
    if(action==='upload') $('#photo').click()
    if(action==='crop') {
      const piece=this.positions[this.board].board[this.seat]!
      this.photos.set(piece.id,this.crop!.save())
      this.crop=undefined
      this.render()
      this.dialog.querySelector<HTMLButtonElement>('[data-do=upload]')?.focus({preventScroll:true})
    }
    if(action==='remove'||action==='clear') {
      if(action==='clear') this.photos.clear()
      else this.photos.delete(this.positions[this.board].board[this.seat]!.id)
      this.refreshCast()
    }
    if(action==='finale'&&g.match.outcome){
      this.rehearse(undefined,undefined,'finale')
      return
    }
    if(action==='result'){
      this.close()
      this.result()
      this.dialog.querySelector<HTMLButtonElement>('[data-do=finale]')?.focus({preventScroll:true})
      return
    }
    if(action==='giveup'){
      this.close()
      if(r?.frame){if(r.complete)r.act({type:'resign',round:r.frame.round});else this.showRoom();return}
      g.match.resign()
      g.select(null)
      g.sound.cue('mate')
      this.result()
    }
    if(action==='redo'||action==='undo'){
      this.close()
      g.takeBack(action==='redo')
    }
    if(action==='new'||action==='moves'||action==='room') {
      const bookmark=action==='moves'?this.bookmark:undefined
      this.close()
      if(bookmark){
        this.mode='moves'
        this.active=bookmark.tab
        this.history()
        $('.contents',this.dialog).scrollTop=bookmark.scroll
        const selector='[data-replay="'+bookmark.turn+'"]'
        const original=bookmark.part?selector+'[data-part="'+bookmark.part+'"]':selector
        const button=this.dialog.querySelector<HTMLButtonElement>(original)??this.dialog.querySelector<HTMLButtonElement>(selector)
        button?.focus({preventScroll:true})
        return
      }
      if(action==='new'&&r?.playing)this.changeGame()
      else if(r&&action!=='moves')this.showRoom()
      else this.show(action)
    }
    if(action==='again') {
      const o={...g.options}
      this.close()
      if(r?.frame){
        this.showRoom()
        if(r.complete)r.act({type:'again',round:r.frame.round})
      }else g.begin(o,g.photos)
    }
    if(action==='download') this.download()
    if(action.startsWith('promote-')) {
      const move=this.moves.find(m=>m.promotion===action.slice(-1))!
      this.close()
      g.play(g.match.view,move)
    }
  }

  promote(moves:Move[],side:Color){
    this.moves=moves
    this.mode=this.active='promote'
    this.frame('Promote your pawn',`
      <div class="promotions">${promotions.map(role=>
        `<button data-do="promote-${role}">${sample(role,this.game.options.style,side)}${roleName[role]}</button>`
      ).join('')}</div>`,cancel)
  }

  result(){
    const g=this.game,m=g.match,o=m.outcome
    if(!o) return
    // In fast play the epilogue can open before the second line on the board.
    // Keep the full text here and retire the delivery when leaving the game.
    g.voice.hide()
    this.mode=this.active='result'
    const title=m.resultTitle()
    const reason=o.reason==='resign'&&(m.online||m.local)?(o.winner==='w'?'Black resigned':'White resigned'):reasons[o.reason]
    const result=reason+(m.bughouse?(m.local||m.online?' on board '+(o.board?'B':'A'):o.board===1?' on the partner board':' on your board'):'')
    const explanation=o.winner&&m.bughouse&&m.bothSides?
      (o.winner===(o.board?'b':'w')?'White on A and Black on B win.':'Black on A and White on B win.'):
      o.winner&&o.reason==='checkmate'?sideName[o.winner]+' delivered mate.':''
    const last=m.local?m.turns.length:m.moves(m.view).length
    const lines=o.board===m.view&&o.reason!=='resign'&&g.options.frequency!=='off'
      ?g.voice.archive.filter(s=>s.move===last):[]
    const encore=lines.length?'<div class="remarks epilogue">'+lines.map(s=>
      `<div>${thumb(s.piece,g.options.style,g.photos.get(s.piece.id))}<p><strong>${escapeHTML(s.name)}</strong>${escapeHTML(s.text)}</p></div>`
    ).join('')+'</div>':''
    const cast=curtainFor(m)
    const finale=cast?'<button type="button" class="finale" data-do="finale">'+icon('CirclePlay',25)+
      '<span><small>Watch finale</small><b>'+escapeHTML(curtains.get(cast.id)!.title[1])+'</b></span></button>':''
    this.frame(title,`<div class="ending">${sample('k',g.options.style,o.winner)}<h3>${result}</h3><p>${explanation}</p>${finale}</div>${encore}`,
      (m.online?button('Room','Users','room','simple',true):button('New game','Plus','new','simple',true))+button('Moves','ScrollText','moves','simple',true)+
      mainButton('Rematch','again','RotateCcw')+(m.online?'<span id="rematch-status" role="status" hidden></span>':''))
    if(m.online&&g.room)this.refreshRematch(g.room)
  }

  private updateRecord(){
    const {match,room}=this.game
    const latest=currentRecord(match,room?.record)
    const o=latest.outcome
    const reason=o?.reason==='resign'?(o.winner==='w'?'Black resigned':'White resigned'):o?reasons[o.reason]:''
    refreshRecord(this.dialog,this.active,match,latest,reason?t(reason)+' · '+t(latest.resultTitle()):'')
    recordSignal(this.dialog,room?.complete&&!latest.outcome?room.frame?.signals:undefined)
  }

  private download() {
    const game=currentRecord(this.game.match,this.game.room?.record)
    const url=URL.createObjectURL(new Blob([game.exportMoves()],{type:'text/plain'}))
    const a=document.createElement('a')
    a.href=url
    a.download='chess-ruckus.'+(game.bughouse?'bpgn':'pgn')
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }

  private history(){
    const {match,voice,options}=this.game
    const tabs:Tab[]=[['moves',match.bughouse?(match.local||match.online?'Board A':'Your board'):'Moves','ScrollText']]
    if(match.bughouse) tabs.push(['other',match.local||match.online?'Board B':'Partner','Boxes'])
    tabs.push(['banter','Banter','Speech'])
    let body=''
    if(this.active==='banter') {
      const remarks=voice.archive
      body='<div class="remarks voices">'+(remarks.length?banter(match.turns,remarks,options,this.game.photos):
        message(options.frequency==='off'?'Piece chatter is off.':'No one’s said a word yet.'))+'</div>'
    } else {
      const board=this.active==='other'?1:0
      const list=match.moves(board)
      const rows:string[]=[]
      const clips=availableClips(options)
      const silent=silentTakes(options,clips)
      const stories=storyLabels(list,options)
      list.forEach(({result,before},i)=>{
        const slot=before.fullmove-1
        if(!rows[slot]) rows[slot]='<small>'+before.fullmove+'.</small>'
        const at=match.turns.indexOf(list[i])
        const title=result.captured?escapeHTML(t(clipFromTurn(list[i],options,clips).name)):''
        const caption=title?` class="named-take" aria-description="${title}"`:''
        const replay=`<button data-replay="${at}"${caption} aria-label="Replay ${escapeHTML(result.san)}" title="Replay ${roleName[result.piece.role]} to ${squareName(result.move.to)}">
          <span>${icon(result.piece.role,17)}${escapeHTML(result.san)}${icon('CirclePlay',15)}</span>${title?'<small>'+title+'</small>':''}</button>`
        const act=variantStory(match.turns,list[i],options)
        const reaction=silent(list[i])
        const extra=(part:'variant'|'reaction'|'serial',label:string,title:string)=>{
          const text=escapeHTML(label+' · '+title)
          return '<button data-replay="'+at+'" data-part="'+part+'" title="'+text+'" aria-label="'+text+'">'+
            icon('Drama',16)+escapeHTML(title)+'</button>'
        }
        const show=act?extra('variant',russian()?'Сценка':'Sketch',t(specialPlays.get(act)!.title[1])):''
        const response=reaction?extra('reaction',t('Watch reaction'),reaction):''
        const chapter=stories.get(list[i])
        const story=chapter?extra('serial',t('Watch story'),chapter.step+'/'+chapter.total+' · '+t(chapter.name)):''
        const extras=story+response+show
        rows[slot]+=extras?'<div class="double-bill">'+replay+extras+'</div>':replay
      })
      body=rows.length?'':message('The first move is still up for grabs.')
      if(rows.length||match.online)body+='<div class="history-heading"'+(rows.length?'':' hidden')+'><span>White</span><span>Black</span></div>'+
        '<div class="history-list">'+rows.map(row=>'<div>'+row+'</div>').join('')+'</div>'
    }
    this.frame('Game record',body,
      (match.canUndo?button('Undo','Undo2','undo','simple',true):'')+(match.canRedo?button('Redo','Redo2','redo','simple',true):'')+
      (match.online||match.turns.length?button(match.bughouse?'Save BPGN':'Save PGN','Download','download','simple',true):'')+
      mainButton('Back','cancel','ArrowLeft'),tabs)
    if(match.online)this.updateRecord()
    const el=$('.contents',this.dialog)
    el.scrollTop=el.scrollHeight
  }
}
