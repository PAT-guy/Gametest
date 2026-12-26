// ================= Humour de situation =================
// Règle de ton : les animaux restent crédibles et ne plaisantent jamais. Ce sont les humains qui réagissent mal.
// Les habitants ne meurent pas : au pire, ils tombent et s'en plaignent.
const AMIS = {
  aucun: { nom: "Go alone", desc: "Nobody. Silence, the forest, and the radio that never shuts up." },
  guylain: { nom: 'Guylain', desc: "Tracks your game, whispers species names and their weak spot, carries a whole animal for you, and fires in the air when a beast charges you (every 90 seconds). Look at him and talk to him: he tells you where to go." },
  damien: { nom: 'Damien', desc: "His coffee grounds cover part of your scent as long as he's near you." },
  jonah: { nom: 'Jonah', desc: "Once per outing, throws his lunch to the animals attacking you." },
  paulin: { nom: 'Paulin', desc: "Once per outing, scares off small predators with his sabre." },
  lucas: { nom: 'Lucas', desc: "Says little. Tells you where the animal starting to notice you is." },
};
REG0.ami = 'guylain'; if (!AMIS[REG.ami]) REG.ami = 'guylain';

// ---- Parole : une bulle si la personne est visible, la radio sinon ----
function dit(k, txt, t = 3.6) {
  const g = CH.gens.find(g => g.k === k); if (g && Math.hypot(g.x - CH.h.x, g.z - CH.h.z) < (CH.ami && CH.ami.g === g ? 26 : 16) && !CH.carte) { const p = toScreen(g.x, g.m.position.y + 3, g.z); if (!p.hors && p.x > 30 && p.x < ov.width - 30) { CH.bulles = CH.bulles.filter(b => b.g !== g); t = clamp(1.8 + txt.length / 18, 2.4, 6); CH.bulles.push({ g, txt, t, t0: t }); parole(k, txt, g); return; } }
  if (DIT_SCENE) return; const ami = CH.ami && CH.ami.g === g; if (!ami && niveauInfos() < 2) return; parle(k, txt, Math.min(6, t + 1)); // un voisin hors de vue ne remplit pas l'écran
}
let DIT_SCENE = false;
function dessineBulles() {
  for (const b of CH.bulles) {
    const p = toScreen(b.g.x, b.g.m.position.y + (PERSOS[b.g.k].haut ? 3.2 : 2.9), b.g.z); if (p.hors) continue; const L = []; let l = ''; for (const m of b.txt.split(' ')) { if ((l + ' ' + m).length > 30) { L.push(l); l = m; } else l = l ? l + ' ' + m : m; } L.push(l);
    const E = OPT.txt, li = 11 * E; ox.font = police('bold 9px monospace'); const w = Math.max(...L.map(s => ox.measureText(s).width)) + 12, H = L.length * li + 17 * E, x = clamp(p.x - w / 2, 4, ov.width - w - 4), y = clamp(p.y - H - 4, 36 * E, ov.height - H - 40), q = clamp(p.x, x + 8, x + w - 8);
    ox.fillStyle = '#1a1c2c'; ox.fillRect(x - 1, y - 1, w + 2, H + 2); ox.fillStyle = '#fbf3d9'; ox.fillRect(x, y, w, H); ox.beginPath(); ox.moveTo(q - 4, y + H); ox.lineTo(q + 4, y + H); ox.lineTo(q, y + H + 6); ox.fill();
    ox.textAlign = 'left'; ox.fillStyle = '#8e2c25'; ox.fillText(PERSOS[b.g.k].nom.split(' ')[0], x + 6, y + li); ox.fillStyle = '#1a1c2c'; L.forEach((s, i) => ox.fillText(s, x + 6, y + li * 2 + 1 + i * li)); ox.textAlign = 'center';
  }
}

