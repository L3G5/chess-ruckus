import type { Cue, Id, Part } from './index'

const A = -.32, B = .32

// A crackly top layer over a muffled squeeze. The weight of the second
// pawn's snowball comes from the downward shift of both layers.
function pack(t:number, x:number, pitch:number, gain:number): Cue[] {
  return [[t,'felt',gain,pitch,x],[t,'paper',.79*gain,1.23*pitch,x]]
}

// The taps excite the same shell as the catch on the keeper's strap.
function mask(t:number, gain:number): Cue[] {
  return [[t,'knock',gain,.88,B],[t,'glass',.47*gain,.633,B]]
}

function palm(t:number, pitch:number, x:number): Cue[] {
  return [[t-.019,'glove',.107,1.24*pitch,x],[t,'clap',.207,pitch,x]]
}

// A real bite breaks the crust unevenly and closes on a softer center.
function bite(t:number, pitch:number): Cue[] {
  return [[t,'clap',.132,1.33*pitch,A],[t,'paper',.145,.92*pitch,A],
    [t+.01,'ratchet',.085,1.65*pitch,A],[t+.024,'cork',.133,.76*pitch,A]]
}

function croak(t:number, pitch:number, volume = 1): Cue[] {
  return [[t,'hinge',.088*volume,1.32*pitch,A],[t,'cork',.1*volume,.72*pitch,A]]
}

function drum(t:number, pitch:number): Cue[] {
  return [[t,'stamp',.181,pitch,A],[t+.003,'string',.066,.66*pitch,A],
    [t+.002,'clap',.105,.78,A],[t+.008,'ratchet',.069,1.25,A]]
}

// An actual jaw click under each note lets the sock deliver an entire
// decree on its own, even in the pantomime.
function sock(t:number, pitch:number): Cue[] {
  return [[t,'knock',.091,1.7,-.135],[t,'reverse',.057,pitch,-.13]]
}

