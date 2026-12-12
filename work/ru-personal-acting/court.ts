import type { Show } from './actor'

// The court and festival play the same script. The two upper tracks run
// continuously through the hand-off, the bottom one is a later visit.
export const court={
  Pip:[
    ['offer','grin',a=>{a.spread(.42); a.turn(.22*a.hit(.68,.26))}],
    ['lean','lost',a=>{a.scan(.68,1.36); a.spread(1.58)}],
    ['hug','star',a=>{a.spread(.32); a.wind(.52); a.shut(a.hold(.43,.68))}],
  ],
  Nell:[
    ['count','vow',a=>{a.write(.42); a.write(.68); a.blink(1.39)}],
    ['squint','count',a=>{for(const t of [.49,.75,1.36])a.nod(t)}],
    ['lost','two',a=>{a.scan(.27,.56,.31); for(const t of [.34,.43,.52,.71])a.grip(t,t>.46)}],
  ],
  Lou:[
    ['two','peek',a=>{a.grip(.42); a.grip(.52,true); a.see(1.44,.06,.58); a.tilt(-.131*a.step(1.43))}],
    ['gaze','call',a=>{a.see(1.34,.31,.54); a.bow(1.47)}],
    ['down','deny',a=>{a.see(.39,.11,.59); a.startle(.61); a.see(.67,0,-.08,.083)}],
  ],
  Dot:[
    ['tip','aside',a=>{a.far(a.hit(.42,.234),.051,.396,.073,.45); a.turn(.263*a.step(.7))}],
    ['lean','quiz',a=>{a.scan(.7,1.36,-.23); a.tilt(-.127*a.step(1.36))}],
    ['tip','wave',a=>{a.turn(-.414*a.step(.39)); a.near(a.step(.413),.02,.359,.052,.56*a.sway(.319,.757,2)); a.far(a.step(.4),-.075,.031,.128,.34,'fist')}],
  ],
  Len:[
    ['kick','grin',a=>{for(const t of [.38,.51,.64])a.hop(t,.059,.115); a.rock(.544,.26)}],
    ['pillow','scold',a=>{a.bow(.68); a.nod(1.19); a.nod(1.36)}],
    ['kick','quiz',a=>{a.rise(-.134*a.hit(.32)); a.listen(.52); a.offer(.71)}],
  ],
  Kit:[
    ['whisper','small',a=>{a.write(.42,a.s===-1); a.startle(1.42,.78)}],
    ['ear','scold',a=>{a.signal(1.36); a.near(a.step(1.45),-.151,.245,.178,.64,'point')}],
    ['lost','squint',a=>{a.write(.52,a.s===-1); a.see(.675,-a.s*.638,.31)}],
  ],
  Gus:[
    ['offer','grin',a=>{a.taste(.42); a.face('smile',a.step(.5))}],
    ['stare','gasp',a=>{a.blink(.48); a.far(a.step(1.36),-.187,.17,.232,.87)}],
    ['mug','grin',a=>{a.wind(.32); a.taste(.54); a.shut(a.hold(.55,.67))}],
  ],
  Winnie:[
    ['grin','aside',a=>{a.near(a.step(.42),-.137,.101,.21,1.53); a.nod(.43)}],
    ['lean','duck',a=>{a.rise(-.163*a.hit(1.36,.241)); a.look(a.step(1.33),.61,-.218)}],
    ['measure','grin',a=>{a.near(1,-.14,.344-.38*a.step(.52,.287),.189,1.55); a.bow(.53,.213,.105)}],
  ],

  Fizz:[
    ['star','small',a=>{a.spread(.42); a.write(.7,true); a.scan(1.25,1.64,.05)}],
    ['hunt','count',a=>{a.see(.52,.56,.137); a.see(1.411,-.72,.19,.599)}],
    ['hunt','lost',a=>{a.turn(.58*a.step(.35)); a.write(.56,true)}],
  ],
  Brio:[
    ['vow','strut',a=>{a.far(a.step(.34),.041,.346,.068,.75); for(const t of [.42,.55,.68])a.nod(t,.137)}],
    ['ear','duck',a=>{a.both(a.step(.62),.066,.316,.016); a.shut(a.hold(.68,1.4))}],
    ['wave','nope',a=>{a.wave(.376); a.far(a.step(.65),.038,.37,.06,-.172,'fist'); a.nod(.65)}],
  ],
  Hush:[
    ['whisper','squint',a=>{a.near(a.hold(.361,.642),-.068,.226,.145,.42+.63*a.hit(.45),'point')}],
    ['lean','ear',a=>{a.listen(.52); a.listen(1.36)}],
    ['two','hush',a=>{a.both(a.step(.442),-.19,.199,.193,.29,'point'); a.nod(.53); a.blink(.61)}],
  ],
  Basil:[
    ['count','star',a=>{a.tap(.42); a.write(.68)}],
    ['squint','lost',a=>{a.spread(1.36); a.hop(1.316,.074,.12)}],
    ['count','bounce',a=>{a.grip(.39); a.tap(.52); a.far(a.step(.56),-.12,.061,.182,.16,'fist'); a.grip(.65,true); a.tap(.78,true)}],
  ],
  Brick:[
    ['scold','fold',a=>{a.tap(.42); a.see(.49,.38,.417); a.see(1.4,.76,.11)}],
    ['down','kick',a=>{a.hop(1.36,.107,.196); a.tilt(.157*a.step(1.34))}],
    ['down','scold',a=>{a.scan(.31,.49,.432); a.hop(.609,.122,.181); a.nod(.719)}],
  ],
  Rita:[
    ['quiz','stare',a=>{a.see(.42,.23,.4); a.see(.68,.3,-.49); a.see(1.17,.45,.34); a.see(1.36,.53,-.47)}],
    ['catch','lift',a=>{a.hop(.68); a.hop(1.36,.163,.316); a.see(1.671,.72,.11)}],
    ['gaze','catch',a=>{a.see(.33,.172,-.476); a.see(.708,.206,.353,.31); a.clap(.71); a.bow(.74,.174)}],
  ],
  Velvet:[
    ['clap','gasp',a=>{a.both(a.hold(.215,.947),-.149,.093,.188,1.11); a.rock(.55,.38); a.see(1.42,-.469,-.1)}],
    ['gaze','single',a=>{a.rock(.58,.38); a.signal(1.36)}],
    ['wave','star',a=>{a.wave(.393,1); a.see(.62,-.58,-.12); a.bow(.698,.184,.271)}],
  ],
  Edwin:[
    ['strut','peek',a=>{a.turn(-.44*a.step(.42)); a.see(1.51,.55,.44)}],
    ['gaze','down',a=>{a.tilt(-.142*a.step(.68)); a.tap(1.36,true)}],
    ['strut','curtsey',a=>{a.turn(-.44*a.step(.32)); a.rise(-.114*a.step(.52)); a.blink(.53)}],
  ],

  Vee:[
    ['offer','aside',a=>{a.write(.42); a.see(1.46,.421,.52); a.grip(1.47,true)}],
    ['lean','floor',a=>{a.see(.73,.59,.39); a.tap(1.36,true)}],
    ['count','grin',a=>{a.grip(.23,true); a.scan(.48,.74,.41); a.write(.636)}],
  ],
  Art:[
    ['pack','strut',a=>{const v=a.step(.68,.33); a.both(a.step(.42),-.026,.018,-.291,.21+1.66*v,'fist'); a.turn(.438*v)}],
    ['peek','quiz',a=>{a.tilt(-.118*a.step(.73)); a.nod(1.36)}],
    ['pack','aside',a=>{a.both(a.step(.29),-.026,.018,-.291,1.86,'fist'); a.offer(.52)}],
  ],
  Sal:[
    ['vow','peek',a=>{a.shut(a.hold(.42,1.41)); a.see(1.68,-.611,.06); a.blink(1.765)}],
    ['lean','squint',a=>{a.listen(.68); a.nod(1.36); a.nod(1.68)}],
    ['peek','scold',a=>{a.shut(a.hold(.16,.295)); a.see(.49,-.56,.17); a.tap(.571)}],
  ],
  Jem:[
    ['hunt','small',a=>{a.far(a.step(.258),.027,.379,.083,-.181); a.clap(.42); a.blink(1.36)}],
    ['stare','wait',a=>{a.startle(.48,.7); a.signal(1.36)}],
    ['ear','strut',a=>{a.listen(.22); a.hop(.415,.056); a.far(a.step(.41),.019,.282,.062,a.sway(.36,.86,2),'fist')}],
  ],
  Bo:[
    ['vow','grin',a=>{a.rise(-.289*a.step(.42,.097)); a.nod(.43)}],
    ['down','scold',a=>{a.rock(1.02,.494); a.tap(1.36); a.tap(1.68,true)}],
    ['ear','aside',a=>{a.rise(.13*a.hit(.28)-.221*a.step(.52,.094)); a.nod(.534)}],
  ],
  Mae:[
    ['offer','small',a=>{a.offer(.42); a.far(a.step(.531),-.026,-.049,-.179,.69,'fist'); a.blink(1.43)}],
    ['squint','ear',a=>{a.see(.7,.581,.417); a.listen(1.36)}],
    ['shrug','deny',a=>{const v=a.sway(.26,.597,2); a.both(a.step(.33),-.102,.121+.072*v,.184,.869*v); a.grip(.659,true)}],
  ],
  Cal:[
    ['vow','curtsey',a=>{for(const t of [.16,.29,.42])a.grip(t); a.bow(.68); a.blink(1.36)}],
    ['doubt','wait',a=>{a.near(a.step(1.36),-.191,.178,.223,1.21); a.turn(-.23*a.step(1.381))}],
    ['vow','curtsey',a=>{for(const t of [.33,.52,.71])a.grip(t); a.see(.748,.09,.491)}],
  ],
  Una:[
    ['star','flee',a=>{a.spread(.42); a.see(1.64,-.78,.15,.673)}],
    ['gaze','run',a=>{a.see(1.58,.89,.086,.559); a.hop(1.34); a.hop(1.57)}],
    ['hunt','wait',a=>{a.turn(.31*a.hit(.31)); a.both(a.step(.52),-.088,.186,.18); a.bow(.52,.202)}],
  ],

  Port:[
    ['hunt','stare',a=>{a.scan(.42,.81); a.startle(1.36)}],
    ['lean','tease',a=>{a.listen(.52); a.signal(1.36)}],
    ['hunt','strut',a=>{a.startle(.29,.71); a.taste(.52); a.nod(.709)}],
  ],
  Julep:[
    ['star','curtsey',a=>{a.rock(.42,.384); a.hop(.425,.058,.23); a.turn(.64*a.step(.68)); a.blink(1.36)}],
    ['lean','stretch',a=>{a.both(a.step(.68),.019,.257,.031,-.822); a.rise(.085*a.step(1.36))}],
    ['lift','curtsey',a=>{a.both(a.step(.29),-.03,.323-.188*a.step(.71,.45),.106,-.771); a.bow(.71,.179)}],
  ],
  Agnes:[
    ['count','fold',a=>{a.grip(.42); a.grip(.68,true); a.see(1.36,.68,.048)}],
    ['doubt','pillow',a=>{a.wind(.681); a.shut(a.step(.828)); a.bow(1.36)}],
    ['count','gasp',a=>{a.grip(.29); a.see(.43,0,.516); a.turn(.258*a.step(.78,.295)); a.offer(.771)}],
  ],
  Inky:[
    ['wave','lost',a=>{a.write(.42,true); a.see(1.43,.723,-.106)}],
    ['squint','two',a=>{a.near(a.step(1.36),.01,.386,.051); a.far(a.step(1.68),.01,.386,.051)}],
    ['count','grin',a=>{const v=a.sway(.29,.702); a.far(a.step(.284),-.141+.08*v,.145+.123*a.sway(.213,.617),.204,.61,'point'); a.tap(.71)}],
  ],
  Bolts:[
    ['lean','fold',a=>a.tilt(.127*(a.step(.42)-2*a.step(.68)))],
    ['ear','scold',a=>a.tilt(.122*a.sway(.558,1.821,2.5))],
    ['ear','grin',a=>{a.listen(.25); a.nod(.716,.298)}],
  ],
  Fern:[
    ['wait','squint',a=>{a.near(a.step(.42),-.15,.111,.23,1.54); a.see(1.457,.79,.103)}],
    ['small','strut',a=>{a.turn(.547*a.step(1.36)); a.offer(1.36)}],
    ['squint','quiz',a=>{a.far(a.step(.316),-.057,.18,.135,2.3*a.step(.52),'open'); a.see(.53,-.488,.14)}],
  ],
  Sopra:[
    ['scold','gasp',a=>{a.blink(.176); a.signal(.42); a.see(1.48,.011,.067)}],
    ['ear','single',a=>{a.bow(.233); a.tap(1.36)}],
    ['vow','star',a=>{a.wind(.24); a.signal(.392); a.bow(.525,.172)}],
  ],
  Oswald:[
    ['stare','bounce',a=>{a.startle(.42); a.hop(1.531,.141)}],
    ['ear','clap',a=>{a.startle(.518,.76); a.clap(1.36); a.clap(1.562)}],
    ['stare','deny',a=>{for(const t of [.32,.42,.52])a.bow(t,.142,.071); a.both(a.step(.71),-.081,.262,.189)}],
  ],

  Tess:[
    ['count','strut',a=>{a.clap(.42); a.clap(.68); a.see(1.4,.689,.119)}],
    ['gaze','strut',a=>{a.blink(.68); a.see(1.36,.168,-.09)}],
    ['ear','curtsey',a=>{a.turn(-.49*a.step(.32)); a.bow(.544,.249); a.face('scared',a.step(.46))}],
  ],
  Dom:[
    ['squint','gasp',a=>{a.far(a.step(.42),-.137,.145,.227,-.49); a.see(.436,-.25,.369); a.startle(1.493,.64)}],
    ['lean','recoil',a=>{a.see(.68,.551,.296); a.startle(1.36)}],
    ['squint','call',a=>{a.see(.245,-.347,.354); a.see(.67,.74,-.429,.395); a.rise(.108*a.step(.68))}],
  ],
  Ivy:[
    ['count','small',a=>{const x=a.step(.5)-a.step(.85); a.far(a.step(.32),-.188+.164*x,.067+.177*(a.step(.32)-a.step(.688)),.196,.12,'point'); a.tilt(.136*a.hit(1.376))}],
    ['doubt','tug',a=>{a.grip(1.17,true); a.bow(1.36); a.tilt(.143*a.step(1.365))}],
    ['measure','offer',a=>{a.both(a.step(.38),-.205,.145,.189,.278,'point'); a.blink(.52); a.see(.55,0,.39)}],
  ],
  Zed:[
    ['vow','ear',a=>{a.far(a.step(.373),-.027,.267,.122,.087); a.tilt(.147*a.step(.52))}],
    ['squint','lean',a=>{a.tilt(-.124*a.step(.83)); a.nod(1.36)}],
    ['ear','pillow',a=>{a.far(1-a.step(.41),-.027,.267,.122,.087); a.near(a.step(.422),-.027,.267,.122,.087); a.startle(.32); a.nod(.62)}],
  ],
  Jo:[
    ['mug','grin',a=>{a.taste(.42); a.shut(a.hold(.42,.72)); a.offer(1.51)}],
    ['squint','count',a=>a.scan(.737,1.36,.397)],
    ['count','single',a=>{a.offer(.35); a.tap(.52); a.see(.64,.682,.047)}],
  ],
  Max:[
    ['wave','aside',a=>{a.wave(.42); a.see(1.36,.528,.371)}],
    ['gaze','heave',a=>{a.rise(-.183*a.hit(1.1)); a.both(a.step(1.36),-.113,.276,.196,-.765,'fist'); a.rise(.262*a.step(1.36))}],
    ['count','sky',a=>{for(const t of [.18,.34,.52])a.nod(t,-.114); a.far(a.step(.52),.016,.443,.062,.012,'point')}],
  ],
  Paz:[
    ['call','lost',a=>{a.sneeze(.42); a.see(.89,-.661,-.29)}],
    ['recoil','sky',a=>{a.startle(.48); a.see(1.41,-.678,-.403,.759)}],
    ['sniff','gasp',a=>{a.taste(.332); a.wind(.646); a.shut(a.hold(.44,.704)); a.see(.794,.041,.032,.09)}],
  ],
  Gail:[
    ['call','peek',a=>{a.tilt(-.157*a.step(.42)); a.turn(.236*a.step(.68)); a.blink(1.4)}],
    ['lean','mug',a=>{a.wind(1.16); a.bow(1.36,.25); a.face('kiss',a.hold(1.23,1.415))}],
    ['gasp','duck',a=>{a.see(.31,.745,.163); a.rise(-.16*a.step(.52)); a.tilt(.127*a.hit(.71))}],
  ],

  Perry:[
    ['ear','grin',a=>{a.far(a.step(.3),-.127,.103+.141*a.step(.68,.095),.157,1.389*a.sway(.27,.637,2),'fist'); a.hop(.68,.065)}],
    ['doubt','call',a=>{a.blink(.68); a.spread(1.36)}],
    ['ear','bounce',a=>{a.grip(.35); a.hop(.52,.124); a.nod(.694)}],
  ],
  Cider:[
    ['call','peek',a=>{a.rock(.55,.327); a.far(a.step(.61),-.014,.032,-.31,.171,'fist'); a.turn(-.457*a.step(1.36))}],
    ['lean','floor',a=>{a.see(.71,.642,.415); a.signal(1.36)}],
    ['hunt','recoil',a=>{a.far(a.step(.25),-.031,.046,-.259,.51,'fist'); a.turn(-.438*a.step(.39)); a.startle(.53,1.5)}],
  ],
  Vesper:[
    ['whisper','hush',a=>{a.far(a.step(.42),-.176,.164,.192,.25,'point'); a.see(1.46,.715,-.18)}],
    ['ear','call',a=>{a.listen(.57); a.wind(1.36); a.face('kiss',a.step(1.25))}],
    ['scold','hush',a=>{a.signal(.29); a.see(.465,-.71,.056); a.signal(.556)}],
  ],
  Quill:[
    ['push','slump',a=>{a.bow(.42); a.both(a.step(.47),-.1,.074,.205); a.bow(.68); a.blink(1.39)}],
    ['doubt','offer',a=>{a.see(.61,.71,.392); a.tap(1.36,true)}],
    ['tug','aside',a=>{a.grip(.37,true); a.turn(.32*a.step(.52)); a.hop(.52,.067,.176)}],
  ],
  Moss:[
    ['wait','squint',a=>{a.near(a.step(.42),-.023,.048,.126,.151); a.see(.469,.509,.435); a.blink(1.36)}],
    ['lean','peek',a=>{a.see(.754,.628,.43); a.tap(1.36,true)}],
    ['down','curtsey',a=>{a.bow(.348,.331,.159); a.see(.52,.306,.493); a.blink(.53)}],
  ],
  Lena:[
    ['offer','aside',a=>{a.near(a.step(.42),-.168,.139,.211,.017); a.see(1.484,.47,.365)}],
    ['doubt','run',a=>{const v=a.sway(1.078,1.812,2); a.tilt(.111*v); a.far(a.step(1.14),-.078,.117+.144*v,.171,-.69); a.near(a.step(1.154),-.078,.117-.144*v,.171,-.69)}],
    ['offer','grin',a=>{a.clap(.29); a.grip(.52); a.grip(.71,true)}],
  ],
  Taffeta:[
    ['star','aside',a=>{a.far(a.step(.42),-.01,.13,-.254,-1.58,'point'); a.turn(-.312*a.step(.504)); a.blink(1.36)}],
    ['hunt','stare',a=>{a.see(.627,.748,.407); a.startle(1.36,.75)}],
    ['hunt','curtsey',a=>{a.turn(-.532*a.hit(.27,.222)); a.see(.275,-.76,.243); a.bow(.523,.352)}],
  ],
  Albie:[
    ['strut','small',a=>{a.both(a.hold(.351,.672),-.121,.08-.159*a.step(.614,.251),.157,-.652); a.see(1.48,-.493,-.161)}],
    ['gaze','squint',a=>{a.see(.61,.655,.231); a.see(1.486,-.559,-.29,.624)}],
    ['strut','whisper',a=>{a.spread(.34); a.wind(.502); a.bow(.633,.26,.103)}],
  ],

  Rob:[
    ['tug','small',a=>{a.rock(.462,.268); a.grip(.42); a.grip(.528,true); a.blink(1.36)}],
    ['squint','scold',a=>{a.signal(1.36); a.nod(1.66)}],
    ['vow','peek',a=>{a.far(a.hit(.33,.207),.034,.382,.044,.21,'fist'); a.grip(.52); a.see(.64,-.456,.425)}],
  ],
  Flo:[
    ['wait','stare',a=>{a.spread(.42); a.see(1.374,.729,-.111)}],
    ['lean','single',a=>{a.far(a.step(1.36),.021,.416,.045,-.193,'point'); a.nod(1.545)}],
    ['hug','strut',a=>{a.both(1,.042-.194*a.step(.498,.251),.173,.19,.1); a.hop(.595,.092)}],
  ],
  Ted:[
    ['star','ear',a=>{a.wind(.42); a.listen(1.36)}],
    ['squint','whisper',a=>{a.scan(.58,.986); a.tilt(-.11*a.step(1.36))}],
    ['gaze','star',a=>{a.wind(.29); a.signal(.52); a.rise(.074*a.step(.63))}],
  ],
  Nan:[
    ['wave','doubt',a=>{a.wave(.45); a.nod(.68); a.see(1.456,.698,.117)}],
    ['lean','tease',a=>{a.see(.66,.795,.137); a.near(a.step(1.36),-.01,.22,.051,-1.244,'point')}],
    ['hunt','single',a=>{a.turn(-.492*a.hit(.4,.212)); a.nod(.52); a.near(a.step(.52),-.031,.297,.128,.22,'point')}],
  ],
  Val:[
    ['hug','sky',a=>{a.spread(.42); a.see(1.387,.194,-.51)}],
    ['lean','gaze',a=>{a.see(1.358,-.194,-.507); a.nod(1.432,-.13)}],
    ['small','bounce',a=>{a.rock(.421,.392); a.hop(.52,.129,.303); a.look(a.step(.611),-.418,-.112)}],
  ],
  Ace:[
    ['strut','vow',a=>{a.clap(.42); a.both(a.hold(.48,.803),-.206,.118+.057*a.sway(.473,.8,2),.182,.56,'fist')}],
    ['stare','please',a=>{a.bow(1.36); a.tilt(-.098*a.step(1.551))}],
    ['strut','scold',a=>{a.turn(.364*(1-2*a.step(.51))); a.bow(.32); a.grip(.52); a.grip(.71)}],
  ],
  Hal:[
    ['measure','sky',a=>{a.far(a.step(.42),.011,.469,.037,.53,'fist'); a.see(1.567,-.528,-.212)}],
    ['down','stare',a=>{for(const t of [1.36,1.45,1.54])a.nod(t,-.135); a.see(1.663,.612,-.359)}],
    ['gaze','sky',a=>{a.see(.313,-.441,.053); a.see(.709,.418,-.605,.372); a.wind(.641)}],
  ],
  Fay:[
    ['camera','down',a=>{a.spread(.341); a.blink(.42); a.see(1.36,.135,.481)}],
    ['squint','floor',a=>{a.see(.67,.356,.417); a.tap(1.36)}],
    ['camera','grin',a=>{a.blink(.33); a.both(a.step(.52),-.189,.04,.201,.18); a.blink(.526); a.see(.572,.016,.42)}],
  ],

  Pedro:[
    ['star','ear',a=>{a.offer(.42); a.offer(.65,false); a.listen(1.39)}],
    ['grin','mug',a=>{a.wind(1.208); a.taste(1.36)}],
    ['mug','aside',a=>{a.taste(.33); a.signal(.52); a.far(a.step(.701),-.17,.151,.204,.659,'point')}],
  ],
  Dolly:[
    ['kick','hunt',a=>{a.scan(.42,.68); a.rock(.55,.34); a.blink(1.36)}],
    ['lean','single',a=>{a.scan(.47,.755); a.signal(1.36)}],
    ['aside','kick',a=>{a.see(.42,0,.149); a.rise(-.156*a.hit(.36)); a.hop(.56,.164,.29)}],
  ],
  Pearl:[
    ['ear','squint',a=>{a.listen(.42); a.see(1.39,.591,.317)}],
    ['peek','small',a=>{a.shut(a.hold(1.31,1.45)); a.nod(1.36,.376); a.grip(1.36)}],
    ['ear','aside',a=>{a.listen(.3); a.blink(.522); a.see(.595,.541,.462)}],
  ],
  Clem:[
    ['call','grin',a=>{a.signal(.42); a.listen(.69); a.nod(1.4)}],
    ['lean','gasp',a=>{a.wind(1.19); a.far(a.step(1.36,.082),-.191,.174,.219,.88); a.shut(a.hit(1.371))}],
    ['vow','fold',a=>{a.signal(.31); a.nod(.529); a.face('smug',a.step(.49))}],
  ],
  Vic:[
    ['wait','doubt',a=>{a.blink(.42); a.both(a.step(.68,.229),-.19,.145,.182,.014); a.see(1.42,.517,-.343)}],
    ['lean','stretch',a=>{a.both(a.step(1.36),-.018,.418,.047,.692); a.nod(1.522)}],
    ['wait','down',a=>{a.blink(.27); a.hop(.556,.115,.159); a.see(.558,.36,.536); a.tilt(-.118*a.step(.541))}],
  ],
  Soot:[
    ['sky','floor',a=>{a.see(.294,.393,-.469); a.see(.486,.391,.481); a.tap(.494)}],
    ['lift','heave',a=>{for(const t of [1.17,1.36,1.55])a.nod(t,.194); a.both(a.step(1.09),-.118,.301-.356*a.step(1.56,.39),.201,.044,'fist')}],
    ['count','measure',a=>{for(const t of [.33,.52,.71])a.nod(t,-.153); a.far(1,-.031,-.044+.174*(a.step(.33)+a.step(.52)+a.step(.71)),.073,1.24)}],
  ],
  Encore:[
    ['star','curtsey',a=>{a.rise(-.24*a.step(.42)); a.see(.42,0,.632); a.blink(.43)}],
    ['stare','clap',a=>{a.startle(.492,.64); a.clap(1.36); a.clap(1.68)}],
    ['curtsey','star',a=>{a.bow(.219,.31,.144); a.bow(.525,.391,.157)}],
  ],
  Hector:[
    ['call','lost',a=>{a.startle(.42,.69); a.startle(.68,.93); a.see(1.416,.776,-.154)}],
    ['ear','vow',a=>{a.wind(1.36); a.wind(1.62); a.both(a.step(1.295),-.142,.171,.21,.11,'fist')}],
    ['call','lost',a=>{a.wind(.36); a.startle(.52); a.see(.683,.079,.351)}],
  ],
} satisfies Show
