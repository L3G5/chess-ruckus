import type { Show } from './actor'

export const medieval={
  Pip:[
    ['offer','hunt',a=>{a.tilt(-.172*a.step(.42)); a.turn(.206*a.sway(.3,.79,2)); a.see(1.395,-.65,-.23)}],
    ['lean','lost',a=>{a.tilt(.125*a.step(.54)); a.scan(.93,1.369,-.26)}],
    ['hunt','sky',a=>{a.see(.26,-.68,.234); a.see(.767,.685,-.483,.456); a.nod(.52,-.125)}],
  ],
  Nell:[
    ['vow','stare',a=>{a.far(a.hit(.42,.25),.025,.446,.062,1.12); a.blink(1.36)}],
    ['gaze','doubt',a=>{a.listen(.751); a.see(1.36,.712,-.385)}],
    ['stare','down',a=>{a.startle(.223,.612); a.see(.529,.038,.567); a.rise(-.094*a.step(.55))}],
  ],
  Lou:[
    ['slump','lost',a=>{a.far(a.step(.39),-.081,-.052+.039*a.sway(.289,.84,3),.09,.482,'fist'); a.see(1.415,-.532,.322)}],
    ['squint','offer',a=>{a.see(.582,.544,.338); a.both(a.step(1.36),-.1,.115,.198,-.97)}],
    ['hunt','slump',a=>{a.see(.249,-.621,.034); a.see(.747,.674,.036,.474); a.hop(.52,.044,.144); a.hop(.71,.041,.141)}],
  ],
  Dot:[
    ['wave','curtsey',a=>{a.wave(.48); a.bow(.432,.208); a.bow(.68,.249)}],
    ['gaze','clap',a=>{a.nod(.564); a.bow(1.36,.284)}],
    ['clap','sky',a=>{a.clap(.36); a.startle(.52); a.see(.638,.04,-.492)}],
  ],
  Len:[
    ['count','doubt',a=>{a.tap(.42); a.tap(.68,true); a.see(1.434,.684,.058)}],
    ['squint','two',a=>{a.scan(.457,.709,.284); a.nod(1.36)}],
    ['count','small',a=>{a.tap(.29); a.see(.475,-.411,.291); a.blink(.71); a.rise(-.079*a.hit(.72))}],
  ],
  Kit:[
    ['squint','peek',a=>{a.both(a.step(.42),-.185,.211,.185,.27); a.nod(.68); a.blink(1.36,.124)}],
    ['lean','gaze',a=>{a.tilt(-.15*a.step(.684)); a.wind(1.36)}],
    ['peek','grin',a=>{a.shut(a.hold(.17,.356)); a.write(.52); a.write(.71)}],
  ],
  Gus:[
    ['drum','sky',a=>{a.grip(.42); a.grip(.68,true); a.see(1.524,.31,-.5,.43)}],
    ['down','lift',a=>{a.see(.63,.41,.38); a.rise(.083*a.step(1.36)); a.see(1.443,.49,-.345)}],
    ['gaze','call',a=>{a.see(.31,-.558,.059); a.see(.731,.645,-.461,.346); a.hop(.52,.061,.171); a.hop(.71,.046,.156)}],
  ],
  Winnie:[
    ['ear','down',a=>{a.listen(.42); a.see(.735,.403,.41); a.blink(1.39)}],
    ['squint','run',a=>{a.rock(1.378,.286); a.grip(1.256); a.grip(1.459,true)}],
    ['down','wait',a=>{a.blink(.305); a.offer(.52); a.see(.531,.444,.342)}],
  ],

  Fizz:[
    ['quiz','squint',a=>{a.grip(.42); a.grip(.63,true); a.scan(.42,.63,.31)}],
    ['lean','tease',a=>{a.scan(.471,.794,.316); a.signal(1.36)}],
    ['count','gasp',a=>{a.both(1,-.084,.078,.159,.23,'fist'); a.see(.25,-.426,.337); a.see(.514,.435,.273,.23); a.blink(.554)}],
  ],
  Brio:[
    ['vow','lost',a=>{a.signal(.42); a.signal(.68); a.blink(1.36)}],
    ['lean','wait',a=>{a.nod(.486); a.nod(.741); a.near(a.step(1.36),-.088,.256,.15)}],
    ['doubt','star',a=>{a.blink(.27); a.signal(.52); a.signal(.71); a.hop(.714,.071,.12)}],
  ],
  Hush:[
    ['whisper','ear',a=>{a.turn(.353*a.step(.42)); a.listen(1.36)}],
    ['ear','call',a=>{a.listen(.613); a.bow(1.36,.207); a.see(1.461,.228,-.11)}],
    ['ear','hush',a=>{a.bow(.393,.156); a.turn(-.447*a.step(.52)); a.far(a.step(.53),-.139,.177,.197,.297,'point')}],
  ],
  Basil:[
    ['mug','gaze',a=>{a.wind(.42); a.blink(.429); a.face('kiss',a.hold(.346,.544)); a.see(1.46,-.46,.018)}],
    ['ear','wave',a=>{a.listen(.554); a.wind(1.36); a.face('kiss',a.step(1.32))}],
    ['wave','two',a=>{a.wind(.26); a.nod(.52); a.nod(.71); a.see(.718,-.412,.353)}],
  ],
  Brick:[
    ['scold','squint',a=>{a.tap(.42,true); a.see(.48,.335,.448); a.nod(1.513)}],
    ['down','tease',a=>{a.scan(.652,1.34,.357); a.grip(1.539,true)}],
    ['down','fold',a=>{a.nod(.34); a.grip(.52); a.grip(.71,true); a.see(.71,.376,.514)}],
  ],
  Rita:[
    ['hunt','flail',a=>{a.startle(.42,1.38); a.wave(.692,3); a.see(1.369,.728,.389)}],
    ['recoil','offer',a=>{a.blink(.483); a.wind(1.19); a.both(a.step(1.36),-.127,.114,.21,-.798)}],
    ['count','recoil',a=>{a.tap(.29); a.tap(.44,true); a.startle(.56); a.scan(.336,.7,.286)}],
  ],
  Velvet:[
    ['star','gasp',a=>{a.see(.42,-.134,-.512); a.rise(.081*a.step(.427)); a.see(1.436,.497,.27)}],
    ['lean','tease',a=>{a.wind(.44); a.both(a.step(1.36),-.16,.151,.218,1.35,'point')}],
    ['star','slump',a=>{a.see(.29,-.094,-.454); a.see(.702,.084,.389,.295); a.shut(a.hit(.71,.109))}],
  ],
  Edwin:[
    ['doubt','offer',a=>{a.offer(.42,false); a.see(.449,-.48,.372); a.blink(1.41)}],
    ['lean','count',a=>{a.see(.586,.475,.339); a.tap(1.36,true); a.nod(1.526)}],
    ['offer','aside',a=>{a.offer(.331,false); a.far(a.step(.52),-.178,.123,.164,.97); a.see(.621,-.26,.327)}],
  ],

  Vee:[
    ['count','stare',a=>{a.write(.42); a.wind(1.368); a.both(a.step(1.486),-.127,.015,.136,.56,'fist')}],
    ['down','tease',a=>{a.nod(.483); a.wind(1.36); a.rise(.089*a.step(1.475))}],
    ['vow','lost',a=>{a.wind(.32); a.turn(-.581*a.step(.52,.109)); a.blink(.541)}],
  ],
  Art:[
    ['count','doubt',a=>{for(const t of [.29,.42,.55,.68])a.tap(t,t===.42||t===.68); a.blink(1.36)}],
    ['lean','lift',a=>{a.see(.534,.446,.396); a.hop(1.36,.114,.301)}],
    ['count','flail',a=>{a.tap(.39); a.tap(.52,true); a.see(.628,-.028,-.397); a.both(a.step(.68),.034,.383,.062)}],
  ],
  Sal:[
    ['call','lost',a=>{a.tilt(.167*a.sway(.03,.808,1.5)); for(const t of [.16,.42,.68])a.nod(t,-.119); a.blink(1.36)}],
    ['ear','tease',a=>{a.listen(.42); a.listen(.68); a.signal(1.36)}],
    ['sky','nope',a=>{a.see(.31,.21,-.542); a.turn(.284*a.sway(.412,.812,2))}],
  ],
  Jem:[
    ['lift','sky',a=>{a.clap(.42); a.see(.762,.129,-.558,.247); a.blink(1.36)}],
    ['stare','hunt',a=>{a.startle(.479,.82); a.see(.914,.276,-.496,.336); a.signal(1.36)}],
    ['sky','call',a=>{a.see(.26,.044,-.546); a.blink(.351); a.offer(.52)}],
  ],
  Bo:[
    ['vow','heave',a=>{a.wind(.42); a.nod(.68); a.see(1.382,.411,-.335)}],
    ['doubt','floor',a=>{a.tilt(.105*a.sway(.53,1.242,2)); a.tap(1.36)}],
    ['heave','grin',a=>{a.rock(.382,.195); a.rise(-.227*a.step(.52)); a.both(a.step(.52),-.033,.418,.074,.694)}],
  ],
  Mae:[
    ['vow','aside',a=>{a.both(a.step(.42),-.092+.042*a.hit(.653),-.041,.123,.641,'fist'); a.see(.526,0,.441)}],
    ['squint','quiz',a=>{a.see(.63,.541,.404); a.grip(1.36); a.grip(1.384,true)}],
    ['ear','strut',a=>{a.listen(.27); a.blink(.4); a.both(a.step(.52),-.159,-.036,.164,.619,'fist'); a.rise(.069*a.step(.551))}],
  ],
  Cal:[
    ['offer','small',a=>{a.far(a.step(.42),-.029,.181+.042*a.sway(.388,.742,2),.134,.441,'fist'); a.blink(1.36)}],
    ['lean','scold',a=>{a.see(.661,.619,.331); a.grip(1.32); a.signal(1.441)}],
    ['offer','aside',a=>{a.grip(.33); a.far(a.step(.52),-.04,.013,-.295,.55,'fist'); a.turn(.378*a.step(.583))}],
  ],
  Una:[
    ['star','grin',a=>{a.spread(.42); a.see(1.36,.51,.242); a.blink(1.431)}],
    ['gaze','quiz',a=>{a.blink(.45); a.offer(1.36); a.nod(1.52)}],
    ['star','small',a=>{a.offer(.25,false); a.bow(.52,.273); a.face('smile',a.step(.59))}],
  ],

  Port:[
    ['grin','heave',a=>{a.rock(.535,.313); a.grip(.42); a.grip(.68); a.bow(1.36,.228)}],
    ['squint','quiz',a=>{a.see(.73,.352,.292); a.see(1.36,.658,-.276); a.nod(1.542)}],
    ['heave','recoil',a=>{a.turn(-.47*a.step(.32)); a.startle(.529,1.37); a.rise(-.182*a.step(.68))}],
  ],
  Julep:[
    ['curtsey','tug',a=>{a.bow(.422,.243); a.rise(-.288*a.step(.499)); for(const t of [1.2,1.36,1.52,1.68])a.nod(t,.161)}],
    ['down','count',a=>{a.see(.513,.431,.416); for(const t of [1.2,1.36,1.52,1.68])a.grip(t,t===1.36||t===1.68)}],
    ['curtsey','lost',a=>{a.turn(-.379*a.step(.31)); a.far(a.step(.31),-.039,.009+.126*a.step(.52),-.219,.166,'fist'); a.bow(.52,.189)}],
  ],
  Agnes:[
    ['vow','scold',a=>{a.shut(a.hold(.326,.714)); a.wave(.42,1); a.turn(.379*a.step(1.431,.115))}],
    ['lean','aside',a=>{a.bow(.525); a.see(1.36,-.54,-.09)}],
    ['doubt','scold',a=>{a.listen(.331); a.startle(.52,.682); a.signal(.646)}],
  ],
  Inky:[
    ['count','lost',a=>{a.far(a.step(.269),-.133+.171*a.sway(.238,.994),.253-.249*a.step(.736,.524),.161,.261,'point'); a.blink(1.412)}],
    ['lean','two',a=>{a.see(.67,.529,.353); a.spread(1.36); a.nod(1.482)}],
    ['gasp','grin',a=>{a.wind(.26); a.write(.52); a.grip(.658,true)}],
  ],
  Bolts:[
    ['strut','ear',a=>{a.turn(.543*a.step(.692,.477)); a.blink(1.36)}],
    ['lean','tease',a=>{a.see(.842,.628,.187); a.listen(1.36)}],
    ['aside','grin',a=>{a.turn(.498*(a.step(.32)-2*a.step(.52)+a.step(.74))); a.nod(.71)}],
  ],
  Fern:[
    ['wait','pillow',a=>{a.near(a.step(.42),-.138,.093,.221,1.52); a.shut(a.hit(1.36,.193))}],
    ['squint','tease',a=>{a.see(.688,.61,.292); a.bow(1.36,.212); a.shut(a.hit(1.356,.237))}],
    ['wait','deny',a=>{a.near(a.step(.257),-.138,.093,.221,1.52); a.tilt(-.132*a.hit(.32)); a.startle(.526)}],
  ],
  Sopra:[
    ['star','gasp',a=>{a.signal(.42); a.startle(.68); a.listen(1.37)}],
    ['ear','call',a=>{a.blink(.752); a.signal(1.18); a.nod(1.405)}],
    ['star','please',a=>{a.startle(.222); a.signal(.344); a.taste(.561)}],
  ],
  Oswald:[
    ['ear','mug',a=>{a.listen(.42); a.wind(1.362); a.blink(1.508)}],
    ['down','two',a=>{a.taste(.693); a.offer(1.36); a.nod(1.518)}],
    ['gasp','hush',a=>{a.startle(.29,.641); a.see(.401,-.625,.101); a.shut(a.hit(.523,.153))}],
  ],

  Tess:[
    ['gaze','hunt',a=>{a.see(.251,-.621,.34); a.see(.799,-.496,-.467,.426); a.see(1.403,-.697,.233)}],
    ['lean','floor',a=>{a.see(.733,.487,.291); a.tap(1.36,true)}],
    ['squint','aside',a=>{a.grip(.36); a.grip(.52); a.see(.533,-.37,.288); a.turn(.27*a.step(.71))}],
  ],
  Dom:[
    ['squint','hunt',a=>{a.see(.42,-.356,.403); a.blink(.661); a.see(1.36,.614,-.152)}],
    ['peek','tease',a=>{a.see(.572,.681,.282); a.see(1.36,-.412,-.153,.382); a.nod(1.483)}],
    ['hunt','slump',a=>{a.scan(.223,.463,-.21); a.bow(.52,.316,.126); a.see(.62,.513,.456)}],
  ],
  Ivy:[
    ['single','doubt',a=>{a.far(a.step(.42),-.082,.256,.151,.072,'point'); a.see(1.4,-.506,.005)}],
    ['squint','count',a=>{a.nod(.461); a.both(a.step(1.36),.019,.193,.062,.153)}],
    ['down','tug',a=>{a.both(a.step(.31),-.132,-.064+.193*a.step(.52),.18,.39,'fist'); a.bow(.31); a.wind(.52)}],
  ],
  Zed:[
    ['pillow','wait',a=>{a.startle(.42,1.418); a.face('angry',a.hold(.56,.855)); a.shut(a.step(1.457))}],
    ['recoil','tease',a=>{a.blink(.521); a.hop(1.36,.054,.14); a.hop(1.52,.051,.14)}],
    ['scold','pillow',a=>{a.wind(.36); a.nod(.567,.351); a.rise(-.072*a.step(.66))}],
  ],
  Jo:[
    ['down','gasp',a=>{a.scan(.42,.68,.507); a.rock(.561,.327); a.blink(1.36)}],
    ['lean','run',a=>{a.see(.683,.529,.38); a.hop(1.36,.071); a.hop(1.613,.069)}],
    ['down','grin',a=>{a.both(a.step(.36),-.086,-.08,.179,.36); a.bow(.529,.327); a.see(.73,.356,.391)}],
  ],
  Max:[
    ['vow','strut',a=>{a.both(a.step(.42),-.146,.119,.186,1.05,'point'); a.wind(.485)}],
    ['lost','quiz',a=>{a.scan(.581,.902); a.offer(1.36)}],
    ['count','tease',a=>{a.rock(.396,.251); a.grip(.29); a.grip(.4,true); a.grip(.52); a.signal(.696)}],
  ],
  Paz:[
    ['sky','down',a=>{a.scan(.42,.68,-.362); a.see(1.422,.385,.484)}],
    ['gaze','floor',a=>{a.blink(.7); a.tap(1.36); a.tap(1.493,true)}],
    ['hunt','gasp',a=>{a.rock(.316,.139); a.hop(.523,.142,.221); a.spread(.513); a.see(.729,.307,.446)}],
  ],
  Gail:[
    ['mug','stare',a=>{a.wind(.317); a.bow(.538,.19); a.face('kiss',a.hold(.387,.746)); a.see(1.412,-.536,-.32)}],
    ['gaze','tug',a=>{a.tilt(.136*a.step(.528)); a.grip(1.36); a.grip(1.48,true)}],
    ['mug','small',a=>{a.wind(.3); a.blink(.52); a.both(a.step(.527),.039,.392-.191*a.step(.745),.063,.51)}],
  ],

  Perry:[
    ['call','ear',a=>{a.taste(.42); a.face('kiss',a.hold(.31,.535)); a.grip(.68); a.listen(1.36)}],
    ['lean','tease',a=>{a.listen(.675); a.taste(1.36); a.face('kiss',a.hit(1.361,.198))}],
    ['count','star',a=>{for(const t of [.29,.4,.52,.71])a.nod(t,-.171); a.rise(.144*a.step(.71,.429))}],
  ],
  Cider:[
    ['call','peek',a=>{a.turn(-.218*(a.step(.42)+a.step(.68))); a.hop(.42,.062); a.hop(.68,.06); a.blink(1.36)}],
    ['wave','deny',a=>{a.rock(.56,.317); a.see(1.36,.482,.493); a.startle(1.423,.65)}],
    ['peek','two',a=>{a.turn(.21*(a.step(.33)+a.step(.52))); a.hop(.33,.065,.185); a.hop(.52,.065,.185)}],
  ],
  Vesper:[
    ['call','ear',a=>{a.signal(.42); a.signal(.68); a.listen(1.362)}],
    ['ear','gaze',a=>{a.listen(.563); a.wind(1.36); a.face('kiss',a.step(1.362))}],
    ['star','tease',a=>{a.signal(.31); a.turn(.369*a.step(.52)); a.near(a.step(.52),-.079,.124,.161,-1.234,'point')}],
  ],
  Quill:[
    ['count','hunt',a=>{a.write(.42); a.blink(.68); a.shut(a.hold(.75,1.496))}],
    ['squint','lost',a=>{a.see(.643,.515,.284); a.scan(1.083,1.36); a.blink(1.424)}],
    ['hunt','grin',a=>{a.scan(.221,.397); a.both(a.step(.535),-.155,.174,.213,.162); a.see(.617,0,.279)}],
  ],
  Moss:[
    ['star','lost',a=>{a.spread(.42); a.see(1.365,-.528,.13); a.blink(1.47)}],
    ['hunt','stare',a=>{a.scan(.65,1.114); a.startle(1.36,.708)}],
    ['ear','gaze',a=>{a.listen(.23); a.see(.549,-.591,-.458); a.both(a.step(.524),.018,.423,.042,.927); a.rise(.077*a.step(.59))}],
  ],
  Lena:[
    ['offer','quiz',a=>{a.far(a.step(.42),-.082,-.08,.136,1.395); a.see(.551,-.411,.451)}],
    ['small','two',a=>{a.scan(.65,1.36,.288); a.nod(1.454)}],
    ['measure','mug',a=>{a.far(1,-.071,-.072+.45*a.step(.52,.298),.167,1.27); a.see(.534,-.438,-.275); a.grip(.71,true)}],
  ],
  Taffeta:[
    ['sky','scold',a=>{a.scan(.42,.78,-.42); a.signal(1.361)}],
    ['hunt','shrug',a=>{a.see(.538,.48,-.393); a.nod(1.36); a.offer(1.529)}],
    ['single','shield',a=>{a.grip(.28); a.grip(.361); a.shut(a.step(.52,.077)); a.startle(.55,.686)}],
  ],
  Albie:[
    ['count','stare',a=>{a.grip(.42); a.grip(.68); a.listen(.765); a.blink(1.36)}],
    ['lean','quiz',a=>{a.see(.634,.444,.321); a.turn(.391*a.hit(1.36,.149)); a.nod(1.548)}],
    ['count','gasp',a=>{a.tap(.32); a.tap(.43,true); a.tap(.52); a.startle(.647); a.see(.742,-.367,.274)}],
  ],

  Rob:[
    ['offer','recoil',a=>{a.offer(.42); a.grip(1.36,true); a.tilt(.14*a.step(1.411))}],
    ['lean','scold',a=>{a.taste(.61); a.signal(1.36); a.offer(1.537)}],
    ['pour','squint',a=>{a.grip(.27); const v=a.sway(.313,.777,2); a.far(a.step(.39),-.14+.068*v,.1+.039*v,.188,.63*v,'fist'); a.see(.53,-.321,.385)}],
  ],
  Flo:[
    ['wait','lost',a=>{a.wave(.42); a.see(1.416,.651,.245)}],
    ['gaze','strut',a=>{a.taste(.774); a.wind(1.36)}],
    ['vow','doubt',a=>{a.far(a.step(.32),-.18,.114,.178,.833,'fist'); a.blink(.52); a.see(.616,-.347,.342)}],
  ],
  Ted:[
    ['star','ear',a=>{a.signal(.16); a.signal(.42); a.signal(.68); a.listen(1.36)}],
    ['lean','doubt',a=>{a.nod(.48); a.nod(.74); a.tilt(.114*a.step(1.36))}],
    ['gaze','star',a=>{a.wind(.26); a.clap(.52); a.nod(.687)}],
  ],
  Nan:[
    ['grin','aside',a=>{a.hop(.42,.137); a.hop(.68,.137); a.see(1.398,-.382,.412)}],
    ['recoil','down',a=>{a.hop(.462,.131); a.hop(.722,.13); a.tap(1.36)}],
    ['down','grin',a=>{a.far(a.step(.32),-.087,-.049+.056*a.hit(.416),.177,-.612); a.bow(.52,.202); a.see(.71,-.471,.391)}],
  ],
  Val:[
    ['hug','down',a=>{a.spread(.42); a.see(1.378,-.213,.554); a.blink(1.52)}],
    ['squint','floor',a=>{a.see(.734,.647,.401); a.tap(1.36,true)}],
    ['down','curtsey',a=>{a.both(a.step(.39),-.194,.031,.204,.052); a.bow(.533,.345); a.see(.752,.014,.511)}],
  ],
  Ace:[
    ['star','doubt',a=>{a.bow(.42,.199); a.bow(.68,.198); a.see(1.457,.248,.508)}],
    ['curtsey','down',a=>{a.bow(.391); a.both(a.step(1.36),-.151,-.063,.187,.641,'fist')}],
    ['curtsey','aside',a=>{a.bow(.422,.354); a.both(a.step(.37),-.166+.176*a.step(.52,.089),-.034,.137,.45,'fist'); a.blink(.521)}],
  ],
  Hal:[
    ['squint','ear',a=>{a.taste(.42); a.listen(1.36); a.blink(1.514)}],
    ['down','single',a=>{a.see(.654,.414,.463); a.tap(1.36); a.tap(1.51)}],
    ['doubt','slump',a=>{a.grip(.31); a.taste(.52); a.see(.741,-.418,.223)}],
  ],
  Fay:[
    ['camera','squint',a=>{a.spread(.42); a.see(1.431,.03,.227)}],
    ['lean','tease',a=>{a.see(.68,.662,.431); a.nod(1.36); a.nod(1.47)}],
    ['stare','count',a=>{a.blink(.34); a.write(.52); a.see(.712,.133,-.07)}],
  ],

  Pedro:[
    ['star','gaze',a=>{a.signal(.42); a.see(.546,-.341,-.331); a.nod(1.36)}],
    ['ear','call',a=>{a.listen(.52); a.wind(1.36); a.both(a.step(1.29),-.16,.161,.207,.667,'fist')}],
    ['gaze','flail',a=>{for(const t of [.26,.39,.52,.61])a.bow(t,.123,.079); a.both(a.step(.632),-.06,.197,.161)}],
  ],
  Dolly:[
    ['call','ear',a=>{a.see(.367,.031,.506); a.bow(.42); a.nod(.68,.175); a.listen(1.36)}],
    ['ear','quiz',a=>{a.listen(.774); a.see(1.36,.412,.459); a.offer(1.538)}],
    ['ear','offer',a=>{a.listen(.28); a.offer(.52); a.see(.589,.29,.417)}],
  ],
  Pearl:[
    ['ear','squint',a=>{a.listen(.42); a.see(1.36,.731,.127)}],
    ['lean','two',a=>{a.shut(a.hold(.59,.851)); a.signal(1.36)}],
    ['ear','single',a=>{a.listen(.32); a.see(.505,.621,.225,.098); a.see(.612,.724,-.109,.097)}],
  ],
  Clem:[
    ['hush','gasp',a=>{a.shut(a.hold(.374,.642)); a.scan(1.36,1.561,.19)}],
    ['lean','two',a=>{a.see(.641,-.382,.177); a.signal(1.36); a.tap(1.486,true)}],
    ['scold','fold',a=>{a.far(a.step(.33),-.063,.208,.13,.371,'fist'); a.near(a.step(.52),-.068,.207,.133,.381,'fist'); a.nod(.66)}],
  ],
  Vic:[
    ['tug','heave',a=>{a.grip(.42); a.grip(.68,true); a.bow(1.36,.29)}],
    ['squint','tug',a=>{a.see(.812,.329,.403); a.both(a.step(1.36),-.091,.119,.164,.019,'fist')}],
    ['tug','heave',a=>{a.grip(.32); a.grip(.52,true); a.rise(-.198*a.step(.58)); a.shut(a.hold(.531,.661))}],
  ],
  Soot:[
    ['push','hunt',a=>{a.both(a.step(.42),-.068,.184+.206*a.step(.68),.179,.063,'fist'); a.see(1.36,-.72,-.137)}],
    ['gaze','single',a=>{a.see(.75,-.563,-.223); a.signal(1.36)}],
    ['hunt','sniff',a=>{a.turn(-.39*a.step(.3)); a.wind(.52); a.blink(.636); a.face('smile',a.step(.66))}],
  ],
  Encore:[
    ['curtsey','down',a=>{a.bow(.42,.254); a.rise(-.201*a.step(.428)); a.see(.46,.072,.529)}],
    ['lean','floor',a=>{a.tilt(-.103*a.step(.678)); a.tap(1.36,true)}],
    ['down','slump',a=>{a.rise(-.159+.243*a.hit(.32)); a.bow(.52,.321); a.see(.621,0,.568)}],
  ],
  Hector:[
    ['call','ear',a=>{a.sneeze(.42); a.listen(1.36); a.see(1.617,.613,-.097)}],
    ['stare','call',a=>{a.blink(.474); a.wind(1.36); a.face('kiss',a.hold(1.235,1.602))}],
    ['call','slump',a=>{a.wind(.36); a.shut(a.hold(.271,.443)); a.far(a.step(.52),-.036,-.09,.041,-1.882); a.nod(.566)}],
  ],
} satisfies Show
