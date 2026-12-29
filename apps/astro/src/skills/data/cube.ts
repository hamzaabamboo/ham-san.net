import { cubeEvents } from './cube-events';
import { cubeSources } from './cube-sources';
import { allPll, beginner, coach, fingerTricks, intuitive, jp, shi, yt } from './cube-tutorial';
import type { Hobby } from './types';

export const cube: Hobby = {
  id: 'cube',
  name: "Rubik's Cube",
  ja: 'ルービックキューブ',
  tracks: [
    { id: 'hands', name: 'Turning' },
    { id: 'cross', name: 'Cross' },
    { id: 'f2l', name: 'Two layers' },
    { id: 'last', name: 'Last layer' },
    { id: 'speed', name: 'Speed' },
    { id: 'events', name: 'Events' }
  ],
  stages: [
    { name: 'Read the cube', basis: 'J Perm, move notation' },
    { name: 'First solve', basis: 'J Perm beginner method, steps 1 to 7' },
    { name: 'First CFOP', basis: 'J Perm CFOP, recommended at any level; the rest by this app' },
    {
      name: 'Full PLL',
      basis: 'J Perm CFOP, recommended for sub-45 and sub-40; the rest by this app'
    },
    {
      name: 'Full OLL',
      basis: 'J Perm CFOP, recommended for sub-30 and sub-25; the rest by this app'
    },
    { name: 'No pauses', basis: 'J Perm CFOP, recommended for sub-20 and sub-15' },
    {
      name: 'Pro',
      basis: 'J Perm sub-12 next steps and the CubeSkills advanced modules; the rest by this app'
    }
  ],
  sources: cubeSources,
  skills: [
    {
      id: 'pieces',
      name: 'Know the pieces',
      track: 'hands',
      stage: 0,
      what: "Centres show each side's colour, edges have two stickers and corners have three.",
      steps: [
        'Point at the six centres. They say which colour each side will be.',
        'Look at an edge: it has two colours. A corner has three.',
        'Hold white centre on top, ready for the first step.'
      ],
      wrong: [['You chase single stickers', 'Move whole pieces, and read all their colours.']],
      needs: {},
      levels: [['jpbeg', 'Step 1']],
      read: ['jpbeg'],
      tutorial: beginner([10, 18])
    },
    {
      id: 'face-turns',
      name: 'Read face turns',
      ja: '回転記号',
      track: 'hands',
      stage: 0,
      what: 'R L U D F B name the six sides. A plain letter is a clockwise quarter turn.',
      steps: [
        'Say the side for each letter: right, left, up, down, front, back.',
        'Turn clockwise as if you were looking straight at that side.',
        'An apostrophe turns the other way. A 2 is a half turn.',
        'Read a line of letters and turn them one by one.'
      ],
      wrong: [
        [
          'L or D goes the wrong way',
          'Turn the cube to face that side once, then copy the direction.'
        ]
      ],
      needs: {},
      levels: [],
      read: ['jpmoves', 'ja'],
      tutorial: yt(
        'xG6dl84vXig',
        'CubeHead',
        "How to Read Rubik's Cube Moves & Algorithms",
        222,
        [62, 74]
      )
    },
    {
      id: 'other-turns',
      name: 'Read the other letters',
      track: 'hands',
      stage: 0,
      what: 'Lower case turns two layers, M E S turn the middle, x y z turn the whole cube.',
      steps: [
        'r or Rw: turn the right side and the middle together.',
        'M follows L, E follows D, S follows F.',
        'x follows R, y follows U, z follows F.'
      ],
      wrong: [['M goes the wrong way', 'M moves like L, not like R.']],
      needs: {},
      levels: [],
      read: ['jpmoves'],
      tutorial: jp(
        '24eHm4ri8WM',
        "Rubik's Cube: How to Read Algorithms (Full Notation Guide)",
        183,
        [86, 96]
      )
    },
    {
      id: 'cube-setup',
      name: 'Set up your cube',
      track: 'hands',
      stage: 2,
      what: 'Tension and a drop of lube decide whether the cube follows your fingers or locks up.',
      steps: [
        'Turn one layer about 45 degrees and push the layer next to it. A well-set cube still cuts through.',
        'Stiff, with many lock-ups: too tight. Wobbly, or pieces pop out: too loose.',
        'Take off the centre caps. Clockwise tightens. Turn all six by the same amount, a quarter turn at most.',
        'Test before you turn any further.',
        'Put one or two drops of silicone lube for cubes on the core or the pieces, no more.',
        'Turn the cube a few hundred times. Then check the tension once more.'
      ],
      wrong: [
        ['It is slow straight after the lube', 'That is normal. It spreads while you turn.'],
        [
          'It feels scratchy',
          'Dust. Take the pieces out, wipe them dry and put them back in the same places.'
        ],
        ['You only have household oil', 'Leave it. WD-40 and cooking oil attack the plastic.']
      ],
      needs: { 'twist-corners': 'own' },
      levels: [],
      read: ['setup1', 'setup2'],
      tutorial: jp('WLczkv7VpwQ', "How To Setup & Customize a Rubik's Cube")
    },
    {
      id: 'finger-basics',
      name: 'Right, left and top finger tricks',
      track: 'hands',
      stage: 2,
      what: 'Turn sides with the wrist and flick the top layer with an index finger.',
      steps: [
        'Turn right and left sides with your whole wrist.',
        "Flick U with the right index finger and U' with the left.",
        'Start with both thumbs on the front. When you turn R, the right thumb goes along with the hand.'
      ],
      wrong: [
        [
          'You regrip before every top turn',
          "Do not let go of the cube. Only the index finger moves for the flick. Practise it with R U R'."
        ]
      ],
      needs: { 'twist-corners': 'jpbeg', 'face-turns': 'own' },
      levels: [['jpcfop', 'Next steps']],
      read: ['jpft', 'fingers', 'faster'],
      tutorial: fingerTricks([20, 30]),
      practice: coach('browse/guides/home-grip', 'Home grip')
    },
    {
      id: 'learn-algs',
      name: 'Make an algorithm stick',
      track: 'hands',
      stage: 2,
      what: 'Break a long algorithm into chunks, then recall it again after a break.',
      steps: [
        'Split it into short runs you already know.',
        'Watch where one pair of pieces goes while you turn.',
        'Put the cube down, come back later and recall it.',
        'Then drill it with cases that come in random order.'
      ],
      wrong: [
        [
          'You repeat it ten minutes straight',
          'Stop once it is clean. Recalling it later is the practice.'
        ]
      ],
      needs: { 'finger-basics': 'tutorial' },
      levels: [['csbeg', 'Beginner: Memorising Algorithms']],
      tutorial: jp(
        'UL4nOUWPabs',
        "Rubik's Cube: How to Learn & Memorize Algorithms Faster!",
        300,
        [30, 42]
      ),
      practice: coach('browse/guides/chunks', 'Learn in chunks')
    },
    {
      id: 'finger-more',
      name: 'Front, down and middle flicks',
      track: 'hands',
      stage: 3,
      what: 'F with a thumb or index finger, D with a ring finger, M with ring or middle finger.',
      steps: [
        'F: flick with an index finger or push with a thumb. Your hands stay where they are.',
        "D: left ring finger. D': right ring finger.",
        "M': flick downwards at the back with a ring finger.",
        'M2: ring finger, then middle finger.'
      ],
      wrong: [
        [
          'A new flick falls apart in solves',
          'Follow a normal scramble by hand and use that flick wherever it fits.'
        ]
      ],
      needs: { 'finger-basics': 'tutorial' },
      levels: [],
      read: ['jpft', 'fingers', 'faster'],
      tutorial: fingerTricks([64, 76]),
      practice: coach('sheets/triggers', 'Triggers')
    },
    {
      id: 'finger-regrip',
      name: 'Finger tricks that save regrips',
      track: 'hands',
      stage: 5,
      what: 'Middle finger U, drag U, index F from home grip and a rolling R2.',
      steps: [
        'Use the middle finger when your index finger has just flicked.',
        "Drag U with a ring finger after R' leaves your hand high.",
        'Flick F with an index finger. The pinky of that hand touches the layer behind the front, so it stays put.',
        'Need your thumb on top next? Let go with it halfway through R2 and finish with the other fingers.'
      ],
      wrong: [
        [
          'You use a new trick everywhere',
          'Keep it only where it removes a regrip or a slow reset.'
        ]
      ],
      needs: { 'finger-more': 'tutorial' },
      levels: [],
      tutorial: jp(
        'b-qDVHUA-Wc',
        "Rubik's Cube: 5 Advanced Finger Tricks for Optimal Turning",
        407,
        [108, 122]
      )
    },
    {
      id: 'white-cross',
      name: 'White cross',
      track: 'cross',
      stage: 1,
      what: 'Four white edges around the white centre, each matching its side centre.',
      steps: [
        'White centre on top. Find a white edge in the bottom layer.',
        'Turn the bottom until its other colour sits under that centre.',
        'Turn that side twice to bring it up. Do all four.',
        "Edge at the top front but flipped: F U' R U."
      ],
      wrong: [
        ['Side colours do not match', 'Check both colours of every edge before you lift it.'],
        [
          'An edge is in the middle layer',
          'Turn it down to the bottom first, then solve it as usual.'
        ]
      ],
      needs: { pieces: 'jpbeg' },
      levels: [['jpbeg', 'Step 1']],
      read: ['jpbeg'],
      tutorial: beginner([49, 59])
    },
    {
      id: 'bottom-cross',
      name: 'Cross on the bottom',
      track: 'cross',
      stage: 2,
      what: 'Build the cross underneath, so you can see the next pair and never flip the cube.',
      steps: [
        'Hold white down. Place edges in the right order, then line them up.',
        'Learn the side order: red, green, orange, blue, each right of the last.',
        "An edge on top, white facing right: R' F R drops it in.",
        'Slide the whole bottom to fit an edge in, then slide it back.'
      ],
      wrong: [
        [
          'You match each edge to its centre first',
          'Build them in order, then turn the bottom once.'
        ]
      ],
      needs: { 'white-cross': 'jpcfop' },
      levels: [['jpcross', 'Intermediate cross tips: any level']],
      read: ['jpcross'],
      tutorial: jp(
        'IWXpkfwimo0',
        "Rubik's Cube: 7 Tips For An Efficient Cross Every Solve (CFOP)",
        600,
        [94, 106]
      ),
      practice: coach('train/cross-goal', 'Cross to pairs')
    },
    {
      id: 'plan-cross',
      name: 'Plan the whole cross',
      track: 'cross',
      stage: 3,
      what: 'Read all four cross edges during inspection and solve them without searching.',
      steps: [
        'Find all four cross edges before you turn anything.',
        'Plan each as finger moves, and note what each move shifts.',
        'Close your eyes and do the whole cross.',
        'Take as long as you need at first, then cut down to 15 seconds.'
      ],
      wrong: [['You lose the last edge', 'Follow where it goes while you plan the earlier ones.']],
      needs: { 'bottom-cross': 'tutorial' },
      levels: [['jpcross', 'Intermediate cross tips: any level']],
      tutorial: yt(
        'x9Yi77y_mQ8',
        'hesacuber',
        "How to PLAN your CROSS during inspection! | Rubik's cube advanced cross tips.",
        489,
        [158, 176]
      ),
      practice: coach('train/cross-plan', 'Plan the cross')
    },
    {
      id: 'cross-tricks',
      name: 'Shorter crosses',
      track: 'cross',
      stage: 3,
      what: 'Deal early with bad edges, those on top with white facing sideways, and save moves and cube turns.',
      steps: [
        "Good edge at front right, bad one at the front of the top layer: F puts in the good one, R' the bad one.",
        'Leave the one-move edge for last.',
        'A wrong edge in the cross: insert the right one over it.',
        'Of two equal solutions, take the one that flows better.'
      ],
      wrong: [
        ['You pull an edge out, align, put it back', 'Replace it with the right edge in one go.']
      ],
      needs: { 'bottom-cross': 'tutorial' },
      levels: [['jpcross', 'Advanced cross tips, sub-40']],
      read: ['jpcross'],
      tutorial: jp('x93VB_v5ATM', "Rubik's Cube: Advanced Cross Tutorial", 608, [46, 62]),
      practice: coach('sheets/cross', 'Cross edges sheet')
    },
    {
      id: 'colour-neutral',
      name: 'Start on any colour',
      track: 'cross',
      stage: 3,
      what: 'Pick the easiest cross colour, not always white.',
      steps: [
        'Start with two: white and its opposite, yellow.',
        'Then do solves on one new colour until its pattern feels normal.',
        'Add the next colour, one at a time.'
      ],
      wrong: [
        ['Every scramble should be easy now', 'Often no cross is nice. Pick quickly and start.']
      ],
      needs: { 'plan-cross': 'own' },
      levels: [['csbeg', 'Beginner: Colour Neutrality']],
      tutorial: jp('3Rbb2H8A7ms', 'How To Be Color Neutral | Tips & Misconceptions', 601, [32, 46])
    },
    {
      id: 'xcross',
      name: 'XCross',
      track: 'cross',
      stage: 5,
      what: 'Solve the cross and the first pair in one plan.',
      steps: [
        'Look for a corner already joined to a cross edge, or a small block.',
        'Choose cross moves that do not break it.',
        'Slip its partner in while you finish the cross.'
      ],
      wrong: [
        [
          'You force it every solve',
          'Use it only when a sign is there. A plain cross is often as fast.'
        ]
      ],
      needs: { 'cross-tricks': 'jpcross', 'intuitive-f2l': 'tutorial' },
      levels: [['jpcross', 'X-Cross, sub-20']],
      tutorial: jp('P9POsBAaKd0', "Rubik's Cube: X-Cross Tutorial (CFOP)", 395, [199, 214]),
      practice: coach('browse/guides/extended-cross', 'Extended cross')
    },
    {
      id: 'first-corners',
      name: 'White corners',
      track: 'f2l',
      stage: 1,
      what: 'Finish the first layer with one four-move pattern, right or left handed.',
      steps: [
        'White cross down. Find a white corner on top.',
        'Turn the top until the corner is above its own slot.',
        "Slot at front right: repeat R U R' U' until it sits.",
        "Slot at front left: repeat L' U' L U."
      ],
      wrong: [
        [
          'A corner is stuck or twisted below',
          'Do the four moves once to pop it up, then insert it again.'
        ]
      ],
      needs: { 'white-cross': 'jpbeg' },
      levels: [['jpbeg', 'Step 2']],
      read: ['jpbeg'],
      tutorial: beginner([188, 200])
    },
    {
      id: 'second-layer',
      name: 'Second layer',
      track: 'f2l',
      stage: 1,
      what: 'Send four edges from the top into the middle layer.',
      steps: [
        'Find a top edge with no yellow. Match its front colour to the centre.',
        "It goes right: U R U' R' U' F' U F.",
        "It goes left: U' L' U L U F U' F'."
      ],
      wrong: [
        [
          'An edge is in the middle but wrong',
          'Insert any other edge there. That pushes it out to the top.'
        ]
      ],
      needs: { 'first-corners': 'jpbeg' },
      levels: [['jpbeg', 'Step 3']],
      read: ['jpbeg'],
      tutorial: beginner([283, 295])
    },
    {
      id: 'f2l-inserts',
      name: 'Four basic pair inserts',
      track: 'f2l',
      stage: 2,
      what: 'Three-move inserts that put a ready corner and edge in together.',
      steps: [
        "Front right, pieces joined: R U' R'. Front left: L' U L.",
        "Front right, pieces apart: R U R'. Front left: L' U' L.",
        'Say which of the two it is before you turn.'
      ],
      wrong: [
        [
          'The edge goes in the wrong way round',
          'Check whether the top colours match, then pick the other insert.'
        ]
      ],
      needs: { 'second-layer': 'tutorial' },
      levels: [['jpcfop', 'Step 2, F2L']],
      tutorial: intuitive([25, 36]),
      practice: coach('sheets/inserts', 'What each insert moves')
    },
    {
      id: 'intuitive-f2l',
      name: 'Intuitive F2L',
      track: 'f2l',
      stage: 2,
      what: 'Pair a corner with its edge on top and insert both, without memorised cases.',
      steps: [
        'Get both pieces into the top layer and keep the cross.',
        'White on a side: turn the top until the corner sits beside its empty slot, not above it.',
        'Turn that side so the corner goes down. Set the edge by turning the top, then turn the side back.',
        'Use one of the four basic inserts. None fits? Try the other face of that slot, or send the edge down instead.'
      ],
      wrong: [
        ['You break a finished slot', 'Lift only slots that are still empty.'],
        [
          'White faces up',
          'Match the edge to its centre, turn that side so the edge goes down, set the corner above it, turn back.'
        ]
      ],
      needs: { 'f2l-inserts': 'tutorial', 'bottom-cross': 'own' },
      levels: [['jpf2l', 'Intuitive F2L: any level']],
      read: ['jpf2l'],
      tutorial: intuitive([163, 174]),
      practice: coach('train/f2l-cube', 'F2L on the cube')
    },
    {
      id: 'back-slot',
      name: 'Fill back slots without turning round',
      track: 'f2l',
      stage: 4,
      what: 'Solve into a back slot with the right or left hand, with no cube rotation.',
      steps: [
        'Good edge, slot at the back: use only R U or L U moves.',
        'Open the back slot, put the pair in, close it.',
        'Bad edge: rotate so the slot ends at the back, not the front.',
        'Fill back slots first, so you can see the rest.'
      ],
      wrong: [
        [
          'Your hand ends up stuck after opening',
          'Try the drag finger, or regrip on purpose for that case.'
        ]
      ],
      needs: { 'intuitive-f2l': 'jpf2l' },
      levels: [['csinter', 'Intermediate: Solving Into Different F2L Slots']],
      tutorial: yt(
        '1TzHHPJ_2HY',
        'CubeHead',
        'How to Solve F2L in the Back [tips & more]',
        682,
        [257, 270]
      ),
      practice: coach('browse/guides/no-cube-turns', 'Back slots')
    },
    {
      id: 'keyhole',
      name: 'Keyhole',
      track: 'f2l',
      stage: 4,
      what: 'When one half of a slot is done, borrow another empty slot to place the other half.',
      steps: [
        'Edge home, corner missing: turn the bottom until its open corner spot lies under another empty slot.',
        "Corner home, edge missing: turn the bottom until another open corner spot lies under the edge's place.",
        'Insert the loose piece there, then turn the bottom back.'
      ],
      wrong: [['A finished slot comes undone', 'Borrow only slots that are still empty.']],
      needs: { 'intuitive-f2l': 'own' },
      levels: [['csf2l', 'Advanced: Using Keyhole in F2L']],
      tutorial: jp(
        'TWffMVBqj1w',
        "Rubik's Cube: F2L Keyhole Technique & Pseudoslotting (Beginner to Advanced)",
        474,
        [16, 32]
      )
    },
    {
      id: 'advanced-f2l',
      name: 'Pair while you take out',
      track: 'f2l',
      stage: 4,
      what: 'Join taking a piece out and pairing it into one move.',
      steps: [
        'Use any empty slot to build the pair, not only its own.',
        'Before lifting a stuck piece, place its partner so they leave joined.',
        'Learn what to do when two top pieces touch the wrong way.',
        'Insert front or back, whichever needs no rotation.'
      ],
      wrong: [
        ['You take out, split, then pair', 'Set the partner first, so one move does the work.']
      ],
      needs: { 'intuitive-f2l': 'jpf2l', 'back-slot': 'tutorial' },
      levels: [['jpf2l', 'Advanced F2L, sub-30']],
      tutorial: jp('3B_oB2YrLvk', 'Advanced F2L Tutorial (CFOP)', 514, [56, 70]),
      practice: coach('train/free-pair', 'Free pair')
    },
    {
      id: 'f2l-algs',
      name: 'Fix your worst F2L cases',
      track: 'f2l',
      stage: 5,
      what: 'Compare your own solution with a better one, case by case.',
      steps: [
        'Notice the cases where you rotate or pause.',
        'Look that case up and try the listed solution.',
        'Take a few at a time and use them in solves.'
      ],
      wrong: [
        ['You memorise the whole list', 'Understand F2L first and only replace what is slow.']
      ],
      needs: { 'advanced-f2l': 'tutorial' },
      levels: [['jpf2l', 'F2L optimization, sub-15']],
      read: ['jpf2l'],
      tutorial: jp('UKRtFQmnKfs', 'Best Algorithms For ALL F2L Cases (pdf)', 491, [272, 290]),
      practice: coach('sheets/f2l', 'F2L pairs sheet')
    },
    {
      id: 'pseudoslot',
      name: 'Pseudo slots',
      track: 'f2l',
      stage: 6,
      what: 'Solve two half slots with one pair by shifting the bottom layer.',
      steps: [
        'Find a solved corner and a solved edge in different slots.',
        'Turn the bottom so they line up as one finished slot.',
        'Solve the other two pieces as a normal pair.',
        'Turn the bottom back.'
      ],
      wrong: [
        [
          'The edge lands flipped',
          'Judge by edge direction, not by whether the colours look matched.'
        ]
      ],
      needs: { keyhole: 'own', 'advanced-f2l': 'tutorial' },
      levels: [['csf2l', 'Advanced: Multislotting']],
      tutorial: jp('49Izh9ZnBog', "Rubik's Cube: The Art of Pseudoslotting (F2L)", 806, [486, 499])
    },
    {
      id: 'edge-orientation',
      name: 'Read good and bad edges',
      track: 'f2l',
      stage: 6,
      what: 'Know at a glance whether an edge goes in with R, U and L alone.',
      steps: [
        'White down, edge on top: look at its sticker facing up.',
        'Front or back colour up there means good: U, R and L turns can insert it.',
        'Left or right colour means bad: most often you have to rotate.',
        'Last pair: count the bad yellow edges, the one in the slot too. An odd number means yours is bad.'
      ],
      wrong: [['The answer changes after y', 'Judge again after every cube rotation.']],
      needs: { 'back-slot': 'own' },
      levels: [['csf2l', 'Advanced: Edge Orientation and Rotations']],
      read: ['pseudo'],
      tutorial: yt(
        'RrrMRqchaq4',
        'CubeSkills',
        'Advanced F2L - Edge Orientation & Rotations',
        304,
        [59, 72]
      ),
      practice: coach('train/edge-orientation', 'Edge orientation')
    },
    {
      id: 'yellow-cross',
      name: 'Yellow cross',
      track: 'last',
      stage: 1,
      what: 'Turn the four top edges yellow side up.',
      steps: [
        'Look only at the yellow edges, not the corners.',
        'Line: hold it left to right. L shape: hold it back and left.',
        "Do F R U R' U' F'. Repeat until a cross shows."
      ],
      wrong: [
        ['The line runs front to back', 'Turn the top once so it runs left to right.'],
        [
          'One or three yellow edges',
          'That cannot happen on a sound cube. Check for a flipped edge.'
        ]
      ],
      needs: { 'second-layer': 'jpbeg' },
      levels: [['jpbeg', 'Step 4']],
      read: ['jpbeg'],
      tutorial: beginner([351, 362])
    },
    {
      id: 'match-cross',
      name: 'Line up the cross',
      track: 'last',
      stage: 1,
      what: 'Swap top edges until all four match their side centres.',
      steps: [
        'Turn the top until at least two edges match.',
        'Neighbours match: hold them at the back and right.',
        "Do R U R' U R U2 R', then turn the top to line up."
      ],
      wrong: [
        ['Only opposite edges match', 'Do it once from any side, then look for two neighbours.']
      ],
      needs: { 'yellow-cross': 'jpbeg' },
      levels: [['jpbeg', 'Step 5']],
      read: ['jpbeg'],
      tutorial: beginner([410, 422])
    },
    {
      id: 'place-corners',
      name: 'Place the corners',
      track: 'last',
      stage: 1,
      what: 'Move every top corner to its own spot, twisted or not.',
      steps: [
        'A corner is placed if it has the three colours around it.',
        'Hold one placed corner at front right.',
        "Do U R U' L' U R' U' L until all four are placed."
      ],
      wrong: [
        ['No corner is placed', 'Do it once from any side. One corner will be.'],
        ['Exactly two are placed', 'The cube was put together wrong. Check the pieces.']
      ],
      needs: { 'match-cross': 'jpbeg' },
      levels: [['jpbeg', 'Step 6']],
      read: ['jpbeg'],
      tutorial: beginner([465, 476])
    },
    {
      id: 'twist-corners',
      name: 'Finish the cube',
      track: 'last',
      stage: 1,
      what: 'Twist the last corners one at a time and solve the whole cube.',
      steps: [
        'Turn the cube over so yellow is underneath.',
        "Repeat R U R' U' until the front right bottom corner shows yellow down.",
        'Turn only the bottom layer to bring the next one.',
        'Finish all corners, then line up the bottom.'
      ],
      wrong: [
        [
          'Everything looks broken halfway',
          'Carry on. It comes back once the last corner is done.'
        ],
        ['You turn the whole cube', 'Turn only the bottom to fetch the next corner.']
      ],
      needs: { 'place-corners': 'jpbeg' },
      levels: [['jpbeg', 'Step 7']],
      read: ['jpbeg'],
      tutorial: beginner([514, 526])
    },
    {
      id: 'oll-edges',
      name: '2-look OLL: edges',
      track: 'last',
      stage: 2,
      what: 'Make the yellow cross in one go from any of the three shapes.',
      steps: [
        "Line, held left to right: F R U R' U' F'.",
        "L shape, held front and right: f R U R' U' f'.",
        'Dot: do the line one, then the L one.'
      ],
      wrong: [
        ['The L one does nothing useful', 'Small f turns two layers. Check how you hold the L.']
      ],
      needs: { 'yellow-cross': 'jpll' },
      levels: [['jpll', '2-look OLL: any level']],
      read: ['jpll'],
      tutorial: jp(
        'GhmYBgLoQQg',
        "Rubik's Cube: Easy 2-Look OLL Tutorial (Beginner CFOP)",
        381,
        [49, 60]
      ),
      practice: coach('browse/cases/set-2-look-oll', 'Two-look OLL cases')
    },
    {
      id: 'oll-corners',
      name: '2-look OLL: corners',
      track: 'last',
      stage: 2,
      what: 'Turn the whole top yellow with seven corner algorithms.',
      steps: [
        'Count the yellow corners facing up: none, one or two.',
        'Sune: one up at front left, yellow facing you at front right.',
        "Do R U R' U R U2 R'.",
        "Antisune: one up at back right, yellow facing you at front left. Do R U2 R' U' R U' R'.",
        'Then learn the two cases with none up and the three with two.'
      ],
      wrong: [
        [
          'The top is still mixed after it',
          'Turn the top, not the cube, until the stickers sit as learned.'
        ]
      ],
      needs: { 'oll-edges': 'jpll' },
      levels: [['jpll', '2-look OLL: any level']],
      read: ['jpll'],
      tutorial: yt('6PSBaxlBqRg', 'CubeHead', '2 Look OLL | Beginner CFOP', 403, [270, 281]),
      practice: coach('browse/cases/set-2-look-oll', 'Two-look OLL cases')
    },
    {
      id: 'pll-corners',
      name: '2-look PLL: corners',
      track: 'last',
      stage: 2,
      what: 'Put the last four corners in place with one of two algorithms.',
      steps: [
        'Look for headlights: two same-colour corners on one side.',
        "Headlights: hold them left, R U R' U' R' F R2 U' R' U' R U R' F'.",
        'No headlights anywhere: do the diagonal swap, the Y perm.'
      ],
      wrong: [['Headlights on every side', 'The corners are already done. Go on to the edges.']],
      needs: { 'oll-corners': 'tutorial' },
      levels: [['jpll', '2-look PLL: any level']],
      read: ['jpll'],
      tutorial: jp(
        'f_Yor-ydZjs',
        "Rubik's Cube: Easy 2-Look PLL Tutorial (Beginner CFOP)",
        339,
        [93, 105]
      ),
      practice: coach('browse/cases/set-2-look-pll', 'Two-look PLL cases')
    },
    {
      id: 'pll-edges',
      name: '2-look PLL: edges',
      track: 'last',
      stage: 2,
      what: 'Finish with one of four edge-only algorithms.',
      steps: [
        'One side solved: hold that bar at the back.',
        "Ua: M2 U M U2 M' U M2. Ub: M2 U' M U2 M' U' M2.",
        'No side solved and edges go straight across: M2 U M2 U2 M2 U M2.',
        "Neighbours swap: hold it so the front edge belongs left. Z perm: M' U M2 U M2 U M' U2 M2."
      ],
      wrong: [['The edges go round the wrong way', 'It was the other U perm. Do it once more.']],
      needs: { 'pll-corners': 'jpll' },
      levels: [['jpll', '2-look PLL: any level']],
      read: ['jpll'],
      tutorial: yt('ZC9nwou59ow', 'CubeHead', '2 Look PLL | Beginner CFOP', 358, [275, 286]),
      practice: coach('browse/cases/set-2-look-pll', 'Two-look PLL cases')
    },
    {
      id: 'pll-a',
      name: 'Full PLL: A perms',
      track: 'last',
      stage: 3,
      what: 'Two cases where three corners cycle and the edges stay put.',
      steps: [
        'Look for a block of four and headlights. Hold the block at the front left.',
        'Headlights at the back: Aa. Headlights on the side: Ab.',
        'Opposite colours on a side mean the headlights are across from it.',
        'Drill both from all four angles.'
      ],
      wrong: [['You take a V perm for an A', 'V has the same block but no headlights.']],
      needs: { 'pll-edges': 'jpll' },
      levels: [['jpll', 'Full PLL, sub-45']],
      read: ['jpll', 'pllsight'],
      tutorial: shi(
        'Uq9NTKXjDQ4',
        'A Perms Made Easy! Full PLL Tutorial: Aa & Ab, Recognition & Execution + AUF!',
        247,
        [113, 121]
      ),
      practice: coach('browse/cases/set-pll', 'PLL cases')
    },
    {
      id: 'pll-jft',
      name: 'Full PLL: J perms and F',
      track: 'last',
      stage: 3,
      what: 'Ja, Jb and F all show a solved side. Jb and F grow out of the T perm.',
      steps: [
        'A whole solved side plus blocks: a J perm.',
        'A whole solved side and nothing else matching: F.',
        'Learn Jb and F as changes to the T perm.',
        'Add at most two new ones a day.'
      ],
      wrong: [['New ones push out old ones', 'Keep drilling the ones you have while you add.']],
      needs: { 'pll-corners': 'jpll', 'pll-edges': 'jpll' },
      levels: [['jpll', 'Full PLL, sub-45']],
      read: ['jpll', 'pllsight'],
      tutorial: { ...allPll(), show: [204, 219] },
      practice: coach('browse/cases/set-pll', 'PLL cases')
    },
    {
      id: 'pll-r',
      name: 'Full PLL: R perms',
      track: 'last',
      stage: 3,
      what: 'Two mirrored cases with headlights and one block.',
      steps: [
        'Hold the headlights at the front. A two-sticker bar is attached to them.',
        'Bar on the left: Rb. Bar on the right: Ra.',
        'Practise U2 flicks with both hands: the algorithm uses them in turn.'
      ],
      wrong: [
        [
          'It looks like a G perm',
          'The block of an R perm touches the headlights. The block of a G perm never does.'
        ]
      ],
      needs: { 'pll-jft': 'own' },
      levels: [['jpll', 'Full PLL, sub-45']],
      read: ['jpll', 'pllsight'],
      tutorial: shi(
        'JhFxwjmtjGI',
        'R Perms Made Easy! Full PLL Tutorial: Ra & Rb, Recognition & Execution + AUF!',
        186,
        [34, 42]
      ),
      practice: coach('browse/cases/set-pll', 'PLL cases')
    },
    {
      id: 'pll-g',
      name: 'Full PLL: G perms',
      track: 'last',
      stage: 3,
      what: 'The four cases that look alike: headlights and one two-sticker block.',
      steps: [
        'Hold the headlights on the left and find the block.',
        'Block on the front side: Ga. On the back side: Gc. On the right side: Gd near you, Gb far from you.',
        'Learn the four algorithms one at a time.',
        'Note which top turn each one ends with.'
      ],
      wrong: [['All four feel the same', "Say the block's position out loud before you turn."]],
      needs: { 'pll-r': 'own' },
      levels: [['jpll', 'Full PLL, sub-45']],
      read: ['jpll'],
      tutorial: yt(
        'M0gJR5sqzQY',
        'BrodytheCuber',
        "G Perms Aren't As Hard As You Think | G Perms Tutorial",
        537,
        [167, 185]
      ),
      practice: coach('browse/cases/set-pll', 'PLL cases')
    },
    {
      id: 'pll-diagonal',
      name: 'Full PLL: diagonal swaps',
      track: 'last',
      stage: 3,
      what: 'E, V, Na and Nb, next to the Y you already have.',
      steps: [
        'No side with two matching corners means a diagonal swap.',
        'No blocks at all: E. Blocks on all four sides: an N perm.',
        'Blocks on two sides: V if both share one corner, Y if they sit apart.'
      ],
      wrong: [['You do Y for a V', 'Look for the shared corner before you pick.']],
      needs: { 'pll-a': 'own' },
      levels: [['jpll', 'Full PLL, sub-45']],
      read: ['jpll', 'pllsight'],
      tutorial: { ...allPll(), show: [289, 307] },
      practice: coach('browse/cases/set-pll', 'PLL cases')
    },
    {
      id: 'oll-dot',
      name: 'Full OLL: dots',
      track: 'last',
      stage: 4,
      what: 'The eight cases with no yellow edge facing up.',
      steps: [
        'No yellow edge on top. None, one, two or all four corners may be yellow.',
        'Read the yellow bars round the sides to tell them apart.',
        'Only the two with one yellow corner mirror each other. Build the rest from parts you know.'
      ],
      wrong: [
        ['You still use two looks on dots', 'Drill them first on their own, then mix them in.']
      ],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll'],
      tutorial: shi(
        'CkjFnxRNEu0',
        '[NEW] FULL OLL MADE EASY: DOT CASES PART 1! | Full OLL Tutorial | Mike Shi',
        360,
        [68, 87]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'oll-bolt',
      name: 'Full OLL: bolts and squares',
      track: 'last',
      stage: 4,
      what: 'The lightning bolt and square shapes, eight cases.',
      steps: [
        'Name the shape on top first: small bolt, big bolt or square.',
        'Small bolt with two side bars: keep the bolt on the left.',
        'Learn mirror pairs. Several, not all, are known algorithms with a wide first and last turn.'
      ],
      wrong: [
        [
          'The algorithm misses by one side',
          'Fix the holding angle with the side bar before you start.'
        ]
      ],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll'],
      tutorial: shi(
        'i-0D24k-P6Q',
        '[NEW] FULL OLL MADE EASY: SMALL LIGHTNING BOLTS! | Full OLL Tutorial | Mike Shi',
        390,
        [78, 90]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'oll-fish',
      name: 'Full OLL: fish and knight moves',
      track: 'last',
      stage: 4,
      what: 'The fish and knight-move shapes, eight cases.',
      steps: [
        'Fish: two yellow edges side by side and the yellow corner across from them.',
        'One two-sticker bar on the sides: hold it at the back.',
        'The yellow corner sticker facing you picks it: on the right the right-hand version, on the left the left.',
        'Two bars or none: these are the two fish with a whole yellow square. Learn them on their own.',
        'Knight move: a yellow line and one yellow corner. The four are two mirror pairs.'
      ],
      wrong: [
        ['The left version feels clumsy', 'Use the listed right-handed one from the other angle.']
      ],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll'],
      tutorial: shi(
        'KlIyvrIqd6k',
        '[NEW] FULL OLL MADE EASY: FISH SHAPES! | Full OLL Tutorial | Mike Shi',
        411,
        [364, 383]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'oll-l',
      name: 'Full OLL: L and I shapes',
      track: 'last',
      stage: 4,
      what: 'The small L and line shapes, ten cases.',
      steps: [
        'Sort by side view first: headlights, and two or three in a row.',
        'Point the headlights left or right as each case asks.',
        'The six L cases are three mirror pairs. Learn one pair per session. The four lines have no partner.'
      ],
      wrong: [['Six L cases blur together', 'Say the two side clues before you turn.']],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll'],
      tutorial: shi(
        '79SZwpZLLAo',
        '[NEW] FULL OLL MADE EASY: L SHAPES! | Full OLL Tutorial | Mike Shi',
        344,
        [43, 60]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'oll-wcp',
      name: 'Full OLL: W, C and P shapes',
      track: 'last',
      stage: 4,
      what: 'Three more shape families, eight cases.',
      steps: [
        'W: hold the yellow steps away from you. The two-sticker side bar is then on the right or on the left.',
        'C with three in a row on the side: keep that bar on the right.',
        "P with three in a row on the side: bar on the left, then f R U R' U' f'. Mirror it for the other.",
        'Watch where one F2L pair goes during the algorithm instead of reciting letters.',
        'Drill one family before you add the next.'
      ],
      wrong: [
        [
          'You mix up the mirror cases',
          'W: the hand on the side of the two-sticker bar does the turns. P with three in a row: the other hand.'
        ]
      ],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll'],
      tutorial: shi(
        'ltJUAZZge5U',
        '[NEW] FULL OLL MADE EASY: W SHAPES & C SHAPES! | Full OLL Tutorial | Mike Shi',
        332,
        [201, 220]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'oll-awkward',
      name: 'Full OLL: awkward, T and corners-up',
      track: 'last',
      stage: 4,
      what: 'The last eight shapes, which finish all 57 cases.',
      steps: [
        'Awkward shape: a small bolt plus one yellow corner. First look for headlights.',
        "Headlights: hold them at the back. Yellow edge left: R U R' U R U2 R' F R U R' U' F'. Right: mirror it.",
        'No headlights: small bolt at the back. Loose corner front right: right-hand version, front left: left.',
        "T shape, yellow corners right. Headlights: F R U R' U' F'. None: R U R' U' R' F R F'."
      ],
      wrong: [
        [
          'You stall before the algorithm',
          'Drill them in random order until the shape starts your hands.'
        ]
      ],
      needs: { 'oll-corners': 'jpll' },
      levels: [['jpll', 'Full OLL, sub-25']],
      read: ['jpll', 'jpft'],
      tutorial: shi(
        '8CV3gcoVBVo',
        '[NEW] FULL OLL MADE EASY: AWKWARD SHAPES! | Full OLL Tutorial | Mike Shi',
        397,
        [64, 84]
      ),
      practice: coach('browse/cases/set-oll', 'OLL cases')
    },
    {
      id: 'coll',
      name: 'COLL',
      track: 'last',
      stage: 6,
      what: 'With the yellow cross already there, solve all corners and leave only edges.',
      steps: [
        'Use it only when all four top edges are yellow up.',
        'Read which corners are twisted and which must swap, together.',
        'Learn one family at a time, then finish with U, Z or H perm.'
      ],
      wrong: [
        [
          'Recognition is slower than OLL then PLL',
          'Practise naming cases alone, and skip the slow Sune sets.'
        ]
      ],
      needs: { 'oll-corners': 'jpcoll', 'pll-edges': 'jpcoll' },
      levels: [['cssets', 'Advanced: COLL Algorithms']],
      read: ['jpcoll', 'zbll'],
      tutorial: yt('EnL7FkcHmik', 'CubeSkills', 'COLL - T and U Cases', 178, [7, 21]),
      practice: coach('browse/cases/set-coll', 'COLL cases')
    },
    {
      id: 'winter',
      name: 'Winter variation',
      track: 'last',
      stage: 6,
      what: 'Insert the last pair and turn the whole top yellow in one algorithm.',
      steps: [
        "Needs the yellow cross done and a pair that R U' R' would insert.",
        "Start with the easy one, all other corners yellow up: L' U2 R U R' U2 L.",
        'Add only cases you spot at once, then go straight to PLL.'
      ],
      wrong: [
        ['The top edges come out wrong', 'It only works when all top edges are already yellow up.'],
        [
          'Spotting the case takes too long',
          'Insert normally and do the OLL. That is often as fast.'
        ]
      ],
      needs: { 'f2l-inserts': 'jpwv', 'oll-corners': 'jpwv' },
      levels: [['cssets', 'Advanced: WV Algorithms']],
      read: ['jpwv'],
      tutorial: jp('rbRJWAH_pts', 'Easiest Winter Variation (OLL Skip) Cases', 384, [44, 53]),
      practice: coach('browse/cases/set-wvls', 'Winter variation cases')
    },
    {
      id: 'zbll',
      name: 'ZBLL',
      track: 'last',
      stage: 6,
      what: 'Finish any last layer that has a yellow cross in one of several hundred algorithms.',
      steps: [
        'Learn COLL first: it trains the same first look.',
        'Start with T and U cases made of two Sunes you know, one after the other.',
        'Tell them apart by the edges: a whole bar on one side, opposite colours on another.',
        'Review on a schedule, since each case is rare in solves.'
      ],
      wrong: [
        [
          'Cases fade faster than you learn them',
          'Take one subset at a time and keep reviewing the old ones.'
        ]
      ],
      needs: { coll: 'zbll' },
      levels: [['zbll', 'Worth starting once sub-15 with full OLL and PLL']],
      read: ['zbll'],
      tutorial: yt(
        'h0cmrhwuUL4',
        'BrodytheCuber',
        'How To Turn 4 Algs You Already Know Into 20+ ZBLLs',
        668,
        [90, 101]
      ),
      practice: coach('browse/cases/set-zbll', 'ZBLL cases')
    },
    {
      id: 'timing',
      name: 'Time your solves',
      track: 'speed',
      stage: 1,
      what: 'Time full solves and track an average of five instead of one lucky run.',
      steps: [
        'Scramble with white on top and green in front.',
        'Time five solves in a row.',
        'Drop the best and worst and average the other three.'
      ],
      wrong: [['You only remember your best', 'Watch the average. It shows what you can do.']],
      needs: { 'twist-corners': 'own' },
      levels: [],
      read: ['wca'],
      tutorial: yt(
        'trF_6zIzv_A',
        'SpeedyGoneCuber',
        'how does WCA calculate the average of solves?',
        80,
        [13, 31]
      ),
      practice: coach('browse/guides/averages', 'How averages work')
    },
    {
      id: 'pll-two-sides',
      name: 'Name the PLL from two sides',
      track: 'speed',
      stage: 4,
      what: 'Read the front and right stickers only and name the case.',
      steps: [
        'Find blocks, bars and headlights on the two sides you see.',
        'Headlights on one side, no bar: two colours in turn over five stickers is R, over four Ga or Gc.',
        'Already in the OLL, see if the corners need no swap, a neighbour swap or a diagonal one.',
        'Name the case and the top turn it needs together.'
      ],
      wrong: [
        [
          'You turn the top to get a familiar view',
          'Keep the cube still and learn the other angles.'
        ]
      ],
      needs: { 'pll-g': 'own', 'pll-diagonal': 'own' },
      levels: [['csll', 'Intermediate: PLL Recognition']],
      read: ['pllsight'],
      tutorial: jp('_gIAQm_B170', "Rubik's Cube: Advanced PLL Recognition", 412, [78, 90]),
      practice: coach('sheets/pll-two-sides', 'PLL from two sides')
    },
    {
      id: 'splits',
      name: 'Find your slowest part',
      track: 'speed',
      stage: 4,
      what: 'Film your solves and cut them into cross, pairs, OLL and PLL. Then train the part that stands out.',
      steps: [
        'Film twelve normal solves with cube and timer in the picture.',
        'Note four moments: cross done, fourth pair in, OLL done, last turn.',
        'Take the middle value of each part and work out its share of the whole.',
        'Compare: cross 10 to 15%, pairs 45 to 55%, last layer 30 to 40%.',
        'In the part that stands out look for the cause: a pause, a turn of the whole cube, a lock-up.',
        'Train that one cause for two weeks, 15 minutes at a time. Then film again in the same way.'
      ],
      wrong: [
        [
          'You leave out the bad solves',
          'Count them too. Drop one only when the recording failed.'
        ],
        ['You copy the seconds of a faster cuber', 'Compare the shares, not the seconds.']
      ],
      needs: { timing: 'own', 'intuitive-f2l': 'own' },
      levels: [],
      tutorial: {
        url: 'https://www.cuberpal.com/blog/cfop-solve-splits',
        by: 'CuberPal',
        title: 'CFOP Solve Splits: Cross, F2L, OLL, PLL Targets by Speed'
      }
    },
    {
      id: 'untimed',
      name: 'Untimed solves',
      track: 'speed',
      stage: 5,
      what: 'Turn just slow enough that you can watch for the next pair.',
      steps: [
        'Switch the timer off.',
        'Turn at a pace where looking ahead is hard but possible.',
        'Swap any habit you dislike while there is no pressure.'
      ],
      wrong: [['You crawl through every move', 'Speed up until it is a challenge again.']],
      needs: { 'intuitive-f2l': 'jpf2l' },
      levels: [['csinter', 'Intermediate: Slow Solves']],
      read: ['jpf2l'],
      tutorial: jp(
        'Re6viZ3qtQs',
        'What is GOOD slow turning? | Tip #6 Advanced F2L Look Ahead',
        178,
        [75, 92]
      ),
      practice: coach('train/checklist', 'Slow solves with a checklist')
    },
    {
      id: 'look-ahead',
      name: 'Look ahead',
      track: 'speed',
      stage: 5,
      what: 'Watch for the next pair while your hands finish this one.',
      steps: [
        'First do each pair without looking at it.',
        'Look away and follow one corner while you insert.',
        'Then follow its edge too.',
        'Slow your turning until you stop pausing.'
      ],
      wrong: [
        [
          'Your eyes go back to the current pair',
          'Trust your hands and look at the other side of the cube.'
        ]
      ],
      needs: { untimed: 'own', 'advanced-f2l': 'tutorial' },
      levels: [['jpf2l', 'Look ahead, sub-20']],
      read: ['jpf2l'],
      tutorial: jp('Sw3DpueJsWM', "Rubik's Cube: How to Look Ahead (F2L)", 601, [473, 492]),
      practice: coach('browse/guides/where-eyes-go', 'Where your eyes go')
    },
    {
      id: 'predict-pair',
      name: 'Predict the first pair',
      track: 'speed',
      stage: 5,
      what: 'Plan the cross and know where the first pair will be when it ends.',
      steps: [
        'Plan the cross until you can do it without looking.',
        'Pick one corner and follow only its place through the cross.',
        'Then follow its white sticker, then the edge.',
        'Practise with no time limit before using 15 seconds.'
      ],
      wrong: [
        [
          'You pause after the cross anyway',
          'Settle for knowing where one piece lands, then build up.'
        ]
      ],
      needs: { 'plan-cross': 'jpcross', 'look-ahead': 'own' },
      levels: [['jpcross', 'Predicting first pair, sub-15']],
      tutorial: jp(
        'R2Nopj0O2Gw',
        'Predicting First Pair! (Cross To F2L Transition Tutorial)',
        1054,
        [272, 291]
      ),
      practice: coach('browse/guides/first-pair-in-the-cross', 'First pair in the cross')
    },
    {
      id: 'hidden-pieces',
      name: 'Work out the hidden pieces',
      track: 'speed',
      stage: 5,
      what: 'Deduce a back piece from what you can see, without tilting the cube.',
      steps: [
        'Start once at least one back slot is solved.',
        'Check the places you can see for the piece.',
        'If it is in none of them, it is in the hidden one.',
        'Go straight to that pair. Do not turn the cube to check.'
      ],
      wrong: [['You still peek to be sure', 'Practise on the last slot until you trust it.']],
      needs: { 'look-ahead': 'own' },
      levels: [],
      tutorial: jp(
        'oYOt67uGLQ0',
        "How to Find Pieces WITHOUT Looking At Them | Rubik's Cube F2L Look Ahead",
        536,
        [204, 215]
      ),
      practice: coach('train/hidden-colours', 'Hidden colours')
    },
    {
      id: 'turn-faster',
      name: 'Turn faster',
      track: 'speed',
      stage: 5,
      what: 'Raise your turning speed with better finger tricks and drilled algorithms.',
      steps: [
        'Time one algorithm alone and find where it stumbles.',
        'Change to a version that suits your hands.',
        'Drill it over weeks, not in one sitting.'
      ],
      wrong: [
        [
          'You just try harder',
          'Change the finger trick or algorithm first. Speed builds over a long time.'
        ]
      ],
      needs: { 'finger-more': 'tutorial', 'pll-g': 'own' },
      levels: [['csinter', 'Intermediate: Improving Turning Speed']],
      read: ['jpft'],
      tutorial: jp(
        'Q1ZaZlB8Tpk',
        'All* PLL Algorithms Sub-1 second | How to Turn Faster',
        183,
        [41, 55]
      ),
      practice: coach('train/pacer', 'Turn pacer')
    },
    {
      id: 'last-turn',
      name: 'Know the last top turn early',
      track: 'speed',
      stage: 5,
      what: 'See before the PLL ends which final top turn it needs.',
      steps: [
        'A perm: the block of four does not move. Its colour in front is the one you end with.',
        'R perm with the bar on the left: read the sticker between the headlights.',
        'Headlights in front: that colour ends up at the back. Learn this for one PLL at a time.'
      ],
      wrong: [['You stop, look, then turn', 'Decide during recognition, not after the last move.']],
      needs: { 'pll-two-sides': 'own' },
      levels: [['jpll', 'Last layer optimization, sub-15']],
      read: ['jpll', 'pllsight'],
      tutorial: shi(
        'Uq9NTKXjDQ4',
        'A Perms Made Easy! Full PLL Tutorial: Aa & Ab, Recognition & Execution + AUF!',
        247,
        [179, 196]
      ),
      practice: coach('browse/guides/last-turn', 'The last top turn')
    },
    {
      id: 'pro-solves',
      name: 'Learn from world-class solves',
      track: 'speed',
      stage: 6,
      what: 'Turn through the written-out solve of a champion and compare it with yours.',
      steps: [
        'Take a written-out solve. Scramble your cube the same way and do the turns slowly.',
        'Stop after each stage and ask why this pair came first and where the next one was.',
        'Compare the cross. World-class crosses take about 6 turns.',
        'Compare the pairs: about 8 turns each. The first is the fastest, because it was planned with the cross.',
        'Compare the shares: cross 16%, pairs 45%, OLL 17%, PLL 22%.',
        'Look for an XCross. It is in about a fifth of these solves, and in half of those under 4 seconds.',
        'Take one idea at a time into your own untimed solves.'
      ],
      wrong: [
        [
          'You collect rare tricks',
          'Plain inserts do the job in most of these solves. The analysis ends with "keep it simple".'
        ],
        [
          'You measure yourself by a record',
          'About a fifth of these solves skip a step of the last layer. The fastest ones need luck too.'
        ]
      ],
      needs: { splits: 'own', xcross: 'own' },
      levels: [],
      read: ['recon'],
      tutorial: {
        url: 'https://speedcubing.org/blogs/news/yiheng-wang-breaks-world-record-3x3-single-with-3-08',
        by: 'Speedcubing.org',
        title: 'YiHeng Wang breaks world record 3x3 single with 3.08'
      }
    },
    ...cubeEvents
  ]
};
