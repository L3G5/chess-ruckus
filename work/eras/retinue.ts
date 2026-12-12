import { part, type Profiles } from './roles'

// Board A. The King spent the wages on an enormous statue of himself.
// Everybody in the court knows somebody in the other court.
export const profiles: Profiles = {
  Pip: part('Sublets a draughty patch of battlement.', 'The moat’s a lovely shade of yesterday.', {
    move: 'Lovely spot for a privy.',
    exits: 'I only just got the moat out!',
  }),
  Nell: part('Started a guild to get the helmets padded.', 'Hear ye! Ow. A bit less near ye.', {
    move: 'The ringing’s back.',
    takes: 'We’ll need your hat as evidence.',
  }),
  Lou: part('Takes the king’s falls for half a turnip.', 'Do you want the royal yelp as well?', {
    move: 'Is the court painter watching?',
    takes: 'Paint that bit, quick!',
    exits: 'Did he get the yelp?',
  }),
  Dot: part('Knitted a crown to grow into.', 'A pearl fell off. Well, a pea.', {
    move: 'I wave at the geese for practice.',
    exits: 'Unpick the crown.',
  }),
  Len: part('Is owed six months and half a goose.', 'Which half? I’ve been feeding both.', {
    move: 'Another day. Another feather.',
    takes: 'That’ll cover the beak.',
    exits: 'You can keep the goose.',
  }),
  Kit: part('Carves reviews of the king in the gate.', 'Five stars. One for each hiding place.', {
    move: 'Excellent mud. Up to the knee.',
    takes: 'A short reign. Highly recommended.',
    exits: 'Fetch my chisel.',
  }),
  Gus: part('Bakes lunch for people in iron hats.', 'Which one of you ordered the soup?'),
  Winnie: part('Takes tolls on a bridge with no other end.', 'One way’s a penny. Both ways are wet.'),
  Fizz: part('Armored from head to flask.', 'Raise your cups. Lower your visors.', {
    move: 'Hear that? My flask is applauding.',
  }),
  Brio: part('Took a wrong turn at the victory parade.', 'We seem to have another battle first.'),
  Hush: part('Whispers confessions through a thin wall.', 'No names, please. Just point.'),
  Basil: part('Puts the best scandals to music.', 'The duke has offered me money to hum.', {
    takes: 'There’s the last verse.',
    exits: 'Get the chorus right.',
  }),
  Brick: part('Guards every stone. Has named most of them.', 'Mind Gilbert. The loose one.', {
    move: 'Afternoon, Geoffrey. Afternoon, Pat.',
    takes: 'That was Gilbert’s bad side.',
    exits: 'Tell the stones.',
  }),
  Rita: part('Evacuates the castle at the first candle.', 'Before the feast, a small fire drill.'),
  Velvet: part('Once held a high note through a siege.', 'They surrendered on the inhale.'),
  Edwin: part('Spent the soldiers’ wages on his statue.', 'Make the horse look proud to know me.', {
    takes: 'Put that on the pedestal too.',
  }),

  Vee: part('Draws maps on the last clean bit of tunic.', 'The river bends where my elbow is.'),
  Art: part('Stables steeds for a penny a hoof.', 'Your mount left. Shall I fetch a stool?', {
    move: 'Somebody fetch the long reins.',
    takes: 'I’ll put you in with the gentle one.',
    exits: 'I’ve got a mare due at noon!',
  }),
  Sal: part('Town crier. Still waiting for a bell.', 'Ding. Hear ye. Ding. It’s wearing me out.', {
    move: 'Ding. Same news. Ding.',
    takes: 'Hear ye! I’ve done it!',
    exits: 'Ding. Oh dear.',
  }),
  Jem: part('Won the village fair with one quick hand.', 'A slap and a pie. Same tent this year.', {
    move: 'I can still smell the apples.',
    takes: 'Another blue ribbon!',
  }),
  Bo: part('Signed up to be a knight of the Round Table.', 'I was in it for the chair.', {
    takes: 'Are you using that stool?',
    exits: 'Can I at least die sitting down?',
  }),
  Mae: part('Keeps every cloak whose owner fails to return.', 'A terrible battle. A splendid wardrobe.'),
  Cal: part('Sells charms against sudden misfortune.', 'Try this one. Never mind the dent.', {
    move: 'Two for a penny. Take both.',
    takes: 'Oh. You wore it backwards.',
    exits: 'The string broke.',
  }),
  Una: part('Leads pilgrims to a particularly holy brick.', 'There are three steps. Then a miracle.'),
  Port: part('A hussar on foot since a costly game of dice.', 'I still have the saddle. Double or quits?', {
    move: 'I can make the clopping noise.',
    takes: 'Did I win my horse back?',
    exits: 'There goes the saddle.',
  }),
  Julep: part('Shares a dancing master with the cavalry.', 'Chin up. Toes out. Look for the floor.', {
    move: 'Don’t look down. That’s what I did.',
  }),
  Agnes: part('Takes the juiciest sins on a preaching tour.', 'Travel broadens the scandal.'),
  Inky: part('Draws unflattering likenesses in holy books.', 'That’s no gargoyle. That’s the duke.'),
  Bolts: part('Inspects the hinges on the castle gates.', 'I know that squeak. It’s French.'),
  Fern: part('Checks seals. Has turned away two kings.', 'I need to see the wax, Your Majesty.', {
    takes: 'That’s not a seal. That’s a thumb.',
    exits: 'Fetch me my signet.',
  }),
  Sopra: part('Had the lutes tuned to her speaking voice.', 'Pluck when I nod. I do nod a lot.'),
  Oswald: part('Declares a feast whenever the news is bad.', 'Did I hear “invasion”? Stuff a duck.', {
    takes: 'Serve the small pies first.',
    exits: 'Someone carve in my place.',
  }),

  // Board B. The traveling fair follows the front line.
  Tess: part('Growing a hedge to keep the court out.', 'The plan depends on a wet summer.'),
  Dom: part('Reads royal decrees down to the last curl.', 'The tiny flourish there means no pay.'),
  Ivy: part('Sells chips off the king’s new statue.', 'A penny buys a noble bit of ear.'),
  Zed: part('On night watch until somebody finds a moon.', 'Wake me when the rooster shuts up.'),
  Jo: part('Bills the king for wear on the boots.', 'Two heels for me. Four for the mule.', {
    move: 'Another hole in the royal purse.',
    takes: 'I’ll take those boots.',
    exits: 'Bury me at his expense.',
  }),
  Max: part('Raffles off the last place at the feast.', 'One lucky winner will sit on the duke.'),
  Paz: part('Carries urgent messages by reluctant pigeon.', 'If it’s urgent, you’ll need peas.'),
  Gail: part('Keeps the royal banners fluttering by hand.', 'Speak quickly. I’m getting a stitch.'),
  Perry: part('Pops a cork every time the trumpets sound.', 'Did you hear a trumpet? Close enough.'),
  Cider: part('Gets the whole tavern up for the last jig.', 'I’ll show you the steps. Both of them.'),
  Vesper: part('Trains a choir to sing the news by dusk.', 'Can anyone here rhyme with “treason”?'),
  Quill: part('Catalogues every confession by candlelight.', 'The duke alone has cost us six candles.'),
  Moss: part('Named keeper of a crumbling ancestral ruin.', 'We used to have another floor up here.', {
    move: 'We’ll say a prayer for that stair.',
    exits: 'Save the ancient bits!',
  }),
  Lena: part('Sells passage on a sluggish drawbridge.', 'I can put you down for halfway up.'),
  Taffeta: part('Orders the moon to light every entrance.', 'Wax a little faster, dear.'),
  Albie: part('Counts the tassels on each royal cushion.', 'We can feel a pea. Possibly a baron.'),

  Rob: part('Sells courage by the spoonful at the fair.', 'If it works, you owe me a spoon.', {
    takes: 'That’s a spoon I recognize.',
    move: 'Courage! Fresh this morning!',
  }),
  Flo: part('Hired to keep order at the cabbage fair.', 'That’s a very good turnip. Get it out.', {
    move: 'One peasant at a time!',
  }),
  Ted: part('A court poet with a very nervous patron.', 'Throne. Alone. Oh, he won’t like that.'),
  Nan: part('Gives cart rides for a penny a bump.', 'Sit over the wheel. It’s cheaper.', {
    move: 'Next stop, the last stop.',
    takes: 'Mind the wheel.',
    exits: 'I knew that wheel would go.',
  }),
  Val: part('Hopes to own a dry piece of land one day.', 'This bit’s practically solid.'),
  Ace: part('Calls the other squires a personal retinue.', 'No, they’re just shy around strangers.', {
    move: 'Make way for the head squire.',
  }),
  Hal: part('Made one biscuit last through three sieges.', 'I take a little off with a file.'),
  Fay: part('Court painter. Draws the horses first.', 'People keep leaving halfway through.', {
    move: 'Turn a little. Face the sun.',
    takes: 'I hadn’t done the ears yet!',
    exits: 'Try not to smudge me.',
  }),
  Pedro: part('Pays the minstrels in windfall apples.', 'Another tune? Let me shake the tree.'),
  Dolly: part('Keeps mistaking the echo for a drinking pal.', 'Whoever’s in the well, this one’s on me.'),
  Pearl: part('Can hear a secret through six feet of stone.', 'Someone in the cellar just said “oops.”'),
  Clem: part('Has the whole village under a vow of silence.', 'We’ll all whisper on three.'),
  Vic: part('Works the hoist that brings up the king.', 'One sack of grain or a single duke.', {
    move: 'Up a bit. Easy now.',
  }),
  Soot: part('Hopes the chimney can be swept from below.', 'Another stick. A longer one.'),
  Encore: part('Bows till someone hands over a bouquet.', 'A single cabbage will do.'),
  Hector: part('Needs a fanfare for every little twinge.', 'Leave out the drums. It’s just a toe.'),
}
