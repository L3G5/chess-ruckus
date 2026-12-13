import type {Turn} from '../../src/game/match'
import {moveLabel} from '../../src/library/timeline'

type Notation={
  board?:0|1,fullmove?:number,side?:'w'|'b'
  san:string,suffix:string,enPassant:boolean
}

const russian:Record<string,string>={кр:'K',ф:'Q',л:'R',с:'B',к:'N',п:'P'}
const ep=/e\.?p\.?(?=[+#]?$)/i

// Preserve case until we can distinguish a b-file pawn (bxc4) from a
// bishop (Bxc4). A promotion always belongs to the pawn.
function canonical(move:string){
  // In Кс3 the Cyrillic с is a file, in Сc3 the first С is a bishop.
  const text=move.replace(/а/gi,'a').replace(/е/gi,'e').replace(/с(?=[1-8](?:=?[qrbnфлск])?$)/gi,'c')
    .replace(/кр|[флскп]/gi,s=>russian[s.toLowerCase()])
    .replace(/[×:хХX]/g,'x').replace(/[оО0]/g,'O').replace(/[‐‑–—−]/g,'-')
  if(/^O-O(-O)?$/i.test(text)||/^=[QRBN]$/i.test(text))return text.toUpperCase()
  if(/^(?:[QRBN]@(?:[a-h][1-8])?|P@(?:[a-h][2-7])?)$/i.test(text))
    return text[0].toUpperCase()+text.slice(1).toLowerCase()

  const pawn=/^(?:([a-h])x)?([a-h])([1-8])(?:=?([QRBN]))?$/i.exec(text)
  if(pawn&&(pawn[1]!=='B'||pawn[4])){
    const [,from,file,rank,promotion]=pawn
    if(!!promotion!==/[18]/.test(rank))return
    if(from&&Math.abs(from.toLowerCase().charCodeAt(0)-file.toLowerCase().charCodeAt(0))!==1)return
    return ((from?from+'x':'')+file+rank).toLowerCase()+(promotion?'='+promotion.toUpperCase():'')
  }
  if(/^(?:K|[QRBN][a-h]?[1-8]?)x?[a-h][1-8]$/i.test(text))
    return text[0].toUpperCase()+text.slice(1).toLowerCase()
}

/** Read one score entry before text search discards punctuation. A board
 * needs a separator so a4, b4 and Bc4 are still ordinary moves. */
export function parseNotation(query:string):Notation|undefined{
  const text=query.trim().replace(/\s+/g,' ')
  const [heading='',tag]=/^([abабв])(?: ?· ?| (?![@xх×:]))/i.exec(text)??[]
  const score=text.slice(heading.length)
  // Exported Bughouse scores use 1A. and 1a. for White and Black.
  const [prefix='',number,mark,letter]=/^([1-9]\d*)(\.\.\.|…|([ab])?\.| )/i.exec(score)??[]
  if(tag&&letter)return
  if(number&&!Number.isSafeInteger(Number(number)))return
  const board=tag||letter
  const result:Notation={
    board:board?(/[aа]/i.test(board)?0:1):undefined,
    fullmove:number?Number(number):undefined,
    san:'',suffix:'',enPassant:false,
  }
  if(mark&&mark!==' ')result.side=mark==='.'||/^[AB]/.test(mark)?'w':'b'
  const body=score.slice(prefix.length).trim()
  if(!body)return number?result:undefined
  let move=body.replaceAll(' ','').replace(/[!?]{1,2}$/,'')
  result.enPassant=ep.test(move)
  if(result.enPassant)move=move.replace(ep,'')
  result.suffix=move.match(/[+#]$/)?.[0]??''
  const san=canonical(move.replace(/[+#]$/,''))
  if(!san||result.enPassant&&!/^[a-h]x[a-h][36]$/.test(san))return
  result.san=san
  return result
}

export function isNotationQuery(query:string){
  return !!parseNotation(query)
}

/** No archive or cache. The caller's current turn list is authoritative
 * across both boards, undo, redo and a change in dialogue settings. */
export function notationHits(turns:readonly Turn[],query:string,bughouse:boolean){
  const hits:{turn:Turn,move:string}[]=[]
  const q=parseNotation(query)
  if(!q)return hits
  for(let i=turns.length-1;i>=0;i--){
    const turn=turns[i]
    const {board,before,result}=turn
    if(q.board!==undefined&&(!bughouse||board!==q.board))continue
    if(q.fullmove!==undefined&&before.fullmove!==q.fullmove||q.side&&before.turn!==q.side)continue
    if(q.enPassant&&(result.move.capture===undefined||result.move.capture===result.move.to))continue
    if(q.suffix&&!result.san.endsWith(q.suffix))continue
    const san=result.san.replace(/[+#]$/,'')
    const match=q.san.startsWith('=')?san.endsWith(q.san):
      q.san.endsWith('@')?san.startsWith(q.san):san===q.san
    if(q.san&&!match)continue
    hits.push({turn,move:moveLabel(turn,bughouse)})
  }
  return hits
}
