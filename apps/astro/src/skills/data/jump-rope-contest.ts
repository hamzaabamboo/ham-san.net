import { ja, yt } from './jump-rope-tutorial';
import type { Skill } from './types';

/** Ropes for several people, and the events of a contest. */
export const jumpRopeContest: Skill[] = [
  {
    id: 'figure-eight',
    name: 'Figure eight, long rope',
    ja: '8の字とび',
    track: 'group',
    stage: 1,
    what: 'Two people turn a long rope. The others run in one after another, jump once and run out.',
    steps: [
      'Stand close beside one of the turners, one foot in front.',
      'Listen for the rope on the floor and count: one, two, run.',
      'Run in when the rope has just passed you, straight to the middle. It is lowest there.',
      'Jump once and run on at once, out close beside the other turner.',
      'The next one runs in just before you jump.',
      'Turners: draw a big even circle, and keep your elbows still.'
    ],
    wrong: [
      [
        'You lean back on "two" and start late',
        'Put your weight on the front foot while you count.'
      ],
      [
        'You stop at the edge of the rope',
        'Paint a mark in the middle and run to it. At the edge the rope is higher.'
      ],
      [
        'You are afraid of the rope',
        'First run through without jumping, with the rope lying still, then turning.'
      ]
    ],
    needs: { 'front-jump': 'own' },
    levels: [],
    read: ['chunichi8', 'eduprac'],
    tutorial: ja(
      'D8MoV2edYgY',
      'みらスポ チャンネル',
      '【長縄/８の字跳び～入り方編～】引っ掛からないで跳ぶ！大繩／八の字とびの練習方法＆ポイント',
      397,
      [261, 281]
    )
  },
  {
    id: 'double-dutch-turning',
    name: 'Double Dutch: turning',
    ja: 'ダブルダッチ 回し方',
    track: 'group',
    stage: 2,
    what: 'Two turners, two ropes, turned inwards in turn. With good turners almost anybody can jump.',
    steps: [
      'Stand face to face with one rope and turn it inwards, towards the middle. Then do it with the other hand.',
      'Take the second rope. Start it when the first one is at the top.',
      'Imagine chalk in your hands and draw two big circles on a board in front of you.',
      'Never cross the middle of your body. Lay a rope on the floor as a line.',
      'Make the circles as high as your nose. The ropes only just touch the floor.',
      'Say "one, two, one, two" and keep it perfectly even. Then turn to music.'
    ],
    wrong: [
      [
        'The ropes hit each other',
        'One hand crosses the middle, or you two are not in time. The weaker one follows the stronger one.'
      ],
      [
        'The ropes wobble at the top',
        'You pull back. Keep your elbows beside or in front of your body.'
      ],
      ['The ropes slap the floor', 'Loud is not better. Let them brush it.']
    ],
    needs: { turning: 'own' },
    levels: [],
    read: ['ropeSecretsDd', 'ropesFive'],
    tutorial: yt(
      '_k3L2rE6P_Y',
      "Learnin' The Ropes",
      'Intro to Double Dutch Turning',
      656,
      [142, 157]
    )
  },
  {
    id: 'double-dutch',
    name: 'Double Dutch: in, jump, out',
    ja: 'ダブルダッチ 入り方',
    track: 'group',
    stage: 3,
    what: 'Run into two turning ropes, jump twice as often as with one, and run out again.',
    steps: [
      'Stand at the shoulder of one turner. Look only at the rope nearest to you.',
      'When that rope goes up, run in under it.',
      'Take one big step to the middle. Put a mark there.',
      'Jump at once, with both feet and without a jump in between. Stay low and light.',
      'Watch the hands of the turner, not the ropes.',
      'To leave, wait until the rope on that side goes up. Run out close to the shoulder of the turner.'
    ],
    wrong: [
      [
        'You are caught as you run in',
        'You stopped at the edge. The ropes only touch the floor in the middle.'
      ],
      [
        'You jump too slowly',
        'Two ropes mean two jumps. Jump that rhythm outside the ropes first.'
      ],
      ['You dare not run in', 'Stand in the middle and let the turners start the ropes round you.']
    ],
    needs: { 'double-dutch-turning': 'ropesFive', 'figure-eight': 'ropesFive' },
    levels: [],
    read: ['ropeSecretsDd', 'ropesFive', 'regstyle'],
    tutorial: yt(
      'mrTpGLyMboc',
      'Jump Rope Secrets',
      'Learn Double Dutch Basics VideoKast #6',
      324,
      [184, 206]
    )
  },
  {
    id: 'wheel',
    name: 'Chinese wheel',
    ja: 'チャイニーズホイール',
    track: 'group',
    stage: 3,
    what: 'Two people side by side, two ropes, one handle of each. The ropes follow each other like a wheel.',
    steps: [
      'Take two ropes of the same length. Longer than usual is easier.',
      'Stand shoulder to shoulder and swap the inside handles. Each now holds one end of both ropes.',
      'Without jumping, swing your arms one after the other, like swimming front crawl.',
      'Start with the rope that lies further back. The other follows half a turn later.',
      'Each jumps the rope of the own outside hand, so you jump in turn.',
      'Count aloud together, slowly.'
    ],
    wrong: [
      [
        'The ropes run together',
        'Your arms went at the same time. One rope is at the feet when the other is at the top.'
      ],
      ['You lose each other', 'Practise the arms without ropes until both count the same.']
    ],
    needs: { 'front-jump': 'own' },
    levels: [],
    read: ['skipHopWheel', 'namuWheel', 'ijruEvents'],
    tutorial: {
      url: 'https://skip-hop.co.uk/skipping-skills/chinese-wheel/',
      by: 'Skip Hop',
      title: 'How to Do the Chinese Wheel: Partner Skipping Skill'
    }
  },
  {
    id: 'speed-race',
    name: 'Speed race: 30 and 180 seconds',
    ja: 'スピード競技',
    track: 'contest',
    stage: 4,
    what: 'As many running steps as you can in the time. Only the right foot is counted.',
    steps: [
      'There are two races: 30 seconds and 180 seconds.',
      'Do not move the rope before the signal. A false start costs points.',
      'Run with the speed step. Only right, left, right, left counts.',
      'After a miss, start again at once. The miss itself costs nothing but time.',
      'For the long race, find the pace you can hold for three minutes.',
      'Write down the count of every training run.'
    ],
    wrong: [
      [
        'The count stops although you jump',
        'The same foot landed twice. Judges wait until you change feet again.'
      ],
      ['The rope catches at full speed', 'Go back to the pace without misses, then add a little.']
    ],
    needs: { 'speed-step': 'own' },
    levels: [],
    read: ['ijruEvents', 'ijruFalse'],
    tutorial: {
      url: 'https://rules.ijru.sport/judging-manual/speed/counting',
      by: 'International Jump Rope Union',
      title: 'Competition rules: counting speed and multiples events'
    }
  },
  {
    id: 'triples-event',
    name: 'Triple unders in a row',
    ja: '三重とび連続',
    track: 'contest',
    stage: 5,
    what: 'A world championship event without a time limit: one triple under after another until you miss.',
    steps: [
      'You have 30 seconds to begin. Practice jumps before the first triple under do not count.',
      'From then on, nothing but triple unders. Any other jump ends the count.',
      'Land on both feet every time.',
      'If you miss before number 15, you may start once more, within those 30 seconds.',
      'Think first: the second attempt counts, even if it is worse.',
      'Train rows: 3, 5, 10. Look for the lowest jump that still works.'
    ],
    wrong: [
      ['You tire after a few', 'You jump too high. Turn faster instead.'],
      [
        'A single jump slips in',
        'The count is over. Practise the change from one triple under straight into the next.'
      ]
    ],
    needs: { 'triple-under': 'own' },
    levels: [],
    read: ['ijruEvents'],
    tutorial: {
      url: 'https://rules.ijru.sport/judging-manual/speed/counting',
      by: 'International Jump Rope Union',
      title: 'Competition rules: counting speed and multiples events'
    }
  },
  {
    id: 'freestyle',
    name: 'Freestyle for a contest',
    ja: 'フリースタイル',
    track: 'contest',
    stage: 5,
    what: 'Up to 75 seconds to music, alone. Judges look at difficulty, presentation and mistakes.',
    steps: [
      'Collect skills of three kinds: power or gymnastics, multiple unders, and rope work: crosses, wraps, releases.',
      'At the world championships you need six of each kind, juniors four. Below level 3 a skill counts half.',
      'Do each skill once. The same skill on the other side is a repetition.',
      'Join them without plain jumps in between. Those count as breaks if there are many.',
      'Set the big skills on accents of the music, and move over the whole floor.',
      'Look at the audience, not at the ground. Land softly and stand upright.',
      'Take out what you miss often. A miss costs points and lowers the presentation too.'
    ],
    wrong: [
      [
        'Hard, but it looks laboured',
        'Presentation is judged by itself. An easier skill done well can be worth more there.'
      ],
      [
        'The routine runs over the music',
        'Jumps after the end or before the first sound are violations.'
      ]
    ],
    needs: { frog: 'own', 'triple-under': 'own', cl: 'own', release: 'own' },
    levels: [],
    read: ['ijruEvents', 'ijru', 'ijruDeduct'],
    tutorial: {
      url: 'https://rules.ijru.sport/judging-manual/freestyle/single-rope/presentation',
      by: 'International Jump Rope Union',
      title: 'Competition rules: presentation in single rope freestyle'
    }
  },
  {
    id: 'quint',
    name: 'Quintuple under',
    ja: '五重とび',
    track: 'multi',
    stage: 6,
    what: 'Five turns of the rope in one jump. The record holders have gone on to eight.',
    steps: [
      'Be sure of one quadruple under every time before you start.',
      'Take a thin wire rope with handles that spin freely.',
      'Jump still higher than for the quad. Bring your thighs up until they are level.',
      'Keep your body straight, leaning forwards a little.',
      'Keep your elbows close. Turn with the whole arm, loose like a whip, not only from the wrist.',
      'Look for one that lands now and then. When it does so often, try for a second.'
    ],
    wrong: [
      ['You fold in the middle', 'Chest up. The legs come to you.'],
      ['You get slower and slower', 'Stop for the day. Rest brings more than tired attempts.']
    ],
    needs: { quad: 'yahooQuint' },
    levels: [['ijru', 'Multiples, level 4']],
    read: ['yahooQuint', 'tarzanEight'],
    tutorial: ja('reghHW8YgJc', 'きらとん8重跳びジャンパー', '5重跳びのコツと練習方法！', 101)
  }
];
