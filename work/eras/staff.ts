import { part, type Profiles } from './roles'

// Board A. Head office put its royal charity gala on live TV this year.
// The cheapest seats are the ones that get a performance review.
export const profiles: Profiles = {
  Pip: part('Lets out a corner office by the minute.', 'That’s the rent. The corner’s extra.'),
  Nell: part('Keeps eight resignation letters in Drafts.', 'Hi team! Who’d like to hit Send?', {
    move: 'I clocked in with my elbow.',
  }),
  Lou: part('Did the gala ad. Played the word “staff.”', 'At 0:04, that blur has my tie.'),
  Dot: part('Has the CEO’s wave down to three fingers.', 'I can do the wave AND look concerned.'),
  Len: part('Keeps a spreadsheet of unpaid minutes.', 'This pep talk just cost me six bucks.', {
    move: 'Starting the stopwatch. Again.',
    takes: 'Put me down for two jobs.',
    exits: 'Stop the watch. Pay the watch.',
  }),
  Kit: part('Reviews jobs under the name Definitely Len.', 'Great view of the boss taking cover.'),
  Gus: part('Made the mistake of offering to grab lunch.', 'Who named the group chat “Gus Eats”?', {
    move: 'Six wraps and a soup. No lids.',
  }),
  Winnie: part('Still waiting for the card reader to load.', 'Tap again. Oh. You bought the company.', {
    move: 'Just follow the little arrow.',
  }),
  Fizz: part('Stunt star. Shakes up the podium champagne.', 'Is the ceiling insured this year?', {
    move: 'Did the cork make it to the cheap seats?',
    takes: 'We have a new height record!',
    exits: 'That was the rehearsal, right?',
  }),
  Brio: part('Marches the pit crew to karaoke in full kit.', 'Who signed us up for the high part?', {
    move: 'Find me a mic that fits in here.',
    takes: 'Hate to cut you off mid-chorus.',
  }),
  Hush: part('Whispers on a national sports channel.', 'This is off the record. Nod into mic two.', {
    move: 'Can we get a close-up of that whisper?',
    exits: 'Wait! I can still hear the truck!',
  }),
  Basil: part('Interviews the losing side mid-loss.', 'Describe the moment it went all… this.', {
    move: 'Down on the floor with a tiny tragedy.',
    takes: 'How does it feel to be gone?',
    exits: 'Back to you in the— wait, that’s me.',
  }),
  Brick: part('Charged the CEO for scuffing the lobby.', 'That marble’s on its third mortgage.'),
  Rita: part('Knows every temp by name and fire exit.', 'Buddy system. Yes, I’ll be your buddy.'),
  Velvet: part('Sold the streaming rights to her warmup.', 'Sound check. One, two, sold out.', {
    move: 'Zoom in. Keep going. That’s my eye.',
  }),
  Edwin: part('Founder. Wants a statue in every branch.', 'Make it life-size. About twelve feet.', {
    takes: 'Get that on the company homepage.',
    exits: 'Put a little plaque where I was.',
  }),

  Vee: part('Sells maps to the nearest working printer.', 'The blue line is the queue. Zoom out.', {
    move: 'Ignore the bit marked “you are safe.”',
  }),
  Art: part('Valet. Has all the keys on one ring.', 'Red one? Perfect. What shape was it?', {
    move: 'Mind the keys. I need a wide turn.',
  }),
  Sal: part('Streams to a devoted audience of Mum.', 'Hi chat. Yes, I’m wearing the vest.', {
    move: 'Mum, stop typing “behind you.”',
  }),
  Jem: part('Has a trophy for fastest hands in Accounts.', 'Paper jams? I just give it a little…', {
    move: 'Here comes the manual adjustment.',
  }),
  Bo: part('Applied for a desk job. Still standing.', 'They said I could grow into a chair.', {
    move: 'Sorry. Just checking for chairs.',
  }),
  Mae: part('Runs coat check. Keeps the loose change.', 'Please empty your pockets. In here.', {
    move: 'Somebody left a phone on vibrate.',
  }),
  Cal: part('Sells coverage that starts the next turn.', 'Family plan? Quick, how many are left?'),
  Una: part('Gives new hires a tour of the fire exits.', 'If you look to your left… smart choice.'),
  Port: part('Lost the stunt bike. Still signing helmets.', 'Someone’s riding off on my autograph.', {
    move: 'I can do most of the jumps on foot.',
    takes: 'Perfect! You can give me a lift.',
    exits: 'Check the lost and found. For me.',
  }),
  Julep: part('Tries out dance routines on the pit crew.', 'I call it the Emergency Exit.', {
    move: 'Step, turn, catch the helmet!',
  }),
  Agnes: part('Turns live apologies into a podcast.', 'Go on. The first sob goes in the trailer.', {
    move: 'Last week on Things We Regret…',
    takes: 'Would you say this was rock bottom?',
    exits: 'This fall, my side of the story.',
  }),
  Inky: part('Draws arrows on the instant replay.', 'This little circle means we’re doomed.', {
    takes: 'And there’s our big red X.',
    exits: 'Can we erase the last few frames?',
  }),
  Bolts: part('Hears a loose screw over a sold-out crowd.', 'Everybody hold still. There. A rattle.'),
  Fern: part('Checks VIP passes. Has confiscated three.', 'It says “plus one.” Count the crown.'),
  Sopra: part('Owns the label and both backup singers’ mics.', 'Less backing. Actually, just hum.', {
    move: 'I’ll sing the sponsor’s name in C.',
  }),
  Oswald: part('CEO. Goes offline at the first sign of risk.', 'Sorry. I’m losing you on purpose.', {
    move: 'Hello? You’re all breaking up.',
    takes: 'We did that with the camera off?',
    exits: 'Set my status to “former.”',
  }),

  // Board B. The regional office drew the second stage.
  Tess: part('Grows an office jungle from stolen cuttings.', 'If anyone asks, the ficus came to me.'),
  Dom: part('Read the terms. Still clicked “I agree.”', 'You can opt out by staying till mate.'),
  Ivy: part('Sells authentic chunks of the stage online.', 'Signed by the star. With a heel.'),
  Zed: part('Sleeps through meetings with the camera on.', 'Do I look awake in my profile pic?'),
  Jo: part('Submits travel claims in real time.', 'Does a fall count as a flight?'),
  Max: part('Sells raffle tickets for a seat by a plug.', 'First prize has two USB ports.'),
  Paz: part('Delivers every parcel to the same neighbor.', 'Good news. Someone signed for you.', {
    move: 'Your delivery is eight stops away.',
  }),
  Gail: part('In charge of wind effects and loose papers.', 'Start the fan. Has anyone seen my notes?', {
    move: 'Light breeze. There goes the budget.',
  }),
  Perry: part('Pops corks for the cameras. Even on phones.', 'Careful. I see a guy doing a selfie.'),
  Cider: part('Starts a conga at every awards show.', 'Hold on to the next available winner.'),
  Vesper: part('Runs the choir and its unofficial fan page.', 'Yes, that’s me replying to myself.', {
    takes: 'You’re trending in the choir chat.',
  }),
  Quill: part('Files hot mic clips by first name.', 'This one’s filed under “Oh, hi, Mum.”'),
  Moss: part('Got the office carpet declared historic.', 'That stain goes back three CEOs.', {
    move: 'Mind the 1998 gravy.',
  }),
  Lena: part('Scans tickets. Hums the beep if it breaks.', 'Beeeep. Sorry, that was the bad beep.', {
    move: 'Turn your brightness all the way up.',
  }),
  Taffeta: part('Has a full lighting crew for video calls.', 'Turn off the sun. It makes me squint.'),
  Albie: part('Files a travel claim for the spare pillow.', 'The cushion will be flying business.'),

  Rob: part('Knows which slot eats your change.', 'I can get that out. What’s it worth?'),
  Flo: part('Crowd control at an invite-only event.', 'One of you has to be the crowd.', {
    move: 'Stay behind the little rope, please.',
  }),
  Ted: part('Writes jingles for the hold music.', 'You’re number two. We value you.'),
  Nan: part('Runs a rideshare for weary performers.', 'You’ll spot me. I’m wearing a tie.'),
  Val: part('Saving up for a desk with a window.', 'One day I’ll see the car park.'),
  Ace: part('Adds “Acting Director” to every email.', 'I outrank you. Check my signature.'),
  Hal: part('Gets to the meeting before the biscuits do.', 'Good news! Two seats by the cookies.'),
  Fay: part('Paid by the smile to shoot company events.', 'Try to look like you came by choice.'),
  Pedro: part('Tips the band in fruit from the green room.', 'They play longer for a fruit basket.'),
  Dolly: part('Can’t tell the replay from the live feed.', 'That idiot’s got my helmet. And my face.'),
  Pearl: part('Operates a mic that can hear blushes.', 'Did you mean to whisper that in stereo?'),
  Clem: part('Trusts every single one of the subscribers.', 'Obviously this is just for paid members.'),
  Vic: part('Elevator chief. Sends celebrities to four.', 'They love the privacy. It’s a closet.'),
  Soot: part('Inspects the roof by video call.', 'Tilt up. Marvellous. Back to lunch.'),
  Encore: part('Still waving at a disconnected camera.', 'Can they see me from the loading screen?'),
  Hector: part('Has a press officer for every minor ache.', 'Please respect our ankle’s privacy.', {
    move: 'Release a statement. A short one.',
    takes: 'Is the press here? I did a thing!',
  }),
}
