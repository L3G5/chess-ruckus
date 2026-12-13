import {
  type Score, pose as m, aside, back, belt, brow, cheek, chest, chin, down, ear,
  finger, fist, high, hip, hold, hush, mask, palm, point, pole, push, scoop, star, stop, wait
} from './marks'

const pan=fist(.16,.33,.279,.43)
const lift=fist(.25,.724,.213,.17)
const plate=palm(.172,.39,.279,1.21)
const ladle=fist(.238,.531,.224,.12)
const peel=fist(.316,.838,.091,.34)
const fork=finger(.243,.418,.218,.63)
const wipe=palm(.219,.56,.26,1.147)
const balance=palm(.3,.374,.134,.111)

// Масленица. Cooks keep their eyes on the pancake as it sails up.
export const cooks: Score = {
  p: [ // Bounce a little pan, then snatch a bite before it lands.
    m('smile',pan,hip,{nod:.224,rise:-.12}),
    m('smile',lift,back,{nod:-.235,turn:.25,rise:.138}),
    m('smug',chin,plate,{tilt:.18,nod:.107}),
    m('kiss',hush,plate,{look:-.382,turn:-.244}),
  ],
  n: [ // All that winding up to flick it off the end of the nose.
    m('smug',back,belt,{turn:.407,nod:.235,rise:-.084}),
    m('oops',pole,wait,{turn:-.316,nod:-.318,rise:.148}),
    m('smile',star,back,{turn:.318,nod:-.15,tilt:.167}),
    m('smug',hip,hip,{turn:-.343,nod:-.22}),
  ],
  b: [ // Give the crossing a blessing. Follow the flight with one finger.
    m('smug',fork,chest,{nod:.135,turn:.187}),
    m('shock',point,chest,{look:.164,nod:-.225}),
    m('smile',aside,ear,{look:.304,turn:.452,nod:-.117}),
    m('smug',ear,chest,{tilt:-.174,nod:.142}),
  ],
  r: [ // Such a heavy pan takes two hands. Freeze at full extension.
    m('angry',pan,pan,{rise:-.154,nod:.225}),
    m('smug',lift,lift,{nod:-.184,rise:.158}),
    m('smile',hold,hold,{look:.314,tilt:.149,nod:-.142}),
    m('smug',hip,hip,{turn:.255,nod:-.117,rise:.115}),
  ],
  q: [ // A tiny wrist flick. Take the applause before the landing.
    m('smug',ladle,hip,{turn:-.335,nod:.12}),
    m('smile',high,hip,{turn:.193,tilt:-.208,nod:-.214}),
    m('smug',chest,back,{turn:-.313,nod:.229,rise:-.081}),
    m('smile',balance,high,{turn:.23,nod:-.118,rise:.11}),
  ],
  k: [ // Turn the pan upside down. Look up. Claim it was intentional.
    m('smug',fist(.192,.325,.245,2.3),plate,{nod:.262}),
    m('shock',brow,wait,{look:.288,turn:.237,nod:-.21,rise:.127}),
    m('smile',star,chest,{turn:-.248,tilt:.134,nod:-.111}),
    m('smug',chest,hip,{nod:-.174,rise:.132}),
  ],
}

// Встречающая сторона. Every guest saw it coming and still missed the catch.
export const guests: Score = {
  p: [ // Offer a plate. Look under it. Where did the pancake go?
    m('smile',plate,plate,{nod:-.076}),
    m('shock',plate,plate,{nod:-.296,turn:.243,rise:.14}),
    m('oops',scoop,scoop,{nod:.34,rise:-.169}),
    m('sad',high,stop,{turn:-.298,tilt:.285,nod:-.214,rise:.058}),
  ],
  n: [ // Open wide. It has landed on an ear.
    m('smile',back,back,{turn:-.267,nod:.195,rise:-.066}),
    m('shock',down,balance,{nod:-.336,rise:.138}),
    m('scared',peel,back,{turn:.32,tilt:-.237,nod:.118}),
    m('sad',hold,ear,{look:.31,tilt:.204,nod:.224}),
  ],
  b: [ // Trace a very accurate trajectory, never move the plate.
    m('smug',fork,plate,{turn:-.341,nod:.139}),
    m('shock',star,plate,{look:.337,nod:-.242,rise:.107}),
    m('oops',aside,plate,{look:.343,turn:.46,tilt:.208}),
    m('sad',chin,plate,{nod:.268,rise:-.099}),
  ],
  r: [ // First a basket, then a roof, then a dripping roof.
    m('smile',scoop,scoop,{nod:.098,rise:-.071}),
    m('shock',stop,stop,{nod:-.144,rise:.092}),
    m('scared',brow,brow,{nod:.098,rise:-.164}),
    m('sad',wipe,wait,{turn:-.23,nod:.207,tilt:-.18}),
  ],
  q: [ // Blow to cool it in flight. Dab the evidence off one cheek.
    m('smug',plate,hip,{turn:-.199,look:.29}),
    m('kiss',push,hip,{turn:.27,nod:-.271,rise:.136}),
    m('shock',mask,cheek,{tilt:-.203,nod:.136,rise:-.113}),
    m('oops',wipe,down,{turn:-.353,nod:.177}),
  ],
  k: [ // The crown makes a surprisingly effective pancake mold.
    m('smile',fork,plate,{nod:.213,turn:.226}),
    m('shock',high,high,{nod:-.245,rise:.171}),
    m('scared',ear,ear,{nod:.216,tilt:.142,rise:-.215}),
    m('sad',peel,hold,{nod:.118,tilt:-.244,look:.287,rise:-.097}),
  ],
}
