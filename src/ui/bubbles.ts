import { squareName, type Piece, type Move } from '../../work/chess'
import type { Actor, Line, Scene } from '../../work/writers-room/index'
import type { Foley } from '../../work/foley/index'
import type { Show } from '../art/show'
import {t,pieceName} from '../i18n'
import { roleName, type Options } from '../game/options'
import { audible, record, type Remark } from '../game/remarks'
import type { TakeTiming } from '../game/capture'
import type { Turn } from '../game/match'
import { beatFor, latest, type Chapter } from '../../work/russian-comedy/serials'
import { prepareExchange, type Performance } from '../game/exchange'
import { placeSpeech } from './placement'
import { thumb } from './portraits'
import { $, icon } from './icons'

type Delivery={line:Line,duet:boolean,remaining:Line[],end:number,silent:boolean,performance?:Performance,chapter?:Chapter,capture?:TakeTiming,interval?:number}

function readingTime(line:Line){return 1420+Math.max(10,t(line.text).length)*40}

export class Bubbles {
  readonly spoken:Remark[]=[]
  private readonly el=$('#bubble')
  private current?:Delivery
  private actors!:(p:Piece)=>Actor
  private options!:Options
  private stars:string[]=[]
  private last?:Move
  private placed=''
  private keepClear:number[]=[]
  private photos=new Map<string,string>()
  private cooldown=0
  private suspended?:number
  private captionAt?:number
  private waitForSpace=0
  constructor(private show:Show,private foley:Foley){}

  get speechEnd(){
    const current=this.current
    if(!current)return 0
    const [reply]=current.remaining
    if(!reply)return current.end
    return current.end+(current.interval??current.capture?.reply??current.performance?.beats[1].duration??readingTime(reply))
  }
  get archive() {return audible(this.spoken,this.options)}
  restore(turns:Turn[]){
    const prologue=this.spoken.filter(line=>line.move===0)
    this.spoken.length=0
    this.spoken.push(...prologue)
    for(const turn of turns) if(turn.remarks) this.spoken.push(...turn.remarks)
  }

  reset(actors:(p:Piece)=>Actor,options:Options,photos:Map<string,string>) {
    this.actors=actors
    this.photos=photos
    this.options=options
    this.cooldown=0
    this.hide()
  }
  say(scene:Scene|null,now:number,move:number,important=false,last?:Move,seed=0,capture?:TakeTiming):Remark[] {
    // A close-up can follow a computer move while its opening quip is still
    // visible. Only the performers in this shot should get the caption.
    if(this.show.watchingAntics) {
      this.hide()
      important=true
    }
    if(!scene?.lines.length||this.options.frequency==='off') return []
    if(!important&&(this.current||now<this.cooldown)) return []
    if(this.current)this.hide()
    this.suspended=undefined
    this.stars=scene.lines.map(l=>l.speaker.id)
    if(scene.stunt) this.stars.push(scene.stunt.actor.id,scene.stunt.target.id)
    this.last=last
    // Save the complete exchange even if a player moves before the retort.
    const remarks=record(scene,move,this.actors)
    this.spoken.push(...remarks)
    const duo=scene.exchange??scene.personal
    const performance=duo?prepareExchange(duo,seed,this.actors):undefined
    const interval=scene.stunt&&this.show.speakStunt(scene.stunt)
    this.next(scene.lines,now,!!scene.stunt||!!capture,performance,scene.serial,capture,interval)
    return remarks
  }
  /** Looking at the legal destinations needn't cost the player the reply.
   * A solo line can give way as soon as the player selects a piece. */
  selecting(squares:number[]){
    if(!this.current)return
    if(squares.length&&!this.current.duet){this.hide();return}
    this.el.classList.remove('docked')
    this.keepClear=squares
    this.placed=''
    this.place()
  }

  /** Leave the quip up through the computer's reply. A capture gets the
   * whole stage, with any unread time returned once the camera is back. */
  avoid(move:Move,now:number) {
    if(!this.current) return
    this.el.classList.remove('docked')
    this.keepClear=[]
    this.last=move
    this.placed=''
    if(this.show.tracking){
      this.suspended=now
      this.el.hidden=true
    }
  }
  private next([line,...lines]:Line[],now:number,silent=false,performance?:Performance,chapter?:Chapter,capture?:TakeTiming,interval?:number) {
    const act=performance?.act
    const index=act&&!act.key&&act.returning?2:lines.length?0:1
    const duration=interval??(capture?(index?capture.reply:capture.opening):chapter?beatFor(chapter.id,latest(chapter).moment).duration:
      performance?.beats[index].duration??readingTime(line))
    const duet=lines.length>0||!!this.current?.remaining.length||index===2
    this.current={line,duet,remaining:lines,end:now+duration,silent,performance,chapter,capture,interval}
    if(chapter&&this.options.antics)this.show.monologue(chapter,now,duration,this.actors(chapter.actor).name,line.square)
    if(performance&&this.options.antics)this.show.speak(performance,index,now)
    this.placed=''
    this.captionAt=undefined
    this.el.hidden=false
    this.place(index===0)
    this.waitForSpace=capture&&index===0?now+capture.duration*.09:0
    // The first animation frame has both live actors and the final wide
    // shot placement. A capture is scheduled just before that frame.
    if(this.waitForSpace)this.el.style.visibility='hidden'
    else this.arrive(now)
    if(this.options.antics&&!silent&&!performance&&!chapter) {
      const show=this.show
      const name=this.actors(line.speaker).name
      const stretch=1.46
      show.gesture(line.speaker,'talk',now,{name,stretch})
      this.foley.cue('talk',line.speaker.role,(show.stage.where(line.square).x/show.stage.width-.5)*1.1,stretch,name)
    }
  }

