import {
  type Score, pose as m, back, brow, cheek, chest, chin, down, ear,
  finger, fist, high, hip, hold, hush, mask, palm, point, pole, push, scoop, star, stop, wait
} from './marks'

const tap=fist(.155,.41,.289,.13)
const twist=fist(.193,.333,.274,1.63)
const catchDrop=palm(.132,.33,.302,.65)
const test=finger(.089,.445,.304,2.26)
const lather=palm(.302,.776,.135,.44)
const plug=fist(.303,.643,.127,.38)
const fan=palm(.256,.535,.245,.91)

// После отключения. Two weeks without hot water. Suddenly the pipe knocks.
export const bath: Score = {
  p: [ // Test the first drop. Splash the others with both hands.
    m('smug',test,catchDrop,{nod:.285,look:-.22}),
    m('oops',chin,catchDrop,{nod:.146,tilt:.177,rise:-.064}),
    m('smile',stop,high,{turn:.193,lean:-.065,rise:.134}),
    m('smile',high,wait,{turn:-.318,tilt:.21,rise:.081}),
  ],
  n: [ // Feel it with one ear. Apply shampoo. Don't spare the mane.
    m('oops',ear,hip,{look:-.287,tilt:-.246}),
    m('smile',lather,plug,{nod:.174,turn:.207}),
    m('smile',plug,lather,{tilt:.217,turn:-.241}),
    m('smug',high,back,{turn:.324,nod:-.286,rise:.104}),
  ],
  b: [ // Sing an exploratory note, hand on heart. A full opera follows.
    m('oops',ear,hush,{nod:.212,tilt:-.223}),
    m('kiss',chest,chest,{look:.248,rise:.073}),
    m('shock',ear,chest,{turn:.22,nod:-.24,lean:.047,rise:.16}),
    m('smile',palm(.312,.766,.109),high,{turn:-.257,tilt:-.177,nod:-.21}),
  ],
  r: [ // Get a grip on the stopcock and open it with both hands.
    m('angry',tap,twist,{turn:.39,rise:-.105}),
    m('angry',twist,tap,{turn:-.315,tilt:.23,rise:.08}),
    m('smug',hip,hip,{nod:-.151,look:.31,rise:.094}),
    m('smile',pole,hip,{turn:-.27,lean:.081}),
  ],
  q: [ // The wrist is a thermometer. Then a little steam for the face.
    m('smug',palm(.118,.409,.3,1.41),hip,{nod:.233,look:.202}),
    m('oops',fan,hip,{lean:.079,nod:-.092}),
    m('smile',fan,fan,{nod:-.17,tilt:.124,rise:.073}),
    m('smug',lather,ear,{nod:-.111,turn:-.397,tilt:-.163}),
  ],
  k: [ // One finger on the tap, then receive the shower like a decoration.
    m('angry',tap,hip,{look:.274,nod:.24,turn:.19}),
    m('smug',twist,point,{turn:-.18,tilt:.103}),
    m('smile',chest,high,{nod:-.182,turn:.247,rise:.138}),
    m('smile',palm(.28,.383,.187,.67),wait,{nod:-.24,turn:-.348,rise:.097}),
  ],
}

// В соседней квартире холодно. The neighboring flat gets the cold spurt.
export const doused: Score = {
  p: [ // Scoop a handful, splash straight into one's own face.
    m('smile',scoop,scoop,{nod:.263,rise:-.11}),
    m('oops',push,push,{nod:.153,rise:.067}),
    m('shock',mask,mask,{tilt:.138,nod:-.162,rise:-.07}),
    m('sad',mask,down,{nod:.236,look:-.28,tilt:-.22}),
  ],
  n: [ // Block the ears one at a time. Try to shake out the water.
    m('smug',hip,hip,{turn:.254,tilt:.14}),
    m('oops',plug,back,{tilt:-.29}),
    m('scared',plug,plug,{tilt:.198,turn:-.245,nod:.103}),
    m('sad',hold,plug,{turn:.213,tilt:-.327,nod:.224}),
  ],
  b: [ // Find a leak overhead and mime a tiny umbrella.
    m('shock',point,wait,{look:.325,nod:-.169}),
    m('scared',brow,chest,{turn:.302,nod:-.14,tilt:.178}),
    m('oops',brow,pole,{lean:.063,turn:-.36,rise:-.115}),
    m('sad',chin,cheek,{tilt:.18,nod:.228,rise:-.125}),
  ],
  r: [ // Stop one leak, discover another, end up plugging both.
    m('angry',test,hip,{turn:.39,nod:.26}),
    m('shock',stop,tap,{turn:-.39,look:-.336}),
    m('scared',stop,high,{tilt:.225,lean:.071,rise:.106}),
    m('oops',high,stop,{nod:.24,turn:.41,lean:-.048}),
  ],
  q: [ // Search for a single dry curl. Inspect the fingertips.
    m('smug',cheek,hip,{turn:.311,nod:-.093}),
    m('shock',ear,high,{look:-.249,rise:.109}),
    m('oops',lather,lather,{nod:.198,tilt:-.19,turn:-.193}),
    m('sad',fan,down,{look:.334,nod:.31,rise:-.125}),
  ],
  k: [ // A bath fit for a king. Cold plunge. Scramble for the wrong tap.
    m('smug',chest,chest,{nod:-.133,turn:.203,rise:.088}),
    m('shock',star,high,{rise:.19,turn:-.24}),
    m('scared',twist,tap,{tilt:.17,nod:.242,rise:-.142,turn:.357}),
    m('sad',cheek,cheek,{nod:.203,tilt:-.255,rise:-.193}),
  ],
}
