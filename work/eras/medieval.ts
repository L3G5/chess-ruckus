import * as b from '../writers-room/repertoire'
import { dub, type Duets } from './roles'
export { profiles } from './retinue'
export { captures, flirt } from './medieval-captures'

// The penniless court
export const book: typeof b = {
  ...b,
  openings: {
    standard: {
      p: dub(b.openings.standard.p!, {
        0: 'They spent our wages on a statue.',
        2: 'Who gets the king’s hat if he loses?',
        4: 'Oh, good. We’re the wall again.',
      }),
      n: dub(b.openings.standard.n!, {
        0: 'Squire! My horse! Oh, we walked here.',
        2: 'Our horses have taken the day off.',
      }),
      b: dub(b.openings.standard.b!, { 0: 'We are gathered here to hear the dirt.' }),
      r: dub(b.openings.standard.r!, { 0: 'Eight helmets. Seven chin straps.' }),
      q: dub(b.openings.standard.q!, { 0: 'Hush. The echo is learning my part.' }),
      k: dub(b.openings.standard.k!, {
        0: 'We ride at dawn. You wake us at noon.',
        1: 'Why is our statue facing the safe way?',
      }),
    },
    chess960: {
      ...b.openings.chess960,
      p: dub(b.openings.chess960.p!, { 1: 'Who let the jester give the orders?' }),
      n: dub(b.openings.chess960.n!, { 0: 'That was quite a banquet.' }),
      q: dub(b.openings.chess960.q!, { 0: 'Who seated us by singing voice?' }),
    },
    bughouse: {
      ...b.openings.bughouse,
      p: dub(b.openings.bughouse.p!, {
        0: 'Two kingdoms owe me wages now.',
        1: 'Mum, I can see the other war from here!',
      }),
      r: dub(b.openings.bughouse.r!, { 0: 'The other keep has a working gate.' }),
    },
  },
  moves: {
    ...b.moves,
    p: dub(b.moves.p, {
      0: 'My pay goes up the minute I get paid.',
      4: 'My helmet’s still one step behind me.',
      5: 'I can hear the cook from here.',
      7: 'The king bought a fucking statue?',
      9: ['Mother thinks I’m a knight.', 'If she asks, I’m looking for my horse.'],
      10: ['I’ve saved a crust for the siege.', 'All right. A crumb.'],
    }),
    n: dub(b.moves.n, {
      0: 'The plume adds a foot to the jump.',
      3: 'My squire usually does this bit.',
      7: ['I left my horse at the inn.', 'He’s just sent for his slippers.'],
      8: ['One small cup before the joust.', 'Can anyone see out of this cup?'],
    }),
    b: dub(b.moves.b, {
      0: 'I have here a list of unnamed dukes.',
      6: ['I did swear on the good book.', 'Luckily I keep a bad one.'],
    }),
    r: dub(b.moves.r, {
      0: 'Keep the drawbridge clear.',
      2: 'I could fit a siege through that gap.',
      3: 'Sound the alarm. Gently. He’s napping.',
      6: ['Who moved the west wall?', 'Oh. I’m on the east wall.'],
    }),
    q: dub(b.moves.q, {
      1: 'I require a lute and a taller balcony.',
      3: 'Hold the candles on my good side.',
      4: 'The cheap seats are across the moat.',
      6: ['The minstrels know when to come in.', 'Has anyone lowered the bridge?'],
    }),
    k: dub(b.moves.k, {
      0: 'Make the statue do this bit.',
      2: 'A little further from the peasants.',
      6: ['We shall meet them face to face.', 'Send the portrait.'],
    }),
  },
  earlyStride: dub(b.earlyStride, {
    0: 'One step for me. One to catch the hat.',
    1: 'Will somebody rattle a thank you?',
  }),
  atTheGate: dub(b.atTheGate, { 2: 'Goodbye, soup. Hello, meat in soup.' }),
  promotion: {
    q: dub(b.promotion.q, { 0: 'Finally. A hat with windows.' }),
    n: dub(b.promotion.n, {
      0: 'I’m a knight! Bow! Oh. I kneel first.',
      3: 'Where the hell am I to keep a horse?',
    }),
    b: dub(b.promotion.b, { 1: 'Do I get the sins in writing?' }),
    r: dub(b.promotion.r, {
      0: 'I get the keys! To what?',
      1: 'I’ve been promoted to standing guard.',
      2: 'I can see over my own hat!',
    }),
  },
  castle: dub(b.castle, {
    0: ['Is the moat deep?', 'Ask the last king.'],
    3: 'Keep still, Majesty. You’re jingling.',
    4: ['Are we safe here?', 'Take off the bell.'],
  }),
  shuffledCastle: dub(b.shuffledCastle, { 0: 'A royal muddle. All in order now.' }),
  standingKing: dub(b.standingKing, { 2: 'Behold the living statue.' }),
  enPassant: dub(b.enPassant, {
    0: ['You missed me!', 'Then who’s in this helmet?'],
    1: ['I was past you!', 'Your cloak wasn’t.'],
    2: 'The toll applies to runners too.',
    3: ['Treachery!', 'Custom, actually. Very old.'],
  }),
  standoff: dub(b.standoff, {
    0: ['You’re shaking.', 'It’s the turnip in my helmet.'],
    1: ['How’s your king?', 'Well fed. How’s yours?'],
    3: ['I’ve seen fiercer geese.', 'Don’t say geese. I was there.'],
    5: ['What do they pay you?', 'Respect. In arrears.'],
    6: ['Want to trade kings?', 'We did. On Tuesday.'],
    8: ['You miserable little bastard.', 'No titles. We’re equals here.'],
    9: ['They pay you for this shit?', 'Aye. In more of it.'],
  }),
  blocked: dub(b.blocked, {
    2: ['Are we besieging each other?', 'I brought enough bread for two.'],
    3: 'I suppose I’ll learn your name, then.',
  }),
  slap: dub(b.slap, {
    0: ['I challenge thee!', 'You challenged the air.'],
    1: ['Is that how your lot salute?', 'It is now.'],
    2: ['Take that!', 'I’m trying. Come closer.'],
    3: ['I accept your challenge.', 'I was swatting a gnat.'],
    5: 'A fan! How thoughtful.',
    6: ['It’s the weight of the armor.', 'Shall I lean in a bit?'],
    8: ['Ha! Right in the damn—', 'Breeze?'],
  }),
  rematch: dub(b.rematch, {
    0: 'There. All it took was a running start.',
    1: 'We’d only just been introduced!',
  }),
  interrupted: dub(b.interrupted, {
    0: 'Oi! I had a duel booked with that one!',
    2: 'But we’d already picked a meadow!',
  }),
  mock: dub(b.mock, {
    0: ['Ahem. “Fetch my other crown.”', 'And my other pawn.'],
    3: ['That’s our wages on her head.', 'It’s only the small one.'],
    4: ['The cow gives better concerts.', 'You’re on at dawn. Milk her.'],
    5: 'Who needs that many pear— Your Grace!',
    7: 'I love that bit. Now do my high C.',
  }),
  rude: dub(b.rude, {
    0: 'Counting the pearls, ma’am!',
    3: 'One lute, as ordered, my lady!',
    4: 'A single finger. On such a cold day.',
  }),
  drop: {
    ...b.drop,
    p: dub(b.drop.p, {
      0: 'New lord. Same old helmet.',
      1: 'Is this the war with the hot lunch?',
    }),
    n: dub(b.drop.n, { 0: 'Did the inn move too?' }),
    r: dub(b.drop.r, {
      0: 'Evening. Which gate am I guarding?',
      1: 'New keep. Old hinges.',
      2: 'Who was meant to lower the bridge?',
    }),
  },
  transfer: dub(b.transfer, { 0: ['Am I being ransomed?', 'A very small sum.'] }),
  alarm: dub(b.alarm, {
    0: 'Quick! Somebody else wear this!',
    2: 'Sculptor! A little faster!',
    4: 'You there! Be a door!',
    6: 'Is there a saint for this?',
    7: 'We are prepared to double your turnips.',
    8: 'Oh shit. They know which one’s me.',
  }),
  uncovered: dub(b.uncovered, { 0: ['Where’s our cover?', 'It bowed.'] }),
  doubleCheck: dub(b.doubleCheck, { 0: 'One of you take the statue!' }),
  threats: {
    ...b.threats,
    p: dub(b.threats.p, { 0: ['The men want wages.', 'Can you melt bronze?'] }),
    r: dub(b.threats.r, { 0: 'Your gate’s a bit short.' }),
  },
  mate: dub(b.mate, {
    0: 'Tell the sculptor to leave off the date.',
    1: 'Write “long and happy reign.” Small.',
    2: 'Well. Plenty of room in the tomb.',
    3: 'Oh, THAT’S what the moat was for.',
    4: 'May we see the dessert menu first?',
    6: 'Who spent the whole damn army on me?',
  }),
  curtains: {
    ...b.curtains,
    p: dub(b.curtains.p, {
      1: 'Put that in your tapestry.',
      2: 'My first day. When’s the next one?',
    }),
    k: dub(b.curtains.k, { 1: 'We accept your slightly larger throne.' }),
  },
}

