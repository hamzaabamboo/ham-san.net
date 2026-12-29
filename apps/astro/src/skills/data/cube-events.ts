import { coach, jp, yt } from './cube-tutorial';
import type { Skill } from './types';

/** Contests, and the other events of a contest. */
export const cubeEvents: Skill[] = [
  {
    id: 'compete',
    name: 'Go to a contest',
    track: 'events',
    stage: 2,
    what: 'Solve under official rules: inspect, start the timer, stop it flat-handed.',
    steps: [
      'Inspect for under 15 seconds. Turn nothing.',
      'Fingers on the pads, wait for the green light, then lift to start.',
      'Let go of the cube, then stop the timer with both hands, palms down.',
      'Do not touch it until the judge has looked, then check and sign.'
    ],
    wrong: [
      ['You get +2 for one move off', 'Finish the last turn before you let go.'],
      ['Inspection runs over', 'The judge calls 8 and 12 seconds. Start at 12.']
    ],
    needs: { timing: 'own' },
    levels: [['cssets', 'Intermediate: Competition Advice']],
    read: ['wca'],
    tutorial: jp('1t39SkeEZ5g', '5+ Things To Know Before a Cubing Competition', 499, [54, 63]),
    practice: coach('browse/guides/competition-rules', 'Competition rules')
  },
  {
    id: 'two-by-two',
    name: '2x2 with Ortega',
    track: 'events',
    stage: 2,
    what: 'One side, then the top, then both layers at once. You know most of it from the 3x3.',
    steps: [
      'Make one side in a single colour. The stickers around it do not have to match.',
      'Hold it at the bottom. Make the top one colour with the corner cases of 2-look OLL.',
      'Look round both layers. Two equal stickers side by side are a bar. One layer solved already? Go to step 7.',
      "A bar on both layers, both in front: R2 U' B2 U2 R2 U' R2.",
      "A bar only on top, in front: R U' R F2 R' U R'. Only at the bottom? Turn the cube over first.",
      'No bar anywhere: R2 F2 R2.',
      'One layer already solved, held at the bottom: T perm with the bar on the left, Y perm without a bar.',
      'Turn the top until everything matches.'
    ],
    wrong: [
      [
        'You search for the bar at the end',
        'Look at the bottom layer while you plan the first side, before the timer starts.'
      ],
      [
        'The first side takes too many turns',
        'Start with the colour that already has two stickers together.'
      ]
    ],
    needs: { 'oll-corners': 'ortega', 'pll-corners': 'ortega' },
    levels: [['jp22', 'Ortega, goal: under 5 seconds']],
    read: ['jp22', 'ortega'],
    tutorial: jp('z2gOUzMmY3w', "2x2 Rubik's Cube: Ortega Method Tutorial | How To Be Sub-5")
  },
  {
    id: 'four-by-four',
    name: '4x4 with Yau',
    track: 'events',
    stage: 3,
    what: 'Centres, then edge pairs, then a normal 3x3. A good aim is four times your 3x3 average.',
    steps: [
      'Join two white centre pieces to a bar, build a second bar elsewhere and join both.',
      'Do the same with yellow on the opposite side. Repair the white centre whenever it breaks.',
      'White on the left. Pair and insert three white edges. Upwards the order is blue, orange, green, red, blue.',
      'Build the other four centres out of bars, without breaking those three edges.',
      'White at the bottom, the gap in front. Pair the fourth white edge and put it in.',
      'Pair the rest: slice two halves together, put an unpaired edge in their place, slice back.',
      "Both halves in the same slice? Flip the one at the front right with R U R' F R' F' R.",
      'Now turn outer layers only and solve it like a 3x3.'
    ],
    wrong: [
      [
        'The colours do not fit at the end',
        "Two centres are in each other's place. Check them against any corner before you pair edges."
      ],
      [
        'One edge is flipped, or two pieces are swapped',
        'That is parity. It never happens on a 3x3 and has a sheet of its own.'
      ]
    ],
    needs: { 'pll-edges': 'own', 'intuitive-f2l': 'own' },
    levels: [],
    read: ['jp44', 'jp44f'],
    tutorial: jp('KWOZHbDdOeo', 'Learn How to Solve a 4x4 in 10 Minutes (Full Yau Method Tutorial)')
  },
  {
    id: 'four-parity',
    name: '4x4 parity',
    track: 'events',
    stage: 3,
    what: 'Two cases that a 3x3 never shows. Each turns up in about half of all 4x4 solves.',
    steps: [
      'Know the letters: Rw turns two layers, 2R only the second layer from the right.',
      'One edge pair on top is flipped: hold it in front.',
      "Do Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'.",
      'It flips that edge and moves some of the top. Go on with the OLL you see now.',
      'At the end only two edges or two corners are swapped: do 2R2 U2 2R2 Uw2 2R2 Uw2.',
      'The cube may not be done yet, but now a normal PLL finishes it.'
    ],
    wrong: [
      [
        'You notice the flipped edge too late',
        'Count the edge pairs with yellow on top. One or three means parity.'
      ],
      [
        'The cube is mixed up afterwards',
        'You turned one layer instead of two, or two instead of one. Learn it in short pieces.'
      ]
    ],
    needs: { 'four-by-four': 'jp44', 'oll-edges': 'own' },
    levels: [],
    read: ['jp44', 'jp44f'],
    tutorial: jp('KWOZHbDdOeo', 'Learn How to Solve a 4x4 in 10 Minutes (Full Yau Method Tutorial)')
  },
  {
    id: 'oh-grip',
    name: 'One-handed turning',
    ja: '片手',
    track: 'events',
    stage: 3,
    what: 'Hold and turn with one hand, most often the left, where R and U turns come easiest.',
    steps: [
      'Thumb in front, middle and ring finger behind.',
      'Turn the right side with your little or ring finger, the top with your index finger.',
      "Learn just R, R', U and U' first. For other sides, turn the whole cube.",
      'Inspect with two hands, then solve with one only.'
    ],
    wrong: [
      ['Layers lock up', 'Turn slower and finish each turn before the next.'],
      ['Your hand hurts', 'Stop, stretch and keep sessions short.']
    ],
    needs: { 'pll-corners': 'csoh', 'intuitive-f2l': 'csoh' },
    levels: [['csoh', 'Beginner, after F2L and 4-look last layer']],
    read: ['ohgrip', 'ohturn', 'wca'],
    tutorial: jp('mUF3aPDTO-4', "Rubik's Cube: How To Solve One Handed (OH)", 652, [133, 143])
  },
  {
    id: 'oh-algs',
    name: 'One-handed algorithms',
    track: 'events',
    stage: 6,
    what: 'Swap the last layer algorithms that are awkward with one hand.',
    steps: [
      'Keep the ones that already flow.',
      'Replace the awkward ones, the V perm for a start.',
      'Favour ones made mostly of side and top turns.'
    ],
    wrong: [['Two-handed versions stall', 'Look for a one-handed version of that one case.']],
    needs: { 'oh-grip': 'jpoh', 'pll-jft': 'own' },
    levels: [['cssets', 'Intermediate: One-Handed PLL Algorithms']],
    read: ['jpoh', 'ohtips'],
    tutorial: jp('DcG-89-PD0k', "Rubik's Cube PLL Algorithms One-handed (OH)", 446, [24, 38])
  },
  {
    id: 'bld-letters',
    name: 'Blindfold letters and memory',
    ja: '目隠し',
    track: 'events',
    stage: 3,
    what: 'Give every sticker a letter and store a scramble as a short story.',
    steps: [
      'Learn the first letter of each side: A, E, I, M, Q, U. Then go clockwise round it.',
      'Trace where the buffer piece goes, then the next, letter by letter.',
      'Pair the letters into words and tie them into a story.'
    ],
    wrong: [
      ['You miss a flipped or unvisited piece', 'Count that every unsolved piece is in the list.']
    ],
    needs: { 'pll-corners': 'own' },
    levels: [],
    read: ['jpbld'],
    tutorial: yt(
      'Wwcw1_JQSQE',
      'Jack Cai',
      'HOW TO MEMORISE YOUR LETTER SCHEME FOR 3BLD',
      417,
      [83, 98]
    ),
    practice: coach('train/blindfold', 'Memo trainer')
  },
  {
    id: 'bld-edges',
    name: 'Blind edges',
    track: 'events',
    stage: 4,
    what: 'Solve one edge at a time: set it up, swap it, undo the setup.',
    steps: [
      'White on top, green in front. The buffer is the top right edge.',
      'Move the target to the top left with L, Lw, D or Dw turns only.',
      'Swap with the T perm, then undo the setup.'
    ],
    wrong: [['Other pieces get scrambled', 'Never set up with R, U, F or B.']],
    needs: { 'bld-letters': 'jpbld' },
    levels: [],
    read: ['jpbld'],
    tutorial: jp(
      'A64Sy4WKiWY',
      "(v.2) How to Solve the Rubik's Cube Blindfolded Tutorial [Pochmann Method]",
      881,
      [114, 128]
    )
  },
  {
    id: 'bld-corners',
    name: 'Blind corners and parity',
    track: 'events',
    stage: 4,
    what: 'The same idea for corners, plus one fix when the letter count is odd.',
    steps: [
      'Buffer: top back left. Bring the target to bottom front right with D, F or R only.',
      "Swap with R U' R' U' R U R' F' R U R' U' R' F R, then undo the setup.",
      "Odd number of letters? After the edges do R U' R' U' R U R D R' U' R D' R' U2 R' U'."
    ],
    wrong: [['A corner ends up twisted', 'You aimed at the wrong sticker of that piece.']],
    needs: { 'bld-edges': 'jpbld' },
    levels: [],
    read: ['jpbld'],
    tutorial: jp(
      'ZZ41gWvltT8',
      "(New) How to Solve the Rubik's Cube Blindfolded Tutorial [Pochmann Method]",
      602,
      [265, 280]
    )
  },
  {
    id: 'bld-solve',
    name: 'A full blind solve',
    track: 'events',
    stage: 4,
    what: 'Memorise, put the blindfold on and solve without looking again.',
    steps: [
      'Memorise corners first, then edges. No turning, no notes.',
      'Blindfold fully on before your first move.',
      'Solve edges, parity if needed, then corners.',
      'Release the cube and stop the timer.'
    ],
    wrong: [
      ['You get lost in a setup move', 'Always undo the setup before you read the next letter.']
    ],
    needs: { 'bld-corners': 'jpbld' },
    levels: [],
    read: ['jpbld', 'wca'],
    tutorial: jp(
      'BnCHARaCoi4',
      "Rubik's Cube Blindfolded: Example Solve (Old Pochmann)",
      596,
      [552, 569]
    ),
    practice: coach('train/blindfold', 'Memo trainer')
  },
  {
    id: 'm2',
    name: 'M2 edges',
    track: 'events',
    stage: 6,
    what: 'A faster blind edge method where the swap is the single move M2.',
    steps: [
      'Buffer at the bottom front, target at the top back. The swap is just M2.',
      'Set up without touching the middle slice, do M2, undo the setup.',
      'C, I, S and W sit in that slice: each has its own algorithm.',
      'When one comes second in a pair, use its opposite: C and W, I and S.'
    ],
    wrong: [
      [
        'The middle slice gets mixed up',
        "Your setup went through it. U' L' U keeps it whole, L' U does not."
      ]
    ],
    needs: { 'bld-solve': 'jpbld' },
    levels: [],
    read: ['jpbld2', 'm2page'],
    tutorial: jp('JTkSQxWk_u8', "Rubik's Cube Blindfolded: M2 Method Tutorial", 874, [203, 213])
  },
  {
    id: 'three-style',
    name: '3-style',
    track: 'events',
    stage: 6,
    what: 'Cycle three pieces at once with short sequences you work out yourself.',
    steps: [
      'Memorise as before, then solve two letters with one commutator.',
      'Find one turn that swaps two of the three spots. Insert the third piece by hand.',
      'Do that turn, then undo the insert and the turn.',
      'If nothing lines up, add one setup move first.'
    ],
    wrong: [
      ['It is slower than your old method', 'Keep the old one for cases you have not learned yet.']
    ],
    needs: { 'bld-solve': 'tutorial', m2: 'own' },
    levels: [],
    read: ['jpbld2'],
    tutorial: jp('9KPqwwKNldc', '3x3 Blindfolded: 3-Style Method Tutorial (3BLD)', 613, [173, 186])
  },
  {
    id: 'fewest-moves',
    name: 'A fewest moves attempt',
    ja: '最少手数競技',
    track: 'events',
    stage: 6,
    what: 'Find a short solution on paper for one scramble within an hour.',
    steps: [
      'You get 60 minutes, paper, a pen and up to three of your own cubes.',
      'Write your name first. Then look for a short solution in any way you like.',
      'Write wide turns as Rw. A small r counts as a plain R. M, S and E are not allowed.',
      'Keep five minutes to copy it out and check it. The sheet holds 80 moves.'
    ],
    wrong: [
      ['One move off', 'There is no +2 here. The attempt does not count, so check it twice.'],
      ['Time is up while you write', 'Pens go down at once. Start copying earlier.']
    ],
    needs: { 'advanced-f2l': 'own' },
    levels: [],
    read: ['wca'],
    tutorial: yt(
      't4QgdA7YWzc',
      'SpeedCubeReview',
      'What You Need To Know Before Doing FMC Fewest Moves at a WCA Cube Competition',
      342,
      [116, 130]
    )
  }
];