// ---- Réactions à ce que tu fais. Le compagnon parle en priorité, sinon la radio. ----
const REAC = {
  rate: [['jonah', "Sounds like the government answering a grant application. Lots of noise, nothing arrives."], ['guylain', "You aim the way the state runs a budget. Into the crowd, and on to the next one."], ['pib', "At this point it's not hunting. It's the town fireworks."], ['guylain', "The tree is dead. It had done nothing, but it's dead."], ['damien', "There's nothing wrong with the bullet. I made it."], ['jonah', "Want me to go over and ask them to hold still?"], ['paulin', "You shoot like a soldier in white armour."], ['lucas', "... Breathe."], ['adrien', "Every round is in the register. I say this without malice."], ['vauquelin', "You're teaching them what a rifle sounds like. How generous."], ['paulin', "The counter says you missed. I said nothing."]],
  loin: [['guylain', "Bwarhh! I hadn't even seen it, and I've got Trocmalin binoculars!"], ['guylain', "Nice shot. Now go and get it. That's when you regret it."], ['lucas', "... Not bad."], ['jonah', "At that distance, by the time you get there it'll be cold. I'm writing: carpaccio."], ['damien', "Slurp. Sorry. That was beautiful."]],
  tete: [['damien', "Right in the head. Where I'm from, in Douarnenez, we call that a discussion."], ['vauquelin', "And that's how you solve a social problem."], ['jonah', "Not the cheek! That's the best part!"], ['jonah', "Instant death. That's the nicest thing I'll say today."], ['paulin', "Clean. Almost elegant. I'm going to throw up."], ['guylain', "Sixty-eight million years of evolution, and a two-penny bullet. Bwarhh."], ['adrien', "One round, one animal. See, when you make an effort."]],
  compy: [['guylain', "Tough with the little ones! You should work for the tax office."], ['adrien', "A compsognathus. I'll file it under \"poultry\"."], ['jonah', "Three kilos with the bones. We'll fight over the wing it doesn't have."], ['guylain', "You killed the equivalent of a chicken. An angry one, granted."], ['pib', "It weighed less than your bullet, your rifle and your pride."], ['vauquelin', "Threat removed. I'll put it in the report. In small print."]],
  prise: [['guylain', "Right, barbecue time! I'll get the apron with the fake boobs! Bwarhh!"], ['adrien', "Declare it, or Vauquelin will invent a tax."], ['jonah', "I'll boil some water. Water, Adrien. Just water."], ['guylain', "Bwarhh! That won't fit in the Kurwa's boot. We'll force it."], ['lucas', "... It didn't suffer. I think."], ['pib', "Save me the liver. As a side dish. Don't tell Jonah."], ['damien', "I'll take the hide. With coffee grounds, you get aprons for life."], ['lucas', "... Stay with it a moment. We owe them at least that."]],
  dort: [['guylain', "Lying down, snoring, belly up. Give it a deckchair and it's me on a campsite."], ['jonah', "It's snoring. That's normal. If it stops snoring, run."], ['guylain', "It's asleep! Bwarhh. Think we can touch it? I touched it."], ['jonah', "I really want to draw a moustache on it."], ['paulin', "It looks so peaceful. Like my uncle, but cleaner."], ['damien', "It drools in its sleep. A brother."]],
  blesse: [['jonah', "Two-year waiting list for a specialist, back home. You're lucky, I have bandages and I'm free on Thursday."], ['damien', "It's nothing. My mother gave birth to me in the rain, between two tides, and finished the washing-up."], ['jonah', "Are you bleeding or is that its blood? Answer quickly, it changes my evening."], ['guylain', "Press on it! Not too hard! Harder! Bwarhh!"], ['jonah', "It tasted you and didn't finish. Don't take it personally, it may be the seasoning."], ['damien', "Put coffee grounds on it. Doesn't heal, but you'll smell nice."], ['lucas', "... Does it sting?"], ['paulin', "I heard screaming. Was that you or it? We had a bet on."], ['paulin', "'Tis but a scratch. Don't look. Really don't look."]],
  mourant: [['vauquelin', "Hang on! You still have eleven years of contributions to pay!"], ['adrien', "Die before noon, otherwise I have to pay you for the full day."], ['adrien', "I've opened the register at the page for the missing. Prove me wrong."], ['jonah', "At this stage, I recommend bandages or religion."], ['guylain', "Don't die, there's no shovel in the Kurwa!"], ['jonah', "If you don't come back, can I have your boots? It's to hide them."], ['lucas', "Bandage. Now."], ['damien', "I forged you a cross. In advance. It's pretty, but take your time."]],
  charge: [['guylain', "It charges ahead without listening to anyone! It's a minister!"], ['guylain', "When it scrapes the ground, it's not looking for worms."], ['guylain', "It's scraping! It's scraping! It's fascinating! JUMP!"], ['paulin', "I have a very bad feeling, and it weighs six tonnes."], ['jonah', "Sideways, sideways! Not towards me!"], ['lucas', "Side."], ['damien', "It's coming! I'm drooling! For once, it's fear!"]],
  repas: [['guylain', "It starts with the weakest. That's not a dinosaur, that's a reform."], ['jonah', "It's eating it raw. What a waste. One hour on low heat, with a little thyme..."], ['jonah', "Nature does things well. Not for everyone."], ['guylain', "Look at it open the belly! That's in all the books! Bwarhh, it's horrible."], ['paulin', "I'm not eating tonight. I'll drink, but I'm not eating."], ['lucas', "... We should leave while it's busy."], ['damien', "It makes a mess when it eats too."]],
  eau: [['paulin', "Damien, come and see, someone is taking a bath. It's a thing people do, look."], ['damien', "Cold, grey water with creatures in it. Reminds me of my holidays."], ['damien', "Get out of there, you'll rust."], ['guylain', "Predators often wait near water. I'm just saying, do as you please."], ['adrien', "Those boots are from the stores. They'll go back dry."], ['jonah', "You're simmering. Add a carrot."]],
  immobile: [['adrien', "Paid to do nothing, standing up, staring into space. Which ministry were you in?"], ['jonah', "Three people are watching you do nothing. It's official, we're a building site."], ['paulin', "You haven't moved for a while. Are you lying in wait or dead? Cough once for dead."], ['lucas', "... This is nice."], ['guylain', "Are you asleep? Bwarhh. So was I."], ['damien', "What are we waiting for? I can wait a long time, I just trickle."], ['paulin', "Is that the plan? Stay here until the credits roll?"], ['jonah', "I put something on your hat a minute ago. Don't turn round."]],
  souffle: [['guylain', "I ran once too. The bar was closing."], ['jonah', "That noise, is it you or a gas leak?"], ['guylain', "The Kurwa makes that noise too. Just before it stops."], ['jonah', "A gallimimus could do this all day. And it hasn't eaten my doughnuts."], ['lucas', "Walk."]],
  nuit: [['guylain', "Pitch black. Like an election promise seen from the inside."], ['paulin', "I can turn on my sabre. It mostly lights up my teeth."], ['paulin', "At night I hear them all. There's one breathing near your radio. Oh no, that's you."], ['guylain', "At night, the first one to turn on a light gets eaten in colour."], ['guylain', "Trocmalin torch! Three batteries! Two are new. One is new."]],
  oeuf: [['jonah', "An omelette for twelve, or parents for two. Run."], ['lucas', "Put it back. ... You won't put it back. Run."], ['guylain', "That's stealing a child, bwarhh. Give it here, I'll drive."]],
  piege: [['damien', "My jaws! Did you hear that snap? Velvet. Slurp."], ['adrien', "One trap closed. I hope it's not Paulin this time."], ['paulin', "The sound is awful. I recognise it. So does my ankle."]],
};
const CHUTES = { // le compagnon vient d'être renversé
  guylain: ["Bwarhh! Hit by a real one! Take a picture! TAKE A PICTURE!", "The bottles! Are the bottles all right?", "I fell on the roast. It saved my life. I'll eat it with respect."],
  damien: ["Nothing broken. It slides right off me. It's the coffee grounds.", "It licked me. It pulled a face. I'm offended.", "Slurp. Is that blood? Oh no. Slurp."],
  jonah: ["It ate my spare chef's hat. It'll regret it around midnight.", "I'm on the ground, but I did it on purpose. No. I didn't do it on purpose.", "Two metres tall, and it goes for my ankles. How tactless."],
  paulin: ["My cape! It stepped on my cape! With me in it!", "Tell Guylain that... I'd love a drink.", "It's only a film wound. I'll get up in the next shot."],
  lucas: ["... Ow.", "The guitar's fine. As for me, we'll see.", "... Did anyone see that?"],
};
const VUE = { // première rencontre d'une espèce, quand Guylain t'accompagne : des faits vrais
  gallimimus: "Gallimimus! Not a tooth in its mouth, and definitely faster than the Kurwa.", parasaurolophus: "Parasaurolophus! Its crest is hollow, it's a one-metre trombone.", iguanodon: "Iguanodon! The spike is its thumb. In the nineteenth century they stuck it on its nose.", oviraptor: "Oviraptor! \"Egg thief\". The fossil was probably sitting on its own. Miscarriage of justice.", compy: "Compsognathus! They found one with a whole lizard in its belly. Greedy.",
  triceratops: "Triceratops! My favourite. A two-metre skull and no sense of humour.", stegosaurus: "Stegosaurus! Five tonnes, and an eighty-gram brain. It could run for mayor.", ankylosaurus: "Ankylosaurus! Its club can break a shin. Don't count on me to check.", pachycephalosaurus: "Pachycephalosaurus! Twenty centimetres of bone on the skull. I know a few on the council.", brachiosaurus: "Brachiosaurus! Taller than the lighthouse. Goes dark now and then, too.",
  raptor: "Raptors! They had feathers, it's proven. Turkeys with a plan.", deinonychus: "Deinonychus! It's the one that convinced everyone dinosaurs weren't flabby lizards.", dilophosaurus: "Dilophosaurus! The venom is a film invention. The one on this island has seen the film.", allosaurus: "Allosaurus! It struck with its upper jaw, like an axe. It's a hypothesis. Let's skip the experiment.", trex: "TYRANNOSAURUS. Three and a half tonnes of force on a single tooth. I'm crying a little. With joy.", spinosaurus: "Spinosaurus! A newt's tail, a crocodile's snout, and it loves fish. Pretend you're not a fish.",
};
const BESTIAIRE = { // colonne de gauche exacte, note de Guylain à droite
  gallimimus: ["About 6 m and 400 kg. Toothless beak, long runner's legs.", "Hits fifty an hour as soon as anyone mentions work. We had a minister like that."], parasaurolophus: ["About 9 m. Hollow crest connected to the nostrils, probably used to make low sounds.", "A metre of pipe on its head to go \"toot\". My brother-in-law did the same with his exhaust."], iguanodon: ["Up to 10 m. Spiked thumb, which early scholars had placed on its nose.", "For years, highly qualified people stuck its thumb up its nose. And I'm the one they call an amateur."], oviraptor: ["About 1.6 m. Wrongly accused of stealing eggs, until its cousins were found lying on their own nests.", "Wrongly accused for seventy years. Around here it would have been elected in the end."], compy: ["About 1 m, roughly 3 kg. One fossil still holds its last meal, a lizard.", "Alone, it's a chicken. By the thirty, it's a leaving do: everything vanishes and nobody saw a thing."],
  triceratops: ["8 to 9 m, 6 to 9 tonnes. Fossil frills bear the marks of horn wounds.", "Big head, bad temper, blocks the road whenever it's upset. The most French of all dinosaurs."], stegosaurus: ["Up to 9 m for a brain of about 80 g. The spikes on its tail are called a thagomizer, a word taken from a cartoon.", "Eighty grams of brain and five tonnes of confidence. It can go on TV whenever it likes."], ankylosaurus: ["6 to 8 m, covered in bony plates. Its tail club could break bones.", "Armoured, wide, impossible to overtake. My mother-in-law in the bargain aisle."], pachycephalosaurus: ["About 4.5 m. Skull dome over 20 cm thick. Its exact use is still debated.", "Twenty centimetres of bone and almost nothing behind it. It smashed the Kurwa, then asked for my insurance details."], brachiosaurus: ["Over 20 m. Front legs longer than the back ones.", "Eats all day, doesn't move, and everyone looks up to talk to it. A senator."],
  raptor: ["Feathered predators, sickle claw on each foot. The real velociraptor was turkey-sized; the island's are much larger.", "A giant turkey, clever and vindictive. At Christmas, it stuffs you."], deinonychus: ["About 3.4 m. Its description in 1969 revived the idea of active, fast dinosaurs.", "Its name means \"terrible claw\". Mine means I'm buying the round. To each their weapon."], dilophosaurus: ["About 7 m, two crests on the skull. No fossil evidence of venom or a neck frill.", "It spits on everyone without an argument. I thought it was commenting on the Internet."], allosaurus: ["About 8.5 m. Fairly weak bite for its size, made up for by a very strong skull.", "It charges with its mouth open and thinks afterwards. I voted for it twice."], trex: ["About 12 m, over 8 tonnes. One of the most powerful bites known in a land animal, remarkable sense of smell.", "Enormous jaw, tiny little arms: perfect for promising, useless for doing. Vote wisely."], spinosaurus: ["About 14 m. Crocodile snout, sail on its back, paddle-shaped tail described in 2020.", "They change its reconstruction every five years. Like the Constitution, but with a nicer sail."],
};
const EPITAPHES = {
  trex: [['adrien', "Cause of death: two mouthfuls. I left the \"remains\" box empty."], ['guylain', "Eaten by a T-Rex. Some people would pay for that. Bwarhh. I'll miss you."]], raptor: [['guylain', "You were watching the one in front."], ['jonah', "They shared fairly. That's more than we do here."]], triceratops: [['jonah', "Three perforations, very even. I'd make an educational poster out of it."], ['damien', "It nailed you. Good work, I must say. Slurp."]], stegosaurus: [['guylain', "Beaten by an animal with an eighty-gram brain. We'll say it was a T-Rex."], ['adrien', "Killed by a tail. I'm writing \"in combat\", it'll be nicer for the family."]], compy: [['vauquelin', "In my report, there were four hundred of them."], ['jonah', "Death by nibbling. I have no words. Well, I do, but I'm laughing."]],
  dilophosaurus: [['jonah', "The saliva did most of the work. Damien wants the recipe."]], allosaurus: [['guylain', "It had smelled you for ages. It was waiting for you to finish walking towards it."]], pachycephalosaurus: [['guylain', "Headbutt. Eighteen stitches for the Kurwa, and you, well, same. Without the stitches."]],
};
const EPITAPHE_DE_BASE = [['vauquelin', "A minute's silence. Thirty seconds, we're understaffed."], ['adrien', "The administration rejects this death: the form signed by the deceased is missing."], ['jonah', "Shipping the body home costs a fortune. I should know, a one-way ticket alive already does."], ['damien', "In Brittany, a successful funeral is when two more are missing on the way back."], ['guylain', "He left the way he voted: at random and without looking."], ['adrien', "One more name on the missing page. I took care with the handwriting."], ['damien', "I forged a lovely cross. It's a bit damp."], ['paulin', "Now at one with the forest. And with two or three animals."], ['lucas', "... I played something. It was good. Shame."], ['jonah', "I'm taking the laxative out of the soup. Out of respect."], ['guylain', "We'll set a plate tonight. And a glass. Paulin will take care of it."]];
const LACHE = [['damien', "Turning back? You're no Breton. We sink on the spot."], ['vauquelin', "Running away is forbidden. Except for officers, where it's called a business trip."], ['adrien', "Giving up. I'm writing \"strategic withdrawal\". Vauquelin has the stamp."], ['jonah', "Coming home empty-handed? Just as well, I cooked roots. Lots of roots."], ['lucas', "... Good call."], ['guylain', "No worries! The dinosaur is happy too! Bwarhh."]];
const SAYNETES = [
  [['vauquelin', "So you're from Guiana. And is it big, for an island?"], ['jonah', "It's not an island, commander."], ['vauquelin', "But it's far from France?"], ['jonah', "It is France. It's your geography that's far off."]],
  [['damien', "Me, I'm not French, I'm Breton."], ['jonah', "And what benefits do you get?"], ['damien', "French ones."]],
  [['jonah', "Where I'm from, we launch rockets into space."], ['damien', "And do you have running water everywhere?"], ['jonah', "No. But the rocket is very beautiful."]],
  [['paulin', "A Breton, a Guianese and a blond walk into a bar."], ['damien', "And?"], ['paulin', "And the blond comes out three days later. It was me. Good night."]],
  [['jonah', "How many drinks a week, Damien?"], ['damien', "I'm Breton."], ['jonah', "That's not a number."], ['damien', "For the health insurance, it is."]],
  [['jonah', "Guylain. For two bales of hay, I'll do anything you want."], ['guylain', "Anything? Even the dishes? Bwarhh."], ['jonah', "Dishes are three."]],
  [['pib', "Jonah, zouk?"], ['jonah', "My hands are in the dough."], ['pib', "I don't dance with my hands."]],
  [['adrien', "♪ Here's to you, Hugh ♪"], ['paulin', "There's no Hugh at the camp."], ['adrien', "Then here's to him, the missing gentleman."]],
  [['guylain', "PIB, Adrien, the Kurwa can take four crates."], ['adrien', "And the passengers?"], ['guylain', "What passengers? Bwarhh."]],
  [['guylain', "I don't do politics."], ['adrien', "Very good."], ['guylain', "But they're all rotten, except whoever cuts the price of diesel. And sausages."], ['adrien', "That's a full manifesto."]],
  [['vauquelin', "Cut taxes, scrap handouts, and let everyone fend for themselves!"], ['adrien', "The town has housed, fed and laundered you for twelve years."], ['vauquelin', "That's different, I'm indispensable."]],
  [['lucas', "I'm on the left."], ['guylain', "You? Your bike cost fifteen grand!"], ['lucas', "... I park it on the left."]],
  [['guylain', "A real barbecue is a man's job!"], ['jonah', "Who bought the meat, made the salad, set the table and planned the washing-up?"], ['guylain', "... Yes, but who turned the sausage?"]],
  [['damien', "Unsalted butter is for people who have given up."], ['jonah', "You put salted butter in your coffee."], ['damien', "And coffee on my skin. It all adds up."]],
  [['guylain', "Paulin, how do you keep a blond busy all day?"], ['paulin', "I don't know."], ['guylain', "I'll tell you tomorrow. Bwarhh."], ['lucas', "... He's still waiting."]],
  [['vauquelin', "These animals turn up without papers, eat our grass and make noise at night!"], ['jonah', "They've been here for a hundred million years. You, twelve."], ['vauquelin', "Exactly. High time they integrated."]],
  [['guylain', "I've got nothing against Parisians."], ['damien', "Me neither."], ['guylain', "I've got nothing for them either."], ['damien', "There. We're tolerant."]],
  [['guylain', "The Polish mechanic sold me the Kurwa for eight hundred euros. He was crying when I drove off."], ['lucas', "With sadness?"], ['guylain', "With laughter. I understood at the first bend."]],
  [['jonah', "A tourist asked me if I grew up in a hut."], ['damien', "What did you say?"], ['jonah', "Yes, the tax-exile kind. He gave me back my smile and I kept his wallet."], ['adrien', 'Jonah.']],
  [['adrien', "Retirement age is going up to seventy-two."], ['guylain', "Nobody here has ever reached sixty."], ['adrien', "That's why the system balances."]],
  [['guylain', "Palaeontology is like a family reunion: old bones, and everyone arguing about who descends from whom."], ['vauquelin', "And in the end, we bury everything."]],
  [['damien', "I've finished your epitaph, Jonah."], ['jonah', "I'm not dead."], ['damien', "I'm ahead of schedule. The commander already paid for his."]],
  [['damien', "Who put a glass eye in my coffee?"], ['jonah', "It's not glass."], ['damien', "... I'm keeping it."]],
  [['paulin', "Do you think they see us as prey?"], ['guylain', "No."], ['paulin', 'Ah.'], ['guylain', "As snacks."]],
  [['adrien', "We're three coffins short in the inventory."], ['damien', "I made shelves."], ['adrien', "And if someone dies?"], ['damien', "We'll move the books."]],
  [['guylain', "Did you know birds are dinosaurs?"], ['jonah', "So yesterday we had roast dinosaur."], ['guylain', "Yes."], ['jonah', "So Adrien's dog is a mammoth."], ['guylain', "No. ... Wait. No."]],
  [['lucas', '...'], ['vauquelin', '...'], ['lucas', '...'], ['vauquelin', "Good talk."]],
  [['jonah', "Damien, I have to weigh you, for the marinade."], ['damien', "With or without the coffee grounds?"], ['jonah', "What's the difference?"], ['damien', "Four kilos."]],
  [['paulin', "I don't drink, I disinfect myself from the inside."], ['lucas', '... Jonah ?'], ['jonah', "No. That's not how it works."], ['paulin', "You can't know without a long trial."]],
  [['guylain', "The Kurwa has a leak."], ['damien', "Oil?"], ['guylain', "Bordeaux."]],
  [['jonah', "I put a skeleton in the commander's tent."], ['paulin', "A fake one?"], ['jonah', "It had to be fake?"]],
  [['guylain', "I dreamt the king brought me back my door."], ['jonah', "That's rather a nice dream."], ['guylain', "He'd chewed it."]],
  [['adrien', "Accidents this month: four. Three of them by dinosaur."], ['guylain', "And the fourth?"], ['adrien', "The soup."], ['jonah', "Nothing was ever proven."]],
  [['damien', "A tick landed on my arm this morning."], ['jonah', "Did it bite you?"], ['damien', "It had a taste. It left. It looked sad."]],
  [['paulin', "If I die, I want a pyre, at night, with solemn music."], ['jonah', "And a bit of rosemary."], ['paulin', "Why rosemary?"], ['jonah', "No reason."]],
  [['guylain', "I found a forty-centimetre turd!"], ['jonah', "Why is it on my table?"], ['guylain', "The light is better here. Bwarhh, look, a bone!"]],
  [['lucas', "I wrote a song about us."], ['pib', "What's it called?"], ['lucas', "\"Inventory of Survivors\"."], ['adrien', "How many verses?"], ['lucas', "One less every winter."]],
];

