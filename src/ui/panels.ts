import { squareName, type Color, type Piece, type Position, type Variant } from '../../work/chess/index'
import type { Director } from '../../work/writers-room/index'
import { type Options, type SetStyle, levelName, roleName, sideName, variantName } from '../game/options'
import type { Photos } from '../art/stage'
import { button, escapeHTML, icon, type Icon } from './icons'
import { thumb } from './portraits'
import {localNote} from './nearby'
import { castleHint, connectionNote, joinPanel, type joinPrompt, roomNote } from './rooms'
import {pieceName} from '../i18n'

export const sets: Record<SetStyle,string> = {court:'Ebony',medieval:'Medieval',modern:'21st century',festival:'Fantasy'}
const variants:Record<Variant,Icon>={standard:'k',chess960:'Shuffle',bughouse:'Boxes'}
const explainer:Record<Variant,string>={
  standard:'Play a classic game against the computer.',
  chess960:'Matching back ranks start in one of 960 arrangements. To castle, select the king, then its rook.',
  bughouse:'Team up with a computer on a second live board. Captures go to your partner’s reserve. First mate wins both boards.',
}

export function segmented(id:string,list:Record<string,string>,selected:string,icons?:Record<string,Icon>) {
  return '<div class="segmented" role="group" aria-label="'+id+'">'+Object.entries(list).map(([key,label])=>
    `<button type="button" data-field="${id}" data-value="${key}" aria-pressed="${key===selected}">${icons?icon(icons[key],18):''}${label}</button>`
  ).join('')+'</div>'
}

export function toggle(id:string,on:boolean,label:string,hint:string) {
  return `<label class="toggle"><span><b>${label}</b><small>${hint}</small></span><input type="checkbox" role="switch" name="${id}" ${on?'checked':''}><i></i></label>`
}

export const field=(label:string,options:string)=>'<section class="setting"><h3>'+label+'</h3>'+options+'</section>'

// The picker only needs eight portraits. Its small strip is embedded in
// the stylesheet so opening setup never waits on a separate image request.
function tile(column:number){
  return '<i aria-hidden="true" class="figure" style="--x:'+column*100/7+'%;--y:0%"></i>'
}

export function wardrobes(o:Options) {
  return field('Piece set','<div class="sets">'+(Object.entries(sets) as [SetStyle,string][]).map(([style,name],i)=>
    `<button class="set" data-field="style" data-value="${style}" aria-pressed="${o.style===style}">
      <span class="pair">${tile(i*2)}${tile(i*2+1)}</span>
      <b>${name}</b>${icon('Check',16)}
    </button>`
  ).join('')+'</div>')
}

export function matchPanel(o:Options,randomSide:boolean,join?:ReturnType<typeof joinPrompt>,wifi=false) {
  const friends=o.players==='local'||o.players==='online'
  const same=o.players==='local'
  const twoBoards=o.variant==='bughouse'
  const bots=!friends||twoBoards&&o.lineup!=='four'
  const shared=same&&!bots
  const hint=!friends?explainer[o.variant]:twoBoards?
    (bots?'Play as teammates on opposite colors against two bots.':'White on A teams up with Black on B. The other two players form the second team.')+
    (same?' Tap the smaller board or press B to switch.':''):
    (same?'Take turns on this board.':'Invite someone to play against you.')
  const choose=field('Players',segmented('players',{cpu:'Computer',local:'Same device',online:'Online'},o.players??'cpu'))+
    (o.players==='online'?'<div class="link-mode">'+segmented('access',{host:'Host a game',wifi:'Host on Wi-Fi',join:'Join a room'},join?'join':wifi?'wifi':'host')+'</div>':'')
  if(o.players==='online'&&join)return choose+joinPanel(join)+connectionNote(join)+wardrobes(o)
  return choose+
    (friends&&twoBoards?field('Bughouse seats',segmented('lineup',{team:'2 vs bots',four:'4 players'},o.lineup??'team')):'')+
    field('Game type',segmented('variant',variantName,o.variant,variants)+
      '<p class="tip">'+hint+(friends&&o.variant==='chess960'?' <span class="castle-hint">'+castleHint+'</span>':'')+'</p>'+
      (o.variant==='chess960'?`<div class="number-row"><label>Position <input id="scharnagl" type="number" required min="0" max="959" step="1" aria-describedby="position-warning" value="${o.index}"></label>
       ${button('Shuffle','Shuffle','shuffle','simple',true)}<small>0 – 959</small></div><p id="position-warning" class="tip" role="alert" hidden></p>`:''))+
    (shared?'<div class="switches">'+toggle('turnBoard',!!o.turnBoard,'Turn board after moves','Face the player whose turn it is.')+'</div>':
    '<div class="'+(bots?'choice-pair':'')+'">'+field(friends&&twoBoards?'Board A color':'Play as',segmented('side',{w:'White',b:'Black',random:'Random'},randomSide?'random':o.side))+
    (bots?field('Difficulty',segmented('level',levelName,o.level)):'')+'</div>')+
    (o.players==='online'?wifi?localNote:roomNote:'')+wardrobes(o)
}

