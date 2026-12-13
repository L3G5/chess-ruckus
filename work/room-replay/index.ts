import {type Match,type BoardId} from '../../src/game/match'
import {roleName} from '../../src/game/options'
import type {Signals} from '../../src/online/signals'
import {currentRecord} from '../../src/ui/record'
import {icon} from '../../src/ui/icons'
import {either,t} from '../../src/i18n'

type News={text:string,action:'board'|'room'|'result'}

const boardName=(id:BoardId)=>id?'B':'A'
const combine=(...parts:(string|undefined|false)[])=>parts.filter(Boolean).join(' · ')

/** A library film owns the stage until its viewer chooses to come back.
 * Read the confirmed room position, without advancing or modifying it.
 * A newer move on the other board must not replace a delivery notice. */
export function liveNews(shown:Match,record?:Match,signals?:Signals):News|undefined{
  if(!shown.online||shown.outcome)return
  const live=currentRecord(shown,record)
  const label=(board:BoardId)=>shown.bughouse&&boardName(board)
  const back=(text:string):News=>({text,action:'board'})
  if(live.outcome)return {text:combine(label(live.outcome.board),t(live.resultTitle())),action:'result'}
  if(shown.disconnected||shown.roomClosed)return {text:t(shown.roomClosed?'Room closed':'Paused'),action:'room'}
  if(live===shown)return
  const seat=shown.view
  const side=shown.side(seat)
  const position=live.positions[seat]
  const due=position.turn===side
  const alarm=due&&live.status(seat).check&&t('Check!')
  if(shown.bughouse){
    const held=new Set(shown.positions[seat].pockets[side].map(p=>p.id))
    const inbound=position.pockets[side].filter(p=>!held.has(p.id))
    const next=inbound.at(-1)
    if(next){
      const piece=t(roleName[next.role])
      const text=either(piece+' ready',piece+' в резерве')
      const others=inbound.length>1?' +'+(inbound.length-1):''
      return back(combine(label(seat),alarm,text+others))
    }
    const request=signals?.partner
    if(request&&!request.answer){
      const item=request.need==='wait'?either('Wait','Подожди'):t(roleName[request.need])
      return back(combine(alarm,either('Partner asks','Просьба напарника'),item))
    }
  }
  if(live.turns.length===shown.turns.length)return
  const own=live.turns.slice(shown.turns.length).reverse().find(turn=>turn.board===seat)
  if(own){
    return back(combine(label(seat),own.result.san,alarm||t(due?'Your move':'Their move')))
  }
  const other=live.turns.at(-1)!
  return back(combine(label(other.board),other.result.san,t('New move')))
}

/** Keep this in the dialog header. Replacing even the same text node in
 * the live region can cause repeated announcements on room heartbeats. */
export function refreshReplay(dialog:HTMLDialogElement,shown:Match,record?:Match,signals?:Signals){
  const head=dialog.querySelector<HTMLElement>('.modal-head')
  if(!head||!shown.online)return
  const info=liveNews(shown,record,signals)
  let action=head.querySelector<HTMLButtonElement>('.live-return')
  if(!action){
    action=document.createElement('button')
    action.type='button'
    action.className='live-return'
    action.dataset.do='live-return'
    action.innerHTML='<span role="status" aria-live="polite" aria-atomic="true"></span><b></b>'+icon('ArrowRight',17)
    head.querySelector('.close')?.before(action)
  }
  head.classList.toggle('live-news',!!info)
  if(!info){
    if(document.activeElement===action)head.querySelector<HTMLButtonElement>('.close')?.focus({preventScroll:true})
    action.hidden=true
    action.querySelector('span')!.textContent=''
    return
  }
  action.hidden=false
  const text=action.querySelector('span')!,verb=action.querySelector('b')!
  const next=info.action==='room'?t('Room'):info.action==='result'?t('Result'):either('Back to board','К доске')
  action.dataset.target=info.action
  if(verb.textContent!==next)verb.textContent=next
  if(text.textContent!==info.text)text.textContent=info.text
}
