import {DIRECT_LIMIT,readDirect} from '../../work/room-direct'
import {guestNote,localNote,pairingPanel} from './nearby'
import {button,escapeHTML,icon} from './icons'
import {levelName,sideName,variantName} from '../game/options'
import {invitation,pretty,readCode,roomMemory} from '../online/invite'
import {color,humans,partner,seats,type Frame,type Seat} from '../online/table'
import type {Room,Problem} from '../online/room'

export function inviteLink(code:string){
  const base=location.protocol==='file:'?'https://l3g5.github.io/chess-ruckus/':location.href
  return invitation(base,code,document.documentElement.lang)
}

export function joinPrompt(value:string){
  const packet=readDirect(value)
  const offer=packet?.kind==='offer'
  const reply=packet?.kind==='answer'
  const code=packet?.code??readCode(value)
  const restore=!packet&&!!code&&!!roomMemory(code,'host')
  const wifi=!!packet||!!code&&!!roomMemory(code,restore?'wifiHost':'wifiGuest')
  // Guest memory can predate the first successful connection.
  const returning=code&&!restore&&roomMemory(code,'guest')
  return {
    value,code,wifi,offer,reply,
    label:offer?'Reply to host':restore?'Resume as host':returning?'Rejoin room':'Join room',
    tip:reply?'This is a reply. The host can paste it in the Wi-Fi room.':
      offer?'This is a private Wi-Fi invitation. Create a reply, then send it to the host.':
      wifi&&!restore?'You’ll need a new Wi-Fi invitation to get back to your seat.':
      restore?'Resume as host to restore the moves and seats. Repeat team requests and rematch votes.':
      returning?'This tab remembers the room. Try to return to your seat, even if the room is full.':
      'The host chooses the game and the teams. You can pick an open seat in the room.',
    resume:restore,
  }
}

export function joinPanel({value,tip,resume,offer,code}:ReturnType<typeof joinPrompt>){
  return `<div class="join-box">
    <label for="join-code">Room code or invitation link</label>
    <div class="join-row"><input id="join-code" aria-describedby="join-tip" value="${offer?pretty(code!):escapeHTML(value)}" ${offer?'readonly':''} placeholder="XXXXX-XXXXX-XXXXX" type="text" maxlength="${DIRECT_LIMIT}" autocapitalize="off" enterkeyhint="go" spellcheck="false" autocomplete="off">
    <div id="replace-code"${offer?'':' hidden'}>${button('Change invitation','X','replace-code','simple')}</div></div>
    <small id="join-error" role="status"></small>
    <p class="tip" id="join-tip" role="status">${tip}</p>
    <div class="guest-option"${resume?'':' hidden'}>${button('Join as a guest','Users','guest','simple',true)}</div>
    </div>`
}

export const roomNote='<p class="network-note">'+icon('Users',17)+
  '<span>Invite people you trust. Online play uses PeerJS to connect browsers. Keep this tab open. Photos and comedy preferences stay on your device.</span></p>'

export function connectionNote(join:ReturnType<typeof joinPrompt>){
  return join.wifi?(join.resume?localNote:guestNote):roomNote
}

export const issues:Record<Problem,string>={
  closed:'The host ended the room.',
  full:'All seats are taken. Ask the host to open a seat.',
  duplicate:'This seat is already open in another tab.',
  invalid:'The game records disagree. Reconnect to get the full record.',
  lost:'The connection dropped. The room will keep your seat.',
  illegal:'That move is no longer legal. Please try again.',
  stale:'The position changed. Select a move again.',
  unavailable:'That seat or action is no longer available.',
}
export function roomMessage(r:Room){
  if(r.retrying)return r.signal==='unreachable'?'The service didn’t answer. Trying again…':'The connection dropped. Trying again…'
  if(r.wifiOnly&&!r.host&&r.problem==='full')return 'All seats are taken. To return, use your original tab or ask the host to open your seat and send a new invitation.'
  if(r.problem)return issues[r.problem]
  if(!r.connected||r.host&&!r.complete){
    if(r.signal==='loading')return 'Loading online play…'
    if(r.signal==='download')return 'Online play failed to load. Reload this tab to try again.'
    if(r.signal==='service')return 'Contacting the connection service…'
    if(r.signal==='webRTC')return 'Online play needs a browser with WebRTC. Tabs on this device can still connect.'
    if(r.signal==='missing')return 'Room not found. Check the code and make sure the host is online.'
    if(r.signal==='inuse')return 'Another tab is hosting this room. Close it before resuming.'
    if(r.signal==='route')return 'This browser couldn’t connect to the host.'
    if(r.signal==='unreachable')return 'The connection service is unavailable. You can still use another tab in this browser.'
    if(r.signal==='connecting')return r.host?'Opening the room…':'Connecting to the host…'
  }
  if(!r.host&&r.wifiOnly&&!r.connected)return 'Ask the host for a new Wi-Fi invitation.'
  if(!r.frame)return 'Connecting to the host…'
  if(r.record?.outcome)return 'Game over. A rematch starts when everybody agrees.'
  if(r.host&&r.frame.swap)return 'Starting now cancels the seat swap request.'
  if(r.complete)return r.playing?'All players connected.':r.host?'All seats filled. Ready to start.':'All seats filled. Waiting for the host.'
  if(r.playing)return 'Game paused until all players return.'
  return 'Waiting for players…'
}
const action=(label:string,verb:string,off=false)=>'<button type="button" class="action gold" data-do="'+verb+'" '+(off?'disabled':'')+'>'+label+'</button>'
function seatName(s:Seat,two:boolean){
  return (two?'Board '+s[0]+' · ':'')+sideName[color(s)]
}
export const castleHint='To castle, select the king, then its rook.'

