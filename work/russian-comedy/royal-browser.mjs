import {testMoves} from './move-browser.mjs'

await testMoves('royal',[
  ['kxb','modern','ru',42,'1',.5,true],
  ['kxn','court','en',42,'.5',.465],
  ['kxr','medieval','ru',43,'1.5',.423,true],
  ['kxp','festival','ru',42,'.25',.604],
  ['rxp','medieval','en',43,'1',.69,true],
],[
  ['слон с банкой','kxb'],['до земли пожалуйста','kxn'],['король за шторой','kxr'],
  ['прикрой меня','kxp'],['штампом пропуск','rxp'],['king pickle jar','kxb'],
  ['king flying saddle','kxn'],['rook blind','kxr'],['hiding crown','kxp'],
  ['pawn checkmark','rxp'],['You’re sure the camera’s off?','kxr','modern'],
])
