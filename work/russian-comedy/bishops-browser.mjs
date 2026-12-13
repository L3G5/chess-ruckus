import {testMoves} from './move-browser.mjs'

await testMoves('bishops',[
  ['b2','modern','ru',43,'.25',.513],
  ['b3','medieval','en',42,'.5',.689,true],
  ['b8','court','ru',43,'1',.55,true],
  ['b11','festival','en',42,'1.5',.718],
],[
  ['слон со слуховой трубкой','b2'],['bishop with an ear trumpet','b2'],
  ['крутит нимб на пальце','b3'],['bishop spinning a halo','b3'],
  ['слон в варежках','b8'],['bishop in mittens','b8'],
  ['памятник себе','b11'],['bishop with a gold statue','b11'],
])
