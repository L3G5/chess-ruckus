import './library.css'
import type { Role } from '../../work/chess'
import { Director } from '../../work/writers-room'
import { artRevision } from '../art/load'
import { roleName, type SetStyle } from '../game/options'
import { audible } from '../game/remarks'
import type { Session } from '../game/session'
import type { Turn } from '../game/match'
import { $, escapeHTML, icon, type Icon } from '../ui/icons'
import { sets } from '../ui/panels'
import { availableClips, clipFromTurn, groups, linesFor, scriptsFor, roles, type Category, type Clip } from './catalogue'
import { Theatre } from './theatre'
import { previewLink, shareable, type Screening } from './links'

const makeSeed=()=>Math.floor(Math.random()*0x7fffffff)
const control=(id:string,stamp:Icon,label:string,show=false,extra='')=>
  '<button class="control" data-film="'+id+'" aria-label="'+label+'" title="'+label+'" '+extra+'>'+icon(stamp,19)+
    (show?'<span>'+label+'</span>':'')+'</button>'
const select=(id:string,name:string,items:Record<string,string>)=>
  '<select aria-label="'+name+'" id="'+id+'">'+Object.entries(items).map(([key,label])=>
    '<option value="'+key+'">'+label+'</option>').join('')+'</select>'

export function libraryMarkup(fromHistory=false) {
  return `<div id="cinema">
    <nav class="reels" aria-label="Animation type">${Object.entries(groups).map(([key,label])=>
      '<button data-reel="'+key+'">'+label+'</button>').join('')}</nav>
    <div class="screening">
      <section class="projection">
        <header class="film-heading">
          ${control('prev','ChevronLeft','Previous animation')}
          <div><h3 id="clip-name"></h3><p id="billing"></p></div>
          ${control('next','ArrowRight','Next animation')}
        </header>
        <div class="viewfinder">
          <canvas id="preview" aria-label="3D performance. Drag to orbit. Scroll or pinch to zoom."></canvas>
          ${control('reset','Move3D','Reset preview camera')}
          <button id="clip-id" data-film="link" aria-label="Copy link to this routine" title="Copy link to this routine"></button>
        </div>
        <div class="transport">
          ${control('play','Play','Play animation')}
          ${control('restart','RotateCcw','Replay')}
          <input id="playhead" aria-label="Animation position" type="range" min="0" max="1000" value="0">
          ${control('loop','RefreshCw','Loop',false,'aria-pressed="false"')}
          ${select('play-rate','Playback speed',{'.25':'0.25×','.5':'0.5×','1':'1×','1.5':'1.5×'})}
        </div>
        <input readonly id="film-link" aria-label="Link to the routine" hidden>
        <div class="patter">
          <div id="exchange" aria-live="polite"></div>
          ${control('lines','Speech','Next exchange')}
        </div>
        <div id="after-move" hidden></div>
        <div class="takes-bar">
          ${fromHistory?'<button class="simple" data-do="moves">'+icon('ArrowLeft',16)+'Moves</button>':''}
          ${select('try-style','Preview piece set',sets)}
          ${control('vary','Dices','Another take',true)}
        </div>
      </section>
      <aside class="programme">
        <div id="reel-cast" aria-label="Choose a piece">${roles.map(r=>
          '<button data-actor="'+r+'" title="'+roleName[r]+'" aria-label="'+roleName[r]+'">'+icon(r,21)+'</button>').join('')}</div>
        <div id="reel-list" aria-label="Choose an animation"></div>
      </aside>
    </div></div>`
}

export class Library {
  private clips:Clip[]
  private list:Clip[]=[]
  private clip:Clip
  private theatre:Theatre
  private turn?:Turn
  private style:SetStyle
  private playing=false
  private last=0
  private position=0
  private loop=false
  private rate=1
  private clockId=0
  private again=0
  private observer:ResizeObserver
  private listeners=new AbortController()
  private seed=0
  private lineIndex=0
  private linkTimer=0
  private revision=-1
  private dial=$<HTMLInputElement>('#playhead')
  private canvas=$<HTMLCanvasElement>('#preview')
  private host=$('#cinema')

