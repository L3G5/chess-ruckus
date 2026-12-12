import type { Color, Piece, Position, Role } from '../chess/index'
import type { Actor } from './types'

export interface Performer extends Actor {
  move: string
  takes: string
  exits: string
}

function cast(name: string, bio: string, sample: string, move: string, takes: string, exits: string): Performer {
  return { name, bio, sample, move, takes, exits }
}

type Company = Record<Color, Record<Role, Performer[]>>

// Left to right by starting file, including when Chess960 moves the back rank.
const house: Company = {
  w: {
    p: [
      cast('Pip', 'Sublets the edge of the board.', 'Sea view. Well, you can see off the table.',
        'The rent just went up.', 'Keep the deposit.', 'But my lease runs till mate!'),
      cast('Nell', 'The union rep. Carries eight pens.', 'We ride at dawn. On overtime.',
        'No step without a pay slip.', 'That was our lunch break!', 'Someone take the minutes!'),
      cast('Lou', 'A stunt double waiting for a speaking part.', 'I do all my own casualties.',
        'Did the camera get that?', 'Cut! Tell me we got it.', 'Do I still get a credit?'),
      cast('Dot', 'Has a crown on layaway.', 'I know my hat size. Just in case.',
        'I practice waving on the bus.', 'Ooh, a vacancy.', 'Cancel the hat.'),
      cast('Len', 'Negotiates his salary one square at a time.', 'Ask me what I earn. Go on. I dare you.',
        'They said I’d go far here.', 'Is this a paid position now?', 'I was one day from dental.'),
      cast('Kit', 'Writes anonymous reviews of the king.', 'Great location. Management hides a lot.',
        'Decent commute. Lethal coworkers.', 'Would take again. Five stars.', 'Updating my review.'),
      cast('Gus', 'On a sandwich run for the whole back rank.', 'Who ordered the horse a toastie?',
        'Mustard’s leaking through the bag.', 'That’s for nicking my pickle.', 'Save me the heel!'),
      cast('Winnie', 'Works the tollbooth on the h-file.', 'Exact change. I can’t give anything back.',
        'Next window, please.', 'That’ll be one whole you.', 'I just balanced the till.'),
    ],
    n: [
      cast('Fizz', 'A cavalry officer with a very round tab.', 'One for the road. Two to the left.',
        'Does the floor always do that?', 'To our brief engagement!', 'Put this on my tab too.'),
      cast('Brio', 'Leads parades home from the tavern.', 'If I fall, salute.',
        'Follow me! Where are we going?', 'Make way for the brass section!', 'Play on. I’ll catch up.'),
    ],
    b: [
      cast('Hush', 'Runs a very popular private confessional.', 'I never name names. Ask Len.',
        'Huddle up. This is confidential.', 'Now I CAN tell everyone.', 'But I was mid-whisper!'),
      cast('Basil', 'Writes the parish gossip column.', 'The good news travels diagonally.',
        'I have a source in the choir.', 'That’s tomorrow’s headline.', 'Print a flattering photo.'),
    ],
    r: [
      cast('Brick', 'Evicts tenants for scuffing his floor.', 'I had that carpet laid this morning.',
        'Mind the skirting board.', 'Get your feet off my parquet.', 'There goes the warranty.'),
      cast('Rita', 'Fire marshal with a soft spot for pawns.', 'Eight tiny tenants. One working exit.',
        'Clear the aisle, sweetheart.', 'I said keep this exit CLEAR.', 'Do a headcount for me.'),
    ],
    q: [
      cast('Velvet', 'A touring soprano with a long farewell tour.', 'I’ll be brief. Maestro, the overture.',
        'Lights. Hush. Better.', 'Lovely audition. Next!', 'One small encore. Or six.'),
    ],
    k: [
      cast('Edwin', 'Commissions a statue for every narrow escape.', 'We shall lead from somewhere upholstered.',
        'Have this walk cast in bronze.', 'I shall award myself a horse.', 'Please finish the statue.'),
    ],
  },
  b: {
    p: [
      cast('Vee', 'Sells bootleg maps to the other side.', 'It says “here be dragons.” It’s a horse.',
        'Maps! Slightly out of date!', 'That shortcut cost you.', 'My map ends here.'),
      cast('Art', 'Parks the knights. Keeps the tips.', 'Your horse was like that when I got it.',
        'Just moving this round the block.', 'Tow lot’s that way.', 'I’ve still got the keys.'),
      cast('Sal', 'Livestreams every shift from the front.', 'Hey guys! Guess who got drafted!',
        'Chat, do we run?', 'Clip that. Send it to my boss.', 'Stop the stream, Sal.'),
      cast('Jem', 'The reigning break-room slap champion.', 'I’d shake your hand. Muscle memory.',
        'That cuff’s been asking for it.', 'Still undefeated at lunch.', 'Okay. Best of three.'),
      cast('Bo', 'Answered a job ad for a desk position.', '“Room to advance.” That’s how they got me.',
        'I was told there’d be a chair.', 'Can I have your desk?', 'Could you validate my parking?'),
      cast('Mae', 'Minds the coats at royal functions.', 'Eight hours in. Nobody’s got sleeves.',
        'Who left a cape in the cloakroom?', 'Take a ticket. Off you go.', 'I’ve lost my own ticket.'),
      cast('Cal', 'Sells casualty insurance door to door.', 'Have you planned for the next ten seconds?',
        'Just sign by the little cross.', 'That’s a preexisting diagonal.', 'My policy starts tomorrow.'),
      cast('Una', 'Gives guided tours of the front line.', 'Stay with the group. The group was bigger.',
        'On your left, an incident.', 'And that concludes the tour.', 'Tip your next guide.'),
    ],
    n: [
      cast('Port', 'A hussar who keeps misplacing his horse.', 'Has anyone seen my— oh. I’m the horse.',
        'You steer. I’ll do the hooves.', 'I’ve caught us a passenger!', 'Where did I park myself?'),
      cast('Julep', 'Dances best after a toast or three.', 'A little two-step. Then a little one-step.',
        'Mind my tail on the dip!', 'And you, my dear, sit this one out.', 'Was I leading?'),
    ],
    b: [
      cast('Agnes', 'Collects secrets for a very long sermon.', 'I shall change your name. Slightly.',
        'Turn to page you-know-what.', 'And so ends that little affair.', 'See my footnotes for names.'),
      cast('Inky', 'Illustrates the minutes of secret meetings.', 'A vow of silence still allows diagrams.',
        'I’ve drawn a helpful little arrow.', 'Crossed off in permanent ink.', 'Bury me with the sketches.'),
    ],
    r: [
      cast('Bolts', 'An inspector who distrusts all moving parts.', 'Wheels? On a building?',
        'That noise is within tolerance.', 'Loose fitting. Removed.', 'Hang on to that washer.'),
      cast('Fern', 'Has never let the king through without ID.', 'Crown’s fine. Need proof of address.',
        'I’m doing my rounds.', 'Your pass expired mid-step.', 'Badge is in the post.'),
    ],
    q: [
      cast('Sopra', 'Conducts the orchestra from center stage.', 'Even the rests are solos, darling.',
        'From the top. My top.', 'You came in a bar early.', 'I said diminuendo!'),
    ],
    k: [
      cast('Oswald', 'Declares a bank holiday whenever he panics.', 'We declare today Stay Inside Day.',
        'We require a little lie-down.', 'Tomorrow is Me Day.', 'Is the holiday still on?'),
    ],
  },
}

