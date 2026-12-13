import {
  type Score, pose as m, aside, back, belt, brow, cheek, chest, chin, down, ear,
  finger, fist, high, hip, hold, hush, mask, palm, point, push, star, stop, wait
} from './marks'

const lens=fist(.152,.658,.294,.1)
const frame=palm(.217,.641,.268,.12)
const comb=palm(.307,.809,.145,.56)
const rabbit=finger(.295,.908,.084,-.16)
const tie=fist(.134,.424,.281,.782)
const grin=finger(.211,.479,.266,.74)

// Снимаю! Everyone in the front row knows about the second exposure.
export const insiders: Score = {
  p: [ // Duck into the front row. Up pop two ears.
    m('smile',wait,wait,{look:.26,rise:-.132}),
    m('smile',chin,chin,{tilt:.211,nod:-.122,rise:-.071}),
    m('smug',rabbit,rabbit,{turn:.127,rise:.204}),
    m('smile',rabbit,ear,{tilt:-.263,lean:.076,rise:.123}),
  ],
  n: [ // Hunt for the best profile, then offer the other one.
    m('oops',comb,hip,{turn:.177,tilt:-.154}),
    m('smile',back,hip,{turn:.654,look:-.352,nod:-.106}),
    m('smug',hip,back,{turn:-.69,look:.364,tilt:.172}),
    m('smile',point,point,{nod:-.146,rise:.175}),
  ],
  b: [ // Frame the group, take a picture. Take another from the hip.
    m('smug',frame,frame,{tilt:-.237,turn:.11}),
    m('smile',lens,lens,{nod:.071,rise:.093}),
    m('smug',hold,hold,{turn:-.324,look:.304,rise:-.106}),
    m('smile',chest,aside,{turn:-.369,look:-.188,tilt:.16}),
  ],
  r: [ // Gather everyone into the frame. Salute. Freeze.
    m('angry',stop,stop,{turn:-.211,look:.46}),
    m('smug',brow,down,{rise:.131}),
    m('smile',down,brow,{rise:.121,tilt:.128}),
    m('smug',down,down,{turn:.193,nod:-.111}),
  ],
  q: [ // Change poses between exposures without changing the smile.
    m('smug',comb,wait,{turn:.37,look:-.34}),
    m('smile',chin,hip,{tilt:-.171,turn:-.38,look:.377}),
    m('smile',hip,high,{tilt:.217,turn:.408,look:-.45,rise:.136}),
    m('kiss',push,hip,{turn:-.201,nod:-.149}),
  ],
  k: [ // Thinks he's directing the shot. Gives himself rabbit ears.
    m('smug',hush,hip,{nod:.128,turn:.283}),
    m('smile',point,chest,{nod:-.133,rise:.073}),
    m('smug',rabbit,rabbit,{rise:.139,tilt:-.154}),
    m('smile',ear,rabbit,{turn:.281,tilt:.217}),
  ],
}

// А нас предупредили? The other side keeps trying to fix the first picture.
export const outtakes: Score = {
  p: [ // A hand is still in shot. Duck too late for both exposures.
    m('smile',high,back,{turn:.291,rise:.106}),
    m('oops',mask,wait,{tilt:-.21,rise:-.031}),
    m('shock',down,down,{nod:.218,turn:-.303,rise:-.218}),
    m('sad',cheek,mask,{tilt:.284,look:-.239,rise:-.109}),
  ],
  n: [ // Mane in one eye. Shake it into the other.
    m('smug',hip,comb,{turn:-.241}),
    m('scared',brow,hip,{turn:.247,tilt:.25,rise:.11}),
    m('oops',back,brow,{turn:-.346,tilt:-.297}),
    m('sad',comb,comb,{nod:.242,tilt:-.185,rise:-.085}),
  ],
  b: [ // Take the promise of a bird literally. Follow its flight.
    m('smile',ear,belt,{look:-.428,turn:-.242}),
    m('shock',point,hip,{look:.36,nod:-.24,rise:.109}),
    m('scared',ear,star,{turn:-.537,look:-.339,tilt:.164}),
    m('oops',mask,chest,{nod:.25,rise:-.136}),
  ],
  r: [ // Straighten the tie. Pull it too tight.
    m('smug',tie,belt,{nod:.235,turn:.198}),
    m('oops',chin,tie,{nod:-.163,rise:.15}),
    m('scared',tie,tie,{tilt:-.188,nod:-.208,rise:.188}),
    m('sad',down,chest,{nod:.296,rise:-.162}),
  ],
  q: [ // One curl keeps springing back. Catch it in the act.
    m('smug',ear,hip,{look:.343,turn:-.316}),
    m('oops',comb,hip,{nod:-.063,tilt:.16}),
    m('angry',cheek,high,{turn:.361,look:-.41,rise:.127}),
    m('sad',comb,chest,{tilt:-.224,nod:.126,rise:-.091}),
  ],
  k: [ // Hold a grin with both hands. What's growing above the crown?
    m('smug',tie,tie,{turn:.278,nod:.167}),
    m('smile',grin,grin,{nod:-.09,tilt:.117,rise:.121}),
    m('shock',star,star,{nod:-.207,turn:-.162,rise:.174}),
    m('sad',ear,ear,{nod:.248,tilt:-.161,rise:-.174}),
  ],
}
