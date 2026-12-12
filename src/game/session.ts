import { createBot, kingSquare, legalMoves, play, squareName, type Bot, type Move, type Position, type Piece } from '../../work/chess/index'
import { Director, type Scene } from '../../work/writers-room/index'
import { Foley } from '../../work/foley/index'
import { Show } from '../art/show'
import { nextGag } from './reactions'
import { shortest, type Photos } from '../art/stage'
import { BoardInput } from '../ui/input'
import { Hud } from '../ui/hud'
import { $ } from '../ui/icons'
import { Bubbles, parcel } from '../ui/bubbles'
import { Dialogs } from '../ui/dialogs'
import { Match, fromSelection, targets, type Selection, otherBoard, type BoardId, type Turn } from './match'
import { defaults, roleName, type Options } from './options'

type CameraTween={begin:number,from:number,to:number,angle:number,zoom:number}
type Search={readyAt:number,move?:Move}
const seatView=(black:boolean)=>black?Math.PI:0
const defaultAngle=54*Math.PI/180

export class Session {
  readonly hud=new Hud($('#game'))
  readonly sound=new Foley()
  readonly main=new Show($('#board'),this.sound)
  partner?:Show
  readonly voice=new Bubbles(this.main,this.sound)
  readonly menu=new Dialogs(this)
  readonly input:BoardInput
  readonly bots:[Bot,Bot]=[createBot(),createBot()]
  match!:Match
  director!:Director
  options!:Options
  photos:Photos=new Map()
  selection:Selection|null=null
  time=0
  private activeMoves=new Map<number,Move[]>()
  private hover=-1
  private focus=-1
  private previous=0
  private openingAt=0
  private endingAt=0
  private handledResult=false
  private disposed=false
  private jobs:[Search?,Search?]=[]
  private tween?:CameraTween
  private observer:ResizeObserver
  private events=new AbortController()
  private lastHover?:string

