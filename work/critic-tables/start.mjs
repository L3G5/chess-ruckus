import {lab,start,shot,state} from './lab.mjs'
await lab(async({add})=>{
 const p=await add()
 await start(p,'local','four','w',true,'local-setup')
 console.log(await state(p))
 await shot(p,'local-start')
})
