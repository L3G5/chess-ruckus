import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseSquare} from '../chess'
import {Match} from '../../src/game/match'
import {defaults,type Options} from '../../src/game/options'
import {shortest} from '../../src/art/stage'
import {camera} from './harness'

const options:Options={...defaults(),speed:'normal',style:'medieval',autoZoom:true,antics:true}
function line(moves:number[][]){
  const match=new Match(options)
  for(const [from,to] of moves)match.push(0,{from,to},42)
  return match.turns.at(-1)!
}

const corner={...line([[14,22],[49,41],[5,14],[48,40],[14,56]]),interlude:true,encore:false}
test('Bxa8 leaves the clear side alone and makes room at b8 when watched from Black',()=>{
  assert.equal(corner.result.san,'Bxa8')
  const id=corner.before.board[57]!.id
  for(const style of ['court','festival','medieval','modern'] as const){
    const opts={...options,style}
    const white=camera(opts,corner,0),black=camera(opts,corner,Math.PI)
    assert.equal(white.audience,undefined)
    assert.equal(white.spec.propSide,1)
    assert.deepEqual(black.audience,{id,side:1,square:57})
    assert.equal(black.spec.propSide,-1)
    assert.deepEqual(camera(opts,corner,Math.PI),black)
    assert.equal(camera(opts,corner,Math.PI,false,id).audience,undefined)
    assert.equal(camera(opts,corner,Math.PI,false,undefined,id).audience,undefined)
  }
})

test('only full-size capture close-ups can call on the front row',()=>{
  for(const patch of [{autoZoom:false},{speed:'fast' as const},{speed:'reduced' as const},{antics:false}]){
    const clip=camera({...options,...patch},corner,Math.PI)
    assert.equal(clip.audience,undefined)
    if(patch.speed==='reduced'||patch.antics===false)assert.equal(clip.spec.propSide,undefined)
  }
  assert.equal(camera(options,corner,Math.PI,true).audience,undefined)
  const move=line([[12,28]])
  assert.equal(camera({...options,zoomMoves:true},move,Math.PI).audience,undefined)
})

test('busy captures and en passant stay on the player’s side below 55 degrees',()=>{
  const takes=[
    corner,
    line([[12,28],[48,32],[28,36],[51,35],[36,43]]),
    line([[12,28],[52,36],[6,21],[57,42],[5,33],[48,40],[33,42],[51,42]]),
    line([[12,28],[52,36],[5,26],[57,42],[3,39],[62,45],[39,53]]),
  ]
  assert.notEqual(takes[1].result.move.capture,takes[1].result.move.to)
  for(const turn of takes)for(let i=-16;i<=16;i++){
    const yaw=Math.PI*i/8
    const {audience,angle}=camera(options,turn,yaw)
    assert.ok(angle)
    assert.ok(Math.abs(shortest(angle.yaw-yaw))<=1.15001)
    assert.ok(angle.elevation>=.6&&angle.elevation<=55*Math.PI/180)
    if(audience){
      assert.equal(turn.before.board[audience.square]!.id,audience.id)
      assert.notEqual(turn.result.piece.id,audience.id)
      assert.notEqual(turn.result.captured?.id,audience.id)
    }
  }
})

test('a neighbour can lean out of the way of a prop even when the actors are clear',()=>{
  const festival={...options,style:'festival'} as const
  const doctor=camera(festival,{...corner,interlude:false},Math.PI)
  assert.deepEqual(doctor.audience,{id:'A:b8',square:57,side:1})
  const moves='b1a3 b7b5 a3b5 e7e5 g1f3 d8h4 a2a4 f8a3 b5c7 e8f8 c7a8 h4f2 e1f2 a3b4 f2e3 b4d2 c1d2'
  const bishops=line(moves.split(' ').map(m=>[parseSquare(m.slice(0,2)),parseSquare(m.slice(2))]))
  const gossip=camera(festival,{...bishops,interlude:false,encore:false},0)
  assert.deepEqual(gossip.audience,{id:'A:d1',square:3,side:-1})
})

test('the pawn on f7 leans aside while the microphone follows the first duck',()=>{
  const moves='e2e3 h7h6 g2g4 b7b5 f1b5 b8a6 b5d7 d8d7 c2c4 c8b7 e1e2 a8c8 d2d3 h8h7 c1d2 d7d4 g1h3 d4f4 e3f4 b7h1 f2f3 a6b4 e2e3 b4d3 d2c3 c8d8 c3f6 d3f4 f6g7'
  const bishop=line(moves.split(' ').map(m=>[parseSquare(m.slice(0,2)),parseSquare(m.slice(2))]))
  assert.equal(bishop.result.san,'Bxg7')
  for(const style of ['court','festival'] as const){
    const shot=camera({...options,style},{...bishop,interlude:false,encore:false},Math.PI)
    assert.deepEqual(shot.audience,{id:'A:f7',square:53,side:1})
  }
})
