import {writeFile} from 'node:fs/promises'
export async function run(page,moves,name='game'){
 const log=[]
 const board=page.locator('#board')
 const read=async()=>await board.getAttribute('aria-label')
 const press=async key=>await page.keyboard.press(key)
 const delay=ms=>page.waitForTimeout(ms)
 const visit=async square=>{
   await board.focus()
   const info=await read()
   const from=/[a-h][1-8]/.exec(info)?.[0]
   if(!from)throw new Error(info)
   for(const [index,left,right]of [[0,'ArrowLeft','ArrowRight'],[1,'ArrowDown','ArrowUp']]){
     const dx=square.charCodeAt(index)-from.charCodeAt(index)
     for(let step=0;step<Math.abs(dx);step++)await press(dx<0?left:right)
   }
   if(!(await read()).includes(square))throw new Error('Expected '+square+', got '+await read())
   await press('Enter')
 }
 for(const uci of moves){
   await visit(uci.slice(0,2))
   const before=await page.locator('#last').innerText()
   await visit(uci.slice(2,4))
   const begin=Date.now()
   if(uci.endsWith('*')){
     const sequence=[]
     while(Date.now()-begin<5000){
       const start=Date.now()-begin
       const file='screens/'+name+'-'+uci.slice(0,4)+'-'+start+'.png'
       await page.screenshot({path:file})
       sequence.push({file,start,end:Date.now()-begin})
       await delay(55)
     }
     log.push(sequence)
   } else await delay(1900)
   const last=await page.locator('#last').innerText()
   console.log(uci,last,await read())
   if(before===last)throw new Error('Move failed')
   await delay(300)
 }
 await writeFile(name+'.json',JSON.stringify(log,null,2))
}
