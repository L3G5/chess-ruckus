import {testMoves} from './move-browser.mjs'

await testMoves('jewels',[
  ['qxq-encore','court','ru',43,'.25',.418,true],
  ['qxq-encore','modern','en',42,'1',.552,true],
  ['kxp-encore','medieval','ru',43,'.5',.5,true],
  ['kxp-encore','festival','en',42,'1.5',.719],
  ['kxn-encore','modern','ru',43,'1.5',.66,true],
  ['kxn-encore','court','en',42,'.25',.744],
],[
  ['усами чихает','qxq-encore'],['mustache frame','qxq-encore'],
  ['медаль насос','kxp-encore'],['medal balloon','kxp-encore'],
  ['запонки коронка','kxn-encore'],['teeth sleeves','kxn-encore'],
])
