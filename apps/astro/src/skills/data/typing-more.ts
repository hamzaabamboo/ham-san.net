import type { Skill, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const john = (show: [number, number]) =>
  yt(
    'oOdfefV2R1I',
    'NoThisIsJohn',
    'Everything you need to know to get from 0 to 200 WPM!',
    519,
    show
  );

/** Typing beside the lessons: code, the phone, kana input, races, and past the last grade. */
export const typingMore: Skill[] = [
  {
    id: 'code',
    name: 'Code and brackets',
    track: 'keys',
    stage: 3,
    what: 'Brackets, underscores and names like getUserById, as fast as plain words.',
    steps: [
      'Type empty pairs for five minutes a day: ( ), { }, [ ], then one inside the other.',
      'Practise names with a capital or an underscore in the middle. Take them from your own code.',
      'Let go of Shift at the right moment, so that only one letter is a capital.',
      'Fill a pair before you close it. Going back with the arrow keys is much slower.',
      'Copy 20 lines of real code by hand. One wrong bracket breaks a line, so look closely.',
      'Do it for two weeks, then measure again.'
    ],
    wrong: [
      ['Prose is fast, code is slow', 'Prose has few signs. Practise on code, not on more prose.'],
      ['{ } goes wrong, [ ] does not', 'The reach is the same. Your Shift hand is late.']
    ],
    needs: { symbols: 'own' },
    levels: [],
    read: ['typingio', 'turbotype'],
    tutorial: {
      url: 'https://typer.training/typing-exercises-for-programmers',
      by: 'typer',
      title: 'Typing exercises for programmers: symbols, camelCase, and code drills'
    }
  },
  {
    id: 'flick',
    name: 'Flick input on a phone',
    ja: 'フリック入力',
    track: 'japanese',
    stage: 2,
    what: 'One key for each row of the kana table. The direction of your thumb picks the vowel.',
    steps: [
      'Choose the keyboard 日本語 - かな on an iPhone, 12キー on Android. Turn on フリックのみ.',
      'A tap gives the A sound. Left is I, up is U, right is E, down is O.',
      'Day 1: taps and I. Day 2: U and E. Day 3: O, and the same kana twice.',
      'Day 4: voiced sounds. Day 5: small kana. Day 6: marks and the long bar. Day 7: whole sentences.',
      'Five minutes a day. Flick short and straight, from the middle of the key.',
      'Flick before the letters pop up. Then use both thumbs.',
      'Take the suggested word after two or three kana.'
    ],
    wrong: [
      [
        'You correct all the time',
        'Slow down. Fewer corrections make you faster than faster thumbs do.'
      ],
      ['はは needs a pause', 'Turn on フリックのみ, then the same key can follow at once.']
    ],
    needs: { romaji: 'own' },
    levels: [],
    read: ['flickTips', 'appliv'],
    tutorial: {
      ...yt(
        'cWaRYevKRNE',
        'デジサポ公式チャンネル【スマホ・パソコンサポート】',
        '【iPhone / Android対応】フリック入力の入力方法・練習方法。スマホでの文字入力が早くなる！',
        214,
        [50, 98]
      ),
      lang: 'ja'
    }
  },
  {
    id: 'kana-input',
    name: 'Kana input',
    ja: 'かな入力',
    track: 'japanese',
    stage: 3,
    what: 'One key for one kana. About a third fewer keystrokes than romaji, but twice as many keys to learn.',
    steps: [
      'Switch the Japanese input to かな入力 in its settings. On a shared computer, switch it back.',
      'Learn 48 keys on four rows. The number row carries kana as well.',
      'Ten more need Shift, such as ゃ and を.',
      'The marks ゛ and ゜ are keys of their own, pressed after the kana.',
      'Learn row by row, as you did with the letters, and never look down.'
    ],
    wrong: [
      [
        'You expect to be faster within weeks',
        'You learn the whole keyboard again. Keep romaji for the work that cannot wait.'
      ],
      [
        'Your little fingers get tired',
        'They carry a third of all strokes here, twice as much as in romaji. Keep the sessions short.'
      ]
    ],
    needs: { romaji: 'own', 'no-look': 'own' },
    levels: [['rtc', 'A group of its own in the national championship']],
    read: ['romaKana', 'shingetsu', 'rjc'],
    tutorial: {
      ...yt('clbc_MGljc4', 'かな人タイピング道場', 'かな入力スキル習得講座②　かな入力の運指編', 86),
      lang: 'ja'
    }
  },
  {
    id: 'races',
    name: 'Race other people',
    track: 'speed',
    stage: 3,
    what: 'Type the same quotation as others, at the same time. It is practice you will actually do.',
    steps: [
      'Pick a site with whole sentences, such as TypeRacer, rather than one with loose words.',
      'On TypeRacer you must correct each mistake before you can go on. So avoid them.',
      'Start at the pace you can hold cleanly, not at the pace of the leader.',
      'Write down the average of your last ten races. One good race says little.',
      'Do not compare sites. Short lists of common words give higher numbers.'
    ],
    wrong: [
      [
        'You fall behind after a mistake',
        'Slow down before difficult words. A correction costs more.'
      ],
      [
        'Your numbers stand still',
        'That happens for weeks. Train accuracy and speed on separate days.'
      ]
    ],
    needs: { 'first-test': 'own' },
    levels: [],
    read: ['typeracer'],
    tutorial: john([138, 206])
  },
  {
    id: 'speed-160',
    name: '160 WPM and more',
    track: 'speed',
    stage: 5,
    what: 'Where contest typists are. The fastest on record reach about 300 for a short burst.',
    steps: [
      'Type two words as one movement, then as many as you can hold at full speed.',
      'Read two to four words ahead. If your fingers catch up with your eyes, you stop.',
      'Never use one finger for two letters in a row. In "de", let index and ring finger share the work.',
      'Find your own fingering. No two of the best typists have the same.',
      'Check that your keyboard registers five or six keys at once.',
      'Plan each session: accuracy, or raw speed, or one detail.'
    ],
    wrong: [
      [
        'You switch layouts to get faster',
        'Most people above 200 use QWERTY. Change for fun, not for speed.'
      ],
      [
        'Months without progress',
        'Normal at this level. Practise with a plan instead of only more.'
      ]
    ],
    needs: { 'speed-120': 'tutorial', rollover: 'own' },
    levels: [],
    read: ['rocket', 'aalto'],
    tutorial: john([392, 475])
  }
];
