import assert from 'node:assert/strict'
export function tests({go,expectActors,say}){
  return {
    'reopen Bughouse on the same partner canvas':async p=>{
      const b={variant:'bughouse'}
      const status=()=>p.evaluate(()=>{
        const gl=document.querySelector('#other').getContext('webgl2')
        return {flipY:gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),premultiply:gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),error:gl.getError(),count:game.partner?.stage.actors.size,draws:game.partner?.stage.renderer.info.render.calls}
      })
      await go(p,b)
      await expectActors(p)
      say('First game',await status())
      await go(p)
      say('After closing partner',await status())
      await go(p,b)
      await expectActors(p)
      const repeated=await status()
      say('Second game',repeated)
      // In-memory experiment with the same browser context and a fresh game.
      await p.evaluate(()=>game.partner.stage.renderer.resetState())
      await go(p)
      say('After resetting before close',await status())
      await go(p,b)
      await expectActors(p)
      const reset=await status()
      say('Third game',reset)
      assert.equal(reset.error,0)
      assert.equal(repeated.error,0)
    }
  }
}
