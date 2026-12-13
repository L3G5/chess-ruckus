import {testMoves} from './move-browser.mjs'

await testMoves('rooks',[
  ['r0','modern','ru',42,'.25',.596],
  ['r2','medieval','en',43,'1.5',.78,true],
  ['r6','court','ru',43,'.5',.672,true],
  ['r8','festival','en',8,'1',.626],
],[
  ['ладья с домкратом','r0'],['rook on a jack','r0'],
  ['ладья с кирпичами','r2'],['rook with bricks','r2'],
  ['асфальт','r6'],['steamroller','r6'],
  ['зелёная галочка','r8'],['rook with a clipboard','r8'],
])