export const duets: Duets = {
  Pip: {
    Vee: ['That’s my moat on your shirt.', 'Keep walking. There’s a ford.'],
  },
  Nell: {
    Art: ['Even the horses get blankets.', 'They formed a guild.'],
    Sal: ['Any news of a pay rise?', 'Ding. No. Ding.'],
    Port: ['Lose your horse at dice?', 'Worse. He won me.'],
  },
  Lou: {
    Sal: ['Sal, did my fall make the news?', 'The fall, no. The noise, yes.'],
    Inky: ['Draw it like I’m flying.', 'I’ll leave out the ground.'],
  },
  Dot: {
    Sal: ['How would you announce me?', 'Loudly. Get me a bell.'],
    Bo: ['Bo! Would you like a throne?', 'Does it have to be a job?'],
  },
  Len: {
    Jem: ['A pie for half a goose?', 'Which half, Len?'],
    Bo: ['What are they paying you, Bo?', 'A stool. In installments.'],
    Mae: ['Any geese in the cloakroom?', 'Oh. That’s YOURS.'],
    Oswald: ['Another feast? Where’s my goose?', 'We saved you half.'],
  },
  Kit: {
    Bo: ['Any complaints about the king?', 'How tall’s that gate?'],
    Cal: ['Your charm broke, Cal.', 'Think how you’d look without it.'],
    Oswald: ['Read my reviews?', 'We took the gate down.'],
  },
  Gus: {
    Cal: ['Got anything for heartburn?', 'Give up your own cooking.'],
    Una: ['Is lunch part of the pilgrimage?', 'We’re praying it is.'],
  },
  Winnie: { Cal: ['Got a penny?', 'Will you take a lucky tooth?'] },
  Fizz: {
    Art: ['Art! Bring my horse round!', 'Give it a moment. It’s fainted.'],
    Julep: ['Shall we dance?', 'I’ve only just got you upright.'],
    Fern: ['That’s my seal, right there.', 'That’s a ring of ale.'],
  },
  Brio: {
    Julep: ['Help me find the beat.', 'Right under your boot.'],
    Port: ['I’ve brought your horse!', 'Hide it. I owe it money.'],
  },
  Hush: {
    Sal: ['Can I trust you, Sal?', 'Ding. Of course. Ding.'],
    Fern: ['What’s under your seal?', 'A second seal.'],
  },
  Basil: {
    Agnes: ['You stole my verse!', 'I gave it a tune.'],
    Cal: ['Anything to protect a source?', 'How big’s their mouth?'],
  },
  Brick: {
    Bolts: ['You trod on Gilbert!', 'Tell Gilbert to lie flat.'],
    Julep: ['I see you’ve met Gilbert.', 'The one I tripped on?'],
  },
  Rita: {
    Fern: ['It’s a fire drill, Fern!', 'Show me the smoke.'],
    Art: ['Get that horse out of here.', 'He’s the one who smelt smoke.'],
  },
  Velvet: { Julep: ['Do we know the steps, Julep?', 'I fell down every one.'] },
  Tess: { Rob: ['Will it make the hedge grow?', 'It’ll make it brave.'] },
  Jo: { Val: ['Do you rent out dry land?', 'At low tide.'] },
  Paz: { Fay: ['Can you paint a pigeon?', 'If you sit on it.'] },
  Vic: { Lena: ['Who’s paying for the hoist?', 'The last duke. Eventually.'] },
}
