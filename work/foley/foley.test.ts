import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contactAt, dropAt, moveDuration, promotionAt, reactionDuration, variantCount } from '../choreography/index'
import type { MoveSpec, Role } from '../choreography/index'
import { createPosition } from '../chess/index'
import { companyFor } from '../writers-room/cast'
import { rivals } from '../writers-room/rivals'
import { Foley } from './index'
import type { Cue } from './index'
import { Hz, isVoice } from './instruments'
import { render } from './render'
import { scoreConversation, scoreCue, scoreMove } from './score'
import type { Score } from './score'

// Exercise the same stereo mixer in CI without requiring an audio device.
const offline = {
  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length))
    return { getChannelData: (i: number) => data[i] }
  },
} as unknown as BaseAudioContext

const roles: Role[] = ['p','n','b','r','q','k']
const cues: Cue[] = ['select','place','ui','slap','slap-clap','slap-return','mock','mock-bow','mock-crown','rude','parcel','shuffle','check','mate','win','draw','talk']

function cast() {
  const boards = [createPosition('bughouse'), createPosition('bughouse', 518, 'B')]
  const company = companyFor(boards)
  const parts = new Map<string, Role>()
  for (const { board } of boards) {
    for (const piece of board) if (piece) parts.set(company.get(piece.id)!.name, piece.role)
  }
  return parts
}

function peak(data: Float32Array) {
  return data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
}

function measure(s: Score, pan = 0) {
  const clip = render(offline, s, pan)
  const left = clip.getChannelData(0), right = clip.getChannelData(1)
  const crest = Math.max(peak(left), peak(right))
  const rms = Math.sqrt(left.reduce((sum, l, i) => sum + l * l + right[i] ** 2, 0) / (2 * left.length))
  assert.ok(crest > .045 && crest < .76, 'peak ' + crest)
  // A sustained vowel occupies more of the clip than a single impact,
  // particularly at fast speed. Allow a 3:1 crest factor for voiced clips.
  const ratio = s.hits.some(h => isVoice(h.sound)) ? 3 : 4
  assert.ok(rms > .002 && rms < .045 && crest > rms * ratio, 'RMS ' + rms)
  for (const track of [left, right]) {
    assert.ok(track[0] === 0 && peak(track.subarray(-32)) < .0001)
  }
  return [crest, rms]
}

function levels(measurements: number[][]) {
  const db = (n: number) => (20 * Math.log10(n)).toFixed(1)
  const peaks = measurements.map(m => m[0]), rms = measurements.map(m => m[1])
  return measurements.length + ' clips, peak ' + db(Math.max(...peaks)) +
    ' dBFS, RMS ' + db(Math.min(...rms)) + ' to ' + db(Math.max(...rms)) + ' dBFS'
}

test('render every routine, capture, special and cue at full volume', t => {
  const measurements: number[][] = []
  const play = (s: Score, pan: number) => measurements.push(measure(s, pan))
  for (const fast of [false,true]) for (const seed of [71, 921, -789]) {
    const pan = seed === 71 ? -1 : seed === 921 ? 0 : 1
    const move = (spec: MoveSpec) => play(scoreMove(spec, moveDuration(spec) * (fast ? .55 : 1)), pan)
    for (const role of roles) {
      const spec = { role, seed, distance: 2.4 }
      for (let variant = 0; variant < variantCount(role); variant++) move({ ...spec, variant })
      for (const captured of roles) {
        if (captured !== 'k') {
          move({ ...spec, captured })
          move({ ...spec, captured, encore:true })
          move({ ...spec, captured, encore:true, slow:true })
        }
      }
      move({ ...spec, reduced: true })
      if (role !== 'k') move({ ...spec, special: 'drop' })
      play(scoreCue('talk', role, seed, fast), pan)
    }
    move({ role:'n', seed, distance:2, captured:'q', cheeky:true })
    move({ role:'q', seed, distance:4, captured:'n', cheeky:true })
    move({ role:'k', seed, distance:2, special:'castle' })
    move({ role:'k', seed, distance:1, special:'castle960' })
    move({ role:'k', seed, distance:0, special:'castle960', stationary:'king' })
    move({ role:'k', seed, distance:2, special:'castle960', stationary:'rook' })
    for(const promotion of ['q','n','b','r'] as const) {
      move({ role:'p', seed, distance:1, special:'promotion', promotion })
      move({ role:'p', seed, distance:1.4, special:'promotion', promotion, captured:'r' })
    }
    if(!fast)for(const role of roles)for(const partner of roles)
      play(scoreConversation(role,partner,seed,3750),pan)
    move({ role:'p', seed, distance:1.4, special:'enPassant', captured:'p' })
    for (const cue of cues) play(scoreCue(cue, 'p', seed, fast), pan)
  }
  t.diagnostic(levels(measurements))
})

