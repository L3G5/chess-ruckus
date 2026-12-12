import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose, type Pose } from '../choreography/model'
import type { Seat } from '../ru-finale-acting/actor'
import { specials } from '../ru-variants'
import { duo } from './cast'
import { variantPose } from './index'

const seats=[0,1] as const
type Id=typeof specials[number]['id']
const pose=(id:Id,i:Seat,t:number)=>variantPose(id,i,Math.floor(t),t%1,43)
const channels=(p:Pose)=>[p.yaw,p.roll,p.pitch,p.headYaw,p.headRoll,p.headPitch,p.stretch,
  p.left.x,p.left.y,p.left.z,p.left.roll,p.right.x,p.right.y,p.right.z,p.right.roll]

test('Each cast has two distinct friendly performers in both colour arrangements',()=>{
  for(const {id,cast,kind} of specials)for(const reverse of [true,false]){
    const [a,b]=duo(id,cast,reverse)
    assert.equal(a.color,b.color)
    assert.equal(a.color,reverse?'b':'w')
    assert.deepEqual([a.role,b.role],cast)
    assert.notEqual(a.id,b.id)
    assert.equal(a.id[0]===b.id[0],kind==='chess960')
  }
})

test('Two deterministic tracks per dialogue, including exact seeks onto line boundaries',()=>{
  const signatures=new Set<string>()
  for(const {id,lines} of specials)for(const seat of seats){
    const signature=[]
    for(let l=0;l<lines.length;l++){
      const at=(u:number)=>variantPose(id,seat,l,u,122)
      if(l)assert.deepEqual(at(0),variantPose(id,seat,l-1,1,122))
      const cue=at(.327)
      const fresh=at(.327)
      assert.deepEqual(fresh,cue)
      cue.left.x=17
      assert.notEqual(fresh.left.x,17)
      signature.push(fresh)
      for(let j=0;j<=35;j++){
        const p=at(j/35)
        assert.ok(channels(p).every(Number.isFinite))
        assert.ok(p.blink>=0&&p.blink<=1)
        assert.ok(p.lift>=0&&p.lift<.54)
        assert.ok(p.stretch>.59&&p.stretch<1.38)
        assert.equal(p.aim,1)
        assert.equal(p.advance,0)
        assert.equal(p.side,0)
        assert.equal(p.scale,1)
      }
    }
    signatures.add(JSON.stringify(signature))
  }
  assert.equal(signatures.size,24)
})

test('The hands follow a continuous path through every handoff and change of expression',()=>{
  for(const {id,lines} of specials)for(const i of seats){
    let previous=channels(pose(id,i,0))
    for(let j=1;j<lines.length*160;j++){
      const current=channels(pose(id,i,j/160))
      for(let k=0;k<current.length;k++){
        const angular=k===10||k===14
        const delta=Math.abs(current[k]-previous[k])
        assert.ok(delta<(angular?.39:.08),id+' / '+i+' / '+j/160+' / '+k)
      }
      previous=current
    }
  }
})

test('The listener responds on every line, in addition to breathing and blinking',()=>{
  const missed:string[]=[]
  for(const {id,lines} of specials)for(const [line,[speaker]] of lines.entries()){
    const turns=Array.from({length:32},(_,n)=>channels(variantPose(id,speaker===1?0:1,line,n/31,99)))
    const ranges=turns[0].map((_,i)=>{
      const values=turns.map(row=>row[i])
      return Math.max(...values)-Math.min(...values)
    })
    if(Math.hypot(...ranges)<.09)missed.push(id+' '+line)
  }
  assert.deepEqual(missed,[])
})

test('The king pulls the beanie by both flaps, and the knight waits out the second clang',()=>{
  const up=pose('postcard-pawn',1,4.19)
  const down=pose('postcard-pawn',1,4.43)
  for(const hand of ['left','right'] as const){
    assert.equal(up[hand].gesture,'fist')
    assert.ok(up[hand].y-down[hand].y>.4)
  }
  assert.equal(pose('postcard-knight',0,4.62).blink,1)
  assert.ok(pose('postcard-knight',0,4.88).blink<.1)
  assert.ok(pose('postcard-knight',1,4.47).stretch<.8)
})

test('The bishop traces three columns twice, and the waltz ends with two taps on a wall',()=>{
  for(const t of [3.18,3.44,3.73,5.21,5.68]){
    assert.equal(pose('postcard-bishop',0,t).left.gesture,'point')
    assert.equal(pose('postcard-bishop',0,t).right.gesture,'fist')
  }
  const retreat=pose('postcard-rook',0,5.385)
  for(const t of [5.25,5.45]){
    const knock=pose('postcard-rook',0,t)
    assert.ok(knock.left.x<retreat.left.x-.1)
    assert.equal(knock.left.gesture,'fist')
  }
})

test('The whisper is a trap. The pawn reveals the trousers only on the jump',()=>{
  assert.ok(pose('postcard-queen',1,4.36).roll>pose('postcard-queen',1,2.37).roll+.25)
  assert.equal(pose('postcard-queen',0,5.21).right.gesture,'fist')
  assert.ok(pose('postcard-queen',1,5.74).lift>.22)
  const pants=pose('postcard-again',0,4.49)
  assert.ok(pants.lift>.285)
  assert.ok(pants.left.y>pose('postcard-again',0,4.12).left.y+.19)
  assert.equal(pants.left.y,pants.right.y)
})

test('A balancing king waits for the bow, and the other king makes three sunsets',()=>{
  for(let j=0;j<416;j++){
    const p=pose('house-king',0,j/100)
    assert.ok(Math.abs(p.pitch)<.001&&Math.abs(p.roll)<.02)
  }
  assert.ok(pose('house-king',0,4.4).pitch>.85)
  assert.equal(pose('house-king',0,4.88).left.gesture,'fist')
  for(const t of [3.18,3.46,3.76])assert.ok(pose('house-rook',0,t).pitch>.48)
  for(const t of [3.31,3.61,3.928])assert.ok(pose('house-rook',0,t).pitch<.03)
})

test('The toys settle, the train pulls both ways, the sneeze is held and the cat curls up',()=>{
  for(const i of seats){
    const sleep=pose('house-swap',i,5.72)
    assert.equal(sleep.blink,1)
    assert.equal(sleep.right.gesture,'fist')
    assert.equal(sleep.left.gesture,'fist')
    assert.ok(pose('house-across',i,2.32).roll*(i?-1:1)>.29)
  }
  assert.equal(pose('house-across',0,3.34).face,'kiss')
  assert.ok(pose('house-across',1,4.14).left.y>pose('house-across',1,5.32).left.y+.2)
  assert.ok(pose('house-long',0,2.51).pitch<-.15)
  assert.ok(pose('house-long',0,2.67).pitch>.25)
  assert.ok(pose('house-long',1,3.86).stretch>1.13)
  assert.ok(pose('house-long',0,4.29).stretch<.77)
  assert.equal(pose('house-standard',0,5.23).face,'kiss')
  assert.ok(pose('house-standard',0,5.81).roll<-.405)
  assert.ok(pose('house-standard',1,5.81).roll>.316)
})

test('Invalid choices return a fresh rest pose, non-finite t seeks to the start',()=>{
  for(const [id,i,line] of [['toString',0,0],['?',0,0],['house-king',0,5],['house-long',3,0],
    ['postcard-pawn',1,.4],['house-standard',1,-1]] as const){
    assert.deepEqual(variantPose(id,i as Seat,line,.37,43),restPose())
  }
  assert.deepEqual(variantPose('house-across',1,2,NaN,43),pose('house-across',1,2))
})
