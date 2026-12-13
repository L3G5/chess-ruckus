import {
  type Score, pose as m, aside, back, belt, brow, cheek, chest, chin, down, ear,
  finger, fist, high, hip, hold, hush, mask, palm, point, pole, push, scoop, star, stop, wait
} from './marks'

const rail = fist(.311,.712,.14)
const fare = palm(.136,.397,.299,.84)
const seam = palm(.153,.54,.316,.024)
const bell = finger(.291,.674,.147,.216)
const glass = palm(.268,.673,.224,.087)

// На электричке. Inside the train, each passenger has a different job.
export const aboard: Score = {
  p: [ // A child sends a kiss through the glass, then chases it with a wave.
    m('smile',rail,wait,{look:.31,rise:.13}),
    m('kiss',chin,glass,{turn:.26,nod:-.13,tilt:.14}),
    m('smile',stop,rail,{look:-.27,bow:.038,rise:.12}),
    m('smile',high,pole,{tilt:-.27,lean:.07,rise:.21}),
  ],
  n: [ // Catch the overhead strap with the wrong hand, swing underneath.
    m('oops',high,back,{look:.38,turn:.24,rise:.15}),
    m('smile',pole,hold,{turn:-.36,tilt:.18,lean:.079}),
    m('smug',pole,wait,{turn:.34,tilt:-.105,rise:.11}),
    m('smile',hip,pole,{turn:.61,lean:-.077,tilt:.18}),
  ],
  b: [ // Broadcast the next stop. Cup an ear for a correction from the back.
    m('smug',ear,hip,{tilt:-.22,look:.36}),
    m('shock',palm(.22,.59,.259,.53),chest,{turn:-.42,nod:-.16}),
    m('smile',aside,ear,{look:-.46,tilt:.17}),
    m('smug',ear,ear,{look:.22,turn:.26,nod:-.14,rise:.15}),
  ],
  r: [ // Two door leaves meet with a click. Check the seal.
    m('angry',stop,stop,{rise:.09}),
    m('smug',seam,seam,{nod:.19,rise:-.075}),
    m('angry',bell,seam,{look:-.36,tilt:.11}),
    m('smile',rail,rail,{turn:.19,rise:.12}),
  ],
  q: [ // Last ticket. Clip it twice and wave the carriage through.
    m('smug',bell,fare,{look:-.29,nod:.22,turn:.16}),
    m('smile',fist(.104,.561,.277,.48),fare,{nod:.08,lean:.047}),
    m('smug',rail,aside,{turn:-.33,nod:-.18}),
    m('smile',hip,high,{turn:.46,look:-.47,tilt:-.17,rise:.12}),
  ],
  k: [ // Consult a wristwatch, announce a punctual departure, pull the bell.
    m('angry',finger(.087,.475,.284,1.91),belt,{look:-.32,nod:.29}),
    m('smug',point,chest,{nod:-.115,turn:-.25,rise:.14}),
    m('smile',pole,hip,{look:.28,nod:-.138,lean:.055}),
    m('smug',hold,star,{turn:.43,nod:-.1,tilt:.13,rise:.11}),
  ],
}

// На платформе. The platform crowd is determined to get on anyway.
export const stranded: Score = {
  p: [ // The coin falls. A frantic scrape along the platform.
    m('smile',fare,back,{nod:-.12,turn:.25}),
    m('shock',down,scoop,{nod:.321,turn:-.39,rise:-.18}),
    m('scared',scoop,down,{nod:.21,turn:.4,lean:.077,rise:-.12}),
    m('sad',fare,cheek,{nod:.137,tilt:.27,look:.305}),
  ],
  n: [ // Full sprint. A perfect skid, still running on the spot.
    m('scared',hold,back,{turn:.43,rise:.09}),
    m('shock',back,rail,{turn:-.48,lean:.065,nod:-.22}),
    m('scared',stop,stop,{turn:.26,tilt:-.26,nod:.16}),
    m('sad',hip,back,{turn:-.536,nod:.26,tilt:.154}),
  ],
  b: [ // An urgent message mouth-to-glass. Listen. Nothing.
    m('scared',hush,chest,{nod:-.158,rise:.104}),
    m('shock',glass,glass,{nod:-.14,tilt:.16,turn:.22}),
    m('oops',ear,stop,{turn:-.375,look:-.39,tilt:-.194}),
    m('sad',down,ear,{tilt:.26,nod:.218,rise:-.094}),
  ],
  r: [ // Wedge the doors apart, get both palms neatly folded.
    m('angry',seam,seam,{rise:-.062}),
    m('oops',glass,glass,{rise:.14,nod:-.138}),
    m('shock',push,push,{nod:.212,rise:-.115}),
    m('sad',belt,belt,{nod:.275,tilt:-.13,rise:-.161}),
  ],
  q: [ // A magnificent farewell. Why is the luggage on board?
    m('smug',high,hip,{turn:-.3,nod:-.197}),
    m('shock',brow,wait,{turn:.245,look:-.36}),
    m('angry',aside,chest,{nod:.092,look:.29,turn:.223}),
    m('oops',mask,hip,{nod:.273,tilt:-.131}),
  ],
  k: [ // Stop the doors by royal order. Catch the train by the nose.
    m('angry',point,hip,{turn:-.375,rise:.13}),
    m('shock',glass,glass,{turn:.452,rise:.196,nod:-.11}),
    m('scared',mask,seam,{turn:.132,look:-.34,nod:.11,rise:-.106}),
    m('sad',palm(.2,.38,.29),down,{nod:.32,turn:-.294,tilt:.2,rise:-.185}),
  ],
}
