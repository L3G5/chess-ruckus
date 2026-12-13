import './library.css'
import './stories.css'
import { Captions, captionsButton, scriptPanel } from './captions'
import { sequenceFor, storyPoster, storySound } from './stories'
import { scoreStreet } from '../../work/ru-street-foley'
import { rowTiming } from '../../work/ru-spectator-reel'
import { reading,streetDuration,streetScene } from '../../work/russian-comedy/street'
import { atLine, schedule, shortScripts } from '../../work/russian-comedy/stories'
import type { Role } from '../../work/chess'
import { Director } from '../../work/writers-room'
import { artRevision } from '../art/load'
import { roleName, type SetStyle } from '../game/options'
import { castCredit, castNames, heardHere, quoted, reprise, validated, type Billing } from './reprise'
import { recordedStory } from '../game/serial'
import { endings, studioEnding, type Ending } from '../../work/russian-comedy/serials'
import { curtainFor, type Curtain } from '../game/finale'
import { finaleReasons } from '../../work/russian-comedy/finales'
import { takeTiming } from '../game/capture'
import { recordedPersonal } from '../game/personal'
import { personalTitle, type Character } from '../../work/russian-comedy/personal'
import { recordedAct } from '../game/exchange'
import type { Session } from '../game/session'
import type { Turn } from '../game/match'
import { $, escapeHTML, icon, type Icon } from '../ui/icons'
import { sets } from '../ui/panels'
import { recordedAside } from '../ui/banter'
import { alternatives, availableClips, clipFromTurn, firstReading, groups, linesFor, scriptsFor, shelfOf, roles, type Shelf, type Category, type Clip } from './catalogue'
import type { Stage } from '../art/stage'
import { Theatre } from './theatre'
import {bindText,either,ru,label as translatedLabel,localeCode,localeTitle,russian,shortcutKey,t} from '../i18n'
import { interval, posterPose } from './pace'
import { nextVisit, previousVisit } from '../../work/russian-comedy/deliveries'
import {journey,journeyRow} from '../../work/bughouse-trail'
import { linkedVisit } from '../game/couriers'
import { audition } from './rivals'
import { billing, cleanLine, findClips, otherCasts, type GuestReading } from './find'
import { variantStory } from './variants'
import { inspired } from './inspired'
import { laterEnding, neighbors, moveLabel } from './timeline'
import { searchRecord, type GameHit } from './quotes'
import { canonical, excerpt, favorites, readingFor, sameTake, savedKey, type Bookmark } from './saved'
import { previewLink, shareable, type Screening } from './links'

const makeSeed=()=>Math.floor(Math.random()*0x7fffffff)
const control=(id:string,stamp:Icon,label:string,show=false,extra='')=>
  '<button class="control" data-film="'+id+'" aria-label="'+label+'" title="'+label+'" '+extra+'>'+icon(stamp,19)+
    (show?'<span>'+label+'</span>':'')+'</button>'
const select=(id:string,name:string,items:Record<string,string>)=>
  '<select aria-label="'+name+'" id="'+id+'">'+Object.entries(items).map(([key,label])=>
    '<option value="'+key+'">'+label+'</option>').join('')+'</select>'

export type Programme=Pick<Session,'options'|'match'|'photos'|'sound'|'language'> & {
  director:Director
  voice?:Pick<Session['voice'],'archive'>
  command(action:'sound'):void
}
export function libraryMarkup(fromHistory=false,fromBanter=false,fromResult=false,fromCast=false) {
  return `<div id="cinema">
    <nav class="reels" aria-label="Animation type">${Object.entries(groups).map(([key,label])=>
      '<button data-reel="'+key+'">'+label+'</button>').join('')}</nav>
    <div class="screening">
      <section class="projection">
        <header class="film-heading">
          ${control('prev','ChevronLeft','Previous animation')}
          <div><h3 id="clip-name"></h3><p><span id="billing"></span>
            <button data-film="compare" aria-label="Compare routines" aria-keyshortcuts="T Shift+T" hidden>${icon('ArrowLeftRight',15)}Compare</button></p></div>
          ${control('next','ArrowRight','Next animation')}
        </header>
        <div class="viewfinder">
          <canvas id="preview" aria-label="3D performance. Drag to orbit. Scroll or pinch to zoom."></canvas>
          <div class="film-actions">
          ${control('reset','Move3D','Reset preview camera')}
          ${control('enlarge','Maximize','Enlarge preview',false,'aria-keyshortcuts="F" aria-controls="preview" aria-expanded="false"')}
          <button data-film="watch" id="watch" hidden>${icon('Play',16)}Play scene</button>
          <div class="ticket-tools">
          <button id="clip-id" data-film="link" aria-label="Copy link to this routine" title="Copy link to this routine"></button>
          ${control('favorite','Star','Add to favorites',false,'aria-pressed="false"')}
          </div>
          <output class="film-notice" aria-live="polite"></output>
          </div>
          ${scriptPanel}
        </div>
        <div class="transport">
          ${control('play','Play','Play animation')}
          ${control('restart','RotateCcw','Replay')}
          <input id="playhead" aria-label="Animation position" title="Drag to scrub. Use comma and period to step through the action." type="range" min="0" max="1000" value="0">
          ${control('sound','Volume2','Mute sound',false,'aria-keyshortcuts="M"')}
          <button type="button" class="control film-locale" data-film="locale"></button>
          ${control('loop','RefreshCw','Loop',false,'aria-pressed="false"')}
          ${select('play-rate','Playback speed',{'.25':'0.25×','.5':'0.5×','1':'1×','1.5':'1.5×'})}
        </div>
        <input readonly id="film-link" aria-label="Link to the routine" hidden>
        <div class="patter">
          <div id="exchange" aria-live="polite"></div>
          ${captionsButton}
          ${control('lines','Speech','Next exchange')}
        </div>
        <div id="endings" role="group" aria-label="Choose an ending" hidden></div>
        <div id="after-move" hidden></div>
        <div class="takes-bar">
          ${fromResult?'<button class="simple" data-do="result">'+icon('ArrowLeft',16)+'Result</button>':''}
          ${fromCast?'<button class="simple" data-do="cast-back">'+icon('ArrowLeft',16)+'<span>Back to cast</span></button>':''}
          ${fromHistory?'<button class="simple" data-do="moves">'+icon('ArrowLeft',16)+(fromBanter?'Banter':'Moves')+'</button>':''}
          ${select('try-style','Preview piece set',sets)}
          ${control('queue','ListVideo','Play list',true,'aria-pressed="false"')}
          ${control('vary','Dices','Another take',true)}
        </div>
      </section>
      <aside class="programme">
        <div class="film-tools">
        <div id="reel-cast" aria-label="Choose a piece">${roles.map(r=>
          '<button data-actor="'+r+'" title="'+roleName[r]+'" aria-label="'+roleName[r]+'">'+icon(r,21)+'</button>').join('')}</div>
        <div id="collection" role="group" aria-label="Choose a collection" hidden>
          <button data-shelf="long">Anecdotes</button>
          <button data-shelf="short">On the board</button>
          <button data-shelf="serial">In three moves</button>
          <button data-shelf="trio">Trios</button>
          <button data-shelf="variant">Variants</button>
          <button data-shelf="delivery">Bughouse</button>
          <button data-shelf="finale">Finales</button>
        </div>
        ${control('front','Eye','Front row',true,'aria-pressed="false" hidden')}
        <div class="shelf-actions">
          ${control('saved','CircleStar','Favorites',true,'aria-controls="reel-list" aria-pressed="false"')}
          ${control('search','Search','Search library',true,'aria-expanded="false"')}
        </div>
        <div class="film-search" hidden>
          <input id="query" type="search" placeholder="Name, move, prop or line" autocomplete="off" maxlength="80" aria-label="Search library">
          ${control('clear','X','Close search')}
        </div>
        </div>
        <div id="parts" role="group" aria-label="Cast programme" hidden>
          <button data-parts="solo">Solos</button>
          <button data-parts="duet">With a friend</button>
        </div>
        <div id="reel-list" aria-label="Choose an animation"></div>
      </aside>
    </div></div>`
}

export type ReplayPart='variant'|'exchange'|'serial'|'reaction'|'finale'
type Recording={turn:Turn,clip:Clip}

