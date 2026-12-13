import {createServer} from 'vite'

const server=await createServer({cacheDir:'work/ru-return/vite',logLevel:'error',server:{
  host:'127.0.0.1',port:5628,strictPort:true,hmr:false,watch:null,
}})
await server.listen()
try {
  process.env.LOCAL_ROOM='1'
  process.env.CHECK_HELP='1'
  await import('../critic-publicroom/resume.mjs')
}finally{ await server.close() }
