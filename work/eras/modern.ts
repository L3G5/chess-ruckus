import * as b from '../writers-room/repertoire'
import { dub, type Duets } from './roles'
export { profiles } from './staff'
export { captures, flirt } from './modern-captures'

// The annual gala
export const book: typeof b = {
  ...b,
  openings: {
    standard: {
      p: dub(b.openings.standard.p!, {
        0: 'Badges on. Try to look permanent.',
        1: 'Did you all get the same exit survey?',
        3: 'They want a before photo. That’s bad.',
        4: 'My badge opens the door one way.',
      }),
      n: dub(b.openings.standard.n!, {
        0: 'Big smile. Do the helmets come off?',
        1: 'Who shook the champagne? Oh. Hi.',
        2: 'Let’s find out what this helmet cost.',
      }),
      b: dub(b.openings.standard.b!, {
        0: 'We’re live. There goes my lunch break.',
        1: 'Early favorite to win? The network.',
      }),
      r: dub(b.openings.standard.r!, {
        0: 'Thirty-two guests. One valid pass.',
        1: 'Bag check. Who brought the orchestra?',
      }),
      q: dub(b.openings.standard.q!, {
        0: 'Sing along if you own the rights.',
        1: 'Smile for the cover of the live album.',
      }),
      k: dub(b.openings.standard.k!, {
        0: 'You’re all family. Read the waiver.',
        1: 'We have an open door policy. Knock.',
      }),
    },
    chess960: {
      ...b.openings.chess960,
      p: dub(b.openings.chess960.p!, { 1: 'Oh. They tried hot desking again.' }),
      n: dub(b.openings.chess960.n!, { 0: 'Did we start on the blooper reel?' }),
      b: dub(b.openings.chess960.b!, {
        0: 'Camera one, find the king. Any king.',
        1: 'Can I get a wide shot of the mix-up?',
      }),
    },
    bughouse: {
      ...b.openings.bughouse,
      p: dub(b.openings.bughouse.p!, { 0: 'I’m at both branches. Still part time.' }),
      n: dub(b.openings.bughouse.n!, { 0: 'Which podium gets the big bottle?' }),
      b: dub(b.openings.bughouse.b!, { 0: 'Tonight’s coverage is in stereo.' }),
    },
  },
  moves: {
    ...b.moves,
    p: dub(b.moves.p, {
      0: 'I’ll log this as a site visit.',
      3: 'The back of my badge says “expendable.”',
      5: 'See? I read the email. Most of it.',
      6: 'Count that as my ten thousand steps.',
      9: ['I put a meeting in your calendar.', 'You can decline. I did.'],
      10: ['I told Mum I’m on TV.', 'Mum, that’s the wrong channel.'],
    }),
    n: dub(b.moves.n, {
      0: 'Replay that jump. Crop out the landing.',
      2: 'That’s the logo side. Did you get it?',
      3: 'That was meant to be a dress rehearsal.',
      5: 'Right. Who moved the crash mat?',
      7: ['My sponsor asked for a shout-out.', 'AAAAH! Sorry. Forgot the name.'],
      8: ['The helmet’s full of champagne.', 'I’m going to need a straw.'],
    }),
    b: dub(b.moves.b, {
      0: 'And we cut to me. Good call.',
      2: 'Camera two. Catch that nervous twitch.',
      4: 'They’ll edit that out. Wait. We’re live.',
      5: 'Put the damn bleep after the— oh.',
      6: ['We’ve lost contact with the studio.', 'They’re texting me. It’s mutual.'],
      7: ['I’m hearing a rumor in my headset.', 'Confirmed. It’s me on delay.'],
    }),
    r: dub(b.moves.r, {
      1: 'New camera angle. I can see the snacks.',
      3: 'Checking for loose lanyards.',
      6: ['Somebody’s tailing me on camera six.', 'It’s me on camera seven.'],
    }),
    q: dub(b.moves.q, {
      0: 'The mic’s off? I can work with that.',
      3: 'Zoom in on the expensive bits.',
      4: 'That move is a paid partnership.',
      6: ['I’ll take a question from the chat.', 'No, darling. That’s my real voice.'],
    }),
    k: dub(b.moves.k, {
      0: 'We like to stay close to the elevators.',
      3: 'Is there a golf cart for the next bit?',
      4: 'Do I look approachable? Fix it.',
      6: ['My door is always open.', 'Where’s the button to lock it?'],
    }),
  },
  returns: {
    ...b.returns,
    n: dub(b.returns.n, { 1: 'And now, from the other camera.' }),
    b: dub(b.returns.b, { 0: 'Welcome back. Sorry, that’s my line.' }),
    k: dub(b.returns.k, { 0: 'End of our tour of the factory floor.' }),
  },
  earlyStride: dub(b.earlyStride, {
    0: 'Two steps. My watch says “keep going.”',
    2: 'Somebody saw me leaving early.',
  }),
  atTheGate: dub(b.atTheGate, { 0: 'Almost there. Update the badge photo.' }),
  promotion: {
    q: dub(b.promotion.q, { 1: 'Mum, I just got verified.' }),
    n: dub(b.promotion.n, {
      0: 'They just handed me a helmet. Why?',
      3: 'Shit. My résumé said “jump right in.”',
    }),
    b: dub(b.promotion.b, {
      0: 'Can you hear me now? Oh. Everybody can.',
      1: 'My own headset! Hello, Mum?',
      2: 'We’re live with me, the new hire.',
    }),
    r: dub(b.promotion.r, {
      0: 'New badge! Mine has buttons!',
      1: 'I have keys. I’ll try them all.',
      2: 'I just got access to the snack room.',
    }),
  },
  castle: dub(b.castle, {
    0: ['Is this the panic room?', 'It is now.'],
    1: ['Just act natural, sir.', 'Get my acting coach.'],
    3: 'New office. I’m the wall.',
    4: ['Call the head of security.', 'We’re holding hands.'],
  }),
  shuffledCastle: dub(b.shuffledCastle, { 1: ['How did you find me?', 'I pinged your phone.'] }),
  standingKing: dub(b.standingKing, { 2: 'Sir, you’ve hit your step goal. Zero.' }),
  standingRook: dub(b.standingRook, { 1: ['You stayed put.', 'I work remote.'] }),
  enPassant: dub(b.enPassant, {
    0: ['You missed me!', 'Check your inbox.'],
    1: ['I was two steps ahead!', 'Your badge was still here.'],
    2: 'Your free trial ended halfway.',
    3: ['How is that legal?', 'You clicked “Accept all.”'],
    4: ['What the fuck was THAT?', 'Contactless.'],
  }),
  standoff: dub(b.standoff, {
    0: ['Do they give you breaks?', 'Someone went once.'],
    2: ['You’re a temp.', 'I’ve been a temp longer than you.'],
    3: ['Tough guy, huh?', 'I wrote “per my last email.”'],
    4: ['Like your tie.', 'Thanks. It clips on if I panic.'],
    6: ['Do you guys have a group chat?', 'Two. Guess which one you’re in.'],
    8: ['You miserable little bastard.', 'You read my review?'],
    9: ['They pay you for this shit?', 'In exposure. You’re in my light.'],
  }),
  blocked: dub(b.blocked, {
    0: ['You’re at my desk.', 'I booked it.'],
    2: ['This could’ve been an email.', 'It was. You ignored it.'],
    3: 'This is going to be a recurring meeting.',
  }),
  slap: dub(b.slap, {
    0: ['High five!', 'You were aiming at my mouth.'],
    1: ['Is this team building?', 'We’ve got till five.'],
    2: ['You saw nothing.', 'Camera three did.'],
    3: ['Want that in slow motion?', 'That was full speed.'],
    5: 'What a lovely breeze. Other side?',
    6: ['I was fixing your tie.', 'I’ll wear it higher.'],
    7: ['I’m calling HR.', 'You’re looking at HR.'],
    8: ['For fuck’s sake. Hold still.', 'I’m on a swivel chair.'],
    9: ['Missed, dipshit.', 'And that’s why we rehearse.'],
  }),
  rematch: dub(b.rematch, {
    0: 'That one’s going in the training video.',
    1: 'I thought we agreed to a high five!',
    2: ['Got you.', 'That’s a second complaint.'],
  }),
  interrupted: dub(b.interrupted, {
    0: 'Hey, I was still writing the complaint!',
    2: 'I never got that intern’s name.',
  }),
  mock: dub(b.mock, {
    0: ['“I only fly first class.”', 'You can do my podcast.'],
    1: 'Ooh, I’ve got my own mi— Is that on?',
    2: ['Somebody mute the diva.', 'I have a spare mic.'],
    4: ['Guess who got our bonus.', 'It paid for one earring.'],
    5: 'There goes our entire budg— Hi!',
    6: 'Do that again, love. We’re live.',
  }),
  rude: dub(b.rude, {
    0: 'Just checking the wind for your hair!',
    3: 'One more take, ma’am!',
    4: 'Keep it up. The camera’s coming round.',
  }),
  drop: {
    ...b.drop,
    p: dub(b.drop.p, { 0: 'Same tie. Different tax code.' }),
    n: dub(b.drop.n, { 0: 'The fancy helmet travels separately.' }),
    b: dub(b.drop.b, { 0: 'And now back to you. From up here.' }),
    r: dub(b.drop.r, {
      0: 'Security’s here. What did I miss?',
      2: 'Now to find the staff entrance.',
    }),
    q: dub(b.drop.q, { 0: 'Hello, regional office!' }),
  },
  transfer: dub(b.transfer, { 0: ['This is a transfer?', 'Your badge still works.'] }),
  alarm: dub(b.alarm, {
    0: 'Who’s sharing my location?',
    1: 'Security! I’d like to speak to a human!',
    2: 'Can we blur my entire square?',
    3: 'Could someone put this call on hold?',
    5: 'Can I send my assistant?',
    6: 'Why’s my job on the careers page?',
    7: 'My calendar specifically says “busy.”',
    8: 'Oh shit. I thought this was on mute.',
  }),
  uncovered: dub(b.uncovered, { 0: ['That was my privacy screen!', 'We upgraded.'] }),
  doubleCheck: dub(b.doubleCheck, { 0: 'Oh no. A group call.' }),
  threats: {
    ...b.threats,
    p: dub(b.threats.p, { 1: 'Hi! From the company you just bought.' }),
    n: dub(b.threats.n, {
      0: 'Ready for your close call?',
      2: 'You’re going to want my helmet.',
    }),
    b: dub(b.threats.b, {
      0: 'Smile. Your boss is watching.',
      1: ['A quick comment?', 'My lawyer’s still typing!'],
      2: 'You’re live in three…',
    }),
  },
  mate: dub(b.mate, {
    0: 'We’ll take no further questions. Ever.',
    1: 'Tell them I’m leaving to start a podcast.',
    2: 'Where do I return the company crown?',
    3: 'I’ve just lost access to my own funeral.',
    4: 'Did they take me out of the group photo?',
    6: 'We’ve been promoted to bloody customer.',
  }),
  curtains: {
    ...b.curtains,
    p: dub(b.curtains.p, { 0: 'You can stop calling me “buddy.”' }),
    n: dub(b.curtains.n, { 1: 'Show that from the helmet cam!' }),
    b: dub(b.curtains.b, {
      0: 'And that’s our show. Roll the ads.',
      1: 'In other news, there is no other news.',
    }),
  },
  draw: {
    ...b.draw,
    stalemate: dub(b.draw.stalemate, { 0: 'Excellent. A hiring freeze.' }),
    threefold: dub(b.draw.threefold, { 0: 'This meeting again? Unsubscribe.' }),
  },
}