  constructor(options=defaults(),initial?:Position[]) {
    const {signal}=this.events
    this.input=new BoardInput(this.main.canvas,this.main.stage,{
      match:()=>this.match,
      selection:()=>this.selection,
      blocked:()=>this.paused||this.main.busy||!!this.tween||this.hud.expanded,
      destination:s=>this.activeMoves.has(s),
      select:s=>this.select(s<0?null:{square:s}),
      touch:s=>this.touch(s),
      hover:(s,key)=>this.aim(s,!!key),
      drag:(s,x,y)=>this.hud.drag(this.match.home.board[s]??undefined,x,y),
      orient:(yaw,elevation,zoom)=>{
        this.tween=undefined
        this.main.manual()
        this.main.stage.orient(yaw,elevation,zoom)
        this.main.invalidate()
      },
      reset:()=>this.look(false),
    })
    this.main.onLand=(turn,scene)=>this.landed(turn,scene)
    this.observer=new ResizeObserver(()=>this.resize())
    this.observer.observe($('#arena'))
    this.observer.observe($('#partner'))
    this.observer.observe($('#other'))
    document.addEventListener('pointerdown',()=>this.sound.unlock(),{signal,capture:true})
    document.addEventListener('keydown',e=>{this.sound.unlock();this.shortcut(e)},{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden) this.sound.stop();this.previous=0},{signal})
    document.addEventListener('fullscreenchange',()=>this.hud.fullScreen(!!document.fullscreenElement),{signal})
    $('#game').addEventListener('click',e=>{
      if(e.target===$('#other')&&!this.menu.open){this.command('expand');return}
      const button=(e.target as Element).closest<HTMLButtonElement>('button')
      if(!button||this.menu.open||button.closest('dialog')||button.disabled) return
      if(button.dataset.do) this.command(button.dataset.do)
      if(button.dataset.drop) {
        const piece=this.match.home.pockets[this.options.side][Number(button.dataset.drop)]
        if(piece&&this.match.playersTurn&&!this.main.busy) {
          const prev=this.selection
          this.select(prev&&'reserve' in prev&&prev.reserve.id===piece.id?null:{reserve:piece})
          if(e.detail===0&&this.selection) this.main.canvas.focus({preventScroll:true})
        }
      }
    },{signal})
    this.begin(options,new Map(),initial)
    requestAnimationFrame(this.loop)
  }

  get paused() {return this.menu.open||document.hidden||this.disposed}

  private resetTimeline() {
    this.jobs=[]
    this.bots.forEach(b=>b.cancel())
    this.tween=undefined
    this.endingAt=0
    this.handledResult=false
    this.openingAt=0
    this.sound.stop()
    this.selection=null
    this.activeMoves.clear()
    this.voice.hide()
    document.querySelectorAll('.parcel').forEach(n=>n.remove())
    this.input.reset()
    this.hover=this.focus=-1
  }

  begin(options:Options,photos:Photos=new Map(),initial?:Position[]) {
    this.match=new Match(options,initial)
    this.director=new Director(this.match.initial,undefined,options.style)
    this.voice.spoken.length=0
    this.apply(options,photos,true)
    this.input.startAs(options.side)
    this.openingAt=this.time+850
    if(options.variant==='chess960'&&options.antics) {
      this.main.crowd(this.match.home,this.time,p=>p.role==='p'?undefined:'shuffle')
      if(options.speed!=='reduced') this.sound.cue('shuffle')
    }
    this.plan(0,options.variant==='chess960'?1200:810)
    this.plan(1,1700)
  }

  apply(options:Options,photos:Photos,orient=false) {
    this.resetTimeline()
    if(this.options&&this.options.style!==options.style&&!orient) {
      this.director=new Director(this.match.initial,undefined,options.style)
    }
    this.options={...options}
    this.photos=new Map(photos)
    this.sound.configure(options.sound,options.volume,options)
    this.hud.init(this.options,p=>this.director.actor(p).name,this.photos)
    this.voice.reset(p=>this.director.actor(p),this.options,this.photos)
    this.main.clear(this.match.home,this.options,this.photos)
    if(orient) this.main.stage.orient(seatView(options.side==='b'),defaultAngle,1)
    if(this.match.bughouse) {
      this.partner??=new Show($('#other'),this.sound,true)
      this.partner.onLand=(turn,scene)=>this.landed(turn,scene)
      this.partner.clear(this.match.positions[1],this.options,this.photos)
      this.partner.stage.orient(seatView(options.side==='w'))
    } else if(this.partner) {
      this.partner.dispose()
      this.partner=undefined
    }
    this.repaint()
    this.resize()
    if(!orient) {
      this.plan(0,420)
      if(!this.match.canRedo) this.plan(1,1600)
    }
  }

  private resize() {
    this.main.resize()
    this.partner?.resize()
  }

  takeBack(redo=false) {
    if(redo?!this.match.redo():!this.match.undo()) return
    this.voice.restore(this.match.turns)
    this.apply(this.options,this.photos)
    this.input.refreshCursor()
    this.sound.cue('place')
  }

  private repaint() {
    this.hud.update(this.match,this.selection,this.main.busy)
    this.marks()
    if(this.partner) {
      const status=this.match.status(1)
      const p=this.match.positions[1]
      this.partner.stage.markers.paint({last:this.match.last(1)?.result.move,check:status.check?kingSquare(p,p.turn):undefined})
      this.partner.invalidate()
    }
  }

  private marks(){
    const m=this.match
    const pos=m.home
    const previous=m.last(0)
    const selected=this.selection
    const check=m.status(0).check&&!this.main.busy
    this.main.stage.markers.paint({
      current:selected&&'square' in selected?selected.square:undefined,
      last:previous?.result.move,
      moves:this.options.hints?this.activeMoves:undefined,
      hover:this.hover,focus:this.focus,
      check:check?kingSquare(pos,pos.turn):undefined,
    })
    this.main.invalidate()
  }

  private aim(square:number,keyboard:boolean) {
    if(keyboard) {
      this.focus=square
      if(square!==-1) this.hover=-1
    } else {
      if(this.hover===square) return
      this.hover=square
    }
    if(!this.options) return
    const piece=this.match.home.board[square]
    const can=!!piece&&piece.color===this.options.side
    this.main.canvas.classList.toggle('selectable',!this.main.busy&&this.match.playersTurn&&(can||this.activeMoves.has(square)))
    const title=piece?this.director.actor(piece).name+' · '+roleName[piece.role]+' '+squareName(square):''
    if(this.lastHover!==title) {
      this.main.canvas.title=title
      this.lastHover=title
    }
    this.marks()
  }

  select(s:Selection|null) {
    const m=this.match
    if(s&&(!m.playersTurn||this.main.busy)) return
    if(this.main.watchingAntics)this.main.manual()
    this.selection=s
    if(s) {
      this.voice.hide()
      const piece='square' in s?m.home.board[s.square]:s.reserve
      if(piece) {
        this.sound.cue('select',piece.role)
        if(this.options.antics) this.main.gesture(piece,'select',this.time)
      }
    }
    this.activeMoves=targets(fromSelection(m.legal,s))
    this.openingAt=0
    this.repaint()
  }

  private touch(square:number) {
    const m=this.match
    if(this.main.busy||!m.playersTurn) return
    const options=this.activeMoves.get(square)
    if(options?.length) {
      if(options[0].promotion) this.menu.promote(options,m.home.turn)
      else this.play(0,options[0])
      return
    }
    const s=this.selection
    const same=!!(s&&'square' in s&&s.square===square)
    const p=m.home.board[square]
    if(!same&&p&&p.color===m.home.turn) this.select({square})
    else this.select(null)
  }

  play(board:BoardId,move:Move) {
    const show=board===0?this.main:this.partner
    if(!show||show.busy||this.match.outcome||this.disposed) return
    const turn=this.match.push(board,move)
    this.jobs[board]=undefined
    let scene:Scene|null=null
    if(board===0) {
      this.hover=-1
      this.openingAt=0
      this.selection=null
      this.activeMoves.clear()
      const acted=this.options.speed!=='reduced'&&this.options.antics
      scene=this.director.afterMove(turn.before,turn.result,this.match.moves(0).length,this.options,
        acted&&turn.encore,kind=>nextGag(this.match.turns,kind,turn.seed))
      turn.scene=scene
    }
    const duration=show.move(turn,scene,this.time)
    if(board===0) this.voice.avoid(move,this.time)
    if(this.match.outcome) {
      this.selection=null
      this.activeMoves.clear()
      this.jobs=[]
      this.bots.forEach(b=>b.cancel())
    } else {
      this.plan(board,duration+(board===1?2000+Math.random()*1520:this.options.speed==='normal'?360:160))
      if(this.match.bughouse) {
        const other=otherBoard(board)
        const job=this.jobs[other]
        // A freshly delivered piece can block a check or win immediately.
        if(job&&turn.result.captured) this.plan(other,Math.max(0,job.readyAt-this.time))
        else if(!job&&other===1) this.plan(other,1600)
      }
    }
    this.repaint()
  }

  private landed(turn:Turn,scene:Scene|null) {
    const {board,result:{status,move,piece,captured}}=turn
    const here=board===0?this.main:this.partner!
    if(this.match.bughouse&&captured) {
      const to=board===0?this.partner!:this.main
      const recipient=this.match.positions[otherBoard(board)]
      const royal=recipient.board[kingSquare(recipient,captured.color)]!
      if(this.options.antics) to.gesture(royal,'parcel',this.time+365)
      if(this.options.speed!=='reduced') parcel(here,to,move.capture!,captured,captured.color===this.options.side)
      this.sound.cue('parcel',captured.role,board===0?.62:-.45)
    }
    if(board===0) {
      turn.remarks=this.voice.say(scene,this.time,this.match.moves(0).length,status.over,move)
      this.input.refreshCursor()
      this.hud.announce(this.match)
      if(status.check&&!status.over) this.sound.cue('check',piece.role)
    }
    const job=this.jobs[board]
    if(job&&board===0) {
      const reading=turn.remarks?.length&&this.options.speed==='normal'?1050:0
      job.readyAt=Math.max(job.readyAt,here.ends+20,this.time+reading)
    }
    if(status.over&&!this.handledResult) {
      const won=status.winner===this.match.side(board)
      this.sound.cue(!status.winner?'draw':won?'win':'mate',piece.role)
      this.endingAt=this.time+(this.options.speed==='reduced'?640:this.options.speed==='fast'?1350:2250)
    }
    this.repaint()
  }

  private plan(board:BoardId,delay:number) {
    const match=this.match,pos=match.positions[board]
    if(!pos||match.outcome||board===0&&match.playersTurn) return
    const job:Search={readyAt:this.time+delay}
    this.jobs[board]=job
    this.bots[board].choose(pos,this.options.level,{partner:match.positions[otherBoard(board)]})
      .then(move=>{if(move) job.move=move})
      .catch(error=>{
        console.warn('Choosing a legal fallback move after a search error',error)
        job.move=legalMoves(pos)[0]
      })
  }

  private look(flip:boolean) {
    this.main.manual()
    const stage=this.main.stage
    const {yaw,elevation,zoom}=stage.view
    const currentSide=Math.cos(yaw)<0
    const black=flip?!currentSide:this.options.side==='b'
    const to=yaw+shortest(seatView(black)-yaw)
    if(this.options.speed==='reduced') {
      stage.orient(to,defaultAngle,1)
      this.main.invalidate()
      return
    }
    this.tween={begin:this.time,from:yaw,to,angle:elevation,zoom}
  }

  private loop=(time:number)=>{
    if(this.disposed) return
    requestAnimationFrame(this.loop)
    const delta=this.previous?Math.min(time-this.previous,400):0
    this.previous=time
    if(this.paused){
      if(!document.hidden){
        this.main.refreshPaused(this.time)
        this.partner?.refreshPaused(this.time)
      }
      return
    }
    this.time+=delta
    const now=this.time
    if(this.tween) {
      const {begin,from,to,angle,zoom}=this.tween
      const t=Math.min(1,(now-begin)/(this.options.speed==='normal'?610:335))
      const f=t*t*(3-2*t)
      this.main.stage.orient(from+(to-from)*f,angle+(defaultAngle-angle)*f,zoom+(1-zoom)*f)
      this.main.invalidate()
      if(t===1) this.tween=undefined
    }
    this.main.tick(now)
    this.partner?.tick(now)
    this.voice.tick(now)
    if(this.openingAt&&now>=this.openingAt) {
      this.openingAt=0
      if(!this.main.busy&&!this.match.outcome&&!this.selection) this.voice.say(this.director.opening(this.match.home,this.options),now,0)
    }
    if(this.endingAt&&now>=this.endingAt) {
      this.endingAt=0
      if(this.hud.expanded) this.command('expand')
      this.menu.result()
      return
    }
    if(this.match.outcome) return
    for(const board of [0,1] as const) {
      const job=this.jobs[board]
      if(job?.move&&job.readyAt<=now) this.play(board,job.move)
    }
  }

  command(action:string) {
    if(action==='resign'&&this.match.outcome) {
      this.handledResult=true
      this.endingAt=0
    }
    const stage=this.main.stage
    switch(action) {
      case 'sound':
        this.options.sound=!this.options.sound
        if(this.options.sound&&!this.options.volume) this.options.volume=.64
        this.sound.configure(this.options.sound,this.options.volume,this.options)
        this.sound.unlock()
        this.sound.cue('ui')
        this.hud.sound(this.options.sound)
        break
      case 'fullscreen':
        if(!document.fullscreenEnabled) {
          this.hud.notice('Full screen is unavailable in this browser.')
        } else {
          const change=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
          change.catch(()=>this.hud.notice('Full screen is unavailable in this window.'))
        }
        break
      case 'undo': this.takeBack(); break
      case 'redo': this.takeBack(true); break
      case 'flip': case 'reset': this.look(action==='flip');break
      case 'in': case 'out':
        this.main.manual()
        this.tween=undefined
        stage.orient(stage.yaw,stage.view.elevation,stage.view.zoom*(action==='in'?1.12:1/1.12))
        this.main.invalidate()
        break
      case 'replay': {
        const turn=this.match.last(0)
        if(turn)this.menu.rehearse(turn)
        else this.hud.notice('Make a move to see its replay.')
        break
      }
      case 'expand': {
        if(!this.partner) return
        this.hud.expand(!this.hud.expanded)
        this.resize()
        break
      }
      default:
        this.sound.cue('ui')
        this.menu.show(action)
    }
  }

  private shortcut(e:KeyboardEvent) {
    if(this.paused||e.altKey||e.metaKey||e.ctrlKey||e.repeat) return
    const key=e.key.toLowerCase()
    if(this.hud.expanded){
      if(key==='escape'||key==='tab'){
        e.preventDefault()
        if(key==='escape') this.command('expand')
        else $('#partner-expand').focus({preventScroll:true})
      }
      return
    }
    const action=({f:'flip',r:'reset',m:'sound',u:'undo',y:'redo',n:'new',c:'cast',l:'library',v:'replay','?':'help',h:'moves','+':'in','-':'out'} as Record<string,string>)[key]
    if(action) {e.preventDefault();this.command(action)}
    if(key==='escape') this.select(null)
  }

  dispose(){
    this.disposed=true
    this.events.abort()
    this.observer.disconnect()
    this.sound.dispose()
    this.bots.forEach(b=>b.dispose())
    this.main.dispose()
    this.partner?.dispose()
  }
}
