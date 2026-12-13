import {testMoves} from './move-browser.mjs'

await testMoves('courtyard',[
  ['r12','modern','ru',42,'.25',.466,true],
  ['r13','medieval','en',43,'1.5',.521,true],
  ['r14','court','ru',42,'.5',.796,true],
  ['q12','medieval','en',42,'1',.559],
  ['q13','modern','ru',42,'1.5',.707,true],
  ['q14','court','en',43,'.25',.679],
  ['k12','modern','ru',43,'.5',.537,true],
  ['k13','court','en',42,'1',.646,true],
  ['k14','medieval','ru',42,'1.5',.827,true],
  ['r14','festival','en',43,'1',.523],
  ['q14','festival','ru',42,'1',.442],
  ['k12','festival','en',42,'1',.787],
],[
  ['сторож апорт','r12'],['dog ball','r12'],
  ['аист карта','r13'],['stork route','r13'],
  ['краска отпечаток','r14'],['paint handprints','r14'],
  ['письмо сердечки','q12'],['hearts envelope','q12'],
  ['королева в маске','q13'],['mask tiptoe','q13'],
  ['ферзь с подушкой','q14'],['fan cushion','q14'],
  ['попугай жёрдочка','k12'],['parrot perch','k12'],
  ['лев клубок','k13'],['lion yarn','k13'],
  ['зуб министры','k14'],['dentist bench','k14'],
])
