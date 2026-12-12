import verify from './posters.mjs'
export default async function(options){
  const {p,press,shot}=options
  await p.addStyleTag({content:'@media(max-height:540px) and (min-aspect-ratio:6/5){#cinema .viewfinder #watch{left:auto;right:7px;bottom:5px;transform:none}}'})
  await verify(options)
  await p.evaluate(()=>{const a=game.menu.library;a.load(a.find('kxn'),undefined,42,true)})
  await shot('test-right')
  await verify(options)
  await p.evaluate(()=>{const a=game.menu.library;a.load(a.find('kxn'),undefined,42,true)})
  await shot('test-list')
}
