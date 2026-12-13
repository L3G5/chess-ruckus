import assert from 'node:assert/strict'
import {test} from 'node:test'
import {execFileSync} from 'node:child_process'
import {joinPanel,joinPrompt} from '../../src/ui/rooms'
import {roomRu} from '../../src/i18n/rooms'
import {Nearby} from '../../src/online/nearby'
import {pairingPanel} from '../../src/ui/nearby'
import {newCode,pretty,readCode,token} from '../../src/online/invite'
import {readDirect,directInvitation} from './index'
import {pack,unpack,parse} from './clipboard'

const media='v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n'
const code=newCode(),id=token()

test('one connection per invitation and safe cancellation through a room retry',()=>{
  const child=execFileSync(process.execPath,['--import','tsx','work/room-direct/lifecycle.mjs'],{encoding:'utf8'})
  assert.match(child,/checks passed/)
})

test('a direct invitation has a private one-time fragment and a compact, editable guest screen',async()=>{
  for(const compressed of [true,false]){
    const body=await pack('offer',code,id,media,compressed)
    const invitation=directInvitation('https://example.org/chess/?clip=nxp&set=modern#room=old',body,'ru')
    assert.equal(invitation.split('#')[0],'https://example.org/chess/?lang=ru')
    assert.equal(readCode(invitation),undefined)
    assert.equal(await unpack(parse(invitation)!),media)
    for(const text of [invitation,body,body.slice(0,60)+' \n'+body.slice(60)]){
      assert.deepEqual(readDirect(text),{code,kind:'offer'})
      const prompt=joinPrompt(text)
      assert.equal(prompt.offer,true)
      assert.equal(prompt.code,code)
      assert.equal(prompt.resume,false)
      assert.equal(roomRu[prompt.label],'Ответить ведущему')
      assert.ok(roomRu[prompt.tip])
      const html=joinPanel(prompt)
      assert.ok(!html.includes(id)&&!html.includes(body)&&html.includes(pretty(code)))
    }
    const answer=joinPrompt(await pack('answer',code,id,media,compressed))
    assert.ok(answer.reply&&!answer.offer&&!answer.resume&&roomRu[answer.tip])
    for(const bad of [body+'1',invitation.slice(0,-1),body+body,'#direct=no'])assert.equal(readDirect(bad),undefined)
  }
})

test('incomplete or mixed media text never forms a game link',async()=>{
  for(const invalid of ['bad',media+media,media+'m=audio 0\r\n']){
    const packet=parse(await pack('offer',code,id,invalid))
    await assert.rejects(unpack(packet!))
  }
  await assert.rejects(pack('offer',code,id,media+'x'.repeat(50000)))
})

test('a manual reply can be corrected while the one-time invitation stays out of the DOM',()=>{
  const pair=new Nearby(code,true,()=>{},()=>{})
  pair.step='offer'
  pair.output=token()
  pair.input='"><p>sample</p>'
  pair.message='mismatch'
  const {body,actions}=pairingPanel(pair)
  assert.ok(!body.includes(pair.output)&&!body.includes(pair.input)&&body.includes('&lt;p&gt;sample'))
  assert.match(body,/role="alert"/)
  assert.match(actions,/data-do="pair-submit"/)
  assert.ok(!actions.includes(pair.output))
  pair.reset()
  assert.equal(pair.output+pair.input,'')
  assert.ok(!pair.active)
})
