/* The story: heroes, scenes and endings. Plain data, read by game.js.
   A choice either happens (go) or is rolled (k = skill, d = target number, win / lose).
   Effects (f): fat, food, rope change the trackers; eat = a night's meal; set = remember something. */

const HEROES = {
  adrien: {
    name: "Adrien", role: "Arcane Trickster", img: "img/adrien.jpg",
    line: "Duellist, dropout of the Academy, and for once in his life quite certain he is on the right path.",
    skill: { nimble: 6, strong: 0, wits: 4, heart: 3 },
    power: "Mage Hand", uses: 2,
    powerText: "Before a roll, call an unseen hand to help: roll two dice and keep the better."
  },
  beaumont: {
    name: "Beaumont", role: "Paladin and bard", img: "img/beaumont.jpg",
    line: "Monty to his friends. A knight who has begun to fear death, and goes first anyway.",
    skill: { nimble: 0, strong: 3, wits: 2, heart: 6 },
    power: "Lay on Hands", uses: 2,
    powerText: "At any choice, take 2 fatigue away."
  },
  tete: {
    name: "Tête", role: "Battle Master", img: "img/tete.jpg",
    line: "A general without his troops. He counts the rope, counts the food, and worries about home.",
    skill: { nimble: 2, strong: 6, wits: 3, heart: 2 },
    power: "Superiority die", uses: 2,
    powerText: "After a failed roll, add a d8 to it."
  }
};

const SKILLS = { nimble: "Nimble", strong: "Strong", wits: "Wits", heart: "Heart" };

const FATIGUE = ["Fresh", "Stiff", "Footsore", "Chilled", "Aching", "Shaking", "Crawling", "Spent"];

const by = (S, o) => o[S.hero] || o.other || "";

