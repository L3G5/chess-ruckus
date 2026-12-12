import {streetScene,streetScripts,type Variation} from '../russian-comedy/street'
import type { Era } from '../eras'
import { other, say, strong, type Script } from '../writers-room/scripts'

// The move supplies the middle beat. Keep the first bubble short enough
// to read on the windup and let the reply land after the reaction.
type Cast = Exclude<Era, 'festival'>
type Routine = Record<Cast, Script[]>

// One big clap, a peek between the palms, two polite claps from outside.
const mosquito: Routine = {
  court: [
    say('You’re trapped!', 'Then who’s clapping?'),
    say('Nobody’s faster.', 'You tied with your other hand.'),
    say('I work for tips.', 'Here’s one. Aim higher.'),
    say('Guess which hand.', 'Can I guess neither?'),
    other('Hear that crowd?', 'That’s you. Stop it.'),
    other('Do you do parties?', 'I’m trying to scare you.'),
    strong(say('Got the little shit!', 'That’s your thumb.')),
  ],
  medieval: [
    say('I’ve caught a spy!', 'Ask him where I went.'),
    say('Quick as a falcon!', 'A roast one.'),
    say('Pay the toll!', 'Two claps. Keep the change.'),
    say('I hunt for my supper.', 'Here. Have half of mine.'),
    other('The king needs a fool.', 'Can he pay in advance?'),
    other('A trick for the fair?', 'I charge a hen per miss.'),
    strong(say('Got the damn flea!', 'That one owed me rent.')),
  ],
  modern: [
    say('Got my bonus!', 'Go on. Show us.'),
    say('Who got a raise?', 'I did. Very briefly.'),
    say('This is for my reel.', 'I’ll do the crowd noise.'),
    say('Team building!', 'I work better remotely.'),
    other('Need an audience?', 'Can you sound like a stadium?'),
    other('How was my jump?', 'You’re supposed to be a fly.'),
    strong(say('Cut the damn music!', 'It’s live. I take requests.')),
  ],
}

// A swing, a limbo dip and a hand that comes back to its owner.
const rebound: Routine = {
  court: [
    say('Special delivery!', 'You signed for it.'),
    say('This’ll hurt me more—', 'You can stop there.'),
    say('Nobody hits me!', 'First time, then?'),
    say('One per customer.', 'Enjoy yours.'),
    other('Know that hand?', 'I thought I did.'),
    other('Do I get a turn?', 'You just had it. I helped.'),
    strong(say('I’ll slap you silly!', 'Right idea. Wrong bastard.')),
  ],
  medieval: [
    say('A gift from my lord!', 'It knows the way home.'),
    say('For the crown!', 'Whose side is your hand on?'),
    say('I grant no mercy!', 'Should’ve asked for some.'),
    say('Face me, coward!', 'You two need a moment?'),
    other('Who won the duel?', 'I came first and last.'),
    other('Shall I fetch a bard?', 'One who wasn’t here.'),
    strong(say('By my own damn hand!', 'As the prophecy foretold.')),
  ],
  modern: [
    say('Express shipping!', 'Your face was on file.'),
    say('My first solo gig!', 'And you played both parts.'),
    say('Time for feedback.', 'How’s the new self-review?'),
    say('This one’s going live!', 'Well, there goes your sponsor.'),
    other('Need a witness?', 'I need that deleted.'),
    other('Count my fingers.', 'Hold all three of you still.'),
    strong(say('I’m my own damn boss.', 'I’d go straight to HR.')),
  ],
}

// A makeshift crown disappears. One hand sticks up again all by itself.
const crown: Routine = {
  court: [
    say('Fits like a glove.', 'It IS a glove.'),
    say('Look! Solid gold.', 'Wiggle the cheap bit again.'),
    say('“We are not amused.”', 'One of us isn’t.'),
    say('I crown myself—', 'Your hands just resigned.'),
    other('Who wants my job?', 'I was stretching, ma’am.'),
    other('Any volunteers?', 'My hand acts alone.'),
    strong(other('Who’s my understudy?', 'Shit. Down, hand.')),
  ],
  medieval: [
    say('“Count my jewels!”', 'Five on each side.'),
    say('“Bring me rubies!”', 'You’ve got jam on that one.'),
    say('A crown for a penny!', 'I can see where you saved.'),
    say('“Behold my heir!”', 'We shall call him Thumb.'),
    other('Who claims my throne?', 'Just the use of the chair.'),
    other('Name your accomplice.', 'He’s giving himself up.'),
    strong(other('Is that treason?', 'Aye. Just the one damn hand.')),
  ],
  modern: [
    say('“I made it myself.”', 'I can see the unpaid labor.'),
    say('My new profile pic!', 'Crop it at the wrists.'),
    say('Look, no filter!', 'I’d put one on your mouth.'),
    say('“I wear many hats.”', 'You’re down to one. Get coffee.'),
    other('A show of hands?', 'Can I change my vote?'),
    other('Who’s free Sunday?', 'I had a question!'),
    strong(other('Who leaked the photos?', 'Oh, shit. I’m still live.')),
  ],
}

// The pawn steals a flourish. The queen conducts both bows.
const bow: Routine = {
  court: [
    say('“Lower, peasants!”', 'You heard yourself.'),
    say('“No more bows!”', 'Two more. Both yours.'),
    say('Do I get flowers?', 'Closer. You’ll smell the roots.'),
    say('“I command the room!”', 'Say hello to the floor.'),
    other('Read the little label.', 'Do not bend.'),
    other('One bow will do.', 'Two felt safer.'),
    strong(say('“Kiss the damn ground!”', 'You missed a spot.')),
  ],
  medieval: [
    say('“Bring me a throne!”', 'I’ll start with a footstool.'),
    say('“Rise, Sir Pawn!”', 'I’ll tell you when.'),
    say('“Scatter rose petals!”', 'And pick them up again.'),
    say('“I bless this land.”', 'Get acquainted with it.'),
    other('Found my lost pearl?', 'No, but I’ve found my wages.'),
    other('What say my subjects?', 'The ants are loyal, ma’am.'),
    strong(say('“Ring the bloody bell!”', 'You’ll do for the clapper.')),
  ],
  modern: [
    say('“I run this company.”', 'Meet the ground floor.'),
    say('“I need a close-up.”', 'Camera two. On the carpet.'),
    say('“And the award goes to…”', 'Whoever finds my earring.'),
    say('“Let’s cut overhead.”', 'Another six inches, please.'),
    other('How’s the reception?', 'Full bars down here.'),
    other('Can you stay late?', 'That wasn’t a nod!'),
    strong(say('“Cue the damn dancers!”', 'You’re both of them.')),
  ],
}

const routines = { slap: { 1: mosquito, 2: rebound }, mock: { 1: crown, 2: bow } }

export function gagLines(kind: 'slap' | 'mock', variant: Variation, era: Era): Script[] {
  if(variant===1||variant===2)return routines[kind][variant][era === 'festival' ? 'court' : era]
  return streetScripts.get(streetScene(kind,variant)!.id)!
}
