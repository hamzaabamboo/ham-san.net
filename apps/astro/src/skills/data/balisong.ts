import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const squid = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Squid Industries', title, seconds, show);
const balitube = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Bali Tube', title, seconds, show);
const benshamin = yt(
  '-J0ou6tveFk',
  'Benshamin Flips',
  'How To Do Butterfly Knife Tricks! (Beginner Tutorial)',
  458
);
const fans = squid(
  'SHyvQbFv5ug',
  'How to Basic Fan | Beginner Balisong/Butterfly Knife Tutorial',
  484
);
const thumbRoll = squid(
  '4RGhddO3tiw',
  'How to do the Thumb Rollover + Wrist Pass | Beginner Balisong/Butterfly Knife Tutorial',
  373
);
const aerials = squid(
  'bVd30EKpWec',
  'How to do basic Aerials | Beginner Balisong / Butterfly Knife Tutorial',
  495
);
const eightBall = squid(
  '7FeMuTpR8jU',
  'How to do the Helix and Behind the 8 Ball | Beginner Balisong / Butterfly Knife Tutorial',
  428
);
const reverses = squid(
  'Jw7MhVGscOw',
  'How to do the Reverse 8Ball and Reverse Helix │ Intermediate Balisong/Butterfly Knife Tutorial',
  398
);

