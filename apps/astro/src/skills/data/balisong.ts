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
      what: 'Two handles pivot around a comb or blunt blank, with a safe handle on the spine side and a bite handle on the edge side.',
      steps: [
        'Use a comb or blunt trainer. Its pivots are the joints the handles rotate around.',
        'The tang is the end of the comb or blunt blank between those two pivots.',
        'The safe handle closes on the smooth spine. The bite handle closes on the edge side.',
        'On a comb, count the teeth as the edge: the handle they close into is the bite handle.',
        'A latch is usually on the bite handle. Confirm which handle faces the teeth or marked edge, then mark it.'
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
      tutorial: { ...benshamin, show: [75, 93] },
      read: ['kpl', 'anatomy', 'terms']
    },
    {
      id: 'grips',
      name: 'Grips and slots',
      track: 'open',
      stage: 0,
      what: 'Learn the standard, icepick and pen grips, plus the finger gaps that the trainer travels through.',
      steps: [
        'In standard grip, hold the safe handle so the comb comes out above your fist.',
        'In icepick grip, turn that hold over so the comb comes out below your fist.',
        'Pinch one handle between thumb and index just below its pivot for the pen grip.',
        'A slot is the gap between two fingers. Check which slot holds the handle.'
      ],
      wrong: [
        ['Your fist is clenched tight', 'Hold only firmly enough that the free handle can swing.']
      ],
      needs: { parts: 'own' },
      levels: [['wired', 'Level 1, the three positions']],
      tutorial: { ...benshamin, show: [100, 114] },
      read: ['terms', 'roll', 'ladder']
    },
    {
      id: 'basic-open',
      name: 'Basic open and close',
      track: 'open',
      stage: 0,
      what: 'Open the trainer with two swings and a flip, then use the same movements to close it.',
      steps: [
        'With the trainer closed, hold the safe handle in your right hand with your thumb on it.',
        'Open your four fingers and gently flick the bite handle toward the back of your hand.',
        'Loosen your grip enough for the free end to fall, then turn your hand over the held handle.',
        'Scoop your hand down as the free end swings to the front, clearing your knuckles.',
        "Move your thumb out of the bite handle's path and flick that handle up into your fingers.",
        'To close, keep holding the safe handle and repeat the same swings.'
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
      ja: 'クイックドロー',
      track: 'open',
      stage: 0,
      what: 'A quick opening: drop the free handle and change your grip while it swings.',
      steps: [
        'Hold the closed trainer by its safe handle, with your thumb on that handle.',
        'Open your four fingers and let the bite handle swing down.',
        'Swing your hand upwards so the free handle keeps travelling.',
        'During that swing, wrap your fingers under the held safe handle and lift your thumb clear.',
        'Catch the bite handle beside the safe handle to finish open.',
        'To close, hold the safe handle and make the same swing and grip change.'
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
      what: 'Turn a basic opening over at the end and catch the trainer in icepick grip.',
      steps: [
        'Start as for the basic open.',
        'As it swings back, turn your wrist over so the trainer rests on your palm.',
        'Wait until the two handles snap together, then let go.',
        'Let it turn half way round and catch it, comb out of the bottom of your fist.'
      ],
      wrong: [
        ['You catch only one handle', 'You let go too early. Wait for the snap.'],
        ['It drops', 'You waited too long. Let go right at the snap.']
      ],
      needs: { 'basic-open': 'tutorial', grips: 'own' },
      levels: [],
      tutorial: yt(
        'dgdk1TGRpgk',
        'Benshamin Flips',
        'Is This the Fastest Way to Ice Pick? Variation of Standard Open - Balisong Tutorial',
        181,
        [118, 127]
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
        'On a comb or blunt trainer, roll from the safe handle around your thumb and catch the bite handle.',
        'Keep that handle in your fingers as you dip your hand and turn your wrist palm down.',
        'Let the free safe handle and comb swing beneath your hand without stopping on your fingers.',
        'Keep your thumb clear and catch the safe handle beside the bite handle to finish open.'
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
        'Hold either handle with your thumb, the other fingers tucked in below the index.',
        'Swing it, so the other handle falls onto your index finger and the comb points up.',
        'Let go with your thumb and let it roll round on its own swing.',
        'Grab the opposite handle and swing the rest up.'
      ],
      wrong: [
        ['It hits your other fingers', 'Tuck them in further before you throw.'],
        ['It stops half way', 'The first throw has to carry it round. Swing a little harder.']
      ],
      needs: { 'thumb-roll': 'own' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsI', '#1']
      ],
      tutorial: balitube(
        'pmjWpUaoGUA',
        'Index Rollover Balisong Tutorial | EASY BUTTERFLY KNIFE TRICKS',
        147,
        [9, 19]
      )
    },
    {
      id: 'y2k',
      name: 'Y2K',
      track: 'roll',
      stage: 2,
      what: 'Roll the upright trainer around your thumb, starting from the bite handle.',
      steps: [
        'Pinch the bite handle like a pen, with the trainer upright.',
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
      needs: { 'thumb-roll': 'own' },
      levels: [
        ['wired', 'Level 2'],
        ['flipsB', '#14']
      ],
      tutorial: balitube(
        '7wTDQhDI71M',
        'Y2K Butterfly Knife Tutorial Beginner! Learn The Y2K Balisong Trick How To Flip',
        125,
        [7, 20]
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
        'Hold the trainer sideways in your right hand, with the pivots pointing left.',
        'Pinch only the safe handle: thumb on the face toward you, index on the back, just below the pivot.',
        'Tilt it so the bite handle falls, then swing that handle around toward your thumbnail.',
        'Release your index as the trainer reaches your thumb, and let it roll around the thumb.',
        'Catch the bite handle and immediately dip your hand, turning your palm down for the wrist pass.',
        'Move your thumb clear and catch the safe handle beside the bite handle to finish open.'
      ],
      wrong: [
        [
          'The comb comes at your fingers',
          'Practise the wrist pass alone first, and never tilt your hand upwards.'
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
        288,
        [9, 22]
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
      needs: { 'thumb-roll': 'own' },
      levels: [
        ['squid', 'Beginner'],
        ['flipsB', '#14.5']
      ],
      tutorial: squid(
        'Rh1XuY40ASA',
        'How to do the Half Orbit | Beginner Balisong Tutorial',
        188,
        [8, 18]
      )
    },
    {
      id: 'reverse-thumb',
      name: 'Reverse thumb roll',
      track: 'roll',
      stage: 2,
      what: 'Roll the trainer around your thumb in the reverse direction, also called the orbit.',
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
        44,
        [9, 19]
      )
    },
    {
      id: 'whip',
      name: 'Whip rollover',
      track: 'roll',
      stage: 2,
      what: 'An index rollover whipped round straight into a thumb rollover.',
      steps: [
        'Hold the safe handle, flick the bite handle out, and extend your index with the other fingers curled away.',
        'Release the safe handle and let the trainer roll around your index.',
        'Catch the bite handle between index and thumb, with your middle finger supporting it.',
        'Lift the free end with your wrist, turning the held handle from upright into the thumb-roll pen grip.',
        'Let that swing carry the safe handle around your thumb, releasing your index as it rolls.',
        'Catch the safe handle, dip, then move your thumb clear and swing the bite handle up to finish open.'
      ],
      wrong: [
        [
          'The two rolls do not join',
          'Stop after the first, then whip. Shorten the pause each time.'
        ]
      ],
      needs: { 'index-roll': 'own', 'thumb-roll': 'tutorial' },
      levels: [['squid', 'Beginner']],
      tutorial: squid(
        'rlMw2xrHSfw',
        'How to do the Whip Rollover | Beginner Balisong / Butterfly Knife Tutorial',
        280,
        [9, 15]
      )
    },
    {
      id: 'helix',
      name: 'Helix',
      track: 'roll',
      stage: 3,
      what: 'Roll around your index beneath your hand, then around your thumb, finishing with a wrist pass.',
      steps: [
        'Hold the safe handle, flick the free end out and back, and clear your index from its path.',
        'Put your index on the outside of the safe handle and roll the trainer around it beneath your hand.',
        'Make a ring with thumb and index tips to guide the rotation straight onto your thumb.',
        'Continue into a thumb rollover and catch the bite handle.',
        'Dip and turn your wrist palm down, letting the safe handle swing around and join it to finish open.'
      ],
      wrong: [
        [
          'It drops between finger and thumb',
          'Practise the index part and the thumb part alone, then join them.'
        ]
      ],
      needs: { bt8b: 'own', 'wrist-pass': 'tutorial' },
      levels: [
        ['squid', 'Beginner'],
        ['wired', 'Level 7'],
        ['flipsA', '#2']
      ],
      tutorial: { ...eightBall, show: [205, 223] }
    },
    {
      id: 'reverse-helix',
      name: 'Reverse helix',
      track: 'roll',
      stage: 5,
      what: 'Join a reverse thumb roll to an index roll beneath your hand.',
      steps: [
        'From the safe handle do one full reverse thumb roll.',
        'Stop the safe handle with your little finger and the edge of your palm.',
        'Turn your wrist over, make a ring with thumb and index, and roll once round the index.',
        'Stop the safe handle on its inside with your middle finger. Twist it over and swing the bite handle to it.'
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
      ja: 'チャップリン',
      track: 'chap',
      stage: 1,
      what: 'The trainer spins round one finger that sits between the spine and the safe handle.',
      steps: [
        'Hold the safe handle and flick the bite handle out as for the basic opening.',
        'Rest the spine across the middle segment of your index, with the safe handle toward you.',
        'Make wide circles with your arm, pushing out and then pulling back toward your body.',
        'Add one rotation at a time, then speed up while making the circles smaller.',
        'Stop the safe handle with your thumb or middle finger and grip it with your whole hand.',
        'Swing the bite handle up beside it to finish open.'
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
      what: 'Keep the trainer circling around your middle, ring or little finger instead of your index.',
      steps: [
        'Set the spine and safe handle over the new finger.',
        'Use the same push out and pull in as on your index.',
        'Find where the other fingers need to go. It differs for each one.',
        'Start with big circles, flat or upright.'
      ],
      wrong: [['A weak finger stalls it', 'Start with single turns and add one at a time.']],
      needs: { chaplin: 'tutorial' },
      levels: [],
      tutorial: squid(
        'lcwrmU22j60',
        'How to do the Chaplin | Beginner Balisong/Butterfly Knife Tutorial',
        440,
        [292, 304]
      )
    },
    {
      id: 'bt8b',
      name: 'Behind the 8 ball',
      track: 'chap',
      stage: 3,
      what: 'Do one index chaplin and one thumb chaplin, then a thumb rollover and wrist pass.',
      steps: [
        'Hold the safe handle and flick the bite handle and comb out horizontally, clearing thumb and index.',
        'Put your index on the inside of the safe handle, with your other fingers still gripping it.',
        'Swing the free end around your index once, curling that finger slightly as you release the other fingers.',
        'Touch thumb and index tips into a ring, guiding the rotation off the index and onto the thumb.',
        'Do one thumb chaplin, then pinch the safe handle against the middle of your thumb and palm.',
        'Turn your wrist so the side of the safe handle meets your thumb, then do a thumb rollover.',
        'Catch the bite handle and use a wrist pass to bring the safe handle beside it, finishing open.'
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
      tutorial: { ...eightBall, show: [152, 159] }
    },
    {
      id: 'reverse-bt8b',
      name: 'Reverse 8 ball',
      track: 'chap',
      stage: 5,
      what: 'Run Behind the 8 Ball backwards, circling the thumb and then the index.',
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
      what: 'Swing the trainer over your index, slip your thumb behind the safe handle, then flick it open.',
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
      what: 'Swing over your index and back, turn your hand around the held handle, then swing it open.',
      steps: [
        'Hold the safe handle, swing the bite handle out, and put your index between the safe handle and spine.',
        'Swing the free end back over your index and grip the safe handle between index and middle.',
        "Put your thumb on the middle finger's side of that handle, below both fingers.",
        'Turn your hand around the held handle, lifting your middle finger away as you turn.',
        'Keep the handle between index and thumb. Move your index onto its side, out from between the two handles.',
        'Swing the bite handle up beside the safe handle and catch both open.'
      ],
      wrong: [
        ['Your middle finger is in the way', 'Lift it out while your hand is still turning.']
      ],
      needs: { 'basic-twirl': 'own' },
      levels: [['flipsB', '#6']],
      tutorial: balitube(
        'r2nc-crpZL0',
        'BackHand Twirl Tutorial! EASY BUTTERFLY KNIFE TRICKS',
        195,
        [9, 22]
      )
    },
    {
      id: 'full-twirl',
      name: 'Full twirl',
      track: 'twirl',
      stage: 2,
      what: 'One handle walks from the index and middle slot to the middle and ring slot, and back.',
      steps: [
        'Hold the safe handle and flick the free end out and back so the spine rests on your index.',
        'Tuck your other fingers away, then put your middle finger opposite your index on the safe handle.',
        "Pull your index toward you until the handle's slot faces you.",
        'Put your ring finger into that position and release your index.',
        'Pull your middle finger toward you to swing the bite handle up over it.',
        'Push your middle finger away, replace your ring finger with your index, and swing back over the index.',
        'Grip the safe handle and swing the bite handle up beside it to finish open.'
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
        156,
        [8, 27]
      )
    },
    {
      id: 'murnax',
      name: 'Murnax ladder',
      track: 'twirl',
      stage: 4,
      what: 'Keep one handle gripped as it climbs from the ring-and-little-finger slot up to thumb and index.',
      steps: [
        "Hold the safe handle, flick the bite handle out, and pinch near the held handle's butt with thumb and middle.",
        'Swing the trainer down and curl your little finger in to grip that same butt between ring and little.',
        'Release thumb and middle, then carry the swing upwards with the handle still between ring and little.',
        'Add your middle finger on the other side of the handle and release your little finger.',
        'Continue the swing, add your index and release your ring finger, leaving the handle between index and middle.',
        'On the next swing, take the handle between thumb and index and release your middle finger.',
        'Bring your middle finger in to steady the handle and stop the free end over your index.',
        'Swing the free end down and back up, then catch both handles together to finish open.'
      ],
      wrong: [
        [
          'It slides out of your fingers',
          'Stay on the very ends of the handles. Textured ends help.'
        ],
        [
          'The little finger gives out',
          'Practise twirling into and out of the ring/little slot, then drill the first three ladder moves.'
        ]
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
        414,
        [227, 247]
      )
    },
    {
      id: 'kiss-goodbye',
      name: 'Kiss goodbye',
      track: 'twirl',
      stage: 5,
      what: 'Sweep from index to little finger and back through a reverse middle chaplin, then pinch the trainer closed.',
      steps: [
        'Hold the safe handle, flick forward, and put your index on the inside of that handle.',
        'Flick the free end back so the spine bounces over your index.',
        'Push with your middle finger to bring your thumb behind the safe handle, as in the basic twirl.',
        'Let the bite handle drop and bounce off your thumb.',
        'As it bounces, uncurl your middle finger, grip the safe handle with it, and release your index.',
        'Let the spine bounce off your middle finger, then replace your thumb with your index.',
        'Continue that momentum so the bite handle swings over your index.',
        'Push down with your middle finger and let the free end drop.',
        'Bring your ring finger in, release your index, and swing the free end over your middle finger.',
        'Push with your ring finger, then stop the inside of the safe handle with your little finger.',
        'Push the safe handle down so the bite handle drops and the safe handle comes up.',
        'Take the safe handle with your middle finger, clear your little finger, and keep the swing moving.',
        'Keep your middle finger between safe handle and spine for one reverse chaplin, following that swing.',
        'Guide the swing into an index rollover, then stop the safe handle.',
        'Flick the bite handle over and pinch its sides between your index and middle fingers.',
        'Let the blunt blank and safe handle swing together into a closed finish.'
      ],
      wrong: [
        [
          'It is too much to hold at once',
          'Learn the five parts one by one and join them afterwards.'
        ]
      ],
      phases: [
        { text: 'Enter as for the basic twirl and bounce off your thumb.', through: 4 },
        { text: 'Replace index with middle, then thumb with index.', through: 7 },
        { text: 'Carry the swing through ring and little fingers.', through: 10 },
        { text: 'Return to your middle finger for one reverse chaplin.', through: 13 },
        { text: 'Roll around your index and pinch it closed.', through: 16 }
      ],
      needs: { 'full-twirl': 'own', 'index-roll': 'bigKiss', 'basic-twirl': 'tutorial' },
      levels: [
        ['squid', 'Intermediate'],
        ['flipsA', '#19']
      ],
      tutorial: squid(
        'uyxb8YE_UBo',
        'How to do the Kiss Goodbye | Intermediate Balisong / Butterfly Knife Tutorial',
        396,
        [8, 22]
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
        'Hold the safe handle loosely and flick the bite handle out into a T shape.',
        'Keep your index near the top, your middle finger supporting the middle, and ring and little fingers low.',
        'Start with your wrist, or twist the held handle between thumb and index like a screwdriver.',
        'Let the bite handle swing up toward your face and down again, bobbing your hand with its weight.',
        'To stop, slow down and dip until the spine settles across your fingers.',
        'Swing the bite handle up beside the safe handle and catch both open.'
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
      what: 'Fan in the reverse direction, with the bite handle rotating away from your face.',
      steps: [
        'Hold the safe handle loosely in the fan grip and flick the free end out into a T shape.',
        'Pull back slightly on a diagonal so the bite handle rotates away from your face.',
        'Bob your hand up and down with the weight of the free end to keep it spinning.',
        'To stop, slow down and let the spine fall across your fingers, then swing the bite handle up and catch it.'
      ],
      wrong: [
        [
          'It will not start',
          'Put your thumb on the edge of the safe handle and twist it like a screwdriver.'
        ]
      ],
      needs: { fan: 'own' },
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
        'Fan from the safe handle in your right hand, then slow the fan down.',
        'Reach over the top with your left hand and take the bite handle.',
        'Use your right hand to push the safe handle up so the free end fans around the bite handle in your left.',
        'Open your right hand after that push and let the safe handle swing back into its palm.',
        'Keep your right grip loose. Your left hand pushes the bite handle into a palm fan, turning as in step 1.',
        'Release your left hand and let it fan in your right, then clear your fingers and catch the bite handle open.'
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
        566,
        [138, 153]
      )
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
      tutorial: { ...aerials, show: [37, 44] }
    },
    {
      id: 'icepick-aerial',
      name: 'Icepick aerial',
      track: 'air',
      stage: 2,
      what: 'Toss the trainer and catch both handles with the comb pointing down in icepick grip.',
      steps: [
        'Hold the safe handle and let the bite handle swing.',
        'Swing the bite handle up. As it nears your thumb, let go and pull your hand back.',
        'With the handles up and comb down, reach forward and take both between thumb and fingers.'
      ],
      wrong: [
        [
          'You grab too early',
          'Wait until the handles are up and the comb points down, then reach forward for both handles.'
        ]
      ],
      needs: { 'basic-aerial': 'own' },
      levels: [
        ['wired', 'Level 9'],
        ['flipsB', '#17.5']
      ],
      tutorial: balitube(
        '8A1dD-h4_zs',
        'Icepick Aerial Tutorial | EASY BUTTERFLY KNIFE TRICKS',
        116,
        [6, 17]
      )
    },
    {
      id: 'double-aerial',
      name: 'Double aerial',
      track: 'air',
      stage: 3,
      what: 'Make the trainer turn twice or more in the air before you catch it.',
      steps: [
        'Get one clean turn every time first.',
        'Flick the spin harder, without throwing much higher.',
        'Count the two turns, open your hand and catch.'
      ],
      wrong: [['It goes high but turns once', 'Put the effort into the flick, not the height.']],
      needs: { 'basic-aerial': 'tutorial' },
      levels: [],
      tutorial: { ...aerials, show: [328, 342] },
      read: ['combos']
    },
    {
      id: 'scissor',
      name: 'Scissor',
      track: 'air',
      stage: 3,
      what: 'Toss it and catch it between index and middle fingers, which snap together like scissors.',
      steps: [
        'Hold the safe handle and flick out and around until the spine rests on your knuckles.',
        'Swing and toss it straight up as for the basic aerial, allowing a little more rotation.',
        'Immediately bend your middle finger down and keep your index straight beneath the trainer.',
        'Let the safe handle meet your middle finger, then clamp it with your index.',
        'Push the safe handle forward with your index and take it in your whole hand.',
        'Swing the bite handle up beside it to finish open.'
      ],
      wrong: [
        ['You have to chase it', 'Use the swing and throw straight, so your hand stays under it.'],
        [
          'The catch is wild',
          'Aim a little behind the zen pin, below the pivots, rather than right beside the joints.'
        ]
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
        461,
        [24, 34]
      )
    },
    {
      id: 'shortstop',
      name: 'Shortstop',
      track: 'air',
      stage: 4,
      what: 'Finish a reverse thumb roll with a finger transfer and a thumb stop in icepick grip.',
      steps: [
        'Hold the bite handle and do a reverse thumb roll. The video demonstrates it left-handed.',
        'Catch the safe handle between ring and middle fingers, ready for a reverse middle chaplin.',
        'Immediately push your ring finger forward, pull your middle finger back, and tilt your wrist backwards.',
        'As the free end swings up, let the comb pass your thumb, then stop the bite handle near its butt.',
        'Spread thumb and middle finger wide so the handles meet, finishing open in icepick grip.'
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
        341,
        [209, 221]
      )
    },
    {
      id: 'double-scissor',
      name: 'Double scissor',
      track: 'air',
      stage: 6,
      what: 'Catch a scissor, flick it into another turn, and make the same catch again.',
      steps: [
        'Throw a scissor straight, at a speed you are comfortable with.',
        'Catch it as in the scissor, a little below the pivots, and fling it up again at about the same speed.',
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
      what: 'Throw a scissor behind your back to the other hand, then throw it back for another scissor.',
      steps: [
        'First practise a scissor transfer: toss from one hand and catch between the other index and middle fingers.',
        'Hold the safe handle and step forward on the side whose hand will catch behind your back.',
        'Throw a scissor, move your other hand behind your back, and catch between that index and middle finger.',
        'From behind your back, throw it back to the first hand and catch another scissor.'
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
        188,
        [106, 124]
      )
    }
  ]
};