// ---- Visites : un animal vient au camp. Son comportement est plausible, la réaction beaucoup moins. ----
const objetVole = { // ce que le voleur emporte dans la gueule
  gigot: put => { put(Sph(0.26), 0x8e2c25, 0, 0, 0).scale.set(1.2, 0.9, 1); put(Box(0.55, 0.09, 0.09), 0xfbf3d9, 0.45, 0, 0); },
  sabre: put => { put(Box(0.28, 0.1, 0.1), 0xc8c8cc, -0.1, 0, 0); put(Box(1.5, 0.11, 0.11), 0x7ad0ff, 0.8, 0, 0); },
  marmite: put => { put(new THREE.CylinderGeometry(0.34, 0.28, 0.4, 8), 0x5c5c66, 0, 0, 0); put(new THREE.TorusGeometry(0.34, 0.04, 4, 8), 0x23262f, 0, 0.2, 0).rotation.x = 1.57; put(Box(0.9, 0.06, 0.06), 0x23262f, 0, 0.1, 0); },
};
const VISITES = [
  { type: 'compy', objet: 'gigot', qui: 'guylain', cri: [['guylain', "MY ROAST! Bwarhh! Stop it! It's smaller than its lunch!"], ['jonah', "Three kilos, and it steals five. I'm hiring it."]], rendu: ['guylain', "The roast! It bit into it. Do you think that counts as tenderised?"], perdu: ['guylain', "Farewell, roast. Bwarhh. We'll eat the bottles."] },
  { type: 'oviraptor', objet: 'sabre', qui: 'paulin', cri: [['paulin', "IT TOOK MY SABRE! An egg thief gone over to the Null!"], ['jonah', "It thinks it shines like a fish. It's not stupid. Just badly informed."], ['lucas', "... At least we can see it from far away."]], rendu: ['paulin', "My sabre! It's covered in drool. ... DAMIEN?"], perdu: ['paulin', "Somewhere in this forest, an oviraptor is the chosen one."] },
  { type: 'gallimimus', objet: 'marmite', qui: 'jonah', cri: [['jonah', "My pot! It was FULL!"], ['adrien', "Yesterday's soup?"], ['jonah', "Vauquelin's soup."], ['damien', "Poor thing."]], rendu: ['jonah', "My pot. Empty. It drank it all. Stay away from it, I'd say we have ten minutes."], perdu: ['jonah', "A cooking pot doing fifty an hour. I'm almost proud."] },
  { type: 'raptor', renifle: true, qui: 'damien', cri: [['guylain', "Damien. Don't move. There's a raptor. Behind you."], ['damien', "I know. It's breathing down my neck. Slurp."]], apres: [['damien', "It sneezed. On me. I won't wash just yet, it's a souvenir."], ['jonah', "You never wash."], ['damien', "Exactly. Not going to start today."]] },
  { type: 'pachycephalosaurus', belier: true, qui: 'guylain', cri: [['guylain', "No. No no no. Not the Kurwa. NOT THE KURWA!"], ['lucas', "It saw its reflection in the door."]], apres: [['guylain', "The wing, the headlight, my dignity. Bwarhh. It won. It can have the territory."], ['paulin', "It limped away. Call it a draw."], ['adrien', "This vehicle isn't insured against dinosaurs. I checked. Nobody is."]] },
];
SND.tole = (t, v) => { noise(t, 0.12, v * 0.6, 'bandpass', 900, 300); tone(t, 0.35, v * 0.3, 'square', 210, 120); tone(t + 0.1, 0.5, v * 0.12, 'sawtooth', 440, 430); };
SND.atchoum = (t, v) => { noise(t, 0.1, v * 0.2, 'highpass', 900); noise(t + 0.18, 0.2, v * 0.6, 'bandpass', 1400, 500); };
function scene2(L, t0 = 0) { L.forEach(([k, txt], i) => later(t0 + i * 3.1, () => { if (CH && CH.h.alive && !CH.pause) { DIT_SCENE = true; try { dit(k, txt, 3.4); } finally { DIT_SCENE = false; } } })); CH.parleT = time + t0 + L.length * 3.1 + 3; }
function lanceVisite(i) {
  const R = recit(), V = VISITES[i === undefined ? R.vis % VISITES.length : i], g = CH.gens.find(g => g.k === V.qui); if (!g || V.qui === REG.ami && CH.ami && CH.ami.parti) return false; const but = V.belier || V.objet === 'gigot' ? CH.auto && !CH.auto.loin && CH.auto : g; if (!but) return false;
  const p = placeLibre(i => { const a = rnd(6.28), d = 24 + rnd(6); return [but.x + Math.cos(a) * d, but.z + Math.sin(a) * d]; }, 0.8, 200); if (!p) return false; if (i === undefined) R.vis++;
  const u = ajouteBete(V.type, p[0], p[1], 'visite'); Object.assign(u.b, { sensT: 1e9, t: 1e9, faim: 1e9, al: 0, vite: time + 90, st: 'calme', gx: but.x, gz: but.z }); CH.vis = { V, u, but, e: 0, t: 25, n: 0, m: null }; return true;
}
function finVisite(u) { if (u.alive && !u.capt && u.b.sensT > 1e6) { u.b.sensT = 0.5; u.b.vite = 0; u.b.faim = rnd(30, 60); } }
function stepVisite(dt) {
  const v = CH.vis, h = CH.h; if (!v) return; const { u, V, but } = v, b = u.b; v.t -= dt; if (v.e === 0 && b.st === 'guet' && u.alive && !u.capt) { b.al = 0; return; } // une alarme au loin lui fait lever la tête, puis il reprend son idée
  if (!u.alive || u.capt) { if (v.e === 1 && V.objet) { CH.bonus += 150; dit(...V.rendu, 4); floats.push({ x: u.x, y: u.y + 2, z: u.z, text: '+150', color: '#ffe08a', t: 1.5 }); } CH.vis = null; return; }
  if (v.e === 0) { // il approche ; un coup de feu ou un joueur trop près le fait renoncer
    const d = Math.hypot(u.x - but.x, u.z - but.z), port = u.def.radius + (but === CH.auto ? 2.1 : 1.1); if (b.st !== 'calme') { finVisite(u); CH.vis = null; return; } b.gx = but.x; b.gz = but.z; b.t = 1e9; if (d > port + 0.6 && v.t > 0) return; if (v.t <= 0) { finVisite(u); CH.vis = null; return; }
    if (V.objet) { v.e = 1; v.t = 60; const L = [], put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); L.push(m); return m; }; objetVole[V.objet](put); const m = v.m = new THREE.Mesh(mergeMeshes(L), flatMat); const s = 1 / (u.mesh.scale.x || 1); m.scale.setScalar(s); m.position.set(0, -0.05 * s, 0.55); u.ud.head.add(m); crier(u, 0.7); b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 14); scene2(V.cri); }
    else if (V.renifle) { v.e = 2; v.t = 5.5; b.gx = u.x; b.gz = u.z; scene2(V.cri); }
    else { v.e = 3; v.t = 1.6; b.gx = u.x; b.gz = u.z; scene2(V.cri); }
  } else if (v.e === 1) { if (hyp(u, CH.h) > 95 || v.t <= 0) { dit(...V.perdu, 4); if (v.m) u.ud.head.remove(v.m); finVisite(u); CH.vis = null; } }
  else if (v.e === 2) { b.st = 'calme'; b.t = 1e9; b.gx = u.x; b.gz = u.z; u.rot += angle(Math.atan2(but.x - u.x, but.z - u.z) - u.rot) * Math.min(1, dt * 4); if (v.t <= 0) { snd('atchoum', u.x, u.z, 1); floatText(u, "PFFFT!", '#fbf3d9'); b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 9); finVisite(u); scene2(V.apres, 1.6); CH.vis = null; } }
  else if (v.e === 3) { b.st = 'calme'; b.t = 1e9; b.gx = u.x; b.gz = u.z; u.rot += angle(Math.atan2(but.x - u.x, but.z - u.z) - u.rot) * Math.min(1, dt * 6); if (v.t <= 0) { v.n++; v.t = 2; u.anim = 0.3; u.animK = 1; snd('tole', but.x, but.z, 1); dust(but.x, but.z, 5); shake = Math.max(shake, 0.15); CH.auto.choc = 0.6; floats.push({ x: but.x, y: but.m.position.y + 3, z: but.z, text: ['BONG', 'BONG', "CRACK"][v.n - 1], color: '#ffe08a', t: 0.9 }); if (v.n >= 3) { b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 9); finVisite(u); scene2(V.apres, 1.4); CH.vis = null; } } }
}