function cameraSettings(o:Options) {
  const full=o.speed==='normal'
  return toggle('slowCaptures',o.slowCaptures,'Slow motion on captures',full?'Slow the approach and the moment of contact.':'Active with Full motion in Settings.')+
    toggle('autoZoom',o.autoZoom,'Auto-zoom on captures',full?'Move in for a close-up, then restore your view.':'Active with Full motion in Settings.')+
    toggle('zoomMoves',o.zoomMoves,'Close-ups on other moves',full?'Follow steps, jumps, castling and reserve drops.':'Active with Full motion in Settings.')+
    toggle('zoomAntics',o.zoomAntics,'Close-ups on antics',full?'Follow missed slaps and the queen’s double takes.':'Active with Full motion and Physical comedy.')
}

export function comedyPanel(o:Options) {
  return field('Piece chatter',segmented('frequency',{off:'Off',rare:'Rare',normal:'Normal',often:'Often'},o.frequency))+
    '<div class="switches">'+toggle('antics',o.antics,'Physical comedy','Missed slaps, royal double takes and reactions to check.')+
    toggle('language',o.language,'Strong language','Let the pieces swear in their dialogue.')+
    toggle('cheeky',o.cheeky,'Cheeky jokes and gestures','Allow suggestive banter, flirting and rude gestures.')+
    cameraSettings(o)+'</div>'+
    '<p class="footnote">'+icon('Speech',18)+(o.frequency==='off'?
      'Chatter is off. The library hides Cast, Rivals and dialogue. Animations still play.':
      'Talking and physical comedy work independently. Moves and captures stay animated.')+'</p>'
}

export function settingsPanel(o:Options) {
  return '<div class="volume">'+toggle('sound',o.sound,'Sound effects','Moves, captures and wordless voices. Read the dialogue on screen.')+
    `<input type="range" name="volume" aria-label="Sound volume" min="0" max="1" step=".05" value="${o.volume}"></div>`+
    field('Motion',segmented('speed',{normal:'Full',fast:'Fast',reduced:'Reduced'},o.speed))+
    '<div class="switches">'+cameraSettings(o)+toggle('hints',o.hints,'Show legal moves','Mark available destinations after selecting a piece.')+
    toggle('coordinates',o.coordinates,'Board coordinates','Show files and ranks around the board.')+'</div>'
}

export function castPanel(o:Options,photos:Photos,positions:Position[],director:Director,board:number,side:Color,sq:number) {
  const stage=positions[board]
  const piece=stage.board[sq]!
  const actor=director.actor(piece)
  const list=stage.board.flatMap((p,i)=>p?.color===side?[{p,i}]:[])
  const troupe=list.map(({p,i})=>{
    const label=roleName[p.role]+' '+squareName(i)
    return `<button class="seat" aria-label="${label}" title="${label}" data-seat="${i}" aria-pressed="${i===sq}">
      ${thumb(p,o.style,photos.get(p.id))}<small>${squareName(i)}</small></button>`
  }).join('')
  return `<div class="cast-select">${segmented('color',sideName,side)}
    ${positions.length===2?segmented('board',o.players==='local'||o.players==='online'?{'0':'Board A','1':'Board B'}:{'0':'Your board','1':'Partner board'},String(board)):'<span>Starting squares</span>'}</div>
    <section class="seat-grid">${troupe}</section>
    <section class="performer">
      ${thumb(piece,o.style,photos.get(piece.id))}
      <div><small>${pieceName(piece.color,piece.role)} · ${squareName(sq)}</small>
        <div class="performer-name"><h3>${escapeHTML(actor.name)}</h3>
          ${o.frequency!=='off'?button('Watch sketch','CirclePlay','cast-show','simple',true):''}</div>
        <p>${escapeHTML(actor.bio)}</p>
        <q>${escapeHTML(actor.sample)}</q></div>
    </section>
    <div class="photo-actions">
      ${button(photos.has(piece.id)?'Change photo':'Add photo','ImagePlus','upload','action',true)}
      ${photos.has(piece.id)?button('Remove','Trash2','remove','simple',true):''}
      ${photos.size>1?button('Clear all','Trash2','clear','simple',true):''}
      <input id="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp" hidden>
    </div>
    <p id="photo-note" class="footnote">Your photos stay in this tab. They follow the piece through captures, promotions and transfers.</p>`
}

