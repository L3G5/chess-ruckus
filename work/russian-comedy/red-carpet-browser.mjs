import {testMoves} from './move-browser.mjs'

await testMoves('red-carpet',[
  ['rxb-encore','modern','ru',43,'.25',.631,true],
  ['rxr-encore','festival','en',43,'1',.754,true],
  ['rxq-encore','medieval','ru',43,'.5',.573,true],
  ['rxq-encore','court','en',42,'1.5',.817],
  ['rxb-encore','medieval','en',42,'1',.45],
  ['rxr-encore','modern','ru',42,'.5',.93],
],[
  ['монеты уши','rxb-encore'],['magic coins','rxb-encore'],
  ['винт коробка','rxr-encore'],['screw cardboard','rxr-encore'],
  ['ковёр ценник','rxq-encore'],['rug clap','rxq-encore'],
])