  /** A long diagonal can start and end on opposite edges of the screen.
   * Let the near actor clear the caption before it fades in. Limit the
   * wait to the entrance and keep the reply on the original contact. */
  private arrive(now:number){
    if(now<this.waitForSpace){
      const {stage}=this.show,el=this.el
      const pad=Math.max(12,Math.min(stage.width/16,stage.height/12))
      const left=el.offsetLeft-pad,right=left+el.offsetWidth+2*pad
      const top=el.offsetTop-pad,bottom=top+el.offsetHeight+2*pad
      const busy=this.stars.some(id=>{
        const actor=stage.actors.get(id)
        if(!actor)return false
        const {x,y}=stage.project(actor.model.head.getWorldPosition(stage.camera.position.clone()))
        return x>left&&x<right&&y>top&&y<bottom
      })
      if(busy)return
    }
    this.waitForSpace=0
    this.el.style.visibility=''
    this.el.getAnimations().forEach(a=>{a.cancel();a.play()})
  }

  language(){
    this.captionAt=undefined
    this.placed=''
    if(this.current)this.place()
  }

  private caption({speaker:piece,text}:Line,square:number){
    this.captionAt=square
    const name=this.actors(piece).name
    const who=document.createElement('strong')
    const label=this.current?.capture||square<0?pieceName(piece.color,piece.role):t(roleName[piece.role])+' '+squareName(square)
    const title=document.createElement('span')
    title.textContent=label
    who.append(t(name),' ',title)
    this.el.replaceChildren()
    if(square<0||this.el.classList.contains('take')||this.photos.has(piece.id))this.el.innerHTML=thumb(piece,this.options.style,this.photos.get(piece.id))
    this.el.append(who,' ',t(text))
  }

  hide(){
    if(this.current?.performance||this.current?.chapter)this.show.endSpeech()
    this.show.captionBand=0
    this.waitForSpace=0
    this.keepClear=[]
    this.el.style.visibility=''
    this.el.classList.remove('take','docked')
    this.el.hidden=true
    this.el.replaceChildren()
    this.current=undefined
    this.suspended=undefined
  }

  private speechSpace(live:boolean){
    // Bughouse already has a partner board and reserves above the canvas.
    if(this.options.variant==='bughouse') return
    if(matchMedia('(min-aspect-ratio:2/1)').matches) {
      // The landscape side rails can extend over the edge of the canvas.
      const board=this.show.canvas.getBoundingClientRect()
      return {left:Math.max(0,$('#players').getBoundingClientRect().right-board.left),
        right:Math.min(board.width,$('.actions').getBoundingClientRect().left-board.left)}
    }
    if(!matchMedia('(max-width:640px) and (orientation:portrait)').matches) return
    const opponent=$('#opponent'),takes=$('.takes',opponent)
    const edge=Math.max(opponent.getBoundingClientRect().bottom,takes.offsetWidth?takes.getBoundingClientRect().bottom:0)
    return {caption:{top:edge+5-this.show.canvas.getBoundingClientRect().top,live}}
  }

  /** Near-empty drop positions can leave only the rim available. Temporarily
   * use the title area for a compact subtitle, leaving both boards active. */
  private dock(){
    const el=this.el
    el.classList.add('detached','docked')
    const stage=this.show.canvas.getBoundingClientRect()
    const right=Math.min($('.utility').getBoundingClientRect().left,
      this.options.variant==='bughouse'?$('#partner').getBoundingClientRect().left:innerWidth)
    el.style.setProperty('--space',Math.max(116,right-14)+'px')
    const w=el.offsetWidth
    el.style.left=Math.max(6,Math.min(right-w-8,stage.left+(stage.width-w)/2))+'px'
    const ceiling=this.options.variant==='bughouse'&&innerWidth>1.2*innerHeight?
      Math.min(stage.top,$('#them-pocket').getBoundingClientRect().top-2):stage.top
    el.style.top=Math.max(2,Math.min(innerHeight*.02,(ceiling-el.offsetHeight)/2))+'px'
  }

