import {testMoves} from './move-browser.mjs'

await testMoves('pawns',[
  ['p4','modern','ru',42,'.25',.535],
  ['p5','medieval','en',43,'1.5',.71,true],
  ['p8','court','ru',42,'.5',.719],
  ['p11','festival','en',43,'1',.783,true],
],[
  ['пешка с рупором','p4'],['pawn with a megaphone','p4'],['пешка в пачке','p5'],
  ['пешка с гирями','p8'],['kettlebell','p8'],['pawn lift doors','p11'],
  ['queen with a fan','q6'],['королева с цветами','q2'],
])
