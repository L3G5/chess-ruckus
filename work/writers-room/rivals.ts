import { other, say, type Script } from './scripts'

// The left name always delivers the setup, even when that actor is exiting.
// Either player can win the encounter. Each pair has history beyond their roles.
export const rivals: Record<string, Record<string, Script>> = {
  Pip: {
    Vee: say('Your map ends in my flat.', 'That’s the deluxe tour.'),
    Art: say('Art, I rented you ONE square.', 'It’s a very long horse.'),
  },
  Nell: {
    Art: say('The union won you a parking space.', 'I’ve got four hundred of those.'),
    Sal: say('Sal, are we live?', 'Say the thing about the king.'),
    Port: say('Port, the horses are on strike.', 'Good. I thought I’d lost them.'),
  },
  Lou: {
    Sal: say('Sal, did you get my stunt?', 'It’s getting a lot of sad faces.'),
    Jem: say('Make it LOOK real, Jem.', 'Which word did I miss?'),
    Inky: say('Will you draw me doing the jump?', 'I’m drawing the landing.'),
  },
  Dot: {
    Sal: say('How do I look on camera?', 'Hang on. There’s a crown filter.'),
    Jem: say('Mind the head. Future crown.', 'I’ll leave a nice flat bit.'),
    Bo: say('Bo, what would you do with a crown?', 'Sit on it. I need a chair.'),
    Sopra: say('I know your part by heart.', 'You would, wouldn’t you?'),
  },
  Len: {
    Jem: say('They pay you per hit, Jem?', 'Why? You got a guy?'),
    Bo: say('Bo! Did you ever get that desk?', 'I got a drawer. I share it.'),
    Mae: say('Found any cash in those coats?', 'I’m wearing it.'),
    Sopra: say('I need a raise.', 'Try it an octave up.'),
    Oswald: say('Another holiday? Paid?', 'We get paid, yes.'),
  },
  Kit: {
    Bo: say('Want to leave a review?', 'Can I give half a chair?'),
    Cal: say('One star. Terrible coverage.', 'We don’t cover criticism.'),
    Oswald: say('Read your reviews, Ozzie?', 'We know it’s you, Kit.'),
  },
  Gus: {
    Cal: say('Cal, is my lunch covered?', 'Only with mustard.'),
    Una: say('Tour stop for lunch?', 'It was going to.'),
    Julep: say('You ordered a ham on rye.', 'No. Hold the ham. Just rye.'),
  },
  Winnie: {
    Cal: say('Got change, Cal?', 'How long have you been uninsured?'),
    Una: say('Group discount for the tour?', 'There’s only me left.'),
  },
  Fizz: {
    Art: say('Art! Where did you park me?', 'Sir, you walked home.'),
    Port: say('Do I owe you a round?', 'We agreed to stop counting.'),
    Julep: say('One more dance?', 'I need all four toes this time.'),
    Sopra: say('I’ve got perfect pitch.', 'You missed a whole bar.'),
    Fern: say('My ID’s in my other saddle.', 'Always is, Fizz.'),
  },
  Brio: {
    Una: say('Follow the band!', 'There goes my tour group.'),
    Julep: say('Julep, you’re a beat behind.', 'So wait for me, handsome.'),
    Port: say('You missed the parade!', 'I was looking for the horse.'),
    Sopra: say('Do you take requests?', 'Only requests for silence.'),
    Oswald: say('I brought the marching band!', 'We’re hiding, Brio.'),
  },
  Hush: {
    Sal: say('Is the little red light bad?', 'You’re famous, Father.'),
    Inky: say('Did you draw my confession?', 'I’m on volume three.'),
    Fern: say('I know what’s under that badge.', 'A second badge.'),
    Oswald: say('Says here you’re terrified.', 'Who told you? Was it us?'),
  },
  Basil: {
    Agnes: say('You stole my headline!', 'The Lord provides.'),
    Sopra: say('I gave you four stars.', 'I only asked for one critic fewer.'),
    Cal: say('Do you insure sources?', 'Only if you give me the names.'),
  },
  Brick: {
    Bolts: say('You scratched the parquet, Bolts.', 'You installed it upside down.'),
    Julep: say('Is THAT what happened to my floor?', 'A foxtrot, technically.'),
  },
  Rita: {
    Fern: say('Open the exit. Fire drill.', 'Has the fire got ID?'),
    Art: say('You parked in the fire lane.', 'It was a very hot horse.'),
  },
  Velvet: {
    Julep: say('I said break a leg, Julep.', 'I have three spares.'),
    Agnes: say('Leave me out of the sermon.', 'You’re the title.'),
    Sopra: say('We ought to do a duet.', 'Yes. Two separate nights.'),
    Oswald: say('You missed my last farewell.', 'We’ll come to the next one.'),
  },
  Edwin: {
    Inky: say('I saw the sketch, Inky.', 'That IS your good side.'),
    Sopra: say('Could you sing at my unveiling?', 'How brave should I make you?'),
  },

  // Company on the partner board. They may also meet the home company
  // after a transfer, for instance the king faced with his former staff.
  Tess: { Rob: say('Anything organic in there?', 'The coin slot’s growing moss.') },
  Dom: { Flo: say('Crowd size is capped at thirty-two.', 'Oh, it’s getting smaller.') },
  Ivy: { Ted: say('Want a souvenir?', 'I fear the end is near. Oh!') },
  Zed: { Nan: say('Wake me at the palace?', 'That’s our minimum fare.') },
  Jo: {
    Val: say('Can I claim this as office space?', 'Pay me rent first.'),
    Ace: say('Are you authorized to sign this?', 'Depends. Who’s watching?'),
  },
  Max: { Hal: say('Raffle tickets for biscuits?', 'How good are my odds?') },
  Paz: { Fay: say('I need proof of delivery.', 'Hold it. Smile.') },
  Perry: { Dolly: say('You’re seeing double again.', 'Then why’s there only one cork?') },
  Cider: { Pedro: say('Something we can dance to?', 'How many apples have you got?') },
  Vesper: { Pearl: say('Do the sopranos carry?', 'Three villages over.') },
  Quill: { Clem: say('Should I file that under C?', 'Put it under Someone Else.') },
  Vic: { Lena: say('This lift needs a ticket.', 'I’m the one with the tickets!') },
  Taffeta: { Encore: say('You’re in my spotlight.', 'Bowing. Won’t be long.') },
  Albie: { Encore: say('Are you nearly done?', 'You’re going to need that cushion.') },
  Hector: { Len: say('Announce our arrival!', 'What’s the going rate?') },
}

export function conversation(actor: string, partner: string): Script | undefined {
  const first = rivals[actor]?.[partner]
  if (first) return first
  const second = rivals[partner]?.[actor]
  if (second) return other(second.line, second.reply)
}
