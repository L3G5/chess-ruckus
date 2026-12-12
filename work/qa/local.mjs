import {preview} from 'vite'
import {checkGame} from './smoke.mjs'
const v=await preview({base:'/chess-ruckus/',preview:{host:'127.0.0.1',port:5273},logLevel:'warn'})
try{await checkGame(v.resolvedUrls.local[0],process.env.RUCKUS_BROWSER||'local')}
finally{await v.close()}