test('turning off antics preserves physical movement and separately enabled dialogue', () => {
  const spec = { role:'n' as const, seed:7, variant:6, distance:2.24 }
  assert.ok(scoreMove(spec, 822).hits.some(h => h.sound === 'hic'))
  const muted = scoreMove(spec, 822, false)
  assert.ok(muted.hits.every(h => !isVoice(h.sound)))
  assert.ok(muted.hits.some(h => h.sound === 'wood'))
  assert.ok(scoreCue('talk', 'n', 93, false, false).hits.some(h => h.sound === 'hic'))
})

test('a close-up stretches beats without pitching the voice or missing the swing', () => {
  for (const kind of ['slap', 'slap-return', 'mock', 'rude', 'talk'] as const) {
    const normal = scoreCue(kind, 'p', 92, false, true, 1, 'Nell')
    const stretch = kind === 'talk' ? 1.46 : 1.38
    for (const fast of [false, true]) {
      const scale = fast ? .71 : stretch
      const cut = scoreCue(kind, 'p', 92, fast, true, stretch, 'Nell')
      assert.equal(cut.seconds, normal.seconds * scale)
      for (const [i, hit] of cut.hits.entries()) {
        const beat = normal.hits[i]
        assert.equal(hit.attack,beat.attack)
        assert.ok(Math.abs(hit.at - beat.at * scale) < 1e-8)
        assert.equal(hit.rate, beat.rate)
      }
      if (kind === 'slap'||kind==='slap-return') {
        const swing = cut.hits.find(h => h.sound === 'glove')!
        assert.ok(Math.abs(swing.at / cut.seconds - .422) < .001)
        assert.ok(swing.attack && Math.abs(swing.attack*swing.rate-(swing.take?.113:.128))<1e-6)
      }
    }
  }
})

test('all 64 speakers have a distinct rhythm, keep their role and vary the reading', t => {
  const signature = { p: 'yap', n: 'hic', b: 'whisper', r: 'grunt', q: 'aria', k: 'hum' }
  const rhythms = new Set<string>()
  const measurements: number[][] = []
  for (const [name, role] of cast()) {
    const line = (seed: number, fast = false) => scoreCue('talk', role, seed, fast, false, 1, name)
    const first = line(71)
    assert.deepEqual(line(71), first)
    assert.notDeepEqual(first.hits, scoreCue('talk', role, 71).hits, name)
    assert.ok(first.hits.some(h => h.sound === signature[role]), name)
    rhythms.add(JSON.stringify(first.hits.map(h => [h.sound, h.at])))
    for (const [seed, pan] of [[71,-1], [921,0], [-789,1]]) for (const fast of [false, true]) {
      const take = line(seed, fast)
      for (const [i, hit] of take.hits.entries()) {
        const original = first.hits[i]
        assert.equal(hit.sound, original.sound, name)
        assert.ok(Math.abs(hit.at / take.seconds - original.at / first.seconds) < .04, name)
        if (isVoice(hit.sound)) assert.ok(Math.abs(hit.rate / original.rate - 1) < .1, name)
      }
      measurements.push(measure(take, pan))
    }
    assert.notDeepEqual(line(921).hits, first.hits, name)
    if (role === 'p') for (const next of ['n','r','q','b'] as const) {
      const promotion = scoreCue('talk', next, 71, false, true, 1, name)
      assert.deepEqual(promotion.hits[0], first.hits[0])
      assert.equal(promotion.hits.at(-1)!.sound, signature[next])
      measurements.push(measure(promotion))
    }
  }
  assert.equal(rhythms.size, 64)
  t.diagnostic(levels(measurements))
})

test('every Rival carries their live voice onto the correct side of the stage', () => {
  const parts = cast()
  for (const [first, partners] of Object.entries(rivals)) for (const second of Object.keys(partners)) {
    const lead = parts.get(first)!, reply = parts.get(second)!
    const duration = 3750
    const duo = scoreConversation(lead, reply, 27, duration, [first, second])
    const stretch = .36 * duration / reactionDuration('talk')
    const solo = (role: Role, name: string, seed: number, offset: number, beat: number) =>
      scoreCue('talk', role, seed, false, true, stretch, name).hits.map(hit =>
        ({ ...hit, offset, at: hit.at + beat * duo.seconds }))
    assert.deepEqual(duo.hits, [
      ...solo(lead, first, 27, -.36, .082),
      ...solo(reply, second, 27 ^ 0x79dd4, .36, .503),
    ])
    measure(duo)
  }
})

