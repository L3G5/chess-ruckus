import assert from 'node:assert/strict'
import test from 'node:test'
import {actionTime,moveDuration,type MoveSpec,type Role} from '../choreography'
import {Hz,sample,type Sound} from '../foley/instruments'
import {scoreMove} from '../foley/score'
import {stereo,levels} from '../ru-finale-foley/mix'
import {pairSounds} from './props'

type Mark=readonly [Sound,number]
const marks:Record<string,readonly Mark[]>={
  'pn-encore':[['glove',.188],['noseful',.245],['glint',.335],['sugarBite',.496],['mittenPull',.592],['cork',.618],['soreThumb',.84]],
  'pb-encore':[['latch',.213],['windKey',.327],['windKey',.462],['alarmDome',.514],['launchPad',.545],['air',.594],['alarmDome',.675],['clapper',.708],['clapper',.779],['micSwitch',.853]],
  'pr-encore':[['micSlide',.144],['ruleSnap',.218],['velvetSeat',.288],['jackRise',.396],['latch',.451],['jackRise',.514],['gaugeThud',.515],['ruleJoint',.557],['gaugeThud',.594],['ruleSnap',.656],['micSwitch',.853]],
  'pq-encore':[['bellows',.22],['canary',.315],['glint',.441],['shutter',.5],['lensVacuum',.588],['cork',.631],['printFeed',.658],['paper',.736],['glint',.857]],
  'nn-encore':[['biplane',.126],['strutWhistle',.257],['biplane',.365],['seatSpring',.404],['helmet',.5],['latch',.544],['silkChute',.569],['stirrups',.604],['glove',.843]],
  'nr-encore':[['jackRise',.243],['hingeFlat',.333],['hingeFlat',.431],['wind',.461],['shoeOnOak',.515],['slamGate',.581],['looseKey',.659],['floorFalls',.667],['looseKey',.854]],
  'nb-encore':[['glove',.187],['operaHat',.257],['maneSpray',.296],['maneSpray',.378],['brimful',.453],['air',.477],['iceCube',.561],['micSwitch',.598],['fountain',.621],['iceCube',.847]],
  'nq-encore':[['carrotTop',.181],['air',.218],['glove',.318],['redBoot',.368],['redBoot',.444],['redBoot',.5],['fanfare',.572],['redBoot',.63],['carrotTop',.774],['carrotSnap',.839]],
  'bn-encore':[['glove',.155],['escapement',.212],['escapement',.311],['tenChime',.407],['noseFlute',.473],['air',.533],['eiderdown',.626],['fringe',.707],['eiderdown',.795],['noseFlute',.839]],
  'bb-encore':[['capRattle',.207],['deskBell',.268],['deskBell',.395],['fringe',.457],['mutedDome',.542],['coilFlight',.58],['capRattle',.624],['air',.702],['capRattle',.795],['deskBell',.874]],
  'br-encore':[['rolledDaily',.207],['wool',.326],['rolledDaily',.398],['liftoff',.417],['paperBonk',.533],['air',.612],['paperBonk',.672],['broadsheet',.752],['newsFlash',.864]],
  'bq-encore':[['petalFlip',.219],['snivel',.304],['noseHold',.389],['air',.448],['snivel',.49],['ahChoo',.514],['air',.541],['glass',.611],['petalFlip',.69],['glove',.795],['snivel',.846],['petalFlip',.887]],
  'rp-encore':[['drillCall',.246],['rubberHeel',.368],['drillCall',.421],['glove',.509],['rubberHeel',.592],['air',.61],['latch',.719],['peaChatter',.739],['rubberHeel',.795],['peaChirp',.846],['rubberHeel',.924]],
  'rn-encore':[['conePlop',.243],['ponyReverse',.277],['ponyReverse',.357],['waltzBass',.395],['conePlop',.428],['waltzStrings',.487],['air',.542],['waltzStrings',.609],['waltzBass',.721],['air',.746],['waltzStrings',.795],['conePlop',.795],['waltzStrings',.91]],
  'rr-encore':[['looseWing',.246],['wingSqueal',.332],['wingSqueal',.435],['looseWing',.5],['paperCavity',.576],['paperCavity',.624],['air',.657],['foldFlaps',.707],['cartonSits',.795],['wingSqueal',.867]],
  'rb-encore':[['earPop',.226],['pocketPenny',.332],['pocketPenny',.376],['pocketPenny',.42],['glove',.458],['earPop',.466],['coinGrow',.536],['giantPenny',.585],['felt',.607],['air',.658],['pocketPenny',.795],['coverEar',.837],['coverEar',.866]],
  'rq-encore':[['fringe',.164],['velvetDrop',.227],['rugRoll',.304],['heelClick',.359],['rugWave',.435],['air',.488],['earPop',.517],['loneClap',.565],['loneClap',.632],['rugRoll',.695],['velvetDrop',.729],['fringe',.883]],
  'qp-encore':[['fringe',.204],['loneClap',.288],['balcony',.419],['balcony',.507],['primaries',.562],['crystals',.606],['balcony',.726],['primaries',.766],['fringe',.864]],
  'qr-encore':[['popCuff',.232],['felt',.315],['towerHeave',.424],['mopSwish',.487],['mopSwish',.532],['mopSwish',.577],['suds',.598],['air',.652],['suds',.72],['soapSkid',.787],['popCuff',.91]],
  'qb-encore':[['projector',.155],['cutRail',.247],['swoon',.332],['peep',.365],['air',.411],['cutRail',.487],['swoon',.515],['peep',.532],['glove',.578],['cutRail',.623],['swoon',.688],['peep',.73],['fringe',.778],['projector',.848]],
  'qq-encore':[['frameChime',.168],['copyNote',.216],['copyNote',.216],['copyNote',.329],['copyNote',.329],['copyNote',.404],['whiskers',.457],['sneezePuff',.517],['air',.571],['waxFlick',.625],['frameChime',.704],['fringe',.778],['whiskers',.911]],
  'kp-encore':[['pumpShoe',.163],['airPump',.252],['airPump',.352],['airPump',.431],['rankPin',.465],['valvePop',.526],['airSquawk',.583],['airSquawk',.657],['airSquawk',.723],['feltStep',.795],['airPump',.903]],
  'kn-encore':[['sleeveSnap',.155],['toothPop',.279],['air',.337],['royalCuff',.408],['sleeveSnap',.478],['toothPop',.519],['air',.573],['royalCuff',.628],['fringe',.709],['tinkly',.858],['tinkly',.916]],
  'kb-encore':[['glove',.155],['eyePop',.19],['eyePop',.244],['deskFeet',.313],['velvetZip',.352],['deskFeet',.393],['hideHum',.451],['eyePop',.498],['glove',.539],['eyePop',.593],['velvetZip',.641],['air',.694],['deskFeet',.795],['velvetZip',.868],['eyePop',.873]],
  'kq-encore':[['deskFeet',.163],['latch',.207],['royalCopper',.251],['glove',.343],['concertKey',.382],['purseString',.481],['royalCopper',.551],['fallboard',.596],['fringe',.667],['sleepyPurr',.868]],
  'np-encore':[['micSwitch',.158],['glove',.291],['crossWands',.404],['wind',.499],['velvetSeat',.541],['launchPad',.561],['launchPad',.646],['knuckle',.847]],
  'qn-encore':[['glass',.171],['atomizer',.317],['noseful',.347],['levelBubble',.389],['atomizer',.439],['noseful',.5],['petals',.535],['feltStep',.58],['feltStep',.655],['petals',.708]],
  'bp-encore':[['air',.244],['latch',.394],['tautLine',.474],['wetFin',.537],['wetFin',.618],['glove',.712],['string',.843]],
  'kr-encore':[['glove',.292],['fringe',.353],['feltStep',.39],['storey',.459],['storey',.522],['liftChime',.522],['air',.591],['roundDoor',.698],['string',.862]],
  bq:[['micSwitch',.225],['fringe',.332],['glove',.414],['ruleJoint',.45],['micSwitch',.478],['micCover',.575],['wool',.672]],
  rn:[['ruleJoint',.209],['ruleSnap',.278],['glove',.388],['ruleJoint',.435],['ruleSnap',.475],['ruleSnap',.604],['ruleSnap',.706]],
  qr:[['fringe',.265],['silkSnap',.442],['balconyCreak',.474],['silkSnap',.609],['galleryDrop',.686]],
  qb:[['glint',.212],['concertA',.355],['clericTwang',.371],['concertA',.493],['clericTwang',.509],['glove',.557],['wool',.65]],
  rq:[['seatSpring',.278],['fringe',.493],['seatSpring',.565],['velvetSeat',.633],['seatSpring',.746]],
  rb:[['gasp',.354],['hushBlast',.457],['hushBlast',.574],['glove',.626],['hushBlast',.708]],
  kb:[['pickleJar',.252],['secret',.378],['pickleJar',.475],['lidTwist',.492],['sealingPing',.545],['lidTwist',.564],['glove',.66]],
  kr:[['micSwitch',.222],['blindRoll',.319],['plinth',.33],['glint',.37],['micSwitch',.604],['blindSpring',.631],['fringe',.725]],
  kn:[['leather',.202],['feltStep',.371],['buckleDown',.427],['grunt',.465],['heave',.508],['air',.62]],
  kp:[['feltStep',.258],['feltStep',.375],['pleats',.487],['glove',.547],['crownSlip',.547],['glove',.638],['crownSlip',.711]],
  rp:[['paper',.232],['fringe',.362],['timeClock',.459],['wetInk',.5],['buckleDown',.569],['inkPop',.605],['feltStep',.664]],
  pp:[['glove',.305],['air',.445],['highFive',.5],['cork',.552],['fright',.638],['glove',.736]],
  pq:[['fringe',.193],['fringe',.305],['wool',.305],['pleats',.411],['foamHand',.49],['air',.554],['velvetSeat',.621],['air',.69]],
  bp:[['micSwitch',.234],['micSlide',.354],['pleats',.434],['micSlide',.487],['fright',.548],['micSlide',.584],['wool',.663],['micTile',.699]],
  qp:[['fringe',.185],['ribbon',.39],['petals',.432],['petals',.522],['quickHeart',.596],['wood',.682],['wood',.71]],
  nn:[['buckle',.162],['leather',.294],['air',.363],['glass',.468],['glass',.525],['lastSip',.602],['hic',.698]],
  pn:[['leather',.155],['indicator',.245],['indicator',.305],['leather',.415],['cabTurn',.515],['toot',.565],['freewheel',.642]],
  nb:[['glint',.186],['wool',.337],['twirl',.445],['haloClasp',.52],['haloClasp',.558],['glint',.625]],
  bb:[['secret',.312],['earPop',.389],['broadcast',.478],['broadcast',.523],['hornStop',.558],['glove',.664],['glove',.827]],
  br:[['glove',.298],['tenant',.342],['tenant',.423],['gasp',.492],['stethoPop',.573],['polish',.705],['polish',.759]],
  qq:[['footlight',.134],['glove',.316],['fringe',.417],['glint',.497],['footlight',.557],['exitChime',.562],['silkSnap',.646]],
  rr:[['brassReply',.275],['bolt',.373],['levelBubble',.407],['floorFalls',.5],['levelBubble',.556],['floorFalls',.663]],
  pb:[['crease',.215],['crease',.26],['crease',.302],['pagesShut',.414],['crease',.5],['pagesShut',.617],['ribbon',.69]],
  np:[['buckle',.236],['glove',.337],['leather',.365],['leather',.472],['buckle',.512]],
  nr:[['latch',.279],['carousel',.412],['carousel',.461],['carousel',.5],['latch',.545],['latch',.644]],
  nq:[['glove',.33],['cabHorn',.388],['cabTurn',.5]],
  bn:[['hic',.216],['fright',.5],['air',.632],['hic',.833],['lipTap',.875]],
  pr:[['knuckle',.293],['knock',.5],['gatePin',.536]],
  qn:[['tango',.32],['tango',.4],['heel',.5],['hic',.578]],
  kq:[['nib',.377],['nib',.416],['nib',.449],['nib',.485],['cardFlip',.545],['gasp',.597],['air',.74]],
}
function spec(key:string,seed:number):MoveSpec{
  return {role:key[0] as Role,captured:key[1] as Role,encore:key.endsWith('-encore'),distance:key==='pr'?Math.SQRT2:2,seed}
}

