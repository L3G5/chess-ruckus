import {testMoves} from './move-browser.mjs'

await testMoves('reeds',[
  ['bxq-encore','modern','ru',43,'.25',.704,true],
  ['rxp-encore','festival','en',43,'.5',.523,true],
  ['bxq-encore','medieval','en',42,'1',.374],
  ['rxp-encore','court','ru',42,'1.5',.834],
  ['rxn-encore','medieval','ru',43,'.5',.467,true],
  ['rxn-encore','modern','en',42,'1',.688],
],[
  ['чихает роза','bxq-encore'],['sniff roses','bxq-encore'],
  ['конус вальс','rxn-encore'],['traffic cone','rxn-encore'],
  ['свисток тренер','rxp-encore'],['salute whistle','rxp-encore'],
])
