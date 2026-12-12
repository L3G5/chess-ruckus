import {checkGame} from './smoke.mjs'
const base='https://l3g5.github.io/chess-ruckus/'
const version=process.argv[2]?'?v='+encodeURIComponent(process.argv[2]):''
await checkGame(base+version,'live',['--disable-http2'])
