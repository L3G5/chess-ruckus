import type {BoardId, Match} from '../game/match'
import {t} from '../i18n'
import {escapeHTML,icon} from './icons'

/** The animated board stops under a dialog, while the room keeps playing. */
export function currentRecord(shown:Match,room?:Match){
  if(!shown.online||!room?.online||!shown.options.round||room.options.round!==shown.options.round)return shown
  if(room.turns.length<shown.turns.length||shown.outcome&&!room.outcome)return shown
  return room
}

/** Only the moves played on screen so far have replays. Keep those buttons,
 * their keyboard focus and the reader's position. */
export function refreshRecord(dialog:HTMLDialogElement,active:string,shown:Match,room:Match,end:string){
  const content=dialog.querySelector<HTMLElement>('.contents')
  if(!content)return
  const follow=content.scrollHeight-content.clientHeight-content.scrollTop<6
  let note=dialog.querySelector<HTMLElement>('.record-news')
  if(!note){
    note=document.createElement('div')
    note.className='record-news'
    note.setAttribute('role','status')
    content.before(note)
  }
  const save=dialog.querySelector<HTMLButtonElement>('[data-do=download]')
  if(save)save.hidden=!room.outcome&&!room.turns.length
  const count=shown.turns.length
  const unseen=room.turns.length>count
  const finished=!!room.outcome&&!shown.outcome
  note.hidden=!unseen&&!finished
  if(note.hidden)return
  const last=room.turns.at(-1)
  const board:BoardId=active==='other'?1:0
  const where=finished?room.outcome!.board:last!.board
  const label=room.bughouse?t(where?'Board B':'Board A'):''
  const san=unseen&&last&&(!finished||room.outcome?.reason!=='resign')?last.result.san:''
  const update=[label,san,finished?end:t('New move')].filter(Boolean).join(' · ')
  const summary=update+(unseen&&!finished?' — '+t('Return to watch.'):'')
  if(note.textContent!==summary)note.textContent=summary
  const list=content.querySelector<HTMLElement>('.history-list')
  if(!list)return // Banter follows the local performance.
  const offset=Number(list.dataset.seen??count)
  for(let i=offset;i<room.turns.length;i++){
    const turn=room.turns[i]
    if(turn.board!==board)continue
    const n=turn.before.fullmove
    if(list.children.length<n)list.insertAdjacentHTML('beforeend','<div><small>'+n+'.</small></div>')
    const {piece,san}=turn.result
    list.lastElementChild!.insertAdjacentHTML('beforeend','<span class="incoming">'+icon(piece.role,17)+escapeHTML(san)+'</span>')
  }
  list.dataset.seen=String(room.turns.length)
  if(list.childElementCount){
    content.querySelector<HTMLElement>('.history-heading')!.hidden=false
    const empty=content.querySelector<HTMLElement>('.empty')
    if(empty)empty.hidden=true
  }
  if(follow)content.scrollTop=content.scrollHeight
}