  private place(approach=false){
    if(!this.current) return
    const {line}=this.current
    const stage=this.show.stage
    const actor=stage.actors.get(line.speaker.id)
    // On approach the shot is still being planned. Once it ends, or if
    // the player takes over the camera, free the distant ranks immediately.
    const take=!!this.current.capture&&this.options.autoZoom&&(approach||this.show.tracking)||
      !!this.current.interval&&this.show.watchingAntics
    if(take!==this.el.classList.contains('take')){
      this.el.classList.toggle('take',take)
      this.captionAt=undefined
      this.placed=''
      this.show.captionBand=0
    }
    // The computer can move or capture a speaker during the reply.
    if(this.captionAt!==(actor?.square??-1))this.caption(line,actor?.square??-1)
    const sq=actor?.square??line.square
    const w=this.el.offsetWidth,h=this.el.offsetHeight
    const view=stage.view
    const close=this.show.watchingAntics||take
    const key=[stage.width,stage.height,innerHeight,w,h,sq,!!actor,this.show.busy,close,view.yaw,view.zoom,view.elevation].join('/')
    if(key===this.placed)return
    this.placed=key
    // An anchored balloon would sweep across the actors as the lens turns.
    const gap=Math.max(5,stage.height*.033)
    // Pick the clear margin while still looking at the board. Hold it
    // through the cut, so switching speakers never flips the caption.
    let low=this.show.captionBand<0
    if(take&&!this.show.captionBand&&this.last?.from!=null){
      const from=stage.where(this.last.from,1).y,to=stage.where(this.last.to,1).y
      low=from+4*to<stage.height*2.5
    }
    if(!close&&this.keepClear.length&&this.el.classList.contains('docked')){
      this.dock()
      return
    }
    const place=close?{top:low?stage.height-gap-h:gap,left:(stage.width-w)/2,stem:0,below:false,attached:false}
      :placeSpeech(stage,sq,w,h,this.stars,this.last,this.speechSpace(!!actor),this.current.capture?this.show.speakingPath():undefined,this.keepClear)
    if(!close&&this.keepClear.some(s=>{
      const p=stage.where(s)
      return p.x>place.left-4&&p.x<place.left+w+4&&p.y>place.top-4&&p.y<place.top+h+4
    })){
      this.dock()
      return
    }
    if(take)this.show.captionBand=(low?-1:1)*Math.max(Math.abs(this.show.captionBand),h+gap*2)
    this.el.classList.toggle('below',place.below)
    this.el.classList.toggle('detached',!actor||!place.attached)
    this.el.style.setProperty('--stem',place.stem+'px')
    this.el.style.left=place.left+'px'
    this.el.style.top=place.top+'px'
  }

  tick(now:number) {
    if(!this.current) return
    if(this.suspended!==undefined){
      if(this.show.tracking) return
      this.current.end+=now-this.suspended
      this.suspended=undefined
      this.el.hidden=false
      this.placed=''
    }
    if(now>=this.current.end) {
      const {remaining,silent,performance,capture,interval,end}=this.current
      if(remaining.length) this.next(remaining,capture||interval?end:now,silent,performance,undefined,capture,interval)
      else {
        this.cooldown=now+(this.options.frequency==='often'?350:1000)
        this.hide()
      }
    } else {
      this.place()
      if(this.waitForSpace)this.arrive(now)
    }
  }
}

export function endParcel(id:string){
  for(const token of document.querySelectorAll<HTMLElement>('.parcel')){
    if(token.dataset.parcel!==id)continue
    for(const animation of token.getAnimations())animation.cancel()
    token.remove()
  }
}

export function parcel(from:Show,to:Show,source:number,piece:Piece) {
  const stage=from.stage
  const origin=stage.where(source,.48)
  const start=from.canvas.getBoundingClientRect()
  if(!start.width)return
  const target=to.mini?to.canvas:$('#pockets > [data-color="'+piece.color+'"]')
  const end=target.getBoundingClientRect()
  if(!end.width)return
  const x=start.left+origin.x,y=start.top+origin.y
  const dx=end.left+end.width/2-x,dy=end.top+end.height/2-y
  const token=document.createElement('div')
  token.dataset.parcel=piece.id
  token.className='parcel '+piece.color
  token.innerHTML=icon(piece.promoted?'p':piece.role,26)
  token.style.left=x+'px'
  token.style.top=y+'px'
  $('#game').append(token)
  const animation=token.animate([
    {transform:'scale(.3)',opacity:0},
    {transform:'translate('+(dx*.23)+'px,'+(dy*.23-68)+'px) rotate(-16deg) scale(1.2)',opacity:1,offset:.32},
    {transform:'translate('+(dx*.69)+'px,'+(dy*.69-54)+'px) rotate(9deg)',opacity:1,offset:.68},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.46)',opacity:0},
  ],{duration:810,easing:'ease-in-out'})
  animation.onfinish=animation.oncancel=()=>token.remove()
}