export class Library {
  private clips:Clip[]
  private list:Clip[]=[]
  private clip:Clip
  private theatre:Theatre
  readonly curtain?:Curtain
  private turn?:Turn
  private recording?:Recording
  private studioTurn?:Turn
  private style:SetStyle
  private playing=false
  private last=0
  private position=0
  private loop=false
  private queue=false
  private poster=false
  private searching=false
  private gameHits:GameHit[]=[]
  private savedMode=false
  private bookmarks:Bookmark[]=[]
  private savedIndex=-1
  private noticeTimer=0
  private front=false
  private matches=new Map<Clip,number>()
  private guests?:ReturnType<typeof otherCasts>
  private suggestion?:GuestReading
  private comparisons=new Map<Clip,{line:number,credits:Billing}>()
  private back:Clip[]=[]
  private query=$<HTMLInputElement>('#query')
  private rate=1
  private clockId=0
  private again=0
  private still=0
  private observer:ResizeObserver
  private resized=false
  private listeners=new AbortController()
  private seed=0
  private lineIndex=0
  private credits:Billing={}
  private subtitles=new Captions()
  private names:[string,string,string]=['','','']
  private linkTimer=0
  private revision=-1
  private dial=$<HTMLInputElement>('#playhead')
  private canvas=$<HTMLCanvasElement>('#preview')
  private host=$('#cinema')
  private toolbar=bindText($('#modal'))

