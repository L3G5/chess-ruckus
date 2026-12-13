import {testMoves} from './move-browser.mjs'

await testMoves('three',[
  ['pxp','court','ru',42,'1',.5,true],
  ['pxp-encore','medieval','ru',43,'.5',.586],
  ['pxp-story','modern','ru',44,'1.5',.508,true],
  ['pxp-encore','festival','en',42,'.25',.698,true],
  ['pxp-story','court','en',42,'1',.713],
],[
  ['пешка без очереди','pxp-story'],['расчётный листок','pxp-encore'],
  ['pawn payslip','pxp-encore'],['high five','pxp'],['velvet rope','pxp-story'],
])
