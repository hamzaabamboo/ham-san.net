import type { Skill } from './types';
import { sweets, yt } from './kendama-tutorial';

export const kendamaFreestyle: Skill[] = [
  {
    id: 'kenflip',
    name: 'Kenflip',
    ja: 'けんフリップ',
    track: 'flip',
    stage: 3,
    what: 'Flip the ken once in your hand while the ball is in the air.',
    steps: [
      'Hold the ball still in the other hand and practise only the flip.',
      'Hold the ken low, thumb just above the base cup. Open your fingers, push the thumb down, grab again.',
      'Then pull the ball up and flip at the same time.',
      'Catch it in the big cup.'
    ],
    wrong: [
      ['The ken drifts away', 'Smaller and quicker, with the thumb only.'],
      ['No time to catch', 'Bend your knees deeper before the pull.']
    ],
    needs: { 'big-cup': 'own' },
    levels: [
      ['kwc', 'Level 3, big cup to kenflip big cup to spike'],
      ['ladder', 'Trick 16, from big cup']
    ],
    tutorial: sweets('pZ-40xTSM5E', 'How to Ken Flip', 257, [55, 63])
  },
  {
    id: 'turntable',
    name: 'Turntable',
    ja: 'ターンテーブル',
    track: 'flip',
    stage: 3,
    what: 'Spin the ken flat on your finger while the ball stays in the big cup.',
    steps: [
      'Ball in the big cup, index finger under the small cup, thumb and middle finger beside that cup.',
      'Bend your knees. The spin happens on the way up.',
      'Open your hand, extend the index finger and flick the ken near the cups with your thumb.',
      'Let it turn once, flat on that finger, then catch the handle and sink.'
    ],
    wrong: [
      ['A finger stops it', 'Open the whole hand.'],
      ['The ball falls out', 'Keep the spin flat.']
    ],
    needs: { 'big-cup': 'tutorial' },
    levels: [
      ['kwc', 'Level 3, followed by spike'],
      ['kentei', 'Expert, 3rd class, followed by spike']
    ],
    tutorial: sweets('pF9LGFf6fLw', 'How to Turntable', 170, [137, 145])
  },
  {
    id: 'juggle',
    name: 'Juggle',
    ja: 'ジャグル',
    track: 'flip',
    stage: 3,
    what: 'Throw the ken, bounce the ball off your palm, and catch the ken again.',
    steps: [
      'Practise a slow, high kenflip.',
      'Hold the ball in your left hand; flip the ken in your right, tap the ball with that palm, re-catch.',
      'Then let the ball hang, pull it up and wait until it starts falling.',
      'Flip, lift the ball gently with that same palm, catch the ken and catch big cup.'
    ],
    wrong: [
      ['The ball shoots off', 'Your palm is a trampoline: soft and straight up.'],
      ['You go too early', 'Start when the ball is already falling.']
    ],
    needs: { kenflip: 'tutorial' },
    levels: [
      ['kwc', 'Level 3, followed by spike'],
      ['batb', 'Intermediate, big cup to juggle big cup to spike']
    ],
    tutorial: sweets('T7fW1r32Ro4', 'How to Juggle', 222, [96, 103])
  },
  {
    id: 'whirlwind',
    name: 'Whirlwind',
    ja: 'ワールウィンド',
    track: 'flip',
    stage: 3,
    what: 'A high earth turn with a fast kenflip underneath.',
    steps: [
      'Make the earth turn tall and floaty.',
      'Hold low on the ken for a quick flip.',
      'Flip the moment the ball leaves.',
      'Find the hole and let it fall on.'
    ],
    wrong: [['You flip too late', 'Flip straight away. The rest of the time is for looking.']],
    needs: { 'earth-turn': 'tutorial', kenflip: 'tutorial' },
    levels: [
      ['kwc', 'Level 3'],
      ['batb', 'Intermediate, after swing spike']
    ],
    tutorial: sweets('gznz-w6VHSc', 'How to Whirlwind', 173, [68, 76])
  },
  {
    id: 'gunslinger',
    name: 'Gunslinger spike',
    ja: '風車けん',
    track: 'flip',
    stage: 4,
    what: 'Roll the ken round your index finger, then spike.',
    steps: [
      'Index finger under the small cup, carrying the weight.',
      'Pull up and roll the ken round that finger, base cup going forwards and up.',
      'Move the other fingers out of the way.',
      'Catch and spike.'
    ],
    wrong: [
      ['It gets stuck halfway', 'Open the other fingers.'],
      ['Not enough swing', 'Start with the middle finger under the big cup and the ken hanging.']
    ],
    needs: { spike: 'tutorial', 'swing-spike': 'own' },
    levels: [['kwc', 'Level 4, followed by whirlslinger']],
    tutorial: sweets('HwbVOsmPfNU', 'How to Gunslinger', 226, [46, 53])
  },
  {
    id: 'kenflip-spike',
    name: 'Kenflip spike',
    ja: 'けんフリップ〜けん',
    track: 'flip',
    stage: 4,
    what: 'Pull up, flip the ken once and spike.',
    steps: [
      'Hold low: index above the ring, middle and ring fingers between rings, thumb opposite, pinky on base cup.',
      'Slant the ken so that the spike end points down, then pull straight up and flip it once.',
      "Catch the flipped ken, then put the spike beneath the ball's string hole as it falls."
    ],
    wrong: [['The ball drifts', 'Flip straight up, neither towards you nor away.']],
    needs: { kenflip: 'own', spike: 'tutorial' },
    levels: [['batb', 'Advanced']],
    tutorial: yt('Zcsl8LdLowQ', 'rsky', 'Pull-Up Kenflip Spike', 293, [7, 15])
  },
  {
    id: 'juggle-spike',
    name: 'Juggle spike',
    ja: 'ジャグルとめけん',
    track: 'flip',
    stage: 4,
    what: 'One juggle, straight to the spike.',
    steps: [
      'Pull up like a swing spike, but let the ball rise close to your body, so the hole comes up towards you.',
      'Kenflip, then let the ball rest briefly in that palm, hole up and away.',
      'Tilt your palm back towards you and lift the ball into a slow half turn.',
      'Catch the ken and let the hole fall onto its spike.'
    ],
    wrong: [['The hole is anywhere', 'Keep the ball in the palm slightly longer and steer it.']],
    needs: { juggle: 'tutorial', 'swing-spike': 'tutorial' },
    levels: [
      ['kwc', 'Level 4'],
      ['batb', 'AM, after swing spike']
    ],
    tutorial: sweets('nnMarVRNKOM', 'How to Juggle Spike', 211, [27, 36])
  },
  {
    id: 'around-denmark',
    name: 'Around Denmark',
    ja: 'デンマーク一周',
    track: 'flip',
    stage: 5,
    what: 'Catch big cup, kenflip to small cup, trade to airplane, trade to base cup, then downspike.',
    steps: [
      'Pull up to the big cup, then kenflip to the small cup with the hole facing up.',
      'Toss both in a crescent and catch airplane.',
      'Release the ball, catch the ken in sara grip and cushion the ball, hole up, in its upturned base cup.',
      'Toss the ball up, turn the ken, and finish with a downspike.'
    ],
    wrong: [['You cannot reach airplane', 'Land the small cup with the hole straight up.']],
    needs: {
      kenflip: 'tutorial',
      downspike: 'tutorial',
      airplane: 'tutorial',
      'around-the-world': 'own'
    },
    levels: [
      ['kwc', 'Level 5'],
      ['kentei', 'Master, 2nd class'],
      ['ladder', 'Trick 40']
    ],
    tutorial: sweets('KXDiksvE3C0', 'How to do Around Denmark', 203, [33, 46])
  },
  {
    id: 'double-gunslinger',
    name: 'Double gunslinger',
    ja: '2回転風車けん',
    track: 'flip',
    stage: 5,
    what: 'Two rolls round the finger before the spike.',
    steps: [
      'Index finger under the small cup, middle finger under the big one.',
      'Release the middle finger as you pull.',
      'Let it roll straight into the second turn. Do not catch it between.',
      'Catch the handle after the second turn and spike.'
    ],
    wrong: [['It stops after one', 'Follow the ken with your finger in a small circle.']],
    needs: { gunslinger: 'own' },
    levels: [['batb', 'AM']],
    tutorial: yt('86t3EU1HcnY', 'Uriel Sanchez', 'Gunslinger and Double Gunslinger', 176, [99, 108])
  },
  {
    id: 'multiple-juggles',
    name: 'Multiple juggles',
    ja: '連続ジャグル',
    track: 'flip',
    stage: 5,
    what: 'Two, three, then five juggles in a row, to the big cup.',
    steps: [
      'Hold the ball in your left hand; kenflip in your right, tap the ball with that palm, re-catch.',
      'Repeat to an even beat, like a heartbeat.',
      'Pull the ball to chest-to-nose height; juggle each time it starts falling, tapping softly upwards.',
      'Catch big cup after two juggles, then add one juggle at a time.'
    ],
    wrong: [
      [
        'The flip lands somewhere else each time',
        'Hold the ball in the other hand and repeat the kenflip-and-tap drill.'
      ],
      [
        'The rhythm falls apart',
        'Wait for the ball to start falling each time; keep each soft toss in the same vertical space.'
      ]
    ],
    needs: { juggle: 'tutorial' },
    levels: [['kwc', 'Level 9, ten or more to spike']],
    tutorial: sweets('gmMD28Wuo7Q', 'How to do Multiple Juggles', 467, [18, 30])
  },
  {
    id: 'juggle-late-kenflip',
    name: 'Juggle late kenflip',
    track: 'flip',
    stage: 6,
    what: 'Juggle, then squeeze in one more kenflip before the spike.',
    steps: [
      'Practise a quick thumb-driven kenflip, like whirlwind.',
      'Juggle, tossing the ball higher than usual.',
      "At the ball's peak, flip; keep the ken close enough for slack string, clear of the ball.",
      'Re-catch the ken, spot the hole and spike.'
    ],
    wrong: [
      ['No time left', 'Loft the ball higher and use the quick whirlwind flip at its peak.'],
      ['The string tangles', 'Follow the ball up with the ken, leaving space for the flip.']
    ],
    needs: { 'juggle-spike': 'own', juggle: 'tutorial', whirlwind: 'tutorial' },
    levels: [['batb', 'Pro, kenflip juggle late kenflip spike']],
    tutorial: yt('hVMrVEhC9_4', 'DAVECHER', 'Juggle Late Kenflip', 338, [17, 27])
  },
  {
    id: 'juggle-bird',
    name: 'Juggle to bird',
    ja: 'ジャグルうぐいす',
    track: 'flip',
    stage: 6,
    what: 'Juggle, but land the ball in bird instead of on the spike.',
    steps: [
      'Start from a spike. Pull the ken out of the ball cleanly, so the ball does not turn.',
      'Catch the ball in your palm with the hole down.',
      'Push it forward into one full earth turn.',
      'Watch the hole onto the rim and sink deep.'
    ],
    wrong: [
      ['The turn is different every time', 'Do spike, juggle, spike in a row until it repeats.'],
      ['It slides off the bird', 'Bend your knees much more at the catch.']
    ],
    needs: { 'juggle-spike': 'tutorial', bird: 'own', 'earth-turn': 'tutorial' },
    levels: [
      ['batb', 'Pro, bird to juggle bird to spike'],
      ['kwc', 'Level 7, airplane 1.5 swap juggle bird to 1-turn spike']
    ],
    tutorial: yt('ZY1Vh-mSqRA', 'KROM KENDAMA', 'Juggle to Stalls', 104, [15, 22])
  },
  {
    id: 'ghost-juggle',
    name: 'Ghost juggle',
    track: 'flip',
    stage: 6,
    what: 'A juggle with a straight toss of the ken instead of a kenflip.',
    steps: [
      'Practise throwing the ken straight up with no turn.',
      'Pull up with the hole up, as for a juggle spike.',
      'Toss the ken without turning it, lift the ball with that palm, re-catch the ken and spike.'
    ],
    wrong: [['The ken turns', 'Toss it as if the base cup should turn slightly towards you.']],
    needs: { 'juggle-spike': 'tutorial', 'multiple-juggles': 'tutorial' },
    levels: [
      ['kco', 'Pro, in a stuntplane fasthand combo'],
      ['kwc', 'Level 10, in a triple-juggle stuntplane fasthand combo']
    ],
    tutorial: yt('TzzSwI-UIpk', 'DAVECHER', 'Ghost Juggle', 290, [8, 19])
  },

  {
    id: 'spacewalk',
    name: 'Spacewalk',
    ja: '宇宙遊泳',
    track: 'release',
    stage: 3,
    what: 'Release the kendama into a circle, catch the ball with your hand turned inward, and pull into airplane.',
    steps: [
      'Practise over grass: ball in your left hand, ken in a loose sara grip in your right.',
      'Release the ball and swing it out and up, then let go of the ken as the string reaches horizontal.',
      'When the ball is at its highest, turn your right palm outwards and catch it with the hole on top.',
      'Pull the ken in gently and guide its spike into the hole.'
    ],
    wrong: [
      [
        'The ball is out of reach',
        'First practise only the swing: let go of the ball and catch it again.'
      ]
    ],
    needs: { airplane: 'tutorial', 'swing-spike': 'own' },
    levels: [
      ['kwc', 'Level 3'],
      ['jka123', '4 of 5 stars']
    ],
    tutorial: sweets('3fQaDr5hzQY', 'How to Spacewalk', 240, [116, 126])
  },
  {
    id: 'lightning-drop',
    name: 'Lightning drop',
    ja: '稲妻落とし',
    track: 'release',
    stage: 5,
    what: 'A spacewalk with two turns.',
    steps: [
      'Throw higher and faster than a spacewalk, so the ball floats about 30 cm above your head.',
      'Let ball and ken circle round each other twice.',
      'Grab the ball and slow the ken down.',
      'Pull in the airplane.'
    ],
    wrong: [['The ken whips past', 'Bend your knees and slow the ken down as you catch the ball.']],
    needs: { spacewalk: 'tutorial' },
    levels: [
      ['kwc', 'Level 6, followed by 2-turn swap spike'],
      ['jka123', '4 of 5 stars']
    ],
    tutorial: sweets('vPrA3Yp1FGk', 'How to Lightning Drop', 161, [27, 33])
  },
  {
    id: 'gooncircle',
    name: 'Gooncircle',
    ja: '円月はやてけん',
    track: 'release',
    stage: 6,
    what: 'Circle the kendama in front of you, let go, catch the ken and spike.',
    steps: [
      'Hold the ken in your right hand and let the ball hang. Left-handed: swap hands throughout.',
      'Swing the ball forward and up in front of you. Let go of the ken there, with your elbow relaxed.',
      'Catch the handle in ken grip, ball hole facing away. Bend your knees so the string goes slack.',
      'Let the ball turn about 270° and go straight to the spike.'
    ],
    wrong: [['The ball jerks away', 'Sink with your knees at the moment you catch.']],
    needs: { spacewalk: 'own', 'swing-spike': 'own' },
    levels: [
      ['batb', 'AM'],
      ['kwc', 'Level 7, gooncircle toss lighthouse insta downspike']
    ],
    tutorial: sweets('lamrqa_9XII', 'How to Goon Circle', 245, [10, 19])
  }
];