test('unknown speakers use the stock voice and names only affect talk', () => {
  for (const role of roles) {
    for (const kind of cues) {
      const unnamed = scoreCue(kind, role, 13)
      const name = kind === 'talk' ? 'Understudy' : 'Pip'
      assert.deepEqual(scoreCue(kind, role, 13, false, true, 1, name), unnamed)
    }
    assert.deepEqual(scoreCue('talk', role, 13, false, true, 1, 'constructor'), scoreCue('talk', role, 13))
  }
})

test('all 60 duets differ and align at contact even at fast speed', () => {
  const physical:Record<string,[string,number][]>={
    'pn-encore':[['sugarBite',.496],['mittenPull',.592],['soreThumb',.84]],
    'pb-encore':[['windKey',.327],['alarmDome',.514],['alarmDome',.675]],
    'pr-encore':[['jackRise',.396],['gaugeThud',.515],['gaugeThud',.594]],
    'pq-encore':[['canary',.315],['shutter',.5],['lensVacuum',.588],['printFeed',.658]],
    'nn-encore':[['biplane',.126],['strutWhistle',.257],['helmet',.5],['silkChute',.569],['stirrups',.604]],
    'nr-encore':[['hingeFlat',.333],['shoeOnOak',.515],['slamGate',.581],['looseKey',.854]],
    'nb-encore':[['operaHat',.257],['maneSpray',.296],['brimful',.453],['iceCube',.561],['fountain',.621]],
    'nq-encore':[['carrotTop',.181],['redBoot',.368],['fanfare',.572],['carrotSnap',.839]],
    'bn-encore':[['escapement',.212],['tenChime',.407],['eiderdown',.626],['noseFlute',.839]],
    'bb-encore':[['deskBell',.268],['mutedDome',.542],['coilFlight',.58],['deskBell',.874]],
    'br-encore':[['rolledDaily',.207],['paperBonk',.533],['broadsheet',.752],['newsFlash',.864]],
    'bq-encore':[['petalFlip',.219],['snivel',.304],['noseHold',.389],['ahChoo',.514],['petalFlip',.887]],
    'rp-encore':[['drillCall',.246],['rubberHeel',.592],['peaChatter',.739],['peaChirp',.846]],
    'rn-encore':[['ponyReverse',.277],['waltzBass',.395],['conePlop',.428],['waltzStrings',.91]],
    'rr-encore':[['wingSqueal',.332],['looseWing',.5],['foldFlaps',.707],['cartonSits',.795],['wingSqueal',.867]],
    'rb-encore':[['earPop',.226],['pocketPenny',.42],['giantPenny',.585],['coverEar',.866]],
    'rq-encore':[['heelClick',.359],['rugWave',.435],['loneClap',.565],['loneClap',.632],['rugRoll',.695]],
    'qp-encore':[['loneClap',.288],['balcony',.419],['balcony',.507],['crystals',.606],['balcony',.726]],
    'qr-encore':[['towerHeave',.424],['mopSwish',.487],['mopSwish',.577],['soapSkid',.787],['popCuff',.91]],
    'qb-encore':[['cutRail',.247],['peep',.365],['cutRail',.487],['cutRail',.623],['swoon',.688],['peep',.73]],
    'qq-encore':[['frameChime',.168],['whiskers',.457],['sneezePuff',.517],['waxFlick',.625],['whiskers',.911]],
    'kp-encore':[['airPump',.252],['rankPin',.465],['valvePop',.526],['airSquawk',.657],['airPump',.903]],
    'kn-encore':[['sleeveSnap',.155],['toothPop',.279],['royalCuff',.408],['royalCuff',.628],['tinkly',.858]],
    'kb-encore':[['deskFeet',.313],['hideHum',.451],['eyePop',.498],['velvetZip',.641],['deskFeet',.795],['eyePop',.873]],
    'kq-encore':[['royalCopper',.251],['concertKey',.382],['purseString',.481],['fallboard',.596],['sleepyPurr',.868]],
    'np-encore':[['crossWands',.404],['launchPad',.561],['knuckle',.847]],
    'qn-encore':[['atomizer',.317],['noseful',.5],['petals',.708]],
    'bp-encore':[['tautLine',.474],['wetFin',.618]],
    'kr-encore':[['storey',.459],['liftChime',.522],['roundDoor',.698]],
    pq:[['foamHand',.49],['velvetSeat',.621]],bp:[['micSlide',.487],['micTile',.699]],
    qp:[['petals',.432],['quickHeart',.596],['wood',.682]],
    pp:[['highFive',.5],['cork',.552]],kp:[['glove',.547],['crownSlip',.711]],rp:[['timeClock',.459],['inkPop',.605]],
    kb:[['pickleJar',.475],['sealingPing',.545]],kn:[['feltStep',.371],['heave',.508]],
    kr:[['blindRoll',.319],['blindSpring',.631]],
    bq:[['micSwitch',.478],['micCover',.575]],rn:[['ruleSnap',.475],['ruleSnap',.604]],
    rb:[['hushBlast',.457],['hushBlast',.574]],rq:[['seatSpring',.565],['velvetSeat',.633]],
    qb:[['concertA',.493],['clericTwang',.509]],qr:[['balconyCreak',.474],['galleryDrop',.686]],
    pn:[['cabTurn',.515],['toot',.565]],nb:[['haloClasp',.52],['haloClasp',.558]],
    bb:[['broadcast',.478],['hornStop',.558]],br:[['gasp',.492],['stethoPop',.573]],
    rr:[['floorFalls',.5],['levelBubble',.556]],qq:[['glint',.497],['footlight',.557]],
  }
  const exchanges = new Set<string>()
  for (const role of roles) {
    for (const captured of roles) for (const encore of [false,true]) {
      if (captured === 'k') continue
      const spec = { role, captured, distance: 2, seed: 8, encore }
      const { hits } = scoreMove(spec, 453)
      const key=role+captured+(encore?'-encore':'')
      if (role === 'n' && captured === 'n' && !encore) {
        const taps = hits.filter(h => h.at > .4 * .453 && h.at < .6 * .453)
        assert.deepEqual(taps.map(h => [h.sound, h.at]), [['glass', .468 * .453], ['glass', .525 * .453]])
      } else if(!encore&&role==='k'&&captured==='q'){
        assert.ok(hits.some(h=>h.sound==='nib'&&h.at===.485*.453))
        assert.ok(hits.some(h=>h.sound==='cardFlip'&&h.at===.545*.453))
      } else if(!encore&&role==='n'&&captured==='p'){
        assert.ok(hits.some(h=>h.sound==='buckle'&&h.at===.512*.453))
      } else if(encore&&role==='p'&&captured==='p'){
        assert.ok(hits.some(h=>h.sound==='payslip'&&h.at===.605*.453))
        assert.ok(hits.some(h=>h.sound==='pebble'&&h.at===.648*.453))
        assert.ok(!hits.some(h=>h.sound==='knock'))
      } else if(physical[key]){
        for(const [sound,t] of physical[key]){
          assert.ok(hits.some(h=>h.sound===sound&&h.at===t*.453),sound)
        }
      } else {
        const marks:Record<string,string>={pb:'crease',qn:'heel',nr:'carousel',nq:'cabTurn',bn:'fright'}
        const contact=encore?'knock':marks[role+captured]??'knock'
        assert.ok(hits.some(h => h.sound === contact && h.at === contactAt * .453))
      }
      exchanges.add(JSON.stringify(hits.slice(1,3).map(h => [h.sound,h.at,h.rate])))
    }
  }
  assert.equal(exchanges.size, 60)
  const pawn = { role:'p' as const, distance:1, seed:8 }
  assert.ok(scoreMove({ ...pawn, special:'drop' }, 1000).hits.some(h => h.at === dropAt))
  assert.ok(scoreMove({ ...pawn, special:'promotion' }, 1000).hits.some(h => h.at === promotionAt))
})

test('missed swing leaves an audible gap, pan mirrors, seeds repeat and vary', () => {
  const score = scoreCue('slap', 'p', 482)
  const left = render(offline, score, -1).getChannelData(0)
  const right = render(offline, score, 1).getChannelData(0)
  assert.ok(peak(left) > peak(right) * 1.5)
  assert.ok(peak(left.subarray(Hz * .9, Hz * 1.18)) < .0001)
  assert.ok(peak(left.subarray(Hz * 1.2)) > .03)
  assert.deepEqual(scoreCue('slap','p',482), score)
  assert.notDeepEqual(scoreCue('slap','p',483), score)
})

test('headless, locked, muted, disposed and unavailable audio all leave play alone', () => {
  const foley = new Foley()
  for (const volume of [1, 0, Number.NaN, 1]) {
    foley.configure(true, volume)
    foley.unlock()
    foley.cue('parcel')
    foley.move({ role:'n', distance:2, seed:2 }, 800)
    foley.stop()
  }
  foley.dispose()
  foley.unlock()
  foley.dispose()
})
