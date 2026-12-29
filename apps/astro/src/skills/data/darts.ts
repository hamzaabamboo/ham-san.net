import { dartsSources } from './darts-sources';
import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });

export const darts: Hobby = {
  id: 'darts',
  name: 'Darts',
  ja: 'ダーツ',
  tracks: [
    { id: 'throw', name: 'Throw', ja: 'スローイング' },
    { id: 'score', name: 'Scoring' },
    { id: 'double', name: 'Doubles', ja: 'ダブル' },
    { id: 'finish', name: 'Finishing', ja: 'アレンジ' },
    { id: 'cricket', name: 'Cricket', ja: 'クリケット' },
    { id: 'match', name: 'Match play' }
  ],
  stages: [
    { name: 'First darts', basis: 'DARTSLIVE beginner guide: grip, stance, throwing' },
    {
      name: 'On the board',
      basis:
        'Japan Darts Association practice step 1, DARTSLIVE count-up and 01; the rest by this app'
    },
    {
      name: 'Numbers and games',
      basis:
        'Japan Darts Association practice steps 5 and 6, DARTSLIVE cricket; the rest by this app'
    },
    {
      name: 'Finishing',
      basis: 'DARTSLIVE Rating 4, Flight CC; the other skills placed by this app'
    },
    {
      name: 'League',
      basis: 'JDC Challenge Green, league standard; the other skills placed by this app'
    },
    { name: 'Strong', basis: 'DARTSLIVE Flight AA; the other skills placed by this app' },
    { name: 'Pro', basis: 'DARTSLIVE Flight SA and the JAPAN pro tour format' }
  ],
  sources: dartsSources,
  skills: [
    {
      id: 'board',
      name: 'Board and throw line',
      ja: 'ボードの設置',
      track: 'throw',
      stage: 0,
      what: 'Hang the board at match height and mark the line at match distance.',
      steps: [
        'Centre of the bull 1.73 m above the floor, with the 20 at the top.',
        'Steel tip: 2.37 m from the face of the board to the back of the line.',
        'Soft tip: 2.44 m to the front of the line.',
        'Check the slant from the bull to the line on the floor: 2.93 m for steel tip, 2.99 m for soft tip.'
      ],
      wrong: [
        [
          'The distance is off by the thickness of the board',
          'Measure from the face of the board, not from the wall.'
        ]
      ],
      needs: {},
      levels: [],
      read: ['wdf', 'japan'],
      tutorial: yt(
        'Byh57HJ9qhU',
        'Darts Corner',
        'How to measure dartboard height and Oche (throwline) distance.',
        78,
        [28, 38]
      )
    },
    {
      id: 'grip',
      name: 'Grip',
      ja: 'グリップ',
      track: 'throw',
      stage: 0,
      what: 'Hold the barrel so that every finger can let go at the same moment.',
      steps: [
        'Thumb and index finger on the barrel, middle finger resting against it.',
        'Start your hold near the point where the dart balances.',
        'Keep the point level or a little up, also while you draw back.'
      ],
      wrong: [
        ['You grip it like a pen', 'Hold it for a clean release, not for control.'],
        ['Every finger is on the dart', 'Use fewer. They all have to leave at once.']
      ],
      needs: { board: 'own' },
      levels: [['dlgrip', 'First page of the throwing guide']],
      read: ['dlgrip', 'jdathrow', 'technique'],
      tutorial: yt(
        'kv0vZ0h0grQ',
        'Mission Darts',
        'How To Grip A Dart In Just 4 Minutes Tutorial',
        243,
        [144, 150]
      )
    },
    {
      id: 'stance',
      name: 'Stance',
      ja: 'スタンス',
      track: 'throw',
      stage: 0,
      what: 'Stand still behind the line with your throwing-side foot forward.',
      steps: [
        'Right foot forward, about 45 degrees to the line.',
        'Put your weight over the front leg and keep that knee relaxed.',
        'The back foot, on its toe, only stops you rocking.',
        'Keep every part of your shoes behind the line.'
      ],
      wrong: [
        [
          'You sway during the throw',
          'Set the back foot so that it braces you. Only the arm moves.'
        ],
        ['The front leg takes a strain', 'Do not push the knee back. Keep it relaxed.']
      ],
      needs: { grip: 'dlbeg' },
      levels: [['dlstance', 'Second page of the throwing guide']],
      read: ['dlstance'],
      tutorial: yt(
        'VsDbP_1x2VY',
        'Live Darts TV',
        'A Live Darts Masterclass | Lesson 1 - Stance and Posture',
        170
      )
    },
    {
      id: 'aim',
      name: 'Set-up and aim',
      ja: 'セットアップ',
      track: 'throw',
      stage: 0,
      what: 'Bring the dart up to your eye and line it up with the target.',
      steps: [
        'Find your strong eye: point at the target, close one eye. If the aim stays, the open eye is the strong one.',
        'Bring the dart up in front of that eye.',
        'Dart about eye height, arm near a right angle.',
        'Keep both eyes open. Line up eye, dart and target before you draw back.'
      ],
      wrong: [['Your elbow wanders', 'Set it once and keep it at that height.']],
      needs: { stance: 'dlbeg' },
      levels: [
        ['dlthrow', 'Set-up'],
        ['jdathrow', 'Step 1']
      ],
      read: ['dlthrow', 'jdathrow'],
      tutorial: yt(
        'eL8aSA2K74s',
        'Live Darts TV',
        'A Live Darts Masterclass | Lesson 3 - How to sight your darts',
        183,
        [122, 134]
      )
    },
    {
      id: 'throw',
      name: 'Take-back and release',
      ja: 'テイクバック・リリース',
      track: 'throw',
      stage: 0,
      what: 'Draw the dart back and send it forward with the forearm.',
      steps: [
        'Hinge at the elbow: the forearm moves, the rest stays still.',
        'Let your palm turn up as you draw, so the wrist stays loose.',
        'Push forward as if flying a paper plane. No force.',
        'Expect an arc. A dart does not fly flat.'
      ],
      wrong: [
        ['You stab at the board', 'Push all the way through.'],
        ['Your body lunges', 'Keep the stance still and let the arm work.']
      ],
      needs: { aim: 'dlthrow' },
      levels: [
        ['dlthrow', 'Take-back and release'],
        ['jdathrow', 'Steps 2 and 3']
      ],
      read: ['dlthrow', 'jdathrow'],
      tutorial: yt(
        'IY8tLgKBnoQ',
        'Professional Darts Corporation',
        'HOW TO PLAY DARTS! EP1 - How to throw a Dart',
        200,
        [83, 90]
      )
    },
    {
      id: 'follow-through',
      name: 'Follow-through',
      ja: 'フォロースルー',
      track: 'throw',
      stage: 0,
      what: 'Let the arm run on towards the target after the dart has gone.',
      steps: [
        'Straighten the arm fully, hand travelling down the line to the target.',
        'Finish with the same hand shape every time.',
        'Hold the finish for a moment and look at it.'
      ],
      wrong: [
        ['The hand swings off to one side', 'Send it straight down the target line.'],
        ['The arm drops weakly', 'Throw as if you mean it.']
      ],
      needs: { throw: 'dlthrow' },
      levels: [
        ['dlthrow', 'Follow-through'],
        ['jdathrow', 'Step 4']
      ],
      read: ['dlthrow', 'jdathrow'],
      tutorial: yt(
        'L8VUL8tO1L8',
        'Club 501',
        "Wayne Mardle's Masterclass: The Follow Through",
        226,
        [108, 115]
      )
    },
    {
      id: 'release',
      name: 'Release point',
      ja: 'リリース',
      track: 'throw',
      stage: 1,
      what: 'Open the hand early enough that the dart does not sink.',
      steps: [
        'Let go before your forearm gets much past upright.',
        'Throw softly and see how high an early release sends the dart.',
        'Shift the moment a little at a time until the height holds.'
      ],
      wrong: [
        ['Darts keep going low', 'You let go late. Open the hand sooner.'],
        ['Darts fly high', 'You let go early. Hold on a touch longer, at the same speed.']
      ],
      needs: { 'follow-through': 'own' },
      levels: [],
      read: ['technique'],
      tutorial: yt(
        '9BvOIFH90J8',
        'Club 501',
        "Wayne Mardle's Masterclass: Mastering The RELEASE of Your Darts!",
        281,
        [160, 168]
      )
    },
    {
      id: 'dartitis',
      name: 'When the throw sticks',
      ja: 'イップス',
      track: 'throw',
      stage: 4,
      what: 'Dartitis: you want to let go and the arm will not. Nobody has a proven cure, but you can rebuild.',
      steps: [
        'Put the darts down when the throw sticks. Do not force it.',
        'Stand closer than usual and throw without a target and without counting.',
        'Stop after five to ten minutes, while it still goes well.',
        'Give the throw a rhythm: breathe in as you draw back, out as you let go.',
        'Step back towards the line every few sessions, once the dart leaves freely.',
        'Then go from half the board to a big single, then to trebles. Count again last of all.',
        'If you change grip, stance or take-back, change one thing and keep it for two weeks.'
      ],
      wrong: [
        [
          'It comes back in front of people',
          'Go one step back: alone, then with a friend, then for points.'
        ],
        [
          'Your hand cramps, shakes or hurts',
          'See a doctor, above all when it also happens as you write or lift a cup.'
        ],
        [
          'You had a bad week',
          'That is not dartitis. It is dartitis when you cannot start or let go.'
        ]
      ],
      needs: { release: 'own', rhythm: 'own' },
      levels: [],
      read: ['yips'],
      tutorial: {
        url: 'https://trydartspro.com/academy/technique/dartitis',
        by: 'DartsPro Academy',
        title: 'What Is Dartitis? Symptoms, Causes and What Helps'
      }
    },
    {
      id: 'rhythm',
      name: 'Rhythm',
      track: 'throw',
      stage: 1,
      what: 'Throw all three darts at one steady, comfortable pace.',
      steps: [
        'Find a pace that feels easy: draw, throw, draw, throw.',
        'Keep moving. Do not freeze with the dart raised.',
        'Play a few visits for rhythm alone and ignore the score.'
      ],
      wrong: [
        ['Stop, wait, jerk', 'Let set-up, draw and release flow into each other.'],
        ['You copy a very fast player', 'Keep your own pace.']
      ],
      needs: { 'follow-through': 'own' },
      levels: [],
      read: ['technique'],
      tutorial: yt(
        'UTwama7G9mM',
        'Club 501',
        "Wayne Mardle's Masterclass: Perfect Your RHYTHM To Perfect Your Throw!",
        259
      )
    },
    {
      id: 'set-up-darts',
      name: 'Pick your darts',
      track: 'throw',
      stage: 1,
      what: 'Choose barrel, weight, stem and flight that sit the same way in your hand every time.',
      steps: [
        'Start with a medium steel-tip weight, about 22 to 24 g, then compare.',
        'Pick a barrel where your fingers find their place without looking.',
        'Then try stems and flights. Larger flights are steadier.'
      ],
      wrong: [
        ['It feels too light or too heavy', 'Move a little from the middle weight and compare.']
      ],
      needs: { grip: 'own' },
      levels: [],
      read: ['jdathrow'],
      tutorial: yt(
        'PpyTEPBcE8s',
        'Dartshopper',
        'Top 5 Tips for your Dart Setup - Beginner’s Guide',
        353,
        [263, 276]
      )
    },
    {
      id: 'misses',
      name: 'Fix your misses',
      track: 'throw',
      stage: 2,
      what: 'Read where the darts land and change the one thing that causes it.',
      steps: [
        'Watch a few visits before you change anything.',
        'Low: check grip pressure, leaning, a late release and the weight of the dart.',
        'To the right: check for a lifting shoulder or an elbow that kicks out.'
      ],
      wrong: [['You change everything at once', 'Change one thing, throw, then judge.']],
      needs: { 'follow-through': 'own' },
      levels: [['jdapractice', 'Tips for improving']],
      read: ['jdapractice', 'right'],
      tutorial: yt('mlxhHwpBAIY', 'Mission Darts', 'Stop Your Darts DROPPING LOW', 242)
    },

    {
      id: 'on-board',
      name: 'Every dart in',
      track: 'score',
      stage: 1,
      what: 'Throw 30 darts and keep them inside the double ring.',
      steps: [
        'Aim at the bull and throw with the least power that still sticks.',
        'Count the darts inside the double ring over ten visits.',
        'Next, try for 20 of 30 inside the treble ring.'
      ],
      wrong: [
        ['You hurl it to reach', 'Make the backswing smaller. The board is close.'],
        ['You snatch at the end', 'Push the dart and hold the follow-through.']
      ],
      needs: { 'follow-through': 'own' },
      levels: [['jdapractice', 'Practice step 1']],
      goal: ['25 of 30 darts inside the double ring', 'jdapractice'],
      read: ['jdapractice'],
      tutorial: yt(
        'aZ0OEUUfiLE',
        'Flight Path Darts',
        'Throwing Darts Too Hard? This Fix Tightens Your Grouping',
        396,
        [77, 92]
      )
    },
    {
      id: 'count-up',
      name: 'Count-up',
      ja: 'カウントアップ',
      track: 'score',
      stage: 1,
      what: 'Add up 24 darts over eight rounds.',
      steps: [
        'Throw three darts a round for eight rounds and add everything.',
        'Aim at the bull: a near miss still scores.',
        'If the bull will not come, aim at the 19, 7 and 16 side.',
        'Note each total and follow your average, not your best.'
      ],
      wrong: [
        ['You chase trebles early', 'The bull and the wide areas score more steadily.'],
        ['A bad game upsets you', 'Big swings are normal. Judge many games together.']
      ],
      needs: { 'on-board': 'own' },
      levels: [['dlcountup', 'First game of the beginner guide']],
      goal: ['400 points as a first target', 'dlcountup'],
      read: ['dlcountup', 'countup'],
      tutorial: ja(
        'euj8_RLaP0M',
        'ちゃーりーちゃんねる',
        '【ダーツ初心者】カウントアップのルール、遊び方を解説！',
        262,
        [158, 177]
      )
    },
    {
      id: 'grouping',
      name: 'Grouping',
      track: 'score',
      stage: 2,
      what: 'Land three darts close together on the spot you chose.',
      steps: [
        'Throw all three at one spot and finish down the same line.',
        'Use the first dart as your mark for the next two.',
        'Try throwing at the bull with your eyes closed to feel a straight arm.'
      ],
      wrong: [['Same aim, scattered darts', 'Finish the arm the same way every time.']],
      needs: { 'on-board': 'jdapractice' },
      levels: [],
      read: ['jdapractice'],
      tutorial: yt(
        'NcLZesxPwfY',
        'Flight Path Darts',
        'Tight Groupings Start With One Simple Arm Extension',
        291,
        [135, 150]
      )
    },
    {
      id: 'big-single',
      name: 'Big singles',
      track: 'score',
      stage: 2,
      what: 'Put two darts of three in the wide part of any number you are given.',
      steps: [
        'Let chance choose: throw with your other hand and take that number.',
        'Aim at the wide bed between the treble and the double.',
        'Move on only when two darts of one visit are in it.',
        'The A1 routine: 20 down to 13, five good visits on each.'
      ],
      wrong: [['You only ever throw at 20', 'Practise all round the board.']],
      needs: { grouping: 'own' },
      levels: [['a1', 'Suggested for new players']],
      read: ['a1'],
      tutorial: yt(
        'bY0Pcu9qpmE',
        'ChopperDartsUK',
        'This 10 Minute Drill Will Fix Your Accuracy',
        469
      )
    },
    {
      id: 'round-the-clock',
      name: 'Round the clock',
      ja: 'ラウンド・ザ・クロック',
      track: 'score',
      stage: 2,
      what: 'Hit every number from 1 to 20 in order.',
      steps: [
        'Start at 1 and throw three darts a visit.',
        'Move on only when you hit the number you are on.',
        'Any part of the number counts. Finish at 20.',
        'Count the darts it took and beat that next time.'
      ],
      wrong: [['You skip a hard number', 'Stay on it. The order is the practice.']],
      needs: { 'big-single': 'own' },
      levels: [['jdapractice', 'Practice step 5']],
      read: ['jdapractice', 'jdagames'],
      tutorial: yt(
        'wImKPJRegYE',
        'Club 501',
        'Michael Smith: Round The Clock | Club 501 with Wayne Mardle',
        305,
        [48, 58]
      )
    },
    {
      id: 'bull',
      name: 'Bull',
      ja: 'ブル',
      track: 'score',
      stage: 2,
      what: 'Aim at the centre and let the dart drop into it from a gentle arc.',
      steps: [
        'Stand near the middle of the line: that is the shortest way.',
        'Do not throw flat and hard. Let the dart fall in.',
        'First keep every dart inside the treble ring, then close in.',
        'Use count-up to keep score of it.'
      ],
      wrong: [['You force it to look like the top players', 'Soft and repeatable beats fast.']],
      needs: { 'count-up': 'dlcountup' },
      levels: [],
      goal: ['500 in count-up, about one bull a round', 'countup'],
      read: ['countup'],
      tutorial: ja(
        'ajWk_vruZ0w',
        'DARTSLIVE TV',
        '【グッドダーツ】ブルの狙い方：村松 治樹 -シリーズ最新作は公式WEBとアプリで配信中！- #ダーツ #ダーツプロ #DARTSLIVETV',
        312,
        [49, 57]
      )
    },
    {
      id: 'treble-20',
      name: 'Treble 20',
      ja: '20トリプル',
      track: 'score',
      stage: 3,
      what: 'Score on the thin ring inside the 20.',
      steps: [
        'Say "treble 20" to yourself and look at that strip only.',
        'In practice, try covering everything around it with paper.',
        'Throw 15 darts, add the score, and do that ten times.',
        'Drifting off to one side: move your feet slightly towards that side.'
      ],
      wrong: [
        ['You stare and tense up', 'Lock the target, then think about a smooth arm.'],
        ['The darts start to wander', 'Check your elbow and the line of your throw.']
      ],
      needs: { grouping: 'own' },
      levels: [['jdapractice', 'Further practice']],
      goal: ['300 points with 3 trebles from 15 darts', 'jdapractice'],
      read: ['jdapractice'],
      tutorial: yt(
        'ycXJNDyE5jI',
        'Darts Decoded',
        'The Trick That Makes T20 Look Bigger!',
        391,
        [116, 124]
      )
    },
    {
      id: 'cover-shot',
      name: 'Switch off a blocked 20',
      track: 'score',
      stage: 4,
      what: 'Move to another big treble when a dart is in the way.',
      steps: [
        'After each dart, check whether the next one can still reach the treble.',
        'If it cannot, switch rather than squeeze past.',
        'Treble 19 is the usual switch: three points less, and a miss lands in 7 or 3, not in 1 or 5.',
        'Early in a leg, 17 can leave better numbers than 19.'
      ],
      wrong: [['You force it and hit 1 or 5', 'Switch before you throw, not after the miss.']],
      needs: { 'treble-20': 'own' },
      levels: [],
      read: ['switch'],
      tutorial: yt('kioX21Dg0T8', 'Edgar TV Darts', '19s is not the ideal cover shot', 195)
    },
    {
      id: 'shoot-out',
      name: 'Shoot out',
      ja: 'シュートアウト',
      track: 'score',
      stage: 5,
      what: 'Every number once in 24 darts, and each new one counts for more. The first test of the JAPAN pros.',
      steps: [
        'A dart scores its number, times two or three in the rings, times how many numbers you have hit so far.',
        'A number you already have scores nothing.',
        'Go upwards: 1, 2, 3, and so on. The big numbers then get the big factor.',
        'Aim at the treble from 15 on. All six trebles there bring 5,565.',
        'After all twenty numbers the bull opens for the darts you have left: 525 outside, 1,050 inside.',
        'Upwards, twenty singles make 2,870 and twenty doubles 5,740. The way to the 5,500 of the test is big trebles.'
      ],
      wrong: [
        ['You run out of darts', 'You have 24 for 20 numbers. Four misses are all you can afford.'],
        [
          'You start with the 20',
          'With factor 1 a treble 20 brings 60. As the twentieth number it brings 1,200.'
        ]
      ],
      needs: { 'round-the-clock': 'own', 'treble-20': 'own' },
      levels: [],
      goal: ['5,500 points for JAPAN, 4,500 for JAPAN LADIES', 'japanTest'],
      read: ['shootOut', 'shootOutBlog', 'japanTest'],
      tutorial: {
        url: 'https://www.dartslive.com/jp/service/dartslive2/gameguide/shootout/',
        by: 'DARTSLIVE',
        title: 'シュートアウト',
        lang: 'ja'
      }
    },
    {
      id: 'maximum',
      name: '180',
      ja: 'TON80',
      track: 'score',
      stage: 5,
      what: 'All three darts of a visit in the treble 20.',
      steps: [
        'Breathe out and put the first dart high in the treble.',
        'Use that dart as a sight and aim the next one along it.',
        'When a flight is in the way, put the next dart beside it or below it, still in the treble.',
        'Breathe again before the third.'
      ],
      wrong: [['You get excited after two', 'Same breath and pace as for the first dart.']],
      needs: { 'treble-20': 'own', 'cover-shot': 'tutorial' },
      levels: [],
      read: ['terms'],
      tutorial: yt(
        'aIMGQMB-EdE',
        'The Bunting Effect',
        'How To Hit A Darts 180! (Simple Steps)',
        552,
        [376, 386]
      )
    },

    {
      id: 'first-double',
      name: 'First doubles',
      ja: 'ダブル',
      track: 'double',
      stage: 2,
      what: 'Hit the thin outer ring, which counts twice.',
      steps: [
        'Aim where your first dart, even if it misses, leaves room for the next.',
        'If your darts hang with the flight down, aim for the upper part of the bed. They cover the space below.',
        'Count your hits from 15 darts at double 16 and at double 20.'
      ],
      wrong: [['The first dart blocks the bed', 'Place it so that the others can pass.']],
      needs: { 'round-the-clock': 'jdapractice' },
      levels: [['jdapractice', 'Practice step 6']],
      read: ['jdapractice'],
      tutorial: yt(
        'HDct88A7CY4',
        'Straight to the point darts.',
        'How to play darts 6# - How to hit a double.',
        177,
        [81, 90]
      )
    },
    {
      id: 'double-clock',
      name: 'Doubles round the board',
      ja: 'ダブルのラウンド・ザ・クロック',
      track: 'double',
      stage: 3,
      what: 'Hit every double from 1 to 20, then the bull.',
      steps: [
        'Start at double 1 and stay until you hit it.',
        'Go on in order to double 20, then the bull.',
        'Count the darts or take the time, and try to beat it.'
      ],
      wrong: [['You keep missing inside', 'Start on the outer edge and work inwards.']],
      needs: { 'first-double': 'jdapractice' },
      levels: [['jdagames', 'Round the clock, advanced form']],
      read: ['jdagames'],
      tutorial: yt(
        'APAKIGIdhmo',
        'The Bunting Effect',
        'How To Hit Doubles Consistently (Improve Your Darts)',
        610,
        [272, 282]
      )
    },
    {
      id: 'halving',
      name: 'Halve down from 32',
      track: 'double',
      stage: 3,
      what: 'Know what a miss leaves, and finish on the next double down.',
      steps: [
        '32: double 16. A single 16 leaves 16.',
        '16: double 8. After that 8, 4 and 2 still halve.',
        '40: double 20. A single 20 leaves 20 for double 10.',
        'Aim for the outer wire when a miss inside would cost you.'
      ],
      wrong: [['A miss leaves an odd number', 'Prefer doubles that keep halving, like 16.']],
      needs: { 'first-double': 'own' },
      levels: [],
      tutorial: yt(
        'A1K7tztojZ4',
        'The Bunting Effect',
        'Every Darts Double RANKED (Best to Worst)',
        556,
        [59, 68]
      )
    },
    {
      id: 'bobs-27',
      name: "Bob's 27",
      track: 'double',
      stage: 4,
      what: 'A doubles game where a visit without a hit costs points.',
      steps: [
        'Start with 27. Three darts at double 1, then 2, up to 20 and the bull.',
        'Each hit adds the value of that double.',
        'Miss all three and take that value off once.',
        'The game ends when your score is gone.'
      ],
      wrong: [
        [
          'You give up after going out early',
          'Write down where you went out and pass it next time.'
        ]
      ],
      needs: { 'double-clock': 'own' },
      levels: [],
      read: ['bob', 'gdp'],
      tutorial: yt(
        '4sj5H_UowYk',
        'Dartshopper',
        'The Ultimate Doubles Practice Darts Game! 🎯 How to Play Bob’s 27',
        182,
        [37, 49]
      )
    },
    {
      id: 'pressure-doubles',
      name: 'Doubles under pressure',
      track: 'double',
      stage: 5,
      what: 'Hit the double when the leg depends on it.',
      steps: [
        'Know the route before you step up.',
        'Breathe, and throw only when you are ready.',
        'Practise with 121, where every miss at a double has a price.',
        'Believe the dart will go in before you let it go.'
      ],
      wrong: [['You work the sum at the line', 'Learn the routes until you no longer count.']],
      needs: { 'bobs-27': 'own' },
      levels: [],
      tutorial: yt(
        'pfQq2b8xLJE',
        'Darts Decoded',
        'Get Better At Doubles [ FAST] - Expert Tips!',
        463
      )
    },

    {
      id: 'counting',
      name: 'Count the score',
      track: 'finish',
      stage: 1,
      what: 'Add up a visit and take it off what was left.',
      steps: [
        'A single is the number, a double twice it, a treble three times it.',
        'The outer bull is 25 and the bull is 50.',
        'Add the three darts, then subtract from your score.',
        'Steel tip: a dart that bounces out or falls scores nothing.',
        'Soft tip: a fallen dart counts if the machine registered it. You never throw it again.'
      ],
      wrong: [
        ['You pull the darts before the score is written', 'Leave them in until it is checked.']
      ],
      needs: { board: 'own' },
      levels: [],
      read: ['jdaboard', 'wdf', 'japan', 'perfect'],
      tutorial: yt(
        '6M2EQmu_5fM',
        'Straight to the point darts.',
        'How To Score The Board Made Easy - How To Count Darts The Scores.',
        151,
        [80, 90]
      )
    },
    {
      id: 'game-301',
      name: 'Play 301',
      ja: 'ゼロワン',
      track: 'finish',
      stage: 1,
      what: 'Start on 301 and be the first to reach exactly zero.',
      steps: [
        'Take each visit off 301. In soft-tip open out, any bed can finish.',
        'Going below zero is a bust: you are back where the visit began.',
        'Near the end, leave 48, 32 or 16. The treble, the double or the single 16 finishes them.'
      ],
      wrong: [['You go bust on the last number', 'Check what is left before every dart.']],
      needs: { counting: 'own', 'count-up': 'dlbeg' },
      levels: [['dlbeg', 'Second game of the guide']],
      read: ['zeroone'],
      tutorial: ja(
        'NJGhwCUfLIs',
        'MOYA / モヤ',
        '元ダーツガチ勢によるダーツ初心者講座！01ゲームで勝ちやすくなるための基本！【MOYA／ダーツ】',
        328,
        [224, 236]
      )
    },
    {
      id: 'one-dart',
      name: 'One-dart finishes',
      track: 'finish',
      stage: 2,
      what: 'Know every number that one dart at a double or the bull can finish.',
      steps: [
        'An even number up to 40 needs the double of its half.',
        '50 is the bull, which counts as double 25.',
        '40: double 20. 36: double 18. 2: double 1.',
        'In double out, being left with 1 is a bust.'
      ],
      wrong: [
        ['You throw at the single out of habit', 'The last dart has to be a double or the bull.']
      ],
      needs: { 'game-301': 'own', 'first-double': 'own' },
      levels: [],
      read: ['wdf'],
      tutorial: yt(
        'qbix9vvBcuQ',
        'Open Board Darts',
        'Every Darts Checkout Explained in 12 Minutes',
        720,
        [33, 46]
      )
    },
    {
      id: 'leg-501',
      name: '501, double out',
      ja: '501',
      track: 'finish',
      stage: 3,
      what: 'Win a leg: from 501 to zero, ending on a double or the bull.',
      steps: [
        'Score big early, mostly on the 20s.',
        'From 170 down, look for a route that ends on a double.',
        'Finish with a double or the bull, and play best of three.'
      ],
      wrong: [['Big scoring, then no finish', 'Give doubles as much practice as scoring.']],
      needs: { 'one-dart': 'own' },
      levels: [],
      read: ['wdf', 'jdarule'],
      tutorial: yt('gXlXNshaVzk', 'Ninh Ly', 'The Rules of Darts (501) - EXPLAINED!', 260)
    },
    {
      id: 'master-out',
      name: 'Master out',
      ja: 'マスターアウト',
      track: 'finish',
      stage: 3,
      what: 'The soft-tip match rule: finish on a double, a treble or the bull.',
      steps: [
        'Up to 70, set up the bull. 70: single 20, bull.',
        'Unless the game says separate bull, the outer bull counts 50 and finishes too.',
        'Below 50, a good number to leave is 32. 32: double 16.',
        'Trebles finish too. 57: treble 19. 33: treble 11.',
        'A single to finish is a bust, and so is being left with 1.'
      ],
      wrong: [
        [
          'No single dart can finish what is left',
          'Throw a single first to make a number that one can.'
        ]
      ],
      needs: { 'game-301': 'own' },
      levels: [],
      read: ['japan', 'perfect'],
      tutorial: ja(
        '1NISFZd7HRo',
        'TEN4',
        'ダーツのアレンジ｜残り何点で何を狙う？マスターアウトの上がり方【ダーツ初心者】',
        683
      )
    },
    {
      id: 'even-up',
      name: 'Odd to even',
      ja: 'アレンジ',
      track: 'finish',
      stage: 3,
      what: 'Turn an odd score into an even one so that a double can finish it.',
      steps: [
        'Start thinking about the finish from about 250.',
        'On an odd score, use an odd single. 41: single 9, double 16.',
        '23: single 7, double 8.',
        'While scoring, 19s or 17s change odd to even.'
      ],
      wrong: [['Three 20s on an odd score leave it odd', 'Leave the 20s for one dart.']],
      needs: { 'one-dart': 'jdapractice' },
      levels: [['jdapractice', 'Arranging practice']],
      read: ['jdapractice'],
      tutorial: yt(
        'suRyphpqp4U',
        'ChopperDartsUK',
        'How to Count in Darts 🎯 3 Simple Rules for Switching, Setups & Finishes',
        469
      )
    },
    {
      id: 'two-dart',
      name: 'Two-dart finishes',
      track: 'finish',
      stage: 3,
      what: 'One dart to set up, one at a double.',
      steps: [
        '70: treble 10, double 20. Or 70: treble 18, double 8.',
        '71: treble 13, double 16. 73: treble 19, double 8.',
        '72: treble 16, double 12. A single 16 keeps a finish alive.',
        'Pick one route for each number and always use it.'
      ],
      wrong: [
        ['You never think about the miss', 'Before you throw, know what a single would leave.']
      ],
      needs: { 'even-up': 'own' },
      levels: [],
      tutorial: yt(
        'FWnKyH1sZDc',
        'Worldwide Darts',
        'Learning Your Checkouts - 70 Through 79 - Part 3',
        730,
        [502, 514]
      )
    },
    {
      id: 'game-121',
      name: '121',
      track: 'finish',
      stage: 4,
      what: 'A checkout game: take out 121 in nine darts, then 122, and on.',
      steps: [
        'Three visits to take out the number, ending on a double or the bull.',
        'Finish it and go up one. Fail and drop one.',
        'A first route. 121: treble 20, treble 11, double 14.',
        'Note the highest number you reach.'
      ],
      wrong: [
        ['You only work out what is left after the visit', 'Know the next target before each dart.']
      ],
      needs: { 'two-dart': 'own' },
      levels: [],
      read: ['gran'],
      tutorial: yt(
        'i_mw-RV2rDI',
        'Dartshopper',
        'How To Play Darts: 121 - The Ultimate Dart Training Game',
        390,
        [110, 119]
      )
    },
    {
      id: 'set-up-shot',
      name: 'Set up the finish',
      track: 'finish',
      stage: 4,
      what: 'When you cannot finish this visit, leave a number you can finish next time.',
      steps: [
        'Below about 350, work out what each score would leave.',
        'Avoid 169, 168, 166, 165, 163, 162 and 159: three darts cannot finish them.',
        'Go to 19s when that is the easier way to 170 or less.'
      ],
      wrong: [['You are left on a number with no finish', 'Use your last dart to step below it.']],
      needs: { 'two-dart': 'own' },
      levels: [],
      tutorial: yt(
        'ryx9BnUjOJw',
        'Worldwide Darts',
        "When To Throw At 19's For Setting Up A Checkout - Part 1",
        458
      )
    },
    {
      id: 'three-dart',
      name: 'Three-dart finishes',
      track: 'finish',
      stage: 5,
      what: 'Clear a score over 100 in one visit.',
      steps: [
        'Learn the two-dart finishes below 100 first.',
        'Over 100, hit a treble and finish what is left in two.',
        '99 needs three darts as well. 101, 104, 107 and 110 can go in two.',
        '120: treble 20, single 20, double 20.',
        '141: treble 20, treble 19, double 12.'
      ],
      wrong: [['You read the chart at the line', 'Learn the route until it comes by itself.']],
      needs: { 'two-dart': 'own' },
      levels: [],
      tutorial: yt('Rvql66IGCnQ', 'Bullshot Darts', '6 Tips To Learn Your Darts Outs FASTER!', 352)
    },
    {
      id: 'six-darts',
      name: '121 in six darts',
      track: 'finish',
      stage: 6,
      what: 'The 121 game with two visits for each number instead of three.',
      steps: [
        'Give yourself six darts to take out each number.',
        'Finish it and go up one. Miss twice in a row and go back one.',
        'Work up from 121 towards 170.'
      ],
      wrong: [
        ['You seldom get past the first numbers', 'Go back to nine darts until the route is sure.']
      ],
      needs: { 'game-121': 'tutorial', 'three-dart': 'own' },
      levels: [],
      tutorial: yt(
        'q873zXnl2nY',
        'Winmau Darts',
        'Practice Routines: Master Your Darts Skills with Luke Humphries',
        178,
        [131, 172]
      )
    },
    {
      id: 'big-fish',
      name: '170',
      track: 'finish',
      stage: 6,
      what: 'The highest finish there is: two treble 20s and the bull.',
      steps: [
        '170: treble 20, treble 20, bull.',
        'Put the trebles close, then move all the way down to the middle.',
        'The next one down. 167: treble 20, treble 19, bull.',
        'Then 164: treble 20, treble 18, bull. And 161: treble 20, treble 17, bull.'
      ],
      wrong: [['169 looks almost the same', 'It has no three-dart finish. Set up instead.']],
      needs: { 'three-dart': 'own' },
      levels: [],
      tutorial: yt(
        'o_r7tHMMjg0',
        'Darts Uncovered',
        'Why You Can Finish 170 in 3 Darts but Never 169',
        581,
        [535, 545]
      )
    },
    {
      id: 'nine-darter',
      name: 'Nine-darter',
      ja: '9ダーツ',
      track: 'finish',
      stage: 6,
      what: 'A leg of 501 in nine darts, the fewest possible. 180, 180, then 141.',
      steps: [
        'Throw six treble 20s. That leaves 141.',
        'Take it out with treble 20, treble 19, double 12.',
        'A treble 20 is blocked? The 19s keep it alive: 180, 177, then 144.',
        '144 goes with treble 20, treble 20, double 12.',
        'All 22 sets of darts that work need eight big ones and a double or the bull at the end.',
        'Practise the 141 alone, until the way to it needs no thought.'
      ],
      wrong: [
        [
          'You notice after six perfect darts',
          'Go on in the same rhythm. The board has not changed.'
        ],
        ['You hunt it in matches', 'It comes out of good scoring. Win the leg first.']
      ],
      needs: { maximum: 'own', 'three-dart': 'own' },
      levels: [],
      read: ['nineSets', 'nineWiki'],
      tutorial: {
        url: 'https://dartspal.com/tools/nine-dart-finish',
        by: 'DartsPal',
        title: 'Nine-Dart Finish: All 3,944 Ways to Throw a Nine-Darter'
      }
    },

    {
      id: 'cricket',
      name: 'Cricket',
      ja: 'クリケット',
      track: 'cricket',
      stage: 2,
      what: 'Claim 15 to 20 and the bull, and score on the ones you own.',
      steps: [
        'A single is one mark, a double two, a treble three.',
        'Three marks open a number. More hits on it score points.',
        'It closes when your opponent has three marks on it too.',
        'Win by closing all while ahead, or by leading when the rounds end.'
      ],
      wrong: [['You close everything while behind', 'Score first. Closing alone does not win.']],
      needs: { 'game-301': 'dlbeg' },
      levels: [['dlbeg', 'Third game of the guide']],
      read: ['dlcricket', 'japan'],
      tutorial: yt(
        '07fKw3z3e-4',
        'GLD Products',
        'How to Play Cricket Darts: Rules & Scoring Explained',
        110,
        [40, 52]
      )
    },
    {
      id: 'cut-throat',
      name: 'Cut-throat cricket',
      ja: 'カットスロート',
      track: 'cricket',
      stage: 3,
      what: 'Cricket for three or more where points go to the others and the lowest total wins.',
      steps: [
        'Open and close numbers with the same marks as in cricket.',
        'Extra hits give points to everyone who has not closed that number.',
        'Close fast so that fewer points can land on you.'
      ],
      wrong: [['You feel ahead with a high total', 'Low is good here.']],
      needs: { cricket: 'own' },
      levels: [],
      read: ['cutthroat'],
      tutorial: yt(
        '30OMD7OCCv0',
        'DartX',
        'How to Play Cut-Throat Cricket | Darts Rules · DartX',
        56,
        [11, 29]
      )
    },
    {
      id: 'cricket-count-up',
      name: 'Cricket count-up',
      ja: 'クリケットカウントアップ',
      track: 'cricket',
      stage: 3,
      what: 'Aim at 20, 19, down to 15 and the bull, one target a round, and add the hits.',
      steps: [
        'Only hits on the target of the round score.',
        'Set a score for each number and work until you reach it.',
        'Give the weak numbers the same time as 20 and 19.'
      ],
      wrong: [['You repeat only what already goes in', 'Train every number, even badly.']],
      needs: { cricket: 'own' },
      levels: [],
      goal: ['250 points as a first target', 'ccountup'],
      read: ['ccountup'],
      tutorial: ja(
        'lsYx6YVhAO8',
        'DARTSLIVE TV',
        'クリケット戦略と上達法：山田 勇樹・赤松 大輔【グッドダーツ】',
        513,
        [299, 311]
      )
    },
    {
      id: 'cricket-tactics',
      name: 'Cricket tactics',
      track: 'cricket',
      stage: 4,
      what: 'Decide with each dart whether to score points or close a number.',
      steps: [
        'Get ahead on points early and stay ahead.',
        'While behind, score before you spend darts on closing.',
        'If singles with your remaining darts cannot close it, score instead.',
        'Take the bull early when you are far ahead, or far behind.'
      ],
      wrong: [['You follow one fixed order', 'Answer what your opponent just did.']],
      needs: { 'cricket-count-up': 'own' },
      levels: [],
      tutorial: yt('UbeOdvV8ffI', 'Ten Minutes of Your Time', 'Darts Tactics for Cricket', 755)
    },
    {
      id: 'mpr',
      name: 'Marks a round',
      ja: 'クリケットスタッツ',
      track: 'cricket',
      stage: 4,
      what: 'The average of cricket: how many marks you make with three darts.',
      steps: [
        'A single is one mark, a double two, a treble three. Outer bull one, inner bull two.',
        'Divide all your marks by the rounds you threw. Nine is the most a round can bring.',
        'Compare on DARTSLIVE: 1.70 is Rating 4, 2.90 is Rating 10, 3.50 is Rating 13.',
        '4.25 is Rating 16, the SA flight. The top, Rating 18, starts at 4.75.',
        'A single treble and two misses already make 3. So aim at the treble with every dart.',
        'Find your weakest number with the cricket count-up and train that one.'
      ],
      wrong: [
        [
          'You compare numbers from two makes of machine',
          'They count differently. DARTSLIVE stops counting as soon as one player has six numbers open.'
        ]
      ],
      needs: { 'cricket-count-up': 'own' },
      levels: [],
      goal: ['3.50, the cricket half of Rating 13', 'rating'],
      read: ['rating', 'throwAverages', 'plala'],
      tutorial: {
        url: 'https://throw.maz-ui.com/en/blog/darts-averages-explained',
        by: 'Throw',
        title: 'Darts averages explained: 3-dart average, first 9 and MPR'
      }
    },

    {
      id: 'manners',
      name: 'Manners at the board',
      ja: 'マナー',
      track: 'match',
      stage: 1,
      what: 'Throw, collect and wait without getting in anyone’s way.',
      steps: [
        'Wait until the other player is back behind the line.',
        'Stand out of their view and stay quiet while they throw.',
        'Pull your darts out gently with a small twist.',
        'Never throw baseball-style. It breaks soft-tip boards.'
      ],
      wrong: [['You celebrate in the throwing area', 'Step back behind the line first.']],
      needs: { board: 'own' },
      levels: [],
      read: ['jdarule', 'manner'],
      tutorial: ja(
        'aogZSVje-4M',
        'MOYA / モヤ',
        '【ダーツ】初心者講座！ダーツを投げるすべての人へ！絶対に覚えたほうがいいマナーや礼儀について。【MOYA／モヤ】',
        700,
        [546, 563]
      )
    },
    {
      id: 'routine',
      name: 'Throwing routine',
      ja: 'ルーティン',
      track: 'match',
      stage: 3,
      what: 'Do the same few moves before every visit.',
      steps: [
        'Pick a fixed way to walk in and set your feet.',
        'Set the grip the same way, then draw and throw.',
        'On an off day, adjust a detail but keep the order.'
      ],
      wrong: [
        [
          'The routine is only there when it goes well',
          'Run it before every visit, also in practice.'
        ]
      ],
      needs: { 'follow-through': 'own' },
      levels: [],
      tutorial: ja(
        'TCoK4Mlr9NA',
        'DARTSLIVE TV',
        '【グッドダーツ】酒井 素：ルーティンを決めよう -シリーズ最新作は公式WEBとアプリで配信中！- #ダーツ #ダーツプロ #DARTSLIVETV',
        510,
        [79, 89]
      )
    },
    {
      id: 'rating-4',
      name: 'First rating',
      ja: 'レーティング',
      track: 'match',
      stage: 3,
      what: 'Get a DARTSLIVE rating from 01 and cricket matches and reach Rating 4.',
      steps: [
        'Connect the DARTSLIVE app or a DARTSLIVE card to the machine.',
        'Play 01 and standard cricket against somebody, ten matches in all, so that a rating shows.',
        'Friends you play against can be added in the app, so you can compare.'
      ],
      wrong: [
        ['No rating appears', 'Games on your own do not count, only matches against somebody.']
      ],
      needs: { 'count-up': 'own', cricket: 'own' },
      levels: [['dllevel', 'First rating to aim for']],
      goal: ['Rating 4, Flight CC', 'dllevel'],
      read: ['rating'],
      tutorial: {
        url: 'https://www.dartslive.com/jp/beginner/level/',
        title: 'あなたはダーツがどれくらいうまい？',
        by: 'DARTSLIVE',
        lang: 'ja'
      }
    },
    {
      id: 'nerves',
      name: 'Nerves',
      track: 'match',
      stage: 4,
      what: 'Throw your own game while people watch.',
      steps: [
        'Practise with others, or at the place where you will play.',
        'Arrive early and get used to the room and the board.',
        'Be warmed up before your name is called.',
        'Take the racing heart as energy, not as a fault.'
      ],
      wrong: [['You fiddle with a loose flight', 'Carry spare flights already fitted to stems.']],
      needs: { routine: 'own' },
      levels: [],
      tutorial: yt('YJh-laRIdiU', 'Mission Darts', 'Top Tips For Nervous Darts Players', 259)
    },
    {
      id: 'average',
      name: 'Three-dart average',
      track: 'match',
      stage: 4,
      what: 'Track the points you score per three darts and raise it.',
      steps: [
        'Divide points scored by darts thrown, then times three.',
        'Write it down after every leg.',
        'Below about 47, train the single 20 before the treble.',
        'Seven of ten darts in the 20 before you move on.'
      ],
      wrong: [['You force trebles to lift the number', 'Fewer bad darts lift it more.']],
      needs: { 'leg-501': 'own' },
      levels: [],
      read: ['average'],
      tutorial: yt('E6zCJkMADoQ', 'Darts Decoded', 'If You Play Under 47 Average [Do THIS]!', 476)
    },
    {
      id: 'first-nine',
      name: 'First nine average',
      track: 'match',
      stage: 5,
      what: 'Your average over the first nine darts of a leg. It shows your scoring without the finishing.',
      steps: [
        'Write down the points of the first three visits of every leg.',
        'Add them up, divide by nine and take that times three.',
        'Compare it with your average over the whole leg. The first nine is usually higher.',
        'A big gap? Then train doubles and routes.',
        'Hardly any gap, but both are low? Then train the treble 20.',
        'Top professionals average about 90 to 100 over whole matches.'
      ],
      wrong: [
        [
          'You only look at the whole average',
          'It mixes two skills. Split it before you decide what to train.'
        ]
      ],
      needs: { average: 'own' },
      levels: [],
      read: ['throwAverages', 'average'],
      tutorial: {
        url: 'https://throw.maz-ui.com/en/blog/darts-averages-explained',
        by: 'Throw',
        title: 'Darts averages explained: 3-dart average, first 9 and MPR'
      }
    },
    {
      id: 'jdc-challenge',
      name: 'JDC Challenge',
      track: 'match',
      stage: 4,
      what: 'A 57-dart grading routine: Shanghai 10 to 15, every double, Shanghai 15 to 20.',
      steps: [
        'Three darts each at 10 to 15. Only hits on that number score.',
        'One dart at each double, 50 a hit, and one at the bull for 100.',
        'Then 15 to 20, scored like the first part.',
        'Single, double and treble of a number in one visit adds 100.'
      ],
      wrong: [['You judge it from one go', 'Repeat it on a set day and compare.']],
      needs: { 'double-clock': 'own', 'treble-20': 'own' },
      levels: [['jdc', 'Green, league standard']],
      goal: ['450 points for the Green shirt', 'jdc'],
      read: ['jdc'],
      tutorial: yt(
        'AQNwx4-RKp8',
        'ChopperDartsUK',
        'How to Play the JDC Challenge 🎯 Full Rules & Scoring Breakdown',
        759,
        [228, 240]
      )
    },
    {
      id: 'flight-aa',
      name: 'AA flight',
      ja: 'AAフライト',
      track: 'match',
      stage: 5,
      what: 'Reach Rating 13 by bringing every dart closer than the one before.',
      steps: [
        'If a dart lands low, send the next one a touch higher.',
        'Correct by feel. Do not rebuild your form in mid-visit.',
        'Begin inside the treble ring, then shrink the area you allow.'
      ],
      wrong: [
        ['The second dart repeats the miss', 'Move it towards the target, even if it goes past.']
      ],
      needs: { 'rating-4': 'own', bull: 'own' },
      levels: [['rating', 'Rating 13 to 15']],
      goal: ['Rating 13, Flight AA', 'rating'],
      tutorial: ja(
        'gs8NgDSoukM',
        '浅田斉吾 / SeigoAsada',
        '【DARTS】Rt爆上げしてAフライトからAAの壁を越える',
        666,
        [392, 402]
      )
    },
    {
      id: 'flight-sa',
      name: 'SA flight',
      ja: 'SAフライト',
      track: 'match',
      stage: 6,
      what: 'The top flight of the DARTSLIVE rating table.',
      steps: [
        'Use count-up to check set-up, grip and release one by one.',
        'Give the first dart of each visit the most care.',
        'Aim a little above the bull and let the arc bring the dart down.'
      ],
      wrong: [['You lean far in to get closer', 'Keep your weight where your body stays still.']],
      needs: { 'flight-aa': 'own' },
      levels: [['rating', 'Rating 16 to 18']],
      goal: ['Rating 16, Flight SA', 'rating'],
      tutorial: ja(
        'QClmgx4tVR4',
        'ダーツライフ【DARTS LIFE】',
        '【ダーツ】SAフライトのガチの練習がこれです。　#ダーツプロ #ダーツバー #ダーツライブ',
        558,
        [104, 115]
      )
    },
    {
      id: 'choice',
      name: 'Cork and choice',
      ja: 'チョイス',
      track: 'match',
      stage: 6,
      what: 'Win the throw at the bull and make the right call for the deciding leg.',
      steps: [
        'One dart each at the bull. The closer one wins the choice.',
        'The winner takes the first throw or picks the game. The other player gets what is left.',
        'Taking the first throw is usually the stronger call.',
        'If only the game is yours to pick, cricket is easier to turn round.',
        'Pick 01 when yours is clearly stronger than theirs.'
      ],
      wrong: [['You pick the game you enjoy', 'Pick the one where throwing second hurts least.']],
      needs: { 'flight-aa': 'own', 'cricket-tactics': 'own' },
      levels: [],
      read: ['japan', 'second'],
      tutorial: ja(
        '_-cYtpZMHsY',
        'つじもんダーツ研究部',
        '#91[技術編#26]勝つ為の、コークChoice',
        499
      )
    }
  ]
};
