import type { Skill } from './types';
import { sweets, yt } from './kendama-tutorial';

export const kendamaBalances: Skill[] = [
  {
    id: 'lighthouse',
    name: 'Lighthouse',
    ja: '灯台',
    track: 'stall',
    stage: 2,
    what: 'Stand the ken upright on top of the ball.',
    steps: [
      'Tama grip; set the base cup on the ball by hand and learn the balance.',
      'Let the ken hang still with the big cup facing away from you.',
      'Lift with your knees, keeping your hand from pulling sideways.',
      'Meet the base cup at the top, sink with it and hold still.'
    ],
    wrong: [
      ['It tips over', 'Watch the top of the ken. It moves first.'],
      ['It lands hard', 'Meet it at the top and give with your knees.']
    ],
    needs: { airplane: 'own', grips: 'tutorial' },
    levels: [
      ['jka', '1級'],
      ['kwc', 'Level 2, followed by in'],
      ['batb', 'Beginner, followed by in']
    ],
    goal: ['1 of 10 tries for 1級; hold still at least 3 seconds, until the success signal', 'jka'],
    read: ['rules'],
    tutorial: yt('CbjFaR87InU', 'YoTricks', 'How to do Lighthouse', 179, [1, 7])
  },
  {
    id: 'trade-spike',
    name: 'Trade spike',
    ja: '灯台〜けん',
    track: 'stall',
    stage: 3,
    what: 'From lighthouse, let go of the ball, grab the ken and spike.',
    steps: [
      'Lighthouse with a bit of the hole peeking out.',
      'Bend, then lift both together so the ball turns slightly.',
      'Grab the ken and let the ball fall on the spike.'
    ],
    wrong: [['You cannot find the hole', 'Land the lighthouse with the hole in sight.']],
    needs: { lighthouse: 'tutorial', spike: 'own' },
    levels: [
      ['kwc', 'Level 3, after a 1-turn lighthouse'],
      ['jka123', '4 of 5 stars']
    ],
    tutorial: sweets('pznu1uGKlJ8', 'How to Trade Spike from Lighthouse', 163, [101, 108])
  },
  {
    id: 'bird',
    name: 'Bird',
    ja: 'うぐいす',
    track: 'stall',
    stage: 2,
    what: 'Balance the ball on the rim of the big cup, leaning against the spike.',
    steps: [
      'Let the ball hang completely still, ken tilted slightly forward.',
      'Pull straight up, as for a spike.',
      'Catch the hole on the cup rim at the highest point.',
      'Give with your knees and a loose hand.'
    ],
    wrong: [
      ['It wobbles off', 'Start again from a still ball.'],
      ['It bounces', 'Catch it at the top, when it stops moving.']
    ],
    needs: { spike: 'tutorial' },
    levels: [
      ['kwc', 'Level 2, followed by 1-turn spike'],
      ['dan', '初段']
    ],
    goal: [
      '1 of 10 tries for 初段; hold still at least 3 seconds, until the success signal',
      'dan'
    ],
    read: ['rules'],
    tutorial: sweets('y1EbwFXQDCI', 'How to Bird', 178, [115, 122])
  },
  {
    id: 'nightingale',
    name: 'Nightingale',
    ja: '小皿うぐいす',
    track: 'stall',
    stage: 3,
    what: 'Bird on the small cup side.',
    steps: [
      'Set it by hand first to feel the balance.',
      'Pull up with the ken upright.',
      'As it lands, lean the spike towards you.'
    ],
    wrong: [
      ['It slides off at once', 'The spike has to lean towards you. Upright does not hold here.']
    ],
    needs: { bird: 'tutorial' },
    levels: [['ladder', 'Trick 23, as small bird']],
    tutorial: yt('QtbZXHxEg8U', 'YoTricks', 'How to do Nightingale', 98, [2, 8])
  },
  {
    id: 'one-turn-lighthouse',
    name: '1-turn lighthouse',
    ja: '一回転灯台',
    track: 'stall',
    stage: 3,
    what: 'The ken turns once before it lands standing on the ball.',
    steps: [
      'Pop the ken as for a 1-turn airplane, slightly softer.',
      'Look for the base cup straight away.',
      'Go down with your knees as much as you need.'
    ],
    wrong: [
      ['It lands leaning', 'Turn the hole to the side, so the cup meets a smooth part.'],
      ['Too much or too little turn', 'Change the pop, a little at a time.']
    ],
    needs: { lighthouse: 'tutorial', 'one-turn-airplane': 'tutorial' },
    levels: [
      ['kwc', 'Level 3, followed by trade spike'],
      ['dan', '三段']
    ],
    goal: [
      '1 of 10 tries for 三段; hold still at least 3 seconds, until the success signal',
      'dan'
    ],
    read: ['rules'],
    tutorial: sweets('6eShQur7Hck', 'How to One-Turn Lighthouse', 165, [14, 21])
  },
  {
    id: 'lunar',
    name: 'Lunar',
    ja: '月面着陸',
    track: 'stall',
    stage: 3,
    what: 'Land the big cup on the ball, handle rising away from you, spike pointing down at you.',
    steps: [
      'Hold the ball in your right fingertips; set the big cup on it by hand at about 45°.',
      'With your left hand, hold the ken with its cups to the left and right.',
      'Swing it out and add a quarter turn as you let go, so the big cup comes round towards you.',
      'At the end of the string, pull it towards you and cushion the big cup on the ball.'
    ],
    wrong: [
      ['It slides off', 'Bend your knees far more, and loosen your grip.'],
      ['It hits your fingers', 'Keep them low and out of the landing spot.']
    ],
    needs: { airplane: 'ladder', lighthouse: 'ladder' },
    levels: [
      ['kwc', 'Level 3, followed by flip in'],
      ['batb', 'Intermediate, followed by in'],
      ['jka123', '4 of 5 stars']
    ],
    tutorial: sweets('iI4Di_WWT8g', 'How to Lunar', 185, [120, 127])
  },
  {
    id: 'lighthouse-flip',
    name: 'Lighthouse flip',
    ja: '灯台とんぼ返り',
    track: 'stall',
    stage: 4,
    what: 'From lighthouse, flip the ken once and land it standing again.',
    steps: [
      'Lighthouse, big cup facing you, cups in line.',
      'Bend your knees, then rise and push the base cup upward to flip the ken towards you.',
      'Watch the base cup come round and sink with it.'
    ],
    wrong: [
      ['It twists sideways', 'Keep the cups pointing straight front and back.'],
      ['It lands on your fingers', 'Hold the ball lower.']
    ],
    needs: { lighthouse: 'tutorial' },
    levels: [
      ['batb', 'Advanced, between 1-turn lighthouse and trade spike'],
      ['dan', '五段']
    ],
    goal: [
      '2 of 10 tries for 五段; hold still at least 3 seconds, until the success signal',
      'dan'
    ],
    read: ['rules'],
    tutorial: sweets('YsNVXKTSXCU', 'How to Lighthouse Flip', 165, [86, 96])
  },
  {
    id: 'stilt',
    name: 'Stilt',
    ja: 'たけうま',
    track: 'stall',
    stage: 4,
    what: 'Balance the ken upside down on the ball: big cup rim on the hole, spike against the side facing you.',
    steps: [
      'Hold the ball, hole up; set the big cup rim in the hole, spike against the ball above your thumb.',
      'Move your thumb below the spike, clear of the landing spot.',
      'Swing as for lunar, with a quarter turn, then pull so the ken rises almost upright.',
      'Cushion the big cup rim onto the hole with the spike against the ball.'
    ],
    wrong: [['It falls left or right', 'It has to be dead straight. Reset and pull again.']],
    needs: { lunar: 'tutorial', bird: 'own' },
    levels: [
      ['kwc', 'Level 4, followed by flip in'],
      ['batb', 'Advanced, followed by in'],
      ['jka123', '5 of 5 stars']
    ],
    tutorial: sweets('2l0wrtboiFU', 'How to Stilt', 199, [83, 93])
  },
  {
    id: 'handlestall',
    name: 'Handlestall',
    ja: '中皿極意',
    track: 'stall',
    stage: 4,
    what: 'Balance the rim of the ball hole on the rim of the base cup, with the ken on its side.',
    steps: [
      'Turn the ken on its side, little finger beside the base cup rim.',
      'Pull the ball straight up with the hole down.',
      'Move that rim under the hole and cushion the catch with your knees.'
    ],
    wrong: [
      ['It rolls off', 'There is no spike to lean on here, so pull straighter and give more.']
    ],
    needs: { bird: 'tutorial' },
    levels: [
      ['kwc', 'Level 4, followed by 1-turn spike'],
      ['batb', 'Advanced, followed by in'],
      ['jka123', '4 of 5 stars']
    ],
    read: ['rules'],
    tutorial: sweets('_SUcCQGXKYE', 'How to Handle Stall', 145, [25, 32])
  },
  {
    id: 'bird-over-the-valley',
    name: 'Bird over the valley',
    ja: 'うぐいすの谷渡り',
    track: 'stall',
    stage: 4,
    what: 'Hop the ball from bird across to nightingale, then spike.',
    steps: [
      'Bird, spike leaning slightly away.',
      'Bend and pop the ball up without turning it.',
      'Slide the ken towards you and tilt the spike in.',
      'Settle on the small side, pop and spike.'
    ],
    wrong: [['The hole moves in the air', 'Pop straight up from a completely still bird.']],
    needs: { bird: 'tutorial', nightingale: 'tutorial' },
    levels: [
      ['dan', '五段'],
      ['batb', 'AM, ending with flip in in tama grip'],
      ['ladder', 'Trick 32']
    ],
    goal: ['3 of 10 tries for 五段; pause on each rim before moving on', 'dan'],
    read: ['rules'],
    tutorial: yt('fadeiu0runk', 'YoTricks', 'How to do the Bird Over the Valley', 100, [2, 9])
  },
  {
    id: 'lunar-flip',
    name: 'Lunar flip',
    ja: '月面着陸とんぼ返り',
    track: 'stall',
    stage: 4,
    what: 'From lunar, flip the ken once and land the lunar again.',
    steps: [
      'Land lunar, keeping your fingers below the landing spot; using two gives more room.',
      'Bend your knees, then rise and gently push up and forward for one compact flip.',
      'As the big cup comes round, get the ball under it early and scoop back into lunar.'
    ],
    wrong: [['It slides off on landing', 'Bend your knees much more.']],
    needs: { lunar: 'tutorial', 'lighthouse-flip': 'lunarHelp' },
    levels: [['jka123', '5 of 5 stars']],
    read: ['lunarHelp'],
    tutorial: sweets('WxYY0g5lDJQ', 'How to Lunar Flip', 213, [33, 40])
  },
  {
    id: 'stilt-flip',
    name: 'Stilt flip',
    ja: 'たけうまとんぼ返り',
    track: 'stall',
    stage: 5,
    what: 'From stilt, flip the ken once and land the stilt again.',
    steps: [
      'Get a perfectly straight stilt, right above your thumb.',
      'Keep the hole facing straight up.',
      'Use the lunar-flip pop: rise and gently push up and forward.',
      'Keep one compact, straight flip; sink with your knees as the rim meets the hole.'
    ],
    wrong: [
      ['The flip starts crooked', 'Only flip from a straight stilt.'],
      ['The hole has moved', 'Keep the ball still while the ken turns.']
    ],
    needs: { stilt: 'tutorial', 'lunar-flip': 'tutorial' },
    levels: [
      ['kwc', 'Level 5, followed by flip in'],
      ['batb', 'AM, followed by in']
    ],
    read: ['lunarHelp'],
    tutorial: sweets('_R2yABGrTCw', 'How to Stilt Flip', 233, [25, 34])
  },
  {
    id: 'underbird',
    name: 'Underbird',
    ja: 'アンダーバード',
    track: 'stall',
    stage: 5,
    what: 'Bird from below: the ball rests on the underside of the big cup, against the handle.',
    steps: [
      'Put four fingers underneath and the thumb at the handle ring, clear of the landing spot.',
      'Tilt the ken slightly.',
      'Pull as for a bird and catch it at the top.'
    ],
    wrong: [
      ['Your fingers touch the ball', 'Move the grip further away. Touching does not count.']
    ],
    needs: { bird: 'tutorial' },
    levels: [
      ['batb', 'Advanced, ken grip underbird to tama-grip in'],
      ['kwc', 'Level 9, in a barrel-roll swap combo']
    ],
    tutorial: sweets('af_nVexClj0', 'How to Underbird', 176, [72, 80])
  },
  {
    id: 'double-lighthouse-flip',
    name: 'Double lighthouse flip',
    ja: '灯台2回転とんぼ返り',
    track: 'stall',
    stage: 5,
    what: 'Two flips of the ken between two lighthouses.',
    steps: [
      'Do single lighthouse flips until they hardly miss.',
      'Push harder and count two flips, without trying to land yet.',
      'Then meet the base cup with the ball and sink with your knees to cushion the landing.'
    ],
    wrong: [
      [
        'You lose count of the turns',
        'Practise two flips without the landing until you can see both.'
      ]
    ],
    needs: { 'lighthouse-flip': 'tutorial' },
    levels: [['kwc', 'Level 6, after 2-turn lighthouse, before double flip in']],
    tutorial: yt('mBXjDRBFqbI', 'DAVECHER', 'Multiple Lighthouse Flips', 365, [28, 43])
  },
  {
    id: 'lunar-barrel-roll',
    name: 'Lunar barrel roll',
    ja: '月面バレルロール',
    track: 'stall',
    stage: 5,
    what: 'Roll the ken sideways around its handle and land back in lunar.',
    steps: [
      'Land a lunar.',
      'Give the ken a quick sideways pop to roll around its handle.',
      'Keep the base cup at the same angle the whole time.',
      'Get the ball under the big cup and cushion it back into lunar.'
    ],
    wrong: [['It flips instead of rolling', 'Watch the base cup. It should hardly move.']],
    needs: { lunar: 'tutorial', 'lunar-flip': 'tutorial' },
    levels: [['batb', 'AM, followed by in']],
    tutorial: sweets('yzAX3gp9fwc', 'How to Lunar Barrel Roll', 137, [31, 40])
  },
  {
    id: 'lunar-tre-flip',
    name: 'Lunar tre flip',
    track: 'stall',
    stage: 6,
    what: 'A flip and a barrel roll in one, from lunar to lunar.',
    steps: [
      'Land a lunar.',
      'Flip at 45° to the right. Left-handed: to the left.',
      'Find the big cup early and sink with it.'
    ],
    wrong: [
      ['Too much roll', 'Aim less to the side.'],
      ['Too much flip', 'Aim more to the side.']
    ],
    needs: { 'lunar-flip': 'tutorial', 'lunar-barrel-roll': 'own' },
    levels: [['kco', 'Pro']],
    tutorial: sweets('ltQLvIHnyKY', 'How to Lunar Tre Flip', 169, [23, 31])
  },
  {
    id: 'lunar-cushion',
    name: 'Flip cushion lunar',
    track: 'stall',
    stage: 6,
    what: 'Flip out of lunar, stop the ken softly on the ball, and drop back into lunar.',
    steps: [
      'From lunar, flip the ken inward.',
      'Meet the handle with the ball when the ken is nearly horizontal, in line with the base cup.',
      'Soften the contact with your knees so the rotation stops instead of bouncing back.',
      'Catch the big cup back in lunar.'
    ],
    wrong: [['The ken bounces the other way', 'Softer touch and more knees.']],
    needs: { 'lunar-flip': 'tutorial' },
    levels: [['batb', 'AM, inward-lunar version, followed by in']],
    tutorial: sweets('sadETLma8gY', 'How to do Lunar Cushions', 304)
  }
];