// ---- Le compagnon ----
function chute() { const A = CH.ami; A.sol = 9; A.chutes = (A.chutes || 0) + 1; dust(A.g.x, A.g.z, 4); snd('morsure', A.g.x, A.g.z, 0.7); dit(A.g.k, CHUTES[A.g.k][(A.chutes - 1) % CHUTES[A.g.k].length], 4); CH.parleT = time + 7; }
function stepAmi(dt) {
  const A = CH.ami; if (!A) return; const h = CH.h, g = A.g, m = g.m; A.t = (A.t || 0) - dt;
  if (!A.parti) { if (Math.hypot(h.x - CH.camp.x, h.z - CH.camp.z) < 9) return; A.parti = true; }
  if (Math.hypot(g.x - h.x, g.z - h.z) > 38) { const p = placeLibre(i => { const a = CH.yaw + Math.PI + rnd(-0.7, 0.7) * (1 + i * 0.03), d = 5 + i * 0.05; return [h.x + Math.sin(a) * d, h.z + Math.cos(a) * d]; }, 0.4, 100); if (p) { g.x = p[0]; g.z = p[1]; } }
  let v = 0; if (A.sol > 0) A.sol -= dt; else {
    // Il marche derrière ton épaule et ne reste jamais dans ta ligne de vue quand tu avances ou que tu vises. Arrêté, tu peux te tourner vers lui.
    const mx = h.x - (A.hx ?? h.x), mz = h.z - (A.hz ?? h.z), bouge = Math.hypot(mx, mz) / Math.max(dt, 1e-3) > 0.4, dos = CH.vue === 3, recul = dos ? 4.6 : 0; A.hx = h.x; A.hz = h.z; A.arret = bouge ? 0 : (A.arret || 0) + dt;
    const fx = Math.sin(CH.yaw), fz = Math.cos(CH.yaw), rx = g.x - h.x, rz = g.z - h.z, dh = Math.hypot(rx, rz), av = rx * fx + rz * fz, cote = rz * fx - rx * fz; if (Math.abs(cote) > 0.8 || !A.cote) A.cote = cote < 0 ? -1 : 1;
    const ecart = Math.abs(Math.atan2(cote, av)); A.coin = !bouge && av > 0 && dh < 12 && ecart > 0.35 ? (A.coin || 0) + dt : 0; // dans un coin de l'écran sans que tu le regardes : il repasse derrière
    const gene = A.coin > 1.5 || (bouge || CH.vise) && av + recul > 0 && av < 16 && Math.abs(cote) < (av + recul) * 0.8 + 0.9 || (bouge || CH.vise) && av > -1 && dh < 5, der = dos ? 6.2 : 3, lat = dos ? 1.7 : 0.5, tx = h.x - fx * der - fz * lat * A.cote, tz = h.z - fz * der + fx * lat * A.cote, d = Math.hypot(tx - g.x, tz - g.z);
    A.va = gene || dh > der + 4.5 || A.arret < 1 && d > (A.va ? 0.35 : 1.2);
    if (A.va) {
      v = clamp((d + (bouge ? 1.6 : 0)) * 1.6, gene ? 4.5 : 1.5, 7.5); let nx, nz;
      if (gene) { const a = Math.atan2(cote, av) + A.cote * v * dt / Math.max(dh, 1.6), q = Math.max(1.6, dh + clamp(3.2 - dh, -1, 1) * dt * 4); nx = h.x + q * (Math.cos(a) * fx - Math.sin(a) * fz); nz = h.z + q * (Math.cos(a) * fz + Math.sin(a) * fx); } // il s'écarte en arc de cercle, sans te couper la route
      else { const q = Math.min(1, v * dt / Math.max(d, 0.01)); nx = g.x + (tx - g.x) * q; nz = g.z + (tz - g.z) * q; const ex = nx - h.x, ez = nz - h.z, e = Math.hypot(ex, ez); if (e < 2.6 && e > 0.01) { nx = h.x + ex / e * 2.6; nz = h.z + ez / e * 2.6; } }
      for (const t of trees) { const ex = nx - t.x, ez = nz - t.z, e = Math.hypot(ex, ez); if (e < 0.8 && e > 0.01) { nx = t.x + ex / e * 0.8; nz = t.z + ez / e * 0.8; } }
      if (Math.hypot(nx - g.x, nz - g.z) > 1e-4) m.rotation.y += angle(Math.atan2(nx - g.x, nz - g.z) - m.rotation.y) * Math.min(1, dt * 9); g.x = nx; g.z = nz;
    }
    else m.rotation.y += angle(Math.atan2(h.x - g.x, h.z - g.z) - m.rotation.y) * Math.min(1, dt * 4); // il te fait face
    for (const u of units) if (u.b && u.alive && !u.capt && (u.b.st === 'charge' || u.b.st === 'attaque' && u.b.cible === h) && Math.hypot(u.x - g.x, u.z - g.z) < u.def.radius + 1) { u.stunT = Math.max(u.stunT, 0.9); u.cool = Math.max(u.cool, 1.2); chute(); break; }
  }
  const au = A.sol > 0; m.rotation.x = lerp(m.rotation.x, au ? -1.45 : 0, Math.min(1, dt * 8)); m.position.set(g.x, Math.max(floorY(g.x, g.z), WATER_Y - 1.2) + (au ? 0.3 : 0), g.z); A.vit = animHumain(m.userData, A.an || (A.an = {}), dt, { x: g.x, z: g.z, rot: m.rotation.y, bas: CH.bas && !au }); if (A.vit > 0.3) m.rotation.z = 0; if (au) return;
  if (A.t > 0) return; A.t = 0.4; const proche = units.filter(u => u.b && u.alive && !u.capt && u.b.troupe !== 'visite' && hyp(u, h) < 48);
  if (g.k === 'guylain') guideGuylain(A, proche);
  if (g.k === 'damien') CH.marcAmi = Math.hypot(g.x - h.x, g.z - h.z) < 12;
  if (g.k === 'lucas' && time > (A.sif || 0)) { const u = proche.filter(u => u.b.al > 0.4 && u.b.al < 1).sort((a, b) => b.b.al - a.b.al)[0]; if (u) { A.sif = time + 14; const a = angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw); dit('lucas', '... ' + (Math.abs(a) < 0.6 ? "In front." : Math.abs(a) > 2.4 ? "Behind." : a > 0 ? "On the left." : "On the right.") + ' ' + u.def.label + '.', 2.6); } }
  const L = proche.filter(u => u.b.cible === h && u.b.st === 'attaque' && hyp(u, h) < 13);
  if (g.k === 'jonah' && !A.fait && L.length) { A.fait = true; const x = (g.x + L[0].x) / 2, z = (g.z + L[0].z) / 2; for (const u of L) { u.b.cible = null; u.b.al = 0.3; u.b.gx = x; u.b.gz = z; u.b.mord = 0; etat(u, 'mange', 10); u.b.sensT = 6; } const o = { k: 'appat', x, z, t: 9, vie: 12, m: objetMesh('appat') }; o.m.position.set(x, floorY(x, z), z); scene.add(o.m); campObj.push(o.m); CH.objets.push(o); dit('jonah', "HERE! My lunch! Yesterday's stew, good luck to you!", 4); CH.parleT = time + 8; }
  if (g.k === 'paulin' && !A.fait && L.some(u => u.def.radius < 1.2)) { A.fait = true; for (const u of L) if (u.def.radius < 1.2) { u.b.men = h; u.b.cible = null; u.b.gT = 0; u.b.mord = 0; etat(u, 'fuite', 7); } dit('paulin', "VROOM! VROOM! ... They're leaving. THEY'RE LEAVING! Did you see that?", 4); CH.parleT = time + 8; }
}

