import type { Role, Reason, Variant } from '../chess/index'
import { other, say, seed, strong, type Script } from './scripts'

export const openings: Record<Variant, Partial<Record<Role, Script[]>>> = {
  standard: {
    p: [
      say('Eight of us. One promotion. Love the odds.'),
      say('If they offer a sacrifice, look busy.'),
      say('They pay us from the first step, right?'),
      say('Last one to the end buys the crowns.'),
      say('Can the back row see? Good. Clock me in.'),
    ],
    n: [
      say('Right! Which of my four feet goes first?'),
      say('I propose a toast. To straight lines!'),
      say('Anyone else see two of me?'),
    ],
    b: [
      say('I give that marriage six moves.'),
      say('I heard someone’s about to make a move.'),
    ],
    r: [
      say('Thirty-two people. No handrails.'),
      say('Who laid these tiles? I need a word.'),
    ],
    q: [
      say('Hush. You’re about to hear me stand still.'),
      say('Orchestra ready? Pawns, try to keep up.'),
    ],
    k: [
      say('You all know the plan. Keep me.'),
      say('We’ve picked a very brave hiding place.'),
      say('For king and country! In that order.'),
    ],
  },
  chess960: {
    p: [
      say('Front row’s fine. Don’t look behind you.'),
      say('Who put the back row through the wash?'),
    ],
    n: [
      say('I swear I put everybody back.'),
      say('Oh good. You see it too.'),
    ],
    b: [
      say('The seating chart was a confession.'),
      say('Nobody tell the wedding planner.'),
    ],
    r: [
      say('This is not the floor plan I approved.'),
      say('I leave the room for ONE minute.'),
    ],
    q: [
      say('Who moved my dressing room?'),
      say('Fine. I’ll make here center stage.'),
    ],
    k: [
      say('Rooks? Roll call, please. I’m scared.'),
      say('Somebody shuffled while we were asleep.'),
    ],
  },
  bughouse: {
    p: [
      say('Two jobs. One payslip. Sounds familiar.'),
      say('If I vanish, check the other payroll.'),
    ],
    n: [
      say('I see two boards. Shall I stop?'),
      say('Two bars! I mean, boards.'),
    ],
    b: [
      say('Two congregations. Twice the dirt.'),
    ],
    r: [
      say('Checked the other board. Same violations.'),
    ],
    q: [
      say('At last, a second venue.'),
    ],
    k: [
      say('Wait. Do we have a spare me?'),
    ],
  },
}

export const moves: Record<Role, Script[]> = {
  p: [
    say('Put that down as travel time.'),
    say('I’m the bait, aren’t I?'),
    say('You lot coming or what?'),
    say('I can’t back out. I’ve tried.'),
    say('Look busy. The cursor’s back.'),
    say('I do this for the tiny hat.'),
    say('No, this IS my fast walk.'),
    strong(say('A fucking commute and a half.')),
    strong(say('Bet I’m the “clever sacrifice.” Shit.')),
    seed('If I get promoted, you’re all fired.', 'Except you. I need a ride home.'),
    seed('I told Mum I got into management.', 'If Mum calls, I’m in a meeting.'),
  ],
  n: [
    say('I could pass a straight line test. Nearly.'),
    say('One, two, hic. Textbook.'),
    say('By royal decree, the floor moved.'),
    say('That was two lefts, yes?'),
    say('I can quit jumping whenever I like.'),
    say('That’s me facing forward. Mostly.'),
    strong(say('Who put a fucking turn in that road?')),
    seed('Somebody hold this. Carefully.', 'Where’s my drink? And my somebody?'),
    seed('One last round, I promise.', 'I meant one last ROUND trip.'),
  ],
  b: [
    say('I’ll make a long story longer.'),
    say('Just passing through. Go on, I can hear.'),
    say('I know a shortcut. I know a LOT.'),
    say('It’s only gossip if it’s wrong.'),
    say('I’ll pray for you. By name. In public.'),
    strong(say('The things I hear in this damn hat.')),
    seed('I’m taking a vow of silence.', 'You’ll never guess who broke a vow.'),
    seed('Keep this strictly between us.', 'Remind me how many “us” there are?'),
  ],
  r: [
    say('I’m coming through. Secure your valuables.'),
    say('No running in the corridor. I’m gliding.'),
    say('Who left this whole file unlocked?'),
    say('We’ll call that a site visit.'),
    say('Someone’s been moving the furniture.'),
    strong(say('Who the hell waxed the floor?')),
    seed('I count exactly one cracked tile.', 'Correction. It’s me. I’m cracked.'),
  ],
  q: [
    say('Darling, the aisle IS the stage.'),
    say('Keep the roses. Throw rent money.'),
    say('You may resume breathing.'),
    say('Be a dear and move the spotlight.'),
    say('This is what the top ticket buys you.'),
    strong(say('What a gorgeous, terrifying bitch. Me.')),
    seed('I’ll take just one bow.', 'That first bow was for the orchestra.'),
  ],
  k: [
    say('We call this an inspection.'),
    say('Small step for me. Huge step for me.'),
    say('Do I look decisive from there?'),
    say('Unroll another foot of carpet.'),
    say('Keep up the good shielding.'),
    strong(say('We are absolutely shitting ourselves.')),
    seed('No more retreats. I wrote it down.', 'We require a small eraser.'),
  ],
}

