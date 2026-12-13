import {testMoves} from './move-browser.mjs'

await testMoves('regents',[
  ['qxp-encore','modern','ru',43,'.25',.635,true],
  ['qxp-encore','medieval','en',42,'1',.634,true],
  ['qxp-encore','festival','en',43,'1.5',.713],
  ['qxp-encore','court','ru',42,'.5',.612],
  ['qxb-encore','modern','en',43,'1.5',.66,true],
  ['qxb-encore','medieval','ru',42,'1',.761],
  ['qxr-encore','medieval','ru',43,'.5',.5,true],
  ['qxr-encore','court','en',42,'.25',.781],
],[
  ['хлопает крылья','qxp-encore'],['applause chandelier','qxp-encore'],
  ['актёр хлопушка','qxb-encore'],['peeks slate','qxb-encore'],
  ['швабра пузыри','qxr-encore'],['mop slip','qxr-encore'],
])
