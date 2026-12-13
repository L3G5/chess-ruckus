import type { Role } from '../chess'
import type { Era } from '../eras'
import { encoreReadings } from '../russian-comedy/pairs'
import { say, other, strong, type Script } from '../writers-room/scripts'

// Dialogue for the second set of captures. Read across a row for one taker.
// The action in ../encore/BEATS.md plays first, so a victim can answer from offstage.
export const encoreScripts: Record<Role, Record<Exclude<Role, 'k'>, Script[]>> = {
  p: {
    p: [
      other('How’d you know I’d pick rock?', 'That fist’s been shut since payday.'),
      other('Winner gets both shifts.', 'Hang on. I meant scissors.'),
      say('So I won?', 'You’re still at work.'),
      strong(other('We said no fucking paper.', 'Should’ve got it in writing.')),
    ],
    n: [
      say('How was the sugar?', 'Bit of thumb. Lovely, though.'),
      other('A whole lump? For one jump?', 'You’re on twice what I make.'),
      say('Do all knights beg like that?', 'No, I’ve had lessons.'),
    ],
    b: [
      say('Which way makes you stop talking?', 'You just gave me another hour.'),
      other('Am I going too fast?', 'No, I can still make out words.'),
      other('Why wind me so tight?', 'You kept saying “in conclusion.”'),
    ],
    r: [
      other('When did you get so tall?', 'While I was waiting to get in.'),
      say('I think I just grew a foot!', 'No, my knees went.'),
      say('See? I’m tall enough!', 'You have to stay that tall.'),
    ],
    q: [
      other('Who’s the picture for, darling?', 'The guy who said “start small.”'),
      other('I blinked! Take another.', 'Where do I find another queen?'),
      other('Did you get my good side?', 'It’s the one on the floor.'),
      strong(other('You cut off my damn crown!', 'Had to get both of us in.')),
    ],
  },
  n: {
    p: [
      other('Didn’t you see me waving?', 'I waved back! Did you see?'),
      say('How much for a soft landing?', 'I charge by the rib.'),
      other('I said aim for the empty square!', 'I did. Then you ran out to help.'),
      strong(other('You hit the damn ground crew!', 'All of them?')),
    ],
    n: [
      other('Where did I go wrong?', 'You’ll want to leave the ground.'),
      say('Tuck your chin in.', 'The one I’m standing on?'),
      say('You forgot the second half.', 'I’ll do it tomorrow.'),
    ],
    b: [
      other('Is that cider?', 'Can you tell what year?'),
      other('My hat’s full!', 'Still room for ice.'),
      say('You saw me shake my head!', 'I thought that meant no refills.'),
    ],
    r: [
      say('How low can you go?', 'I just found the cellar.'),
      other('I said mind your head.', 'I did. How’s yours?'),
      say('Shall we try it to music?', 'That creak was in B flat.'),
    ],
    q: [
      other('You said I’d be carried!', 'By the music, my dear.'),
      say('You wanted the lead.', 'It’s the clopping I object to.'),
      other('You expect me to trot?', 'Canter, if you’re late.'),
      strong(other('Where’s my damn ride?', 'Oh, I thought you were mine.')),
    ],
  },
  b: {
    p: [
      other('I’m all of three inches.', 'Not by the time I get home.'),
      say('What made you bite?', 'It said “permanent position.”'),
      other('You promised me a raise!', 'A good six feet. Ask anyone.'),
      strong(other('Do I look like a damn fish?', 'You will by the time I tell it.')),
    ],
    n: [
      other('Did I talk in my sleep?', 'I got three names and an address.'),
      other('Did you just hypnotize me?', 'I was giving you the time.'),
      other('I was counting backwards.', 'You got as far as “ten.”'),
    ],
    b: [
      other('I can stoop lower than you.', 'Oh, that’s well known.'),
      say('Such humility!', 'Did everybody see?'),
      other('Your secret’s safe with me.', 'You just told the floor.'),
    ],
    r: [
      say('How’s that loose tile?', 'It’s keeping up.'),
      other('Why am I up here?', 'I needed a source higher up.'),
      say('Mind the ceiling!', 'Why? Is there another one?'),
    ],
    q: [
      other('Bless you, darling!', 'I usually get to say that.'),
      other('It’s my new scent. Whisper.', 'It just broke three windows.'),
      other('Was it the roses?', 'What on earth do you feed them?'),
      strong(say('I’m allergic to something.', 'You’re allergic to fucking talent.')),
    ],
  },
  r: {
    p: [
      other('Permission to land?', 'Denied. Floor’s wet.'),
      say('At ease.', 'I’ll try on the next bounce.'),
      other('Do I salute on the way down?', 'Every time you pass.'),
    ],
    n: [
      other('How much to park here?', 'We charge by the lap.'),
      say('Your other left.', 'I’ve used both.'),
      other('How close am I to the wall?', 'Which time round?'),
      strong(say('How’d you pass the damn test?', 'Oh, I jumped that bit.')),
    ],
    b: [
      say('You take money to keep quiet?', 'I’ve refunded every penny.'),
      say('That’s a lot of loose change.', 'It’s a very guilty town.'),
      say('You charge by the secret?', 'By the listener.'),
    ],
    r: [
      say('What’s this bit for?', 'That’s my spine.'),
      say('I didn’t know you folded.', 'I don’t.'),
      say('Two people can do this in an hour.', 'Where are they?'),
    ],
    q: [
      other('That was my entrance!', 'We use it for exits too.'),
      other('I only took one step!', 'Carpet’s rented by the foot.'),
      say('Was that enough red carpet?', 'I’d like to try it standing up.'),
      strong(other('I said roll it out!', 'And I said wipe your damn feet.')),
    ],
  },
  q: {
    p: [
      say('I can barely hear you!', 'I can barely see you!'),
      other('They pay me by the clap.', 'Darling, you can buy the place.'),
      say('Are they clapping up there too?', 'Those are geese.'),
    ],
    n: [
      say('Just a hint of orange blossom.', 'You drowned the orchard.'),
      say('It’s meant to linger.', 'One of us should.'),
      other('What’s that called?', 'Last Dance. Did the band get out?'),
      strong(other('That’s half the damn bottle!', 'Come back for the other half!')),
    ],
    b: [
      say('Again, dear. With feeling.', 'I’m running out of last words.'),
      other('What’s my motivation?', 'I know who wrote that review.'),
      other('Should I die more slowly?', 'The audience beat you to it.'),
    ],
    r: [
      other('How did you lift me?', 'I carry the whole show, darling.'),
      other('Bend your knees when lifting!', 'Mine or yours?'),
      say('Five points? You feel lighter.', 'I took my keys out.'),
    ],
    q: [
      say('I liked my old reflection.', 'She gave notice.'),
      other('Seven years of bad luck!', 'Let’s call it a tour.'),
      say('You missed the wink.', 'I never close my good eye.'),
      strong(other('You broke a bloody mirror!', 'It was doing a terrible me.')),
    ],
  },
  k: {
    p: [
      other('I was somebody for a second.', 'Any longer, we’d have to pay you.'),
      other('What’s my new title?', 'Sir Stop That Noise.'),
      say('We meant to let you down gently.', 'Then plug the hole!'),
    ],
    n: [
      other('Are we done?', 'One more. We need cufflinks.'),
      other('Why that tooth?', 'It had a crown.'),
      say('Was that the loose one?', 'No, that one’s in my drink.'),
      strong(other('That was solid fucking gold!', 'We know. This is a tax.')),
    ],
    b: [
      other('What gave me away?', 'You kept whispering “he’s counting.”'),
      other('I saw you peeking.', 'But who will they believe?'),
      other('Did you even get to ten?', 'We have people for that.'),
    ],
    r: [
      say('We’ve castled!', 'We play for different sides.'),
      other('Where did you want me?', 'Between us and absolutely everyone.'),
      other('You said to turn around!', 'Just the once.'),
    ],
    q: [
      say('How much for just one note?', 'You can afford a rest.'),
      other('That’s your final offer?', 'Actually, we need that back.'),
      say('We pay in exposure.', 'Let’s start with your accounts.'),
      strong(other('That’s a damn button!', 'Solid brass.')),
    ],
  },
}

export function encoreFor(role:Role,victim:Exclude<Role,'k'>,style:Era){
  return [...encoreScripts[role][victim],...encoreReadings(role+victim,style)]
}