function attack(signal:Float32Array){
  const width=Hz*.01
  let best=0,sum=0,frame=0
  for(const [i,value] of signal.entries()){
    sum+=value*value
    if(i>=width)sum-=signal[i-width]**2
    if(sum>best){best=sum;frame=i}
  }
  return (frame-width/2)/Hz
}

test('physical contacts peak on the gesture even when the clock stretches',()=>{
  const peaks=new Map<Float32Array,number>()
  for(const [key,expected] of Object.entries(marks))for(const seed of [0,1,11,42,43,200])for(const slow of [true,false]){
    const cue={...spec(key,seed),slow}
    const original=moveDuration(cue)
    for(const ms of [original*.55,original,original*1.35,4700]){
      const s=scoreMove(cue,ms)
      let from=0
      for(const [name,time] of expected){
        const i=s.hits.findIndex((h,i)=>i>=from&&h.sound===name)
        assert.ok(i>=0,name)
        const hit=s.hits[i]
        const data=sample(name,hit.take)
        if(!peaks.has(data))peaks.set(data,attack(data))
        const at=hit.at-(hit.attack??0)+peaks.get(data)!/hit.rate
        assert.ok(Math.abs(actionTime(at*1000/ms,slow)-time)<.006,name+' '+time)
        from=i+1
      }
      assert.equal(s.hits.some(h=>h.sound==='knock'&&h.at<s.seconds*.75),key==='pr')
      if(key==='qq-encore'){
        const tones=s.hits.filter(h=>h.sound==='copyNote')
        assert.equal(tones.length,5)
        for(const i of [0,2]){
          assert.notEqual(tones[i].offset,0)
          assert.deepEqual(tones[i],{...tones[i+1],offset:-tones[i+1].offset})
        }
        assert.equal(tones[4].offset,tones[0].offset)
      }
      if(key==='bn'){
        const [a,b]=s.hits.filter(h=>h.sound==='hic')
        assert.deepEqual([a.take,a.rate,a.attack,a.offset],[b.take,b.rate,b.attack,-b.offset])
      }
      assert.equal(s.hits.some(h=>h.sound==='knock'&&h.at===.451*s.seconds),false)
      assert.equal(scoreMove(cue,ms,false).hits.some(h=>h.sound in pairSounds),false)
    }
  }
})

