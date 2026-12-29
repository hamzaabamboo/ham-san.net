import { kay } from './pen-spinning-tutorial';
import type { Skill } from './types';

/** Spreads and the harder baks, most of them asked for in the Japanese pen spinning test. */
export const penSpinningSpreads: Skill[] = [
  {
    id: 'scissor-spin',
    name: 'Scissor Spin',
    ja: 'シザースピン',
    track: 'thumb',
    stage: 3,
    what: 'One turn lying on top of thumb and index finger, from 12 to T1. Plain alone, strong inside a combo.',
    steps: [
      'Hold the pen beside its centre in 12, at the joints next to your fingertips.',
      'Start palm down. Swing the pen and raise your hand in one movement.',
      'Slide your thumb in under the pen, until the back of its joint touches it.',
      'Fold your middle finger and the ones below it, and stretch your index finger. The pen slips free.',
      'Let it turn on top of thumb and index finger, then catch it between the two.'
    ],
    wrong: [
      [
        'The pen circles your thumb',
        'It should lie on the thumb, not go round it. Bring the thumb in from below.'
      ],
      [
        'There is not enough swing',
        'Start from a Twisted Sonic instead. It brings the speed with it.'
      ]
    ],
    needs: { thumbaround: 'own' },
    levels: [
      ['lime', 'Basics'],
      ['kayList', '★1'],
      ['shiryo', 'Difficulty 1.0']
    ],
    read: ['shiryoThumb', 'kayList'],
    tutorial: kay(
      'zQO18GyeLsA',
      '有名コンボの要になる技 "シザースピン" やり方とコツを解説！【ペン回し技解説】',
      361,
      [54, 67]
    )
  },
  {
    id: 'neo-backaround',
    name: 'Neo BackAround',
    ja: 'ネオバックアラウンド',
    track: 'around',
    stage: 3,
    what: 'A BackAround that stops short: the pen turns once on the backs of your fingers, not round one of them.',
    steps: [
      'Hold the pen in 12, between the first and second joints and behind its centre. The thumb only supports it.',
      'Swing your hand as for a BackAround and send the pen up at a slant.',
      'Do not let it go round your index finger. Take it on the backs of index and middle finger.',
      'As your hand turns back, lower your index finger. The pen slides into 12.',
      'Then catch it lower down: 12 to 34 lets it run to your little finger.'
    ],
    wrong: [
      [
        'Your middle finger gets in the way',
        'Clean up the BackAround first. The start is the same.'
      ]
    ],
    needs: { backaround: 'tutorial' },
    levels: [
      ['lime', 'Basics'],
      ['kayList', '★2']
    ],
    read: ['kayList'],
    tutorial: kay(
      'nvKMTFeHMYg',
      '指の背中を滑る技 "ネオバックアラウンド" やり方とコツを解説！【ペン回し技解説】',
      291,
      [45, 62]
    )
  },
  {
    id: 'drummer',
    name: 'Drummer',
    ja: 'ドラマー',
    track: 'pass',
    stage: 3,
    what: 'The pen climbs from your little finger to your thumb like a staircase, half a turn on each step.',
    steps: [
      'Hold the pen at its centre in 34, between the first and second joints. Your thumb may support it.',
      'Pass it to 23, then to 12. Let it turn upright, not flat.',
      'Hold it so loosely that you almost drop it.',
      'Learn the last step alone: stretch your middle finger out and flick the pen over your index finger.',
      'Catch it with thumb and index finger. Only this step needs a little speed.',
      'Join the two parts. A short stop in 12 is fine at first.'
    ],
    wrong: [
      [
        'It catches on a finger',
        'You are gripping. Loosen every finger that is not passing the pen.'
      ],
      [
        'Your thumb cannot reach the pen',
        'Do not go and fetch it. The flick of the middle finger brings it over.'
      ]
    ],
    needs: { pass: 'own', fingerpass: 'own' },
    levels: [
      ['kayList', '★3'],
      ['shiryoCombo', 'Difficulty 2.0']
    ],
    read: ['shiryoPass', 'kayList'],
    tutorial: kay(
      'Uq2VePEp8aw',
      '小指から階段のように昇る技 "ドラマー" 滑らかに動かすコツを解説！【ペン回し技解説】',
      363,
      [36, 53]
    )
  },
  {
    id: 'square',
    name: 'Square',
    ja: 'スクエア',
    track: 'thumb',
    stage: 4,
    what: 'Two turns around the thumb from a single push. The name means squared, not the shape.',
    steps: [
      'Do a ThumbAround with your normal push. More force makes it harder.',
      'Wait until the pen lies above the joint of your thumb and has left your fingers.',
      'Pull the thumb back for an instant, then bring it forward again in a small circle.',
      'The pen wraps round the thumb once more. No finger pushes it.',
      'Catch as after a ThumbAround.'
    ],
    wrong: [
      ['The second turn is weak', 'You moved the thumb too early. Let the pen settle on it first.'],
      [
        'You push the pen with your thumb',
        'The thumb does not push. It leaves the pen for a moment and comes back.'
      ],
      [
        'There is no time to move the thumb',
        'While you learn, let the pen float up a little. Make that smaller later.'
      ]
    ],
    needs: { thumbaround: 'tutorial', 'fingerless-thumbaround': 'own' },
    levels: [
      ['kayList', '★4'],
      ['shiryoCombo', 'Difficulty 3.0']
    ],
    read: ['shiryoSpread', 'kayList'],
    tutorial: kay(
      'LEYTbBw8Hhg',
      '親指を連続で2回転！ ペン回しの技 "スクエア" のやり方とコツを解説！【ペン回し技解説】',
      317,
      [34, 48]
    )
  },
  {
    id: 'cube-spread',
    name: 'Cube',
    ja: 'キューブ',
    track: 'thumb',
    stage: 5,
    what: 'A Square with one more turn: three times around the thumb.',
    steps: [
      'Make your Square safe first.',
      'Keep your arm almost still. A big swing leaves no time for the third turn.',
      'After the push, close your index finger loosely instead of stretching it.',
      'Move your thumb from its root. The arm does not do it.',
      'Wait for the second turn to finish, then move the thumb again. Rather late than early.',
      'Use it to end a combo, after a Twisted Sonic or a Fake Double.'
    ],
    wrong: [
      ['The third turn fails', 'Your thumb moved too early or too little.'],
      ['Your arm goes stiff', 'Keep it quiet, not locked. A fixed arm makes it harder.']
    ],
    needs: { square: 'tutorial' },
    levels: [['kayList', '★5']],
    read: ['kayList'],
    tutorial: kay(
      'XACjNZ9nL74',
      '親指3連続回転！ ペン回しの技 "キューブ" のやり方とコツを解説！【ペン回し技解説】',
      370,
      [46, 60]
    )
  },
  {
    id: 'spread-122',
    name: '122 spread',
    ja: '122スプレッド',
    track: 'thumb',
    stage: 5,
    what: 'A Fake Double with one more turn around the index finger. Many freestyles end with it.',
    steps: [
      'Read the digits with the thumb as 1: once around the thumb, twice around the index finger.',
      'Make your Fake Double safe first.',
      'Do it with the back of your hand up. With the palm turned up, the next turn hardly works.',
      'Wait until the pen has gone once around your index finger.',
      'Then draw a small circle with that finger, following the far half of the pen, so it wraps round again.',
      'Move your whole arm at first. Your middle finger only rests along, relaxed.',
      'Catch between index and middle finger.'
    ],
    wrong: [
      [
        'The pen hits your finger',
        'You moved before the first turn on the index finger was complete.'
      ],
      [
        'You never get the feeling for it',
        'Swing your hand up during that turn and let the pen fly once round. Then make the flight lower each time.'
      ]
    ],
    needs: { 'fake-double': 'tutorial' },
    levels: [['kayList', '★6']],
    read: ['kayList', 'kuukan122'],
    tutorial: kay(
      'LWq4CmUqXek',
      'トルネードの進化系！ 人差し指を連続回転する "122スプレッド" のやり方とコツ！【ペン回し技解説】',
      483,
      [45, 63]
    )
  },
  {
    id: 'middle-bak-extra',
    name: 'Middle BackAround 1.5',
    ja: '中指1.5バックアラウンド',
    track: 'around',
    stage: 5,
    what: 'A BackAround on the middle finger with half a turn more. NeoSA 233 stands or falls with it.',
    steps: [
      'Hold the pen in 23, a little outside its centre.',
      'Start palm up and use the turn of your wrist. Push hardly more than for a normal BackAround.',
      'Let the pen turn above the gap between index and middle finger, not on the middle finger alone.',
      'Stretch these two fingers without force.',
      'Tilt your hand slightly, until they make one level surface.',
      'Catch after one and a half turns. In 12 is fine at first.',
      'Then learn it palm down: pull the wrist back a little and push, instead of turning it.'
    ],
    wrong: [
      [
        'The pen rattles and falls off',
        'Your middle finger stands higher than the index. Tilt the hand until both are level.'
      ],
      [
        'Your fingers curl up',
        'Relax and stretch them. Bent fingers give no surface, stiff ones bend back and knock the pen off.'
      ]
    ],
    needs: { 'finger-baks': 'own', backaround: 'own' },
    levels: [['kayList', '★5']],
    read: ['kayList'],
    tutorial: kay(
      'o8DF82HfQRU',
      'NeoSA233準備編！ 中指の "シングルアクセルバックアラウンド" を徹底解説！【ペン回し技解説】【ネオサ233】',
      440,
      [40, 59]
    )
  },
  {
    id: 'storm',
    name: 'Hurricane and Storm',
    ja: 'ハリケーン・ストーム',
    track: 'thumb',
    stage: 6,
    what: 'One turn each on thumb, index and middle finger without a catch. Storm goes back round the thumb.',
    steps: [
      'Do an upright ThumbAround. As the pen meets your index finger, lift your arm slightly.',
      'While it goes round your index finger, stretch out index and middle finger.',
      'Flick the pen up with your middle finger, just below its centre. Let it turn once around that finger.',
      'For the Hurricane, catch it in 12.',
      'Before the Storm, learn the Cyclone as well: thumb, index finger, thumb.',
      'For the Storm, wait until the turn on the middle finger is complete.',
      'Then lower your hand and wrap the pen round your thumb. Catch as after a ThumbAround.'
    ],
    wrong: [
      [
        'Half a turn is missing',
        'You lowered your hand too early. Tape on the pen’s centre shows where to flick: just below it.'
      ],
      [
        'The pen flies and you only catch it',
        'Lower your hand less far. The pen should touch a finger all the time.'
      ]
    ],
    needs: { 'fake-double': 'tutorial', square: 'own' },
    levels: [
      ['kayList', 'Hurricane ★5, Storm ★6'],
      ['shiryoCombo', 'Hurricane: difficulty 4.0']
    ],
    read: ['kayHurricane', 'kuukanStorm', 'kayList'],
    tutorial: kay(
      't1r9pQO8ulM',
      '竜巻系スプレッド最上級技 "ストーム" やり方とコツを解説！【ペン回し技解説】',
      381,
      [49, 59]
    )
  },
  {
    id: 'neosa-233',
    name: 'NeoSA 233',
    ja: 'ネオサ233',
    track: 'around',
    stage: 6,
    what: 'A Neo BackAround into one and a half turns on the middle finger, then one more. No catch between.',
    steps: [
      'SA is short for single axel: one and a half turns. The digits are the fingers, with the thumb as 1.',
      'Remember the spot where you hold the pen at the start.',
      'Part one: Neo BackAround from 12, then a BackAround on your middle finger.',
      'For that, raise the middle finger, pull your hand back and touch the pen on the half of that spot.',
      'Part two: the 1.5 on your middle finger, then the same touch and one more turn.',
      'Join them: take the first turn nearer the end of the pen. That leaves room for the extra half turn.',
      'Turn your wrist with it at first. Later keep the back of your hand up all the time.'
    ],
    wrong: [
      [
        'Part two never works',
        'The 1.5 has to turn above the gap between index and middle finger. Repair that first.'
      ],
      [
        'You lose the pen between the parts',
        'Keep your eyes on the half you held. Your middle finger touches that half every time.'
      ]
    ],
    needs: { 'neo-backaround': 'tutorial', 'middle-bak-extra': 'tutorial' },
    levels: [['kayList', '★7']],
    read: ['kayList', 'kuukanBak'],
    tutorial: kay(
      'A3QFWQHpIuU',
      '超カッコいい上級アラウンドコンボ "NeoSA233" のやり方とコツを徹底解説！【ペン回し技解説】【ネオサ233】',
      653,
      [49, 69]
    )
  },
  {
    id: 'neosa-255',
    name: 'NeoSA 255',
    ja: 'ネオサ255',
    track: 'around',
    stage: 6,
    what: 'NeoSA on the little finger: down to it, one and a half turns there, then one more.',
    steps: [
      'Use a pen with some weight.',
      'Neo BackAround from 12 down to 34. Give it little turn, or your little finger gets the wrong half.',
      'Raise the little finger, swing your hand sideways and hook the pen. Do not hold it first.',
      'For the 1.5, close the little finger slightly after one turn. The pen turns on over middle, ring and little.',
      'Keep these fingers loose and a little bent, and the angle of your hand the same.',
      'Slide your hand to where the pen is, raise the little finger again and wrap it once more.'
    ],
    wrong: [
      [
        'The pen falls while it turns',
        'You stretched your fingers and it hits the bones. Let them hang loose.'
      ],
      ['The last turn misses', 'The pen never comes back to the same place. Move your hand to it.']
    ],
    needs: { 'neo-backaround': 'tutorial', 'finger-baks': 'tutorial', 'neosa-233': 'own' },
    levels: [['kayList', '★7']],
    read: ['kayList'],
    tutorial: kay(
      '2nz8t4kb-CY',
      '小指で1.5回転させる上級技 "NeoSA255" やり方とコツを解説！【ペン回し/ネオサ255】',
      504,
      [37, 57]
    )
  }
];