function guest(f:Frame,s:Seat){
  const n=f.guests?.[s]
  return n?'Guest '+n:''
}

export function roomPanel(r:Room){
  const f=r.frame
  if(r.problem==='closed'){
    return {
      body:'<p class="room-status">'+issues.closed+'</p><p class="tip">This game is read-only. You can still replay the moves or save the record.</p>',
      actions:button('Leave room','X','leave','simple',true)+(r.playing?action('Back to game','cancel'):''),
    }
  }
  if(r.nearby?.active)return pairingPanel(r.nearby)
  const pair=r.signal!=='inuse'&&!r.complete&&!r.retrying&&(r.host?r.signal!=='connecting':
    !r.connected&&(r.wifiOnly||r.problemLost||['route','unreachable','missing','download'].includes(r.signal)))
  const copy=button('Copy invite','Copy','invite','action',true)
  const body:string[]=[]
  if(r.wifiOnly){
    body.push('<div class="invite"><h3>Same Wi-Fi</h3>'+
      (pair?button(r.host?'Invite via Wi-Fi':'Paste invitation','Users','pair','action gold',true):'')+'</div>')
  }else{
    body.push('<div class="invite"><div><small>Room code</small><strong>'+pretty(r.code)+'</strong></div>'+copy+'</div>')
  }
  body.push('<p class="room-status" role="status">'+roomMessage(r)+'</p>')
  if((!r.wifiOnly||r.signal==='inuse')&&!r.complete&&!r.retrying&&(r.problemLost||['unreachable','download','missing','webRTC','inuse','route'].includes(r.signal))){
    body.push('<div class="repair">'+button('Reconnect','RefreshCw','retry','action',true)+
      (r.problem==='duplicate'?button('Join another seat','Users','fresh','simple',true):'')+'</div>')
  }
  if(r.wifiOnly&&r.problem==='duplicate')body.push('<div class="repair">'+button('Join another seat','Users','fresh','simple',true)+'</div>')
  if(pair&&!r.wifiOnly)body.push('<div class="wifi-choice">'+button(r.host?'Invite via Wi-Fi':'Use a Wi-Fi invitation','Users','pair','simple',true)+'</div>')
  if(pair&&r.wifiOnly&&r.host)body.push('<p class="tip">'+(f?.held.length?
    'Send a fresh invitation to each missing guest. Ask them to paste it in their original tab, then paste their reply here.':
    'Send each guest a separate invitation. Paste their reply here to connect.')+'</p>')
  // A guest can still read the last confirmed game while disconnected.
  // Occupancy and seat offers require a live link to the host.
  if(f&&r.connected){
    const rules=f.rules
    const two=rules.variant==='bughouse'
    const occupants=humans(rules)
    const bots=two&&rules.lineup==='team'
    const group=two?seats:seats.slice(0,2)
    body.push('<div class="room-title"><h3>'+variantName[rules.variant]+
      (rules.variant==='chess960'?' #'+rules.index:bots?' · 2 vs bots · '+levelName[rules.level]:two?' · 4 players':'')+
      '</h3><span>'+f.online.length+' / '+occupants.length+'</span></div>')
    body.push('<div class="seating">'+group.map(s=>{
      const mine=s===f.you,host=s===rules.host,ally=two&&partner(f.you)===s
      const bot=!occupants.includes(s),occupied=f.online.includes(s),held=f.held.includes(s)
      const status=bot?'Computer':mine?'You':held?'Disconnected':host?'Host':occupied?'Connected':'Open'
      const choice=!r.playing&&!mine&&!r.host&&!occupied&&!held&&!bot
      const swap=two&&r.complete&&!bots&&!r.playing&&!mine&&!r.host&&!host&&!f.swap
      const release=held&&r.host
      const number=guest(f,s)
      const label=mine&&host?'You · Host':number?
        (mine?'You · ':'')+number+(held?' · Disconnected':''):status
      const tag=two&&!mine&&ally?' · Teammate':''
      const control=choice?'seat-'+s:swap?'swap-'+s:release?'release-'+s:''
      const step=choice?'Sit here':swap?'Swap seats':release?'Open seat':f.votes.includes(s)?'Ready':''
      return `<div class="room-seat ${mine?'self':''}" data-chair="${s}" data-team="${s==='Aw'||s==='Bb'?1:2}">
        ${icon('k',24)}
        <div><strong>${seatName(s,two)}</strong><small>${label}${tag}</small></div>
        ${control?'<button data-do="'+control+'" aria-label="'+step+' · '+seatName(s,two)+(number?' · '+number:'')+'" class="simple" '+(r.pending?'disabled':'')+'>'+step+'</button>':
          step?'<b>'+step+'</b>':occupied?icon('Check',18):''}
      </div>`
    }).join('')+'</div>')
    if(two&&!bots&&!f.round){
      if(f.swap){
        const {from,to,id}=f.swap
        const text=to===f.you?'Swap seats with this player?':from===f.you?'Waiting for a reply':'Seat swap proposed'
        const reply=to===f.you?action('Accept','accept-'+id,!!r.pending):''
        const cancel=to===f.you||from===f.you?
          button(from===f.you?'Cancel request':'Decline','X','decline-'+id,'simple',true):''
        const place=(s:Seat)=>'<span>'+(guest(f,s)?'<small>'+guest(f,s)+'</small>':'')+seatName(s,true)+'</span>'
        body.splice(2,0,'<div class="seat-change" role="status"><p>'+text+'</p><strong>'+place(from)+
          icon('ArrowLeftRight',16)+place(to)+'</strong><div>'+cancel+reply+'</div></div>')
      }else if(!r.complete&&r.host){
        const team=f.online.includes(partner(rules.host))
        const tip=f.held.length+f.online.length===occupants.length?'All seats are taken. Disconnected guests can return in their original tab.':
          f.held.includes(partner(rules.host))?'Your teammate’s seat is saved. Invite the other team.':
          f.online.length===1&&!f.held.length?'The first guest joins the host’s team. Invite your teammate first.':
          team?'Your teammate is here. Invite the other team.':'The next guest will take the open seat on your team.'
        body.splice(2,0,'<p class="tip">'+tip+'</p>')
      }
      else if(r.complete&&!r.host)body.push('<p class="tip">Another guest must accept before your seats change.</p>')
    }
    if(rules.variant==='chess960'&&!f.round)body.push('<p class="tip castle-hint">'+castleHint+'</p>')
    if(two)body.push('<div class="room-pair" role="group" aria-label="Your team">'+
      '<span><b>You</b><span>'+seatName(f.you,true)+'</span></span>'+
      '<span><b>Teammate</b><span>'+seatName(partner(f.you),true)+'</span></span></div>')
  }
  if(!r.wifiOnly)body.push('<input id="manual-link" type="text" readonly aria-label="Invitation link" hidden value="'+escapeHTML(inviteLink(r.code))+'">')
  if(r.wifiOnly&&r.mayRestore){
    if(!r.host&&r.problem!=='full'&&r.problem!=='duplicate')body.push('<p class="tip">'+(r.connected?
      'Keep this tab open. If you get disconnected, ask for a new Wi-Fi invitation and paste it here.':
      'Ask for a fresh Wi-Fi invitation and paste it in this tab. Send the new reply to the host.')+'</p>')
    else if(r.host&&!f?.held.length)body.push('<p class="tip">Keep this tab open. After a reload, use a fresh invitation for each disconnected guest.</p>')
    if(r.host&&f?.held.length)body.push('<p class="tip">If a player changes browsers, choose Open seat before sending another invitation.</p>')
  }else if(!r.host&&r.signal==='route'&&!r.retrying&&!r.connected){
    body.push('<p class="tip">Ask the host to reload their original tab and choose Resume as host. Then choose Reconnect here.</p>')
    body.push('<p class="tip">Switching browsers mid-game? Leave the room and ask the host to open your seat. Then use the same invitation.</p>')
  }else if(r.host&&f?.held.length){
    if(r.mayRestore)body.push('<p class="tip">If a guest can’t return, reload this tab and choose Resume as host. Then ask the guests to reconnect. Moves and seats are saved. Local photos are cleared.</p>')
    else body.push('<p class="tip">Keep this tab open. This browser couldn’t save your place for a reload.</p>')
    body.push('<p class="tip">If a player changes browsers, choose Open seat so they can rejoin with the same invitation.</p>')
  }else if(!r.mayRestore)body.push('<p class="tip">Keep this tab open. This browser couldn’t save your place for a reload.</p>')
  else body.push('<p class="tip">Keep this tab open during play. Reload here to recover a disconnected match.</p>')
  let actions=button(r.host?'End room':'Leave room','X','leave','simple',true)
  if(r.playing){
    actions+=r.record?.outcome&&!f?.votes.includes(f.you)?action('Rematch','rematch',r.blocked):''
    actions+=action('Back to game','cancel')
  }else if(r.host)actions+=action('Start game','launch',!r.complete)
  return {body:body.join(''),actions}
}
