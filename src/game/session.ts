import { createBot, kingSquare, legalMoves, play, squareName, type Bot, type Move, type Position, type Piece } from '../../work/chess/index'
import { RecentLines } from '../../work/writers-room/recent'
import { Director, type Scene } from '../../work/writers-room/index'
import { Foley } from '../../work/foley/index'
import { movement, Show } from '../art/show'
import { liveTake, type TakeTiming } from './capture'
import { proposeDelivery } from './couriers'
import { proposePersonal } from './personal'
import { proposeChapter,stageStoryMove } from './serial'
import { latest } from '../../work/russian-comedy/serials'
import { nextGag } from './reactions'
import { playAngle, shortest, type Photos } from '../art/stage'
import { BoardInput } from '../ui/input'
import { readSignal } from '../ui/team'
import { Hud } from '../ui/hud'
import { $ } from '../ui/icons'
import { Bubbles } from '../ui/bubbles'
import { Dialogs } from '../ui/dialogs'
import { Room } from '../online/room'
import { color,optionsFor,where } from '../online/table'
import { invitation, readCode } from '../online/invite'
import {takeInvitation} from '../online/nearby'
import {readDirect} from '../../work/room-direct'
import { recastPhotos } from '../ui/portraits'
import { issues } from '../ui/rooms'
import {changeLocale,otherLocale,shortcutKey,t} from '../i18n'
import { Match, fromSelection, targets, startingBoards, type Selection, otherBoard, type BoardId, type Turn } from './match'
import { defaults, roleName, type Options } from './options'

type CameraTween={begin:number,from:number,to:number,angle:number,zoom:number}
type Search={readyAt:number,move?:Move}
const seatView=(black:boolean)=>black?Math.PI:0

export class Session {
  readonly hud=new Hud($('#game'))
  readonly sound=new Foley(()=>this.time/1000)
  readonly main=new Show($('#board'),this.sound)
  partner?:Show
  private parkedPartner?:Show
  readonly voice=new Bubbles(this.main,this.sound)
  readonly menu=new Dialogs(this)
  readonly input:BoardInput
  readonly bots:[Bot,Bot]=[createBot(),createBot()]
  match!:Match
  director!:Director
  private readonly recent=new RecentLines()
  options!:Options
  photos:Photos=new Map()
  selection:Selection|null=null
  time=0
  room?:Room
  private round=0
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
  private handoff=false
  private observer:ResizeObserver
  private resizePending=false
  private events=new AbortController()
  private lastHover?:string
  private switching=false

