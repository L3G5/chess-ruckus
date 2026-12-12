import {launch,go,point,click,drag,state,shot} from './lab.mjs'
await launch(async p=>{
  console.log(await state(p))
  await shot(p,'launch')
  for(const [yaw,elevation] of [[0,54],[0,29],[0,38],[0,72],[90,54],[180,54],[45,54],[45,29]]){
    console.log({yaw,elevation},await p.evaluate(([yaw,elevation])=>{
      stage.orient(yaw*Math.PI/180,elevation*Math.PI/180)
      const at=(sq,h)=>{const {x,y}=stage.where(sq,h);return stage.pick(x,y)}
      const mapped=h=>game.match.home.board.map((item,sq)=>({item,sq})).filter(({item,sq})=>(h===0||item)&&at(sq,h)!==sq).map(({item,sq})=>rules.squareName(sq)+'>'+rules.squareName(at(sq,h))).join(' ')
      return {base:mapped(0),mid:mapped(.3),head:mapped(.6)}
    },[yaw,elevation]))
  }
  await go(p)
  console.log('point e2',await click(p,'e2'),await state(p))
  console.log('point e3',await click(p,'e3'),await state(p))
  await go(p,{},undefined,{yaw:0,elevation:.53})
  console.log('low e2',await click(p,'e2',.5),await state(p))
  await shot(p,'low')
  console.log('low e3',await click(p,'e3'),await state(p))
})
