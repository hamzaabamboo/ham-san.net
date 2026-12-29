import type { Hobby } from './types';
import { penSpinningSpreads } from './pen-spinning-spreads';
import { penSpinningTricks } from './pen-spinning-tricks';
import { ja, kay, stock, yt } from './pen-spinning-tutorial';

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
    {
      name: 'Basics',
      basis:
        'LimeZzje First Steps, basics; the rest by this app, after the stars of ペン回しのプロKay'
    },
    {
      name: 'Middle',
      basis:
        'LimeZzje First Steps, intermediate; the rest by this app, after the stars of ペン回しのプロKay'
    },
    {
      name: 'Advanced',
      basis:
        'LimeZzje First Steps, advanced; the rest by this app, after the stars of ペン回しのプロKay'
    },
    {
      name: 'Pro',
      basis:
        'LimeZzje First Steps, expert, the World Tournament 2025 criteria, and the stars of ペン回しのプロKay'
    }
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
    fenSonic: {
      title: 'Fen Spinner Wiki: Sonics and Sonic Clip',
      url: 'https://wiki.fenspinner.net/index.php/Sonic'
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
    shiryoSpread: {
      title: 'ペン回し資料室: spreads',
      url: 'https://www.penspinning.info/normal/combo/spread.html'
    },
    kuukan122: {
      title: 'ペン回しの空間: 1,2,2 spread',
      url: 'https://pen-spinning.appspot.com/technique/detail/122sp'
    },
    kuukanStorm: {
      title: 'ペン回しの空間: Storm',
      url: 'https://pen-spinning.appspot.com/technique/detail/storm'
    },
    kuukanBak: {
      title: 'ペン回しの空間: BackAround combos',
      url: 'https://pen-spinning.appspot.com/combo/backaround.html'
    },
    kayList: {
      title: 'ペン回しのプロKay: trick list with levels in stars',
      url: 'https://shop.spinnovation.jp/pages/tricks'
    },
    kayPalm: {
      title: 'ペン回しのプロKay: continuous PalmSpin how-to',
      url: 'https://www.youtube.com/watch?v=CJLdXJNdBZY'
    },
    kayHurricane: {
      title: 'ペン回しのプロKay: Hurricane how-to',
      url: 'https://www.youtube.com/watch?v=Yh15UKdPvy0'
    },
    kayArm: {
      title: 'ペン回しのプロKay: Pun Kan how-to',
      url: 'https://www.youtube.com/watch?v=cvqoxR63Tg8'
    },
    wt25: {
      title: 'Fen Spinner Wiki: World Tournament 2025',
      url: 'https://wiki.fenspinner.net/index.php/Pen_Spinning_World_Tournament_2025'
    },
    wt25Rules: {
      title: 'Pen Spinning World Tournament 2025: official rulebook',
      url: 'https://wt25.penspinning.world/#rulebook'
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
        'T is your thumb, 1 index, 2 middle, 3 ring, 4 little finger. The thumb flap is the skin between T and 1.',
        'Read a slot as the two fingers holding the pen. Slot 12 is index and middle, while 23 is middle and ring.',
        'Read Sonic 23-12 as starting in 23 and ending in 12. Reverse follows the path backwards.'
      ],
      wrong: [
        [
          'Japanese slots look one finger off',
          'Subtract 1 and sort the numbers, then write 0 as T. Japanese 43 becomes 23, and 21 becomes T1.'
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
        'Avoid short click pens and light six-sided pencils.',
        'For a mod, choose at least 17 cm, with weighted ends and grips. The Ivan mod is a common first choice.'
      ],
      wrong: [
        [
          'You buy a short, light mod',
          'Take a longer one with some weight. Light short pens make new tricks harder.'
        ],
        [
          'The pen hurts or breaks when it drops',
          'Practise over a bed or mat with tips covered. Remove loose leads if using a mechanical pencil.'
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
        'Hold the pen in 23 near its centre, palm sideways. Longer end away from you, fingers slightly bent.',
        'Push with your middle and ring fingers to turn the pen over your middle finger.',
        'Keep your index finger clear until the pen passes your middle finger.',
        'Bend your index finger onto the pen to catch it in 12.'
      ],
      wrong: [
        [
          'The pen does not get there',
          'Brace it lightly with your thumb. Start the pass with your middle and ring fingers.'
        ],
        [
          'It hits your index finger',
          'Keep your index finger clear until the pen has crossed your middle finger.'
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
        'Hold the pen in 34 with your palm down and most of the pen towards you.',
        'Do a Sonic 34-23.',
        'Continue straight into a Twisted Sonic 23-12.',
        'Push with your index instead of your middle finger into a ThumbAround 1.5. Open your hand for the catch.'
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
        'Practise Twisted Sonic Reverse 23-34: a full Charge Reverse in 23 flowing into a half-turn Pass to 34.',
        'Start with your palm down and do a Twisted Sonic 23-12.',
        'Turn your palm sideways for a Pass Reverse 12-23.',
        'Continue into Twisted Sonic Reverse 23-34, ending with your palm down.',
        'Do a Pass 34-23.',
        'Continue into a Sonic 23-12.',
        'Turn your palm sideways and catch briefly between your thumb and index finger.',
        'Do a ThumbAround, your index finger pushing where the middle finger normally does.'
      ],
      wrong: [
        [
          'It stops between two tricks',
          'Loop just those two until the wrist carries the pen across.'
        ]
      ],
      needs: {
        twisted: 'tutorial',
        fingerpass: 'tutorial',
        'fingerpass-rev': 'tutorial',
        sonic: 'tutorial',
        thumbaround: 'tutorial',
        'charge-rev': 'own'
      },
      levels: [['coffee', 'Phase three, linkages and easy combos']],
      read: ['coffee', 'fenTwisted'],
      tutorial: stock('-j0UyJOs3kY', 'Beginner Combo #1. Pen Spinning Tutorial', 434, [63, 75])
    },
    {
      id: 'freestyle',
      name: 'Freestyle',
      ja: 'フリースタイル',
      track: 'core',
      stage: 4,
      what: 'Build a smooth 10 to 15-second run from the tricks you know, then film it in one take.',
      steps: [
        'Learn at least ten tricks before building a run.',
        'Link two tricks by matching their ending and starting slots.',
        'Check which end is longer after each trick. A different grip length can open another link.',
        'Try changing your palm angle or blending two tricks to make a new link.',
        'Film in landscape from the palm side. Keep your hand and pen in frame.',
        'Keep the full combo uncut, without a drop or regrip.',
        'Trim spare footage to leave 1 to 2 seconds before and after the combo.'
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
        'Learn a ThumbAround with your other hand.',
        'Link a Twisted Sonic into a ThumbAround with that hand.',
        'Start a Fingerless ThumbAround Reverse. Bring the receiving thumb alongside your throwing thumb.',
        'Let the pen roll around both thumbs. Catch it between the receiving thumb and index finger.'
      ],
      wrong: [
        [
          'The pen overshoots the other hand',
          'Practise with both thumbs alongside each other. The soft, one-turn toss is a separate transfer.'
        ],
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
        'For WT25 rules, keep the combo 10 to 23 seconds, from first trick to last.',
        'Score your take out of 10 on each of the four points, then fix the lowest.'
      ],
      wrong: [
        [
          'Hands or pen are hard to see',
          'Keep every turn visible. Avoid filters or effects that hide your fingers or the pen.'
        ],
        [
          'A hard link breaks the flow',
          'Learn that link alone first, then put it back into the run.'
        ]
      ],
      needs: { freestyle: 'tutorial' },
      levels: [],
      read: ['wt25', 'wt25Rules'],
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
        'Turn your palm up. Rest the pen on your index and middle fingers, with your middle at its centre.',
        'Place your thumb on top of the pen.',
        'Pull your middle finger in like a trigger. Move your index finger out of the way.',
        'Let the pen travel around your thumb and catch it between your thumb and index finger.'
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
        "Turn your palm up. Place your index at the pen's centre and your middle finger near one cap.",
        'Press your thumb onto the pen above your middle finger.',
        'Curl your index finger sharply like a trigger. Move your middle and ring fingers aside.',
        "Lower your index finger after the push to clear the pen's path.",
        'Stop the pen with your middle finger as it comes around. It ends between your thumb and that finger.'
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
        'Push a ThumbAround with your middle finger.',
        'Catch between your thumb and index finger, with your index curled like a hook.',
        'Push straight back with your index finger into ThumbAround Reverse.',
        'Stop the pen with your middle finger and use that catch to start the next push.'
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
      what: 'Swing the pen around your thumb in reverse, without a push from another finger.',
      steps: [
        'Turn your palm up. Hold near one cap in the thumb flap, with the long end pointing up.',
        'Circle your wrist towards you and up, then forwards and down.',
        'Loosen your thumb as your wrist pushes forwards.',
        'Lift your wrist again to carry the pen around your thumb.',
        'Catch the pen in 12 or 23.'
      ],
      wrong: [
        ['The pen never leaves the flap', 'Hold it without squeezing and let it sway first.'],
        [
          'It flies off',
          'Use a smaller wrist motion and release without squeezing. With practice, your thumb can drive the turn.'
        ]
      ],
      needs: { thumbaround: 'own' },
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
        'Tilt your palm between up and sideways. Hold near one cap in the thumb flap, long end on the palm side.',
        'Let the pen sway.',
        'Pull your hand sharply towards you.',
        'Push forwards and up. Move your thumb away so the pen passes over it.',
        'Pull your hand back towards you as the pen passes over your thumb.',
        'Close the thumb flap to catch it.'
      ],
      wrong: [
        [
          'It does not get round the thumb',
          'Pull in, push forwards and up, dip down, then pull back as the pen clears your thumb.'
        ],
        [
          'You wave your whole arm',
          'Once it works, make the motion smaller until mostly the thumb moves.'
        ]
      ],
      needs: { thumbaround: 'own', 'fingerless-thumbaround-rev': 'own' },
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
        'Hold the pen in 12 and push with your middle finger as for a ThumbAround.',
        'Join your index finger to your thumb as the pen passes behind it. Turn your palm down.',
        'The pen turns round your straight index finger. Keep the middle finger bent until it comes back underneath.',
        'Lift your middle finger to catch in 12.'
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
        'Hold the pen near the tips of your thumb, index and middle fingers.',
        "Push with your middle finger so the pen's centre travels over your thumb.",
        'Raise your hand and thumb to guide the pen onto your index finger.',
        'Let it complete a full turn around your index finger and catch it.'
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
      ja: 'TAリリース',
      track: 'thumb',
      stage: 5,
      what: 'Your first aerial: hit the pen into the air at the end of a ThumbAround and catch it.',
      steps: [
        'Start a ThumbAround.',
        'Hit the pen with the base of your index finger as the turn finishes.',
        "Aim between the pen's centre and its upper cap.",
        'Send the pen straight up.',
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

    ...penSpinningTricks,
    ...penSpinningSpreads,
    {
      id: 'fingerpass',
      name: 'FingerPass',
      ja: 'フィンガーパス',
      track: 'pass',
      stage: 1,
      what: 'Passes chained from 12 down to 34 and back again.',
      steps: [
        'Hold the pen near its centre in 12, with your palm sideways and your fingers slightly bent.',
        'Down, palm side: the upper finger pushes, the next one bends away and rises to catch. 12, 23, 34.',
        'Up, back side: the lower finger pushes, the next one lifts out of the way and closes. 34, 23, 12.'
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
        'For Figure 8, hold one end between your thumb and index finger with the free end pointing up.',
        'Loosen your grip and rock your wrist so the free end draws a figure of eight.',
        'For Infinity, let the pen fall onto your middle finger near the same cap.',
        'Move your thumb away. Push with your index finger and lift your middle finger to swing the pen up.',
        'Let the pen fall again in 12 as it rises just above horizontal.',
        'Bring your thumb back as the pen passes it. Grip in T1 and push with your index to repeat.'
      ],
      wrong: [
        ['The pen does not swing', 'Hold it by the grip near the end and do not squeeze.'],
        [
          'It tumbles out of your fingers',
          'Keep the other fingers bent and go slower, following the weight.'
        ]
      ],
      needs: { pass: 'own' },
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
      ja: 'フィンガーパスリバース',
      track: 'pass',
      stage: 2,
      what: 'The FingerPass turning the other way.',
      steps: [
        'Hold the pen in 12 with your palm sideways.',
        'Pass from 12 to 23, then 23 to 34, along the back side of your fingers.',
        'Pass from 34 to 23, then 23 to 12, along the palm side.',
        'Give each pass half a turn. Practise them separately before joining them.'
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
      ja: 'トライアングルパス',
      track: 'pass',
      stage: 3,
      what: 'The pen circles on thumb, index and middle finger while they step out of its way.',
      steps: [
        'Hold the pen between your thumb, index and middle finger.',
        'Guide the pen with your other hand through Pass Reverse T2-12-T1-T2 to feel its direction.',
        'Move your index finger to the other side of the barrel as it turns.',
        'Move your thumb down to the other side, then move your middle finger across.',
        'Repeat the sequence with smaller movements near your fingertips as it becomes smooth.'
      ],
      wrong: [
        [
          'Big pauses between moves',
          'That is normal at first. Learn the order before adding speed.'
        ],
        ['It slows down', 'Spin nearer your fingertips so your fingers have less distance to move.']
      ],
      needs: { fingerpass: 'own' },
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
        'Hold the pen between your thumb and index finger, one on each side of its centre.',
        'Turn your palm up. Push with your index so the pen makes half a turn on top of that finger.',
        'First stage: tap with your middle finger to keep the pen spinning, then stop it with your ring finger.',
        'Full trick: tap with your ring finger too, so that the pen travels on down your hand.',
        'Tap with your fingertips and keep the fingers flat. The straighter they are, the better it looks.',
        'For the linked version, start with the pen parallel to your fingers and push gently instead of tapping.'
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
        'First drill: start in 12, push down with your index as the pen comes level, and catch with your thumb.',
        'Second drill: start in 23 and push down with your middle finger. Catch it with your index.',
        'Full run: start in 34 and push down with your ring finger.',
        'Continue folding your fingers in sequence until the pen reaches the thumb flap.'
      ],
      wrong: [
        [
          'The pen wobbles off',
          'Push at right angles to the pen, at its centre, when it is level.'
        ],
        ['It will not flow', 'Learn it as one folding motion, not one pass at a time.']
      ],
      needs: { neosonic: 'own' },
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
        'Rest one cap in the thumb flap and the other end on your middle finger near its cap.',
        'With your index finger, tap the end that lies on the middle finger. Slip your thumb under the pen.',
        'Let it make half a turn on your thumb.',
        'Open the thumb-index gap so the pen drops onto your middle finger. Close the gap to catch.',
        'For a full Tap, push slightly harder and curve your thumb so the pen makes a full turn.'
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
      ja: 'パームスピン',
      track: 'power',
      stage: 5,
      what: 'A ThumbAround push sends the pen spinning on your open palm.',
      steps: [
        'Push as for a ThumbAround.',
        'Pull your lower fingers out of the way at three quarters of the turn.',
        'Turn your palm up as the pen rolls down the thumb flap.',
        'Let the pen spin on the raised area at the base of your fingers, then catch it.'
      ],
      wrong: [
        ['It flies off', 'Your hand turned too early or too late. Change the timing.'],
        ['It slides to the edge', 'Keep your palm facing straight up and use a balanced pen.']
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
        'With your palm up, hold the pen near one end in T1 and let the free end swing, as in Infinity.',
        'Bring the base of your little finger near the cap and grip the pen briefly in your fist.',
        'Turn your palm down in an arc and release the cap from your fist.',
        'Hook your little finger and pull your hand back sharply so the pen turns over it.',
        'Open a gap between your index and middle fingers to catch in 12.'
      ],
      wrong: [
        ['The pen goes high in the air', 'Keep it touching the hand, with less throw.'],
        [
          'You cannot control it',
          'Do not skip the short grab in the fist before you turn the hand.'
        ]
      ],
      needs: { infinity: 'tutorial', sonic: 'own' },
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
        "Curl your middle finger. Start a ThumbAround and guide the pen's centre onto the back of that finger.",
        'Push your hand forwards just after the pen passes your thumb.',
        "Keep your index finger straight and your thumb clear of the pen's path.",
        'Turn your palm up, keeping the middle finger curled, to balance about one and a half turns on its back.',
        'Circle your thumb into a Fingerless ThumbAround to finish. Reduce the whole-hand movement as you learn.'
      ],
      wrong: [
        [
          'The pen stops on the finger',
          'The hand push is early or late. It goes right after the pen passes the thumb.'
        ],
        [
          'It drops at once',
          'Start the ThumbAround with more force and aim for the bone on the back of the finger.'
        ]
      ],
      needs: { palmspin: 'tutorial', powerpass: 'tutorial', 'fingerless-thumbaround': 'tutorial' },
      levels: [['lime', 'Expert']],
      tutorial: stock('u0osgEMIc9w', 'Spider Spin tutorial - Pen Spinning', 383, [15, 27])
    },
    {
      id: 'palmspin-fl',
      name: 'PalmSpin into Fingerless ThumbAround',
      ja: 'コンティニュアスパームスピン',
      track: 'power',
      stage: 6,
      what: 'Keep a PalmSpin alive by flicking it back round your thumb, again and again.',
      steps: [
        'Land the PalmSpin on the same small spot at the root of your index finger. The thumb reaches it there.',
        'Wait until the pen has turned past your thumb.',
        'Then curl your thumb fully, from its root, and move your hand a little towards the pen.',
        'The Fingerless ThumbAround takes the pen once round the thumb. Catch it there at first.',
        'Next, open your hand after the catch, sooner each time, until there is no catch any more.',
        'Open the palm wide as the pen comes off the thumb. It lands in the next PalmSpin.',
        'Add one part at a time: thumb, palm, thumb, palm.'
      ],
      wrong: [
        [
          'The pen wanders over the palm',
          'Fix the PalmSpin first. In the middle of the palm it is too far from the thumb.'
        ],
        [
          'The thumb misses the pen',
          'You curled it too early or too little. Later and deeper works.'
        ],
        ['Your hand tips sideways', 'Keep the palm up. The thumb does the work.']
      ],
      needs: { palmspin: 'tutorial', 'fingerless-thumbaround': 'tutorial' },
      levels: [
        ['lime', 'Expert'],
        ['kayList', '★6']
      ],
      read: ['fenPalm', 'kayPalm'],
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
        'Start an IndexAround.',
        'Bring your index finger back to where it was before the turn, so that the pen spins on your palm.',
        'Bring it back to that place once more. The pen then turns around it without a push.',
        'For the continuous version, alternate the palm spin and fingerless IndexAround.'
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
