export async function photos({p,fit,begin,snap,move,library,scene}){
 await fit(390,844)
 await begin('modern',{speed:'normal'})
 await p.keyboard.press('c')
 for(const seat of [12,1,2]){
   await p.locator('[data-seat="'+seat+'"]').tap()
   await p.locator('#photo').setInputFiles('public/art/rivals.webp')
   const box=await p.locator('.crop canvas').boundingBox()
   await p.mouse.move(box.x+.15*box.width,box.y+.5*box.height)
   await p.mouse.down()
   await p.mouse.move(box.x+.65*box.width,box.y+.5*box.height)
   await p.mouse.up()
   if(seat===12)await snap('photo-crop')
   await p.locator('[data-do=crop]').tap()
 }
 await snap('photo-cast')
 await p.locator('[data-do=apply]').tap()
 await snap('photo-game')
 await move('e2','e4',1)
 await snap('photo-e4')
 await move('d7','d5',2)
 await move('e4','d5',3)
 await snap('photo-d5')
 console.log('actors',await p.evaluate(()=>[...game.photos.keys()]))
 await library()
 for(const style of ['modern','medieval','court']){
   await scene(style,'nxn',.42,42,undefined,'phone-photo')
   await scene(style,'p10',.38,44,undefined,'phone-photo')
 }
 await fit(1440,900)
 for(const style of ['modern','medieval','court']){
   for(const [id,t,seed] of [['nxn',.42,42],['p10',.38,44],['b3',.525,42],['slap',.475,44],['v-postcard-bishop',.612,42],['nxq',.46,42]])await scene(style,id,t,seed,undefined,'photo')
   await scene(style,'nxn',.42,42,[.6,-.15,1.05],'angle-photo')
   await scene(style,'p10',.38,44,[-1.35,-.15,1.16],'angle-photo')
 }
}
