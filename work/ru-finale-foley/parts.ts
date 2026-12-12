import type { finales } from '../ru-finales'
import type { Cue } from './index'

// The pen scratches twice. The same scratch, dragged across a string,
// tells us how often this pupil has actually been to her lesson.
function bow(mark:number, pitch:number, x:number): Cue[] {
  return [[mark,'paper',.067,1.51,x],[mark,'string',.101,pitch,'A']]
}

function snip(mark:number, x:number, force:number): Cue[] {
  return [[mark-.021,'paper',.093*force,1.6,x],[mark,'shutter',.13*force,1.46,x]]
}

// One defective leg sticks in exactly the same spot on the return trip.
function drag(start:number, end:number, from:number, to:number): Cue[] {
  const length = end-start
  return [[start,'wood',.119,.83,from],[start+.23*length,'felt',.131,.64,from*.69],
    [start+.5*length,'hinge',.086,.71,0],[start+.74*length,'felt',.121,.71,to*.69],
    [end,'stamp',.176,.728,to]]
}

function steps(mark:number, delay:number, gain:number): Cue[] {
  return [[mark,'wood',gain,.831,'B'],[mark+delay,'wood',gain*.84,1.047,'A']]
}

// F3, F4, F5. The fork rings on the first overtone of the top note.
const fork = 349.23*4/1285
const tenor = 349.23/352

