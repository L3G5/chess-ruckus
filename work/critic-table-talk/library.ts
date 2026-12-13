import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {findClips} from '../../src/library/find'
import {defaults} from '../../src/game/options'
import {ru} from '../../src/i18n'
import {first} from '../ru-pair-lines/first'
import {lines as high} from '../ru-quiet-court/lines'
import {lines as mid} from '../ru-quiet-house/lines'
import {lines as low} from '../ru-quiet-ranks/lines'
const o=defaults()
const clips=availableClips(o)
const qlists={
  pxr:['пешка стучит в дверь','пешка с дверью','стук в дверь','pawn knocks','knocking on door','pawn knocks on door'],
  pxn:['пешка за рулём','пешка с рулём','пешка в машине','урок вождения','урок вождение','pawn at the wheel','pawn with steering wheel','driving lesson'],
  nxp:['трамвай','поручень','пешка на поручне','пешка висит','оторванная ручка','pawn hanging','broken handle','tram'],
  nxr:['конь на карусели','конь турникет','карусель','карусели','knight on a carousel','merry-go-round'],
  bxb:['слоны шепчутся','слоны сплетни','два слона','шепчутся','bishops whisper','two bishops','gossip'],
  bxr:['слон слушает ладью','слон со стетоскопом','слон врач','ладья у врача','слон стетоскоп','bishop doctor','bishop with a stethoscope','rook heartbeat'],
  qxq:['две королевы','королева с прожектором','прожектор','queens','competing queens','spotlight','queen with spotlight'],
  rxr:['ладья с уровнем','две ладьи','ладьи меряются','two rooks','building inspector','level'],
  qxn:['ферзь и конь танцуют','королева бросает коня','королева танго','танго','queen drops knight','dancing queen knight','queen and knight dance'],
  kxq:['автограф','король берёт автограф','король и королева','король с пером','king autograph','autograph','king with quill'],
  p5:['пешка балерина','пешка в пачке','бант на голове','пешка с бантом','пешка танцует','ballerina pawn','pawn ballet','pawn in tutu'],
  n10:['конь с шампанским','шампанское','бутылка шампанского','пробка','horse champagne','champagne bottle','champagne cork'],
  k5:['король в валенках','валенки','король в валенке','король с валенком','king in felt boots'],
  b3:['нимб','слон крутит нимб','слон с нимбом','spinning halo','bishop halo'],
  q11:['балалайка','королева с балалайкой','ферзь играет на балалайке','queen plays balalaika','queen with balalaika'],
  rude:['средний палец','middle finger']
}
for (const [id,queries] of Object.entries(qlists)){
  for(const q of queries){
    const all=findClips(clips,q,o)
    const pos=all.findIndex(h=>h.clip.id===id)+1
    console.log(id,'|',q,'|',pos,'of',all.length,all.slice(0,4).map(h=>h.clip.id).join(' '))
  }
}
if(process.argv.includes('--cues'))process.exit(0)
for(const style of ['court','medieval','modern'] as const){
 const opt={...o,style}
 let successes=0,checked=0
 const rows: [string,string][]=[]
 for(const [key,lines] of Object.entries(first)){
  for(const [ix,[,ru1,en1,ru2,en2]] of lines.entries())if(ix<3||ix===({court:3,medieval:4,modern:5})[style])
      for(const q of [ru1,en1,ru2,en2])rows.push([key[0]+'x'+key[1],q])
 }
 for(const [id,lines] of Object.entries({...high,...mid,...low})){
  for(const [ix,[ru,en]] of lines.entries())if(ix===0||ix===({court:1,medieval:2,modern:3})[style])
      for(const q of [ru,en])rows.push([id,q])
 }
 for(const [id,q] of rows) {
   const hit=findClips(clips,q,opt)[0]
   const script=hit&&scriptsFor(hit.clip,opt)[hit.line!]
   checked++
   if(hit?.clip.id!==id||!script||![script.line,ru(script.line),script.reply,ru(script.reply||'')].includes(q))console.log('Missed',id,q,hit?.clip.id)
   else successes++
 }
 console.log(style,successes,'of',checked,'full line searches led to exact script')
}
