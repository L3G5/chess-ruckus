import assert from 'node:assert/strict'
import test from 'node:test'
import type { Mesh } from 'three'
import { appearance } from '../../src/art/player'
import { portraitIndex, recastPhotos } from '../../src/ui/portraits'
import { createPosition, fromFen, play, transfer, type Piece } from '../chess'
import { personalLine } from '../foley/speech'
import { portrait } from '../portraits'
import { likeness } from '../portraits/likeness'
import { fitting } from '../wardrobe/cut'
import { Director } from '../writers-room'
import { companyFor } from '../writers-room/cast'

const eras = ['medieval', 'modern'] as const
const boards = [createPosition('bughouse'), createPosition('bughouse', 518, 'B')]
const company = companyFor(boards)
const cast = boards.flatMap(b => b.board.filter((p): p is Piece => !!p))
const named = (name: string) => cast.find(p => company.get(p.id)!.name === name)!

test('named profiles, bodies and faces agree on both boards and in both eras', () => {
  const cues = {
    Nell:true, Lou:false, Dot:true, Len:false, Rita:true, Hush:false, Velvet:true,
    Bo:false, Mae:true, Una:true, Jem:false, Julep:true, Inky:false, Fern:true,
    Dom:false, Zed:false, Vesper:false, Lena:true, Hal:false, Fay:true, Val:true,
    Ace:false, Pedro:false, Dolly:true, Pearl:true, Clem:false, Encore:true,
  }
  assert.equal(new Set(cast.map(p => appearance(p,'modern').seed)).size,64)
  for (const era of eras) {
    const director = new Director(boards, () => 0, era)
    for (const piece of cast) {
      const {name} = director.actor(piece)
      assert.ok(personalLine(piece.role,name), name)
      const person = appearance(piece,era)
      if (Object.hasOwn(cues,name)) assert.equal(person.feminine, cues[name as keyof typeof cues], name)
      const face = likeness(person), body = fitting(person)
      assert.equal(body.feminine,face.f,name)
      assert.equal(body.role,face.role,name)
      assert.equal(person.feminine,appearance(piece,'modern').feminine,name)
      if (face.f) assert.equal(face.moustache || face.beard || face.stubble,false,name)
    }
  }
})

test('all 960 lineups retain the performer, portrait, wardrobe and photo through a preview', () => {
  const home = createPosition()
  const photos = new Map([...company].map(([id,p])=>[id,p.name]))
  const original = new Map(cast.map(p=>[company.get(p.id)!.name,p]))
  for (let i=0;i<960;i++) {
    const draft = createPosition('chess960',i)
    const actors = companyFor(draft)
    const moved = recastPhotos(photos,home,draft)
    for (const p of draft.board) if (p) {
      const name = actors.get(p.id)!.name
      const before = original.get(name)!
      const a = appearance(p,'modern'), b = appearance(before,'modern')
      assert.equal(a.seed,b.seed,name)
      assert.equal(a.feminine,b.feminine,name)
      assert.equal(portraitIndex(p),portraitIndex(before),name)
      assert.equal(moved.get(p.id),name)
    }
    assert.deepEqual(recastPhotos(moved,draft,home),photos)
  }
})

test('a capture on A and drop on B preserve Mae when another piece occupies her original file', () => {
  const after = play(boards[0],{from:12,to:28}).position
  const reply = play(after,{from:53,to:37}).position
  const taken = play(reply,{from:28,to:37}).captured!
  const second = play(boards[1],{from:12,to:28}).position
  const reserve = transfer(second,taken)
  const dropped = play(reserve,{from:null,to:44,drop:'p',dropId:taken.id}).position.board[44]!
  assert.deepEqual(appearance(dropped,'modern'),appearance(named('Mae'),'modern'))
  assert.notEqual(appearance(dropped,'modern').seed,appearance(named('Ace'),'modern').seed)
  assert.notEqual(appearance(dropped,'modern').feminine,appearance(named('Ace'),'modern').feminine)
})

function features(person: ReturnType<typeof appearance>) {
  // Hair is fitted to headwear. Exclude styling and the sampling functions.
  const {role,hat,bun,crown,cross,faceZ,tint,...traits} = likeness(person)
  return traits
}

test('every pawn keeps their face and opens in their own voice after any promotion', () => {
  for (const era of eras) for (const piece of cast.filter(p=>p.role==='p')) {
    const name = company.get(piece.id)!.name
    const before = appearance(piece,era)
    const traits = features(before)
    for (const role of ['n','b','r','q'] as const) {
      const actor = appearance({...piece,role,promoted:true},era)
      const face = likeness(actor)
      assert.equal(actor.seed,before.seed,name)
      assert.equal(fitting(actor).role,role)
      assert.equal(face.role,role)
      assert.deepEqual(features(actor),traits,name)
      assert.deepEqual(personalLine(role,name)?.[0],personalLine('p',name)![0],name)
    }
  }
})

test('a promotion, recapture, delivery and re-entry keep Bo in both sets', () => {
  const pos = fromFen('8/8/8/8/8/7k/4p3/K4R2 b - - 0 1','bughouse')
  pos.board[12] = named('Bo')
  const director = new Director(boards)
  for (const promotion of ['q','n','b','r'] as const) {
    const promoted = play(pos,{from:12,to:4,promotion}).position
    const taken = play(promoted,{from:5,to:4}).captured!
    assert.equal(director.actor(taken).name,'Bo')
    const other = play(boards[1],{from:12,to:28}).position
    const reserve = transfer(other,taken)
    const pawn = play(reserve,{from:null,to:39,drop:'p',dropId:taken.id}).position.board[39]!
    for (const era of eras) assert.deepEqual(appearance(pawn,era),appearance(named('Bo'),era))
  }
})

test('a promoted pawn and a native rook with matching seeds use separate shared head molds', () => {
  for (const era of eras) {
    const actor = appearance(named('Brick'),era)
    const visitor = {...actor,piece:{...actor.piece,promoted:true}}
    const heads = [actor,visitor,actor,visitor].map(portrait)
    const meshes = heads.map(head=>(head.root.children[0] as Mesh).geometry)
    assert.notEqual(meshes[0],meshes[1])
    assert.equal(meshes[0],meshes[2])
    assert.equal(meshes[1],meshes[3])
    for (const p of heads) p.dispose?.()
  }
})
