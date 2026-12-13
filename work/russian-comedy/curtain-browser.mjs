import {testMoves} from './move-browser.mjs'

await testMoves('curtain',[
  ['kxb-encore','modern','ru',43,'.25',.491,true],
  ['kxb-encore','court','en',42,'1.5',.558,true],
  ['kxb-encore','medieval','en',45,'1',.593],
  ['kxq-encore','medieval','ru',43,'.25',.455,true],
  ['kxq-encore','festival','en',44,'.5',.682],
  ['kxq-encore','modern','ru',42,'1.5',.513,true],
],[
  ['подсматривает стол','kxb-encore'],['peeking velvet','kxb-encore'],
  ['клавиша монета','kxq-encore'],['piano money','kxq-encore'],
])
