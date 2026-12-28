import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const stock = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Pen Stock', title, seconds, show);
const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });
const kay = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(id, 'ペン回しのプロKay -ケイ-', title, seconds, show);

export const penSpinning: Hobby = {
  id: 'pen-spinning',
  name: 'Pen spinning',
  ja: 'ペン回し',
  tracks: [
    { id: 'core', name: 'Combos', ja: '基本・フリースタイル' },
    { id: 'thumb', name: 'Thumb', ja: 'ノーマル系' },
    { id: 'sonic', name: 'Sonics', ja: 'ソニック系' },
    { id: 'around', name: 'Arounds', ja: 'ガンマン系' },
    { id: 'pass', name: 'Passes', ja: 'パス・インフィニティ系' },
    { id: 'power', name: 'Power' }
  ],
  stages: [
    { name: 'First things', basis: 'Fen Spinner Wiki, introduction' },
    { name: 'The four', basis: 'LimeZzje First Steps, fundamentals. Order: penspinning.org FAQ' },
    {
      name: 'Both ways',
      basis: 'LimeZzje First Steps: reverses and more slots. ペン回し資料室, difficulty 1.0 to 1.5'
    },
    { name: 'Basics', basis: 'LimeZzje First Steps, basics' },
    { name: 'Middle', basis: 'LimeZzje First Steps, intermediate' },
    { name: 'Advanced', basis: 'LimeZzje First Steps, advanced' },
    { name: 'Pro', basis: 'LimeZzje First Steps, expert, and the World Tournament 2025 criteria' }
  ],
  sources: {
    lime: {
      title: 'LimeZzje: First Steps and learning guideline',
      url: 'https://limezzje.github.io/PS/home/firstSteps/html/firstStepsPs.html'
    },
    org: { title: 'penspinning.org: FAQ and tips', url: 'https://www.penspinning.org/info' },
    coffee: {
      title: 'coffeelucky: guide from newbie to pro',
      url: 'https://coffeeluckyps.wordpress.com/2019/10/23/pen-spinning-guide/'
    },
    order: {
      title: 'Pen Stock: what to learn next, in four phases',
      url: 'https://www.youtube.com/watch?v=MDi1a-hZbnU'
    },
    shiryo: {
      title: 'ペン回し資料室: trick list with difficulty',
      url: 'https://www.penspinning.info/tricklist.html'
    },
    shiryoCombo: {
      title: 'ペン回し資料室: combo list with difficulty',
      url: 'https://www.penspinning.info/combolist.html'
    },
    shiryoNames: {
      title: 'ペン回し資料室: trick names and finger numbers',
      url: 'https://www.penspinning.info/whats.html'
    },
    shiryoThumb: {
      title: 'ペン回し資料室: thumb tricks',
      url: 'https://www.penspinning.info/normal/trick/index.html'
    },
    shiryoSonic: {
      title: 'ペン回し資料室: sonic tricks',
      url: 'https://www.penspinning.info/sonic/trick/index.html'
    },
    shiryoThumbCombo: {
      title: 'ペン回し資料室: thumb combos',
      url: 'https://www.penspinning.info/normal/combo/index.html'
    },
    shiryoSonicCombo: {
      title: 'ペン回し資料室: sonic combos',
      url: 'https://www.penspinning.info/sonic/combo/index.html'
    },
    shiryoGunman: {
      title: 'ペン回し資料室: finger around tricks',
      url: 'https://www.penspinning.info/gunman/'
    },
    shiryoPass: { title: 'ペン回し資料室: pass tricks', url: 'https://www.penspinning.info/pass/' },
    fen: {
      title: 'Fen Spinner Wiki: introduction',
      url: 'https://wiki.fenspinner.net/index.php/Introduction_to_Pen_Spinning'
    },
    fenNotation: {
      title: 'Fen Spinner Wiki: notation',
      url: 'https://wiki.fenspinner.net/index.php/Notation'
    },
    fenAround: {
      title: 'Fen Spinner Wiki: arounds',
      url: 'https://wiki.fenspinner.net/index.php/Around'
    },
    fenPass: {
      title: 'Fen Spinner Wiki: passes',
      url: 'https://wiki.fenspinner.net/index.php/Pass'
    },
    fenTwisted: {
      title: 'Fen Spinner Wiki: Twisted Sonic',
      url: 'https://wiki.fenspinner.net/index.php/Twisted_Sonic'
    },
    fenWiper: {
      title: 'Fen Spinner Wiki: wipers and Infinity',
      url: 'https://wiki.fenspinner.net/index.php/Wiper'
    },
    fenShadow: {
      title: 'Fen Spinner Wiki: Shadow',
      url: 'https://wiki.fenspinner.net/index.php/Shadow'
    },
    fenSwivel: {
      title: 'Fen Spinner Wiki: Swivel',
      url: 'https://wiki.fenspinner.net/index.php/Swivel'
    },
    fenPalm: {
      title: 'Fen Spinner Wiki: Palm Spin',
      url: 'https://wiki.fenspinner.net/index.php/Palm_Spin'
    },
    kayArm: {
      title: 'ペン回しのプロKay: Pun Kan how-to',
      url: 'https://www.youtube.com/watch?v=cvqoxR63Tg8'
    },
    wt25: {
      title: 'Fen Spinner Wiki: World Tournament 2025',
      url: 'https://wiki.fenspinner.net/index.php/Pen_Spinning_World_Tournament_2025'
    }
  },
  skills: [
    {
      id: 'slots',
      name: 'Finger numbers and slots',
      track: 'core',
      stage: 0,
      what: 'How spinners name the gap that holds the pen, so that Sonic 23-12 makes sense.',
      steps: [
        'Thumb is T. Index is 1, middle 2, ring 3, little finger 4.',
        'A slot is the pair holding the pen: 12 is index and middle, 23 is middle and ring.',
        'Sonic 23-12 starts in 23 and ends in 12. Reverse is the same path played backwards.'
      ],
      wrong: [
        [
          'Japanese slots look one finger off',
          'Japanese sites count 1 to 5 from the thumb. Take 1 from each number: their 43 is 23 here.'
        ]
      ],
      needs: {},
      levels: [],
      read: ['fenNotation', 'shiryoNames', 'lime'],
      tutorial: yt(
        'tvlGCEbp12c',
        'tilt_ps',
        'Pen Spinning: FULL Beginner Notation Guide',
        579,
        [99, 112]
      )
    },
    {
      id: 'pen',
      name: 'Choosing a pen',
      track: 'core',
      stage: 0,
      what: 'A long, round, balanced pen is enough to start. Spinners move on to a home-made mod.',
      steps: [
        'Start with a long round pen or an unsharpened round pencil.',
        'Leave short click pens and light six-sided ones in the drawer.',
        'For a mod, look for 17 cm or more, weight at both ends and grips. The Ivan mod is a common first one.'
      ],
      wrong: [
        [
          'You buy a short, light mod',
          'Take a longer one with some weight. Light short pens make new tricks harder.'
        ],
        [
          'The pen hurts or breaks when it drops',
          'Practise over a bed or a mat, with no sharp tip and no lead inside.'
        ]
      ],
      needs: { slots: 'own' },
      levels: [],
      read: ['fen', 'org'],
      tutorial: yt('Wvb-eA9V7aE', 'tilt_ps', 'Pen Spinning: Your First Pen Mod', 224)
    },
    {
      id: 'pass',
      name: 'Pass',
      ja: 'パス',
      track: 'core',
      stage: 0,
      what: 'Half a turn that hands the pen from one pair of fingers to the next: 23 to 12.',
      steps: [
        'Hold it in 23 near the middle, longer end away from you, fingers slightly bent.',
        'Keep your index out of the way and ease the pen up over your middle finger.',
        'As it arrives, bend your index onto it and catch in 12.'
      ],
      wrong: [
        [
          'The pen does not get there',
          'Press lightly with your thumb at the start, then push a little more.'
        ],
        [
          'It hits your index finger',
          'Hold the index clear until the pen has crossed your middle finger.'
        ]
      ],
      needs: { pen: 'own' },
      levels: [],
      read: ['fenPass'],
      tutorial: ja(
        '4EDnDx0-Xmw',
        'てるおさん',
        '女子でも絶対出来る! ペン回しのやり方とコツ パス編',
        268,
        [14, 24]
      )
    },
    {
      id: 'k4lc',
      name: 'Kam 4 loop combo (K4LC)',
      track: 'core',
      stage: 3,
      what: 'The classic first combo: Sonic 34-23, Twisted Sonic 23-12, then a ThumbAround 1.5.',
      steps: [
        'Palm down, hold it in 34 with most of the pen towards you.',
        'Sonic 34-23, then go straight into Twisted Sonic 23-12.',
        'Push with your index into a ThumbAround 1.5 and open your hand for the catch.'
      ],
      wrong: [
        [
          'The Twisted Sonic will not flow into the thumb',
          'Practise those two alone, starting with more of the pen towards you.'
        ]
      ],
      needs: { twisted: 'tutorial', sonic: 'tutorial', 'thumb-spin': 'tutorial' },
      levels: [['shiryoSonicCombo', 'Difficulty 2.5, a goal for beginners']],
      read: ['shiryoSonicCombo'],
      tutorial: yt('BzhIrehupgw', 'KTrinh93', "Kam's 4 Loop Combo (K4LC) Tutorial", 279, [267, 275])
    },
    {
      id: 'beginner-combo',
      name: 'First linkage',
      track: 'core',
      stage: 3,
      what: 'Chain tricks you already have, so the slot one ends in is the slot the next starts in.',
      steps: [
        'Palm down, Twisted Sonic 23-12, then Pass Reverse 12-23.',
        'Keep the wrist turning into Twisted Sonic Reverse 23-34.',
        'Pass 34-23, Sonic 23-12, finish with a ThumbAround.'
      ],
      wrong: [
        [
          'It stops between two tricks',
          'Loop just those two until the wrist carries the pen across.'
        ]
      ],
      needs: {
        twisted: 'tutorial',
        'fingerpass-rev': 'tutorial',
        sonic: 'tutorial',
        thumbaround: 'tutorial'
      },
      levels: [['coffee', 'Phase three, linkages and easy combos']],
      read: ['coffee'],
      tutorial: stock('-j0UyJOs3kY', 'Beginner Combo #1. Pen Spinning Tutorial', 434, [63, 75])
    },
    {
      id: 'freestyle',
      name: 'Freestyle',
      ja: 'フリースタイル',
      track: 'core',
      stage: 4,
      what: 'Your own run of 10 to 15 seconds, built from at least ten tricks and filmed in one take.',
      steps: [
        'Do one trick, look where the pen ended, and pick what can start there.',
        'Change palm up to palm down, or blend two tricks, to open new links.',
        'Film in landscape from the palm side, and retake until there is no drop or regrip.'
      ],
      wrong: [
        [
          'Nothing fits after one trick',
          'Practise a trick that starts in that slot. That is your next one to learn.'
        ],
        [
          'The circles are hard to see',
          'Move the camera off the back of the hand, to the palm side.'
        ]
      ],
      needs: { k4lc: 'own' },
      levels: [],
      tutorial: kay(
        '_ZQcgbCGtOs',
        '【ペン回し】フリースタイルの作り方 キホンのキ！ 技の繋ぎ方から撮影まで！',
        731
      )
    },
    {
      id: 'two-hands',
      name: 'Two hands',
      ja: '両手技',
      track: 'core',
      stage: 5,
      what: 'Spin with the other hand too, and send the pen across with a trick.',
      steps: [
        'Give the other hand a ThumbAround first, then Twisted Sonic into ThumbAround.',
        'Swing a Fingerless ThumbAround Reverse over and slide the pen into the other hand.',
        'Bring the other hand in only as the pen arrives.'
      ],
      wrong: [
        ['The pen overshoots the other hand', 'Send it softer, one floating turn.'],
        [
          'It looks like the other hand is waiting',
          'Keep it out of the picture until the last moment.'
        ]
      ],
      needs: {
        'fingerless-thumbaround-rev': 'tutorial',
        thumbaround: 'tutorial',
        twisted: 'tutorial'
      },
      levels: [],
      tutorial: kay(
        'npXGHYIEiM8',
        '【ペン回し解説】両手技入門編！ 基本を押さえて発展させよう！｜ペン回しのプロによる技解説',
        547,
        [240, 251]
      )
    },
    {
      id: 'tournament',
      name: 'Tournament freestyle',
      track: 'core',
      stage: 6,
      what: 'A combo scored as at the World Tournament: difficulty, execution, creativity, construction.',
      steps: [
        'Plan around one theme, with varied tricks that still belong together.',
        'Drill the hard links on their own: ring and little finger work takes longest.',
        'Score your take out of 10 on each of the four points, then fix the lowest.'
      ],
      wrong: [
        [
          'Hands or pen are hard to see',
          'Film clearly, without filters or colour effects. Judges must see every turn.'
        ],
        [
          'A hard link breaks the flow',
          'Learn that link alone first, then put it back into the run.'
        ]
      ],
      needs: { freestyle: 'tutorial' },
      levels: [],
      read: ['wt25'],
      tutorial: kay(
        '4Zx9UIkC1X4',
        '【ムズいよ】これができたら一人前！ペン回しフリースタイル上級編！',
        521,
        [39, 51]
      )
    },

    {
      id: 'thumbaround',
      name: 'ThumbAround',
      ja: 'ノーマル',
      track: 'thumb',
      stage: 1,
      what: 'Flick the pen one full turn around your thumb and catch it again.',
      steps: [
        'Palm up. Lay the pen on index and middle, thumb on top, middle finger at its centre.',
        'Pull the middle finger in like a trigger while the index moves out of the way.',
        'Lead the pen around the bottom of your thumb and catch it between thumb and index.'
      ],
      wrong: [
        ['It falls towards you', 'Push harder, or tip your hand a little away from you.'],
        [
          'It flies over the back of your hand',
          'Push softer. Keep your wrist still and let the finger do the work.'
        ]
      ],
      needs: { pass: 'own' },
      levels: [
        ['lime', 'Fundamentals'],
        ['order', 'Phase 1'],
        ['shiryo', 'Difficulty 1.0'],
        ['fen', 'Medium']
      ],
      read: ['shiryoThumb'],
      tutorial: stock(
        'kQx_45IGWCw',
        'Pen Spinning Thumb Around - Easy. Explained tutorial',
        270,
        [10, 21]
      )
    },
    {
      id: 'thumbaround-rev',
      name: 'ThumbAround Reverse',
      ja: 'リバース',
      track: 'thumb',
      stage: 2,
      what: 'The ThumbAround the other way round, pushed with the index finger.',
      steps: [
        'Palm up, pen on index and middle, index near the centre of gravity, thumb on top.',
        'Curl the index sharply, as if pulling a trigger, with middle and ring moving aside.',
        'Catch with the middle finger once the pen has gone around the thumb.'
      ],
      wrong: [
        ['The push is weak', 'Hook the index and squeeze the pen between its tip and your thumb.'],
        ['You cannot catch it', 'Lift your thumb a little as the pen comes back towards you.']
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [
        ['coffee', 'Four fundamentals plus their reverses'],
        ['order', 'Phase 1'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['shiryoThumb'],
      tutorial: stock(
        'd32ufaR9QIs',
        'Pen Spinning Thumb Around Reverse (TA rev) - basic tutorial',
        288,
        [6, 15]
      )
    },
    {
      id: 'harmonic',
      name: 'ThumbAround Harmonic',
      ja: 'ハーモニック',
      track: 'thumb',
      stage: 3,
      what: 'ThumbAround and Reverse back and forth without stopping.',
      steps: [
        'ThumbAround, pushed with the middle finger, catching between thumb and index.',
        'Then fold the index like a hook and stop the pen against it.',
        'Push straight back with the index, stop it with the middle, and push again.'
      ],
      wrong: [
        [
          'There is a pause at each end',
          'Treat each catch as the start of the next push, and shorten the gap bit by bit.'
        ],
        ['It slides out of place', 'Catch close to one cap, the same cap every time.']
      ],
      needs: { thumbaround: 'tutorial', 'thumbaround-rev': 'tutorial' },
      levels: [['shiryoCombo', 'Difficulty 2.5']],
      read: ['shiryoThumbCombo'],
      tutorial: stock(
        'IZIqyMDS8C4',
        'THUMB AROUND HARMONIC - EASY PEN SPINNING TUTORIAL',
        270,
        [35, 44]
      )
    },
    {
      id: 'thumb-spin',
      name: 'ThumbAround 1.5 and double',
      ja: 'シングルアクセル・ダブル',
      track: 'thumb',
      stage: 3,
      what: 'Let the pen keep turning on top of the thumb for extra half turns before the catch.',
      steps: [
        'Set up and push as for a ThumbAround.',
        'Keep your index in, so thumb and index make a flat platform for the pen.',
        'When you want it back, lift the index and let the pen drop into the thumb flap.'
      ],
      wrong: [
        ['It slides off the platform', 'Lay the pen flatter as you push and keep your hand level.'],
        ['It stops after one turn', 'Push a little harder, but balance matters more than force.']
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [
        ['shiryo', 'Difficulty 1.5 for one and a half, 2.0 for double'],
        ['coffee', 'Phase three, as TA x2']
      ],
      read: ['shiryoThumb'],
      tutorial: yt('2N3POOqv2dU', 'shoeman6', 'Pen Spinning Tutorial - Thumbspin', 135, [19, 30])
    },
    {
      id: 'fingerless-thumbaround-rev',
      name: 'Fingerless ThumbAround Reverse',
      ja: 'フィンガーレスリバース',
      track: 'thumb',
      stage: 3,
      what: 'The reverse turn around the thumb, driven only by your wrist.',
      steps: [
        'Palm up, hold it in the thumb flap near one end, long part pointing up.',
        'Circle your wrist: towards you and up, then forward and down.',
        'On the push forward, loosen the thumb and let go.',
        'Lift the wrist again to bring the pen around, and catch in 12 or 23.'
      ],
      wrong: [
        ['The pen never leaves the flap', 'Hold it without squeezing and let it sway first.'],
        ['It flies off', 'Make the circle smaller and keep the thumb close.']
      ],
      needs: { 'thumbaround-rev': 'own' },
      levels: [['shiryo', 'Difficulty 1.0']],
      read: ['shiryoThumb'],
      tutorial: stock(
        'ZeGQkD2mceI',
        'FingerLess ThumbAround Reverse / FL TA Reverse / Pen Spinning trick tutorial',
        358,
        [43, 55]
      )
    },
    {
      id: 'fingerless-thumbaround',
      name: 'Fingerless ThumbAround',
      ja: 'フィンガーレスノーマル',
      track: 'thumb',
      stage: 3,
      what: 'A ThumbAround with no finger push: the swing of your hand moves the pen.',
      steps: [
        'Hold it in the thumb flap near one cap, long part on the palm side.',
        'Let it sway, then pull your hand sharply towards you.',
        'Push forward and up, move the thumb away, and let the pen go over it.',
        'Close the thumb and catch it in the flap.'
      ],
      wrong: [
        [
          'It does not get round the thumb',
          'Pull and push more sharply, drawing a backwards C with the hand.'
        ],
        [
          'You wave your whole arm',
          'Once it works, make the motion smaller until mostly the thumb moves.'
        ]
      ],
      needs: { thumbaround: 'tutorial', 'fingerless-thumbaround-rev': 'tutorial' },
      levels: [
        ['lime', 'Basics'],
        ['shiryo', 'Difficulty 1.0']
      ],
      read: ['shiryoThumb'],
      tutorial: stock(
        '2YYDfz1133c',
        'FINGERLESS THUMB AROUND (FL TA) / PEN SPINNING TUTORIAL',
        323,
        [37, 43]
      )
    },
    {
      id: 'extended-thumbaround',
      name: 'Extended ThumbAround',
      ja: 'スプレッドシングルアクセル',
      track: 'thumb',
      stage: 3,
      what: 'A ThumbAround that carries on for half a turn around the index finger.',
      steps: [
        'Hold it in 12 and push with the middle finger, as for a ThumbAround.',
        'As the pen goes behind your thumb, join index to thumb and turn your hand palm down.',
        'Keep the middle bent and index straight so the pen passes under the index.',
        'Lift the middle finger and catch in 12.'
      ],
      wrong: [
        ['The pen falls off the index', 'Finish turning the hand before the thumb turn ends.'],
        [
          'It does not reach the index',
          'Push a little harder, without losing control of the thumb turn.'
        ]
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [
        ['lime', 'Basics'],
        ['order', 'Phase 3'],
        ['coffee', 'Phase three'],
        ['shiryoCombo', 'Difficulty 2.0, as spread single axel']
      ],
      tutorial: stock(
        '_e0aH-0OIeA',
        'Extended Thumb Around from scratch / Pen Spinning tutorial',
        239,
        [1, 11]
      )
    },
    {
      id: 'fake-double',
      name: 'Fake Double',
      ja: 'スプレッドダブル',
      track: 'thumb',
      stage: 4,
      what: 'A ThumbAround that flows into an IndexAround: two turns, one on each finger.',
      steps: [
        'Hold it between thumb, index and middle, on the top joints.',
        'Push with the middle so the pen goes over the thumb at its centre, not its back.',
        'Raise hand and thumb so the pen meets the index.',
        'Let it circle the index and catch it.'
      ],
      wrong: [
        [
          'It never gets round the index',
          'The longer part should point away from you as it meets the finger.'
        ],
        ['Your hand flies around', 'Once it works, raise the hand less and less.']
      ],
      needs: { thumbaround: 'tutorial', indexaround: 'tutorial' },
      levels: [
        ['order', 'Phase 3'],
        ['shiryoCombo', 'Difficulty 2.5, as トルネード']
      ],
      read: ['fenAround'],
      tutorial: stock(
        'dYY01xeIhRE',
        'How to do Fake Double / Pen Spinning trick tutorial',
        305,
        [0, 9]
      )
    },
    {
      id: 'thumbaround-release',
      name: 'ThumbAround Release',
      track: 'thumb',
      stage: 5,
      what: 'Your first aerial: hit the pen into the air at the end of a ThumbAround and catch it.',
      steps: [
        'Do a ThumbAround.',
        'As the turn completes, hit the pen with the base of your index finger.',
        'Aim between the centre and the top cap, and send it straight up.',
        'Turn your palm down and catch it in 12.'
      ],
      wrong: [
        ['It flies off sideways', 'Practise the throw alone until it goes straight up.'],
        ['No time to catch', 'Hit a little harder, and keep your eyes on the pen.']
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [],
      tutorial: stock(
        'MYMO0t5ceuI',
        'ThumbAround Release - Simple Aerial pen spinning trick',
        210,
        [16, 27]
      )
    },

    {
      id: 'charge',
      name: 'Charge',
      ja: 'フェイクトソニック',
      track: 'sonic',
      stage: 1,
      what: 'The pen draws a circle while the same two fingers keep holding it.',
      steps: [
        'Palm side. Hold it in 12 at the centre of gravity, fingers loosely bent.',
        'Straighten the fingers quickly, middle a touch faster than index.',
        'Move the index in front of the middle, then behind it, so the ends draw circles.'
      ],
      wrong: [
        [
          'It only shakes side to side',
          'Move the index further in front of and behind the middle, for a wider circle.'
        ],
        [
          'It creeps out of the slot',
          'Loosen your grip for an instant and let it drop back to its centre.'
        ]
      ],
      needs: { thumbaround: 'org' },
      levels: [
        ['lime', 'Fundamentals'],
        ['order', 'Phase 1'],
        ['shiryo', 'Difficulty 1.0, as フェイクトソニック'],
        ['fen', 'Medium']
      ],
      read: ['shiryoSonic'],
      tutorial: stock(
        'XddJ_YiNyJI',
        'HOW TO CHARGE (and continuous) - BASIC PEN SPINNING TRICK FOR BEGINNERS',
        456,
        [57, 67]
      )
    },
    {
      id: 'sonic',
      name: 'Sonic',
      ja: 'ソニック',
      track: 'sonic',
      stage: 1,
      what: 'Sonic 23-12: one full turn behind the middle finger, moving up a slot.',
      steps: [
        'Hold it in 23 with one end propped in the thumb flap, fingers bent.',
        'Take the thumb away, push with the middle and raise the ring, popping the pen over.',
        'Bring index and ring together so it cannot escape.',
        'Catch in 12, the same end back towards the thumb flap.'
      ],
      wrong: [
        [
          'The pen shoots away',
          'Close index to ring as it passes, and keep the middle low until it is by.'
        ],
        ['It will not start', 'Practise slowly, guiding one end round with your other hand.']
      ],
      needs: { charge: 'tutorial' },
      levels: [
        ['lime', 'Fundamentals'],
        ['order', 'Phase 1'],
        ['shiryo', 'Difficulty 1.0'],
        ['fen', 'Easy']
      ],
      read: ['shiryoSonic'],
      tutorial: stock('lNeTo-uUd2k', 'Pen Spinning SONIC. Basic Trick tutorial', 348, [36, 48])
    },
    {
      id: 'charge-rev',
      name: 'Charge Reverse',
      ja: 'フェイクトソニックリバース',
      track: 'sonic',
      stage: 2,
      what: 'The Charge circle in the other direction.',
      steps: [
        'Palm side. Hold it in 12 at the centre, upper end tipped slightly towards you.',
        'Straighten your fingers sharply to push the pen out.',
        'The index leads: raise it above the middle, then take it below.'
      ],
      wrong: [
        ['The circle dies', 'Keep the other fingers still and move mostly the index, loosely.']
      ],
      needs: { charge: 'tutorial' },
      levels: [
        ['coffee', 'Four fundamentals plus their reverses'],
        ['order', 'Phase 1']
      ],
      tutorial: stock(
        'Xl09X2tzmiw',
        'CHARGE REVERSE! BASIC PEN SPINNING TRICK TUTORIAL',
        264,
        [12, 21]
      )
    },
    {
      id: 'sonic-rev',
      name: 'Sonic Reverse',
      ja: 'ソニックリバース',
      track: 'sonic',
      stage: 2,
      what: 'Sonic Reverse 12-23: one turn the other way, moving down a slot.',
      steps: [
        'Palm side, hold it in 12 and tip it upright with a small index push.',
        'Straighten all fingers, keeping the middle low so the pen can go behind it.',
        'Let the index push the pen, and raise the ring to meet the index.',
        'Move the index away, lift the middle and fix the pen in 23.'
      ],
      wrong: [
        [
          'The pen hits your middle finger',
          'Keep that finger lower than the others until the pen is past.'
        ]
      ],
      needs: { sonic: 'tutorial', 'charge-rev': 'tutorial' },
      levels: [
        ['coffee', 'Four fundamentals plus their reverses'],
        ['order', 'Phase 1'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['shiryoSonic'],
      tutorial: stock(
        'ViKX4T-prOw',
        'SONIC REVERSE / DETAILED PEN SPINNING TRICK TUTORIAL',
        349,
        [47, 53]
      )
    },
    {
      id: 'sonic-rise',
      name: 'Sonic rise, fall and harmonic',
      ja: 'フルーエントソニック',
      track: 'sonic',
      stage: 2,
      what: 'Two Sonics in a row up the hand, two reverses down, then both without a break.',
      steps: [
        'Rise: Sonic 34-23, and roll straight into Sonic 23-12 without catching.',
        'Fall: Sonic Reverse 12-23, then straight into Sonic Reverse 23-34.',
        'Harmonic: do the rise, and go into the fall the moment the pen bounces in 12.'
      ],
      wrong: [
        [
          'There is a stop in the middle',
          'A pause is fine at first. Shorten it until the second Sonic takes over.'
        ]
      ],
      needs: { sonic: 'tutorial', 'sonic-rev': 'tutorial' },
      levels: [['shiryoCombo', 'Difficulty 1.0, harmonic 1.5']],
      read: ['shiryoSonicCombo'],
      tutorial: yt(
        '5suosGJddoE',
        '⚫️羅碁夢⚪️囲碁チャンネル',
        'Sonic Rise Fall Harmonic Tutorial by Eso converted to right hand',
        230,
        [83, 93]
      )
    },
    {
      id: 'twisted',
      name: 'Twisted Sonic',
      ja: 'ソニックひねり',
      track: 'sonic',
      stage: 3,
      what: 'A Charge joined to a pass, 23 to 12. The combo filler everyone uses.',
      steps: [
        'Hold it in 23, fingers loose, longer part pointing up.',
        'Straighten your fingers into a Charge.',
        'Lower the index so the pen swings behind it.',
        'Lift the index and take the pen in 12, keeping the circle going.'
      ],
      wrong: [
        [
          'It looks flat',
          'Practise a Charge holding the pen near one end, to draw a rounder circle.'
        ]
      ],
      needs: { charge: 'tutorial', pass: 'tutorial' },
      levels: [
        ['lime', 'Basics'],
        ['order', 'Phase 2'],
        ['coffee', 'Phase two'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['fenTwisted'],
      tutorial: stock(
        'Pij3diiitcg',
        'TWISTED SONIC IN 1 HOUR - QUICK AND DETAILED PEN SPINNING TUTORIAL',
        229,
        [6, 15]
      )
    },
    {
      id: 'shadow',
      name: 'Shadow',
      ja: 'シャドウ',
      track: 'sonic',
      stage: 3,
      what: 'One and a half turns with the pen spinning free on the back of your fingers. Start 12 to 12.',
      steps: [
        'Palm down, hold it loosely in 12 near one end, long part pointing away.',
        'Swing the hand right, then sharply left.',
        'Release with the middle finger and raise the index, so the pen spins on top.',
        'Open the index, let the pen drop into 12 and grip it.'
      ],
      wrong: [
        [
          'You cannot let go',
          'Practise only the release until dropping the pen no longer worries you.'
        ],
        [
          'It falls off the hand',
          'Use a gentler swing and keep index and middle together as a bigger landing.'
        ]
      ],
      needs: { sonic: 'shiryoSonic' },
      levels: [
        ['lime', 'Basics'],
        ['coffee', 'Phase two'],
        ['order', 'Phase 4'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['fenShadow', 'shiryoSonic'],
      tutorial: stock('FIBjJDPIC8w', 'Your next level / Shadow pen spinning trick', 442, [1, 8])
    },
    {
      id: 'warped',
      name: 'Warped Sonic',
      track: 'sonic',
      stage: 4,
      what: 'A Twisted Sonic that goes down the hand: Charge in 12, then pass 12-23.',
      steps: [
        'Charge in 12.',
        'Just before the circle closes, bend the ring finger ready to take it.',
        'Push with the index and pass the pen to 23.'
      ],
      wrong: [
        [
          'The pass cuts the circle',
          'Wait for almost the whole turn, and bend the ring finger further.'
        ]
      ],
      needs: { twisted: 'fenTwisted', charge: 'tutorial', fingerpass: 'tutorial' },
      levels: [
        ['lime', 'Intermediate'],
        ['order', 'Phase 2'],
        ['coffee', 'Phase two']
      ],
      read: ['fenTwisted'],
      tutorial: stock(
        'C7W1IPnoAD0',
        'WARPED SONIC - GOOD LOOKING HYBRID TRICK WITH A PEN.  PEN SPINNING TUTORIAL',
        189,
        [43, 49]
      )
    },
    {
      id: 'inverse-sonic',
      name: 'Inverse Sonic',
      track: 'sonic',
      stage: 4,
      what: 'A Sonic 23-12 that crosses in front of the middle finger, with two full turns.',
      steps: [
        'Hold it in 23 at the centre, index covering it.',
        'First learn the move: put the pen in 13, in front of the middle finger.',
        'Charge in 23; as the pen passes the front, lower the middle and take it through 13.',
        'Finish with a second Charge in 12.'
      ],
      wrong: [
        [
          'You do a normal Sonic',
          'Old habit. Think of it as a relative of Twisted Sonic and go slowly.'
        ]
      ],
      needs: { twisted: 'tutorial', sonic: 'tutorial' },
      levels: [
        ['lime', 'Intermediate'],
        ['coffee', 'Phase two']
      ],
      tutorial: stock('9XK_eadrXIY', 'Inverse Sonic - Pen Spinning tutorial', 273, [10, 18])
    },
    {
      id: 'demon-sonic',
      name: "Demon's Sonic",
      ja: 'デーモンズソニック',
      track: 'sonic',
      stage: 4,
      what: 'Half a Sonic, then half a Twisted Sonic: 34 to 12, one and a half turns.',
      steps: [
        'Palm up or palm down, hold it in 34 with most weight towards you.',
        'Start a Sonic 34-23.',
        'As the pen goes behind the ring finger, bend index and ring.',
        'Let it circle half a turn over the ring, drop onto the index and take it in 12.'
      ],
      wrong: [
        [
          'It goes round, then slides flat into 12',
          'Keep the circle up to the end, like the finish of a Twisted Sonic.'
        ]
      ],
      needs: { twisted: 'tutorial', sonic: 'tutorial' },
      levels: [
        ['lime', 'Intermediate'],
        ['coffee', 'Phase three'],
        ['shiryoCombo', 'Difficulty 2.0']
      ],
      read: ['shiryoSonicCombo'],
      tutorial: stock(
        '8cA2B6snwDk',
        "Demon's Sonic - learn in one evening / Pen Spinning tutorial",
        140,
        [16, 24]
      )
    },
    {
      id: 'double-charge',
      name: 'Double Charge',
      ja: 'ダブルチャージ',
      track: 'sonic',
      stage: 4,
      what: 'Twisted Sonic 23-12 and Warped Sonic 12-23, looped so the pen never stops.',
      steps: [
        'Twisted Sonic 23-12.',
        'As the pen reaches 12, bend the ring finger to let it swing through.',
        'Push it back with a Warped Sonic and finish the circle in 23.',
        'Go straight into the next Twisted Sonic.'
      ],
      wrong: [
        [
          'It dies in 12',
          'Keep every part circular. A straight pass has no speed left for the next one.'
        ],
        ['It drifts to one end', 'Keep hold near the centre throughout.']
      ],
      needs: { warped: 'tutorial', twisted: 'tutorial' },
      levels: [
        ['coffee', 'Phase three'],
        ['shiryoCombo', 'Difficulty 1.5']
      ],
      read: ['shiryoSonicCombo', 'fenTwisted'],
      tutorial: stock(
        'wc3wECKfVQU',
        'Stop doing Charge - do Double Charge Continuous / Pen Spinning tutorial',
        422,
        [14, 23]
      )
    },
    {
      id: 'flush-sonic',
      name: 'Flush Sonic',
      ja: 'フラッシュソニック',
      track: 'sonic',
      stage: 5,
      what: 'A four-finger Sonic where index and little finger hold the pen by themselves for a moment.',
      steps: [
        'Start a Sonic from 34.',
        'Bend the ring finger right down and let the pen travel into the little finger.',
        'Push with the index, raise the little finger and keep the middle finger clear.',
        'As the pen passes the middle, close into 23 and Charge.'
      ],
      wrong: [
        [
          'The pen catches on a finger',
          'Keep the middle far from it and the ring fully bent. Spin nearer the tips.'
        ],
        ['Your hand aches', 'The position is hard on fingers. Warm up, and stop when it hurts.']
      ],
      needs: { 'inverse-sonic': 'tutorial', sonic: 'tutorial' },
      levels: [
        ['lime', 'Advanced'],
        ['shiryo', 'Difficulty 2.0']
      ],
      read: ['shiryoSonic'],
      tutorial: stock('gKnXZtutTIo', 'Flush Sonic Explained / Pen Spinning trick', 249, [8, 17])
    },
    {
      id: 'inverse-shadow',
      name: 'Inverse Shadow',
      track: 'sonic',
      stage: 6,
      what: 'The Shadow on the palm side: the pen spins free over your upturned fingers.',
      steps: [
        'Palm up, tilted slightly, hand and fingers bent back as flat as you can.',
        'Start as a Charge in 12, most of the pen towards you.',
        'As it comes parallel, lift the middle finger to free it, then lower it flat again.',
        'Lift the index and close on the pen as it rolls into 12.'
      ],
      wrong: [
        [
          'The pen hits your palm',
          'Flatten the hand more and tilt it so the pen drifts towards the fingers.'
        ],
        [
          'You cannot tell if it was 1.5 turns',
          'Use a pen with two different ends and check which one faces you.'
        ]
      ],
      needs: { shadow: 'tutorial', charge: 'tutorial' },
      levels: [['lime', 'Expert']],
      read: ['fenShadow'],
      tutorial: yt('R8vVE7j-cJI', 'KTrinh93', '[REMASTERED] Inverse Shadow Tutorial', 537, [4, 15])
    },

    {
      id: 'neosonic',
      name: 'Neo Sonic',
      track: 'around',
      stage: 3,
      what: 'Half a turn over the index finger, from 12 to thumb and index. Despite the name, not a Sonic.',
      steps: [
        'Hold it in 12, level, resting on the middle finger with the index on top.',
        'Jab up with the middle finger and nudge with the index, keeping the index low.',
        'Stop the pen with your thumb on the far side.'
      ],
      wrong: [
        ['The pen does not clear the index', 'Jab harder with the middle and keep the index down.'],
        ['The middle finger blocks it', 'Move it up and out after the jab.']
      ],
      needs: { thumbaround: 'own' },
      levels: [
        ['lime', 'Basics'],
        ['order', 'Phase 2'],
        ['coffee', 'Needs no other trick']
      ],
      read: ['fenAround'],
      tutorial: stock(
        'IXgBq0yLs_4',
        '2 EASIEST BEGINNER PEN SPINNING TRICKS. NEO SONIC & NEO SONIC REVERSE TUTORIAL',
        413,
        [94, 105]
      )
    },
    {
      id: 'indexaround',
      name: 'IndexAround',
      ja: 'ガンマンリバース',
      track: 'around',
      stage: 3,
      what: 'A full turn around the index finger, from 12 back to 12.',
      steps: [
        'Palm down, hold it in 12 near one cap, longer part towards you.',
        'Sway it, turn palm side and push with the middle finger over the index.',
        'Bend the middle out of the way, then straighten it and catch in 12.'
      ],
      wrong: [
        [
          'The pen hits your middle finger',
          'Fold that finger further until the pen has gone past it.'
        ],
        [
          'It falls on the way up',
          'Push harder than for a ThumbAround. Gravity works against you here.'
        ]
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [
        ['lime', 'Basics'],
        ['order', 'Phase 3'],
        ['coffee', 'Phase two'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['shiryoGunman'],
      tutorial: stock(
        'nDQNln8T9IY',
        'EXPLAINED PEN SPINNING TRICK - INDEX AROUND TUTORIAL',
        292,
        [52, 60]
      )
    },
    {
      id: 'indexaround-rev',
      name: 'IndexAround Reverse',
      ja: 'ガンマン',
      track: 'around',
      stage: 3,
      what: 'The turn around the index finger in the other direction.',
      steps: [
        'Hold it in 12.',
        'Push outwards with the middle finger, as if starting a Sonic.',
        'Do not let it land on the next finger: let it circle the index once.',
        'Catch it again in 12.'
      ],
      wrong: [
        [
          'You catch too early or too late',
          'Timing is the whole trick. Repeat the turn alone until you know when to close.'
        ]
      ],
      needs: { indexaround: 'own' },
      levels: [['shiryo', 'Difficulty 1.5']],
      read: ['shiryoGunman'],
      tutorial: stock(
        'DL20TUPdrdA',
        'Index Around Reverse - Pen Spinning trick tutorial',
        304,
        [28, 37]
      )
    },
    {
      id: 'backaround',
      name: 'BackAround',
      ja: 'バックアラウンド',
      track: 'around',
      stage: 3,
      what: 'A turn around the index finger tilted the other way, flicked by the wrist.',
      steps: [
        'Palm side, hold it in 12 with more of the pen away from you.',
        'Wind the hand in a little, then flick gently so the pen goes backwards round the index.',
        'Bring the hand back up and close on it in 12.'
      ],
      wrong: [
        [
          'The pen falls towards your little finger',
          'Flick a bit harder. Falling towards the thumb means the force is right.'
        ],
        [
          'It goes under the middle finger',
          'Stay palm side. Only dip palm down just after the release.'
        ]
      ],
      needs: { indexaround: 'tutorial' },
      levels: [
        ['lime', 'Basics'],
        ['coffee', 'Phase two'],
        ['shiryo', 'Difficulty 1.5']
      ],
      read: ['shiryoGunman'],
      tutorial: yt('rUPsGpD-Y4Q', 'KTrinh93', '[REMASTERED] Backaround Tutorial', 447, [5, 16])
    },
    {
      id: 'index-bak',
      name: 'Index Bak (Korean BackAround)',
      track: 'around',
      stage: 3,
      what: 'The bak used in modern combos: the hand rolls over and the pen circles the index.',
      steps: [
        'Palm up, hold it near one cap with thumb, index and middle, long part pointing away.',
        'Turn your palm down in a small arc, middle finger bent.',
        'Let the pen go round the top of the index.',
        'Lift thumb and middle to stop it, and hold it in 12.'
      ],
      wrong: [
        [
          'The pen will not clear the finger',
          'Add a small circle to the wrist turn for more momentum.'
        ],
        ['The thumb blocks it', 'Move the thumb away the moment the pen needs to pass.']
      ],
      needs: { backaround: 'own' },
      levels: [['order', 'Phase 3']],
      tutorial: stock(
        '8qCitjI3Dx4',
        'Index Bak / Korean backaround / Pen Spinning trick tutorial',
        274,
        [8, 17]
      )
    },
    {
      id: 'middlearound',
      name: 'MiddleAround and RingAround',
      track: 'around',
      stage: 4,
      what: 'The IndexAround moved down the hand, to the middle and then the ring finger.',
      steps: [
        'Middle: hold in 23, more of the pen towards you, and push with the ring finger.',
        'Ring: hold in 34 and push with the little finger.',
        'Move the pushing finger clear, then back to catch.',
        'For the ring, tilt the hand outward so the pen drops into the slot.'
      ],
      wrong: [
        [
          'You cannot judge the force',
          'Push and let it fall a few times until it lands right under your hand.'
        ],
        ['The little finger cannot reach', 'Tilt the hand further outward.']
      ],
      needs: { indexaround: 'tutorial' },
      levels: [
        ['lime', 'Intermediate'],
        ['order', 'Phase 3'],
        ['coffee', 'Phase two']
      ],
      read: ['fenAround'],
      tutorial: yt(
        '1lnE2fKbfXw',
        'KTrinh93',
        '[REMASTERED] Around Tutorial (Index, Middle, Ring)',
        590,
        [4, 16]
      )
    },
    {
      id: 'finger-baks',
      name: 'Middle, ring and pinky bak',
      track: 'around',
      stage: 4,
      what: 'The index bak on each of the other three fingers.',
      steps: [
        'Lay the pen with the target finger on top and its neighbours underneath.',
        'Turn your wrist over and pull the neighbours down so the pen can circle.',
        'Press with the target finger to catch.'
      ],
      wrong: [
        [
          'Ring and little finger move together',
          'Train the little finger alone for a few minutes before ring and pinky bak.'
        ]
      ],
      needs: { 'index-bak': 'tutorial' },
      levels: [
        ['lime', 'Intermediate'],
        ['order', 'Phase 3']
      ],
      tutorial: yt(
        'sy1d1ksfLjQ',
        'DawaSmood',
        'Pen Spinning: I learned the Mid, Ring, and Pinky Baks',
        362
      )
    },
    {
      id: 'twisted-bust',
      name: 'Twisted Sonic Bust',
      track: 'around',
      stage: 4,
      what: 'A Twisted Sonic that keeps going into a turn around the back of the index finger.',
      steps: [
        'Hold it in 23, longer part away. Twisted Sonic palm down.',
        'As it reaches 12, turn palm side and curve the index so the pen goes over it.',
        'Turn palm down again and take it in 12.'
      ],
      wrong: [
        [
          'The pen does not get over the index',
          'Keep the long part away from you and give a small shake of the hand.'
        ],
        [
          'You cannot find the force',
          'Throw it over the index a few times without trying to catch.'
        ]
      ],
      needs: { twisted: 'tutorial', indexaround: 'own' },
      levels: [
        ['lime', 'Intermediate'],
        ['order', 'Phase 3']
      ],
      read: ['fenAround'],
      tutorial: stock(
        '-3Dym3Rx-38',
        'It impressed my friends - Twisted Sonic Bust / Pen Spinning tutorial',
        323,
        [3, 10]
      )
    },
    {
      id: 'multiple-bust',
      name: 'Multiple Busts',
      track: 'around',
      stage: 5,
      what: 'Bust after bust around the index finger, palm down. A favourite power finisher.',
      steps: [
        'Extended ThumbAround, and keep the hand palm down.',
        'Bump the centre of the pen with your curled middle finger to send it round again.',
        'Guide it with small index moves, staying near the same point of the pen.',
        'Add one bust at a time, and catch in 12.'
      ],
      wrong: [
        ['You hit it with the index', 'The middle finger does the work. The index only steers.'],
        ['The hand twists side to side', 'Keep it flat, palm down, and only shake it a little.']
      ],
      needs: { 'twisted-bust': 'tutorial', 'extended-thumbaround': 'tutorial' },
      levels: [['lime', 'Advanced']],
      read: ['fenAround'],
      tutorial: stock('ZF2D8VLl_Ks', 'Bust Continuous / Pen Spinning tutorial', 418, [246, 258])
    },
    {
      id: 'bakfall',
      name: 'BackAround Fall',
      track: 'around',
      stage: 5,
      what: 'Four baks in a row, index to little finger, taking the pen from 12 to 34.',
      steps: [
        'Link index bak to middle bak, stopping the first with the middle finger only.',
        'Add the ring bak, using more wrist as your palm ends up further down.',
        'Learn the pinky bak alone, then add it.',
        'Catch at the end with the little finger: nothing else is there to stop the pen.'
      ],
      wrong: [
        [
          'The pen stalls at the ring finger',
          'Carry the speed over from the middle bak with a bigger hand movement.'
        ],
        ['You drop the last catch', 'That is the hardest part. Drill ring to pinky by itself.']
      ],
      needs: { 'finger-baks': 'tutorial', 'index-bak': 'tutorial' },
      levels: [['lime', 'Advanced']],
      read: ['fenAround'],
      tutorial: stock(
        'aNWz3VIYfzI',
        'Time to learn Bak Fall finally / Pen Spinning trick tutorial',
        704,
        [29, 38]
      )
    },
    {
      id: 'hai-tua',
      name: 'Hai Tua',
      track: 'around',
      stage: 6,
      what: 'The pen travels round the whole hand: an extended ThumbAround, over the back, over the thumb.',
      steps: [
        'Extended ThumbAround, but close index and middle and let the pen pass the little finger.',
        'Turn your hand towards you so it slides to that edge.',
        'Flip the hand palm up sharply to toss it off the edge.',
        'Catch it with a Fingerless ThumbAround.'
      ],
      wrong: [
        [
          'It flies all over',
          'Flip the hand instead of moving it up and down, and keep the pen low.'
        ],
        [
          'It spins too wildly to control',
          'Learn it first from the thumb start, then try it after a Twisted Sonic Bust.'
        ]
      ],
      needs: {
        'extended-thumbaround': 'tutorial',
        'twisted-bust': 'tutorial',
        'fingerless-thumbaround': 'tutorial'
      },
      levels: [['lime', 'Expert']],
      read: ['fenAround'],
      tutorial: stock(
        '2coMA5HkkbU',
        'Hai Tua - easy way to master hard Pen Spinning trick',
        477,
        [14, 24]
      )
    },
    {
      id: 'pun-kan',
      name: 'Pun Kan (arm around)',
      ja: 'プンカン',
      track: 'around',
      stage: 6,
      what: 'The pen goes once around your forearm and lands back in the thumb flap.',
      steps: [
        'Toss it from a ThumbAround so it makes half a turn before reaching your arm.',
        'Meet it near the lower third of the forearm and circle the arm around it.',
        'Get your hand underneath quickly.',
        'Catch it in the thumb flap, like a Fingerless ThumbAround.'
      ],
      wrong: [
        ['It flies straight up', 'Toss it so it rotates away from you, at about 45 degrees.'],
        [
          'The arm chases the pen and misses',
          'Bring the arm to the pen, swinging from the elbow in a small circle.'
        ]
      ],
      needs: { thumbaround: 'tutorial', 'fingerless-thumbaround': 'tutorial' },
      levels: [],
      read: ['kayArm', 'fenAround'],
      tutorial: yt('2U03tOJLCmM', 'SuperVValrus', 'Pun Kan Tutorial', 253, [3, 12])
    },
    {
      id: 'pinky-spread',
      name: 'Pinky Spread',
      ja: 'スプレッド',
      track: 'around',
      stage: 6,
      what: 'A PowerPass whose last push from the little finger sends the pen into the air.',
      steps: [
        'Do a PowerPass and carry it on to the little finger.',
        'Push with the middle of the little finger, not its tip, keeping that finger straight.',
        'Jerk the hand up as you curl it, so the pen leaves flat.',
        'Turn the hand and catch it in 12.'
      ],
      wrong: [
        ['You slap the pen', 'Push it, gently. An aerial is about control, not force.'],
        ['It flies vertically or at you', 'Adjust the push until it rotates level with the floor.']
      ],
      needs: { powerpass: 'tutorial' },
      levels: [['lime', 'Expert']],
      read: ['fenAround'],
      tutorial: stock('ntUGecjN5qU', 'EASY WAY TO MASTER PINKY SPREAD / Pen Spinning Tutorial', 428)
    },

    {
      id: 'fingerpass',
      name: 'FingerPass',
      ja: 'フィンガーパス',
      track: 'pass',
      stage: 1,
      what: 'Passes chained from 12 down to 34 and back again.',
      steps: [
        'Palm side, hold it in 12 near the centre, fingers slightly bent.',
        'Pass down: 12 to 23, then 23 to 34, raising each next finger to take it.',
        'Pass back: 34 to 23 to 12 along the other side of the hand.'
      ],
      wrong: [
        ['The pen creeps to one end', 'Keep taking it at the centre, slowly, before you speed up.'],
        [
          'The little finger will not reach',
          'Loop just 23 to 34 and back. It is the weakest finger and needs the time.'
        ]
      ],
      needs: { pass: 'fenPass', sonic: 'org' },
      levels: [
        ['lime', 'Fundamentals'],
        ['order', 'Phase 1'],
        ['shiryoCombo', 'Difficulty 1.5'],
        ['fen', 'Hard']
      ],
      read: ['fenPass', 'shiryoPass'],
      tutorial: stock(
        '8DH9plk7mf8',
        'Finger Pass -  basic pen spinning trick for beginners / Fingerpass tutorial',
        253,
        [39, 48]
      )
    },
    {
      id: 'infinity',
      name: 'Infinity',
      ja: 'インフィニティ',
      track: 'pass',
      stage: 1,
      what: 'Swing the pen by one end so it weaves between the fingers in a figure of eight.',
      steps: [
        'First try Figure 8: hold one end in thumb and index and rock the wrist.',
        'Let the pen fall onto the middle finger, take the thumb away and lift it up in 12.',
        'Swing it round past the thumb, clamp it in T1 again and repeat.'
      ],
      wrong: [
        ['The pen does not swing', 'Hold it by the grip near the end and do not squeeze.'],
        [
          'It tumbles out of your fingers',
          'Keep the other fingers bent and go slower, following the weight.'
        ]
      ],
      needs: { pass: 'fenWiper' },
      levels: [
        ['lime', 'Fundamentals'],
        ['order', 'Phase 1'],
        ['shiryoCombo', 'Difficulty 1.5'],
        ['fen', 'Easy']
      ],
      read: ['fenWiper'],
      tutorial: stock(
        'diT0wT7scfQ',
        'Infinity & Figure 8 - detailed Pen Spinning trick tutorial',
        492,
        [239, 254]
      )
    },
    {
      id: 'fingerpass-rev',
      name: 'FingerPass Reverse',
      track: 'pass',
      stage: 2,
      what: 'The FingerPass turning the other way.',
      steps: [
        'Pass Reverse 12-23, then 23-34, each one half a turn.',
        'Come back up: 34-23, then 23-12.',
        'Learn each pass slowly on its own before joining them.'
      ],
      wrong: [
        [
          'You slip back into the normal direction',
          'Say the direction and go one pass at a time until it sticks.'
        ]
      ],
      needs: { fingerpass: 'tutorial' },
      levels: [
        ['coffee', 'Four fundamentals plus their reverses'],
        ['order', 'Phase 1']
      ],
      read: ['fenPass'],
      tutorial: yt(
        'DOJQ2fx_2r8',
        'PenSpinster',
        'Finger Pass Reverse Tutorial | Pen Spinning Advance Trick 3',
        376,
        [12, 22]
      )
    },
    {
      id: 'triangle-pass',
      name: 'Triangle Pass',
      track: 'pass',
      stage: 3,
      what: 'The pen circles on thumb, index and middle finger while they step out of its way.',
      steps: [
        'Hold it between thumb, index and middle finger.',
        'Turn it counterclockwise with your other hand to feel the path.',
        'As it turns, move index, then thumb, then middle round to the other side of the pen.'
      ],
      wrong: [
        ['Big pauses between moves', 'Normal at first. Get the order right before you add speed.'],
        ['It slows down', 'Spin nearer the fingertips, so the fingers have less far to move.']
      ],
      needs: { fingerpass: 'tutorial' },
      levels: [['coffee', 'Needs no other trick']],
      read: ['fenPass'],
      tutorial: stock('6fnfpVRTsoc', 'Triangle Pass Explained, Pen Spinning tutorial', 161, [9, 17])
    },
    {
      id: 'powerpass',
      name: 'PowerPass',
      ja: 'パワーパス',
      track: 'pass',
      stage: 5,
      what: 'The pen spins on top of your fingers and each finger taps it on to the next.',
      steps: [
        'Palm up, start the pen spinning on top of your index finger.',
        'Tap it with the middle finger, then stop it with the ring.',
        'Add the ring finger tap, keeping the fingers flat.',
        'Then hold the pen along your fingers and push instead of tapping.'
      ],
      wrong: [
        [
          'It drops off before the next finger',
          'Practise half a spin on one finger first. A Half Tap teaches it.'
        ]
      ],
      needs: { 'half-tap': 'tutorial' },
      levels: [
        ['lime', 'Advanced'],
        ['order', 'Phase 4'],
        ['shiryoCombo', 'Difficulty 2.0']
      ],
      read: ['shiryoPass'],
      tutorial: stock(
        'eCtWe3LCCEA',
        'Awesome looking pen trick - PowerPass tutorial',
        330,
        [241, 253]
      )
    },
    {
      id: 'mirrored-powerpass',
      name: 'Mirrored PowerPass',
      ja: 'ミラードパワーパス',
      track: 'pass',
      stage: 5,
      what: 'The PowerPass run from the little finger side up to the thumb.',
      steps: [
        'In 12, push down with the index as the pen comes level, and catch with the thumb.',
        'In 23, the same push with the middle finger, catching with the index.',
        'Start in 34 with the ring finger and chain all three up to the thumb flap.'
      ],
      wrong: [
        [
          'The pen wobbles off',
          'Push at right angles to the pen, at its centre, when it is level.'
        ],
        ['It will not flow', 'Learn it as one folding motion, not one pass at a time.']
      ],
      needs: { neosonic: 'tutorial' },
      levels: [
        ['lime', 'Advanced'],
        ['shiryoCombo', 'Difficulty 2.0']
      ],
      read: ['shiryoPass'],
      tutorial: yt(
        'ds-4vqrNX8U',
        'SeptopusUPSB',
        '3 Minute PowerPass and Mirrored PowerPass Tutorial (Regular, Mirr)',
        214,
        [27, 35]
      )
    },

    {
      id: 'half-tap',
      name: 'Half Tap and Tap',
      track: 'power',
      stage: 2,
      what: 'Tap a resting pen into a spin on your thumb: half a turn, then a full one.',
      steps: [
        'Lay one cap in the thumb flap and the other end on the middle finger.',
        'Tap near the cap with your index, slipping the thumb under the pen.',
        'Let it turn half round on the thumb and settle back.',
        'Full tap: hit a bit harder and curve the thumb so it makes a whole turn.'
      ],
      wrong: [
        ['It stops halfway', 'Tap a little harder, or lift the thumb slightly to keep it turning.'],
        [
          'It spins on thumb and index and dies',
          'Aim for one small surface, such as a thumb knuckle.'
        ]
      ],
      needs: { pass: 'own' },
      levels: [
        ['fen', 'Easy'],
        ['order', 'Phase 4']
      ],
      tutorial: stock(
        'tLSylrDd2Pw',
        'Easiest pen spinning tricks - Half-Tap and Tap tutorial',
        478,
        [123, 131]
      )
    },
    {
      id: 'palmspin',
      name: 'PalmSpin',
      track: 'power',
      stage: 5,
      what: 'A ThumbAround push sends the pen spinning on your open palm.',
      steps: [
        'Push as for a ThumbAround.',
        'At three quarters of the turn, pull your lower fingers out of the way.',
        'As the pen rolls down the thumb flap, turn your palm up.',
        'Let it spin at the base of your fingers, then grab it.'
      ],
      wrong: [
        ['It flies off', 'You turned the hand too early or too late. Change only the timing.'],
        ['It slides to the edge', 'Get the palm truly flat and use a balanced pen.']
      ],
      needs: { thumbaround: 'tutorial' },
      levels: [['lime', 'Advanced']],
      read: ['fenPalm'],
      tutorial: yt('aDO53ap7cgM', 'KTrinh93', 'Palmspin Tutorial', 486, [399, 412])
    },
    {
      id: 'swivel',
      name: 'Swivel',
      track: 'power',
      stage: 5,
      what: 'A fingerless Sonic: the pen rolls over the back of your hand from the little finger side.',
      steps: [
        'Palm up, swing a wiper in T1 and catch it for an instant in your fist.',
        'Turn your palm down in an arc and release the end from the fist.',
        'Hook the little finger and pull back sharply so the pen turns over the hand.',
        'Open a gap between index and middle and catch in 12.'
      ],
      wrong: [
        ['The pen goes high in the air', 'Keep it touching the hand, with less throw.'],
        [
          'You cannot control it',
          'Do not skip the short grab in the fist before you turn the hand.'
        ]
      ],
      needs: { infinity: 'tutorial', sonic: 'fenSwivel' },
      levels: [],
      read: ['fenSwivel'],
      tutorial: stock(
        'MYdMUSMKYww',
        'Swivel - easy way to learn / Pen Spinning tutorial',
        272,
        [0, 8]
      )
    },
    {
      id: 'spider-spin',
      name: 'Spider Spin',
      ja: 'スパイダースピン',
      track: 'power',
      stage: 6,
      what: 'The pen spins on the back of your middle finger, then leaves with a Fingerless ThumbAround.',
      steps: [
        'ThumbAround and lead the pen onto the top of the middle finger, at its centre.',
        'As the pen passes the thumb, push your hand forward to keep it spinning.',
        'Keep the index straight and the thumb out of the way for about 1.5 turns.',
        'Finish with a Fingerless ThumbAround.'
      ],
      wrong: [
        [
          'The pen stops on the finger',
          'The hand push is early or late. It goes right after the pen passes the thumb.'
        ],
        ['It drops at once', 'Start the ThumbAround with more force and aim for the finger bone.']
      ],
      needs: { palmspin: 'tutorial', powerpass: 'tutorial', 'fingerless-thumbaround': 'tutorial' },
      levels: [['lime', 'Expert']],
      tutorial: stock('u0osgEMIc9w', 'Spider Spin tutorial - Pen Spinning', 383, [15, 27])
    },
    {
      id: 'palmspin-fl',
      name: 'PalmSpin into Fingerless ThumbAround',
      track: 'power',
      stage: 6,
      what: 'Keep a PalmSpin alive by flicking it back round your thumb, again and again.',
      steps: [
        'Learn to land the PalmSpin on one spot, below index and middle finger.',
        'As it spins, flick forward with the thumb, turning the palm slightly to its side.',
        'Let the Fingerless ThumbAround put it back on the palm.'
      ],
      wrong: [
        [
          'The pen wanders over the palm',
          'Fix the PalmSpin first: keep its centre on the thumb all the way round.'
        ],
        ['The flick misses', 'Only the timing is left. Repeat it until the two feel like one move.']
      ],
      needs: { palmspin: 'tutorial', 'fingerless-thumbaround': 'tutorial' },
      levels: [['lime', 'Expert']],
      read: ['fenPalm'],
      tutorial: yt(
        'SGuizEs3ED8',
        'DawaSmood',
        'I learned the Palm spin FLTA - Penspinning video',
        548,
        [515, 529]
      )
    },
    {
      id: 'pun-new',
      name: 'Pun New',
      track: 'power',
      stage: 6,
      what: 'A PalmSpin kept going by fingerless turns around the index finger.',
      steps: [
        'IndexAround.',
        'Bring the index back to where it was and let the pen spin on the palm.',
        'Send it round again with a fingerless IndexAround.',
        'For the continuous trick, return the finger each time and repeat.'
      ],
      wrong: [
        [
          'The next turn will not start',
          'Get the index back to its first position before the pen arrives.'
        ]
      ],
      needs: { indexaround: 'tutorial', palmspin: 'fenPalm' },
      levels: [['lime', 'Expert']],
      read: ['fenPalm'],
      tutorial: yt('E6ovTC-JRQk', 'Alexandre', 'Pun New Tutorial v2 by A13x', 238, [26, 37])
    }
  ]
};
