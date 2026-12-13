import {createPosition, legalMoves, play, transfer, parseSquare, squareName, toFen} from '../chess/index.ts'
import {companyFor} from '../writers-room/cast.ts'

// Rebuild from legal play rather than a FEN import to keep each actor's original square.
export function fixtures() {
  const records=[]
  function add(key,group,positions,side,m,line,index=518) {
    const before=positions[side],r=play(before,m)
    if(!r.captured)throw Error(key+' is not a capture')
    records.push({key,group,positions,side,m,index,line,
      move:squareName(m.from)+squareName(m.to)+(m.promotion??''),pair:r.piece.role+r.captured.role,
      san:r.san,actors:before.board.filter(Boolean).length,color:r.piece.color,fen:toFen(before)})
  }
  function lookup(p,text){
    const drop=text[1]==='@',to=parseSquare(text.slice(2,4)),from=drop?null:parseSquare(text.slice(0,2))
    const m=legalMoves(p).find(m=>m.from===from&&m.to===to&&(drop?m.drop===text[0]:m.promotion===text[4]))
    if(!m)throw Error(text+' unavailable at '+toFen(p))
    return m
  }
  function line(key,group,raw,index) {
    let p=index===undefined?createPosition():createPosition('chess960',index)
    if(index!==undefined)companyFor(p)
    const list=raw.split(' '),last=list.pop()
    for(const uci of list)p=play(p,lookup(p,uci)).position
    add(key,group,[p],0,lookup(p,last),raw,index)
  }
  line('scandi','opening','e2e4 d7d5 e4d5')
  line('queen-file','opening','e2e4 d7d5 e4d5 d8d5')
  line('spanish','opening','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6')
  line('spanish-reply','opening','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6')
  line('gambit','opening','d2d4 d7d5 c2c4 d5c4')
  line('f7','opening','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 f6d5 g5f7')
  line('toast','opening','b1c3 g8f6 c3d5 a7a6 d5f6')
  line('scholar','opening','e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7')
  line('sicilian','opening','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4')
  line('shuffled','opening','e2e4 d7d5 e4d5 c7c6 d5c6',607)
  line('ep','edge','e2e4 a7a5 e4e5 d7d5 e5d6')
  line('corner','edge','g2g3 b7b6 f1g2 a7a6 g2a8')
  line('file','edge','h2h4 g7g5 h4g5 a7a5 h1h7')
  line('promotion','edge','a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8q')
  line('queens','edge','d2d4 d7d5 e2e4 e7e5 d4e5 d5e4 d1d8')
  line('king','edge','d2d4 d7d5 e2e4 e7e5 d4e5 d5e4 d1d8 e8d8')
  const bug=[createPosition('bughouse'),createPosition('bughouse',518,'B')]
  const list=[]
  function bugLine(b,steps){
    for(const text of steps.split(' ')){
      const step=play(bug[b],lookup(bug[b],text))
      bug[b]=step.position
      if(step.captured)bug[1-b]=transfer(bug[1-b],step.captured)
      list.push('AB'[b]+'.'+text)
    }
  }
  // 36-piece fixture from work/camera-survey/methods.js.
  bugLine(0,'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 f3e5 d8d4 e5f3 d4e4')
  bugLine(1,'p@e3 p@e6 b1c3 n@d4 b@d3 g8f6')
  for(const m of legalMoves(bug[1]).filter(m=>m.capture!==undefined))
    add('packed-'+squareName(m.from)+squareName(m.to),'packed',[...bug],1,m,[...list,'B.'+squareName(m.from)+squareName(m.to)].join(' '))

  let state=9026
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const sample=arr=>arr[Math.floor(random()*arr.length)]
  const byPair={}
  for(let trial=0;trial<36;trial++){
    let p=createPosition()
    const list=[]
    for(let n=0;n<100;n++){
      const moves=legalMoves(p)
      if(!moves.length)break
      const captures=moves.filter(m=>m.capture===m.to&&!m.promotion)
      for(const m of captures){
        if(n<12)continue
        const pair=p.board[m.from].role+p.board[m.to].role
        const x=m.to&7,y=m.to>>3
        const local=p.board.filter((a,i)=>a&&Math.abs((i&7)-x)<=1&&Math.abs((i>>3)-y)<=1).length
        const actors=p.board.filter(Boolean).length
        const label=squareName(m.from)+squareName(m.to)
        ;(byPair[pair]??=[]).push({p,m,line:[...list,label].join(' '),actors,local,trial})
      }
      const m=sample(captures.length&&random()<.34?captures:moves)
      list.push(squareName(m.from)+squareName(m.to)+(m.promotion??''))
      const result=play(p,m)
      if(result.status.over)break
      p=result.position
    }
  }
  for(const pair of Object.keys(byPair).sort()){
    const arr=byPair[pair]
    const dense=arr.filter(a=>a.actors>=15&&a.actors<=29).sort((a,b)=>b.local-a.local||b.actors-a.actors)[0]??arr[0]
    const other=arr.filter(a=>a.trial!==dense.trial&&a.actors>=13&&a.actors<=26&&a.local<=4)
    const loose=sample(other.length?other:arr.filter(a=>a.trial!==dense.trial))??arr.at(-1)
    for(const [group,a] of [['dense',dense],['loose',loose]])add(group+'-'+pair,group,[a.p],0,a.m,a.line)
  }
  return records
}
