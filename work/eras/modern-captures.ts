import { captures as c, flirt as f } from '../writers-room/captures'
import { dub } from './roles'

export const captures: typeof c = {
  p: {
    p: dub(c.p.p, {
      0: ['Did they make you train me?', 'Yep. Last thing on the list.'],
      2: 'You’ve got the good stapler now.',
      3: ['Nice badge. What’s the QR for?', 'My résumé.'],
      5: ['They said we’d be one team.', 'They said “a team of one.”'],
      6: ['Tell them I’m out sick.', 'Put on a little cough.'],
      8: ['Fired? It’s my first damn day!', 'You get faster.'],
    }),
    n: dub(c.p.n, {
      1: 'Hey! A helmet in my size.',
      2: ['You’re with the pit crew?', 'I’m with payroll.'],
      3: 'You cost three temps. I checked.',
      5: 'You got overtaken by a fucking intern.',
    }),
    b: dub(c.p.b, {
      1: 'Go on. Tell them who took you.',
      3: 'Mum heard that bit about the raise.',
      4: ['Your first live interview!', 'This one’s an exit interview.'],
      5: ['We’re live in three, two—', 'Shit. Hi, Mum.'],
    }),
    r: dub(c.p.r, {
      0: 'I’ve got access to the good bathroom!',
      1: ['You’re here to relieve me?', 'Of everything.'],
      2: 'Your pass gets me into the lounge!',
      3: 'Tell the desk I’m on my break.',
      5: 'So much for the damn security deposit.',
    }),
    q: dub(c.p.q, {
      1: ['Are you on the list?', 'I made it. In Excel.'],
      3: 'That’s my new profile pic sorted.',
    }),
  },
  n: {
    p: dub(c.n.p, {
      0: ['You jumped the queue.', 'And the little rope.'],
      2: 'Autograph? Happy to. Where’s your pen?',
      4: 'Oh, THAT’S what the tiny flags mean.',
      5: ['I’m the damn safety officer!', 'How am I doing?'],
    }),
    n: dub(c.n.n, {
      0: ['We said we’d split the prize.', 'You keep the giant check.'],
      1: 'I overtook my own stunt double!',
      3: 'That was my victory lap. Was it yours?',
      4: 'Just point me at the podium.',
      5: 'Who booked two of us? Oh, shit.',
    }),
    b: dub(c.n.b, {
      0: ['Walk us through that jump.', 'I’ve never done it on foot.'],
      1: ['Did I make the highlights?', 'And the safety video.'],
      2: 'Please tell me we got that in slow-mo.',
      3: 'Did the mic pick up the little scream?',
      4: ['Any words for the viewers?', 'Don’t tell my mum.'],
      5: 'I can still hear the damn commentary.',
    }),
    r: dub(c.n.r, {
      0: ['Your pass?', 'Overhead.'],
      1: 'I’m on the list. Under “risks.”',
      3: 'You set that bar much too low.',
      4: ['How did you get a bike in here?', 'In pieces.'],
      5: ['That’s a damn turnstile!', 'What’s the record?'],
    }),
    q: dub(c.n.q, {
      2: ['How’d you get backstage?', 'You can’t see the ropes from up there.'],
      3: ['I booked a limo.', 'I brought two helmets.'],
    }),
  },
  b: {
    p: dub(c.b.p, {
      1: 'First, a word from the unemployed.',
      2: ['How’d you know my name?', 'Badge. Big letters.'],
      3: 'You’re live. You WERE live.',
      5: ['Is this going on TV?', 'Damn right. Wave.'],
    }),
    n: dub(c.b.n, {
      0: ['One more lap?', 'We’re on to the weather.'],
      1: 'Let’s hear that landing one more time.',
      2: ['I meant to do that.', 'Let’s ask your sponsor.'],
      3: 'And there goes the lap record holder.',
      4: ['Why are we still rolling?', 'I was going to ask you.'],
      5: 'We’ll need a bigger damn bleep.',
    }),
    b: dub(c.b.b, {
      0: ['Back to you!', 'Permanently.'],
      1: 'I’ve been wanting your time slot.',
      3: 'And that wraps up our simulcast.',
      4: ['We could share the mic.', 'I’ve muted your half.'],
    }),
    r: dub(c.b.r, {
      1: 'Finally, I get the security footage.',
      3: 'Camera two, follow the little hat.',
      5: 'Damn fine acoustics in that stairwell.',
    }),
    q: dub(c.b.q, {
      1: 'Was that scream in your usual key?',
      3: 'That was a message from our sponsor.',
      5: ['You cut my mic?', 'Oh shit. Wrong button.'],
    }),
  },
  r: {
    p: dub(c.r.p, {
      1: 'I’ll just snip that little lanyard.',
      2: ['I work here.', 'Check your email.'],
    }),
    n: dub(c.r.n, {
      0: ['I’ve got a pass.', 'That’s a sticker off a banana.'],
      1: 'Don’t park your helmet on the stairs.',
      2: ['Can I get a lift?', 'Lift’s for people who can’t jump.'],
      3: 'Two boots. Zero wiped.',
      4: ['I can explain the tire marks.', 'Explain the ceiling ones.'],
      5: 'Who the hell put wheels on the VIPs?',
    }),
    b: dub(c.r.b, {
      0: ['May I get a comment?', 'No. Put that in quotes.'],
      2: 'But I’m wearing the press pass!',
      5: 'Keep it down. Your damn mic’s on.',
    }),
    r: dub(c.r.r, {
      1: 'I’ll need your keys and your big hat.',
      3: 'Used to share a locker with that one.',
      4: ['Who signed that permit?', 'You did. On the back.'],
      5: 'Two guards. One damn parking space.',
    }),
    q: dub(c.r.q, { 1: 'You’re on the list. The other list.' }),
  },
  q: {
    p: dub(c.q.p, { 2: ['I own all your albums!', 'Both of them? Mum?'] }),
    n: dub(c.q.n, {
      4: ['Fancy a spin?', 'You’ve had plenty.'],
      5: 'What a damn shame. I liked the helmet.',
    }),
    b: dub(c.q.b, {
      0: ['Can we get a sound bite?', 'Take the whole album.'],
      3: 'That mic’s mine now, darling.',
    }),
    r: dub(c.q.r, {
      0: ['Keep the aisle clear.', 'Just did.'],
    }),
    q: dub(c.q.q, { 1: 'Two divas on one data plan? Please.' }),
  },
  k: {
    p: dub(c.k.p, { 1: 'We finally met the staff in person.' }),
    n: dub(c.k.n, {
      0: ['How was my stunt?', 'We were looking away.'],
      1: 'We shall keep the helmet. Just in case.',
      2: ['Care for a ride?', 'We have a driver. Somewhere.'],
      3: 'We’ll have that parking space back.',
      5: 'Get your damn sponsor off our tie.',
    }),
    b: dub(c.k.b, {
      0: ['Will there be an inquiry?', 'Into you, yes.'],
      3: 'Delete the last twelve minutes.',
      4: ['You’re shaking.', 'It’s a standing ovation.'],
    }),
    r: dub(c.k.r, {
      0: ['You need an escort.', 'We’ll be taking you.'],
      1: 'We no longer require security. Help.',
      2: ['Your badge, sir?', 'It’s on the big sign outside.'],
      4: ['Any proof of ID?', 'Check the lobby portrait.'],
      5: 'Damn. Now who’s driving us home?',
    }),
    q: dub(c.k.q, { 3: 'Did I just cancel the whole tour?' }),
  },
}

export const flirt: typeof f = {
  n: dub(f.n, {
    0: ['Can I get your number?', 'You’ve got my agent’s.'],
    2: ['Kiss cam, darling!', 'Can I get my good side in?'],
    3: ['A kiss for the champ?', 'Try winning first.'],
  }),
  q: dub(f.q, {
    0: ['Your place or mine?', 'Your profile says “castle.”'],
    1: ['What’s your type?', 'Fast. You’ll do.'],
    2: 'One kiss. The replay costs extra.',
    3: ['Can we do that off camera?', 'That was off camera.'],
    4: 'Now that’s a decent signing bonus.',
    5: ['Damn. What’s that lipstick?', 'Sponsor’s name is on my sleeve.'],
  }),
}