  constructor(private game:Session,turn?:Turn,screening?:Screening) {
    const opts=game.options
    this.style=screening?.style??opts.style
    this.clips=availableClips(opts)
    this.clip=turn?clipFromTurn(turn,opts,this.clips):this.find(screening?.id??(opts.antics?'slap':'p0'))
    this.theatre=new Theatre(this.canvas,this.style,game.match.initial,game.photos)
    this.observer=new ResizeObserver(()=>this.theatre.resize())
    this.observer.observe(this.canvas)
    const control=$<HTMLSelectElement>('#try-style')
    control.value=this.style
    control.onchange=()=>{
      this.style=control.value as SetStyle
      this.load(this.clip,this.turn,this.seed)
    }
    const speed=$<HTMLSelectElement>('#play-rate')
    speed.value='1'
    speed.onchange=()=>{
      this.rate=Number(speed.value)
      this.last=0
      if(this.playing) this.audio()
    }
    this.host.onclick=e=>{
      const button=(e.target as HTMLElement).closest('button')
      if(!button) return
      const {reel,actor,film,clip}=button.dataset
      if(reel) this.browse(reel as Category,this.clip.role)
      if(actor) this.browse(this.clip.group,actor as Role)
      if(clip) this.load(this.find(clip))
      if(film) this.command(film)
    }
    this.dial.oninput=()=>{
      this.pause()
      this.seek(Number(this.dial.value)/1000)
    }
    this.orbit()
    const {signal}=this.listeners
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause()},{signal})
    document.addEventListener('keydown',e=>{
      const tag=(e.target as HTMLElement).tagName
      if(e.altKey||e.metaKey||e.ctrlKey||tag==='SELECT'||tag==='INPUT') return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        this.command(e.key==='ArrowRight'?'next':'prev')
      } else if(e.key===' '&&tag!=='BUTTON') {
        e.preventDefault()
        this.command('play')
      }
    },{signal})
    this.load(this.clip,turn,screening?.seed)
    this.clockId=requestAnimationFrame(this.frame)
  }

  private find(id:string){return this.clips.find(c=>c.id===id)!}
  private browse(group:Category,role:Role){
    this.load(this.clips.find(c=>c.group===group&&(group==='specials'||group==='antics'||c.role===role))!)
  }
  private load(clip:Clip,turn?:Turn,seed=turn?.seed??makeSeed()){
    this.pause()
    this.turn=turn
    this.clip=clip
    this.seed=seed
    this.lineIndex=seed
    this.theatre.load(clip,this.style,seed,turn)
    this.setProgramme()
    this.info()
    this.seek(0)
    if(this.game.options.speed!=='reduced') this.start()
    else this.seek(clip.react==='slap'?.42:.48)
  }

  private setProgramme(){
    const {group,role}=this.clip
    const grouped=group==='captures'||group==='moves'
    const selected=(key:string,val:string)=>this.host.querySelectorAll<HTMLElement>('[data-'+key+']').forEach(node=>
      node.setAttribute('aria-pressed',String(node.dataset[key]===val)))
    selected('reel',group)
    selected('actor',role)
    $('#reel-cast').hidden=!grouped
    const entries=this.clips.filter(c=>c.group===group&&(!grouped||c.role===role))
    const list=$('#reel-list')
    if(entries[0]!==this.list[0]){
      this.list=entries
      list.innerHTML=entries.map((clip,i)=>{
        const marker=group==='moves'?String(i+1).padStart(2,'0'):icon(group==='captures'?clip.partner!:clip.role,19)
        return '<button data-clip="'+clip.id+'"><span>'+marker+'</span><span>'+escapeHTML(clip.name)+
          (group==='captures'?'<small>'+roleName[clip.role]+' takes '+roleName[clip.partner!]+'</small>':'')+'</span></button>'
      }).join('')
    }
    selected('clip',this.clip.id)
    const current=$<HTMLButtonElement>('[data-clip="'+this.clip.id+'"]')
    const rect=current.getBoundingClientRect(),bounds=list.getBoundingClientRect()
    if(rect.top<bounds.top) list.scrollTop-=bounds.top-rect.top
    if(rect.bottom>bounds.bottom) list.scrollTop+=rect.bottom-bounds.bottom
  }

  private info() {
    const {clip,turn,theatre,game}=this
    const {lead,partner}=theatre.cast
    const action=theatre.spec.captured?' takes ':' & '
    const label=roleName[lead.role]+(partner?action+roleName[partner.role]:'')
    $('#clip-name').textContent=clip.name
    $('#billing').textContent=turn?'Game replay · '+turn.result.san+' · '+label:label
    this.linkButton()
    $('#film-link').hidden=true
    const after=$('#after-move')
    const response=turn?.reaction&&this.find(turn.reaction)
    after.hidden=!response
    after.innerHTML=response?'<button data-film="reaction">'+icon('CirclePlay',17)+
      (clip.react?'Replay '+escapeHTML(turn!.result.san):'Watch reaction · '+escapeHTML(response.name))+'</button>':''
    this.exchange()
  }
  private linkButton(copied=false){
    clearTimeout(this.linkTimer)
    const button=$<HTMLButtonElement>('#clip-id')
    const index=String(this.list.indexOf(this.clip)+1).padStart(2,'0')+' / '+String(this.list.length).padStart(2,'0')
    button.disabled=!shareable(this.clip)
    button.innerHTML=copied?icon('Check',15)+'Copied':index+(button.disabled?'':icon('Copy',14))
    button.title=button.disabled?'Private preview':copied?'Link copied':'Copy link to this routine'
    button.setAttribute('aria-label',button.title)
    if(copied) this.linkTimer=window.setTimeout(()=>this.linkButton(),1750)
  }
  private async copyLink(){
    const link=previewLink(location.href,this.clip,this.style,this.seed)
    if(!link) return
    try {
      await navigator.clipboard.writeText(link)
      if(this.host.isConnected&&link===previewLink(location.href,this.clip,this.style,this.seed)) this.linkButton(true)
    } catch {
      if(!this.host.isConnected||link!==previewLink(location.href,this.clip,this.style,this.seed)) return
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
    // A replay shows only dialogue that was actually accepted in play.
    const lines=turn?audible(turn.remarks,o):o.frequency==='off'?[]:
      linesFor(clip,o,this.lineIndex).map(line=>({
        text:line.text,name:director.actor(line.partner&&partner?partner:lead).name,
      }))
    const patter=$('.patter')
    patter.hidden=!lines.length
    $('#exchange').innerHTML=lines.map(line=>'<p><b>'+escapeHTML(line.name)+
      '</b> '+escapeHTML(line.text)+'</p>').join('')
    const button=$('[data-film="lines"]')
    const count=turn?0:scriptsFor(clip,o).length
    button.hidden=count<2
    if(count>1) button.title='Next exchange · '+(this.lineIndex%count+1)+' of '+count
  }
  private command(command:string) {
    if(command==='prev'||command==='next') {
      const idx=this.list.indexOf(this.clip)+(command==='prev'?-1:1)
      this.load(this.list[(idx+this.list.length)%this.list.length])
    }
    if(command==='play') this.playing?this.pause():this.start()
    if(command==='link') void this.copyLink()
    if(command==='lines'){
      this.lineIndex++
      this.exchange()
    }
    if(command==='reaction'&&this.turn?.reaction){
      const clip=this.clip.react?clipFromTurn(this.turn,this.game.options,this.clips):this.find(this.turn.reaction)
      if(clip) this.load(clip,this.turn)
    }
    if(command==='restart') {this.pause();this.seek(0);this.start()}
    if(command==='vary'){
      const count=scriptsFor(this.clip,{...this.game.options,style:this.style}).length
      let seed=makeSeed()
      if(count>1&&seed%count===this.lineIndex%count) seed++
      this.load(this.clip,undefined,seed)
    }
    if(command==='reset'){
      this.theatre.load(this.clip,this.style,this.seed,this.turn)
      this.theatre.draw(this.position)
    }
    if(command==='loop'){
      this.loop=!this.loop
      $('[data-film="loop"]').setAttribute('aria-pressed',String(this.loop))
      if(this.loop&&!this.playing&&this.position>=1) this.start()
      if(!this.loop) this.again=0
    }
  }
  private audio() {
    this.game.sound.preview(this.theatre.sound,this.theatre.cast.lead.role,this.theatre.duration,this.seed,this.position,this.rate)
  }
  private seek(clock:number){
    this.position=clock
    this.dial.value=String(Math.round(clock*1000))
    this.dial.setAttribute('aria-valuetext',Math.round(clock*100)+'%')
    this.theatre.draw(clock)
    this.revision=artRevision()
  }
  private playButton(){
    const b=$('[data-film="play"]')
    const label=this.playing?'Pause animation':'Play animation'
    b.setAttribute('aria-label',label)
    b.title=label
    b.innerHTML=icon(this.playing?'Pause':'Play',19)
  }
  private start(){
    if(this.position>=1)this.seek(0)
    this.last=this.again=0
    this.playing=true
    this.playButton()
    this.audio()
  }
  private pause(){
    this.again=0
    this.playing=false
    this.playButton()
    this.game.sound.stop()
  }
  private frame=(now:number)=>{
    if(this.playing){
      const delta=this.last?Math.min(240,now-this.last):0
      this.last=now
      const at=this.position+delta*this.rate/this.theatre.duration
      this.seek(Math.min(1,at))
      if(at>=1) {
        this.playing=false
        this.playButton()
        this.again=this.loop?now+820:0
      }
    } else if(this.again&&now>this.again)this.start()
    else if(this.revision!==artRevision())this.seek(this.position)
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
    this.game.sound.stop()
    clearTimeout(this.linkTimer)
    cancelAnimationFrame(this.clockId)
    this.observer.disconnect()
    this.listeners.abort()
    this.theatre.dispose()
  }
}