  constructor(options=defaults(),initial?:Position[]) {
    const {signal}=this.events
    this.input=new BoardInput(this.main.canvas,this.main.stage,{
      match:()=>this.match,
      selection:()=>this.selection,
      blocked:()=>this.paused||this.main.busy||!!this.tween||this.hud.expanded||!!this.hud.rootPopover,
      wait:()=>{
        this.main.keepBoardInView()
        this.hud.wait()
      },
      destination:s=>this.activeMoves.has(s),
      select:s=>this.select(s<0?null:{square:s}),
      touch:s=>this.touch(s),
      hover:(s,key)=>this.aim(s,!!key),
      drag:(s,x,y)=>this.hud.drag(this.match.home.board[s]??undefined,x,y),
      orient:(yaw,elevation,zoom)=>{
        this.handoff=false
        this.finishRotation()
        this.main.manual()
        this.main.stage.orient(yaw,elevation,zoom)
        this.main.invalidate()
      },
      reset:()=>this.look(false),
    })
    this.main.onLand=(turn,scene)=>this.landed(turn,scene)
    // WebKit can still be settling dynamic viewport units at this point.
    // Read the final board size and resize its drawing buffer next frame.
    this.observer=new ResizeObserver(()=>{this.resizePending=true})
    this.observer.observe($('#arena'))
    this.observer.observe($('#partner'))
    this.observer.observe($('#other'))
    document.addEventListener('pointerdown',()=>this.sound.unlock(),{signal,capture:true})
    document.addEventListener('keydown',e=>{this.sound.unlock();this.shortcut(e)},{signal})
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)this.sound.pauseBoard(true)
      this.previous=0
    },{signal})
    document.addEventListener('fullscreenchange',()=>this.hud.fullScreen(!!document.fullscreenElement),{signal})
    $('#game').addEventListener('click',e=>{
      // The dialog may already have removed the clicked button, for example
      // just after Undo. Its original event path still includes the modal.
      if(e.composedPath().includes($('#modal')))return
      if(e.target===$('#other')&&!this.menu.open){this.command(this.match.local?'switch':'expand');return}
      const button=(e.target as Element).closest<HTMLButtonElement>('button')
      if(!button||this.menu.open||button.closest('dialog')||button.disabled) return
      if(button.dataset.signal&&this.room?.frame){
        const choice=readSignal(button,this.room.frame.round)
        if(choice){
          $('#team-card').hidePopover()
          this.room.act(choice)
          $('#ask-team').focus({preventScroll:true})
        }
        return
      }
      if(button.dataset.do) this.command(button.dataset.do)
      const pick=button.dataset.pick??button.dataset.drop
      if(pick!==undefined){
        if(button.dataset.pick!==undefined)$('#reserve-card').hidePopover()
        const piece=this.match.home.pockets[this.match.movable][Number(pick)]
        if(piece&&this.match.playersTurn&&!this.main.busy) {
          const prev=this.selection
          this.select(prev&&'reserve' in prev&&prev.reserve.id===piece.id?null:{reserve:piece})
          if(e.detail===0&&this.selection) this.main.canvas.focus({preventScroll:true})
        }
      }
    },{signal})
    // Following a same-page invitation can change just the URL fragment.
    // Keep an unfinished setup or photo editor intact until it is closed.
    let pendingInvite=false,pendingDirect=''
    const present=()=>{
      const direct=takeInvitation()||pendingDirect
      const code=direct?readDirect(direct)?.code:readCode(location.hash)
      pendingInvite=!!(code||direct)&&this.menu.open&&!this.room
      pendingDirect=pendingInvite?direct:''
      if(this.room){
        this.roomAddress(this.room.code)
        if(code&&code!==this.room.code)this.hud.notice('Leave the current room to join another one.')
        else if(code&&direct&&!this.room.connected&&this.room.problem!=='closed'){
          this.room.pair()
          this.room.nearby.input=direct
          this.menu.showRoom()
        }
      }else if((code||direct)&&!pendingInvite)this.menu.invitation(code??'',direct)
    }
    window.addEventListener('hashchange',present,{signal})
    $('#modal').addEventListener('close',()=>{
      if(this.room){pendingDirect='';pendingInvite=false;return}
      if(this.menu.open)return
      if(pendingInvite)present()
      else if(readCode(location.hash)){
        // Declining an invitation leaves the same URL ready for another try.
        const url=new URL(location.href)
        url.hash=''
        try{history.replaceState(null,'',url.href)}catch{ /* Some file viewers pin their URL. */ }
      }
    },{signal})
    window.addEventListener('pagehide',e=>{if(!e.persisted)this.room?.close(false)},{signal})
    this.begin(options,new Map(),initial)
    requestAnimationFrame(this.loop)
  }

  get paused() {return this.menu.open||document.hidden||this.disposed}

  private resetTimeline() {
    this.jobs=[]
    this.bots.forEach(b=>b.cancel())
    this.tween=undefined
    this.handoff=false
    this.endingAt=0
    this.handledResult=false
    this.switching=false
    this.openingAt=0
    this.sound.stop()
    this.selection=null
    this.activeMoves.clear()
    this.voice.hide()
    this.hud.deliveries.clear()
    this.input.reset()
    this.hover=this.focus=-1
  }

  /** The live record can run while this tab is in a dialog or replay.
   * Keep an independent match for animation and catch up in official order. */
  join(room:Room,preferences:Options,photos:Photos){
    this.room=room
    this.round=0
    const fresh=startingBoards(preferences)[0]
    let connected=false
    let lastProblem=''
    room.changed=()=>{
      if(this.room!==room)return
      const f=room.frame
      if(room.playing&&f&&room.record){
        const reassigned=this.round>0&&(this.match.view!==where(f.you)||this.match.options.side!==color(f.you))
        if(!this.round||this.round!==f.round||reassigned){
          // A restored host has the board before the guests can return.
          // Keep the reconnect actions in view until the host dismisses them.
          const restoring=!this.round&&room.host&&!room.complete&&!room.record.outcome
          const previous=this.round?this.options:preferences
          const settings={...previous,...optionsFor(f.rules,f.you),round:f.round}
          const initial=startingBoards(settings)
          const pictures=this.round?this.photos:recastPhotos(photos,fresh,initial[0])
          this.round=f.round
          this.menu.returnToGame()
          this.begin(settings,pictures,initial)
          if(room.record.turns.length||room.record.outcome){
            for(const {board,result,seed} of room.record.turns)this.match.push(board,result.move,seed)
            this.match.outcome=room.record.outcome
            this.apply(settings,pictures,true)
            if(this.match.outcome)this.endingAt=this.time+400
          }
          this.sound.unlock()
          this.sound.cue('place')
          // The turn indicator already announces play. Keep the phone's
          // seat and colour visible during the first move.
          if(restoring)this.menu.showRoom()
          if(reassigned)this.hud.notice('Seat changed. Check your new board and color.',5200)
        }
        this.lockstep()
        this.repaint()
        if(connected!==room.complete){
          if(!room.complete)this.hud.notice(room.connected?'Paused. Waiting for a player.':'Game paused. Open Room to reconnect.',4800)
          else if(!reassigned&&this.match.turns.length)this.hud.notice('All players connected.')
          connected=room.complete
        }
        if(room.problem&&lastProblem!==room.problem)this.hud.notice(issues[room.problem],4400)
        lastProblem=room.problem??''
      }
      this.menu.refreshRoom()
    }
    this.menu.showRoom()
    this.roomAddress(room.code)
    room.start()
  }

  private roomAddress(code?:string){
    try{
      const address=new URL(invitation(location.href,code??'',document.documentElement.lang))
      if(!code)address.hash=''
      history.replaceState(null,'',address.href)
    }catch{ /* The standalone game can still use the typed room code. */ }
  }

  leaveRoom(){
    const gameWasOnline=this.match.online
    this.room?.close()
    this.room=undefined
    this.round=0
    this.roomAddress()
    if(gameWasOnline){
      const next:Options={...this.options,players:'cpu',side:'w',seatBoard:0}
      this.begin(next,this.photos)
    }
  }

  private lockstep(){
    const r=this.room,m=this.match
    if(!r||!m.online)return
    m.disconnected=!r.complete
    m.roomClosed=r.problem==='closed'
    // A promotion chooser pauses both animations. A move made on the other
    // board in the meantime must not swallow this player's promotion choice.
    m.waiting=!!r.pending||!!r.record&&(r.record.moves(m.view).length>m.moves(m.view).length||
      !!r.record.outcome&&!m.outcome)
  }

  private onlineStep(){
    const record=this.room?.record,m=this.match
    if(!record||m.outcome||!m.online)return
    const next=record.turns[m.turns.length]
    if(next){
      const theater=next.board===m.view?this.main:this.partner
      if(!theater||theater.busy)return
      this.perform(next.board,next.result.move,next.seed)
    }else if(record.outcome?.reason==='resign'){
      m.outcome=record.outcome
      this.selection=null
      this.activeMoves.clear()
      this.endingAt=this.time+240
      this.sound.cue('mate')
    }else return
    this.lockstep()
    this.repaint()
  }

  begin(options:Options,photos:Photos=new Map(),initial?:Position[]) {
    this.recent.finish(this.voice.spoken)
    this.match=new Match(options,initial)
    this.director=new Director(this.match.initial,undefined,options.style,this.recent)
    this.voice.spoken.length=0
    this.apply(options,photos,true)
    this.input.startAs(this.match.movable)
    this.openingAt=this.time+850
    if(options.variant==='chess960'&&options.antics) {
      this.main.crowd(this.match.home,this.time,p=>p.role==='p'?undefined:'shuffle')
      if(options.speed!=='reduced') this.sound.cue('shuffle')
    }
    this.plan(0,options.variant==='chess960'?1200:810)
    this.plan(1,1700)
  }

  apply(options:Options,photos:Photos,orient=false) {
    // Settings may be applied in the middle of a move or camera turn.
    // Settle the handoff and keep any pending result or board switch.
    const handoff=!orient&&this.match.bothSides&&(this.main.busy||!!this.tween||this.handoff)
    const pendingResult=!orient&&this.match.outcome&&!this.handledResult&&
      (this.endingAt||this.main.busy||this.partner?.busy)
    const switching=!orient&&this.switching
    this.resetTimeline()
    this.switching=switching
    if(pendingResult)this.endingAt=this.time+350
    if(this.options&&this.options.style!==options.style&&!orient) {
      this.director=new Director(this.match.initial,undefined,options.style,this.recent)
    }
    this.options={...options}
    this.photos=new Map(photos)
    this.sound.configure(options.sound,options.volume,options)
    this.hud.init(this.options,p=>this.director.actor(p).name,this.photos)
    this.voice.reset(p=>this.director.actor(p),this.options,this.photos)
    this.main.clear(this.match.home,this.options,this.photos)
    if(orient||handoff&&options.turnBoard)this.main.stage.orient(seatView(this.bottom==='b'),playAngle(this.options.style),1)
    if(handoff)this.input.startAs(this.match.movable)
    if(this.match.bughouse) {
      this.partner??=this.parkedPartner??new Show($('#other'),this.sound,true)
      this.parkedPartner=undefined
      this.partner.onLand=(turn,scene)=>this.landed(turn,scene)
      this.partner.clear(this.match.positions[this.match.away],this.options,this.photos)
      this.partner.stage.orient(seatView(this.match.side(this.match.away)==='b'))
    } else if(this.partner) {
      this.partner.park()
      this.parkedPartner=this.partner
      this.partner=undefined
    }
    this.repaint()
    this.resize()
    if(!orient) {
      this.input.refreshCursor()
      this.plan(this.match.view,420)
      if(!this.match.canRedo) this.plan(this.match.away,1600)
    }
  }

  private get bottom(){
    const m=this.match
    return m.bothSides&&this.options.turnBoard?m.home.turn:m.side(m.view)
  }

  /** Local Bughouse keeps both matches and bot jobs live. Only the main
   * stage changes. In-flight deliveries follow their receiving board. */
  private switchBoard(){
    const m=this.match
    if(!this.partner||!m.local)return
    this.switching=false
    if(!m.switchBoard())return
    this.handoff=false
    this.tween=undefined
    this.openingAt=0
    this.input.reset()
    this.selection=null
    this.activeMoves.clear()
    this.hover=this.focus=-1
    this.voice.hide()
    this.main.clear(m.home,this.options,this.photos)
    this.main.stage.orient(seatView(this.bottom==='b'),playAngle(this.options.style),1)
    this.partner.clear(m.positions[m.away],this.options,this.photos)
    this.partner.stage.orient(seatView(m.side(m.away)==='b'))
    this.input.startAs(m.movable)
    this.main.canvas.focus({preventScroll:true})
    // Undo holds back an away bot so the group can still redo. Choosing
    // that board to play on resumes its turn.
    if(!this.jobs[m.view])this.plan(m.view,650)
    this.repaint()
    this.input.refreshCursor()
  }

  private resize() {
    this.resizePending=false
    this.hud.libraryLabel()
    this.main.resize()
    this.partner?.resize()
    if(this.partner)this.hud.deliveries.arrange(this.match,true)
  }

  takeBack(redo=false) {
    if(redo?!this.match.redo():!this.match.undo()) return
    this.switching=false
    this.voice.restore(this.match.turns)
    this.apply(this.options,this.photos)
    if(this.match.local) {
      this.main.stage.orient(seatView(this.bottom==='b'),playAngle(this.options.style),1)
      this.input.startAs(this.match.movable)
    }
    this.input.refreshCursor()
    this.sound.cue('place')
  }

  // A handoff changes who may play. Only a rotation changes which pieces
  // are at the near edge. A cinematic close-up never changes stage.yaw.
  private nearBlack=false
  private repaint() {
    this.nearBlack=Math.cos(this.main.stage.yaw)<0
    this.hud.allowSkip(this.main.offerSkip(this.time,!!this.jobs[this.match.view]))
    this.hud.update(this.match,this.selection,this.main.busy||!!this.tween,this.nearBlack,this.room?.frame?.signals)
    this.cursor(this.hover>=0?this.hover:this.focus)
    this.marks()
    if(this.partner) {
      const status=this.match.status(this.match.away)
      const p=this.match.positions[this.match.away]
      this.partner.stage.markers.paint({last:this.match.last(this.match.away)?.result.move,check:status.check?kingSquare(p,p.turn):undefined})
      this.partner.invalidate()
    }
  }

  private marks(){
    const m=this.match
    const pos=m.home
    const previous=m.last(m.view)
    const selected=this.selection
    const check=m.status(m.view).check&&!this.main.busy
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
    this.cursor(square)
    this.marks()
  }

  // A stationary mouse can become eligible when the opponent lands.
  private cursor(square:number){
    const piece=this.match.home.board[square]
    const can=!!piece&&piece.color===this.match.movable
    this.main.canvas.classList.toggle('selectable',!this.main.busy&&!this.tween&&this.match.playersTurn&&(can||this.activeMoves.has(square)))
    const title=piece?t(this.director.actor(piece).name)+' · '+t(roleName[piece.role])+' '+squareName(square):''
    if(this.lastHover!==title) {
      this.main.canvas.title=title
      this.lastHover=title
    }
  }

  select(s:Selection|null) {
    const m=this.match
    if(s&&(!m.playersTurn||this.main.busy)) return
    if(this.main.watchingAntics)this.main.manual()
    if(s)this.handoff=false // no camera turn during a drag
    this.activeMoves=targets(fromSelection(m.legal,s))
    if(s&&'reserve' in s&&!this.activeMoves.size){
      this.hud.notice(m.status(m.view).check?'This piece can’t block the check.':'No legal drop for this piece.')
      s=null
    }
    this.selection=s
    if(s) {
      const piece='square' in s?m.home.board[s.square]:s.reserve
      if(piece) {
        this.sound.cue('select',piece.role)
        if(this.options.antics) this.main.gesture(piece,'select',this.time)
      }
    }
    const keepClear=[...this.activeMoves.keys()]
    if(s&&'square' in s)keepClear.push(s.square)
    this.voice.selecting(keepClear)
    this.openingAt=0
    this.repaint()
  }

  private touch(square:number) {
    const m=this.match
    if(this.main.busy||!m.playersTurn) return
    const options=this.activeMoves.get(square)
    if(options?.length) {
      if(options[0].promotion) this.menu.promote(options,m.home.turn)
      else this.play(m.view,options[0])
      return
    }
    const s=this.selection
    const same=!!(s&&'square' in s&&s.square===square)
    const p=m.home.board[square]
    if(!same&&p&&p.color===m.home.turn) this.select({square})
    else this.select(null)
  }

  play(board:BoardId,move:Move) {
    if(this.match.online){
      const m=this.match,r=this.room
      if(!r?.complete||!m.playersTurn||board!==m.view||this.main.busy||this.disposed)return
      r.act({type:'play',round:this.round,ply:m.moves(board).length,move})
      return
    }
    this.perform(board,move)
  }

  private perform(board:BoardId,move:Move,seed?:number) {
    const home=board===this.match.view
    const show=home?this.main:this.partner
    if(!show||show.busy||this.match.outcome||this.disposed) return
    const previous=this.match.last(board)?.result.move
    const turn=this.match.push(board,move,seed)
    this.jobs[board]=undefined
    if(move.drop){
      const {piece}=turn.result
      const other=home?this.partner:this.main
      other?.release(piece,this.time)
    }
    let scene:Scene|null=null
    let intro=0
    let timing:TakeTiming|undefined
    if(home) {
      this.hover=-1
      this.handoff=false
      this.openingAt=0
      this.selection=null
      this.activeMoves.clear()
      const acted=this.options.speed!=='reduced'&&this.options.antics
      const at=this.match.local?this.match.turns.length:this.match.moves(board).length
      scene=this.director.afterMove(turn.before,turn.result,at,this.options,{
        encore:acted&&turn.encore,
        draw:kind=>nextGag(this.match.turns,kind,turn.seed),
        interlude:turn.interlude,
        serial:proposeChapter(this.match.turns,turn,this.options,this.recent),
        previous,
        character:proposePersonal(this.match.turns,turn,this.options,this.options.style,p=>this.director.actor(p)),
        delivery:proposeDelivery(this.match.turns,turn,this.options),
        ensembleTake:acted?(turn.tie??((turn.seed>>>8)%3!==2?turn.ensemble:undefined)):undefined,
        routine:acted?turn.routine:undefined,
        actedCapture:acted&&!!turn.result.captured,
      })
      turn.scene=scene
      if(acted)stageStoryMove(turn)
      const offer=turn.result.captured&&liveTake(turn,movement(turn,this.options,scene,true),scene,this.options)
      if(offer){
        // This is the only offer for the take. A declined setup must not
        // reappear after its partner and prop have left the board.
        turn.remarks=this.voice.say(scene,this.time,at,false,move,turn.seed,offer)
        if(turn.remarks.length)timing=offer
      }else if(scene?.serial&&latest(scene.serial).moment==='taken'&&acted&&
          this.options.speed==='normal'&&this.options.slowCaptures&&!(this.match.online&&this.match.bughouse)){
        // The actor needs its last moment on the actual board. Hold only
        // the animation, and only when the audience has accepted the line.
        turn.remarks=this.voice.say(scene,this.time,at,false,move,turn.seed)
        if(turn.remarks.length)intro=this.voice.speechEnd-this.time
      }
    }
    const duration=show.move(turn,scene,this.time,intro,timing)
    if(home&&!timing)this.voice.avoid(move,this.time,turn.result.captured)
    if(this.match.outcome) {
      this.selection=null
      this.activeMoves.clear()
      this.jobs=[]
      this.bots.forEach(b=>b.cancel())
    } else {
      this.plan(board,duration+(!home?2000+Math.random()*1520:this.options.speed==='normal'?360:160))
      if(this.match.bughouse) {
        const other=otherBoard(board)
        const job=this.jobs[other]
        // A freshly delivered piece can block a check or win immediately.
        if(job&&turn.result.captured) this.plan(other,Math.max(0,job.readyAt-this.time))
        else if(!job&&other===this.match.away) this.plan(other,1600)
      }
    }
    this.repaint()
  }

  private landed(turn:Turn,scene:Scene|null) {
    const {board,result:{status,move,piece,captured}}=turn
    const home=board===this.match.view
    const here=home?this.main:this.partner!
    if(this.match.bughouse&&captured&&this.match.positions[otherBoard(board)].pockets[captured.color].some(p=>p.id===captured.id)) {
      const to=home?this.partner!:this.main
      const recipient=this.match.positions[otherBoard(board)]
      const royal=recipient.board[kingSquare(recipient,captured.color)]!
      const delivered=recipient.pockets[captured.color].find(p=>p.id===captured.id)!
      this.hud.received(this.match,otherBoard(board),delivered,
        this.options.speed!=='reduced'?{show:here,square:move.capture!}:undefined)
      if(this.options.antics) to.gesture(royal,'parcel',this.time+365)
      this.sound.cue('parcel',delivered.role,home?.62:-.45)
    }
    if(home) {
      turn.remarks??=this.voice.say(scene,this.time,this.match.local?this.match.turns.indexOf(turn)+1:this.match.moves(board).length,status.over,move,turn.seed)
      if(this.match.bothSides&&!this.match.outcome){
        this.input.startAs(this.match.home.turn)
        if(this.options.turnBoard){
          if(this.main.watchingAntics)this.handoff=true
          else this.look(false)
        }
      }
      this.input.refreshCursor()
      if(status.check&&!status.over) this.sound.cue('check',piece.role)
    }
    const job=this.jobs[board]
    if(job&&home) {
      // A timed capture starts talking during the approach. Its punchline
      // may have only a few frames left when both pieces have landed.
      const reading=turn.remarks?.length&&this.options.speed==='normal'?
        Math.min(this.time+1050,this.voice.speechEnd):0
      job.readyAt=Math.max(job.readyAt,here.ends+20,reading)
    }
    if(status.over&&!this.handledResult) {
      const won=status.winner===this.match.side(board)
      const shown=home&&turn.tie&&this.options.antics&&this.options.speed!=='reduced'
      if(!shown)this.sound.cue(!status.winner?'draw':won?'win':'mate',piece.role)
      this.endingAt=this.time+(this.options.speed==='reduced'?640:this.options.speed==='fast'?1350:2250)
      if(home&&turn.remarks?.length===2&&this.options.speed==='normal')
        this.endingAt=Math.max(this.endingAt,this.voice.speechEnd)
    }
    this.repaint()
  }

  private plan(board:BoardId,delay:number) {
    const match=this.match,pos=match.positions[board]
    if(!pos||match.outcome||match.online||match.human(board,pos.turn)) return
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
    this.handoff=false
    this.main.manual()
    const stage=this.main.stage
    const {yaw,elevation,zoom}=stage.view
    const currentSide=Math.cos(yaw)<0
    const black=flip?!currentSide:this.bottom==='b'
    const to=yaw+shortest(seatView(black)-yaw)
    if(this.options.speed==='reduced') {
      stage.orient(to,playAngle(this.options.style),1)
      this.main.invalidate()
      return
    }
    this.tween={begin:this.time,from:yaw,to,angle:elevation,zoom}
    this.repaint()
  }

  private finishRotation(){
    if(!this.tween)return
    this.tween=undefined
    this.repaint()
  }

  private loop=(time:number)=>{
    if(this.disposed) return
    requestAnimationFrame(this.loop)
    if(this.resizePending)this.resize()
    const delta=this.previous?Math.min(time-this.previous,400):0
    this.previous=time
    const paused=this.paused
    this.sound.pauseBoard(paused)
    if(paused){
      // The first frame back starts at the same pose as the resumed sound.
      this.previous=0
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
      this.main.stage.orient(from+(to-from)*f,angle+(playAngle(this.options.style)-angle)*f,zoom+(1-zoom)*f)
      this.main.invalidate()
      if(t===1) this.finishRotation()
    }
    if(this.match.bothSides&&this.nearBlack!==(Math.cos(this.main.stage.yaw)<0))this.repaint()
    this.main.tick(now)
    this.hud.allowSkip(this.main.offerSkip(now,!!this.jobs[this.match.view]))
    this.partner?.tick(now)
    this.voice.tick(now)
    if(this.handoff&&!this.main.watchingAntics&&!this.main.busy)this.look(false)
    if(this.switching&&!this.main.busy&&!this.partner?.busy)this.switchBoard()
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
    if(this.match.online){this.onlineStep();return}
    for(const board of [0,1] as const) {
      const job=this.jobs[board]
      if(job?.move&&job.readyAt<=now) this.play(board,job.move)
    }
  }

  language(){
    changeLocale(otherLocale())
    this.hud.language()
    this.hud.init(this.options,p=>this.director.actor(p).name,this.photos)
    this.hud.fullScreen(!!document.fullscreenElement)
    this.lastHover=undefined
    this.main.canvas.title=''
    this.input.language()
    this.voice.language()
    this.repaint()
    this.resize()
    this.menu.livePreview()
  }

  private skipAnimation(){
    const turn=this.main.playing
    if(this.paused||this.hud.expanded)return
    if(!turn){
      const board=this.match.view,job=this.jobs[board]
      if((job||this.main.watchingAntics)&&this.main.skipReaction(this.time)){
        if(this.match.last(board)?.remarks?.length)this.voice.hide()
        this.hud.allowSkip(false)
        if(job)job.readyAt=Math.min(job.readyAt,this.time+110)
      }
      return
    }
    // A line accepted before takeoff is already part of the record. Clear
    // the live caption before landing can create a fresh one for check.
    if(turn.remarks?.length)this.voice.hide()
    this.main.skip(this.time)
    // The engine may still be thinking. Shorten just the scheduled delay
    // for this board and leave a newly started check or stunt intact.
    const job=this.jobs[turn.board]
    if(job)job.readyAt=Math.min(job.readyAt,Math.max(this.main.ends+20,this.time+260))
  }

  command(action:string) {
    if(action==='resign'&&this.match.online&&!this.match.outcome&&(!this.room?.complete||this.match.waiting))return
    if(action==='resign'&&this.match.outcome) {
      this.handledResult=true
      this.endingAt=0
    }
    const stage=this.main.stage
    if(action==='new'&&this.room?.playing){this.menu.changeGame();return}
    if((action==='new'||action==='room')&&this.room){this.menu.showRoom();return}
    switch(action) {
      case 'locale':this.language();break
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
      case 'skip': this.skipAnimation(); break
      case 'undo': this.takeBack(); break
      case 'redo': this.takeBack(true); break
      case 'flip': case 'reset': this.look(action==='flip');break
      case 'in': case 'out':
        this.handoff=false
        this.main.manual()
        this.finishRotation()
        stage.orient(stage.yaw,stage.view.elevation,stage.view.zoom*(action==='in'?1.12:1/1.12))
        this.main.invalidate()
        break
      case 'replay': {
        const turn=this.match.last(this.match.view)
        if(turn)this.menu.rehearse(turn)
        else this.hud.notice('Make a move to see its replay.')
        break
      }
      case 'switch': {
        if(!this.match.bughouse||!this.match.local)return
        if(this.hud.expanded)this.command('expand')
        if(this.main.busy||this.partner?.busy){
          this.switching=true
          this.hud.notice('Switching after this move…',1250)
        }else this.switchBoard()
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
    if(this.hud.rootPopover)return
    const key=shortcutKey(e)
    if(this.hud.expanded){
      if(key==='escape'||key==='tab'||key==='b'&&this.match.local){
        e.preventDefault()
        if(key==='escape')this.command('expand')
        else if(key==='b')this.command('switch')
        else{
          const change=$('#switch-board'),collapse=$('#partner-expand'),ask=$<HTMLButtonElement>('#ask-team')
          const extra=!change.hidden?change:!ask.hidden&&!ask.disabled?ask:undefined
          const next=extra&&document.activeElement===collapse?extra:collapse
          next.focus({preventScroll:true})
        }
      }
      return
    }
    const action=({f:'flip',r:'reset',m:'sound',s:'skip',u:'undo',y:'redo',n:'new',c:'cast',l:'library',v:'replay',b:'switch','?':'help',h:'moves','+':'in','-':'out'} as Record<string,string>)[key]
    if(action) {e.preventDefault();this.command(action)}
    if(key==='escape') this.select(null)
  }

  dispose(){
    this.disposed=true
    this.room?.close(false)
    this.events.abort()
    this.observer.disconnect()
    this.menu.dispose()
    this.sound.dispose()
    this.bots.forEach(b=>b.dispose())
    this.main.dispose()
    this.partner?.dispose()
    this.parkedPartner?.dispose()
  }
}