// ---- Guylain au travail : il piste, chuchote, porte et couvre ----
const cibleDe = () => { const C = CH.C.cible, L = CH.rempli ? [] : units.filter(u => u.b && u.alive && !u.capt && !u.juv && u.b.troupe !== 'visite' && (!C || C[u.type] && (CH.fait[u.type] || 0) < C[u.type]) && (!CH.C.trophee || candidat(u))); return L.length ? L.reduce((a, u) => hyp(u, CH.h) < hyp(a, CH.h) ? u : a) : null; };
const cote4 = (x, z) => { const a = angle(Math.atan2(x - CH.h.x, z - CH.h.z) - CH.yaw); return Math.abs(a) < 0.6 ? "in front of you" : Math.abs(a) > 2.4 ? "behind you" : a > 0 ? "on your left" : "on your right"; };
function conseilGuylain() { // où est la bête, à quelle distance, et d'où vient le vent ; la boussole garde l'endroit trente secondes
  const u = cibleDe(), h = CH.h; if (!u) { if (!CH.rempli) return ''; return "We've got what we need. The camp is " + cote4(CH.camp.x, CH.camp.z) + '.'; }
  const d = hyp(u, h), w = Math.hypot(wind.x, wind.z) * d || 1, k = (wind.x * (u.x - h.x) + wind.z * (u.z - h.z)) / w; CH.indice = { x: u.x, z: u.z, r: 6 }; CH.indT = 30;
  return u.def.label + ' ' + cote4(u.x, u.z) + ', ' + (d < 15 ? "very close" : "" + Math.round(d / 10) * 10 + " metres") + '. ' + (k > 0.5 ? "Your scent is going straight to it, go round." : k < -0.5 ? "The wind is on your side, go." : "Crosswind, stay low.");
}
function guideGuylain(A, proche) {
  const h = CH.h, g = A.g, pres = Math.hypot(g.x - h.x, g.z - h.z) < 9, L = proche.filter(u => (u.b.st === 'attaque' && u.b.cible === h || u.b.st === 'charge') && hyp(u, h) < 14);
  if (L.length && pres && time > (A.tir || 0)) { // un coup en l'air : les petits détalent, les gros hésitent
    A.tir = time + 90; snd('lourd', g.x, g.z, 0.9); for (const u of L) if (u.def.radius < 1.2) { u.b.men = h; u.b.cible = null; u.b.gT = 0; u.b.mord = 0; etat(u, 'fuite', 6); } else { u.stunT = Math.max(u.stunT, 1.8); u.cool = Math.max(u.cool, 1.8); }
    dit('guylain', pick(["BWARHH! Shove off! ... Fall back, I've got you covered!", "I fired in the air! Move, I'm reloading!", "Not this one! This one owes me a bottle!"]), 3); CH.parleT = time + 6; return;
  }
  if (CH.porte && !A.porte && pres) { A.porte = true; CH.porte = false; dit('guylain', "Give it here, I'll carry it. Keep your hands free.", 3.4); CH.parleT = time + 5; return; }
  if (time < CH.parleT || CH.menace >= 2) return;
  const u = proche.find(u => !A.vus.has(u.type) && VUE[u.type] && Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.6 && voit(u, h));
  if (u) { const t = u.type; A.vus.add(t); dit('guylain', VUE[t], 4.6); CH.parleT = time + 13; if (POINT_FAIBLE[t]) later(5.2, () => { if (CH && CH.ami === A && h.alive && CH.menace < 2 && !CH.pause) dit('guylain', "Where to aim: " + POINT_FAIBLE[t][0].toLowerCase() + POINT_FAIBLE[t].slice(1), 4.6); }); return; }
  if (time > (A.piste ?? (A.piste = time + 6)) && CH.menace < 0.5) { A.piste = time + 80; const c = cibleDe(); if (c && hyp(c, h) > 25) { dit('guylain', conseilGuylain(), 4.2); CH.parleT = time + 8; } }
}