export const returns: Record<Role, Script[]> = {
  p: [], // An ordinary pawn cannot retrace its step.
  n: [say('Forgot my drink.'), say('I know this pub!'), say('Wait. Did I pay?')],
  b: [say('Sorry. You were saying?'), say('I left out the best bit.')],
  r: [say('I left the gate open.'), say('Double inspection. Standard procedure.')],
  q: [say('Somebody must have yelled encore.'), say('The applause was implied.')],
  k: [
    say('We’ve seen enough of the provinces.'), say('Now where were we hiding?'),
    say('The throne’s warm. Who sat here?'),
    say('All rise! I forgot my slippers.'),
    say('Are we alone? I’m scared again.'),
    say('How was it without me? Stop laughing!'),
    say('Who’s knocking? Oh. My knees.'),
    say('You may stop not applauding.'),
    say('Out and back. Where’s my travel pay?'),
    say('They left the key. On the outside.'),
  ],
}

export const earlyStride = [
  say('Two steps. That’s my annual leave gone.'),
  say('Put me down for a double shift.'),
  say('That’s all the sprinting I get, ever.'),
  say('One for me. One for the taxman.'),
  say('Two squares! Does this count as a run?'),
  strong(say('Two steps and my knees are fucked.')),
]

export const atTheGate = [
  say('One more step. Start measuring my head.'),
  say('Mum! Lay out my good crown!'),
  say('Is it too soon to fire my boss?'),
  say('Nobody breathe. Especially diagonally.'),
  strong(say('Oh shit, there’s a dress code up here.')),
]

export const promotion = {
  q: [
    say('Same me. Bigger hat. Paid parking.'),
    say('My first decree? Chairs for pawns.'),
    say('Look at me. I can go BACK.'),
    say('The wave! I’ve practiced this wave!'),
    strong(say('I’m the bossy bitch now.')),
  ],
  n: [
    say('I asked for a raise. I got hooves.'),
    say('Oh, so THAT’S why they all walk funny.'),
    say('Please tell me the bottle’s included.'),
    strong(say('Who the hell promotes someone to horse?')),
  ],
  b: [
    say('Excellent. Now I get to hear everything.'),
    say('My first confession? I wanted a pony.'),
    say('So THAT’S where the gossip comes from.'),
  ],
  r: [
    say('I finally own a home. I’m it.'),
    say('I’m a building! How much am I worth?'),
    say('Someone get me a tiny doormat.'),
  ],
} satisfies Record<Exclude<Role, 'p' | 'k'>, Script[]>

export const castle = [
  say('Is it safe?', 'No. It’s closer to me.'),
  other('Your hiding place, sir.', 'We prefer “summer residence.”'),
  say('You go first.', 'I went through you.'),
  other('One royal relocation. Sign here.'),
  say('I’m coming to live with you.', 'Absolutely no pets.'),
  strong(other('Your Majesty, move your royal arse.')),
]

export const shuffledCastle = [
  other('Same destination. Weirder paperwork.'),
  say('You knew where to go?', 'I read the little card.'),
  other('Got you back to regulation panic.'),
  say('Oh! I recognize this bit!'),
]

export const standingKing = [
  other('Excellent footwork, sir.', 'We trained all year.'),
  say('That was exhausting.', 'You didn’t move.'),
  other('Heavy lifting complete. He blinked.'),
]

export const standingRook = [
  other('I’ll supervise from here.'),
  say('Thanks for the help.', 'I held the building still.'),
]