test('a deep fall has one extra landing, and no wooden impact interrupts a signature',()=>{
  const rook=spec('pr',42)
  const floor=(x:MoveSpec)=>scoreMove(x,1000).hits.filter(h=>h.sound==='wood'&&h.at<.75).map(h=>h.at)
  assert.deepEqual(floor(rook),[.667])
  assert.deepEqual(floor({...rook,crowded:true}),[])
  assert.deepEqual(floor({...rook,special:'promotion',promotion:'q'}),[])
  assert.deepEqual(floor(spec('kq',43)),[])
  const rapid=scoreMove({...spec('pb',42),special:'promotion',promotion:'q'},1350)
  assert.equal(rapid.hits.filter(h=>h.sound==='pagesShut').length,2)
  assert.ok(rapid.hits.find(h=>h.sound==='ribbon')!.at < rapid.seconds*.69)
  assert.ok(rapid.hits.some(h=>h.sound==='string'&&h.at>=rapid.seconds*.78))
  const driver=scoreMove({...spec('pn',42),special:'promotion',promotion:'n'},1000)
  assert.ok(driver.hits.some(h=>h.sound==='toot'&&h.at===.565))
  assert.ok(driver.hits.some(h=>h.sound==='freewheel'&&Math.abs(h.at-.6295)<1e-5))
  for(const kind of Object.keys(pairSounds) as Sound[]){
    const a=sample(kind,0),b=sample(kind,1)
    assert.notDeepEqual(a,b)
    assert.equal(a,sample(kind,2))
    assert.ok(a.length<=Hz*.24)
    assert.ok(!a[0]&&!a.at(-1)&&!b[0]&&!b.at(-1))
  }
})

