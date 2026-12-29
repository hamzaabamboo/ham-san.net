import type { Skill } from './types';
import { film, rewind, tricks } from './yoyo-tutorial';

/** The contest styles besides one yo-yo on a finger, and the freestyle itself. */
export const yoyoStyles: Skill[] = [
  {
    id: 'two-sleepers',
    name: 'Two sleepers (3A)',
    ja: '2ハンドスリーパー',
    track: 'styles',
    stage: 2,
    what: 'A long sleeper with each hand at the same time. Every 3A trick starts from here.',
    steps: [
      'Take two equal, unresponsive yo-yos. Cut each string to your inseam, with the yo-yo on the floor.',
      'Throw and bind with your weaker hand alone until the yo-yo hangs straight.',
      'Throw both straight down at the same time and let them sleep.',
      'Look down: both yo-yos should point the same way, side by side.',
      'Bind one after the other. Start with the one that slows down or tilts.'
    ],
    wrong: [
      [
        'The weaker hand throws crooked',
        'Go back to that hand alone, as if you were starting again.'
      ],
      [
        'They do not stay side by side',
        'That is the hard part, even for good players. Straighten one throw at a time.'
      ]
    ],
    needs: { sleeper: 'twoSleepers', bind: 'twoSleepers' },
    levels: [
      ['kentei', '3A, 6級'],
      ['list3a', 'Level 1, 10 seconds or more']
    ],
    goal: ['5 seconds or more, both thrown at the same time', 'kentei'],
    read: ['twoSleepers', 'start3a'],
    tutorial: rewind(
      'dtALNeFKIho',
      '【ヨーヨー】3A最初の一歩！「ツーハンド・スリーパー」解説。練習方法をていねいに教えます'
    )
  },
  {
    id: 'forward-pass-mount',
    name: 'Forward pass mount (4A)',
    ja: 'フォワードパス・マウント',
    track: 'styles',
    stage: 3,
    what: 'The yo-yo leaves the string altogether, and you catch it on the string out of the air.',
    steps: [
      'Take an off-string yo-yo and thick string. Stand on grass, or over a mattress, far from people and roads.',
      'Hold the end of the string down with your thumb and wind four or five turns. Then wind up the rest.',
      'Throw a forward pass, angled upwards.',
      'Before the yo-yo leaves the string, take the string from above with your other hand.',
      'Pull your hands apart. Follow the falling yo-yo with your throwing hand and land it on the string.',
      'Swing it gently. As it swings away from you, throw the loose end of the string into its gap.',
      'It winds up and comes back. Catch it palm up, as in a forward pass.'
    ],
    wrong: [
      [
        'You cannot get the string under it',
        'Do not wait for a perfect throw. Watch the yo-yo from below and move your throwing hand after it.'
      ],
      [
        'It tilts on the string',
        'Touch its side with the string on purpose until it stands straight again.'
      ],
      ['It does not wind up', 'Take a string a few centimetres longer, or a thicker one.']
    ],
    needs: { 'forward-pass': 'passMount', bind: 'own' },
    levels: [
      ['kentei', '4A, 7級, and with winding up 6級'],
      ['list4a', 'Level 1']
    ],
    goal: ['Land it, wind it all the way up and catch it', 'kentei'],
    read: ['passMount', 'start4a', 'throw4a', 'tilt4a'],
    tutorial: rewind(
      '4o1oKaiAqKw',
      '【決定版】オフストリング(4A)の始め方解説！ストリングとヨーヨーが離れるプレイスタイルを世界チャンピオンが解説します #ヨーヨー',
      [314, 330]
    )
  },
  {
    id: 'trapeze-switch',
    name: 'Trapeze switch (5A)',
    ja: 'トラピーズスイッチ',
    track: 'styles',
    stage: 3,
    what: 'A weight hangs on the string instead of your finger. Trapeze right and left, passing it over.',
    steps: [
      'Tie a soft counterweight to the end of the string where the finger loop was.',
      'Make a gun shape with your throwing hand. Its lower three fingers hold the string just above the weight.',
      'Throw with the palm facing sideways and those three fingers closed. Land a Trapeze.',
      'Hop the yo-yo off first and let it swing towards the other side.',
      'Bring your hands together and pass the weight into your other hand.',
      'Land the Trapeze on that side. Then switch back in the same way.',
      'Bind, point the gun shape down, and let the yo-yo meet your thumb first.'
    ],
    wrong: [
      [
        'The yo-yo drops off the string',
        'The weight went too early. First the hop, then the weight.'
      ],
      ['The weight flies off on the throw', 'Keep the lower three fingers closed.'],
      ['There is too much string', 'Shorten it to just below your navel.']
    ],
    needs: { trapeze: 'start5a', 'roller-coaster': 'switch5a' },
    levels: [
      ['kentei', '5A, 5級'],
      ['list5a', 'Level 1']
    ],
    goal: ['Once there and back or more, which is 3 mounts in all', 'kentei'],
    read: ['switch5a', 'start5a', 'hold5a', 'brother5a'],
    tutorial: rewind(
      'LIp7pwlsKGQ',
      '【ヨーヨートリック】トラピーズ・スイッチ解説【カウンターウエイト初心者特集#04】'
    )
  },
  {
    id: 'three-sixty',
    name: '360 (5A)',
    ja: '360（スリーシックスティ）',
    track: 'styles',
    stage: 3,
    what: 'Let go of the weight. It flies once round with the yo-yo, and you catch it again.',
    steps: [
      'Land a Trapeze with the weight in your throwing hand.',
      'Lift that hand until the string above your other finger is about three times as long as below it.',
      'Move the hand out again and swing the yo-yo from side to side under your other hand.',
      'Swing it into a full circle and let go of the weight right below that finger.',
      'Draw a circle with your other hand, so that the weight goes round together with the yo-yo.',
      'Catch the weight with your palm facing in. At first it is enough to catch the string close to it.'
    ],
    wrong: [
      [
        'Yo-yo and weight do not turn together',
        'Let go clearly later. If that does not help, try it earlier.'
      ],
      ['The weight does not come all the way round', 'Draw a bigger circle with your other hand.']
    ],
    needs: { 'trapeze-switch': 'own', trapeze: 'tutorial' },
    levels: [
      ['kentei', '5A, 5級'],
      ['list5a', 'Level 1']
    ],
    goal: ['One turn or more after the Trapeze', 'kentei'],
    read: ['turn5a', 'hold5a'],
    tutorial: film('7MOpkXvHuKg', 'YoTricks', 'How to do the 360 Freehand YoYo Trick')
  },
  {
    id: 'freestyle-minute',
    name: 'One-minute freestyle',
    ja: 'フリースタイル（1分）',
    track: 'styles',
    stage: 4,
    what: 'Your own tricks to music, one minute long. That is the preliminary round of a contest.',
    steps: [
      'Write down which tricks and combos you land now. You can only build with those.',
      'Pick a song and cut it to one minute. In Japan it has to come from the list of the federation.',
      'Begin with the part you already see before you, such as the chorus or the last 15 seconds.',
      'Fill the open parts bit by bit with kinds of tricks that are still missing.',
      'Show it to somebody while parts are still open.',
      'Smooth the links between the combos and swap what does not fit.',
      'Keep a wound-up spare within reach. Changing the yo-yo costs 3 points, restarting a dead one 1.'
    ],
    wrong: [
      [
        'You get stuck at the beginning',
        'It does not have to be built in order. Put in what is sure and fill the rest later.'
      ],
      [
        'The score is lower than the tricks',
        'Misses count against you. A cut string, or a yo-yo that comes off it, costs 5 points.'
      ]
    ],
    needs: { 'plastic-whip': 'own', 'pop-n-fresh': 'own' },
    levels: [],
    goal: ['50 points, the least for the final of a regional contest in Japan (2026)', 'league'],
    read: ['fsrule', 'music', 'league'],
    tutorial: {
      url: 'https://yoyorewind.com/jp/news/2023/08/02/58803/',
      by: 'Yo-Yo Store REWIND',
      title: '【れいレポ#005】「解ける問題から解く」をフリースタイルに応用しよう',
      lang: 'ja'
    }
  },
  {
    id: 'freestyle-final',
    name: 'Three-minute final',
    ja: 'フリースタイル決勝（3分）',
    track: 'styles',
    stage: 6,
    what: 'Three minutes on stage in front of judges. National and world titles are decided this way.',
    steps: [
      'Build three minutes to one song. The music has to stop at 3:00, and so do you.',
      'Plan for the score: 60 of the 100 points are for tricks, 40 for the freestyle as a whole.',
      'Count your tricks by risk, difficulty and kind. Repeats bring down the mark for variety.',
      'Check execution and control: few misses, clean string lines, a clear path of the yo-yo.',
      'Check the music: tricks on the sounds, and a build-up that suits the mood of the song.',
      'Check the stage: use its space, stand and move with confidence, and play to the audience.',
      'Compete. In Japan the winner of a regional A division goes straight into the national final.'
    ],
    wrong: [
      ['You run over time', 'Going on after three minutes can disqualify you. End with the music.'],
      [
        'A yo-yo flies off',
        'Out of control into the audience behind the judges, it ends your run. Change worn strings before you go on.'
      ]
    ],
    needs: { 'freestyle-minute': 'own' },
    levels: [],
    goal: ['Win a regional A division, which gives a place in the national final (2026)', 'league'],
    read: ['fsrule', 'worlds', 'league'],
    tutorial: film(
      '8gbKlW_UQZ8',
      'International YoYo Federation',
      '#WYYC2026 Mir Kim - 1A World YoYo Champion – World YoYo Contest 2026 ｰ 1A Final 1st Place'
    )
  }
];
