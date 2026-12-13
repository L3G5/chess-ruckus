import {testMoves} from './move-browser.mjs'
await testMoves('duets',[
  ['pxr','court','ru',42,'.5',.345,true],
  ['qxn','medieval','en',42,'1',.5,true],
  ['kxq','modern','ru',43,'.25',.64,true],
  ['pxr','festival','en',43,'1.5',.50],
],[
  ['скрип петель','pxr'],['tango','qxn'],['queen signs','kxq'],
  ['дверной звонок','pxr'],['танго','qxn'],['пропуск на выход','kxq'],
])