// Board B has its own company. A courier keeps their voice after crossing boards.
const touring: Company = {
  w: {
    p: [
      cast('Tess', 'Secretly growing a hedge along the file.', 'When it gets tall enough, I’m hiding.',
        'Room for a little shrub here.', 'That’ll make good compost.', 'Water the hedge for me.'),
      cast('Dom', 'The only temp who read the fine print.', 'Our pension’s paid in the next game.',
        'Section two. We advance.', 'Clause six. You don’t.', 'I knew I missed a page.'),
      cast('Ivy', 'Sells souvenir squares to the tourists.', 'Genuine board. Still warm.',
        'Business is picking up.', 'That one’s going in the window.', 'Everything must go!'),
      cast('Zed', 'A night worker on the day shift.', 'Wake me when it’s my— already?',
        'Five more files, Mum.', 'Shhh. People are napping.', 'Finally.'),
      cast('Jo', 'Trying to expense this whole trip.', 'Does the king count as a dependent?',
        'I’m claiming the mileage.', 'I’ll need a receipt.', 'Ask for the itemized bill.'),
      cast('Max', 'Runs the office raffle. Every prize is work.', 'First prize, another shift.',
        'Last call for tickets!', 'We have a winner!', 'Rigged. I should know.'),
      cast('Paz', 'The palace courier, allergic to envelopes.', 'Urgent letter! Could someone open it?',
        'No address. Just “up there.”', 'Please sign here and disappear.', 'Return me to sender.'),
      cast('Gail', 'Official wind monitor at the edge.', 'A knight sneezed. That counts.',
        'Strong gusts from the stables.', 'Blown clean away!', 'There goes the wind sock.'),
    ],
    n: [
      cast('Perry', 'Pops a cork whenever he hears his name.', 'Perry? WHERE’S THE CORK?',
        'Watch the chandelier!', 'Bullseye. Was that the cork?', 'Just as it was breathing!'),
      cast('Cider', 'Choreographs the cavalry conga.', 'Grab a tail. Any tail.',
        'Left, left, other left.', 'You’re out of step, love.', 'Don’t break the chain!'),
    ],
    b: [
      cast('Vesper', 'Leads a choir of indiscreet altos.', 'Just hum the scandal if you know it.',
        'The tenors heard too.', 'We’ll sing about you on Sunday.', 'Give my part to an alto.'),
      cast('Quill', 'Files confessions under first names.', 'For privacy, give me your stage name.',
        'Someone’s been in the Q drawer.', 'Into the file you go.', 'Lock that drawer!'),
    ],
    r: [
      cast('Moss', 'A listed building who knows his rights.', 'Do you know how old my stairs are?',
        'The council approved this.', 'You lack historical value.', 'Call the preservation society!'),
      cast('Lena', 'Checks tickets at the drawbridge.', 'It’s a drawbridge. It’s not a draw.',
        'Coming through for tickets.', 'Single journey. This is it.', 'My stop already?'),
    ],
    q: [
      cast('Taffeta', 'Demands her own spotlight at rehearsals.', 'Give the sun my good angle.',
        'Follow that crown!', 'You’re in my light, dear.', 'Dim the sun.'),
    ],
    k: [
      cast('Albie', 'Smuggles a cushion into every battle.', 'Does that square come in velvet?',
        'Oof. That’s firm.', 'An excellent footstool.', 'I shall miss that cushion.'),
    ],
  },
  b: {
    p: [
      cast('Rob', 'Restocks the royal vending machine.', 'New today, individually wrapped courage.',
        'Exact change for a bit of glory.', 'You’re stuck. Let me shake you.', 'I’m out of courage.'),
      cast('Flo', 'Hired for crowd control at a quiet event.', 'This was meant to be a seated dinner.',
        'One at a time! You too, horse.', 'Take the side exit.', 'I’m going to need backup.'),
      cast('Ted', 'The office poet. Rhymes king with everything.', 'Spring. Swing. Horrible little king.',
        'Square. Scare. Wish I weren’t there.', 'Gone! Rhymes with pawn!', 'Me. Flee. Too late.'),
      cast('Nan', 'Runs a taxi service for pieces with no legs.', 'One square? It’s still the minimum fare.',
        'Meter’s running.', 'End of the line. Tap to pay.', 'Don’t slam the door!'),
      cast('Val', 'Saving up for a square of her own.', 'I’m on the property ladder. Bottom rung.',
        'Another payment down.', 'I’m keeping your place.', 'I’d just put down a rug.'),
      cast('Ace', 'A temp who counts all eight colleagues as staff.', 'I’m in charge when nobody’s looking.',
        'Watch how management does it.', 'You can finish early.', 'Promote my assistant.'),
      cast('Hal', 'Hides spare biscuits in a crenellation.', 'If the rook asks, those are bricks.',
        'Quick. While the kettle’s on.', 'That one’s for dunking.', 'My stash!'),
      cast('Fay', 'The official photographer of narrow escapes.', 'Hold still. Look less doomed.',
        'A little further back… oh.', 'Make that a passport photo.', 'I left the lens cap on.'),
    ],
    n: [
      cast('Pedro', 'Tips the band with apples.', 'Another round in A minor, lads!',
        'I paid for the whole song!', 'Have an apple for the road.', 'No refund on the apples?'),
      cast('Dolly', 'A show pony with double vision.', 'It’s a duet. Just me and me.',
        'Lovely crowd. Both of you.', 'I got one! Where’s the other?', 'Did we both go?'),
    ],
    b: [
      cast('Pearl', 'Has the best hearing in the kingdom.', 'I heard that. Do go on.',
        'Echo’s lovely over here.', 'I heard you coming last Tuesday.', 'Say that again, louder!'),
      cast('Clem', 'Swears the entire congregation to secrecy.', 'This stays between the thirty-two of us.',
        'Gather round, discreetly.', 'One less witness. Splendid.', 'Who told you?'),
    ],
    r: [
      cast('Vic', 'Runs a very strict freight elevator.', 'Capacity one. Yes, even for royalty.',
        'Doors closing.', 'Everybody out.', 'Going down.'),
      cast('Soot', 'A chimney inspector afraid of heights.', 'Looks fine from here. Signed.',
        'Solid ground. Love it.', 'That’s a blockage cleared.', 'I’ll take the stairs!'),
    ],
    q: [
      cast('Encore', 'Has never finished a final bow.', 'Stand up, darlings. That’s the ovation.',
        'I’ll take that applause now.', 'Your curtain, my flowers.', 'Keep clapping. I’ll be back.'),
    ],
    k: [
      cast('Hector', 'Makes his herald announce every tiny ache.', 'Hear ye, hear ye. Our foot hurts.',
        'Announce a courageous stroll.', 'Trumpets! We did a thing!', 'Tell them we went bravely.'),
    ],
  },
}