export const duets: Duets = {
  Pip: { Art: ['That’s a corner office, Art.', 'It had a little P on it.'] },
  Nell: {
    Sal: ['Ready for a statement, Sal?', 'Mum, turn up the sound.'],
    Port: ['Port, they towed your bike.', 'Oh, good! Where was it?'],
  },
  Lou: {
    Sal: ['Did you get the jump?', 'Mum says to tuck your knees.'],
    Inky: ['Can you circle me on the replay?', 'I’ll have to zoom in.'],
  },
  Dot: {
    Bo: ['Have you seen my new title?', 'Does it come with a chair?'],
    Sal: ['How’s my wave?', 'Mum waved back.'],
  },
  Len: {
    Jem: ['Jem, do I clock out for this?', 'Put it down as a workshop.'],
    Bo: ['They cut your hours too?', 'They cut the legs off my chair.'],
    Mae: ['Mae, what’s in my jacket?', 'A very small raise.'],
    Oswald: ['Sir? I’m still on the clock.', 'Have you tried restarting it?'],
  },
  Kit: {
    Bo: ['Bo, rate your employer.', 'Standing room only. One star.'],
    Oswald: ['Read the reviews, boss?', 'Len’s in for a surprise.'],
  },
  Gus: {
    Una: ['Stop for lunch, Una?', 'Legally I have to say yes.'],
    Julep: ['Did you order six wraps?', 'You’ve met my dance crew.'],
  },
  Winnie: { Cal: ['Cal! The card reader’s down!', 'Did you take out the cover?'] },
  Fizz: {
    Art: ['Art, did you park my bike?', 'Most of it.'],
    Julep: ['Shall we dance?', 'Take the helmet off first.'],
    Fern: ['That’s me on the poster!', 'Then have the poster sign in.'],
  },
  Brio: {
    Port: ['Port, where’s your bike?', 'Check the replay.'],
    Julep: ['Up for karaoke?', 'Only if we do the dance too.'],
  },
  Hush: {
    Sal: ['How big’s your audience, Sal?', 'Mum, he’s talking to us!'],
    Inky: ['Did you draw a heart round me?', 'It’s a very bad circle.'],
  },
  Basil: {
    Agnes: ['You lifted my interview!', 'Tune in to hear my apology.'],
    Sopra: ['A word for the fans?', 'Subscribe.'],
  },
  Rita: { Art: ['That’s a fire lane, Art.', 'Just keeping it warm.'] },
  Velvet: {
    Julep: ['You missed the dress rehearsal!', 'I learned it on my phone.'],
    Agnes: ['I’m not doing your podcast.', 'That’ll do for the trailer.'],
    Oswald: ['You missed my last encore.', 'We froze. Can you hear us now?'],
  },
  Edwin: { Sopra: ['Sing at the unveiling?', 'Can we put the statue on mute?'] },
  Quill: { Clem: ['I’ve got you on tape.', 'How many subscribers is that?'] },
  Hector: { Len: ['We’re hiring a spokesperson.', 'Per word? I. Am. In.'] },
}