export const balisong: Hobby = {
  id: 'balisong',
  name: 'Balisong',
  tracks: [
    { id: 'open', name: 'Openings' },
    { id: 'roll', name: 'Rollovers' },
    { id: 'chap', name: 'Chaplins' },
    { id: 'twirl', name: 'Twirls' },
    { id: 'fan', name: 'Fans' },
    { id: 'air', name: 'Aerials' }
  ],
  stages: [
    { name: 'First day', basis: 'Squid Industries first openings; WIRED level 1' },
    { name: 'Beginner', basis: 'Squid Industries beginner list; WIRED levels 2 to 5' },
    { name: 'Building', basis: 'Big Flips beginner series; Squid Industries beginner list' },
    { name: 'Linking', basis: 'WIRED levels 6 to 10; Squid Industries beginner list' },
    { name: 'Airtime', basis: 'WIRED levels 11 to 15; Squid Industries intermediate list' },
    { name: 'Advanced', basis: 'WIRED level 17; Big Flips advanced series' },
    { name: 'Pro', basis: 'WIRED level 18 and up; Squid Industries advanced list' }
  ],
  sources: {
    squid: {
      title: 'Squid Industries: balisong trick directory',
      url: 'https://www.squidindustries.co/pages/balisong-trick-learn-page'
    },
    wired: {
      title: 'WIRED: 24 levels of balisong tricks, with Corbin Lovins',
      url: 'https://www.youtube.com/watch?v=15D_LWIguL8',
      bare: true
    },
    flipsB: {
      title: 'Big Flips: beginner series',
      url: 'https://www.youtube.com/playlist?list=PLHiueU_hUKFwM6kV8WTVF9fBGpIeat8Ba',
      bare: true
    },
    flipsI: {
      title: 'Big Flips: intermediate series',
      url: 'https://www.youtube.com/playlist?list=PLHiueU_hUKFzS56XFkXjZtWrvRrVJTXYl',
      bare: true
    },
    flipsA: {
      title: 'Big Flips: advanced series',
      url: 'https://www.youtube.com/playlist?list=PLHiueU_hUKFwFGH3wTaHP76WHSsyS28tq',
      bare: true
    },
    kpl: {
      title: 'Knife Pivot Lube: the balisong glossary',
      url: 'https://knifepivotlube.com/blogs/knife-pivot-lube/the-balisong-glossary'
    },
    anatomy: {
      title: 'Balisong Butterfly: every part explained',
      url: 'https://balisongbutterfly.com/balisong-anatomy-parts-explained'
    },
    terms: {
      title: 'BaliTutor: balisong terms, handles and grips',
      url: 'https://www.youtube.com/watch?v=z-DIGIwrn5Q',
      bare: true
    },
    roll: {
      title: 'Squid Industries: thumb rollover and wrist pass',
      url: 'https://www.youtube.com/watch?v=4RGhddO3tiw',
      bare: true
    },
    ladder: {
      title: 'Squid Industries: reverse infinity ladder, on finger slots',
      url: 'https://www.youtube.com/watch?v=IqDpU1F1m1Q',
      bare: true
    },
    combos: {
      title: 'Squid Industries: three combos every flipper should learn',
      url: 'https://www.youtube.com/watch?v=uzXvZICwxIQ',
      bare: true
    },
    bigY2k: {
      title: 'Big Flips: Y2K thumb roll',
      url: 'https://www.youtube.com/watch?v=Cb7OKgkGSxA',
      bare: true
    },
    bigZen: {
      title: 'Big Flips: zen rollover',
      url: 'https://www.youtube.com/watch?v=qwh38qUlvMo',
      bare: true
    },
    bigChoker: {
      title: 'Big Flips: choker fan',
      url: 'https://www.youtube.com/watch?v=va_oJTLX8zY',
      bare: true
    },
    bigKiss: {
      title: 'Big Flips: kiss goodbye',
      url: 'https://www.youtube.com/watch?v=LxNe8UQWeQA',
      bare: true
    }
  },
  skills: [
    {
      id: 'parts',
      name: 'Parts of the trainer',
      track: 'open',
      stage: 0,
      what: 'Two handles swing around a comb or blunt blade. Learn which is the safe handle and which is the bite handle.',
      steps: [
        'The pivots are the two pins the handles turn on. The tang is the end of the comb between them.',
        'The safe handle closes on the spine, the smooth back. The bite handle closes on the edge side.',
        'On a comb, count the teeth as the edge: the handle they close into is the bite handle.',
        'A latch holds the handles shut and is usually on the bite handle. Check yours, then mark that handle.'
      ],
      wrong: [
        [
          'You trust the latch to name the handle',
          'Some have it on the safe handle. Close it slowly and see where the teeth go.'
        ],
        ['You lose track between tricks', 'Put tape or a ring on the bite handle.']
      ],
      needs: {},
      levels: [],
      tutorial: benshamin,
      read: ['kpl', 'anatomy', 'terms']
    },
    {
      id: 'grips',
      name: 'Grips and slots',
      track: 'open',
      stage: 0,
      what: 'Standard grip, icepick grip, the pen pinch for rolls, and the finger gaps that the handles travel through.',
      steps: [
        'Standard grip: safe handle in your hand, comb coming out of the top of your fist.',
        'Icepick grip: the same hold turned over, comb coming out of the bottom.',
        'Pen grip: pinch one handle between thumb and index finger, a little below the pivot.',
        'A slot is the gap between two fingers, such as index and middle. Notice which slot the handle sits in.'
      ],
      wrong: [
        ['Your fist is clenched tight', 'Hold only firmly enough that the free handle can swing.']
      ],
      needs: { parts: 'own' },
      levels: [['wired', 'Level 1, the three positions']],
      tutorial: benshamin,
      read: ['terms', 'roll', 'ladder']
    },
    {
      id: 'basic-open',
      name: 'Basic open and close',
      track: 'open',
      stage: 0,
      what: 'Two swings and a flip take it from closed to open. The same moves close it again.',
      steps: [
        'Thumb on the safe handle. Free your four fingers and swing the bite handle out to your knuckles.',
        'Turn your hand over it and drop your hand a little, so the comb swings to the front.',
        'Keep your thumb out of the way and flick the bite handle up into your fingers.',
        'To close, hold the safe handle again and do the same swings.'
      ],
      wrong: [
        [
          'It keeps hitting the back of your hand',
          'Scoop your hand down as the handle comes round.'
        ],
        ['The handle lands on your thumb', 'Move the thumb out of its path before the last flick.']
      ],
      needs: { grips: 'own' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsB', '#1']
      ],
      tutorial: { ...benshamin, show: [169, 179] }
    },
    {
      id: 'quickdraw',
      name: 'Quickdraw',
      track: 'open',
      stage: 0,
      what: 'The fastest open: drop the free handle and change your grip while it swings.',
      steps: [
        'Hold the safe handle as for the basic open and free your four fingers.',
        'Swing your hand up so the bite handle keeps travelling.',
        'While it is in the air, wrap your fingers under the safe handle and lift your thumb away.',
        'Catch the bite handle. Close it the same way.'
      ],
      wrong: [
        ['Your hand is in the way of the handle', 'Change grip during the swing, not after it.']
      ],
      needs: { 'basic-open': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsB', '#11']
      ],
      tutorial: { ...benshamin, show: [332, 339] }
    },

    {
      id: 'icepick-open',
      name: 'Icepick opening',
      track: 'open',
      stage: 1,
      what: 'An open that finishes in icepick grip, comb out of the bottom of your fist.',
      steps: [
        'Icepick grip, with the safe handle on the far side and the bite handle towards you.',
        'Move your thumb out of the way and let the bite handle drop.',
        'As it comes down, twist your wrist with a small flick so the trainer turns over.',
        'Swing it back up and catch it with your thumb.'
      ],
      wrong: [['It dies at the bottom', 'Flick as it falls instead of only turning your wrist.']],
      needs: { 'basic-open': 'own', grips: 'own' },
      levels: [['squid', 'Beginner']],
      tutorial: yt(
        'YqB3cWc4E0s',
        'Spar7an Flips',
        'Balisong Tutorial | Icepick Opening',
        281,
        [250, 258]
      )
    },

    {
      id: 'thumb-roll',
      name: 'Thumb rollover',
      track: 'roll',
      stage: 1,
      what: 'The free end swings right round your thumb while your other fingers get out of the way.',
      steps: [
        'Pinch the bite handle like a pen, a little below the pivot, so the rest swings freely.',
        'Flick the safe handle out with your wrist, towards your thumb.',
        'As it nears your thumb, open your fingers and let it ride round into your hand.',
        'Grab the safe handle, dip your hand, then swing the bite handle up.'
      ],
      wrong: [
        [
          'It never makes it round',
          'Pinch below the pivot, not on it or mid-handle, and flick from the wrist.'
        ]
      ],
      needs: { 'basic-open': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 2']
      ],
      tutorial: { ...thumbRoll, show: [109, 125], only: true }
    },
    {
      id: 'wrist-pass',
      name: 'Wrist pass',
      track: 'roll',
      stage: 1,
      what: 'Turn your wrist away instead of stopping the swing, so the edge side never lands on your fingers.',
      steps: [
        'Do a thumb rollover from the safe handle, so that you end up catching the bite handle.',
        'Do not stop the swing there: dip your hand and turn your wrist over.',
        'The comb passes under your hand and swings back, where you catch it.'
      ],
      wrong: [
        [
          'The comb still hits your fingers',
          'Do it slowly and keep turning the hand down, never up.'
        ]
      ],
      needs: { 'thumb-roll': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsB', '#10']
      ],
      tutorial: { ...thumbRoll, show: [207, 228], only: true }
    },
    {
      id: 'index-roll',
      name: 'Index rollover',
      track: 'roll',
      stage: 1,
      what: 'The same roll as on the thumb, but around the index finger.',
      steps: [
        'Standard grip on either handle, about an inch below the pivot. Tip the tang towards you.',
        'Swing the other handle out so it meets your index between the first two knuckles.',
        'Let go with your thumb for a moment, point the index up and let it fly round.',
        'Scoop your thumb under the handle coming back and pinch it.'
      ],
      wrong: [
        [
          'It stalls and falls off',
          'You hold too near the pivot or throw too slowly. Move down a little.'
        ],
        ['It flies out of your hand', 'Release only just before the handle meets your finger.']
      ],
      needs: { 'thumb-roll': 'own' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsI', '#1']
      ],
      tutorial: squid(
        'n75YZ81QF74',
        'How to do the Index Rollover | Beginner Balisong Tutorial',
        452,
        [190, 199]
      )
    },
    {
      id: 'y2k',
      name: 'Y2K',
      track: 'roll',
      stage: 2,
      what: 'The thumb rollover held upright, from the bite handle.',
      steps: [
        'Pinch the bite handle like a pen, trainer upright.',
        'Throw the safe handle down with your wrist, so it swings up round your thumb.',
        'Just before it hits, let go with the other fingers. Only the thumb stays in.',
        'Catch the safe handle, clear your thumb and flip it open.'
      ],
      wrong: [
        [
          'It rolls low on your thumb and looks heavy',
          'Low is fine at first. Raise it as the catch gets reliable.'
        ]
      ],
      needs: { 'thumb-roll': 'wired' },
      levels: [
        ['wired', 'Level 2'],
        ['flipsB', '#14']
      ],
      tutorial: balitube(
        '7wTDQhDI71M',
        'Y2K Butterfly Knife Tutorial Beginner! Learn The Y2K Balisong Trick How To Flip',
        125
      ),
      read: ['bigY2k', 'wired']
    },
    {
      id: 'zen',
      name: 'Zen rollover',
      track: 'roll',
      stage: 2,
      what: 'A thumb rollover from the safe handle, so it has to finish with a wrist pass.',
      steps: [
        'Pinch the safe handle like a pen. Learn it flat first; upright is much harder.',
        'Fling the bite handle out round your thumb and let go of the safe handle.',
        'Catch the bite handle.',
        'Turn your palm down and dip, so the comb passes under your hand.'
      ],
      wrong: [
        [
          'The comb comes at your fingers',
          'Practise the wrist pass alone first, and never tilt upwards.'
        ]
      ],
      needs: { y2k: 'bigZen', 'wrist-pass': 'bigZen' },
      levels: [
        ['wired', 'Level 2'],
        ['flipsI', '#6']
      ],
      tutorial: balitube(
        'eyP8qG4Pjj4',
        'Zen Rollover Balisong Tutorial | EASY BUTTERFLY KNIFE TRICKS',
        288
      ),
      read: ['bigZen', 'roll']
    },
    {
      id: 'half-orbit',
      name: 'Half orbit',
      track: 'roll',
      stage: 2,
      what: 'A backwards thumb roll that bounces off your little finger and ends in icepick grip.',
      steps: [
        'Hold the bite handle high, near the pivot, and swing the safe handle and comb out.',
        'Throw it back over your thumb with a pull towards you, and open your four fingers.',
        'Catch the safe handle so the spine bounces off your little finger.',
        'Swing the bite handle up and catch it in icepick grip.'
      ],
      wrong: [
        [
          'It does not get onto the thumb',
          'Release and pull in one motion, holding near the pivot.'
        ]
      ],
      needs: { 'thumb-roll': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsB', '#14.5']
      ],
      tutorial: squid('Rh1XuY40ASA', 'How to do the Half Orbit | Beginner Balisong Tutorial', 188)
    },
    {
      id: 'reverse-thumb',
      name: 'Reverse thumb roll',
      track: 'roll',
      stage: 2,
      what: 'The thumb rollover going the other way round, also called the orbit.',
      steps: [
        'Pinch the bite handle, as for the thumb rollover.',
        'Swing forward, so the safe handle goes over your thumb the other way.',
        'Get your fingers out of the way and catch the safe handle.',
        'Let it drop, move your thumb, and bring the bite handle forward.'
      ],
      wrong: [
        ['Your fingers block the turn', 'Keep all of them open until the safe handle arrives.']
      ],
      needs: { 'thumb-roll': 'tutorial' },
      levels: [['flipsI', '#2, as orbit']],
      tutorial: squid(
        'A7VLJUx26iY',
        'How to do the Reverse Thumb Rollover │ Beginner Balisong/Butterfly Knife Tutorial',
        44
      )
    },
    {
      id: 'whip',
      name: 'Whip rollover',
      track: 'roll',
      stage: 2,
      what: 'An index rollover whipped round straight into a thumb rollover.',
      steps: [
        'Flick the bite handle out and roll it over your index finger.',
        'Catch the bite handle between thumb and index, middle finger just supporting it.',
        'Whip the rest up with your wrist and twist it over.',
        'Go straight into a thumb rollover.'
      ],
      wrong: [
        [
          'The two rolls do not join',
          'Stop after the first, then whip. Shorten the pause each time.'
        ]
      ],
      needs: { 'index-roll': 'tutorial', 'thumb-roll': 'tutorial' },
      levels: [['squid', 'Beginner']],
      tutorial: squid(
        'rlMw2xrHSfw',
        'How to do the Whip Rollover | Beginner Balisong / Butterfly Knife Tutorial',
        280
      )
    },
    {
      id: 'helix',
      name: 'Helix',
      track: 'roll',
      stage: 3,
      what: 'Behind the 8 ball with rolls instead of chaplins: round your index under the hand, then your thumb.',
      steps: [
        'From the safe handle flick out twice, then put your index on the outside of the safe handle.',
        'Let it roll round your index, under your hand.',
        'Make a ring with thumb and index, so it passes straight onto your thumb.',
        'Finish with a thumb rollover and a wrist pass.'
      ],
      wrong: [
        [
          'It drops between finger and thumb',
          'Practise the index part and the thumb part alone, then join them.'
        ]
      ],
      needs: { bt8b: 'wired', 'wrist-pass': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 7'],
        ['flipsA', '#2']
      ],
      tutorial: eightBall
    },
    {
      id: 'reverse-helix',
      name: 'Reverse helix',
      track: 'roll',
      stage: 5,
      what: 'A reverse thumb roll that runs straight into an index roll under your hand.',
      steps: [
        'From the safe handle do one full reverse thumb roll.',
        'Stop the safe handle with your little finger and the edge of your palm.',
        'Turn your wrist over, make a ring with thumb and index, and roll once round the index.',
        'Stop the safe handle inside with your middle finger, then twist it over and close.'
      ],
      wrong: [
        [
          'The two rolls fall apart',
          'Practise the index roll alone with your wrist turned over, then add the start.'
        ]
      ],
      needs: { helix: 'tutorial', whip: 'tutorial', 'reverse-thumb': 'own' },
      levels: [['flipsA', '#26']],
      tutorial: { ...reverses, show: [205, 214] }
    },

    {
      id: 'chaplin',
      name: 'Chaplin',
      track: 'chap',
      stage: 1,
      what: 'The trainer spins round one finger that sits between the spine and the safe handle.',
      steps: [
        'Flick out as for the basic open, spine resting on your index, safe handle towards you.',
        'Make big circles with your arm: push out, then pull back towards your body.',
        'Add one turn at a time, then make the circles tighter.',
        'Stop it with your thumb or middle finger and grab the safe handle.'
      ],
      wrong: [
        ['It turns the wrong way', 'Push out and pull in. That sets the direction.'],
        ['It flies or drops off', 'Start with wide, slow circles before speeding up.']
      ],
      needs: { 'basic-open': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 3'],
        ['flipsI', '#8']
      ],
      tutorial: squid(
        'lcwrmU22j60',
        'How to do the Chaplin | Beginner Balisong/Butterfly Knife Tutorial',
        440,
        [140, 149]
      )
    },
    {
      id: 'finger-chaplin',
      name: 'Other-finger chaplins',
      track: 'chap',
      stage: 3,
      what: 'The same chaplin on your middle, ring or little finger.',
      steps: [
        'Set the spine and safe handle over the new finger.',
        'Use the same push out and pull in as on your index.',
        'Find where the other fingers need to go; it differs for each one.',
        'Start with big circles, flat or upright.'
      ],
      wrong: [['A weak finger stalls it', 'Start with single turns and add one at a time.']],
      needs: { chaplin: 'tutorial' },
      levels: [],
      tutorial: squid(
        'lcwrmU22j60',
        'How to do the Chaplin | Beginner Balisong/Butterfly Knife Tutorial',
        440
      )
    },
    {
      id: 'bt8b',
      name: 'Behind the 8 ball',
      track: 'chap',
      stage: 3,
      what: 'A turn round the index, one round the thumb, then a thumb rollover.',
      steps: [
        'From the safe handle flick out flat and put your index on the inside of the safe handle.',
        'One turn under your hand round the index, ring with thumb and index, and land it on the thumb.',
        'One turn round the thumb, catch the safe handle and turn your wrist over.',
        'Thumb rollover, then a wrist pass to finish.'
      ],
      wrong: [
        [
          'You lose it going to the thumb',
          'Touch index tip to thumb tip, like an OK sign, before it crosses.'
        ]
      ],
      needs: { chaplin: 'own', 'wrist-pass': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 6'],
        ['flipsI', '#16']
      ],
      tutorial: eightBall
    },
    {
      id: 'reverse-bt8b',
      name: 'Reverse 8 ball',
      track: 'chap',
      stage: 5,
      what: 'Behind the 8 ball the other way round: a reverse turn on the thumb, then one on the index.',
      steps: [
        'From the safe handle flick out, turn your hand over and do one reverse turn on the thumb.',
        'Stop it with your hand, then make a ring with thumb and index.',
        'Do a single chaplin on the index finger, with your hand still turned over.',
        'Catch the safe handle and bring the bite handle up.'
      ],
      wrong: [
        ['It falls between thumb and index', 'Close the ring before the trainer crosses over.']
      ],
      needs: { bt8b: 'tutorial', whip: 'tutorial' },
      levels: [
        ['wired', 'Level 17'],
        ['flipsA', '#17']
      ],
      tutorial: { ...reverses, show: [113, 122] },
      read: ['wired']
    },

    {
      id: 'basic-twirl',
      name: 'Basic twirl',
      track: 'twirl',
      stage: 1,
      what: 'Over your index finger, thumb slips behind the safe handle, and flick it open.',
      steps: [
        'From the safe handle flick out, with your index out of the way.',
        'Put your index inside the safe handle and swing the rest over it.',
        'Bring your thumb round behind the safe handle, helping with your middle finger.',
        'Flick and catch it open.'
      ],
      wrong: [
        [
          'Your thumb cannot get behind',
          'Push the handle a little with your middle finger to make room.'
        ]
      ],
      needs: { chaplin: 'own' },
      levels: [],
      tutorial: squid(
        'c_DwlfArlxg',
        'How to do the Basic Twirl | Butterfly Knife / Balisong Tutorial | YouTube Shorts',
        58,
        [44, 52]
      )
    },
    {
      id: 'backhand-twirl',
      name: 'Backhand twirl',
      track: 'twirl',
      stage: 2,
      what: 'Out over the index and back, then the hand turns round the handle and throws it up.',
      steps: [
        'Swing out from the safe handle and put your index between the safe handle and the spine.',
        'Swing back the other way and hold the safe handle between index and middle finger.',
        'Put your thumb on that handle below them and twist your hand round, middle finger away.',
        'Take it between index and thumb and throw it up.'
      ],
      wrong: [
        ['Your middle finger is in the way', 'Lift it out while your hand is still turning.']
      ],
      needs: { 'basic-twirl': 'own' },
      levels: [['flipsB', '#6']],
      tutorial: balitube('r2nc-crpZL0', 'BackHand Twirl Tutorial! EASY BUTTERFLY KNIFE TRICKS', 195)
    },
    {
      id: 'full-twirl',
      name: 'Full twirl',
      track: 'twirl',
      stage: 2,
      what: 'One handle walks from the index and middle slot to the middle and ring slot, and back.',
      steps: [
        'Swing it out, rest it on your index, middle finger on the other side of the safe handle.',
        'Pull the index towards you, put your ring finger in place and take the index out.',
        'Pull your middle finger towards you and throw the bite handle up over it.',
        'Go back the same way to your index, then swing it open.'
      ],
      wrong: [
        ['You drop it between fingers', 'Have the new finger in place before the old one leaves.']
      ],
      needs: { 'basic-twirl': 'own', chaplin: 'own' },
      levels: [
        ['wired', 'Level 4'],
        ['squid', 'Beginner'],
        ['flipsB', '#16']
      ],
      tutorial: balitube(
        'spm423IsQZw',
        'Full Twirl Balisong Tutorial | EASY BUTTERFLY KNIFE TRICKS',
        156
      )
    },
    {
      id: 'murnax',
      name: 'Murnax ladder',
      track: 'twirl',
      stage: 4,
      what: 'One handle climbs from your little finger up through every finger to your thumb.',
      steps: [
        'Flick out, then grip near the end of the handle with thumb and middle finger.',
        'Swing it down, take the handle with your little finger and carry the swing up.',
        'Walk it up: middle finger takes over from little, then index from ring.',
        'Take it with thumb and index, stop it over the index and open.'
      ],
      wrong: [
        [
          'It slides out of your fingers',
          'Stay on the very ends of the handles. Textured ends help.'
        ],
        ['The little finger gives out', 'Drill the first three rungs alone until they work.']
      ],
      needs: { 'full-twirl': 'tutorial' },
      levels: [
        ['squid', 'Intermediate'],
        ['wired', 'Level 11, ladder'],
        ['flipsA', '#20']
      ],
      tutorial: squid(
        'xIOAKq3eU-4',
        'How to do the Murnax Ladder | Intermediate Balisong/Butterfly Knife Tutorial',
        414
      )
    },
    {
      id: 'kiss-goodbye',
      name: 'Kiss goodbye',
      track: 'twirl',
      stage: 5,
      what: 'A long twirl in five parts that works the little finger and ends in a stretched index roll.',
      steps: [
        'Throw it over your lower fingers and back over the index, thumb behind, and twist it down.',
        'Twist it over with your middle finger and catch a short chaplin with the ring finger.',
        'Ring finger throws it round to the little finger, which flips it back over the middle.',
        'Snake your index under the safe handle and roll it round to catch the bite handle.'
      ],
      wrong: [
        [
          'It is too much to hold at once',
          'Learn the five parts one by one and join them afterwards.'
        ]
      ],
      needs: { 'full-twirl': 'bigKiss', 'index-roll': 'bigKiss' },
      levels: [
        ['squid', 'Intermediate'],
        ['flipsA', '#19']
      ],
      tutorial: squid(
        'uyxb8YE_UBo',
        'How to do the Kiss Goodbye | Intermediate Balisong / Butterfly Knife Tutorial',
        396
      ),
      read: ['bigKiss']
    },

    {
      id: 'fan',
      name: 'Fan',
      track: 'fan',
      stage: 1,
      what: 'Hold one handle very loosely and keep everything else spinning round it.',
      steps: [
        'Hold the safe handle, flick the bite handle out. Index near the top, lower fingers curled.',
        'Start the swing with your wrist, or twist the safe handle with thumb and index.',
        'The bite handle swings up towards your face and down again. Bob your hand with its weight.',
        'To stop, slow down and dip, so the spine settles on your fingers.'
      ],
      wrong: [
        ['It jams after one turn', 'Loosen your grip so the safe handle can turn in your fingers.']
      ],
      needs: { 'basic-open': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 5'],
        ['flipsB', '#2']
      ],
      tutorial: { ...fans, show: [131, 138] }
    },
    {
      id: 'reverse-fan',
      name: 'Reverse fan',
      track: 'fan',
      stage: 1,
      what: 'The fan spinning the other way, with the bite handle going away from you.',
      steps: [
        'Set up as for the fan: safe handle, flicked out into a T shape.',
        'Pull back a little on a slant, so the bite handle turns away from your face.',
        'Bob your hand up and down to keep it going. Slow down to stop.'
      ],
      wrong: [
        [
          'It will not start',
          'Put your thumb on the edge of the safe handle and twist it like a screwdriver.'
        ]
      ],
      needs: { fan: 'tutorial' },
      levels: [
        ['squid', 'Beginner, with the fan'],
        ['flipsB', '#20']
      ],
      tutorial: { ...fans, show: [262, 271] }
    },
    {
      id: 'fan-transfer',
      name: 'Fan transfer',
      track: 'fan',
      stage: 3,
      what: 'Pass it to your other hand in the middle of a fan.',
      steps: [
        'Fan from the safe handle and slow it down.',
        'Reach over the top with your other hand and take the bite handle.',
        'Push the safe handle up with your first hand, so it fans in the new one.',
        'Keep that hand open and let the safe handle come back into your palm.'
      ],
      wrong: [
        [
          'Your other hand cannot reach the handle',
          'Bend your fanning wrist so the handle faces that hand.'
        ]
      ],
      needs: { fan: 'tutorial', 'reverse-fan': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 16, transfers']
      ],
      tutorial: squid(
        'nwCj1yK_ocA',
        '3 Simple Fan Combos | Beginner Balisong/Butterfly Knife Tutorial',
        566
      )
    },
    {
      id: 'choker-fan',
      name: 'Choker fan',
      track: 'fan',
      stage: 4,
      what: 'A fan under your hand while the held handle swaps between fingers.',
      steps: [
        'Pinch the safe handle low with thumb and middle finger and twist to start a strong spin.',
        'Move it to middle and ring fingers, then turn your palm down and away.',
        'Swap the ring finger for the index, then bring your thumb back against the safe handle.',
        'Finish with a thumb rollover.'
      ],
      wrong: [
        ['The spin dies', 'Start with a hard twist, then pinch as lightly as you can.'],
        ['The roll tips over', 'Start the move low and finish high.']
      ],
      needs: { fan: 'wired' },
      levels: [
        ['squid', 'Intermediate'],
        ['wired', 'Level 15'],
        ['flipsA', '#17.1']
      ],
      tutorial: squid(
        'khyeXXRBGWU',
        'How to do the Choker Fan | Intermediate Balisong/Butterfly Knife Tutorial',
        499
      ),
      read: ['bigChoker', 'wired']
    },

    {
      id: 'basic-aerial',
      name: 'Basic aerial',
      track: 'air',
      stage: 2,
      what: 'Toss it from an open swing, let it turn once in the air and catch it.',
      steps: [
        'Hold the bite handle and flick out, dipping your hand.',
        'Swing the loose handle up, and push forward and down a little as you let go.',
        'Hold your hand open. After one clean turn the bite handle lands in your palm.'
      ],
      wrong: [['It goes up without turning', 'Give it a real swing instead of only lifting it.']],
      needs: { 'basic-open': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 9'],
        ['flipsB', '#17']
      ],
      tutorial: aerials
    },
    {
      id: 'icepick-aerial',
      name: 'Icepick aerial',
      track: 'air',
      stage: 2,
      what: 'An aerial with an extra half turn, caught in icepick grip.',
      steps: [
        'Hold the safe handle and let the bite handle swing.',
        'Swing it up; as it nears your thumb, let go and pull your hand back.',
        'With the handles up and comb down, reach forward and take both between thumb and fingers.'
      ],
      wrong: [['You grab too early', 'Wait. A late catch only meets the handles.']],
      needs: { 'basic-aerial': 'own' },
      levels: [
        ['wired', 'Level 9'],
        ['flipsB', '#17.5']
      ],
      tutorial: balitube(
        '8A1dD-h4_zs',
        'Icepick Aerial Tutorial | EASY BUTTERFLY KNIFE TRICKS',
        116
      )
    },
    {
      id: 'double-aerial',
      name: 'Double aerial',
      track: 'air',
      stage: 3,
      what: 'The same toss with two turns or more before the catch.',
      steps: [
        'Get one clean turn every time first.',
        'Flick the spin harder, without throwing much higher.',
        'Count the two turns, open your hand and catch.'
      ],
      wrong: [['It goes high but turns once', 'Put the effort into the flick, not the height.']],
      needs: { 'basic-aerial': 'tutorial' },
      levels: [],
      tutorial: aerials,
      read: ['combos']
    },
    {
      id: 'scissor',
      name: 'Scissor',
      track: 'air',
      stage: 3,
      what: 'Toss it and catch it between index and middle fingers, which snap together like scissors.',
      steps: [
        'From the safe handle flick out until the spine lies on your knuckles.',
        'Throw it like a basic aerial, straight up, and let it turn a little longer.',
        'At once bend your middle finger and hold your index straight, right under it.',
        'The safe handle hits your middle finger. Clamp with your index.'
      ],
      wrong: [
        ['You have to chase it', 'Use the swing and throw straight, so your hand stays under it.'],
        ['The catch is wild', 'Aim just behind the pins near the pivot.']
      ],
      needs: { 'basic-aerial': 'tutorial' },
      levels: [
        ['squid', 'Intermediate'],
        ['wired', 'Level 10'],
        ['flipsA', '#27']
      ],
      tutorial: squid(
        'v3nfEL92YjQ',
        'The ULTIMATE Guide to Scissoring | Intermediate Balisong/Butterfly Knife Tutorial',
        461
      )
    },
    {
      id: 'shortstop',
      name: 'Shortstop',
      track: 'air',
      stage: 4,
      what: 'A finisher: reverse thumb roll, ladder it over, and your thumb stops it in icepick grip.',
      steps: [
        'From the bite handle, reverse thumb roll and take it between ring and middle fingers.',
        'At once push the ring finger out, pull the middle one back and tilt your wrist.',
        'Let the comb pass and stop the bite handle with your thumb, near the end.',
        'Squeeze the handles together into icepick grip.'
      ],
      wrong: [
        [
          'It stalls and you push it with your index',
          'Spread thumb and middle finger wide, and meet the handles near their ends.'
        ]
      ],
      needs: { 'reverse-thumb': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 13'],
        ['flipsA', '#24']
      ],
      tutorial: squid(
        'HhMYdQz0638',
        'How to do the Shortstop | Beginner Balisong/Butterfly Knife Tutorial',
        341
      )
    },
    {
      id: 'double-scissor',
      name: 'Double scissor',
      track: 'air',
      stage: 6,
      what: 'A scissor, then a flick into one more turn and the same catch.',
      steps: [
        'Throw a scissor straight, at a speed you are comfortable with.',
        'Catch it near the pivot and fling it up again at about the same speed.',
        'Catch it in exactly the same place and end there. Add the full twirl later.'
      ],
      wrong: [
        [
          'It twists or flies out of control',
          'You flung it too fast. Match the speed of the first throw.'
        ],
        ['It does not make the full turn', 'Too slow. Give it a little more.']
      ],
      needs: { scissor: 'tutorial' },
      levels: [
        ['squid', 'Advanced'],
        ['flipsA', '#28']
      ],
      tutorial: squid(
        'aDncdZHP2OQ',
        'How to Double Scissor | Advanced Balisong / Butterfly Knife Tutorial',
        247,
        [7, 13]
      )
    },
    {
      id: 'gunslinger',
      name: 'Gunslinger',
      track: 'air',
      stage: 6,
      what: 'A scissor thrown behind your back to the other hand, and back again.',
      steps: [
        'Hold the safe handle and step forward on the side that will catch.',
        'Throw a scissor and catch it behind your back with your other hand.',
        'Throw it from behind your back to the first hand and scissor it again.'
      ],
      wrong: [
        [
          'You cannot reach it behind you',
          'Move the back hand forward a little and throw a slower, higher arc.'
        ]
      ],
      needs: { scissor: 'tutorial' },
      levels: [['squid', 'Advanced']],
      tutorial: squid(
        'DWpYrfvRovg',
        'Gun Slinger - Squid Industries Balisong Tutorial (Advanced) by @SeijiBrown !',
        188
      )
    }
  ]
};