export const enPassant = [
  other('You missed me!', 'Check your payslip.'),
  other('I was OVER THERE.', 'I know a guy.'),
  say('You forgot to clock out.'),
  other('That’s illegal!', 'Page two. Tiny print.'),
  strong(other('What the fuck was THAT?', 'It’s French.')),
]

export const recapture = [
  other('I just got here.', 'And what a stay it was.'),
  say('That square’s still warm.'),
  other('Oh. It was bait.'),
  say('You could’ve waited till I said goodbye.'),
  strong(other('Oh, you sneaky little shit.')),
]

// Two opposing pawns have found themselves within arm's reach.
export const standoff = [
  say('You look miserable.', 'You’re using me as a mirror again.'),
  say('What’s your problem?', 'Same as yours. Upper management.'),
  other('You’re just a pawn.', 'Keep your voice down. I know.'),
  say('I’ve seen scarier paperweights.', 'I WAS a paperweight. Better hours.'),
  say('Nice uniform. Your mum pick it?', 'Your mum. Same tailor.'),
  other('You getting hazard pay?', 'I get the hazard.'),
  say('We should start a union.', 'We did. You’re on snacks.'),
  other('You going my way?', 'That’s sort of the problem.'),
  strong(say('You poor miserable bastard.', 'Takes one, mate.')),
  strong(other('They pay you for this shit?', 'They PAY you?')),
]

// Only the two pawns blocking each other's advance can use these.
export const blocked = [
  say('Back up.', 'You first.'),
  other('Wanna fight?', 'Can you stand a bit more diagonally?'),
  say('Excuse me.', 'I can do that all day too.'),
  say('So. You got any plans for the winter?'),
  other('I’ll go left, you go right.', 'Bad news about both of those.'),
]

export const slap = [
  say('Hold still!', 'I have been. For ages.'),
  other('Was that a slap?', 'Free sample.'),
  say('You flinched.', 'That was the breeze.'),
  other('You want to try that again?', 'I’m out of hands.'),
  say('I meant to miss.', 'With both of us watching?'),
  other('That’s a nice little wave.'),
  say('Mosquito.', 'On my timesheet?'),
  other('My turn.', 'Beautiful day for a truce.'),
  strong(say('Ha! Got the bastard.', 'Which bastard? The air?')),
  strong(other('Missed me, dipshit.', 'I was after your hat.')),
]

// Only after a failed swing. Either the two meet again or one sees a
// teammate take the other one, just when they were getting acquainted.
export const rematch = [
  say('THAT one landed.'),
  other('I thought we were still practicing!'),
  say('We’re even.', 'We are absolutely not.'),
  strong(other('You learned to aim. Shit.')),
]

export const interrupted = [
  other('Oi! We were in the middle of a fight.'),
  other('That was MY idiot!'),
  other('And I’d just learned the little wave.'),
  other('I was starting to like that one.'),
]

export const mock = [
  say('Look at her. All the directions.', 'I heard the little voice.'),
  say('Ooh, I’m the queen. I go any— Sorry!'),
  say('All that fuss over one hat.', 'My hat can hear you.'),
  say('She’s mogging the entire front row.', 'This is the warmup.'),
  say('Guess who gets weekends off.', 'Guess who just lost theirs.'),
  say('Big entrance. Small audie— Hi, ma’am.'),
  other('Do the impression again, darling.'),
  other('Louder. The cheap seats missed it.'),
  strong(say('Here comes Her Royal Pain in the— Hi!')),
]

// Raised finger. These lines are gated by cheeky even without strong language.
export const rude = [
  say('I was voting. For YOU.'),
  say('No, no, no. You’re number one!'),
  other('Which finger was that, darling?', 'The one that’s very sorry.'),
  say('One ticket to your show, ma’am!'),
  other('I see you’ve learned to count.'),
  strong(say('Oh, fuck. She saw the finger.')),
  strong(other('Same to you, sweetheart.', 'Shit. Sorry. Both hands are sorry.')),
]

export const drop: Record<Role, Script[]> = {
  p: [
    say('Transfer approved. Still a temp.'),
    say('Can you stamp my other timesheet?'),
    say('I liked it in the pocket. There was lint.'),
    strong(say('New board. Same shit.')),
  ],
  n: [
    say('Where’s the bar on this one?'),
    say('Ah good. I’m seeing one board again.'),
    say('Somebody left a mint in there!'),
  ],
  b: [
    say('I have NEWS from next door.'),
    say('You will never guess who’s in that pocket.'),
    say('Is gossip transferable?'),
  ],
  r: [
    say('Who signed for this building?'),
    say('A second site. Same loose tiles.'),
    say('Return the pallet, please.'),
  ],
  q: [
    say('Good evening, other venue!'),
    say('Did you miss me? Have we met?'),
    say('Now THAT’S an entrance.'),
  ],
  k: [], // Kings never enter a pocket.
}

