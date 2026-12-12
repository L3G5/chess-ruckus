import type { Show } from './actor'

export const modern={
  Pip:[
    ['offer','peek',a=>{
      a.spread(.42); a.rock(.68,.346)
      a.far(a.step(.713),.024,.419,.053,.29,'fist')
      a.tilt(.112*a.hit(1.36)); a.blink(1.391)
    }],
    ['lean','tease',a=>{a.rock(.735,.346); a.nod(1.36)}],
    ['peek','wait',a=>{
      a.far(1-a.step(.571),.024,.419,.053,.29,'fist')
      a.tilt(-.119*a.hit(.31)); a.offer(.52,false); a.see(.619,-.591,.278)
    }],
  ],
  Nell:[
    ['count','fold',a=>{a.tap(.42); a.blink(.47); a.see(1.386,.614,.19)}],
    ['squint','quiz',a=>{a.nod(.491); a.tap(1.36,true)}],
    ['count','aside',a=>{a.see(.313,.433,.34); a.tap(.52,true); a.blink(.575)}],
  ],
  Lou:[
    ['star','duck',a=>{a.wind(.42); a.startle(1.29,.71); a.rise(-.156*a.step(1.385))}],
    ['squint','wait',a=>{a.scan(.48,.721,.323); a.wave(1.35,1)}],
    ['small','star',a=>{a.see(.33,.026,-.207); a.hop(.52,.073); a.bow(.687,.19)}],
  ],
  Dot:[
    ['wave','gasp',a=>{a.wave(.42,1); a.blink(1.385); a.see(1.512,-.716,.11)}],
    ['stare','count',a=>{a.startle(.471,.824); a.grip(1.36); a.grip(1.462,true)}],
    ['wave','call',a=>{a.wave(.416,2); a.see(.548,-.612,-.123); a.near(a.step(.71),-.094,.248,.159,.795,'point')}],
  ],
  Len:[
    ['count','sky',a=>{a.tap(.42); a.tap(.68,true); a.see(1.519,.426,-.394,.437)}],
    ['lean','pillow',a=>{a.see(.739,.54,.283); a.wind(1.36); a.face('shock',a.hit(1.355,.27))}],
    ['ear','count',a=>{a.listen(.32); a.tap(.52); a.blink(.671); a.face('smile',a.step(.61))}],
  ],
  Kit:[
    ['whisper','squint',a=>{a.write(.42); a.face('smile',a.hold(.53,1.09)); a.startle(1.42,.754)}],
    ['lean','tease',a=>{a.see(.628,.49,.253); a.offer(1.36); a.nod(1.473)}],
    ['hunt','scold',a=>{a.scan(.29,.434,.308); a.tap(.52,true); a.bow(.539,.202,.107)}],
  ],
  Gus:[
    ['offer','clutch',a=>{a.turn(-.34*a.step(.42)); a.scan(1.24,1.515,.386); a.rise(-.12*a.step(1.562))}],
    ['lean','count',a=>{a.see(.62,.516,.291); for(let i=0;i<7;i++)a.tap(1.19+i*.06,i%2!==0)}],
    ['hunt','slump',a=>{a.see(.398,-.382,.47); a.far(a.step(.52),-.03,.294,.11,-.213,'point'); a.see(.546,-.463,-.059)}],
  ],
  Winnie:[
    ['offer','grin',a=>{a.near(a.step(.42),-.141,.107,.206,.063,'fist'); a.blink(.68); a.see(.706,.442,.228)}],
    ['squint','quiz',a=>{a.see(.581,.547,.338); a.tap(1.36,true)}],
    ['tug','count',a=>{a.grip(.33); a.offer(.52); a.grip(.641,true); a.see(.69,.385,.37)}],
  ],

  Fizz:[
    ['vow','sky',a=>{a.startle(.42); a.see(.652,-.516,-.461); a.see(1.665,.673,-.385,.913)}],
    ['recoil','please',a=>{a.blink(.473); a.see(.68,.618,-.488); a.both(a.step(1.36),.013,.42,.07,.684)}],
    ['sky','clap',a=>{a.see(.29,-.542,-.37); a.see(.546,.651,.112,.279); a.clap(.559); a.clap(.736)}],
  ],
  Brio:[
    ['call','ear',a=>{a.nod(.42); a.nod(.68); a.listen(1.36)}],
    ['ear','wait',a=>{a.listen(.525); a.both(a.step(1.36),-.067,.211,.126); a.wind(1.36)}],
    ['call','stare',a=>{a.wind(.31); a.face('kiss',a.hold(.193,.401)); a.startle(.52); a.turn(-.443*a.step(.63))}],
  ],
  Hush:[
    ['hush','pillow',a=>{a.see(.42,.432,.345); a.nod(.74,.241); a.shut(a.step(.948,.339))}],
    ['lean','pillow',a=>{a.nod(.858); a.shut(a.step(1.36)); a.rock(1.36,.298)}],
    ['pillow','strut',a=>{a.rock(.313,.221); a.startle(.52,.834); a.see(.647,0,.025)}],
  ],
  Basil:[
    ['quiz','down',a=>{a.far(a.step(.35),-.164,.149-.166*a.step(1.36,.834),.193,.063,'fist'); a.see(.42,-.517,-.476); a.see(1.389,-.384,.579,.926)}],
    ['sky','catch',a=>{a.see(1.36,.462,.472,.688); a.bow(1.438,.228)}],
    ['down','ear',a=>{a.far(1,-.116,-.106,.177,.145,'fist'); a.bow(.34,.201); a.listen(.52); a.see(.53,-.36,.511)}],
  ],
  Brick:[
    ['floor','squint',a=>{a.tap(.42); a.see(.722,.509,.483); a.nod(1.36)}],
    ['down','lost',a=>{a.scan(.423,.742,.492); a.hop(1.36,.081)}],
    ['squint','scold',a=>{a.see(.36,.183,.491); a.startle(.52,.747); a.tap(.697)}],
  ],
  Rita:[
    ['heave','lift',a=>{a.bow(.42,.188)
      a.both(a.hold(.42,1.041,.222),-.137,.016+.32*a.step(.68),.185,-.674)
      a.rise(.273*a.hold(.68,1.254,.235))
      a.wind(.695); a.tilt(.102*a.step(1.043)); a.see(1.361,.653,.235)}],
    ['lean','down',a=>{a.see(.691,.543,-.217); a.tilt(.096*a.hit(1.093,.266)); a.see(1.393,.512,.46); a.tap(1.436)}],
    ['heave','pillow',a=>{a.rise(-.093*a.hit(.29)); a.hop(.579,.177,.411); a.shut(a.step(.52))}],
  ],
  Velvet:[
    ['star','gasp',a=>{a.sneeze(.42); a.see(.604,.037,.004); a.blink(1.36)}],
    ['recoil','clap',a=>{a.startle(.484,.682); a.clap(1.36); a.clap(1.563)}],
    ['mug','offer',a=>{a.wind(.42); a.offer(.52); a.offer(.696,false)}],
  ],
  Edwin:[
    ['strut','stare',a=>{a.turn(-.382*a.step(.42)); a.startle(1.19,.644); a.startle(1.36,.993)}],
    ['squint','two',a=>{a.see(.74,.514,-.196); a.nod(1.19,-.212); a.nod(1.36,-.261)}],
    ['strut','small',a=>{a.turn(-.382*a.step(.28)); a.see(.521,-.437,-.499); a.bow(.658,.242)}],
  ],

  Vee:[
    ['count','slump',a=>{a.write(.42,a.s===1); a.write(.789,a.s===1); a.blink(1.36)}],
    ['lean','doubt',a=>{a.scan(.424,.814,.316); a.offer(1.36)}],
    ['count','squint',a=>{a.grip(.32,a.s===1); a.write(.568,a.s===-1)}],
  ],
  Art:[
    ['hunt','stare',a=>{a.tap(.42); a.scan(1.19,1.421); a.see(1.612,-.643,-.061)}],
    ['lean','lost',a=>{a.blink(.478); a.spread(1.36); a.scan(1.192,1.539)}],
    ['ear','hunt',a=>{a.listen(.28); a.startle(.52,.717); a.rock(.631,.176)}],
  ],
  Sal:[
    ['wave','grin',a=>{a.scan(.42,.689); a.nod(.424); a.nod(.708); a.blink(1.36)}],
    ['lean','two',a=>{a.see(.666,-.486,.211); a.nod(1.36)}],
    ['gaze','please',a=>{a.scan(.32,.52); a.see(.71,-.66,.018); a.both(a.step(.648),-.081,.184,.139)}],
  ],
  Jem:[
    ['whisper','gasp',a=>{a.far(a.hit(.42),-.071,-.048,.156,-.75); a.nod(.42,.139); a.startle(1.418,.748)}],
    ['down','lift',a=>{a.blink(.49); a.spread(1.36); a.hop(1.421,.056,.161)}],
    ['run','star',a=>{a.turn(-.452*a.hit(.29,.214)); a.hop(.482,.126,.197); a.clap(.559)}],
  ],
  Bo:[
    ['vow','small',a=>{a.rise(-.192*a.hit(.42,.232)); a.see(1.42,-.391,.462)}],
    ['lean','floor',a=>{a.see(.561,.384,.36); a.tap(1.36,true)}],
    ['vow','aside',a=>{a.wind(.33); a.rise(-.196*a.step(.52,.118)); a.shut(a.hold(.52,.656))}],
  ],
  Mae:[
    ['offer','doubt',a=>{a.offer(.42,false); a.both(a.step(1.23),-.088,.158+.098*a.sway(1.26,1.636,2),.181,.023,'fist')}],
    ['ear','quiz',a=>{a.listen(.726); a.nod(1.36); a.nod(1.54)}],
    ['ear','lost',a=>{a.grip(.31); a.grip(.52,true); a.see(.653,.025,.396)}],
  ],
  Cal:[
    ['vow','squint',a=>{a.nod(.42); a.nod(.68); a.see(1.363,.578,.357)}],
    ['lean','slump',a=>{a.grip(1.36); a.tilt(.147*a.step(1.382)); a.blink(1.436)}],
    ['count','fold',a=>{a.see(.34,-.153,.298); a.clap(.52); a.face('smug',a.step(.583))}],
  ],
  Una:[
    ['star','stare',a=>{a.spread(.42); a.turn(-.333*a.step(.68)); a.see(1.481,-.75,.236,.452)}],
    ['gaze','lost',a=>{a.scan(.68,1.19); a.nod(1.28); a.nod(1.44)}],
    ['star','aside',a=>{a.offer(.37,false); a.far(a.step(.52,.104),-.027,-.034,-.232,.397,'fist'); a.turn(.363*a.step(.589))}],
  ],

  Port:[
    ['hunt','gasp',a=>{a.scan(.42,.821); a.wind(.579); a.see(1.415,.614,.292)}],
    ['lean','tease',a=>{a.see(.776,-.443,.185); a.write(1.36)}],
    ['ear','slump',a=>{a.listen(.32); a.turn(-.528*a.step(.52)); a.blink(.538,.108)}],
  ],
  Julep:[
    ['kick','down',a=>{a.tilt(.14*(a.step(.42)-2*a.step(.68))); a.hop(.574,.129,.277); a.see(1.36,.162,.461)}],
    ['gaze','squint',a=>{a.see(.712,.46,.407); a.tap(1.36,true)}],
    ['kick','star',a=>{a.rock(.426,.327); a.hop(.52,.092); a.both(a.step(.576),.017,.121,.12,-1.331)}],
  ],
  Agnes:[
    ['quiz','small',a=>{a.near(a.hold(.42,1.209),-.167,.281,.166,.073,'fist'); a.see(1.413,.39,.394); a.blink(1.426)}],
    ['lean','floor',a=>{a.see(.627,.533,.328); a.tap(1.36,true)}],
    ['small','vow',a=>{a.tap(.35,true); a.near(a.step(.52),-.167,.281,.166,.073,'fist'); a.bow(.653,.261); a.face('oops',a.step(.575))}],
  ],
  Inky:[
    ['count','gasp',a=>{const v=.12*a.step(.716,.469); a.far(a.step(.324),-.128+v*a.sway(.209,.872),.137+v*a.sway(.365,1.028),.214,.1,'point'); a.blink(1.36)}],
    ['lean','lost',a=>{a.rock(.565,.36); a.spread(1.36)}],
    ['squint','please',a=>{a.far(a.hold(.25,.54),-.101+.116*a.sway(.224,.59,3),.073,.195,.116,'fist'); a.shut(a.hit(.697))}],
  ],
  Bolts:[
    ['ear','squint',a=>{a.listen(.42); a.see(.582,.523,.289); a.grip(1.36,true)}],
    ['lean','deny',a=>{a.see(.574,.493,.311); a.startle(1.394,.718)}],
    ['squint','strut',a=>{a.far(a.step(.32),-.148,.132,.189,1.571*a.step(.52),'fist'); a.nod(.71)}],
  ],
  Fern:[
    ['squint','down',a=>{a.both(a.hit(.42,.229),-.132,.151,.192,1.369,'point'); a.see(1.363,.409,.432)}],
    ['doubt','single',a=>{a.nod(.619); a.tap(1.36); a.nod(1.44)}],
    ['count','aside',a=>{a.tap(.31); a.tap(.393,true); a.see(.519,.473,.021); a.wave(.616,1)}],
  ],
  Sopra:[
    ['star','doubt',a=>{a.signal(.42); a.signal(.68); a.both(a.step(1.32),-.137,.171,.175,.342,'fist')}],
    ['ear','please',a=>{a.listen(.524); a.offer(1.36)}],
    ['call','recoil',a=>{a.signal(.33); a.startle(.52,1.373); a.both(a.step(.589),.059,.269,.037)}],
  ],
  Oswald:[
    ['ear','small',a=>{a.listen(.42); a.blink(.68); a.shut(a.hold(.68,1.381)); a.see(1.524,.015,.045)}],
    ['doubt','fold',a=>{a.listen(.61); a.nod(1.36,.279)}],
    ['ear','hunt',a=>{a.listen(.32); a.scan(.52,.758); a.turn(-.346*a.hit(.523,.127))}],
  ],

  Tess:[
    ['whisper','squint',a=>{a.grip(.42); a.far(a.step(.604),-.027,-.026,-.284,.57,'fist'); a.blink(1.36)}],
    ['lean','quiz',a=>{a.see(.68,.691,.387); a.tap(1.36)}],
    ['ear','gaze',a=>{a.listen(.33); a.see(.482,-.455,.383); a.rise(.127*a.step(.65,.233)); a.nod(.694)}],
  ],
  Dom:[
    ['down','star',a=>{a.see(.328,.321,.473); a.spread(.42); a.hop(.68,.132); a.face('oops',a.step(1.36))}],
    ['pillow','offer',a=>{a.nod(.48); a.startle(.773,.51); a.offer(1.36)}],
    ['star','slump',a=>{a.blink(.37); a.bow(.554,.357); a.see(.682,.199,.496)}],
  ],
  Ivy:[
    ['count','down',a=>{a.nod(.42); a.nod(.68); a.see(1.371,.37,.568); a.blink(1.44)}],
    ['curtsey','flail',a=>{a.hop(1.13,.184,.347); a.bow(1.36,.291); a.rise(-.211*a.step(1.411))}],
    ['down','pour',a=>{a.far(a.step(.23),-.124,.161-.236*a.step(.52),.184,1.819*a.step(.52)); a.see(.642,-.206,.489)}],
  ],
  Zed:[
    ['pillow','count',a=>{a.startle(.42,1.24); a.nod(1.36,.171); a.nod(1.49,.142)}],
    ['lean','vow',a=>{a.blink(.522); a.far(a.step(1.36),.021,.421,.07); a.nod(1.49)}],
    ['pillow','vow',a=>{a.wind(.32); a.shut(1); a.nod(.52,.432); a.far(a.step(.53),.021,.421,.07)}],
  ],
  Jo:[
    ['quiz','count',a=>{a.see(.741,.313,-.431,.432); a.tap(.42); a.tap(.68,true)}],
    ['lean','squint',a=>{a.see(.754,.38,-.352); a.see(1.36,.619,.342); a.nod(1.56)}],
    ['count','small',a=>{a.see(.29,.121,-.287); a.see(.657,.183,.458,.342); for(const t of [.28,.4,.52,.64])a.tap(t,t===.4||t===.64)}],
  ],
  Max:[
    ['wave','star',a=>{a.rock(.537,.391); a.grip(.42); a.offer(.68); a.blink(1.36)}],
    ['gaze','doubt',a=>{a.scan(.485,.725); a.see(1.36,-.666,-.151)}],
    ['vow','ear',a=>{a.listen(.424); a.startle(.524,.862); a.see(.637,-.532,.368)}],
  ],
  Paz:[
    ['heave','tug',a=>{a.tilt(.142*a.step(.42)); a.rise(-.138*a.hit(1.36)); a.nod(1.52)}],
    ['squint','quiz',a=>{a.see(.57,.564,.392); a.grip(1.36); a.grip(1.52,true)}],
    ['count','small',a=>{a.see(.31,-.241,.37); a.both(a.step(.52),-.207,.145,.182,.108); a.blink(.525)}],
  ],
  Gail:[
    ['quiz','mug',a=>{a.tap(.42); a.tilt(-.146*a.step(.68)); a.turn(-.558*a.step(1.412))}],
    ['squint','wait',a=>{a.scan(.53,.88,.32); a.wave(1.354,1); a.shut(a.hit(1.447))}],
    ['count','star',a=>{a.write(.32); a.see(.584,-.567,-.388); a.both(a.step(.68),.019,.304,.134,-.52); a.hop(.71,.059,.16)}],
  ],

  Perry:[
    ['star','hunt',a=>{a.far(a.hit(.42),-.125,.157,.164,1.031,'fist'); a.hop(.68,.087); a.scan(1.36,1.68)}],
    ['lean','single',a=>{a.blink(.68); a.see(1.36,-.696,.02); a.see(1.68,.516,.131)}],
    ['ear','star',a=>{a.nod(.2); a.grip(.39); a.startle(.52,.68); a.face('smile',a.step(.591))}],
  ],
  Cider:[
    ['call','tug',a=>{a.rock(.55,.331); a.grip(.42); a.grip(.68,true); a.turn(-.413*a.step(1.443))}],
    ['wave','heave',a=>{a.rock(.634,.331); a.bow(1.36); a.blink(1.492)}],
    ['tug','grin',a=>{a.far(a.step(.26),-.052,.117,-.264,1.228*a.step(.52),'fist'); a.hop(.57,.098,.162); a.turn(.263*a.step(.631))}],
  ],
  Vesper:[
    ['clap','aside',a=>{a.turn(-.337*a.step(.348)); a.clap(.42); a.clap(.68); a.blink(1.36)}],
    ['lean','tease',a=>{a.see(.624,.631,.324); a.tap(1.36,true)}],
    ['count','grin',a=>{a.tap(.34); a.tap(.52,true); a.see(.628,.577,.351); a.blink(.681)}],
  ],
  Quill:[
    ['count','down',a=>{a.tap(.42); a.tap(.68); a.see(1.377,-.142,.522,.63)}],
    ['lean','gasp',a=>{a.see(.672,.317,.342); a.wind(1.36); a.shut(a.hit(1.557))}],
    ['two','fold',a=>{a.grip(.33); a.grip(.52,true); a.clap(.71)}],
  ],
  Moss:[
    ['down','squint',a=>{a.see(.42,.02,.526); a.wind(.644); a.blink(1.43)}],
    ['lean','floor',a=>{a.see(.696,.536,.426); a.tap(1.36); a.tap(1.467,true)}],
    ['down','star',a=>{a.rise(.124*a.step(.32)); a.offer(.52); a.see(.669,.424,.39)}],
  ],
  Lena:[
    ['count','sneeze',a=>{a.tap(.42); a.tap(.68,true); a.sneeze(.763); a.blink(1.36)}],
    ['lean','doubt',a=>{a.nod(.491); a.nod(.735); a.startle(.824,.643); a.listen(1.36)}],
    ['count','strut',a=>{a.wind(.359); a.tap(.52); a.rise(-.193*a.step(.537)); a.face('kiss',a.hold(.46,.691))}],
  ],
  Taffeta:[
    ['star','ear',a=>{a.see(.42,-.436,-.27); a.nod(.55,-.177); a.nod(.68,-.178); a.listen(1.36)}],
    ['lean','floor',a=>{a.blink(.71); a.tap(1.36); a.nod(1.485)}],
    ['ear','star',a=>{a.listen(.223); a.blink(.34); a.see(.52,-.434,-.283); a.wind(.625)}],
  ],
  Albie:[
    ['pillow','lost',a=>{a.tilt(.13*a.step(.42)); a.startle(.568,.617); a.see(1.36,.667,-.192)}],
    ['gaze','down',a=>{a.see(.751,-.236,-.261); a.tap(1.36,true)}],
    ['pillow','slump',a=>{a.shut(a.hold(.14,.303)); a.wind(.24); a.bow(.52,.269); a.see(.69,-.287,-.237)}],
  ],

  Rob:[
    ['ear','squint',a=>{a.listen(.42); a.see(.437,.482,.48); a.blink(1.36)}],
    ['lean','bite',a=>{a.see(.632,.437,.398); a.taste(1.38)}],
    ['count','offer',a=>{a.grip(.38); a.offer(.52); a.see(.656,.388,.462)}],
  ],
  Flo:[
    ['scold','wait',a=>{a.signal(.42); a.tilt(.122*a.hit(.716)); a.see(1.368,0,.064)}],
    ['squint','wait',a=>{a.signal(.494); a.tilt(.122*a.hit(.79)); a.see(1.36,.71,.14)}],
    ['wait','gasp',a=>{a.see(.276,0,.017); a.face('kiss',a.hold(.288,.417)); a.blink(.522); a.startle(.641,.731)}],
  ],
  Ted:[
    ['ear','gaze',a=>{a.listen(.307); a.rock(.475,.442); a.see(1.36,.601,-.057)}],
    ['pillow','call',a=>{a.rock(.534,.442); a.startle(1.36,.739); a.listen(1.494)}],
    ['ear','gasp',a=>{a.listen(.23); a.rock(.524,.109); a.face('kiss',a.hold(.434,.627)); a.blink(.689)}],
  ],
  Nan:[
    ['count','aside',a=>{a.tap(.42); a.turn(-.413*a.hit(.669,.194)); a.shut(a.hit(1.36))}],
    ['lean','hush',a=>{a.listen(.666); a.nod(1.36)}],
    ['pillow','count',a=>{a.wind(.29); a.tap(.52); a.grip(.698,true)}],
  ],
  Val:[
    ['star','peek',a=>{a.spread(.42); a.tilt(-.115*a.step(1.36)); a.see(1.487,.611,.298)}],
    ['down','please',a=>{a.see(.659,.547,.211); a.both(a.step(1.36),-.098,.11,.178,-.741)}],
    ['gaze','stare',a=>{a.scan(.32,.52,.259); a.see(.698,-.624,.237); a.rise(.113*a.step(.638))}],
  ],
  Ace:[
    ['count','duck',a=>{a.write(.42); a.wind(.683); for(const t of [1.36,1.49,1.58])a.bow(t,.18,.081)}],
    ['lean','offer',a=>{a.see(.648,.38,.374); a.grip(1.36); a.grip(1.492,true); a.offer(1.592)}],
    ['duck','call',a=>{a.blink(.28); a.blink(.39); a.hop(.52,.133); a.wave(.668,1)}],
  ],
  Hal:[
    ['please','small',a=>{a.tilt(-.129*a.step(.42,.319)); a.see(.499,.479,.357); a.blink(1.36,.137)}],
    ['squint','tease',a=>{a.see(.661,.414,.378); a.nod(1.36); a.tilt(-.102*a.step(1.496))}],
    ['mug','aside',a=>{a.offer(.34); a.taste(.522); a.see(.753,.459,.283)}],
  ],
  Fay:[
    ['camera','grin',a=>{a.blink(.42); a.nod(.437); a.see(1.36,-.638,.041)}],
    ['grin','tease',a=>{a.shut(a.hit(.468)); a.signal(1.36)}],
    ['camera','two',a=>{a.blink(.32); a.grip(.52); a.grip(.71,true); a.blink(.736)}],
  ],

  Pedro:[
    ['offer','shield',a=>{a.both(a.step(.42),-.082,.124,.184,-.858); for(const t of [1.39,1.49,1.59])a.bow(t,.163,.078)}],
    ['bite','call',a=>{a.taste(.641); for(const t of [1.36,1.46,1.56])a.nod(t,.14); a.face('kiss',a.hold(1.313,1.58))}],
    ['down','wait',a=>{a.far(a.hold(.22,.496),-.117+.09*a.sway(.195,.562,2),.049,.203,.07); a.see(.528,.638,.197); a.offer(.648)}],
  ],
  Dolly:[
    ['kick','slump',a=>{a.hop(.42,.172,.332); a.bow(.731,.362,.245); a.nod(1.622)}],
    ['gaze','down',a=>{a.see(.42,.571,-.384); a.see(.731,.514,.571); a.bow(1.622,.362,.325)}],
    ['slump','kick',a=>{a.bow(.31,.362,.245); a.hop(.621,.172,.332); a.face('smile',a.step(.53))}],
  ],
  Pearl:[
    ['ear','down',a=>{a.listen(.42); a.see(.726,-.426,.441); a.blink(1.36)}],
    ['squint','offer',a=>{a.see(.623,.541,.401); a.taste(1.36)}],
    ['down','curtsey',a=>{a.grip(.28); a.offer(.52); a.bow(.691,.27)}],
  ],
  Clem:[
    ['whisper','gasp',a=>{a.tilt(-.115*a.step(.42)); a.scan(1.353,1.593); a.blink(1.52)}],
    ['lean','lost',a=>{a.listen(.617); a.spread(1.36); a.wind(1.491)}],
    ['hunt','aside',a=>{a.scan(.231,.36,.237); a.tap(.52,true); a.blink(.546)}],
  ],
  Vic:[
    ['vow','doubt',a=>{a.nod(.42); a.see(.628,.467,-.436); a.blink(1.36)}],
    ['lean','hush',a=>{a.see(.709,.672,-.228); a.both(a.step(1.36),-.017,.253,.101); a.shut(a.step(1.381))}],
    ['single','star',a=>{a.signal(.28); a.wind(.52); a.face('kiss',a.hold(.479,.693))}],
  ],
  Soot:[
    ['camera','recoil',a=>{a.see(.42,-.378,.557); a.tilt(.116*a.step(.541)); a.listen(1.36)}],
    ['sky','quiz',a=>{a.see(.732,.528,-.459); a.nod(1.36); a.nod(1.49)}],
    ['gaze','curtsey',a=>{a.see(.31,.533,-.379); a.nod(.52,.329); a.offer(.669)}],
  ],
  Encore:[
    ['star','curtsey',a=>{a.bow(.42,.364); a.see(1.479,.48,.426); a.blink(1.523)}],
    ['gaze','down',a=>{a.bow(.523,.183); a.bow(1.52,.393); a.shut(a.step(1.521,.072))}],
    ['hunt','star',a=>{a.shut(a.step(.31,.083)); a.bow(.52,.329); a.rise(.091*a.step(.728))}],
  ],
  Hector:[
    ['call','stare',a=>{a.startle(.42,.839); a.startle(.68,1.16); a.see(1.552,.312,.452); a.blink(1.59)}],
    ['ear','floor',a=>{a.nod(.484,-.125); a.nod(.747,-.214); a.see(1.563,-.204,.536,.347); a.bow(1.584,.338)}],
    ['stare','grin',a=>{a.wind(.291); a.shut(a.hold(.354,.575)); a.bow(.691,.181)}],
  ],
} satisfies Show