export const parts = {
  'mate-p': [
    [.185,'opening',.129,1.041],[.32,'paper',.115,1.04,-.114],[.661,'ending',.128,1.097],
    [1.171,'opening',.133,1.068],[1.38,'paper',.084,1.51,-.09],[1.469,'paper',.065,1.32,-.114],
    [2.19,'clap',.133,1.189,-.13],[2.273,'paper',.1,.86,-.111],[2.546,'opening',.136,.996],
    [3.251,'opening',.134,.947],[3.681,'ending',.13,1.095],
    [4.14,'paper',.109,.81,'A'],[4.164,'opening',.101,.915],
    ...bow(4.31,1.5,-.71),...bow(4.49,1.714,-.43),...bow(4.65,1.464,-.71),
    [4.65,'hinge',.064,1.354,'A'],...bow(4.81,1.88,-.43),
  ],
  'mate-n': [
    [.174,'opening',.131,1.06],[.47,'felt',.125,.81],[.675,'ending',.115,1.18],
    [1.193,'opening',.142,1.082],[1.317,'glove',.118,.939,.074],[1.43,'clap',.187,.964,-.26],
    [2.28,'glove',.143,1.21,-.36],[2.294,'opening',.134,.945],
    [2.58,'glove',.149,1.041,-.13],[2.592,'ending',.127,1.07],
    [3.162,'opening',.133,.943],
    [4.145,'opening',.148,1.125],[4.27,'cork',.16,1.19,-.22],[4.46,'air',.095,1.3],
    [4.68,'wood',.19,1],[4.713,'knock',.121,1.215],
  ],
  'mate-b': [
    [.201,'opening',.126,.912],[.644,'ending',.11,.997],
    [1.204,'opening',.149,1.016],[1.455,'glove',.079,1.31,-.266],[1.687,'ending',.144,1.099],
    [2.26,'opening',.118,.895],[2.39,'glove',.083,1.31,.266],[2.888,'glass',.069,1.342,.23],
    [3.108,'gasp',.082,1.207],[3.35,'ending',.148,1.15],
    [4.114,'opening',.126,.908],
    ...snip(4.25,.28,.865),...snip(4.48,.19,1),...snip(4.71,.07,1.13),
  ],
  'mate-r': [
    [.178,'opening',.149,1.054],[.644,'ending',.124,1.084],
    [1.16,'opening',.131,1.019],...drag(1.16,1.73,-.27,.26),
    [2.296,'opening',.12,.842],[3.199,'ending',.132,1.119],[3.414,'glove',.086,1.26],
    [4.16,'glass',.079,1.211,.843],[4.34,'glass',.09,1.211,.843],
    [4.185,'opening',.117,.92],...drag(4.3,4.84,.26,-.27),
  ],
  'mate-q': [
    [.314,'whisper',.103,.833],[.636,'opening',.128,1.022],
    [1.283,'opening',.137,.952],[1.532,'felt',.071,1.116],
    [2.181,'paper',.121,.874,-.351],[2.401,'opening',.13,.979],
    [3.25,'opening',.127,1.005],[3.49,'glove',.087,1.141],[3.642,'ending',.126,1.057],
    [4.23,'opening',.131,1.08],[4.878,'paper',.078,1.128,-.35],
    [5.139,'ending',.148,1.112],[5.392,'air',.11,.79],
    [5.52,'stamp',.195,.88,.145],[5.532,'wood',.157,.761,.08],[5.694,'knock',.082,1.09,.08],
  ],
  smother: [
    [.219,'opening',.127,.98],[.24,'stamp',.157,.693,.2],[.268,'ratchet',.071,.88,.89],
    [.6,'stamp',.133,.746,-.24],[.63,'knock',.117,.945,.89],
    [1.19,'hinge',.079,1.112,.862],[1.235,'ending',.139,1.105],[1.61,'felt',.103,.966,.041],
    [2.19,'spring',.087,1.037],[2.369,'ending',.15,1.082],[2.62,'wood',.178,.99],
    [2.665,'knock',.111,1.15],[3.34,'opening',.16,1.115],
    // A request to pass the change gets an indignant correction. No coins.
    [4.158,'opening',.138,.942],[4.33,'glove',.108,1.147,.25],[4.581,'ending',.148,1.078],
  ],
  scholar: [
    [.195,'opening',.138,.98],[.39,'paper',.111,1.632,.513],[.43,'felt',.093,1.47,.48],
    [.69,'ending',.111,.99],[1.319,'opening',.144,1.129],[1.54,'wood',.146,1.075],
    [2.16,'opening',.132,.996],[2.3,'glove',.109,1.219,.33],
    [3.21,'knock',.181,1.509,.412],[3.22,'paper',.088,1.21,.412],[3.43,'opening',.152,1.048],
    // The queen addresses the very point to which the pencil was aimed.
    [4.27,'whisper',.109,.954],[4.488,'ending',.089,1.096],
  ],
  fool: [
    [.337,'opening',.135,.956],
    [1.31,'ending',.147,1.123],[1.334,'glass',.085,.971,.225],[1.409,'glass',.061,.973,.225],
    [2.345,'opening',.142,1.124],[3.141,'opening',.116,.916],
    [3.33,'knock',.114,1.72,.311],[3.54,'knock',.108,1.712,.311],
    // He discovers he can time the egg in games. Same pitch, different job.
    [4.2,'knock',.088,1.72,.78],[4.2,'opening',.124,1.039],
    [4.43,'knock',.08,1.72,.78],[4.66,'knock',.094,1.72,.78],[4.66,'ending',.125,.977],
  ],
  hatch: [
    [.182,'opening',.134,.984],[.31,'glove',.085,1.19],[.645,'ending',.129,1.012],
    [1.218,'opening',.136,1.007],[1.428,'air',.092,1.111],[1.66,'wood',.153,1.08],
    [2.37,'ending',.12,1.075],[3.177,'opening',.114,.916],[3.722,'glove',.083,1.261],
    // Opposite ears, one involuntary hoof. Save the horse voice for the relief.
    [4.121,'felt',.101,.681,-.4],[4.184,'ending',.129,.843],
    [4.251,'felt',.094,.964,-.74],[4.32,'knock',.13,1.15],
    [4.367,'felt',.111,.711,-.4],[4.49,'felt',.105,.925,-.74],[4.56,'knock',.122,1.164],
    [4.61,'felt',.101,.74,-.4],[4.732,'felt',.093,.906,-.74],[4.8,'knock',.115,1.16],
  ],
  castle: [
    [.167,'opening',.147,.994],[.648,'ending',.126,1.135],
    [1.153,'opening',.127,.914],[1.435,'air',.106,.849],[1.61,'stamp',.19,.886,.139],
    [1.768,'wood',.094,.817,.193],[2.24,'knock',.114,1.166,-.473],
    [2.49,'knock',.113,1.163,-.084],[2.74,'knock',.11,1.172,.224],[2.744,'opening',.133,.947],
    [3.33,'hinge',.074,.88,.317],[3.494,'ending',.141,1.116],
    [4.196,'glove',.096,.878,0],[4.25,'stamp',.186,.896,.139],[4.46,'opening',.128,1.034],
    [4.61,'knock',.109,1.17,-.29],
  ],
  double: [
    [.25,'glass',.124,fork,-.263],[.615,'opening',.123,1.045],
    [1.19,'opening',.109,1.013],[1.698,'aria',.091,tenor/2],
    [2.25,'glass',.124,fork,-.263],[2.628,'ending',.119,1.057],
    [3.39,'opening',.125,1.161],[3.759,'aria',.117,tenor],
    // Only the singer is meant to take a solo. The fork joins in by itself.
    [4.15,'ending',.129,1.375],[4.301,'aria',.104,tenor*1.5],
    [4.45,'aria',.145,tenor*2],[4.45,'glass',.082,fork,-.263],[4.45,'string',.059,349.23/293.66,-.263],
  ],
  rush: [
    [.154,'opening',.141,.957],[.31,'paper',.123,.695,.35],[.391,'wood',.107,.747,.32],
    [1.31,'knock',.126,1.26,.053],[1.418,'opening',.129,.984],[1.682,'ending',.121,.962],
    [2.32,'opening',.123,.858],
    [3.27,'knock',.153,1.26,.089],[3.272,'opening',.139,.991],
    [4.173,'ending',.143,1.046],[4.33,'paper',.135,.697,.508],[4.347,'stamp',.142,.88,.48],
    [4.542,'felt',.131,.804,.344],[4.817,'felt',.121,.966,.708],
  ],
  quiet: [
    [.22,'wood',.138,.827,'B'],[.441,'opening',.124,.96],
    [1.313,'opening',.101,.848],[1.642,'ending',.102,.874],
    [2.158,'opening',.138,1.078],[2.34,'glove',.116,1.079],[2.605,'ending',.124,1.111],
    [3.057,'wood',.133,.873,'A'],[3.432,'ending',.129,1.05],
    // Leave the statue waiting. Only the other king and the hat move.
    [4.21,'air',.12,.948],[4.328,'wood',.145,.868],[4.379,'opening',.14,1.11],
    [4.68,'glass',.119,1.237,-.056],[4.689,'felt',.106,1.47,-.056],
  ],
  repeat: [
    ...steps(.23,.077,.119),...steps(.61,.077,.112),...steps(.99,.077,.108),...steps(1.37,.077,.106),
    [.431,'opening',.125,.993],[1.184,'opening',.13,.948],[1.676,'felt',.107,.945],
    [2.36,'ending',.125,1.021],[3.24,'glass',.071,1.354],[3.659,'ending',.121,.973],
    // The two friends were always going the same way.
    [4.35,'opening',.116,.93],[5.153,'opening',.103,.944],
    ...steps(5.22,0,.079),...steps(5.52,0,.073),...steps(5.82,0,.071),
  ],
  fifty: [
    [.16,'knock',.096,1.17],[.16,'opening',.13,.971],[.39,'knock',.095,1.17],
    [.62,'knock',.096,1.17],[.62,'ending',.125,1.032],[.85,'knock',.112,1.182],
    [1.19,'glove',.092,1.128,.259],[1.362,'opening',.131,1.067],
    [2.156,'ending',.148,1.13],[2.26,'clap',.165,1.092,0],[2.59,'opening',.123,.934],
    [3.258,'ending',.118,.967],
    [4.164,'opening',.14,1.039],[4.224,'glove',.094,1.122,'A'],[4.341,'glove',.094,1.029,'B'],
    [4.723,'paper',.143,1.094,-.167],[4.781,'paper',.135,1.363,.166],[4.811,'glass',.062,1.38,0],
  ],
  bare: [
    [.164,'opening',.118,.868],[.29,'felt',.132,.728,-.145],
    [1.187,'opening',.132,1.023],[1.33,'felt',.152,.97,.144],
    [2.19,'opening',.123,.929],[2.616,'ending',.097,.887],[3.245,'ending',.126,1.062],
    [4.145,'opening',.146,1.013],[4.18,'paper',.165,.812,0],[4.214,'reel',.078,1.51,0],
    [4.365,'glove',.092,1.353,'A'],[4.396,'glove',.095,1.195,'B'],
    // Each tie straightens on one of the two upbeats.
    [4.47,'string',.1,1,0],[4.63,'string',.082,1.25,'A'],[4.79,'string',.087,1.5,'B'],
  ],
  resign: [
    [.26,'opening',.098,.971],[.637,'ending',.082,.912],
    [1.29,'glove',.104,1.13],[1.32,'knock',.095,1.072,-.054],[1.483,'ending',.124,1.087],
    [1.819,'gasp',.094,.777,'B'],
    // Repeat the confession, this time loud enough to send it down the wire.
    [2.26,'opening',.201,1.165],[2.637,'ending',.187,1.072],
    [3.26,'knock',.101,1.087,-.414],[3.333,'opening',.116,1.041],[3.636,'chirp',.071,1.636,-.4],
    [4.277,'ending',.126,1.057],[5.172,'whisper',.122,.983],[5.341,'opening',.104,.956],
    [5.681,'glove',.08,1.29,-.099],[5.83,'felt',.121,1.41,'B'],
  ],
} satisfies Record<typeof finales[number]['id'],Cue[]>
