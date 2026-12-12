import { captures as c, flirt as f } from '../writers-room/captures'
import { dub } from './roles'

export const captures: typeof c = {
  p: {
    p: dub(c.p.p, {
      0: ['How much is your ransom?', 'Bowls of soup or money?'],
      2: 'Save me a spot in the tapestry.',
      3: ['Are we wearing the same hat?', 'You are now.'],
      4: ['You’ve won my plot of land.', 'This hole?'],
      6: ['Tell the kids I was brave.', 'Which goats are yours?'],
      8: ['That’s a bloody good hat.', 'Want to see how I got it?'],
    }),
    n: dub(c.p.n, {
      1: 'I’ll have a plume like that. Today.',
      2: ['Fetch me a horse!', 'How about a piggyback?'],
      3: 'Three of me for one fancy feather?',
      5: 'That’s Sir Damn Peasant to you.',
    }),
    b: dub(c.p.b, { 3: 'That little hymn was about ME!' }),
    r: dub(c.p.r, {
      0: 'Look, Mum! I took the gatekeeper!',
      1: ['Password?', 'Please?'],
      2: 'Does the job come with the keys?',
      3: 'Don’t tell the other guards.',
      4: ['How did you get in?', 'You built a door.'],
      5: 'A fine fucking guard you are.',
    }),
    q: dub(c.p.q, {
      0: 'I’m going to have to bow so low.',
      1: ['Are you here for a song?', 'I’m afraid it’s the last one.'],
      3: 'My mum is NEVER going to believe me.',
      4: ['What shall I sing?', 'Anything. Just mention my name.'],
      6: 'Holy shit. I can afford a whole pig.',
    }),
  },
  n: {
    p: dub(c.n.p, {
      0: ['Sir, you’ve had enough.', 'Is that both of you speaking?'],
      1: 'Tell the king I was on his side.',
      2: 'Climb aboard! Oh. I left him at home.',
      4: 'A toast! To whoever that was.',
      5: ['That knight’s pissed.', 'That knight’s right here.'],
    }),
    n: dub(c.n.n, {
      1: 'Your plume’s in my supper again.',
      5: 'Shit. That was my ride home.',
    }),
    b: dub(c.n.b, {
      1: ['Forgive me. I missed a turn.', 'You missed a wedding. Yours.'],
    }),
    r: dub(c.n.r, {
      0: ['State your business.', 'Celebrating. State yours.'],
      1: 'Aha! I knew that tower was hollow.',
      2: ['You jumped the moat?', 'There’s a moat?'],
      3: 'Any idea where I put the drawbridge?',
      4: ['How many fingers?', 'To drink? Four.'],
      5: ['You cleared the whole damn wall!', 'Did I spill?'],
    }),
    q: dub(c.n.q, {
      2: ['You paid for the royal box?', 'I fell in from above.'],
      3: ['I asked for a carriage.', 'My horse took it.'],
    }),
  },
  b: {
    p: dub(c.b.p, {
      0: ['You promised you wouldn’t tell.', 'I sang it.'],
      1: 'Go in peace. Leave the tithe.',
    }),
    n: dub(c.b.n, { 1: 'Your confession arrived ahead of you.' }),
    b: dub(c.b.b, { 1: 'I thought that was my sermon.' }),
    r: dub(c.b.r, { 3: 'Bless this gate. It lets me through.' }),
    q: dub(c.b.q, {
      4: ['I’m telling the whole court!', 'They know.'],
      5: ['Did you tell the choir?', 'Oh shit. There’s the chorus.'],
    }),
  },
  r: {
    p: dub(c.r.p, {
      0: ['I’m with the king.', 'King’s inside. You’re next.'],
      1: 'Mind that step. It goes down for miles.',
      2: ['I live here.', 'You lived here.'],
    }),
    n: dub(c.r.n, {
      0: ['I’m here on royal business.', 'Then stop trying to hug me.'],
      1: 'Wipe your boots on the way out.',
      2: ['Why’s the floor moving?', 'I’m raising the bridge.'],
      3: 'Plume exceeds the height limit.',
      4: ['I have a key!', 'That’s a spoon.'],
      5: 'It’s a damn moat. Stop fishing.',
    }),
    b: dub(c.r.b, {
      1: 'Nice try. The gate’s still shut.',
      3: 'I heard every word through that slit.',
    }),
    r: dub(c.r.r, {
      0: ['What’s the password?', 'Same as yours.'],
      1: 'I’ll take over the watch. Sleep.',
      2: ['Tell the king.', 'He’s watching through a crack.'],
      4: ['Where’s your relief?', 'Right here.'],
      5: 'Two guards. One bloody stool.',
    }),
    q: dub(c.r.q, { 0: ['Do you know who I am?', 'We can hear you in the moat.'] }),
  },
  q: {
    p: dub(c.q.p, { 5: 'And mend my damn hem on your way out.' }),
    n: dub(c.q.n, { 4: ['I brought you flowers.', 'You’re still in the flower bed.'] }),
    b: dub(c.q.b, { 1: 'Your vow of silence begins now.' }),
    r: dub(c.q.r, {
      0: ['I’m here to guard you.', 'Take the night off. Forever.'],
      2: ['Can I see your seal?', 'You may see my train.'],
    }),
    q: dub(c.q.q, { 1: 'The ballad only mentions one queen.' }),
  },
  k: {
    p: dub(c.k.p, {
      0: ['Will my name go on the statue?', 'Under our foot.'],
      2: ['Can I keep the helmet?', 'Do we look like a hat shop?'],
    }),
    n: dub(c.k.n, {
      1: 'Somebody pick that plume out of us.',
      2: ['Your crown’s on crooked.', 'Stop leaning.'],
      3: 'Oh! Don’t kneel. We’ll start crying.',
      5: 'There’s a damn feather in our soup.',
    }),
    b: dub(c.k.b, { 3: 'Who put our name in the hymn?' }),
    r: dub(c.k.r, {
      0: ['Show me your seal.', 'It’s on your wages.'],
      1: 'Our first prisoner. What do we feed it?',
      2: ['What did I do?', 'You looked very tall from there.'],
      5: 'Damn. We needed a guard.',
    }),
    q: dub(c.k.q, { 3: 'We declare the concert over.' }),
  },
}

export const flirt: typeof f = {
  n: dub(f.n, {
    0: ['A kiss for a hero?', 'Bring me one.'],
    2: ['My ribbon, for luck.', 'Shall I bring it back tonight?'],
  }),
  q: dub(f.q, {
    0: ['Your castle or mine?', 'Mine. It’s got a roof.'],
    1: ['May I kiss your hand?', 'I’ll hold still. Can you?'],
    2: 'One kiss. I shall count very slowly.',
    3: ['Will I see you again?', 'Try that wink at the gate.'],
    5: ['Damn. Is that rosewater?', 'It was a very expensive bath.'],
  }),
}