export const transfer = [
  other('I’m being transferred?', 'Sideways promotion.'),
  other('Is there legroom in that pocket?'),
  other('Tell the other board I’m on my way!'),
  say('A little something for my partner.'),
  other('Goodbye, all. See half of you later.'),
]

export const alarm = [
  other('Why is everyone looking at me?'),
  other('Guards! The other guards! ANY guards!'),
  other('We would like to be furniture now.'),
  other('We specifically asked for no visitors.'),
  other('Can somebody stand right there? Quickly?'),
  other('This feels uncomfortably personal.'),
  other('I’m getting a very royal rash.'),
  other('What’s the opposite of “come in”?'),
  strong(other('Oh, shit. Where’s my human shield?')),
  strong(other('Somebody move my royal ass.')),
]

export const uncovered = [
  other('There was someone in front of you!', 'We asked nicely.'),
  say('Peekaboo.', 'Guards! Put them back!'),
  other('I liked it better with the curtain.'),
  other('Who opened that door?'),
]

export const doubleCheck = [
  other('One at a time! There’s only one of me!'),
  say('You wanted a second opinion.'),
  other('We regret asking you to double-check.'),
  other('Both of you? Was there a meeting?'),
]

export const threats: Record<Role, Script[]> = {
  p: [
    say('About that raise…', 'Name a number!'),
    say('Hi! From downstairs.'),
    say('One point. Still enough to scare you.'),
  ],
  n: [
    say('Your round, Majesty!'),
    say('Which of you two is the king?', 'Neither!'),
    say('I’ve brought you a drink. You’ll need it.'),
  ],
  b: [
    say('Everyone knows where you live.'),
    say('Confess.', 'How much time have you got?'),
    say('A word in your ear, Majesty.'),
  ],
  r: [
    say('Royal inspection. Come out.'),
    say('Your Majesty, evacuate.'),
    say('Found a serious breach in security. Me.'),
  ],
  q: [
    say('I need a volunteer.', 'Choose literally anybody else.'),
    say('Come out and take a bow, darling.'),
    say('Last call for the royal box.'),
  ],
  k: [
    say('I’m told we did that.'),
    say('See? It can happen to you too.'),
  ],
}

export const mate = [
  other('We have decided to spend time with family.'),
  other('Tell them I went on a little walk.'),
  other('Fine. Keep the crown. I kept the receipt.'),
  other('We should’ve promoted that pawn to guard.'),
  other('I’m free! Oh. From the job.'),
  other('Do I still get a little plaque?'),
  strong(other('Well, that’s the end of my bloody dynasty.')),
  strong(other('We royally fucked that up.')),
]

export const curtains: Record<Role, Script[]> = {
  p: [
    say('Just a pawn, was I?'),
    say('Tell Payroll I’m management now.'),
    say('And that concludes my probation.'),
  ],
  n: [
    say('To the king! What’s left of him.'),
    say('I’ll be honest. I aimed for the pub.'),
  ],
  b: [
    say('I can tell everyone now!'),
    say('The king’s indisposed. Pass it on.'),
  ],
  r: [
    say('Final inspection. No exits.'),
    say('We’re closed. You can stay.'),
  ],
  q: [
    say('Thank you! He’s been a lovely audience.'),
    say('And hold that pose forever.'),
  ],
  k: [
    say('I was rooting for me the whole time.'),
    say('We accept your vacant parking space.'),
  ],
}

export const draw: Record<Exclude<Reason, 'checkmate'>, Script[]> = {
  stalemate: [
    say('We survived by doing absolutely nothing.'),
    say('I can’t go anywhere. Excellent.'),
    say('Can’t lose if I can’t leave.'),
  ],
  threefold: [
    say('Third time here. They know my order.'),
    say('Wait. I remember saying “wait.”'),
    say('Didn’t we just draw this game?'),
  ],
  insufficient: [
    say('We can’t afford an ending.'),
    say('Everybody left before the last act.'),
    say('Call it a very small kingdom.'),
  ],
  'fifty-move': [
    say('Fifty moves. Still waiting for a casualty.'),
    say('We have outlived the action.'),
    say('I forgot what we were fighting about.'),
  ],
}
