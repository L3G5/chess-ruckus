import {
  type Score, pose as m, aside, back, belt, brow, cheek, chest, chin, down, ear,
  finger, fist, high, hip, hold, hush, mask, palm, point, scoop, star, stop, wait
} from './marks'

const desk=palm(.195,.299,.26,.57)
const page=palm(.096,.382,.294,.72)
const tick=finger(.126,.521,.307,.61)
const straight=palm(.313,.977,.083,.07)
const bent=fist(.323,.729,.089,.12)
const prop=fist(.158,.355,.269,1.19)
const book=palm(.149,.551,.325,.243)
const know=finger(.316,.659,.109,.165)

// Один вопрос. There is one question, and everyone wants to answer it.
export const handsUp: Score = {
  p: [ // Arm up. The other hand tries to push it higher.
    m('smile',know,desk,{turn:-.17,nod:-.09,rise:-.106}),
    m('smile',high,prop,{lean:.061,rise:.105}),
    m('smug',straight,hold,{turn:-.272,nod:-.17,rise:.178}),
    m('smile',straight,straight,{tilt:.168,turn:.198,rise:.176}),
  ],
  n: [ // Start the answer before being called, then change hands.
    m('shock',high,back,{turn:-.314,nod:-.139}),
    m('oops',hush,bent,{turn:.223,tilt:.161,rise:-.099}),
    m('smile',back,star,{turn:.351,nod:-.201,rise:.164}),
    m('smug',aside,chest,{turn:.197,look:.269}),
  ],
  b: [ // Pass a little hint. When the bell goes, take the credit.
    m('smug',hush,wait,{turn:.304,look:.32}),
    m('kiss',palm(.224,.592,.239,.78),ear,{turn:-.45,tilt:.162}),
    m('smile',point,chest,{nod:-.103,lean:-.04}),
    m('smug',chest,chest,{nod:-.21,rise:.154}),
  ],
  r: [ // Rap the desk with a knuckle. Stand to attention.
    m('angry',prop,desk,{nod:.13,rise:-.103}),
    m('angry',bent,desk,{look:.208,turn:.219,rise:.122}),
    m('smug',down,down,{nod:-.16,rise:.158}),
    m('smile',brow,down,{look:-.265,turn:-.157}),
  ],
  q: [ // Open the class register, run down the list, choose a name.
    m('smug',tick,page,{look:-.217,nod:.264}),
    m('smug',desk,desk,{nod:.201,turn:.18,look:.346}),
    m('smile',aside,hip,{look:.31,turn:.294,rise:.081}),
    m('smug',hip,point,{turn:-.207,tilt:-.171,nod:-.09}),
  ],
  k: [ // Set the question. Wait smugly. Get carried away and answer it.
    m('angry',finger(.129,.37,.276,2.41),hip,{nod:.204}),
    m('smug',chin,hip,{turn:.24,look:-.476,tilt:.129}),
    m('smile',star,hip,{nod:-.097,turn:-.295,rise:.13}),
    m('smile',chest,high,{nod:-.12,tilt:-.19,rise:.166}),
  ],
}

// Остальной класс. Every name in the register suddenly seems to be theirs.
export const hiding: Score = {
  p: [ // Hide under a book, then peer over its edge.
    m('scared',page,page,{nod:.288,rise:-.08}),
    m('shock',book,book,{nod:.027,rise:-.173}),
    m('oops',book,desk,{look:-.35,tilt:-.197,rise:-.063}),
    m('sad',mask,mask,{nod:.26,rise:-.245}),
  ],
  n: [ // Pretend to write at speed. Wrong way up.
    m('smug',tick,desk,{nod:.205,turn:-.273}),
    m('scared',finger(.164,.33,.271,2.2),page,{turn:.264,nod:.315,rise:-.086}),
    m('oops',tick,stop,{look:.38,tilt:.274}),
    m('sad',chin,page,{turn:-.32,nod:.219,tilt:-.233}),
  ],
  b: [ // Listen hard for a prompt, then indicate the source.
    m('oops',ear,desk,{tilt:-.169,turn:.284}),
    m('scared',ear,ear,{look:-.465,turn:-.12,rise:.12}),
    m('shock',aside,hush,{turn:.279,look:.352}),
    m('sad',chin,chin,{nod:.269,tilt:.21,rise:-.095}),
  ],
  r: [ // Fold up like a hinged desk. Stay folded through the bell.
    m('angry',desk,desk,{rise:.072}),
    m('scared',prop,prop,{nod:.212,lean:-.063,rise:-.145}),
    m('oops',brow,desk,{look:.305,nod:.28,rise:-.218}),
    m('sad',brow,brow,{nod:.136,rise:-.264}),
  ],
  q: [ // Offer a neighbor's services. Realize the teacher can see the arm.
    m('smug',aside,hip,{turn:.36,look:.216}),
    m('shock',know,wait,{turn:-.198,tilt:.186,rise:.087}),
    m('oops',back,back,{nod:.059,turn:-.42,look:.393}),
    m('sad',cheek,back,{tilt:-.228,nod:.172,rise:-.104}),
  ],
  k: [ // Raise a hand to ask to leave. Accidentally volunteer.
    m('smug',point,belt,{nod:-.076,turn:.219,rise:.092}),
    m('shock',star,wait,{turn:-.255,look:.307,rise:.142}),
    m('scared',finger(.169,.404,.293,1.415),cheek,{nod:.222,tilt:.113,rise:-.093}),
    m('oops',scoop,scoop,{look:-.341,tilt:-.225,nod:.175,rise:-.157}),
  ],
}
