import {
  type Score, pose as m, aside, back, belt, brow, cheek, chest, chin, down, ear,
  high, hip, hold, hush, mask, palm, point, pole, push, scoop, star, stop, wait
} from './marks'

type Partners=readonly [Score['p'],Score['p']]

/** A second task on both sides of every scene. The pawn at the far end
 * of the rank has as much reason to react as the pawn next to the king. */
export const partners = {
  train: [
    [ // Can't quite reach the strap. A little boost from the rolling stock.
      m('oops',high,hip,{nod:-.174,tilt:.212,rise:.086}),
      m('scared',pole,back,{turn:-.238,rise:.196}),
      m('smile',pole,chest,{turn:.336,tilt:-.221}),
      m('smug',pole,pole,{nod:-.161,rise:.151}),
    ],
    [ // Right on time. Wrong platform.
      m('smile',brow,back,{turn:.308,look:.241}),
      m('shock',point,chin,{turn:-.351,look:-.308}),
      m('oops',cheek,aside,{tilt:.186,rise:-.115}),
      m('sad',hip,down,{turn:.346,nod:.314,rise:-.126}),
    ],
  ],
  water: [
    [ // The first drop lands on a nose. Drink the next one.
      m('smug',point,hip,{look:.267,nod:-.16}),
      m('oops',hush,wait,{tilt:.19,rise:-.119}),
      m('kiss',back,back,{nod:-.283,rise:.169}),
      m('smile',chest,hip,{turn:.186,tilt:.211}),
    ],
    [ // Lift one hand out of the spray, right under the other spout.
      m('smile',stop,hip,{turn:-.22}),
      m('shock',high,back,{look:.36,nod:-.212}),
      m('scared',back,high,{turn:-.374,tilt:-.111}),
      m('sad',belt,belt,{nod:.271,rise:-.168}),
    ],
  ],
  school: [
    [ // Show a neighbor the answer on one palm.
      m('smug',hush,scoop,{look:-.282,turn:.192}),
      m('smile',stop,hip,{turn:.464,look:.306,rise:.102}),
      m('smug',chest,aside,{tilt:-.179,turn:-.318}),
      m('smile',hip,star,{turn:.175,nod:-.118}),
    ],
    [ // Sleep through the question, wake up as the bell rings.
      m('oops',cheek,chest,{tilt:-.226}),
      m('smile',cheek,belt,{nod:.274,tilt:-.361,rise:-.153}),
      m('shock',ear,ear,{nod:-.116,turn:.227,rise:.169}),
      m('oops',hold,wait,{turn:-.331,look:-.319,rise:-.065}),
    ],
  ],
  photo: [
    [ // Look official for the first flash. Blow a kiss for the second.
      m('smug',chest,belt,{nod:.134,turn:.193}),
      m('smile',down,down,{rise:.182}),
      m('kiss',chin,hip,{tilt:.224,turn:-.166}),
      m('smile',push,back,{nod:-.151,turn:.264}),
    ],
    [ // Rub out a spot, find the next one on the other cheek.
      m('smile',hip,chest,{turn:-.336}),
      m('oops',mask,hip,{turn:.186,tilt:-.21}),
      m('scared',back,mask,{turn:-.225,tilt:.226}),
      m('sad',cheek,cheek,{nod:.177,rise:-.146}),
    ],
  ],
  pancake: [
    [ // Toss from palm to palm, one last flick for luck.
      m('smile',scoop,hip,{turn:.318,rise:-.124}),
      m('smug',high,wait,{turn:-.377,nod:-.187,rise:.136}),
      m('smile',back,high,{turn:.245,tilt:-.144}),
      m('smug',star,hip,{nod:-.166,rise:.109}),
    ],
    [ // Raise a makeshift net, end up wearing it.
      m('smile',palm(.228,.427,.268,.39),stop,{nod:.188}),
      m('shock',high,high,{nod:-.211,rise:.17}),
      m('oops',brow,ear,{tilt:-.192,nod:.164,rise:-.154}),
      m('sad',mask,chin,{turn:.23,nod:.15}),
    ],
  ],
} as const satisfies Record<string,Partners>
