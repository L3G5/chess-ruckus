import { squareName, type Color } from '../../work/chess/index'
import type { Stage } from '../art/stage'
import type { Match, Selection } from '../game/match'
import { roleName, sideName } from '../game/options'
import {pieceName,russian,t} from '../i18n'

type Pointer = {
  startX:number, startY:number, square:number, drag:'none'|'orbit'|'piece', prev:boolean,
  yaw:number, elevation:number, allowed:boolean,
}

interface Callbacks {
  match:()=>Match
  selection:()=>Selection|null
  blocked:()=>boolean
  wait:()=>void
  destination:(square:number)=>boolean
  select:(square:number)=>void
  touch:(square:number)=>void
  hover:(square:number,keyboard?:boolean)=>void
  drag:(square:number,x:number,y:number)=>void
  orient:(yaw:number,elevation:number,zoom?:number)=>void
  reset:()=>void
}

export class BoardInput {
  private pointer?:Pointer
  private points=new Map<number,[number,number]>()
  private pinch?:{distance:number,zoom:number}
  private focused=12
  private pickedAt?:{x:number,y:number,square:number}
  private keyboard=false

  constructor(private canvas:HTMLCanvasElement,private stage:Stage,private action:Callbacks) {
    canvas.addEventListener('pointerdown',e=>this.down(e))
    canvas.addEventListener('pointermove',e=>this.move(e))
    canvas.addEventListener('pointerup',e=>this.up(e))
    // The destination tap can open a promotion dialog on pointerup.
    // Do not let the same touch generate a click on the newly exposed
    // backdrop or choose whichever piece is now under the player's finger.
    canvas.addEventListener('touchend',e=>{
      if(e.cancelable&&this.action.blocked())e.preventDefault()
    },{passive:false})
    canvas.addEventListener('pointercancel',()=>this.reset())
    canvas.addEventListener('lostpointercapture',e=>{if(this.points.has(e.pointerId)) this.reset()})
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('pointerleave',()=>{if(!this.pointer)this.action.hover(-1)})
    canvas.addEventListener('wheel',e=>{
      if(e.ctrlKey||!e.deltaY) return
      e.preventDefault()
      const {yaw,elevation,zoom}=stage.view
      this.action.orient(yaw,elevation,zoom*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0014))
    },{passive:false})
    canvas.addEventListener('dblclick',e=>{
      const {x,y}=this.local(e)
      if(stage.pick(x,y)<0) action.reset()
    })
    canvas.addEventListener('keydown',e=>this.onKey(e))
    canvas.addEventListener('focus',()=>{if(canvas.matches(':focus-visible'))this.focus()})
    canvas.addEventListener('blur',()=>{
      this.keyboard=false
      this.action.hover(-1,true)
    })
  }

  reset() {
    this.points.clear()
    this.pointer=undefined
    this.pickedAt=undefined
    this.pinch=undefined
    this.canvas.classList.remove('dragging')
    this.action.drag(-1,0,0)
    this.action.hover(-1)
  }

  startAs(side:Color){
    this.focused=side==='w'?12:52
    this.keyboard=false
    this.language()
  }
  language(){
    this.canvas.setAttribute('aria-label',t('Chess board. Use the arrow keys to move and Enter to choose.'))
    if(document.activeElement===this.canvas) this.focus()
  }

  refreshCursor(){
    if(this.keyboard&&document.activeElement===this.canvas) this.focus()
  }

  private distance(){
    const [a,b]=this.points.values()
    return Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]))
  }
  private local(e:MouseEvent) {
    const bounds=this.canvas.getBoundingClientRect()
    return {x:e.clientX-bounds.left,y:e.clientY-bounds.top}
  }
  /** Use the same destination on hover, click and pointer release. At shallow
   * angles a piece can cover the center of a legal square behind its head. */
  private resolve(x:number,y:number) {
    const actor=this.stage.pick(x,y)
    const floor=this.stage.pick(x,y,false)
    if(floor<0||actor===floor) return actor
    const legal=this.action.destination(floor)
    const occupied=this.action.match().home.board[floor]
    if(!legal&&!occupied) return actor
    if(legal&&!this.action.destination(actor)) return floor
    const world=this.stage.world(x,y)!
    const d=Math.hypot(world.x+.5-Math.ceil(world.x),world.z+.5-Math.ceil(world.z))
    return d<.28?floor:actor
  }

  private down(e:PointerEvent) {
    e.preventDefault()
    this.canvas.setPointerCapture(e.pointerId)
    this.keyboard=false
    this.action.hover(-1,true)
    this.points.set(e.pointerId,[e.clientX,e.clientY])
    if(this.points.size>1) {
      this.pointer=undefined
      this.action.drag(-1,0,0)
      this.pinch={distance:this.distance(),zoom:this.stage.view.zoom}
      return
    }
    const {x,y}=this.local(e)
    const a=this.action
    let square=e.button!==0||e.altKey?-1:this.resolve(x,y)
    const sel=a.selection()
    const picked=this.pickedAt
    if(sel&&'square' in sel&&picked&&picked.square===sel.square&&Math.hypot(x-picked.x,y-picked.y)<4&&e.button===0&&!e.altKey) {
      // A repeat tap on the same head always releases the piece. A marker
      // for the next rank may just have appeared beneath the pointer.
      square=sel.square
    }
    this.pickedAt=undefined
    const prev=!!(sel&&'square' in sel&&sel.square===square)
    const match=a.match()
    const allowed=!a.blocked()&&match.playersTurn
    const {yaw,elevation}=this.stage.view
    const own=!!match.home.board[square]&&match.home.board[square]?.color===match.movable
    // The new position arrives before the move finishes on screen. A
    // player reaching for a piece early is trying to play, not orbit.
    // Drop the entire gesture, even if the turn changes before release.
    // Two pointers can still pinch, and Alt/right-drag still orbit.
    if(!allowed&&!match.outcome&&!match.roomClosed&&(own||match.bothSides&&match.home.board[square])){
      this.pointer=undefined
      a.wait()
      return
    }
    if(allowed&&own&&!prev&&!a.destination(square)) {
      a.select(square)
      this.pickedAt={x,y,square}
    }
    this.pointer={startX:x,startY:y,square,prev,yaw,elevation,drag:'none',allowed}
  }

  private move(e:PointerEvent) {
    const {x,y}=this.local(e)
    if(this.points.has(e.pointerId)) this.points.set(e.pointerId,[e.clientX,e.clientY])
    if(this.pinch&&this.points.size>1) {
      const {yaw,elevation}=this.stage.view
      this.action.orient(yaw,elevation,this.pinch.zoom*this.distance()/this.pinch.distance)
      return
    }
    const p=this.pointer
    if(!p) {
      if(e.pointerType==='mouse'&&!this.keyboard) this.action.hover(this.resolve(x,y))
      return
    }
    const dx=x-p.startX,dy=y-p.startY
    if(p.drag==='none'&&Math.hypot(dx,dy)>(e.pointerType==='mouse'?6:10)) {
      const sel=this.action.selection()
      this.pickedAt=undefined
      p.drag=p.allowed&&sel&&'square' in sel&&p.square===sel.square?'piece':'orbit'
      this.canvas.classList.add('dragging')
    }
    if(p.drag==='orbit') {
      this.action.hover(-1)
      this.action.orient(p.yaw-dx*.0065,p.elevation+dy*.0054)
    } else if(p.drag==='piece') {
      this.action.drag(p.square,x,y)
      this.action.hover(this.resolve(x,y))
    }
  }

  private up(e:PointerEvent) {
    this.points.delete(e.pointerId)
    if(this.points.size===0) this.pinch=undefined
    const p=this.pointer
    this.pointer=undefined
    this.canvas.classList.remove('dragging')
    if(!p||p.drag==='orbit') return
    const {x,y}=this.local(e)
    const a=this.action
    a.hover(-1)
    a.drag(-1,0,0)
    if(!p.allowed||a.blocked()) return
    if(p.drag==='piece') {
      const dest=this.resolve(x,y)
      if(a.destination(dest)) a.touch(dest)
      return
    }
    const sel=a.selection()
    if(!p.prev&&sel&&'square' in sel&&sel.square===p.square) return
    a.touch(p.square)
  }

  private focus(){
    this.keyboard=true
    const match=this.action.match(),square=this.focused,p=match.home.board[square]
    if(russian()){
      const piece=p?pieceName(p.color,p.role):'пустое поле'
      const message=squareName(square)+', '+piece+(this.action.destination(square)?', можно ходить':'')
      this.canvas.setAttribute('aria-label','Шахматная доска. '+message+'. Перемещайтесь стрелками, выбирайте клавишей Enter.')
      this.action.hover(square,true)
      return
    }
    const piece=p?sideName[p.color]+' '+roleName[p.role]:'empty square'
    const message=squareName(square)+', '+piece+(this.action.destination(square)?', legal destination':'')
    this.canvas.setAttribute('aria-label','Chess board. '+message+'. Arrow keys to move, Enter to choose.')
    this.action.hover(square,true)
  }

  private onKey(e:KeyboardEvent) {
    const k=e.key
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Escape'].includes(k)) return
    e.preventDefault()
    if((k==='Enter'||k===' ')&&(this.action.blocked()||!this.action.match().playersTurn)){
      this.action.wait()
      return
    }
    if(this.action.blocked()) return
    if(k==='Escape') this.action.select(-1)
    else if(k==='Enter'||k===' ') this.action.touch(this.focused)
    else {
      const d=[1,8,-1,-8]
      const pos=['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'].indexOf(k)
      const step=d[(pos+Math.round(this.stage.yaw*2/Math.PI)%4+4)%4]
      const next=this.focused+step
      if(next>=0&&next<64&&(Math.abs(step)===8||(next>>3)===(this.focused>>3))) this.focused=next
    }
    this.focus()
  }
}