const rank = 'rnbqkbnr'
export function classicFile(role: Exclude<Role, 'p'>, second: boolean): number {
  return second ? rank.lastIndexOf(role) : rank.indexOf(role)
}

// Chess960 can put both knights, bishops or rooks on the same half of
// the board. Remember their Classic seats when assigning the names.
// Key by object so a new-game preview can coexist with the live match,
// even when the same starting square has a different performer in each.
const classicSeats = new WeakMap<Piece, string>()
export function appearanceKey(piece: Piece): string {
  return classicSeats.get(piece) ?? piece.id
}

export function companyFor(initial: Position | Position[]): Map<string, Performer> {
  const cast = new Map<string, Performer>()
  const boards = Array.isArray(initial) ? initial : [initial]
  boards.forEach(({ board, variant }, index) => {
    const company = index ? touring : house
    const counts = new Map<string, number>()
    for (const piece of board) {
      if (!piece) continue
      const role = piece.promoted ? 'p' : piece.role
      const key = piece.color + role
      const group = company[piece.color][role]
      const seat = counts.get(key) ?? 0
      cast.set(piece.id, group[seat % group.length]!)
      if (variant === 'chess960' && role !== 'p') {
        const file = classicFile(role, seat !== 0)
        classicSeats.set(piece, piece.id.slice(0, -2) + 'abcdefgh'[file] + piece.id.slice(-1))
      }
      counts.set(key, seat + 1)
    }
  })
  return cast
}

/** Friendly fallback for analysis positions with actors absent at setup. */
export function standIn(piece: Piece): Performer {
  return house[piece.color][piece.promoted ? 'p' : piece.role][0]!
}
