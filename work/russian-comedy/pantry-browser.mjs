import {testMoves} from './move-browser.mjs'

await testMoves('pantry',[
  ['p12','modern','ru',42,'.25',.578,true],
  ['p13','medieval','en',42,'1.5',.427,true],
  ['p14','court','ru',42,'.5',.554,true],
  ['p14','modern','en',43,'1',.789],
  ['p13','festival','ru',43,'.25',.65],
  ['p12','court','en',43,'1.5',.841],
],[
  ['утюг шипит','p12'],['hissing shirt','p12'],
  ['соль пакетик','p13'],['salt pinch','p13'],
  ['крошки голубь','p14'],['pigeon bread','p14'],
])