const SCENES = [
  {
    id: "labyrinth", place: "Under the cathedral", alt: 180, short: "Augustine",
    title: "Something wet and furry",
    text: S => [
      "The diary is under your cloak. A thousand years old, and it weighs less than a wedge of brie.",
      "Glires the Seventh gave up a crown to be a monk, gave up being a monk to climb a mountain, and on the last page he saw a black, sharp piece of sky on the highest peak there is. The Bishop kept that page in a maze, and put something in the maze to mind it.",
      "You can smell it now. Hooves on flagstones, two aisles over. The mousotaur has your scent as well. " +
      by(S, {
        adrien: "Behind you, Beaumont is trying to breathe quietly in full plate, which is like trying to fold a kitchen.",
        beaumont: "There is evil in it. You feel it the way you feel a draught. Beside you, Adrien is already looking for the door.",
        tete: "Long aisles, tight corners, a big animal that likes to charge. You have seen worse ground. Not often."
      })
    ],
    choices: [
      { t: "Slip down the side aisles, one shelf at a time", k: "nimble", d: 14,
        win: { x: "Shelf, shadow, shelf. The great horned head swings past so close that its breath stirs your whiskers. Behind a rack of heresies you find thieves’ marks scratched low on the wall, and a tunnel that comes up by the North Gate." },
        lose: { x: "A single scroll rolls off a shelf, takes its time, and lands. The halberd arrives before the echo does. You get out by the thieves’ tunnel with your lives, the diary, and a great many bruises.", f: { fat: 2 } } },
      { t: "Heave a bookcase down across the aisle", k: "strong", d: 14,
        win: { x: "Four hundred years of parish accounts go over like a cliff. By the time the mousotaur has dug itself out from under the tithes, you are in the thieves’ tunnel and running for the North Gate." },
        lose: { x: "The bookcase sways, considers, and falls the wrong way. You hold it up just long enough for the others to scramble through, and you feel it in your shoulders all the way to the North Gate.", f: { fat: 2 } } },
      { t: "Talk to the prisoners in the cells: they may know a way", k: "heart", d: 13,
        win: { x: "Gaspar and Antoine, two monks jailed for being drunk in charge of a manuscript, know a tunnel. They also know a song about it. You free the lot of them, wild mice and all, and Meadow presses a parcel of food on you by way of thanks.", f: { food: 1 } },
        lose: { x: "Everyone talks at once. So, presently, does the mousotaur. You free the lot of them and run, carrying the smallest under one arm, and nobody stops until the river.", f: { fat: 1 } } },
      { t: "Trip it with a hand that isn’t there", only: "adrien", k: "wits", d: 12,
        win: { x: "A lace of old rope, a table leg, a small unseen tug. The mousotaur goes past you horizontally. “After you,” you say to the others, and bow them into the thieves’ tunnel.", f: { fat: -1 } },
        lose: { x: "The rope holds. The table does not. A good deal of the furniture comes with it, and some of the furniture finds you.", f: { fat: 1 } } }
    ]
  },
  {
    id: "village", place: "The wild mouse village", alt: 1400, short: "Village",
    title: "What to carry",
    text: S => [
      "Days later and a world away, sixty wild mice live in a fold of the mountains that no map in Augustine admits to. They fought beside you in the caves. They have not forgotten it, and they have not forgotten little Sprout either; there is a cup set out for him.",
      "Gnash, who was a monk once, lays out pitons on a blanket. “Glires found something up there. I looked for it for years. You have his map, so you have no excuse.” Nibs throws a pine cone at your head, for old times’ sake.",
      by(S, {
        adrien: "You told the others the truth here, about the Count and the spying. It was harder than the mousotaur. Nobody has stopped walking beside you.",
        beaumont: "You leave Roachinante in the paddock with a rotten apple and your lance. The cockroach has never looked happier. You have rarely looked less like a knight.",
        tete: "Somewhere below, your soldiers are drilling without you, and the Bishop is counting days. You check every buckle twice, because the buckles are something you can do."
      }),
      "Then the old question: every ounce you carry is food for later, or weight for now."
    ],
    choices: [
      { t: "Pack heavy: food for a long road", go: { x: "The straps creak. So do you. But nobody ever sat down in the snow and wished for less cheese.", f: { food: 2, fat: 1 } } },
      { t: "Pack light and move fast", go: { x: "You leave a week of dinners on the blanket and walk out feeling as if someone has cut a string. The wild mice wave until you are out of sight. They look worried.", f: { fat: -1 } } },
      { t: "Ask for the best rope they have", go: { x: "Barley brings it out like a family heirloom: new hemp, waxed twice, smelling of pine. “Pad the edges,” Barley says. “Rope forgives nothing sharp.”", f: { rope: 1 } } },
      { t: "Call the village together for a song first", only: "beaumont", k: "heart", d: 12,
        win: { x: "You give them the one about the Bishop and his chums, the Regnum’s biggest bum. It has eleven verses by the time they have finished with it. You set out laughing, with somebody’s supper in your pack.", f: { food: 1, fat: -1 } },
        lose: { x: "Your voice splits on the high note, and a baby starts to cry. They clap anyway, which is worse." } }
    ]
  },
  {
    id: "lake", place: "The lake", alt: 2600, short: "Lake",
    title: "Three boats and a snowstorm",
    text: S => [
      "The lake lies in a bowl between three ridges, seven hundred metres of cold water under the black tooth of Rook Peak. You sleep beneath a rock ledge. In the morning you cannot see the lake at all. It is snowing sideways.",
      by(S, {
        adrien: "You jumped in yesterday. Nobody asked you to. It was magnificent and you still cannot feel your tail.",
        beaumont: "You hide your shield at the back of the cave with a note: Hands off, this belongs to Monty. There is a postscript about the Bishop. It is not a prayer.",
        tete: "Adrien jumped in yesterday, for no military reason whatever. You are still thinking about it."
      }),
      "On the shingle sit three little fishing boats, upside down, wearing hats of snow."
    ],
    choices: [
      { t: "Take a boat and row straight into it", k: "strong", d: 14,
        win: { x: "Three hours, six blisters, and one short argument about which way is north. Then the far shore bumps gently against the bow, as if it had been waiting.", f: { eat: 1 } },
        lose: { x: "The wind takes the bow and spins you like a leaf in a bucket. You reach the far side by accident, soaked to the fur.", f: { eat: 1, fat: 2 } } },
      { t: "Steer by the sound of the waterfalls", k: "wits", d: 14,
        win: { x: "You close your eyes, since they are no use, and turn your ears instead. The big fall to the left, the thin one ahead. You land within a stone’s throw of the path and pretend you expected to.", f: { eat: 1 } },
        lose: { x: "Every waterfall in a snowstorm sounds like the same waterfall. You row a long, thoughtful circle before you find the shore.", f: { eat: 1, fat: 1 } } },
      { t: "Walk round by the shore. Longer, but dry", go: { x: "No heroics, no boats, and a whole extra day of wet stones. You eat the time in oatcakes.", f: { eat: 1, food: -1 } } },
      { t: "Take the oars yourself and call the stroke", only: "tete", k: "strong", d: 11,
        win: { x: "“In. Out. In. Adrien, that is not rowing, that is waving.” For three hours you have a crew again. It is a small one. You would not swap it.", f: { eat: 1, fat: -1 } },
        lose: { x: "An oar snaps like a breadstick. You finish the crossing with half of it, and do not wish to discuss it.", f: { eat: 1, fat: 1 } } }
    ]
  },
  {
    id: "chimney", place: "Glires’s chimney", alt: 3300, short: "Chimney",
    title: "A small crown and a G",
    text: S => [
      "The valley closes until there is nowhere to go but up: a cleft in the cliff, narrow as a church pew and as tall as a church. Old iron pitons climb it in a line, furred with rust.",
      "You rub one with your thumb. Beneath the rust there is a stamp, a small crown and the letter G. He hammered this in himself. The mad king, the blind monk, the one in all the statues. He stood exactly here, with cold paws, and thought: well, up, then.",
      "The rope comes out. Somebody has to lead."
    ],
    choices: [
      { t: "Lead it on fingertips, clipping his old iron", k: "nimble", d: 15,
        win: { x: "Paw, paw, tail for balance. Halfway up, you notice you are enjoying yourself. The top arrives almost too soon." },
        lose: { x: "A hold comes off in your paw. The rope catches you, but it catches over the sharp lip, and you hear it complain.", f: { rope: -1, fat: 1 } } },
      { t: "Wedge back and boots, and shove", k: "strong", d: 14,
        win: { x: "It is not climbing so much as arguing with the walls. You win the argument, one shoulder at a time." },
        lose: { x: "You stick. It takes twenty minutes, some goose fat, and the last of your dignity to get you out of the top.", f: { fat: 2 } } },
      { t: "Leave it, and take the long gully round", go: { x: "Half a day of loose stones that slide back one step for every two. Goats watch from above, chewing, like a jury.", f: { food: -1, fat: 1 } } },
      { t: "Drink the iron potion", only: "adrien", go: { x: "It tastes of nails. Then your paws begin to hum, and the old pitons hum back. You go up the chimney like a brooch up a lodestone, fifty feet without a slip, and drop the rope down to the others. “Borrowed it from the Academy,” you call. “In a sense.”", f: { fat: -1 } } }
    ]
  },
  {
    id: "rook", place: "Rook Peak", alt: 4000, short: "Rook Peak",
    title: "Supper with Gabriel",
    text: S => [
      "From the top of Rook Peak you can cover the city of Augustine with one paw. Behind you is everyone you have ever known. Ahead there is a green coin of meadow, then snow, then Stormy’s Peak, and on its shoulder the black shard. The clouds go round it.",
      "And here, where nobody lives, is a stone hut with a lit window. Three bowls are already on the table. “There you are,” says the cook. He has freckles, a scout’s neckerchief, and the most cheerful face you have ever seen above four thousand metres. “I’m Gabriel. Do you like fondue?”",
      "He teaches you a knot. He asks small questions about the climb and listens to every answer. Then he gives each of you one thing to carry: " + by(S, {
        adrien: "a needle for you, a figurine for Tête, a scroll for Beaumont",
        beaumont: "a scroll for you, a needle for Adrien, a figurine for Tête",
        tete: "a figurine for you, a needle for Adrien, a scroll for Beaumont"
      }) + ". He does not say what you ought to do with them. He just smiles."
    ],
    after: { knot: 1 },
    choices: [
      { t: "Eat until you cannot move, then sleep", go: { x: "Fondue, then more fondue. You sleep as you have not slept since you were small, and in the morning there is coffee, and a parcel of honey oatcakes tied with string.", f: { fat: -3, food: 2 } } },
      { t: "Wash the bowls and sit up talking", go: { x: "You dry while he washes. You tell him the thing you have not told the others, and he does not make it smaller or larger than it is. You sleep less, and wake lighter. The parcel of oatcakes on your pack is enormous.", f: { fat: -1, food: 3 } } },
      { t: "Ask him to look over the rope", go: { x: "He runs it through his paws by the fire, humming, and splices the worst of it so neatly that you cannot find the join. Then he feeds you twice.", f: { fat: -1, rope: 1, food: 1 } } }
    ]
  },
  {
    id: "meadow", place: "The Meadow", alt: 3400, short: "Meadow",
    title: "Goat drives a bargain",
    text: S => [
      "Six hundred metres of shale go down to the only green thing in the world. There is a pond, there are tents, and there is a tribe: Granite, Heather, Edelweiss, Goat, and their chief, a mouse with snow-white eyebrows. “Stormy,” she says. “Forty-seventh of her name.”",
      "The first Stormy loved a king who came up here with a notebook. They still tell it at supper, and they tell it better than the cathedral does.",
      "Goat, meanwhile, has seen the lute. Goat has never wanted anything so much. Goat puts down a pot of honey. Then three pairs of snow goggles, carved from bone. Then, after a pause, a cow horn. " +
      by(S, {
        beaumont: "It is your lute. Everyone looks at you.",
        adrien: "Beaumont holds the lute a little tighter, and looks at you for advice.",
        tete: "Beaumont holds the lute a little tighter, and looks to you, as people do."
      })
    ],
    choices: [
      { t: "Trade the lute for honey, goggles and horn", go: { x: "Goat plays one chord. It is the wrong chord. Goat weeps with joy. You leave with honey, three pairs of goggles, and a horn that sounds like a cow with a grievance.", f: { food: 1, set: { goggles: 1, horn: 1, honey: 1 } } } },
      { t: "Keep the lute. Ask for a place by the fire", go: { x: "You keep it, and you play it, and the whole tribe sings until the pond has stars in it. Goat sits very close and does not blink. In the morning there is a small pot of honey by the lute, with no note.", f: { fat: -2, set: { lute: 1, honey: 1 } } } },
      { t: "Haggle: the honey and goggles, for a day’s lessons", k: "heart", d: 16,
        win: { x: "By sunset Goat can play three notes in the right order, which is two more than most courtiers. You leave with the goggles, the honey, and the lute.", f: { fat: -1, set: { lute: 1, goggles: 1, honey: 1 } } },
        lose: { x: "Goat considers this, and is insulted. It takes Stormy an hour and most of your oatcakes to mend things. You keep the lute. You do get the honey.", f: { food: -1, set: { lute: 1, honey: 1 } } } }
    ]
  },
  {
    id: "camp", place: "Base Camp", alt: 4800, short: "Base Camp",
    title: "Voices",
    text: S => [
      "Your tent stands on a rock outcrop with nothing round it but dark. It is too cold to talk, so naturally you talk.",
      by(S, {
        adrien: "“Do gods pee?” you say. “Don’t you know,” says Beaumont, “when it rains?” Tête does not laugh for nearly a full second.",
        beaumont: "“Do gods pee?” says Adrien. “Don’t you know,” you say, “when it rains?” Tête does not laugh for nearly a full second.",
        tete: "“Do gods pee?” says Adrien. “Don’t you know,” says Beaumont, “when it rains?” You manage not to laugh for nearly a full second."
      }),
      "Then you all hear it. No horns, no abbey, no monk with a slate to write it down. Voices, up in the sky, enormous and easy, the way people talk in the next room. They are talking about three small mice, and how far they have come from the valley. They are talking about you.",
      by(S, {
        adrien: "You believe in them now. That is the odd part. You believe in them completely, and you have never been so angry with anyone.",
        beaumont: "All your life you have felt watched over. Tonight, for the first time, you only feel watched.",
        tete: "You have never had much use for gods. They were flags and ceilings. This is too large, and it knows where your tent is."
      })
    ],
    choices: [
      { t: "Stand up and shout back", k: "heart", d: 15,
        win: { x: "You tell the sky exactly what you think of it. The voices do not stop. But your heart does something it has not done for days, and warmth goes right down to your boots.", f: { eat: 1, fat: -1 } },
        lose: { x: "The wind takes your words before you have finished them. The voices do not so much as pause. You sit up in the cold a long while afterwards.", f: { eat: 1, fat: 1 } } },
      { t: "Keep watch, and listen to the ice instead", k: "wits", d: 14,
        win: { x: "Under the voices there is another sound: a drumming, far off, that stops whenever the wind does. Something lives on the frozen falls. By dawn you know its rhythm.", f: { eat: 1, set: { heard: 1 } } },
        lose: { x: "You listen so hard that you hear everything, and learn nothing. Dawn finds you with frost on your eyelashes.", f: { eat: 1, fat: 1 } } },
      { t: "Stuff your ears with wool and sleep", go: { x: "You fall asleep to the muffled opinions of the heavens. They are still talking in the morning. It is astonishing what you can get used to.", f: { eat: 1, fat: -1 } } },
      { t: "Play them something", only: "beaumont", need: "lute", go: { x: "You play the oldest hymn you know, and halfway through you change the words. You will have to ask forgiveness for some of them, if you can find anyone to ask. The others hum along. Nobody feels cold.", f: { eat: 1, fat: -2 } } }
    ]
  },
  {
    id: "bridge", night: true, place: "The frozen waterfall", alt: 5200, short: "Ice bridge",
    title: "The frost weasel",
    text: S => [
      "There is one way over the gorge. A waterfall froze here in the middle of falling, and it has hung there ever since, a white bridge with blue shadows in it and a very long way down on either side.",
      S.set.goggles ? "The sun comes up like a slap. With Goat’s goggles on, you see the gorge in two neat slits. You also see the pawprints." :
        "The sun comes up like a slap. You squint through your scarf at a world of pure white, and almost miss the pawprints.",
      (S.set.heard ? "You know that drumming. It stops when you stop. " : "Something drums on the ice, and stops when you stop. ") +
      "Then the far end of the bridge stands up. It is long and thin, with ribs like a basket and frost on its fur, and it is looking at your packs. It is not wicked. It is just very, very hungry."
    ],
    bonus: S => (S.set.goggles ? 1 : 0) + (S.set.heard ? 2 : 0),
    bonusText: S => [S.set.goggles && "goggles", S.set.heard && "you know its rhythm"].filter(Boolean).join(", "),
    choices: [
      { t: "Meet it in the middle and hold the line", k: "strong", d: 16,
        win: { x: "You stand there like a door that will not open. It bites, it claws, it breathes winter in your face, and at last it decides that there must be easier dinners. It goes away up the ice, shrieking." },
        lose: { x: "It gets its teeth into the rope and drags all three of you towards the edge. By the time it lets go, you have lost skin, breath and a good length of hemp.", f: { fat: 2, rope: -1 } } },
      { t: "Dance round it while the others cross", k: "nimble", d: 15,
        win: { x: "It lunges left and you are right. It lunges right and you are behind it, giving it advice. When the others are over, you follow at a run, with its teeth closing on the place where your tail has just been." },
        lose: { x: "It lunges left. So, unfortunately, do you. The others haul you the last ten metres on your stomach, with the rope sawing on the ice.", f: { fat: 1, rope: -1 } } },
      { t: "Throw it some supper", go: { x: "An oatcake lands on the ice. The weasel looks at it. It looks at you. You throw another. It lies down with both of them between its paws like a dog on a hearth, and lets three mice walk past on tiptoe.", f: { food: -2 } }, needFood: 2 },
      { t: "Blow the cow horn", need: "horn", k: "heart", d: 12,
        win: { x: S => "The note is indescribable. Snow slides off distant mountains. The weasel leaves, at speed, with its ears flat. " + by(S, {
          beaumont: "“Let it go,” you say. There is a silence. “Let it go,” you say again, more quietly, pleased with yourself.",
          other: "“Let it go,” says Beaumont. There is a silence. “Let it go,” he says again, more quietly, pleased with himself."
        }) },
        lose: { x: "The horn has frozen. It makes a small wet noise. The weasel is not impressed, and says so with its claws.", f: { fat: 2 } } },
      { t: "Know your enemy: watch it before you move", only: "tete", k: "wits", d: 13,
        win: { x: "It favours the left forepaw. It guards that hollow in the ice. There are kits in there. You lead the others round by the right-hand edge, slowly, weapons down. She watches you the whole way, and lets you go.", f: { fat: -1 } },
        lose: { x: "You take one heartbeat too long over it. She does not.", f: { fat: 2 } } }
    ]
  },
  {
    id: "shardslow", place: "Foot of the Whispering Shards", alt: 5500, short: "Shards",
    title: "Two in the morning",
    text: S => [
      "The stars look pinned on. Your breath freezes to your whiskers. Above the tent stands a cliff of splintered rock, three rope-lengths high, and when the wind finds it, it whispers.",
      "It does not say words. It only sounds as if it is about to. At more than an arm’s length you cannot hear one another at all, so " + by(S, {
        adrien: "you teach the others hand signs, the sort that thieves use. Tête learns “stop”. Beaumont learns one that he should not have been taught.",
        beaumont: "Adrien teaches you hand signs, the sort that thieves use. Tête learns “stop”. You learn one that turns out to be extremely rude.",
        tete: "Adrien teaches you hand signs, the sort that thieves use. You learn “stop”. Beaumont learns one that he should not have been taught."
      }),
      by(S, {
        adrien: "Your body is older than you had supposed. Your mind is quite clear. You have been a pawn on a great many boards, and not one of them was this high.",
        beaumont: "You started this road with a straight back. You are not sure when you lost it. You used to know what happens when a knight dies: he becomes a star. You look up at them now, and wonder.",
        tete: "You wish you had accepted that massage in the village. You think of your soldiers, asleep in rows. Then you check the knots."
      })
    ],
    choices: [
      { t: "Travel light: leave food at the bottom", needFood: 1, go: { x: "You set the parcel down on a flat stone. Snow begins to fall on it, lightly, as though tucking it in. The first pitch goes by like a ladder.", f: { food: -1, fat: -1 } } },
      { t: "Climb with everything, steady and slow", k: "strong", d: 15,
        win: { x: "Paw over paw, with your whole house on your back. By first light you are one pitch up and still have your breakfast." },
        lose: { x: "The pack wants to go down. For three long hours, the pack has a point.", f: { fat: 2 } } },
      { t: "Find the line by lantern, reading the rock", k: "wits", d: 15,
        win: { x: "There: a seam of darker stone, a ledge, a chimney, a ledge. And, just where you would have put one, a rusty piton with a small crown. You touch it as you go by." },
        lose: { x: "The seam ends in the middle of nothing. Coming back down to the last good ledge costs you an hour, and costs the rope a few strands.", f: { fat: 1, rope: -1 } } },
      { t: "Name every hold after a cheese", only: "beaumont", k: "heart", d: 13,
        win: { x: "“Brie. Solid. Emmental. Full of holes, avoid. Ah! A fine Gruyère.” Nobody can hear you. You can hear you. It gets you to the ledge.", f: { fat: -1 } },
        lose: { x: "You run out of cheeses with nine metres to go.", f: { fat: 1 } } }
    ]
  },
  {
    id: "shardshigh", place: "The Whispering Shards", alt: 5700, short: "Shards top",
    title: "One piton",
    text: S => [
      "The last pitch leans out over everything. The gale has got hold of the rope and is playing it like a string. All three of you hang on the same line, and the same line hangs on one piton.",
      "You feel it before you see it. A small, gritty movement. The piton is coming out.",
      S.rope <= 1 ? "And the rope is down to its last good strand. You can see it turning." : "The rope is holding. For now it is the only thing that is."
    ],
    choices: [
      { t: "Hold everyone, until they find their feet", k: "strong", d: 16,
        win: { x: "You are not strong enough for this. You do it anyway. One of them finds a ledge, then the other, and the weight goes off your arms like a door swinging open." },
        lose: { x: "You hold for as long as you can, and then a moment longer. You all slide, and bounce, and stop. The rope has paid for it, and so have you.", f: { fat: 2, rope: -1 } } },
      { t: "Climb past it and hammer in another", k: "nimble", d: 16,
        win: { x: "One paw, one boot, one breath, and a piton in your teeth. Three blows and it rings true. You leave the old one where it is, in the middle of the face, for whoever comes next." },
        lose: { x: "The hammer slips and goes down into the dark. You never hear it land. You finish the pitch with your bare paws and a rope you no longer look at.", f: { fat: 1, rope: -1 } } },
      { t: "Cut the food bags loose", needFood: 2, go: { x: "Straps, knife, gone. Your suppers turn over and over in the starlight. The line goes slack and the piton stays put. You climb the rest with empty stomachs and light shoulders.", f: { food: -2, fat: 1 } } },
      { t: "Set the unseen hand on the piton, and climb", only: "adrien", k: "wits", d: 14,
        win: { x: "Nobody has ever asked a Mage Hand to hold three mice. It cannot. But it can hold one small piece of iron still, for as long as you do not think about anything else at all. You think about nothing else at all.", f: { fat: -1 } },
        lose: { x: "You think about something else. Only for an instant.", f: { fat: 2 } } }
    ]
  },
  {
    id: "fork", place: "Above the Shards", alt: 5800, short: "The edge",
    title: "The edge, or the candle stubs",
    text: S => [
      "The top of the Shards is a place to lie on your face. You all do.",
      "When you can stand, you see the ridge. It is two feet wide, black rock and blue ice, straight as a blade, with a drop on both sides that has weather in it. It goes directly to the shard.",
      "To the left, out of the wind, something small catches the torchlight. It is a stub of candle, set in a niche. A hundred paces on there is another. Somebody has cut steps between them, very old and very neat, for feet a good deal larger than yours."
    ],
    choices: [
      { t: "Walk the edge, upright and quick", k: "nimble", d: 17,
        win: { x: "You do not look left. You do not look right. You look at the place where you are about to put your foot, two hundred times, and then there is rock on both sides of you and you may breathe." },
        lose: { x: "The gust comes from nowhere. For one moment you are off the mountain altogether, and there is only the rope, going tight across the ice.", f: { fat: 2, rope: -1 } } },
      { t: "Straddle it, and shuffle along like a child on a log", k: "strong", d: 14,
        win: { x: "It is slow. It is cold in places you do not wish to describe. It is not how they will carve it on the statue. It works." },
        lose: { x: "Halfway along, your legs stop taking orders. The others talk you across, one paw’s width at a time.", f: { fat: 2 } } },
      { t: "Follow the candles", go: { x: "Four hours of steps and ledges, always on the side away from the wind. Whoever made this was afraid of the cold. You finish the last crumbs of breakfast by the light of someone else’s candle.", f: { food: -1 } } }
    ]
  },
  {
    id: "cave", place: "Tallow’s cave", alt: 5850, short: "Tallow",
    title: "The Old One",
    text: S => [
      "The wind stops. There is a cave, and it is warm, and it smells of smoke and candle fat and long years. Every wall is covered in charcoal: drawings over drawings, some gone brown with age, and a small crown with a G in the corner of the oldest.",
      "An old rat is sitting in a blanket of knotted fur. He is thin, and the tip of his tail is red with cold. “Come in, come in. Mind the, the. The thing you step on. Floor.” He rubs his nose. “Tallow. I do not get visitors. I am out of practice at words.”",
      "On the wall behind him three small mice climb a slope, roped together. They have been drawn again and again. None of the faces is finished.",
      "He sniffs. He tries very hard to look as if he had not."
    ],
    choices: [
      { t: "Give him the honey", need: "honey", go: { x: "He holds the pot in both paws. He eats one lick of it with his eyes shut, and for a while he is not old. Then he gets up, tucks his own blanket round the three of you, and will not hear a word about it. You sleep warm. When you wake he has drawn on the wall again. This time the faces are finished.", f: { fat: -2, set: { gave: 1 } } } },
      { t: "Share what is left in the packs", needFood: 1, go: { x: "It is not much of a supper for four. He eats his share crumb by crumb and tells you about the ledges, and the drawings, and how quiet it is. Nobody mentions the morning.", f: { food: -1, fat: -2, set: { gave: 1 } } } },
      { t: "Ask him about the drawings", k: "wits", d: 14,
        win: { x: "“The first were here before me. Glires. I never met him. I have been reading his paw for a long time.” He touches the three climbers. “He could not remember the faces. Only that there were always three.” He looks from one of you to the next, and quickly away.", f: { fat: -1 } },
        lose: { x: "He begins to answer. You watch the word leave him; he reaches after it, and it is gone. “I am sorry,” he says. You wish that you had not asked.", f: {} } },
      { t: "Thank him, and do not sit down", go: { x: "If you sit, you will not get up again. He seems to understand. “They always go,” he tells the wall." , f: { fat: 1 } } }
    ]
  },
  {
    id: "crack", place: "The Crack", alt: 5900, short: "The Crack",
    title: "The end of the map",
    text: S => [
      "From the valley it was a black shard in the sky. From the glacier it was a splinter. Now you are standing in front of it, and it is a gap, tall and thin and dark, and its sides are not stone. They are wood. Old, dark, splintered wood, at the top of the highest mountain in the world.",
      "Air comes out of it. It is warm.",
      "Glires’s map stops here. There is a small crown in the corner, and after that there is only paper.",
      by(S, {
        adrien: "Your whole life has been other people’s games. You look at the gap, and it looks like a move that nobody has thought of. Tête is counting heads. Beaumont is shivering, and furious, and has not taken a single step back.",
        beaumont: "You are wet, and weak, and shaking, and there is a grim, bright anger in you where the hymns used to be. You are afraid. You notice that it makes no difference to your feet.",
        tete: "You are worn out. You are worried about the Bishop, and the barracks, and the days. And under all of that, to your great annoyance, you are excited."
      })
    ],
    choices: [
      { t: "Go first, alone", end: "first" },
      { t: "Tie in, all three, and go together", end: "together" },
      { t: "Turn round. Somebody has to tell the valley", end: "home" }
    ]
  }
];