test('mix complete first, faster and longer versions with both seed families and stereo positions',t=>{
  let peak=0,quietest=1,loudest=0,n=0
  for(const key of Object.keys(marks))for(const seed of [0,11,42,43]){
    for(const speed of ['fast','normal','slow','dialogue']){
      const cue={...spec(key,seed),slow:['slow','dialogue'].includes(speed)}
      const ms=speed==='dialogue'?4200:moveDuration(cue)*(speed==='fast'?.55:1)
      for(const pan of [-.9,0,.9]){
        const m=levels(stereo(scoreMove(cue,ms),pan),ms)
        peak=Math.max(peak,m.peak)
        quietest=Math.min(quietest,m.rms)
        loudest=Math.max(loudest,m.rms)
        n++
      }
    }
  }
  t.diagnostic(JSON.stringify({n,peak,quietest,loudest}))
  assert.ok(peak<.75&&quietest>.005&&loudest<.085)
})

test('the payslip and the queue have their own contacts, even when the second line stretches a capture',()=>{
  const readings:[Partial<MoveSpec>,Mark[]][]=[
    [{encore:true},[['fist',.232],['fist',.361],['payslip',.456],['watchTick',.467],
      ['payslip',.536],['payslip',.605],['pebble',.648],['paper',.795],['payslip',.89]]],
    [{interlude:true},[['stanchion',.112],['stanchion',.123],['watchTick',.162],['watchTick',.21],
      ['glove',.28],['felt',.418],['air',.503],['velvetRope',.565],['wool',.619]]],
  ]
  const centres=new Map<Float32Array,number>()
  for(const [part,contacts] of readings)for(const seed of [0,1,11,42,43,86]){
    const base={...spec('pp',seed),...part,distance:Math.SQRT2}
    for(const slow of [true,false])for(const ms of [453,1100,2740,4700]){
      const cue={...base,slow},s=scoreMove(cue,ms)
      assert.equal(s.hits[0].sound,'felt')
      assert.equal(s.hits.at(-1)!.sound,'wood')
      assert.equal(s.hits.length,contacts.length+2)
      for(const [i,[sound,time]] of contacts.entries()){
        const h=s.hits[i+1],data=sample(sound,h.take)
        assert.equal(h.sound,sound)
        if(!centres.has(data))centres.set(data,attack(data))
        const at=h.at-(h.attack??0)+centres.get(data)!/h.rate
        assert.ok(Math.abs(actionTime(at*1000/ms,slow)-time)<.006,sound+' '+time)
      }
      const mix=levels(stereo(s,.83),ms)
      assert.ok(mix.peak<.75&&mix.rms>.005&&mix.rms<.085)
    }
    for(const override of [{special:'enPassant'} as const,{reduced:true}]){
      const plain=scoreMove({...base,...override},1000)
      assert.ok(!plain.hits.some(h=>h.sound in pairSounds))
    }
  }
})