export const tips=`
  <div class="guide">
    <section><h3>Make a move</h3><p>Choose a piece, then a marked square. You can also drag it there. A ring marks a capture or a rook you can castle with. Protect your king and trap theirs to win.</p></section>
    <section><h3>Look around</h3><p>Drag an empty square or use the right mouse button to orbit. Scroll or pinch to zoom. The camera button restores your starting view.</p></section>
    <section><h3>Meet the cast</h3><p>Open Cast &amp; photos to meet every piece, add a face or change the set. Settings lets you change the banter, sound and animation speed.</p></section>
    <section><h3>Watch a game</h3><p>Press V or tap the latest move. The arrows step through this board’s moves. Replay moves plays them in order, starting over if you are at the end. In Moves, pick a numbered story chapter to watch the lines heard so far.</p></section>
    <section><h3>Move library</h3><p>In Sketches, the scroll opens the whole script. Pick a line to start there. In Bughouse, use Return visit to catch the second half of a joke. In a game record the link appears once both encounters have played. Trios features three actors. Finales shows how a checkmate, draw or resignation ends on stage. Select Watch finale on the result screen to see the actors from your own game. Each story under “In three moves” has three endings. Choose one or press <b>T</b> to change it. During a game, open Moves → Banter. Tap either line to replay the exchange. Each card shows the move that started it. Capture titles appear below the moves. From a replay, use Compare or <b>T</b> to see another routine by the same pieces. Back to the move restores what you saw in the game. A silent prank appears by title under the move itself. The replay of a move can also offer a sketch inspired by it.</p><p>Open Rivals to watch opponents trade lines. In Cast, pick a piece and switch between Solos and With a friend. Each character has a different sketch in each era. In a match the last line can land a few moves later. Search for “whole board” to see ten reactions to check and mate. Use the magnifier or press <b>/</b> to search for a name, phrase or capture like RxQ. Play list runs the results in order.</p><p>Tap the star above a scene to save the cast, take and chosen lines in this browser. Open Favorites beside Search to watch them again. The filled star removes that take. Only public scenes can be saved. Photos and game records stay out of Favorites.</p><p>Press <b>F</b> or use the expand button for a larger preview. Esc brings the list back. Scrub, orbit or zoom to see a gesture. Use <b>,</b> and <b>.</b> to step through the action. Search for a name, line or prop in Russian or English. Results from this game come first. Select one to replay the move and its original exchange. A title from a different cast can lead you to its set. Pause and select Compare or press <b>T</b> to switch routines at the same point. Use <b>Shift+T</b> to compare in reverse. Your chosen lines stay with each routine. Another take varies a performance. The speech icon cycles lines. Copy a clean preview without sharing your game or photos. Tap the latest move beside the play icon or press <b>V</b> for an instant replay. Choose any earlier move in the game record to replay it and its reaction in close-up.</p></section>
    <section data-rules="chess960"><h3>Chess960</h3><p>Both armies share a shuffled back rank. Select the king, then its rook, to castle. The king finishes on c or g even if it started there.</p></section>
    <section><h3>Online</h3><p>Choose Online in New game, host a room and copy the invite. Friends can open it or enter the code. In Bughouse choose 4 players or 2 vs bots. The room shows your board, color and teammate. In a room for four, invite your teammate first. Guests can agree to swap seats before play. Start when every seat is filled. Keep the host tab open. Tap Room to see the players or to leave. All players must agree to a rematch. Only the host can reopen a disconnected seat. To keep the same seats if a guest can’t reconnect, the host can reload the original tab and choose Resume as host. Guests then choose Reconnect. A reload clears local photos.</p></section>
    <section><h3>Same device</h3><p>In New game select Same device to play both colors. Choose whether to turn the board automatically. In Bughouse play on two boards with a teammate against two bots, or fill all four seats. Tap the mini board or press B to switch. White on A plays with Black on B. Black on A plays with White on B. With four players, the active reserve can be above or below the board.</p></section>
    <section><h3>Same Wi-Fi</h3><p>At the same table? Choose Online, then Host on Wi-Fi. You can also choose Invite via Wi-Fi in an ordinary room. Copy one private invitation per guest. They open the link or paste the text in Join a room and send back their reply. Paste it promptly and choose Connect. Both tabs must stay open. Use a fresh invitation to reconnect a guest in the original tab.</p><p>This option skips the room service. It works best with Chrome on both devices. Some networks block direct connections. Two copies of Firefox or Safari may also struggle to connect.</p></section>
    <section data-rules="bughouse"><h3>Bughouse</h3><p>Teammates play opposite colors on two boards. A captured piece joins your partner’s reserve, keeping its color. Select your reserve piece and an empty square to drop it as your move. Pawns can’t drop on the first or last rank. Captured promotions return as pawns. First checkmate wins the match. Stalemate draws it.</p><p>Tap the count in your reserve to see everyone by name. A red frame on the smaller board means check. Online, tap the speech button on that board to ask your teammate for a piece or a brief wait. They can reply or send their own request. Wait clears when either teammate moves. The host relays signals between partners.</p></section>
    <section><h3>Draws &amp; takebacks</h3><p>Classic and Chess960 accept repetition and fifty-move draws automatically. Undo returns to just before your last move, rewinding both boards in bughouse. Find Redo in Moves.</p></section>
    <section><h3>Keyboard</h3><p>Tab to the board, navigate with the arrow keys and choose with Enter or Space. Escape cancels a selection. For a long move, tap Skip to finish the animation. You can still watch it in full with Replay.</p><p><b>U</b> undo · <b>Y</b> redo · <b>F</b> flip · <b>R</b> reset view · <b>M</b> mute · <b>N</b> new game · <b>C</b> cast · <b>H</b> moves · <b>L</b> library · <b>V</b> instant replay · <b>S</b> skip this animation · <b>?</b> help</p></section>
  </div>`
