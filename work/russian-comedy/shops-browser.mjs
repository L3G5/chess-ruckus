import {testMoves} from './move-browser.mjs'

await testMoves('shops',[
  ['b12','modern','ru',42,'.25',.519,true],
  ['b13','medieval','en',42,'1.5',.541,true],
  ['b14','court','ru',42,'.5',.533,true],
  ['b14','medieval','en',43,'1',.651],
  ['b13','festival','ru',43,'.25',.726],
  ['b12','court','en',43,'1.5',.842],
],[
  ['обои узор','b12'],['wallpaper tilt','b12'],
  ['чашку блюдце','b13'],['saucer china','b13'],
  ['расчёска цирк','b14'],['whiskers hoop','b14'],
])