  constructor(private game:Programme,surface:Stage,turn?:Turn,screening?:Screening,part?:ReplayPart) {
    favorites.refresh()
    const opts=game.options
    this.style=screening?.style??opts.style
    this.localizeControls()
    this.clips=availableClips(opts)
    for(const tab of this.host.querySelectorAll<HTMLElement>('[data-reel]')){
      tab.hidden=!this.clips.some(clip=>clip.group===tab.dataset.reel)
    }
    this.clip=turn?this.recordedClip(turn,part):this.find(screening?.id??'')??this.find(opts.antics?'slap':'p0')
    if(part==='finale'){
      this.curtain=curtainFor(game.match)
      if(this.curtain)this.clip=this.find('f-'+this.curtain.id)
    }
    this.front=!!this.clip.spectator
    this.theatre=new Theatre(surface,this.style,game.match.initial,game.photos,this.curtain)
    // Changing the drawing buffer during a resize notification can trigger a
    // second layout in WebKit. Coalesce list and screen changes into one frame.
    this.observer=new ResizeObserver(()=>{this.resized=true})
    this.observer.observe(this.canvas)
    this.observer.observe($('#reel-list'))
    const control=$<HTMLSelectElement>('#try-style')
    control.value=this.style
    control.onchange=()=>{
      this.style=control.value as SetStyle
      const paused=!this.playing
      const at=this.position
      const camera=this.theatre.framing
      const continuing=!!this.theatre.sequence||!!this.theatre.street||this.clip.interlude
        ||this.clip.encore||this.clip.spectator||this.clip.ensemble!==undefined||this.clip.group==='moves'||this.clip.group==='captures'
      this.load(this.clip,this.turn,this.seed,this.poster,continuing?this.lineIndex:undefined,paused||continuing?at:undefined,this.credits,this.recording)
      if(continuing){
        this.theatre.matchFraming(camera)
        if(!paused)this.start()
      }
    }
    const speed=$<HTMLSelectElement>('#play-rate')
    speed.value='1'
    speed.onchange=()=>{
      this.rate=Number(speed.value)
      this.last=0
      if(this.playing) this.audio()
    }
    // Keep Space on playback when the viewer clicks the speaker.
    $('[data-film="sound"]').onmousedown=e=>e.preventDefault()
    this.host.onclick=e=>{
      const button=(e.target as HTMLElement).closest('button')
      if(!button) return
      const {reel,actor,film,clip,shelf,line,ending}=button.dataset
      if(button.dataset.quote!==undefined){
        this.selectEntry(Number(button.dataset.quote))
        this.focusPlayback()
        return
      }
      if(button.dataset.saved!==undefined){
        this.openBookmark(Number(button.dataset.saved))
        this.host.parentElement!.scrollTop=0
        return
      }
      if(ending!==undefined)this.changeEnding(Number(ending))
      if(button.dataset.parts){
        const name=this.clip.solo??this.clip.personal
        if(name){
          const key=(button.dataset.parts==='solo'?'solo-':'who-')+name.toLowerCase()
          if(this.clip.id!==key)this.load(this.find(key),undefined,this.seed)
        }
      }
      if(shelf)this.browse('stories',this.clip.role,shelf as Shelf)
      if(line!==undefined&&this.theatre.sequence){
        this.subtitles.close()
        this.cover(false)
        this.seek(atLine(this.theatre.sequence,Number(line)))
        this.start()
        $('[data-film="play"]').focus({preventScroll:true})
        return
      }
      if(reel) this.browse(reel as Category,this.clip.role)
      if(actor) this.browse(this.clip.group,actor as Role)
      if(clip){
        const row=this.find(clip)
        if(this.recording&&this.family().includes(row)&&!this.searching)this.compare(row)
        else if(this.comparisons.has(row)&&row!==this.clip)this.compare(row)
        else this.load(row)
        // A tap on a title at the bottom of a short screen can leave the
        // top row of controls scrolled behind the close button.
        if(!this.searching)this.host.parentElement!.scrollTop=0
      }
      if(film==='locale'){
        this.game.language()
        this.localizeControls()
        this.playButton()
        this.list=[]
        this.setProgramme()
        this.info()
        return
      }
      if(film) this.command(film)
    }
    this.query.oninput=()=>{
      this.endComparison()
      this.playMode()
      this.setProgramme()
    }
    this.query.onkeydown=e=>{
      if(e.key==='Enter'&&this.list.length) {
        e.preventDefault()
        this.selectEntry(0)
        $('[data-film="play"]').focus({preventScroll:true})
      }
    }
    this.dial.oninput=()=>{
      this.cover(false)
      this.pause()
      this.seek(Number(this.dial.value)/1000)
    }
    this.orbit()
    const {signal}=this.listeners
    window.addEventListener('storage',e=>{
      if(e.key!==savedKey&&e.key!==null)return
      favorites.refresh()
      if(this.savedMode)this.setProgramme()
      else this.favoriteButton()
    },{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause()},{signal})
    document.addEventListener('keydown',e=>{
      const tag=(e.target as HTMLElement).tagName
      if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||(tag==='INPUT'&&e.target!==this.dial)) return
      const key=shortcutKey(e)
      if(key==='m'&&!e.shiftKey&&tag!=='SELECT'){
        e.preventDefault()
        if(!e.repeat)this.command('sound')
      } else if(key==='f'){
        e.preventDefault()
        if(!e.repeat) this.command('enlarge')
      } else if(key==='t'){
        e.preventDefault()
        this.command(e.shiftKey?'compare-back':'compare')
      } else if(key===','||key==='.'){
        e.preventDefault()
        this.pause()
        this.cover(false)
        const step=1000/(30*this.theatre.duration)
        this.seek(Math.max(0,Math.min(1,this.position+(key===','?-step:step))))
      } else if(tag==='SELECT'||tag==='INPUT')return
      else if(key==='/'){
        e.preventDefault()
        this.subtitles.close()
        if(this.expanded)this.enlarge(false)
        if(this.searching){
          this.query.focus()
          this.query.select()
        }else this.command('search')
      } else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        this.command(e.key==='ArrowRight'?'next':'prev')
      } else if(e.key===' '&&tag!=='BUTTON') {
        e.preventDefault()
        this.command('play')
      }
    },{signal})
    this.load(this.clip,turn,screening?.seed??this.curtain?.seed,!!screening,screening?.line,undefined,screening)
    if(screening||part||turn)this.focusPlayback()
    this.clockId=requestAnimationFrame(this.frame)
  }

  private localizeControls(){
    this.toolbar()
    this.soundButton()
    const button=$('[data-film="locale"]')
    button.textContent=localeCode()
    button.setAttribute('aria-label',button.title=localeTitle())
    const preview=$('[data-film="enlarge"]')
    preview.setAttribute('aria-label',t(this.expanded?'Show animation list':'Enlarge preview'))
    preview.title=preview.getAttribute('aria-label')+' (F)'
  }
  private soundButton(){
    const on=this.game.options.sound
    const button=$('[data-film="sound"]')
    const label=t(on?'Mute sound':'Enable sound')
    button.setAttribute('aria-label',label)
    button.title=label+' (M)'
    button.innerHTML=icon(on?'Volume2':'VolumeX',19)
  }
  private get expanded(){return this.host.closest('dialog')!.classList.contains('enlarged')}
  restoreList(){
    if(this.subtitles.close(true))return true
    if(!this.expanded)return false
    this.enlarge(false)
    return true
  }
  private enlarge(enabled:boolean){
    const modal=this.host.closest('dialog')!
    modal.classList.toggle('enlarged',enabled)
    const button=$('[data-film="enlarge"]')
    const label=t(enabled?'Show animation list':'Enlarge preview')
    button.innerHTML=icon(enabled?'Minimize':'Maximize',19)
    button.setAttribute('aria-label',label)
    button.setAttribute('aria-expanded',String(enabled))
    button.title=label+' (F)'
    // Do not reload the clip or disturb the playback clock and orbit.
    $('.contents',modal).scrollTop=0
    this.theatre.enlarge(enabled)
    button.focus({preventScroll:true})
    if(!enabled)this.revealSelection()
  }

  private recordedClip(turn:Turn,part?:ReplayPart){
    const base=clipFromTurn(turn,this.game.options,this.clips)
    if(part==='exchange')return this.recordedExchange(turn)??base
    if(part==='reaction'&&turn.reaction)return this.find(turn.reaction)??base
    if(part==='variant')return this.variantClip(turn)??base
    if(part==='serial')return this.serialClip(turn)??base
    return base
  }
  private serialClip(turn?:Turn){
    const run=recordedStory(turn,this.game.options)
    return run?this.find('s-'+run.id):undefined
  }
  // A short reply can replace the replay button before the speaker has
  // finished. Link to that exchange on the same board.
  private previousStory(){
    if(!this.turn||this.clip.serial||this.clip.finale)return
    const turn=neighbors(this.game.match.turns,this.turn)?.prev
    if(!turn)return
    const aside=recordedAside(turn,this.game.options,id=>this.find(id))
    if(aside)return {turn,...aside}
  }
  private recordedExchange(turn?:Turn){
    const part=recordedPersonal(turn,this.game.options)
    if(part)return this.find('who-'+part.name.toLowerCase())
    const act=recordedAct(turn,this.game.options)
    return act?this.find('bit-'+act.key):undefined
  }
  private variantClip(turn:Turn){
    const id=variantStory(this.game.match.turns,turn,this.game.options)
    return id?this.find('v-'+id):undefined
  }
  private related(turn:Turn){
    const {options,match}=this.game
    if(!options.antics||options.frequency==='off')return
    const id=inspired(match.turns,turn)
    return id?this.find(id):undefined
  }
  private find(id:string){return this.clips.find(c=>c.id===id)!}
  private search(enabled:boolean) {
    this.endComparison()
    this.front=false
    this.savedMode=false
    this.searching=enabled
    this.query.value=''
    this.setProgramme()
    if(enabled)this.query.focus()
    else $('[data-film="search"]').focus({preventScroll:true})
  }
  private cover(enabled:boolean){
    this.poster=enabled
    $('#watch').hidden=!enabled
  }
  private browse(group:Category,role:Role,shelf:Shelf='long'){
    this.front=false
    this.savedMode=false
    this.searching=false
    this.query.value=''
    const paired=group==='solos'&&!!this.clip.personal
    this.load(this.clips.find(c=>c.group===group&&!!c.personal===paired&&(group==='stories'?shelfOf(c)===shelf:group==='specials'||group==='antics'||c.role===role))!)
  }
  private load(clip:Clip,turn?:Turn,seed=turn?.seed,poster=false,line?:number,pausedAt?:number,credits:Billing={},recording?:Recording){
    this.pause()
    this.notice()
    if(turn&&turn!==this.recording?.turn||seed===undefined||seed!==this.seed)this.endComparison()
    this.recording=recording??(turn&&(clip.group==='captures'||clip.group==='moves'||clip.special)?{turn,clip}:undefined)
    // One ticket holder changes neighbours through the six scenes. Another
    // take can still recast the pawn by supplying a new seed explicitly.
    seed??=clip.spectator&&this.clip.spectator?this.seed:makeSeed()
    if(this.queue&&this.history()&&!turn)this.playMode()
    if(turn||this.clip!==clip||this.savedMode)this.studioTurn=undefined
    this.turn=turn
    this.clip=clip
    this.credits={cast:credits.cast,aside:credits.aside,wordless:credits.wordless}
    const play=clip.personal?recordedPersonal(turn,this.game.options):undefined
    if(play)seed=play.seed
    this.seed=seed
    this.host.dataset.set=this.style
    this.host.dataset.clipId=clip.id
    this.subtitles.close()
    this.setProgramme(false)
    const options={...this.game.options,style:this.style}
    this.lineIndex=line??(turn?undefined:this.matches.get(clip))??firstReading(clip,options,seed)
    const prank=streetScene(clip.react,clip.gag)
    if(turn&&prank)this.lineIndex=reading(prank,turn.remarks?.[0]?.text)??seed
    if(clip.ensemble!==undefined&&turn?.scene?.chorus&&turn.remarks?.length){
      const heard=turn.remarks[0].text
      const row=scriptsFor(clip,this.game.options).findIndex(s=>s.line===heard)
      if(row!==-1)this.lineIndex=row
    }
    const act=recordedAct(turn,this.game.options)
    if(act&&clip.table===act.key){
      this.lineIndex=scriptsFor(clip,this.game.options).indexOf(shortScripts[act.key][act.row])
    }
    const saved=clip.serial?recordedStory(turn,this.game.options):undefined
    const sequence=sequenceFor(clip,options,this.lineIndex,saved,seed,play)
    if(saved&&sequence)this.lineIndex=sequence.row
    // The rehearsal uses the same squares, people and portraits. Only the
    // recorded routine may play remarks from that turn or claim to be a replay.
    this.theatre.load(clip,this.style,seed,turn??this.recording?.turn,sequence,this.credits.cast)
    this.linkButton()
    this.cover(poster||!!(sequence||clip.spectator)&&this.game.options.speed==='reduced'&&!this.queue&&pausedAt===undefined)
    this.info()
    if(pausedAt!==undefined)this.seek(pausedAt)
    else if(poster||this.game.options.speed==='reduced'&&!this.queue) {
      this.seek(sequence?storyPoster(sequence):posterPose(clip,this.theatre.spec.slow))
    }else{
      this.seek(0)
      this.start()
    }
  }

  private notice(message=''){
    clearTimeout(this.noticeTimer)
    const output=$('.film-notice')
    output.textContent=message
    if(message)this.noticeTimer=window.setTimeout(()=>{output.textContent=''},1850)
  }
  private savedNotice(take:Screening){
    const action=t(favorites.temporary?'This tab only':'Saved in this browser')
    return action+this.omissions(take)
  }
  private omissions(take:Billing){
    const actor=this.theatre.cast
    const photos=[actor.lead,actor.partner,actor.third].some(p=>p&&this.game.photos.has(p.id))
    if(photos&&take.wordless)return either(' · No photos or lines',' · Без фото и реплик')
    if(photos)return either(' · No photos',' · Без фото')
    return take.wordless?either(' · No lines',' · Без реплик'):''
  }
  private bookmark(){
    if(!this.canShare())return
    const ticket=this.ticket()
    if(ticket.actionOnly)return
    return canonical({id:this.clip.id,style:this.style,seed:this.seed>>>0,...ticket})
  }
  private favoriteButton(){
    const take=this.bookmark()
    const active=take&&favorites.has(take)
    const button=$<HTMLButtonElement>('[data-film="favorite"]')
    button.disabled=!take
    button.setAttribute('aria-pressed',String(!!active))
    button.setAttribute('aria-label',button.title=t(!take?'Private preview':active?'Remove from favorites':'Add to favorites'))
    const filter=$('[data-film="saved"]')
    const count=favorites.allowed(this.clips).length
    const title=t('Favorites')+(count?' · '+count:'')
    filter.setAttribute('aria-label',filter.title=this.savedMode?t('Back to library'):title)
    filter.dataset.filled=String(count>0)
    filter.querySelector('span')!.textContent=title
    if(!this.savedMode)return
    this.savedIndex=take?this.bookmarks.findIndex(b=>sameTake(b.take,take)):-1
    for(const row of this.host.querySelectorAll<HTMLElement>('[data-saved]')){
      row.setAttribute('aria-pressed',String(this.savedIndex===Number(row.dataset.saved)))
    }
    if(this.savedIndex<0&&this.queue)this.playMode()
    this.revealSelection()
  }
  private openBookmark(index:number){
    const entry=this.bookmarks[index]
    if(!entry)return
    this.endComparison()
    const {take,clip}=entry
    this.style=take.style
    $<HTMLSelectElement>('#try-style').value=take.style
    this.load(clip,undefined,take.seed,false,readingFor(entry,this.game.options),undefined,take)
  }
  private history(){
    return this.turn&&!this.savedMode&&!this.searching&&!this.front?
      neighbors(this.game.match.turns,this.turn):undefined
  }
  private goToMove(move:Turn){
    this.endComparison()
    this.load(clipFromTurn(move,this.game.options,this.clips),move)
    // A forward step can disable the button that held keyboard focus.
    if(!this.host.contains(document.activeElement))this.focusPlayback()
  }
  private navigation(size:number){
    const moves=this.history()
    for(const key of ['prev','next'] as const){
      const button=$<HTMLButtonElement>('[data-film="'+key+'"]')
      const direction=key==='prev'
      const target=moves?.[key]
      button.disabled=moves?!target:!size
      const name=moves?either(direction?'Previous move':'Next move',direction?'Предыдущий ход':'Следующий ход'):
        t(direction?'Previous animation':'Next animation')
      button.setAttribute('aria-label',name)
      button.title=name+(target?' · '+moveLabel(target,this.game.match.bughouse):'')
      button.setAttribute('aria-keyshortcuts',direction?'ArrowLeft':'ArrowRight')
      const mark=button.querySelector('small')??button.appendChild(document.createElement('small'))
      mark.hidden=!target
      mark.textContent=target?.result.san??''
    }
    const queue=$<HTMLButtonElement>('[data-film="queue"]')
    queue.disabled=moves?!moves.prev&&!moves.next:size<2
    const label=moves?either('Replay moves','Ходы подряд'):t('Play list')
    queue.setAttribute('aria-label',label)
    queue.title=moves?either('Replay moves on this board','Повторить ходы этой доски'):label
    $('span',queue).textContent=label
    if(this.queue&&queue.disabled)this.playMode()
  }
  private savedList(){
    const list=$('#reel-list')
    const follow=list.contains(document.activeElement)
    const previous=this.bookmarks
    const rows=this.bookmarks=favorites.allowed(this.clips)
    this.matches.clear()
    this.suggestion=undefined
    this.navigation(rows.length)
    if(rows.length&&rows.length===this.list.length&&this.list.every((c,i)=>c===rows[i].clip)&&
      rows.every((row,i)=>previous[i]?.take===row.take)&&list.querySelector('[data-saved]'))return
    this.list=rows.map(b=>b.clip)
    list.classList.remove('results')
    const hidden=rows.length<favorites.size
    const hint=(key:string)=>'<p class="no-clips" role="status">'+t(key)+'</p>'
    const cards=rows.map((entry,i)=>{
      const {clip,take}=entry
      const first=this.game.options.frequency==='off'?undefined:excerpt(entry)
      const name=clip.personal?this.storyTitle(clip.personal,take.style):t(clip.name)
      const sub=t(sets[take.style])+(take.wordless?either(' · No lines',' · Без реплик'):first?' · '+t(first):'')
      return '<button data-saved="'+i+'"><span>'+icon(clip.role,17)+'</span><span>'+
        escapeHTML(name)+'<small>'+escapeHTML(sub)+'</small></span></button>'
    }).join('')
    list.innerHTML=cards+(hidden?hint('Some favorites are hidden by your game settings.'):
      !rows.length?hint('Tap the star above a scene to save it here.'):'')+
      (favorites.temporary&&rows.length?hint('This tab only'):'')
    if(follow)this.focusPlayback()
  }

  private currentIndex(){
    if(this.savedMode)return this.savedIndex
    const hit=this.turn?this.gameHits.findIndex((h,i)=>h.turn===this.turn&&this.list[i]===this.clip):-1
    return this.searching&&this.turn?hit:this.list.indexOf(this.clip,this.gameHits.length)
  }
  private selectEntry(index:number){
    if(this.savedMode){this.openBookmark(index);return}
    const hit=this.gameHits[index]
    if(hit){
      this.endComparison()
      this.style=this.game.options.style
      $<HTMLSelectElement>('#try-style').value=this.style
    }
    this.load(this.list[index],hit?.turn)
  }
  private gameCards(more:boolean){
    if(!this.gameHits.length)return ''
    const header=(label:string)=>'<h4 class="search-group">'+label+'</h4>'
    const buttons=this.gameHits.map(({line,move,turn},i)=>{
      const name=line?.name??this.game.director.actor(turn.result.piece).name
      const description=line?.text??this.list[i].name
      return '<button data-quote="'+i+'"><span>'+icon('CirclePlay',17)+'</span><span>'+
        escapeHTML(move+' · '+t(name))+'<small>'+escapeHTML(t(description))+'</small></span></button>'
    })
    return header(either('This game','В этой партии'))+buttons.join('')+(more?header(t('Move library')):'')
  }
  private setProgramme(refreshLink=true){
    const {group,role}=this.clip
    const grouped=group==='captures'||group==='moves'||group==='rivals'||group==='solos'
    const selected=(key:string,val:string)=>this.host.querySelectorAll<HTMLElement>('[data-'+key+']').forEach(node=>
      node.setAttribute('aria-pressed',String(node.dataset[key]===val)))
    const hide=this.searching||this.savedMode
    selected('reel',this.savedMode?'':group)
    selected('actor',role)
    $('#reel-cast').hidden=hide||!grouped
    $('#collection').hidden=hide||group!=='stories'
    selected('shelf',shelfOf(this.clip))
    $('#parts').hidden=hide||group!=='solos'
    selected('parts',this.clip.personal?'duet':'solo')
    const front=$('[data-film="front"]')
    front.hidden=hide||group!=='antics'||!this.clips.some(c=>c.spectator)
    front.setAttribute('aria-pressed',String(this.front))
    $('.shelf-actions').hidden=this.searching
    $('[data-film="search"]').hidden=this.searching
    $('[data-film="search"]').setAttribute('aria-expanded',String(this.searching))
    $('.film-search').hidden=!this.searching
    $('[data-film="saved"]').setAttribute('aria-pressed',String(this.savedMode))
    const previous=$('#reel-list').classList.contains('saved-list')
    $('#reel-list').classList.toggle('saved-list',this.savedMode)
    if(this.savedMode){
      this.savedList()
      if(refreshLink)this.linkButton()
      return
    }
    if(previous)this.list=[]
    const list=$('#reel-list')
    const options={...this.game.options,style:this.style}
    const results=this.searching?findClips(this.clips,this.query.value,options):undefined
    const prior=this.gameHits
    this.gameHits=this.searching?searchRecord(this.game.match.turns,this.game.voice?.archive??[],this.game.options,this.query.value):[]
    const different=this.gameHits.length!==prior.length||this.gameHits.some((h,i)=>h.turn!==prior[i].turn||h.line!==prior[i].line)
    this.suggestion=!this.gameHits.length&&results?.length===0&&this.query.value.trim()?
      (this.guests??=otherCasts(this.clips,options))(this.query.value,this.style):undefined
    this.matches.clear()
    for(const item of results??[])if(item.line!==undefined)this.matches.set(item.clip,item.line)
    const catalog=results?results.map(r=>r.clip):this.clips.filter(c=>c.group===group&&(!this.front||c.spectator)&&!!c.personal===!!this.clip.personal&&
      (group==='stories'?shelfOf(this.clip)===shelfOf(c):!grouped||c.role===role))
    const entries=this.gameHits.length?[...this.gameHits.map(h=>this.recordedClip(h.turn,h.part)),...catalog]:catalog
    // A new set can change the lines that satisfied a search.
    if(this.queue&&!this.history()&&!entries.includes(this.clip))this.playMode()
    this.navigation(entries.length)
    if(entries.some(clip=>clip.personal)&&list.dataset.production!==this.style)this.list=[]
    const follow=list.contains(document.activeElement)
    if(different||!entries.length||this.searching!==list.classList.contains('results')||entries.length!==this.list.length||
        entries.some((entry,i)=>entry!==this.list[i])){
      this.list=entries
      list.dataset.production=this.style
      list.classList.toggle('results',this.searching)
      list.innerHTML=this.gameCards(!!catalog.length)+catalog.map((clip,i)=>{
        const marker=clip.group==='moves'&&!this.searching?String(i+1).padStart(2,'0'):
          icon(clip.group==='captures'?clip.partner!:clip.role,19)
        const sub=clip.personal?(this.searching?t(clip.friend!)+' · ':'')+this.storyTitle(clip.personal):clip.specialPlay?(clip.specialPlay.startsWith('house-')?'Chess960':'Bughouse'):clip.finale?finaleReasons[clip.finale][1]:this.searching?groups[clip.group]+' · '+billing(clip):
          clip.group==='captures'||clip.duo||clip.group==='stories'?billing(clip):''
        return '<button data-clip="'+clip.id+'"><span>'+marker+'</span><span>'+escapeHTML(t(clip.name))+
          (sub?'<small>'+escapeHTML(clip.personal?sub:translatedLabel(sub))+'</small>':'')+'</span></button>'
      }).join('')||this.emptyResult()
      list.scrollTop=0
    }
    if(refreshLink)this.linkButton()
    const index=this.currentIndex()
    const quoted=index>=0&&index<this.gameHits.length
    selected('quote',quoted?String(index):'')
    selected('clip',this.searching&&this.turn?'':this.clip.id)
    if(follow){
      const row=list.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
      if(row)row.focus({preventScroll:true})
      else this.focusPlayback()
    }
    this.revealSelection()
  }
  private emptyResult(){
    const found=this.suggestion
    if(!found)return '<p class="no-clips" role="status">'+t('No scenes found')+'</p>'
    const style=t(sets[found.style])
    const name=found.clip.personal?this.storyTitle(found.clip.personal,found.style):t(found.clip.name)
    const label=either('Open in '+style,'Открыть в наборе «'+style+'»')
    return '<div class="other-cast" role="status"><button data-film="suggest">'+icon('ArrowRight',17)+
      '<span>'+escapeHTML(label)+'<small>'+escapeHTML(name)+'</small></span></button></div>'
  }
  private revealSelection(){
    const list=$('#reel-list')
    const current=list.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if(!current||this.expanded||document.activeElement===this.query)return
    // The opening dialog is scaled for a moment. Work in layout pixels so
    // the selected scene ends up fully in frame once that animation stops.
    const top=current.offsetTop,bottom=top+current.offsetHeight
    // Include the focus outline and allow for fractional row heights.
    const margin=Math.max(0,Math.min(9,(list.clientHeight-current.offsetHeight)/2))
    if(top<list.scrollTop+margin)list.scrollTop=top-margin
    else if(bottom>list.scrollTop+list.clientHeight-margin)list.scrollTop=bottom-list.clientHeight+margin
  }

  private storyTitle(name:Character,style=this.style){
    const [ru,en]=personalTitle(name,style)
    return either(en,ru)
  }

  private info() {
    const {clip,turn,theatre}=this
    const notation=(move:Turn)=>(this.game.options.variant==='bughouse'?(move.board?'B · ':'A · '):'')+move.result.san
    const {lead,partner}=theatre.cast
    const action=theatre.spec.captured?' takes ':' & '
    const label=clip.trio?billing(clip):roleName[lead.role]+(partner?action+roleName[partner.role]:'')
    $('#clip-name').textContent=clip.personal?this.storyTitle(clip.personal,theatre.sequence?.personal?.era):t(clip.name)
    const sketch=!!(clip.trio||clip.sketch||clip.specialPlay)
    $('#billing').textContent=clip.finale?t(finaleReasons[clip.finale][1])+' · '+t(label):turn?(sketch?either('Inspired by','По мотивам хода')+' ':t('Game replay')+' · ')+moveLabel(turn,this.game.match.bughouse)+' · '+t(label):
      clip.personal?t(clip.personal)+either(' & ',' и ')+t(clip.friend!)+' · '+t(label):clip.specialPlay?t(clip.specialPlay.startsWith('house-')?'Chess960':'Bughouse')+' · '+t(label):
      t(clip.solo?(lead.color==='w'?'White ':'Black ')+label.toLowerCase()+' · Board '+lead.id[0]:label)
    if(this.recording&&!turn){
      const played=notation(this.recording.turn)
      // A different promotion may change check or mate. This is a preview
      // of the choice, so leave those suffixes on the actual game only.
      const choice=clip.promotion&&clip!==this.recording.clip?
        played.replace(/=[QRBN][+#]?$/,'='+clip.promotion.toUpperCase()):played
      $('#billing').textContent=either('Alternate','Другой номер')+' · '+choice+' · '+t(label)
    }
    const compare=$<HTMLButtonElement>('[data-film="compare"]')
    const family=this.family()
    const next=this.nextRoutine(1,family)
    const count=family.length>1?' '+(family.indexOf(clip)+1)+'/'+family.length:''
    const visit=nextVisit(clip.table)?either('Return visit','Продолжение'):
      previousVisit(clip.table)?either('First visit','Первый визит'):undefined
    compare.hidden=!next
    compare.setAttribute('aria-label',visit??t('Compare routines'))
    compare.innerHTML=icon(visit?'ArrowRight':'ArrowLeftRight',15)+escapeHTML(visit??t('Compare')+count)
    compare.setAttribute('aria-description',next?count+' · '+either('Next act','Следующая сцена')+' · '+t(next.name):'')
    const vary=$<HTMLButtonElement>('[data-film="vary"]')
    vary.title=next?either('Another take of the same scene. Compare changes the action.',
      'Ещё дубль этой сцены. «Сравнить» меняет действие.'):t('Another take')
    compare.title=visit&&next?visit+' · '+t(next.name)+' (T)':next?either('Switch to “'+next.name+'” at the same point when paused (T)',
      'На паузе перейти к тому же моменту в сцене «'+t(next.name)+'» (T)'):''
    $('#film-link').hidden=true
    const after=$('#after-move')
    const serial=this.serialClip(turn)
    const exchange=this.recordedExchange(turn)
    this.endingControls()
    // A performance of the queen and heckler is itself the reaction.
    const response=turn?.reaction&&!(exchange&&turn.scene?.stunt)&&this.find(turn.reaction)
    const steps:string[]=[]
    const watch=(key:string,text:string)=>steps.push('<button data-film="'+key+'">'+
      icon('CirclePlay',17)+escapeHTML(text)+'</button>')
    if(this.credits.wordless&&this.game.options.frequency!=='off'&&scriptsFor(clip,{...this.game.options,style:this.style}).length)
      watch('with-lines',either('Try with lines','Сыграть с репликами'))
    if(this.recording&&!turn)watch('recorded',either('Back to','Вернуться к')+' '+notation(this.recording.turn))
    if(turn){
      if(clip.react||clip.table||clip.personal||clip.serial||sketch)watch(clip.react?'reaction':'original',t('Replay')+' '+notation(turn))
      if(!sketch){
        const move=!clip.react&&!clip.table&&!clip.personal&&!clip.serial
        const play=move?this.related(turn):undefined
        const variant=move?this.variantClip(turn):undefined
        if(response&&!clip.react)watch('reaction',t('Watch reaction')+(exchange||serial||play||variant?'':' · '+t(response.name)))
        if(exchange&&!clip.table&&!clip.personal)watch('exchange',t('Watch exchange'))
        if(visit&&linkedVisit(this.game.match.turns,turn,this.game.options))watch('visit',visit)
        if(serial&&!clip.serial)watch('serial',t('Watch story'))
        if(variant)watch('variant',either('Sketch','Сценка')+' · '+t(variant.name))
        if(play)watch('sketch',either('Sketch','Сценка')+' · '+t(play.name))
      }
    }
    if(turn&&this.recording){
      const trip=journey(this.game.match.turns,turn)
      if(trip)steps.push(journeyRow(trip,this.style,p=>this.game.director.actor(p).name,this.game.photos.get(trip.piece.id)))
    }
    if(turn&&clip.serial&&theatre.sequence?.serial){
      if(studioEnding(theatre.sequence.serial))watch('studio',either('Studio version','Студийная версия'))
      else if(laterEnding(this.game.match.turns,turn,this.game.options))watch('last-chapter',either('Full story','Вся история'))
      else steps.push('<span class="chapter-note">'+either('Private until the ending','До финала — только здесь')+'</span>')
    }
    if(this.studioTurn&&clip.serial&&!this.turn)watch('studio-back',
      either('Back to ','Вернуться к ')+moveLabel(this.studioTurn,this.game.match.bughouse))
    const lastStory=!serial&&steps.length<2&&this.previousStory()
    if(lastStory)watch('previous-story',moveLabel(lastStory.turn,this.game.match.bughouse)+' · '+lastStory.title)
    if(this.curtain){
      const result=this.game.match.outcome
      const ending=result&&result.reason!=='resign'?this.game.match.last(result.board):undefined
      if(ending&&clip.finale===this.curtain.id)watch('last-move',t('Replay')+' '+notation(ending))
      if(turn&&turn===ending)watch('curtain',t('Watch finale'))
    }
    after.hidden=!steps.length
    after.innerHTML=steps.join('')
    this.exchange()
  }
  private endingControls(){
    const host=$('#endings')
    const run=this.theatre.sequence?.serial
    host.hidden=!run||!!this.turn
    if(!run||this.turn){
      host.replaceChildren()
      return
    }
    const outcomes:Record<Ending,string>={
      move:'Moves again',take:'Takes a piece',taken:'Is taken',check:'Gets checked',
    }
    host.innerHTML='<span>'+t('Ending')+'</span>'+endings(run.id).map((moment,i)=>
      '<button data-ending="'+i+'" aria-pressed="'+(this.theatre.sequence!.row===i)+'">'+
        escapeHTML(t(outcomes[moment]))+'</button>').join('')
  }
  private changeEnding(index:number){
    if(this.turn||!this.clip.serial||!this.theatre.sequence)return
    const previous=this.theatre.sequence
    const camera=this.theatre.framing
    const elapsed=this.poster?0:this.position*previous.duration
    // Keep an uninterrupted setup. After the punchline, let the audience
    // compare outcomes without watching both preceding lines again.
    const at=Math.min(previous.beats[2].start,elapsed)
    const next=sequenceFor(this.clip,this.game.options,index,undefined,this.seed)!
    this.playMode()
    this.load(this.clip,undefined,this.seed,false,index,at/next.duration,this.credits)
    this.theatre.matchFraming(camera)
    this.start()
    $('button[data-ending="'+index+'"]').focus({preventScroll:true})
  }
  private focusPlayback(){
    const play=$('#watch').hidden?$('[data-film="play"]'):$('#watch')
    play.focus({preventScroll:true})
  }
  /** Only clean exchanges have stable numbers on a fresh device. */
  private canShare(){
    if(!shareable(this.clip))return false
    if(this.turn)return !this.clip.personal&&!this.clip.serial&&!this.turn.scene?.language&&!this.turn.scene?.cheeky&&
      !this.turn.remarks?.some(r=>r.language||r.cheeky)
    if(this.credits.aside||this.credits.wordless)return true
    const scripts=scriptsFor(this.clip,{...this.game.options,style:this.style})
    const chosen=scripts[(this.lineIndex>>>0)%scripts.length]
    return !chosen?.language&&!chosen?.cheeky
  }
  private linkButton(copied=false){
    clearTimeout(this.linkTimer)
    const button=$<HTMLButtonElement>('#clip-id')
    button.disabled=!this.canShare()
    const actionOnly=!button.disabled&&this.turn&&this.ticket().actionOnly
    const index=actionOnly&&!copied?either('Action only','Только ход'):
      t(button.disabled?'Private preview':copied?'Copied':'Copy link')
    button.innerHTML=icon(button.disabled?'Eye':copied?'Check':'Copy',16)+'<span>'+index+'</span>'
    button.dataset.state=button.disabled?'private':copied?'copied':actionOnly?'limited':'copy'
    button.title=actionOnly?either(copied?'Action copied with new dialogue':'Copy action with new dialogue',
      copied?'Ход скопирован с другими репликами':'Скопировать ход с другими репликами'):
      t(button.disabled?'Private preview':copied?'Link copied':'Copy link to this routine')
    button.setAttribute('aria-label',button.title)
    this.favoriteButton()
    if(copied) this.linkTimer=window.setTimeout(()=>this.linkButton(),1750)
  }
  private ticket():Billing & {line?:number,actionOnly?:boolean}{
    const options={...this.game.options,style:this.style}
    if(!this.turn)return {...this.credits,line:this.credits.aside||this.credits.wordless?undefined:
      cleanLine(this.clip,options,this.lineIndex,this.seed)}
    const heard=heardHere(this.turn,this.clip,options)
    return reprise(this.clip,options,this.theatre.cast,
      p=>this.game.director.actor(p).name,heard)
  }
  private link(){
    if(!this.canShare())return
    const ticket=this.ticket()
    const link=previewLink(location.href,this.clip,this.style,this.seed,ticket.line,ticket)
    return link&&link+(russian()?'&lang=ru':'&lang=en')
  }
  private async copyLink(){
    const link=this.link()
    if(!link) return
    try {
      await navigator.clipboard.writeText(link)
      if(this.host.isConnected&&link===this.link()){
        this.linkButton(true)
        const hint=this.omissions(this.ticket())
        if(hint)this.notice(t('Link copied')+hint)
      }
    } catch {
      if(!this.host.isConnected||link!==this.link()) return
      const field=$<HTMLInputElement>('#film-link')
      field.hidden=false
      field.value=link
      field.select()
    }
  }
  private exchange(){
    const {clip,game,turn,theatre}=this
    const o={...game.options,style:this.style}
    const {lead,partner}=theatre.cast
    const director=o.style===game.options.style?game.director:new Director(game.match.initial,undefined,o.style)
    const sequence=theatre.sequence
    const third=theatre.cast.third
    const [first,second]=castNames(clip,this.credits.cast)
    this.names=[first??director.actor(lead).name,second??(partner?director.actor(partner).name:''),third?director.actor(third).name:'']
    if(clip.personal){
      this.names[0]=clip.personal
      if(!turn)this.names[1]=clip.friend!
    }
    this.subtitles.set(o.frequency!=='off'?sequence:undefined,this.names)
    // A replay shows only dialogue that was actually accepted in play.
    // Keep the punchline for the timed cutaway with both speakers present.
    const lines=sequence||this.credits.wordless||o.frequency==='off'?[]:turn?heardHere(turn,clip,o):quoted(this.credits.aside)??
      linesFor(clip,o,this.lineIndex).map(line=>({
        text:line.text,name:clip.solo??clip.duo?.[line.partner?1:0]??this.names[line.partner&&partner?1:0],
      }))
    const patter=$('.patter')
    const beats=clip.react==='draw'&&lines.length===2?schedule([[0,ru(lines[0].text),lines[0].text],
      [1,ru(lines[1].text),lines[1].text]]):undefined
    theatre.delivery=beats?{duration:beats.duration,opening:beats.beats[0].duration,reply:beats.beats[1].duration}:
      clip.spectator&&lines.length===2?rowTiming:clip.ensemble!==undefined&&lines.length===2?
      {duration:theatre.groupDuration,opening:theatre.groupDuration/2,reply:theatre.groupDuration/2}:
      turn&&(turn.result.status.check||turn.result.status.over)?
      undefined:theatre.street&&lines.length===2?
        {duration:streetDuration,opening:streetDuration/2,reply:streetDuration/2}:takeTiming(theatre.spec,lines)
    patter.classList.toggle('duet',!!clip.duo||!!theatre.delivery)
    patter.hidden=sequence?o.frequency==='off':!lines.length
    const bio=clip.solo?'<p class="bio">'+escapeHTML(t(audition(clip.solo,o.style).bio))+'</p>':''
    const label=clip.solo?['Introduction','Moving','Capturing','Exit'][this.lineIndex%4]:undefined
    $('#exchange').innerHTML=bio+lines.map(line=>'<p><b>'+escapeHTML(t(label??line.name))+
      '</b> '+escapeHTML(t(line.text))+'</p>').join('')
    const button=$('[data-film="lines"]')
    const count=turn||this.credits.wordless?0:scriptsFor(clip,o).length
    button.hidden=count<2
    if(this.clip.duo||this.theatre.delivery)this.captions()
    this.subtitles.update(this.position,this.poster)
    if(count>1){
      button.title=t('Next exchange')+' · '+(this.lineIndex%count+1)+either(' of ',' из ')+count
      button.setAttribute('aria-description',button.title)
      button.innerHTML=icon('Speech',17)+'<span>'+(this.credits.aside?either('More','Ещё'):
        '<small>'+either('Lines','Реплики')+'</small>'+(this.lineIndex%count+1)+'/'+count)+'</span>'
      if(this.credits.aside)button.setAttribute('aria-description',button.title=t('Next exchange'))
    }
  }
  private captions(){
    const patter=$('.patter')
    const timing=this.theatre.delivery
    const cue=timing?timing.opening/timing.duration:.477
    const reveal=(!timing||!this.poster)&&
      (this.position>=cue||(!this.poster&&!this.playing&&this.game.options.speed==='reduced'))
    patter.classList.toggle('answer',reveal)
  }
  private playMode(mode?:'loop'|'queue'){
    this.again=this.still=0
    this.loop=mode==='loop'
    this.queue=mode==='queue'
    for(const key of ['loop','queue'])$('[data-film="'+key+'"]').setAttribute('aria-pressed',String(mode===key))
  }
  private family(){
    if(this.turn&&!this.recording)return []
    return this.clip.spectator?this.clips.filter(c=>c.spectator):alternatives(this.clip,this.clips)
  }
  private nextRoutine(step=1,options=this.family()){
    if(this.turn&&!this.recording)return
    const visit=nextVisit(this.clip.table)??previousVisit(this.clip.table)
    if(visit)return this.find('bit-'+visit)
    if(options.length>1)return options[(options.indexOf(this.clip)+options.length+step)%options.length]
  }
  private endComparison(){
    this.comparisons.clear()
    this.back=[]
  }
  private compare(next:Clip,returning=false){
    if(this.queue)this.playMode()
    const camera=this.theatre.framing
    const hold=!this.playing&&this.position<1
    const visit=nextVisit(this.clip.table)??previousVisit(this.clip.table)
    // A comparison uses one cast and take. Remember a different reading
    // for each routine, even on the way back through a filtered list.
    this.comparisons.set(this.clip,{line:this.lineIndex,credits:this.credits})
    if(!returning){
      const at=this.back.indexOf(next)
      if(at<0)this.back.push(this.clip)
      else this.back.length=at
    }
    const seen=this.comparisons.get(next)
    const line=visit?this.lineIndex:seen?.line
    const recording=this.recording
    const original=next===recording?.clip?recording.turn:undefined
    const credits=recording?castCredit(next,this.theatre.cast,p=>this.game.director.actor(p).name):
      seen?.credits??validated(next,{cast:this.credits.cast})
    this.load(next,original,original?.seed??this.seed,this.poster,line,hold?(visit?0:this.position):undefined,
      original?{}:credits,recording)
    this.theatre.matchFraming(camera)
  }
  private command(command:string) {
    if(command==='saved'){
      this.endComparison()
      this.playMode()
      this.savedMode=!this.savedMode
      this.front=false
      favorites.refresh()
      this.setProgramme()
      return
    }
    if(command==='favorite'){
      const take=this.bookmark()
      if(!take)return
      const added=favorites.toggle(take)
      if(this.savedMode){
        this.playMode()
        this.setProgramme()
      }else this.favoriteButton()
      this.notice(added?this.savedNotice(take):t('Removed from favorites'))
      return
    }
    if(command==='sound'){
      this.game.command('sound')
      this.soundButton()
      if(this.playing&&this.game.options.sound)this.audio()
      return
    }
    if(command==='enlarge')this.enlarge(!this.expanded)
    if(command==='script'){
      if(this.subtitles.close(true))return
      this.pause()
      this.playMode()
      this.subtitles.show()
      return
    }
    if(command==='dismiss')this.subtitles.close(true)
    if(command==='suggest'&&this.suggestion){
      const {style,clip,line}=this.suggestion
      this.style=style
      $<HTMLSelectElement>('#try-style').value=style
      this.load(clip,undefined,undefined,false,line)
      this.focusPlayback()
      return
    }
    if(command==='front'){
      this.playMode()
      this.front=!this.front
      if(this.front&&!this.clip.spectator)this.load(this.clips.find(c=>c.spectator)!)
      else this.setProgramme()
    }
    if(command==='compare'||command==='compare-back'){
      const step=command==='compare'?1:-1
      if(this.clip.serial&&!this.turn){this.changeEnding((this.lineIndex+3+step)%3);return}
      const next=this.nextRoutine(step)
      if(next)this.compare(next)
    }
    if(command==='search'||command==='clear'){
      this.playMode()
      this.search(command==='search')
    }
    if(command==='prev'||command==='next') {
      const moves=this.history()
      if(moves){
        const target=moves[command]
        if(target)this.goToMove(target)
        return
      }
      if(command==='prev'&&this.back.length){
        this.compare(this.back.pop()!,true)
        return
      }
      if(!this.list.length)return
      const current=this.currentIndex()
      const idx=command==='prev'?Math.max(0,current)-1:current+1
      const target=(idx+this.list.length)%this.list.length
      this.selectEntry(target)
    }
    if(command==='watch'){
      this.start()
      $('[data-film="play"]').focus({preventScroll:true})
    }
    if(command==='play') this.playing?this.pause():this.start()
    if(command==='link') void this.copyLink()
    if(command==='with-lines'&&this.credits.wordless){
      this.playMode()
      this.load(this.clip,undefined,this.seed,false,undefined,undefined,{cast:this.credits.cast})
      this.focusPlayback()
      return
    }
    if(command==='lines'){
      if(this.credits.aside){
        this.credits={cast:this.credits.cast}
        this.lineIndex=firstReading(this.clip,{...this.game.options,style:this.style},this.seed)
      }else this.lineIndex=(this.lineIndex>>>0)%scriptsFor(this.clip,{...this.game.options,style:this.style}).length+1
      if(this.clip.table){
        const camera=this.theatre.framing
        this.load(this.clip,undefined,this.seed,this.poster,this.lineIndex,undefined,this.credits)
        this.theatre.matchFraming(camera)
        return
      }
      this.linkButton()
      $('#film-link').hidden=true
      const previous=this.theatre.duration
      this.exchange()
      if(this.playing&&(previous!==this.theatre.duration||this.theatre.street))this.audio()
    }
    if(command==='last-move'&&this.curtain){
      const result=this.game.match.outcome
      const last=result&&this.game.match.last(result.board)
      if(last)this.load(clipFromTurn(last,this.game.options,this.clips),last)
    }
    if(command==='curtain'&&this.curtain)this.load(this.find('f-'+this.curtain.id),undefined,this.curtain.seed)
    if(command==='recorded'&&this.recording){
      this.compare(this.recording.clip)
      this.focusPlayback()
    }
    if(command==='original'&&this.turn)this.load(clipFromTurn(this.turn,this.game.options,this.clips),this.turn)
    if(command==='variant'&&this.turn){
      const clip=this.variantClip(this.turn)
      if(clip)this.load(clip,this.turn)
    }
    if(command==='sketch'&&this.turn){
      const clip=this.related(this.turn)
      if(clip)this.load(clip,this.turn)
    }
    if(command==='last-chapter'&&this.turn&&this.clip.serial){
      const finish=laterEnding(this.game.match.turns,this.turn,this.game.options)
      if(finish){
        this.playMode()
        this.load(this.clip,finish)
        this.focusPlayback()
      }
    }
    if(command==='studio'&&this.turn&&this.theatre.sequence?.serial){
      const ending=studioEnding(this.theatre.sequence.serial)
      if(ending){
        this.playMode()
        this.searching=this.savedMode=false
        this.studioTurn=this.turn
        const cast=castCredit(this.clip,this.theatre.cast,p=>this.game.director.actor(p).name)
        this.load(this.clip,undefined,ending.seed,false,ending.row,undefined,cast)
        this.notice(either('Same ending · Ready to save or share','Тот же финал · Можно сохранить или поделиться'))
        this.focusPlayback()
      }
    }
    if(command==='studio-back'&&this.studioTurn){
      this.playMode()
      this.load(this.clip,this.studioTurn)
      this.focusPlayback()
    }
    if((command==='journey-prev'||command==='journey-next')&&this.turn){
      const trip=journey(this.game.match.turns,this.turn)
      const target=command==='journey-prev'?trip?.prev:trip?.next
      if(target){
        this.playMode()
        this.goToMove(target)
        this.focusPlayback()
      }
      return
    }
    if(command==='previous-story'){
      const story=this.previousStory()
      if(story){
        this.playMode()
        this.load(story.clip,story.turn)
        this.focusPlayback()
      }
    }
    if(command==='serial'&&this.turn){
      const clip=this.serialClip(this.turn)
      if(clip)this.load(clip,this.turn)
    }
    if(command==='exchange'&&this.turn){
      const clip=this.recordedExchange(this.turn)
      if(clip)this.load(clip,this.turn)
    }
    if(command==='visit'&&this.turn){
      const meeting=linkedVisit(this.game.match.turns,this.turn,this.game.options)
      const clip=meeting&&this.recordedExchange(meeting)
      if(clip)this.load(clip,meeting)
    }
    if(command==='reaction'&&this.turn?.reaction){
      const clip=this.clip.react?clipFromTurn(this.turn,this.game.options,this.clips):this.find(this.turn.reaction)
      if(clip) this.load(clip,this.turn)
    }
    if(['last-move','curtain','original','sketch','variant','serial','exchange','visit','reaction'].includes(command))this.focusPlayback()
    if(command==='restart') {this.pause();this.seek(0);this.start()}
    if(command==='vary'){
      const options={...this.game.options,style:this.style}
      const count=this.clip.serial?3:scriptsFor(this.clip,options).length
      let seed=makeSeed()
      if(count>1&&firstReading(this.clip,options,seed)%count===this.lineIndex%count) seed=(seed+1)>>>0
      this.endComparison()
      const credits=this.recording?castCredit(this.clip,this.theatre.cast,p=>this.game.director.actor(p).name):
        this.clip.serial||this.credits.wordless?this.credits:{}
      this.load(this.clip,undefined,seed,false,firstReading(this.clip,options,seed),undefined,credits,this.recording)
    }
    if(command==='reset'){
      this.theatre.load(this.clip,this.style,this.seed,this.turn??this.recording?.turn,this.theatre.sequence,this.credits.cast)
      this.exchange()
      this.theatre.draw(this.position)
    }
    if(command==='loop'){
      this.playMode(this.loop?undefined:'loop')
      if(this.loop&&!this.playing&&(this.poster||this.position>=1)) this.start()
    }
    if(command==='queue'){
      this.playMode(this.queue?undefined:'queue')
      if(!this.queue||!this.list.length)return
      const moves=this.history()
      if(moves){
        if(!moves.next)this.goToMove(moves.first)
        else if(!this.playing)this.start()
        return
      }
      const index=this.currentIndex()
      if(index<0||index===this.list.length-1)this.selectEntry(0)
      else if(!this.playing)this.start()
    }
  }
  private audio() {
    const {theatre,clip}=this
    const cast=[
      {role:theatre.cast.lead.role,name:this.names[0]},
      {role:theatre.cast.partner?.role??theatre.cast.lead.role,name:this.names[1]},
    ] as const
    const sound=theatre.street?scoreStreet(theatre.street.id,this.seed,theatre.duration,cast,
      !!theatre.delivery,this.lineIndex):theatre.sequence?storySound(theatre.sequence,this.seed,[
      ...cast,
      theatre.cast.third?{role:theatre.cast.third.role,name:this.names[2]}:undefined,
    ],this.game.options.frequency!=='off'):theatre.sound
    this.game.sound.preview(sound,theatre.cast.lead.role,theatre.duration,this.seed,this.position,this.rate,
      clip.duo?clip.partner:undefined,clip.duo??(clip.solo?[clip.solo]:undefined))
  }
  private seek(clock:number){
    this.position=clock
    if(this.clip.duo||this.theatre.delivery)this.captions()
    this.subtitles.update(clock,this.poster)
    this.dial.value=String(Math.round(clock*1000))
    this.dial.setAttribute('aria-valuetext',Math.round(clock*100)+'%')
    this.theatre.draw(clock)
    this.revision=artRevision()
  }
  private playButton(){
    const b=$('[data-film="play"]')
    const label=t(this.playing?'Pause animation':'Play animation')
    b.setAttribute('aria-label',label)
    b.title=label
    b.innerHTML=icon(this.playing?'Pause':'Play',19)
  }
  private start(){
    this.subtitles.close()
    if(this.poster||this.position>=1){
      this.cover(false)
      this.seek(0)
    }
    this.last=this.again=this.still=0
    this.playing=true
    this.playButton()
    this.audio()
  }
  private pause(){
    this.again=this.still=0
    this.playing=false
    this.playButton()
    this.game.sound.stopPreview()
  }
  private frame=(now:number)=>{
    if(this.resized){
      this.resized=false
      this.theatre.resize()
      this.revealSelection()
    }
    if(this.playing){
      const delta=this.last?Math.min(240,now-this.last):0
      this.last=now
      const at=this.position+delta*this.rate/this.theatre.duration
      this.seek(Math.min(1,at))
      if(at>=1) {
        this.playing=false
        this.playButton()
        if(this.queue){
          const moves=this.history()
          if(moves?!moves.next:this.currentIndex()===this.list.length-1)this.playMode()
        }
        if(this.queue||this.loop){
          const timing=this.theatre.delivery
          const tail=timing?(timing.opening+timing.reply-timing.duration)/this.rate:0
          this.again=now+Math.max(tail,interval(this.clip,this.loop))
        }
        else if(this.clip.group==='moves'||this.clip.solo)this.still=now+340
      }
    } else if(this.again&&now>this.again) {
      this.again=0
      if(this.queue)this.command('next')
      else this.start()
    }
    else if(this.still&&now>=this.still){
      this.still=0
      this.cover(true)
      this.seek(posterPose(this.clip,this.theatre.spec.slow))
    }
    else if(this.revision!==artRevision())this.seek(this.position)
    else if(!this.again)this.theatre.settle(now)
    this.clockId=requestAnimationFrame(this.frame)
  }
  private orbit(){
    const c=this.canvas
    const touches=new Map<number,[number,number]>()
    function distance(){
      const [a,b]=touches.values()
      return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
    }
    c.onpointerdown=e=>{
      c.setPointerCapture(e.pointerId)
      touches.set(e.pointerId,[e.clientX,e.clientY])
    }
    c.onpointermove=e=>{
      const origin=touches.get(e.pointerId)
      if(!origin||!c.hasPointerCapture(e.pointerId))return
      const pinch=touches.size>1?distance():0
      touches.set(e.pointerId,[e.clientX,e.clientY])
      if(pinch) this.theatre.orbit(0,0,distance()/pinch)
      else this.theatre.orbit((origin[0]-e.clientX)*.011,(e.clientY-origin[1])*.008)
    }
    c.onlostpointercapture=e=>{touches.delete(e.pointerId)}
    c.onwheel=e=>{
      e.preventDefault()
      this.theatre.orbit(0,0,Math.exp(-Math.sign(e.deltaY)*.11))
    }
  }
  dispose(){
    clearTimeout(this.noticeTimer)
    this.game.sound.stopPreview()
    clearTimeout(this.linkTimer)
    cancelAnimationFrame(this.clockId)
    this.observer.disconnect()
    this.listeners.abort()
    const c=this.canvas
    c.onpointerdown=c.onpointermove=c.onlostpointercapture=c.onwheel=null
    this.theatre.dispose()
    // Keep only the canvas. Its former parent has listeners whose closures
    // could otherwise retain the entire previous cast and their photos.
    c.remove()
  }
}
