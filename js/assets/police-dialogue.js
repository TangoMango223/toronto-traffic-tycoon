'use strict';

// Keep the order stable for replays. Each prop identifies the officer's favourite answer.
// The officer with the form prefers the direct answer, then the backup.
const PoliceDialogue = {
  officers: [
    ['book', 'Got fired from a calendar factory. Took a day off.'],
    ['coffee', 'This is my first coffee. In this hand.'],
    ['form', 'I have one line left on this form.'],
    ['map', 'I left at seven. Yesterday.'],
    ['receipt', 'I went in for milk. I own a kayak now.'],
  ],
  documents: [
    { id: 'licence', label: 'Licence' },
    { id: 'insurance', label: 'Insurance' },
  ],
  distractions: [
    { id: 'costco', label: 'Costco card', joke: 'Expired! You will need to renew that. Eventually.' },
    { id: 'oldReceipt', label: '2019 receipt', joke: 'A medium was HOW much?' },
    { id: 'money', label: 'Tire money', joke: 'I am six dollars away from a canoe.' },
    { id: 'mitten', label: 'One mitten', joke: 'Oh good. I have the other one.' },
    { id: 'ketchup', label: 'Ketchup', joke: 'Keep it. You never know.' },
  ],
  perfect: ['TWELVE PERFECT PHOTOS.', 'COULD YOU TAKE ONE OF ME? I KEEP BLINKING.'],
  parked: 'Right on the stripes. Beautiful.',
  early: 'A little closer, please. I left my hiking boots at home.',
  late: 'Perfect. For the next spot.',
  search: 'Two documents. Six things. Go!',
  found: 'Both documents! More organized than my desk.',
  missed: 'Found them. Under the other glove.',
  timeout: "Take your time. I'll do the talking.",
  // Indexed by the number of successful phases.
  verdicts: [
    "We'll call that a practice stop. Want a mint?",
    'You know what? We both learned something.',
    'Two out of three. Better than my turn signals.',
    'Perfect. Can you parallel park my cruiser?',
  ],

  // Each card has a direct answer, a backup for the professional, four
  // personality favourites and two wild cards. Keep the reply with its joke.
  cards: [
    {
      ask: 'Where are you headed?',
      direct: ["Work. I'm late.", "I'll keep it short."],
      backup: ['Back to the office.', 'Have a good shift.'],
      book: ['To a fork in the road.', 'Bring a spoon.'],
      coffee: ['Drive-thru. Want one?', 'Double double. Strictly hypothetical.'],
      map: ['Home, via six detours.', 'Ah, the scenic route.'],
      receipt: ['Costco. Samples at ten.', 'Which location?'],
      wild: [['Wherever the GPS finds parking.', "So we'll be here a while."],
        ['Following a really nice bus.', 'Was it the one that says SORRY?']],
    },
    {
      ask: 'Any reason for the rush?',
      direct: ['Running late. Sorry.', 'It happens. Take your time.'],
      backup: ['Early meeting.', 'Thanks for letting me know.'],
      book: ['My watch is fast.', 'Time flies. You should drive.'],
      coffee: ['My iced capp is melting.', "Understandable. Mine's soup."],
      map: ['My parking expires in 43s.', 'Oh. We both need to wrap this up.'],
      receipt: ['Last rotisserie chicken.', 'Save me a drumstick.'],
      wild: [['A goose looked at me.', 'That guy again?'],
        ['The radio played my song.', 'Try a ballad next time.']],
    },
    {
      ask: 'Know why I pulled you over?',
      direct: ['Could you tell me?', 'Of course. Thanks for asking.'],
      backup: ['Was it my driving?', 'I appreciate you checking.'],
      book: ['For a brake?', 'Good one. Give me five minutes.'],
      coffee: ['Coffee on my roof?', 'I was hoping you had a spare.'],
      map: ['You need a way off the DVP?', 'We all do.'],
      receipt: ['You saw my bulk muffins?', 'Those come in pairs. Just saying.'],
      wild: [['My car needs a hug?', 'It does look a little tired.'],
        ['You liked my bumper sticker?', 'HONK IF YOU LIKE SOUP? I did.']],
    },
    {
      ask: 'Do you know where you are?',
      direct: ['On the shoulder.', 'Precisely. Thank you.'],
      backup: ['Just past the last sign.', 'Good eye.'],
      book: ['In a roundabout way.', 'We keep going in circles.'],
      coffee: ['Two cups east of home.', 'I use that scale too.'],
      map: ['Following my GPS emotionally.', 'Yeah. It got me yesterday too.'],
      receipt: ['Aisle 401?', 'Tires are at the back.'],
      wild: [['Somewhere near a condo.', 'That narrows it down to everywhere.'],
        ['Inside a little red car.', 'Technically correct.']],
    },
    {
      ask: "What's rattling back there?",
      direct: ['My keys.', 'Mystery solved.'],
      backup: ['A loose water bottle.', 'Thanks for checking.'],
      book: ['A spare tire. It is tired.', 'Give it a rest.'],
      coffee: ['My travel mug collection.', 'Can I borrow the big one?'],
      map: ['An emergency bag of bags.', 'Good. You are prepared.'],
      receipt: ['A family pack of pickles.', 'How big is your family?'],
      wild: [['A raccoon on maracas.', 'Tell him I liked the solo.'],
        ['My last two brain cells.', 'Long week, huh?']],
    },
  ],
};