export const parts = {
  snowball: {
    business: [
      ...pack(.18,A,1.24,.159),...pack(.29,A,1.43,.149),
      ...pack(.444,B,.69,.129),[.48,'air',.175,.714,B],[.48,'hinge',.066,.681,B],
      [.527,'stamp',.16,.731,B],
      // The only thing left of the proud packing noises is this squeak.
      [.68,'hinge',.072,1.89,A],[.68,'paper',.095,1.81,A],
    ],
    pawn: [[.109,1.07,1.12],[.591,.96,.925]],
    partner: [[.116,.98,1.04],[.695,.87,1.23]],
  },

  string: {
    business: [
      [.226,'glove',.127,1.17,-.18],[.28,'string',.123,1.25,-.473],[.28,'spring',.071,1.44,-.473],
      [.452,'glove',.151,1.35,-.475],[.5,'string',.134,1.5,-.159],[.5,'spring',.077,1.68,-.159],
      [.621,'felt',.159,.9,A],[.66,'string',.112,1.875,-.41],[.662,'string',.072,1.25,-.23],
      [.66,'spring',.095,1.02,A],[.688,'clap',.143,.688,A],[.79,'felt',.108,1.24,B],
    ],
    pawn: [[.159,1,.961],[.784,.94,1.089]],
    partner: [[.144,1.05,1.15],[.755,.95,.94]],
  },

  keeper: {
    business: [
      [.203,'felt',.108,.85,A],[.34,'glove',.196,.827,-.17],
      [.4,'shutter',.127,1.18,B],...mask(.4,.157),
      [.51,'skid',.077,1.48,-.12],
      ...mask(.63,.184),...mask(.75,.165),
    ],
    pawn: [[.121,1.07,1.086],[.815,1.1,1.141]],
    partner: [[.182,.94,1.116],[.804,.926,.87]],
  },

  rocker: {
    business: [
      [.36,'glove',.188,.916,-.105],[.391,'air',.119,1.6,.145],
      [.43,'glass',.112,.914,.464],[.55,'glass',.091,1.371,.207],[.65,'glass',.066,.914,.39],
      [.74,'wood',.112,1.33,B],[.79,'descend',.063,1.05,A],
    ],
    pawn: [[.159,1.02,1.066],[.729,.99,1.034]],
    partner: [[.148,.93,1.058],[.716,.93,.847]],
  },

  pillow: {
    business: [
      [.198,'felt',.132,.759,A],
      [.38,'paper',.142,.87,-.428],[.38,'reel',.102,1.49,-.29],
      [.45,'clap',.099,.62,-.21],[.45,'air',.177,.81,-.15],
      [.69,'air',.176,1.56,-.263],[.74,'felt',.092,1.76,-.117],
      [.81,'paper',.109,1.87,A],[.81,'cork',.093,1.808,A],
    ],
    pawn: [[.154,1.09,1.127],[.584,.91,.928]],
    partner: [[.205,.99,1.164],[.592,.934,.865]],
  },

  blink: {
    business: [
      [.247,'felt',.132,1.51,A],
      // Nothing moves for a moment. The gust goes all the way across.
      [.49,'air',.207,1.57,B],[.515,'glove',.137,1.63,.036],[.538,'air',.126,1.85,-.264],
      [.56,'knock',.151,1.62,A],[.66,'knock',.173,1.31,A],[.76,'knock',.181,.976,A],
      // Cup, saucer, frying pan. Only the washing-up reading needs crockery.
      [.565,'glass',.07,1.307,B,0],[.665,'glass',.079,.98,B,0],
      [.765,'glass',.104,.623,B,0],[.767,'stamp',.114,1.06,B,0],
    ],
    pawn: [[.158,1.085,1.065],[.57,.886,1.106]],
    partner: [[.165,.956,1.107],[.825,1.061,.984]],
  },

  ladushki: {
    business: [
      ...palm(.31,.889,-.16),...palm(.43,1.105,.16),...palm(.54,1.34,0),
      [.611,'paper',.106,1.523,-.173],[.647,'paper',.091,1.723,.286],
      [.687,'glove',.103,1.46,-.417],[.69,'glove',.096,1.409,.417],
      [.74,'wood',.148,1.41,B],[.752,'wood',.151,1.17,A],
      [.74,'felt',.087,1.661,B],[.752,'felt',.112,1.66,A],
    ],
    pawn: [[.159,1.072,1.11],[.821,.916,.971]],
    partner: [[.163,.933,.999],[.822,.909,.885]],
  },

  marks: {
    business: [
      [.135,'felt',.154,.771,.175],[.16,'paper',.11,1.078,B],[.16,'skid',.065,1.61,.383],
      [.27,'wood',.192,.89,A],[.27,'glass',.062,.762,A],
      [.45,'glove',.177,1.113,.173],[.473,'air',.119,1.693,-.147],
      [.592,'ratchet',.127,1.71,A],[.62,'wood',.178,1.26,A],
      [.634,'knock',.156,1.56,A],[.637,'glass',.097,1.143,A],
      [.649,'string',.073,1.875,A],
    ],
    pawn: [[.295,1.02,.948],[.746,1.01,.914]],
    partner: [[.19,.856,1.141],[.717,1.052,1.218]],
  },

  bublik: {
    business: [
      [.122,'string',.068,1.25,B],[.167,'string',.069,1.5,B],
      [.26,'string',.083,1.5,A],[.286,'string',.073,1.875,A],
      [.312,'string',.072,1.5,A],[.43,'glass',.071,.685,B],
      ...bite(.57,1.075),...bite(.69,.907),
      [.81,'cork',.112,1.529,A],[.81,'hic',.125,1.244,A],
    ],
    pawn: [[.355,1.031,1.222],[.659,.881,1.075]],
    partner: [[.169,.962,1.06],[.629,.984,1.138]],
  },

  frog: {
    business: [
      ...croak(.28,1.092),[.334,'wood',.161,1.242,A],
      ...croak(.41,.953),[.468,'wood',.174,1.169,A],
      [.61,'cork',.176,1.432,B],[.617,'air',.146,1.66,.171],[.648,'air',.132,1.938,-.113],
      [.68,'spring',.102,1.73,A],[.772,'wood',.163,1.039,A],...croak(.79,.837,.62),
      [.8,'grunt',.09,1.133,A],
    ],
    pawn: [[.249,1.039,.821],[.64,.901,1.086]],
    partner: [[.155,.947,1.126],[.572,.956,1.095]],
  },

  drum: {
    business: [
      [.188,'knock',.091,1.714,B],...drum(.19,.81),
      [.347,'knock',.091,1.714,B],...drum(.35,.754),
      // Her actual heel is louder than the instrument.
      [.533,'knock',.168,1.714,B],[.53,'stamp',.209,.939,B],
      [.67,'ratchet',.113,.97,-.203],[.677,'stamp',.194,.649,A],
      [.683,'spring',.088,.989,A],[.689,'cork',.122,.673,-.41],
      [.792,'knock',.107,.641,A,2],[.826,'knock',.101,.641,A,2],
    ],
    pawn: [[.122,.953,.847],[.765,.942,.895]],
    partner: [[.242,.912,1.08],[.767,.948,.914]],
  },

  puppet: {
    business: [
      [.125,'string',.091,1.25,B],
      ...sock(.235,1.25),...sock(.296,1.5),...sock(.357,1.25),
      [.453,'glove',.138,1.157,B],[.555,'felt',.117,1.623,-.388],
      [.65,'knock',.088,1.716,-.135],[.661,'hinge',.088,1.457,-.13],
      [.738,'cork',.192,.748,-.13],[.738,'clap',.142,.928,-.23],
    ],
    pawn: [[.179,.963,1.287],[.812,.976,1.114]],
    partner: [[.149,.916,1.12],[.588,.88,.877]],
  },

  whirligig: {
    business: [
      [.146,'felt',.092,1.13,B],[.2,'ratchet',.139,1.13,A],
      // Two revolutions, back past the queen at .438 and .677.
      [.28,'string',.043,.529,A],[.28,'reverse',.028,.437,-.32],[.321,'air',.093,1.39,-.506],
      [.369,'reverse',.036,.55,-.487],[.408,'air',.112,1.413,-.21],
      [.439,'string',.042,.73,-.125],[.439,'reverse',.036,.608,-.112],[.471,'air',.113,1.324,-.186],
      [.508,'reverse',.031,.551,-.423],[.539,'air',.097,1.217,-.51],
      [.578,'reverse',.034,.472,-.449],[.603,'air',.117,1.156,-.237],
      [.643,'reverse',.028,.412,-.155],[.72,'skid',.078,1.255,A],[.722,'clap',.165,1.26,A],
      [.79,'felt',.106,1.586,A],
    ],
    pawn: [[.289,1.043,1.165],[.686,.88,.961]],
    partner: [[.146,.979,1.123],[.77,.961,.868]],
  },

  yawn: {
    business: [
      [.14,'air',.116,1.514,B],[.329,'air',.155,.904,A],[.33,'hinge',.058,.937,A],
      [.628,'wood',.152,1.15,A],[.63,'cork',.179,1.049,A],
      [.78,'air',.17,.652,B],[.78,'hinge',.07,.542,B],
    ],
    pawn: [[.333,1.083,.899],[.78,.848,.648]],
    partner: [[.14,.841,1.126],[.58,.918,.963]],
  },
} satisfies Record<Id,Part>