// ---- Chef d'orchestre ----
function initHumour() {
  Object.assign(CH, { bulles: [], ami: null, vis: null, visT: rnd(14, 30), sayT: 6, parleT: 9, vu: {}, dejaR: {}, j0: 0, hp0: CH.h.hp, tir0: 0, tou0: 0, rates: 0, imm: 0, marcAmi: false }); if (SIM) return;
  const g = CH.gens.find(g => g.k === CH.reg.ami); if (g) CH.ami = { g, vus: new Set() }; for (const q of CH.gens) q.m.rotation.order = 'YXZ';
}
function reagis(e, pr) { // pr : passe devant le délai normal
  if (time < CH.parleT - (pr ? 6 : 0) || time < (CH.vu[e] || 0)) return; const a = CH.ami && CH.ami.parti && !(CH.ami.sol > 0) ? CH.ami.g.k : null, D = CH.dejaR[e] || (CH.dejaR[e] = []); let L = REAC[e].filter(r => !D.includes(r)); if (!L.length) { D.length = 0; L = REAC[e]; }
  const M = L.filter(r => r[0] === a), r = M.length && Math.random() < 0.75 ? pick(M) : pick(L.filter(r => r[0] !== a && (!QUETES[r[0]] || CH.gens.some(g => g.k === r[0]))) || L) || pick(L); D.push(r); CH.vu[e] = time + 45; CH.parleT = time + 11; later(0.7, () => { if (CH && CH.h.alive && !CH.pause) dit(...r); });
}
function stepHumour(dt) {
  if (SIM || !CH.bulles) return; const h = CH.h; for (let i = CH.bulles.length - 1; i >= 0; i--) if ((CH.bulles[i].t -= dt) <= 0) CH.bulles.splice(i, 1);
  if (CH.auto && CH.auto.choc > 0) { CH.auto.choc -= dt; CH.auto.m.rotation.z = CH.auto.choc > 0 ? Math.sin(CH.auto.choc * 30) * 0.07 * CH.auto.choc : 0; } if (!h.alive) return; stepAmi(dt); stepVisite(dt);
  const dc = Math.hypot(h.x - CH.camp.x, h.z - CH.camp.z);
  if (!CH.vis && dc < 38 && CH.menace < 1 && MAP > 60 && !CH.visF && (CH.visT -= dt) <= 0) { if (lanceVisite()) CH.visF = true; else { CH.visT = 6; recit().vis++; } }
  if (dc < 15 && !CH.vis && CH.menace < 1 && time > CH.parleT && (CH.sayT -= dt) <= 0) { CH.sayT = 75; const R = recit(); for (let i = 0; i < SAYNETES.length; i++) { const S = SAYNETES[R.say++ % SAYNETES.length]; if (S.every(([k]) => CH.gens.some(g => g.k === k && Math.hypot(g.x - CH.camp.x, g.z - CH.camp.z) < 20))) { scene2(S); break; } } }
  // ce qui vient de se passer
  if (CH.tirs !== CH.tir0) { CH.tir0 = CH.tirs; CH.rates = CH.touches !== CH.tou0 ? 0 : CH.rates + 1; CH.tou0 = CH.touches; CH.imm = 0; if (CH.rates >= 3) { CH.rates = 0; reagis('rate'); } }
  if (CH.journal.length !== CH.j0) { CH.j0 = CH.journal.length; const j = CH.journal[CH.j0 - 1]; if (j) reagis(j.capt ? 'dort' : j.type === 'compy' ? 'compy' : j.tete ? 'tete' : j.dist > 55 ? 'loin' : 'prise', true); }
  if (h.hp < CH.hp0 - 0.5) reagis(h.hp < h.maxHp * 0.35 ? 'mourant' : 'blesse', true); CH.hp0 = h.hp;
  CH.imm = CH.v > 0.3 || dc < 9 || CH.menace > 0.3 ? 0 : CH.imm + dt; if (CH.imm > 28) { CH.imm = 0; reagis('immobile'); }
  if ((CH.humT = (CH.humT || 0) - dt) > 0) return; CH.humT = 0.5;
  if (CH.essouffle) reagis('souffle'); if (inWaterAt(h.x, h.z)) reagis('eau'); if (CH.nuit > 0.7 && !CH.nuitD) { CH.nuitD = true; CH.vu.nuit = 0; later(7, () => CH && reagis('nuit')); } if (CH.lieux.some(l => l.k === 'nid' && l.fait) && !CH.oeufD) { CH.oeufD = true; reagis('oeuf', true); }
  for (const u of units) if (u.b && u.alive && !u.capt) { const d = hyp(u, h); if (u.b.st === 'elan' && u.b.cible === h && d < 30) reagis('charge', true); else if (u.b.st === 'mange' && d < 40 && units.some(o => o.b && !o.alive && hyp(o, u) < 5) && voit(u, h)) reagis('repas'); else if (u.stunT > 3.5 && u.stunT < 100 && d < 60) reagis('piege'); }
}
function epitaphe(r) {
  if (r.ok) return ''; const [k, t] = CH.h.alive ? pick(LACHE) : pick(Math.random() < 0.7 && r.tueur && EPITAPHES[r.tueur.type] || EPITAPHE_DE_BASE); return (CH.h.alive ? '' : "<h3>Eulogy</h3>") + dialogue([[k, t]]);
}
const blocAmi = n => `${n ? `<h3>${n}The companion</h3>` : ''}${cartesAmi()}<p class="dim">${AMIS[REG.ami].desc}</p>`;
const blocBestiaire = S => { const V = new Set([...Object.keys(S.troph), ...recit().vus]), L = Object.keys(BESTIAIRE); return `<h3>Annotated bestiary: ${L.filter(t => V.has(t)).length} of ${L.length}</h3><p class="dim">An entry opens when you bring the species back or observe it for Guylain.</p>` + L.filter(t => V.has(t)).map(t => `<div class="replique">${img(t)}<div><b class="or">${DEFS[t].label}</b><p>${BESTIAIRE[t][0]}</p><p class="dim">${ic('mire')} ${POINT_FAIBLE[t]}</p>${DIMO[t] ? `<p class="dim">Male and female: ${DIMO[t].t}</p>` : ''}<p class="note">${BESTIAIRE[t][1]}</p></div></div>`).join(''); };
