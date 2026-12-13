import {createServer} from 'node:net'
export async function localPort(){
  const socket=createServer()
  await new Promise(r=>socket.listen(0,'127.0.0.1',r))
  const port=socket.address().port
  await new Promise(r=>socket.close(r))
  return port
}
