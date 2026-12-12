import type { trios } from '../ru-trios'
import type { Cue } from './index'

// Hidden behind the rooks, the king manages seven very audible steps.
const steps: Cue[] = Array.from({length:7},(_,i) => [
  .632 + (3.02-.632)*(i+1)/7, 'wood', [.083,.104,.087,.096,.083,.073,.122][i],
  i%2 ? 1.04 : .89, 'B',
])

function wheel(mark:number, x:number): Cue[] {
  return [[mark,'wood',.12,.666,x],[mark+.027,'knock',.087,.92,x-.12]]
}
function cough(mark:number, gain:number): Cue[] {
  return [[mark-.044,'gasp',.064*gain,1.26],[mark,'grunt',.117*gain,1.41],
    [mark+.025,'whisper',.108*gain,.83]]
}
function flight(start:number, end:number, from:'A'|'C', strength:number): Cue[] {
  return [[start,'glove',.102*strength,1.2,from],[(start+end)/2,'air',.091*strength,1.18,'B'],
    [end,'wood',.174*strength,1.24,'B']]
}

export const parts = {
  compartment: [
    [.224,'opening',.13,.99],[.572,'glove',.086,1.1,'C'],[.89,'felt',.115,.83,'B'],
    [1.188,'opening',.124,.93],[1.54,'ending',.104,1.015],
    // The jolt starts at the far seat. The bag knocks twice on the floor.
    [2.25,'stamp',.155,.68,1.26],[2.311,'air',.096,.83,0],[2.372,'wood',.099,.88,-1.14],
    [2.431,'wood',.142,.74,.754],[2.445,'shutter',.073,.94,.754],[2.563,'wood',.091,.9,.754],
    [2.61,'ending',.142,1.14],...wheel(2.763,.39),...wheel(3.003,-.38),
    [3.251,'question',.121,1.02],[4.184,'opening',.142,1.096],[4.528,'ending',.129,.92],
    [4.711,'glove',.077,1.24,-.28],
  ],
  textbook: [
    [.173,'opening',.138,1.08],[.289,'paper',.113,.847,-1.07],[.557,'ending',.113,1.114],
    [1.205,'question',.13,1.07],[1.34,'paper',.089,1.36,-1.01],
    [2.218,'opening',.117,1.03],[2.543,'ending',.119,1.1],
    // The mother's two accents are quoted back to her on the page.
    [3.26,'opening',.13,1.03],[3.296,'knock',.085,1.2,'B'],
    [3.57,'ending',.123,1.18],[3.625,'knock',.091,1.44,'B'],
    [4.249,'question',.116,.96],[5.146,'paper',.084,1.17,-1.01],
    [5.37,'opening',.112,1.03],[5.37,'knock',.124,1.2,-1.06],
    [5.61,'ending',.119,1.18],[5.61,'knock',.133,1.44,-.94],
  ],
  hide: [
    [.19,'opening',.109,1.04],[.432,'ending',.101,1.14],
    [.64,'felt',.103,1.07,'A'],[.78,'felt',.102,.96,'C'],...steps,
    [1.29,'opening',.116,.96],[2.24,'opening',.119,1.055],
    [3.208,'opening',.11,1.084],[3.526,'question',.103,.97],
    [4.17,'opening',.101,.87],[4.243,'glove',.076,1.46,'A'],[4.324,'glove',.071,1.32,'C'],
    [5.203,'ending',.126,1.09],[5.618,'opening',.109,.92],
  ],
  hitch: [
    [.183,'ending',.136,1.11],[.33,'air',.111,1.07,'B'],
    [.531,'wood',.158,1.08,'B'],[.561,'knock',.105,1.23,'B'],[.613,'stamp',.157,.74,'C'],
    [.904,'air',.089,.89,'C'],[1.174,'opening',.133,1.028],
    [1.368,'wood',.13,1.06,'B'],[1.404,'knock',.083,1.22,'B'],[1.512,'air',.088,.74,'C'],
    // The chase stops while the knight asks for the address.
    [2.232,'question',.132,1.04],[3.206,'opening',.12,.96],[3.545,'ending',.109,1.03],
    [4.168,'opening',.146,1.13],[4.431,'air',.103,.97,'B'],
    [4.66,'felt',.133,.81,.752],[4.699,'stamp',.157,.778,'C'],
  ],
  witness: [
    [.192,'opening',.127,.93],[.41,'knock',.106,1.33,-1.73],[.415,'glass',.071,.94,-1.73],
    [1.19,'opening',.138,1.08],[1.469,'glove',.089,1.08],[1.619,'wood',.135,1.114],
    [2.178,'ending',.135,1.03],[2.552,'felt',.089,1.29,'B'],
    [3.198,'question',.134,.94],[3.628,'glove',.103,1.19,'B'],
    [4.206,'opening',.119,.97],[4.402,'air',.089,1.08,'B'],
    [4.54,'knock',.126,1.31,'B'],[4.72,'knock',.1,1.08,'B'],[4.928,'wood',.137,.94,'B'],
  ],
  portrait: [
    [.235,'question',.124,1.07],[.529,'glove',.078,1.25,'B'],
    [1.209,'opening',.129,.922],[1.486,'ratchet',.09,1.06,-1.31],
    [2.161,'ending',.142,1.079],[3.119,'opening',.119,1.091],
    [3.463,'air',.087,1.14,'B'],[3.684,'wood',.144,1.26,'B'],
    // A single shutter on check. Let the king duck behind the pawn in peace.
    [4.224,'opening',.124,1.16],[4.224,'shutter',.166,.928,-1.32],
    [4.224,'string',.084,.75,-1.27],[4.363,'string',.071,1.0625,.46],[4.612,'wood',.161,.85,'C'],
    [5.177,'opening',.112,.91],[5.463,'felt',.096,.827,'C'],[5.703,'ending',.085,.927],
  ],
  promotion: [
    [.202,'opening',.143,1.05],[.38,'glove',.113,1.35,'C'],
    [.51,'cork',.126,1.36,.27],[.622,'air',.096,1.19,'B'],[.86,'wood',.159,1.28,'B'],
    [1.09,'glass',.102,.92,.56],[1.204,'ending',.142,1.11],
    [1.282,'glass',.058,1.21,.56],[1.328,'felt',.079,1.27,'B'],
    [2.212,'opening',.12,.94],[3.169,'whisper',.112,.971],[3.494,'opening',.088,.952],
    [4.233,'question',.119,1.018],
    // Keep the telephone out of earshot until it appears.
    [5.208,'opening',.105,.91],[5.287,'knock',.095,.94,.11],
    [5.438,'ratchet',.099,.97,-.19],[5.693,'ratchet',.091,1.23,-.19],
  ],
  pony: [
    [.236,'opening',.114,.97],[.473,'glove',.086,1.16,'A'],
    [1.263,'opening',.115,.931],[1.668,'ending',.119,1.064],
    [2.247,'opening',.106,1.055],[2.71,'felt',.081,1.25,'B'],
    // The pawn starts in its own voice, discovers the whinny and gets a
    // much smaller accidental echo from the one who taught it.
    [3.193,'opening',.12,1.12],[3.308,'hic',.131,1.35,'B'],[3.419,'hic',.139,1.15,'B'],
    [3.494,'ending',.102,1.13,'C'],[3.536,'glove',.078,1.62,.3],
    [3.63,'wood',.138,1.19,'B'],[3.661,'knock',.102,1.39,'B'],[3.736,'wood',.135,.97,'C'],
    [4.181,'opening',.117,.942],[4.819,'glove',.069,1.66,.3],[4.873,'knock',.106,1.39,'B'],
  ],
  snooze: [
    [.201,'opening',.114,.874],[.561,'felt',.09,.93,'B'],[.985,'air',.065,.73,'B'],
    [1.219,'opening',.127,1.061],[1.628,'felt',.081,1.08,'A'],
    [2.09,'whisper',.119,1.18],[2.269,'opening',.064,.896],
    // Three silent steps. One board creaks on the other side of the king.
    [3.04,'hinge',.059,.81,'C'],[3.334,'opening',.099,.881],
    [4.184,'opening',.118,.967],[4.535,'glove',.081,1.12,'A'],
    [5.191,'opening',.109,.92],[5.572,'question',.124,1.024],
  ],
  cough: [
    [.223,'question',.14,1.034],[.598,'felt',.084,1.09,'B'],
    ...cough(1.177,.889),[1.521,'opening',.109,.91],
    [2.209,'opening',.127,1.079],[2.584,'glove',.076,1.27,'C'],[2.959,'wood',.173,.851,'C'],
    ...cough(3.153,1),...cough(3.38,.88),[3.642,'ending',.121,1.09],
    [4.157,'paper',.102,1.58,-1.17],[4.232,'knock',.104,1.78,-1.17],
    [4.411,'paper',.111,1.58,-1.17],[4.487,'knock',.11,1.78,-1.17],[4.662,'opening',.126,.926],
    [5.271,'question',.142,1.061],[6.265,'opening',.144,.879],[6.567,'felt',.083,.89,'C'],
  ],
  shuttle: [
    [.212,'opening',.137,1.038],...flight(.45,.91,'A',1),
    [1.256,'opening',.128,1.05],[1.543,'ending',.107,1.12],
    [2.194,'opening',.135,1.026],...flight(2.52,2.96,'C',.87),
    [3.204,'opening',.111,.952],[3.493,'ending',.091,.916],
    [4.181,'opening',.128,1.072],...flight(4.4,4.81,'A',.8),
    // Four more catches in mime. Leave the entire sequence silent.
    [5.18,'question',.12,.974],
  ],
  mirror: [
    [.18,'opening',.122,1.113],[.539,'glove',.082,1.06,'A'],
    // Keep both copies in exact time. The knights keep their own voices.
    [1.209,'ending',.13,1.03],[1.421,'knock',.099,1.29],
    [2.209,'ending',.13,1.03],[2.421,'knock',.099,1.29],
    [3.119,'felt',.087,1.31],[3.354,'ending',.1,.883],
    [4.119,'felt',.087,1.31],[4.354,'ending',.1,.883],
    [5.284,'opening',.138,1.102],[5.568,'glove',.104,1.14,'B'],
    [6.198,'ending',.139,1.153],[6.448,'wood',.138,1.04,'C'],
    [6.485,'glass',.097,.901,.82],[6.57,'glass',.093,1.197,1.35],
  ],
} satisfies Record<typeof trios[number]['id'], Cue[]>
