import {testMoves} from './move-browser.mjs'

await testMoves('ponies',[
  ['nxb-encore','festival','ru',43,'.25',.716,true],
  ['nxq-encore','modern','ru',43,'.5',.65,true],
  ['nxb-encore','court','en',42,'1',.408],
  ['nxq-encore','medieval','en',42,'1.5',.781],
],[
  ['льдинка цилиндр','nxb-encore'],['ice hat','nxb-encore'],
  ['морковь шпагат','nxq-encore'],['carrot boots','nxq-encore'],
])