const ENDINGS = {
  first: {
    title: "One small mouse", good: true,
    text: S => [
      "“Wait here,” you say, and they both start to argue, so you go before they have finished.",
      "The wood is smooth where it isn’t splinters. It closes round your shoulders. Behind you someone is calling your name, and you find you can tell from the voice exactly how the face looks.",
      "You put your paw out into the dark, and lean."
    ]
  },
  together: {
    title: "Always three", good: true,
    text: S => [
      by(S, {
        adrien: "Tête ties the knots. You check them. Beaumont checks them again and pretends that he is not.",
        beaumont: "Tête ties the knots. Adrien checks them. You check them again, and pretend that you are not.",
        tete: "You tie the knots. Adrien checks them. Beaumont checks them again and pretends that he is not."
      }) + " It is the knot that Gabriel taught you.",
      S.set.gave ? "Far down the ridge a candle has been set in the mouth of a cave. Someone is standing beside it, wrapped in a blanket, waving with the wrong paw." :
        "You look back once. The whole world is down there: a lake like a dropped coin, a thread of smoke from the abbey, a smudge that is home.",
      "“Together, then,” somebody says. It does not matter who. The rope goes tight, and then all three of you take one step."
    ]
  },
  home: {
    title: "The long way down", good: true,
    text: S => [
      "It is the hardest thing you have done on this mountain, and you do it with your back to it.",
      "You have the diary and the map. You have seen what is at the end of it, and nobody can say now that Glires was mad. In the valley there is a Bishop counting days, and a great many mice who have only ever been told one story.",
      "At the first bend you look round. It is still there. It will be there tomorrow. You go down to fetch some more rope, and rather more friends."
    ]
  },
  fatigue: {
    title: "Asleep in the snow", good: false,
    text: S => [
      "You sit down for a moment. Only a moment. The snow is much warmer than anyone ever told you.",
      by(S, {
        adrien: "Tête picks you up without a word and puts you over his shoulder like a rolled tent. Beaumont walks behind, holding your hat.",
        beaumont: "“Up, Monty,” someone is saying, a long way off. Then Tête has your shoulders, and Adrien has your boots, and they are arguing about your armour.",
        tete: "It takes the two of them an hour to move you ten metres. Adrien swears at you in three languages. Beaumont prays, to nobody in particular."
      }),
      "You wake days later in a warm tent, with soup. The mountain is still there in the doorway, looking as if nothing had happened. You will try again when you can feel your feet."
    ]
  },
  rope: {
    title: "The last strand", good: false,
    text: S => [
      "It does not snap, in the end. It sighs. The last strand unwinds itself, quite gently, and then there is no weight on your paws at all.",
      "You fall for long enough to think of several things you meant to say. Then you arrive in a snowdrift the size of a chapel. A moment later the others arrive in it too.",
      "Nobody is dead. Everybody is upside down. The way up needs a rope, and you have three short pieces and a story. You start down to find a better one."
    ]
  },
  hunger: {
    title: "Empty packs", good: false,
    text: S => [
      "You turn out the last pack over the snow, and shake it. One crumb. You look at the crumb for a while. " + by(S, { tete: "Then you cut it in three.", other: "Then Tête cuts it in three." }),
      "A mouse can climb frightened, and a mouse can climb tired, but nobody climbs for long on a third of a crumb. You turn round while you still can.",
      "Somewhere below there is a hut with a lit window, and a cook who will not say “I told you so”. He will say, “There you are. Do you like fondue?”"
    ]
  }
};

if (typeof module !== "undefined") module.exports = { HEROES, SCENES, ENDINGS, SKILLS, FATIGUE };
