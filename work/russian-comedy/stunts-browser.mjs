import {testMoves} from './move-browser.mjs'

await testMoves('stunts',[
  ['pxq-encore','festival','ru',43,'.25',.37,true],
  ['nxn-encore','medieval','en',43,'1',.696,true],
  ['nxr-encore','modern','ru',42,'.5',.45,true],
  ['pxq-encore','court','en',42,'1.5',.717],
  ['nxn-encore','festival','ru',42,'.5',.356],
  ['nxr-encore','court','en',43,'1.5',.71],
],[
  ['канарейка портрет','pxq-encore'],['canary print','pxq-encore'],
  ['биплан парашют','nxn-encore'],['biplane parachute','nxn-encore'],
  ['башня подкова','nxr-encore'],['tower horseshoe','nxr-encore'],
])
