import type { VariantId } from '../russian-comedy/variants'
import type { Cue } from '../ru-finale-foley'

// The crown, the hen and the egg occupy three columns on a half-open page.
// Each has a sound of its own. Follow the finger across the paper twice.
function read(crown:number, hen:number, egg:number, gain:number): Cue[] {
  return [
    [crown,'glass',.089*gain,1.14,-.538],
    [hen,'knock',.161*gain,1.422,-.351],[hen+.042,'knock',.137*gain,1.177,-.351],
    [egg,'cork',.191*gain,.946,-.156],
  ]
}

// A tap on the chest acquires two low, slightly out-of-tune metal rings.
const chest = .883
function bucket(mark:number, force:number, x:number): Cue[] {
  return [
    [mark,'wood',.142*force,chest,x],[mark,'glass',.083*force,.632,x],
    [mark+.006,'glass',.061*force,.832,x],
  ]
}

export const parts = {
  'postcard-pawn': [
    [.168,'opening',.151,1.109],[.28,'glove',.094,1.378,-1.087],
    [.53,'glove',.091,1.32,-1.087],[.681,'ending',.138,1.056],
    [1.175,'opening',.125,.983],[1.3,'glove',.089,1.22,.077],
    [1.59,'glove',.096,1.279,.078],[1.651,'ending',.113,1.005],
    [2.17,'opening',.133,.965],[2.32,'felt',.089,1.161],[2.575,'ending',.129,.94],
    [3.159,'opening',.124,.928],[3.28,'glass',.097,1.113,.847],
    [3.49,'glass',.104,1.113,.847],[3.699,'ending',.126,1.11],
    // The king's second pair of knocks is heard through the ear flaps.
    [4.14,'opening',.124,.952],[4.19,'felt',.097,.798,'B'],
    [4.383,'glove',.093,.798,'B'],[4.43,'knock',.15,.87,.881],
    [4.64,'knock',.123,.831,.726],[4.67,'felt',.089,1.292,'B'],
  ],
  'postcard-knight': [
    [.152,'opening',.128,1.102],[.31,'glove',.095,1.12],
    [1.215,'opening',.117,.912],[1.643,'ending',.125,1.085],
    [2.163,'opening',.137,.97],[2.27,'air',.077,1.24,-.934],
    [2.64,'glove',.091,1.29,-.099],[2.696,'ending',.128,1.073],
    [3.173,'opening',.114,.897],[3.31,'wood',.189,chest],[3.322,'clap',.102,.913],
    [4.138,'ending',.126,1.222],[4.21,'air',.087,1.192,-.647],
    [4.291,'descend',.033,1.11,.612], ...bucket(4.39,1,.572), ...bucket(4.62,.709,.617),
    [4.745,'shutter',.117,.986,.628],
  ],
  'postcard-bishop': [
    [.33,'paper',.157,.873,-.367],[.452,'opening',.122,.941],[.702,'ending',.123,1.121],
    [1.273,'opening',.161,1.081],[1.577,'ending',.139,1.018],
    [2.196,'opening',.127,1.067],[2.34,'glass',.093,1.14,'B'],
    [3.178,'opening',.139,.996], ...read(3.18,3.44,3.73,1),
    [3.636,'ending',.135,.89],[4.186,'ending',.144,1.174],
    [4.29,'paper',.124,1.351,-.22],[4.509,'paper',.112,1.121,-.173],
    [5.133,'opening',.154,.891], ...read(5.26,5.45,5.64,.899),
  ],
  'postcard-rook': [
    [.204,'opening',.131,.99],[.31,'glove',.083,.869,-.016],[.686,'ending',.12,.921],
    [1.251,'opening',.151,.914],[1.31,'felt',.099,1.243,-.33],
    // The king cues a fifth. Bass, two chords and an ill-fated turn.
    [2.156,'opening',.136,1.07],[2.28,'string',.067,1,.957],
    [2.568,'string',.062,1.5,1.064],[2.688,'ending',.124,.976],
    [3.16,'stamp',.136,.804],[3.16,'string',.054,.5,.93],
    [3.42,'wood',.113,1.012,'B'],[3.42,'string',.055,1.25,.934],[3.42,'string',.048,1.5,1.07],
    [3.68,'wood',.124,.83,'A'],[3.68,'string',.054,1,.934],[3.68,'string',.048,1.25,1.07],
    [3.68,'opening',.136,1.012],
    [4.21,'string',.052,.75,.93],[4.224,'ending',.141,1.119],
    [4.55,'skid',.06,.882,-.248],
    // The rook gives the next two beats to the wall, then listens.
    [5.142,'opening',.131,.973],[5.25,'knock',.163,.956,-1.118],[5.45,'knock',.178,.944,-1.118],
  ],
  'postcard-queen': [
    [.182,'opening',.129,1.024],[.664,'ending',.125,1.105],
    [1.183,'whisper',.132,.939],[1.32,'string',.067,1.25,-.148],[1.592,'opening',.092,.951],
    [2.232,'opening',.113,1.036],[2.37,'hinge',.041,1.216,.384],
    [3.22,'string',.057,1.5,-.3],[3.42,'string',.051,1.875,-.294],
    [3.599,'ending',.084,1.034],[4.198,'ending',.094,1.109],
    [4.37,'hinge',.038,1.374,.128],[4.612,'whisper',.103,1.062],
    // One more pluck, this time with an ear still attached.
    [5.21,'cork',.2,1.06,-.091],[5.306,'opening',.141,1.194],
    [5.63,'spring',.089,.963,.041],[5.887,'wood',.145,.879,'B'],
  ],
  'postcard-again': [
    [.164,'opening',.136,.931],[.39,'felt',.119,.913],[.633,'ending',.146,1.064],
    [1.241,'opening',.12,.91],[1.56,'felt',.112,.652,'A'],[1.696,'ending',.129,1.033],
    [2.207,'opening',.135,.975],[2.34,'glove',.102,1.18,-.746],[2.661,'ending',.135,1.069],
    [3.245,'opening',.134,1.029],[3.624,'ending',.119,.976],
    // Keep the buckle hidden until both legs unroll. A very large landing.
    [4.177,'opening',.138,.916],[4.246,'felt',.129,.776,-.733],
    [4.302,'felt',.119,.823,-.362],[4.34,'shutter',.156,1.303],
    [4.349,'glass',.072,1.443],[4.72,'stamp',.19,.726,-.714],[4.741,'wood',.153,.638,-.423],
  ],
  'house-king': [
    [.32,'glass',.078,.82,-.594],[.479,'opening',.125,1.002],[.748,'ending',.122,.995],
    [1.213,'opening',.148,1.054],[1.36,'glove',.092,1.238,-.175],
    [2.163,'opening',.126,1.016],[2.32,'glass',.079,.82,-.598],[2.57,'ending',.129,1.072],
    // Exactly one member of the audience. The empty glass rings higher.
    [2.956,'clap',.161,.872,'B'],[3.125,'clap',.177,.985,'B'],
    [3.264,'opening',.136,1.022],[3.44,'felt',.102,.977],
    [4.161,'opening',.128,1.031],[4.391,'air',.067,1.254,-.911],
    [4.44,'paper',.117,.689,-.532],[4.446,'glove',.071,1.404,-.532],
    [4.56,'glass',.085,1.292,-1.096],
    [4.587,'cork',.148,.66],[4.736,'cork',.166,.886],[4.876,'cork',.157,1.309],
  ],
  'house-rook': [
    [.201,'opening',.137,1.021],[.37,'felt',.098,.988,.129],
    [1.203,'opening',.128,.965],[1.56,'glove',.104,1.014,-.207],[1.636,'ending',.13,1.115],
    [2.229,'opening',.128,1.046],[2.671,'ending',.129,.935],
    // Three short days on the king's three questions. The stem is
    // a little slower than he is, and wilts further each evening.
    [3.181,'ending',.12,1.042], ...day(3.235,3.365,1.441),
    ...day(3.515,3.665,1.136), ...day(3.815,3.983,.769),
    [4.24,'opening',.145,1.188],
    // Same sleeve as the suggestion to move the pot. Still no water.
    [5.17,'opening',.141,1.138],[5.622,'ending',.125,.896],[5.81,'glove',.088,1.014,-.092],
  ],
  'house-swap': [
    [.29,'felt',.118,.801],[.29,'string',.076,1.5],
    [.452,'opening',.132,1.044],[.709,'ending',.128,1.113],[1.323,'opening',.115,.887],
    [1.873,'glove',.094,.815,'B'],[2.173,'ending',.146,1.128],
    [2.42,'felt',.121,.726,'B'],[2.42,'string',.077,1.25,'B'],
    [3.205,'opening',.116,.896],[3.34,'felt',.106,.969,'A'],[3.696,'ending',.124,1.01],
    [4.172,'opening',.135,1.122],[4.37,'glove',.099,1.027,-.293],[4.619,'ending',.138,1.008],
    // Each toy brought one note. The adults supply the cadence.
    [5.19,'whisper',.156,.721],[5.373,'opening',.078,.789],
    [5.5,'string',.068,1.5,-.48],[5.661,'string',.061,1.25,.536],[5.822,'string',.053,1,0],
  ],
  'house-across': [
    [.316,'felt',.091,.773,.271],[.35,'string',.065,1.25,.279],[.644,'opening',.135,1.046],
    [1.146,'opening',.126,.942],[1.304,'felt',.091,.746,-.287],[1.33,'string',.069,1,-.283],
    [2.18,'opening',.126,1.027],[2.32,'string',.061,1.25,.279],[2.32,'string',.063,1,-.283],
    // Pulled in opposite directions the train plays a major third.
    [3.207,'opening',.111,.904],[3.35,'string',.065,1,-.283],
    [3.436,'string',.058,1.25,.032],[3.522,'string',.059,1.5,.279],
    [3.714,'ending',.124,.982],[4.13,'glass',.067,1.284,.043],[4.218,'ending',.155,1.233],
    // Both cuts are in the air. The hem stays pinned.
    [5.165,'opening',.123,.926], ...snip(5.31,.893), ...snip(5.53,1),
  ],
  'house-long': [
    [.25,'opening',.105,.962],[.25,'air',.063,.748,'B'],[.601,'gasp',.111,.798],
    [1.177,'opening',.119,.977],[1.29,'glove',.088,1.219,-.171],
    [1.52,'glove',.095,1.152,-.188],[1.75,'glove',.106,1.12,-.213],
    [1.862,'hic',.077,1.22,'A'],
    [2.156,'gasp',.087,.851],[2.481,'ending',.123,1.213],
    [2.63,'clap',.158,.762,-.327],[2.63,'air',.105,.911,-.262],
    [2.724,'paper',.121,.923,.105],[2.84,'felt',.131,.762,.4],
    // The rook draws an even bigger breath. Give the king the whole
    // of the last beat to wait in vain for the return journey.
    [3.179,'opening',.124,.949],[3.452,'gasp',.102,.845],[3.75,'aria',.114,1.129],
    [4.124,'ending',.132,1.196],[4.28,'glove',.116,.978],
  ],
  'house-standard': [
    [.225,'opening',.123,1.01],[.642,'ending',.119,1.12],
    [1.28,'opening',.131,.937],[1.28,'wood',.134,.923],
    [2.224,'opening',.121,.942],[2.38,'felt',.118,1.414,.384],[2.595,'felt',.105,1.339,.732],
    [3.187,'opening',.13,1.035],[3.32,'air',.089,1.211],[3.498,'wood',.157,.872],
    [3.669,'ending',.133,1.089],[4.19,'clap',.183,1.124,.009],
    [4.218,'opening',.127,1.102],
    // His old questioning squeak, with new whiskers. Rub nose to nose.
    [5.15,'reel',.087,1.557],[5.22,'ending',.144,.874],
    [5.41,'felt',.137,1.146],[5.77,'glove',.135,.859,-.061],
  ],
} satisfies Record<VariantId,Cue[]>

function day(dawn:number, dusk:number, pitch:number): Cue[] {
  return [[dawn,'ascend',.041,1.472,.162],[dusk,'spring',.051,pitch,-.045]]
}

function snip(mark:number, strength:number): Cue[] {
  return [
    [mark-.014,'glove',.073*strength,1.634,.051],
    [mark,'shutter',.193*strength,1.439,-.013],
    [mark,'glass',.053*strength,1.284,-.013],
  ]
}