test('the drawbridge really does creak in B flat, including the two seeded takes',()=>{
  const note=440*2**(-11/12)
  for(const take of [0,1]){
    const waveform=sample('hingeFlat',take)
    const power=(pitch:number)=>{
      let sine=0,cosine=0
      for(const [i,v] of waveform.entries()){
        const phase=i*Math.PI*2*pitch/Hz
        sine+=v*Math.sin(phase)
        cosine+=v*Math.cos(phase)
      }
      return sine*sine+cosine*cosine
    }
    assert.ok(power(note)>10*Math.max(power(220),power(440*2**(-10/12))))
  }
  for(let i=0;i<16;i++){
    const hits=scoreMove(spec('nr-encore',i),3700).hits.filter(h=>h.sound==='hingeFlat')
    assert.deepEqual(hits.map(h=>h.rate),[1,1])
  }
})

test('the reversing signal in A cues the two bars of the parking waltz in every take',()=>{
  for(let seed=0;seed<32;seed++){
    const hits=scoreMove(spec('rn-encore',seed),3700).hits
    const beep=hits.filter(h=>h.sound==='ponyReverse').map(h=>h.rate)
    assert.deepEqual(beep,[1,1])
    const notes=hits.filter(h=>h.sound.startsWith('waltz'))
    assert.deepEqual(notes.map(h=>h.rate),[1.4983,.74915,1.4983,1,1,2])
    const rate=(start:number)=>notes[start+2].at-notes[start].at
    assert.ok(rate(0)>rate(3))
  }
})

test('the airborne spectator makes contact with the right scenery in each cast',()=>{
  const sounds=['crystals','shutter','doubleDoor','slamGate']
  const lamp:Mark[]=[['crystals',.606]]
  const scripts={
    court:lamp,festival:lamp,
    modern:[['shutter',.616]],
    medieval:[['doubleDoor',.633],['slamGate',.667]],
  } as const
  for(const style of Object.keys(scripts) as (keyof typeof scripts)[]){
    for(const seed of [1,21,87,555])for(const slow of [true,false]){
      const move={...spec('qp-encore',seed),style,slow}
      const duration=moveDuration(move)*(slow?1:.55)
      const track=scoreMove(move,duration)
      const hits=track.hits.filter(h=>sounds.includes(h.sound))
      const script=scripts[style]
      assert.deepEqual(hits.map(h=>h.sound),script.map(([name])=>name))
      for(const [i,h] of hits.entries()){
        const arrival=h.at-(h.attack??0)+attack(sample(h.sound,h.take))/h.rate
        assert.ok(Math.abs(actionTime(arrival/track.seconds,slow)-script[i][1])<.006,style)
      }
      assert.ok(!scoreMove(move,duration,false).hits.some(h=>sounds.includes(h.sound)))
    }
  }
})
