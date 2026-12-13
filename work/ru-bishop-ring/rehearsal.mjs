import {createServer} from 'node:net'
export async function localPort(){
  const socket=createServer()
  await new Promise(r=>socket.listen(0,'127.0.0.1',r))
  const port=socket.address().port
  await new Promise(r=>socket.close(r))
  return port
}

export const rehearsal={
  name:'bishop-rehearsal',
  enforce:'pre',
  transform(code,id) {
    if(code.includes('../ru-bishop-ring/'))return
    if(id.endsWith('/src/library/theatre.ts')&&!code.includes("clip.id==='b2'"))
      return code.replace(/if\(this.street\)\{/,"if(clip.id==='b2'||clip.id==='b3')this.padding=2.65\n    $&")
    if(id.endsWith('/work/props/index.ts'))return "import {earTrumpet,halo} from '../ru-bishop-ring/props'\n"
      +code.replace(/const acts:Record<string,Builder> = \{/,"$&\n  'First to know':earTrumpet, 'Polish the halo':halo,")
    if(id.endsWith('/work/ru-staging/props.ts'))return "import {presentBishop} from '../ru-bishop-ring/staging'\n"
      +code.replace(/export function presentProp[^\n]+/,"$&\n  if(spec.role==='b')return presentBishop(spec,t,pose,bearing)")
    if(id.endsWith('/work/choreography/routines.ts'))return "import {eavesdrop,polishHalo} from '../ru-bishop-ring/acting'\n"
      +code.replace(/\['First to know',[\s\S]*?\}\],/,"['First to know', 646, ({ p,s,t,u })=>eavesdrop(p,s,t,u)],")
       .replace(/\['Polish the halo',[\s\S]*?\}\],/,"['Polish the halo', 800, ({ p,s,t,u })=>polishHalo(p,s,t,u)],")
  }
}
