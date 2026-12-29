import { goh, lib, yt } from './juggling-tutorial';
import type { Skill } from './types';

/** Tricks the test of the Japan Juggling Association asks for, besides the patterns: body moves, turns, starts and finishes. */
export const jugglingTest: Skill[] = [
  {
    id: 'one-up',
    name: 'One high throw',
    ja: '1アップ',
    track: 'cross',
    stage: 1,
    what: 'One ball goes twice as high as the rest, and both hands wait for it. Many later tricks start here.',
    steps: [
      'Out of the cascade, throw one ball at least twice as high as the others, to the other hand.',
      'Then wait. Each hand keeps its ball for one beat.',
      'Go on with the cascade as the high ball comes down.',
      'Learn it from both hands.'
    ],
    wrong: [
      [
        'The cascade falls apart after the high throw',
        'You threw the next ball too early. Wait so long that everybody can see the pause.'
      ]
    ],
    needs: { cascade: 'gohUp' },
    levels: [['jja', '9級']],
    read: ['jja', 'gohUp'],
    tutorial: goh('one-up', 'あなたをちょっと強くする：1アップ')
  },
  {
    id: 'over-the-top',
    name: 'Over the top',
    ja: 'オーバー・ザ・トップ',
    track: 'cross',
    stage: 1,
    what: 'One throw of the cascade goes over the ball from the other side instead of under it.',
    steps: [
      'Juggle a cascade and pick one ball.',
      'Carry it outwards and throw it over the highest point of the ball that comes from the other side.',
      'The other hand waits a moment longer and catches it on the outside.',
      'Go straight back to the cascade.',
      'Learn it from both hands. Tennis, half-shower and reverse cascade are made of this throw.'
    ],
    wrong: [
      [
        'The other balls lose their path',
        'Practise one high throw first. It teaches your hands to wait.'
      ]
    ],
    needs: { 'one-up': 'gohTop' },
    levels: [['jja', '9級']],
    read: ['jja'],
    tutorial: goh('2018/05/09/080000', '1粒で4度おいしい：オーバーザトップ')
  },
  {
    id: 'under-the-arm',
    name: 'Under the arm',
    ja: 'アンダー・ジ・アーム',
    track: 'arms',
    stage: 2,
    what: 'One ball of the cascade is thrown from below the other arm.',
    steps: [
      'Out of the cascade, carry one ball across, under your other arm.',
      'Stretch the upper arm forwards a little to make room.',
      'Throw the ball up from there with the hand that carried it.',
      'Uncross your arms and juggle on.',
      'Learn both sides. Windmill and Mills Mess grow out of this throw.'
    ],
    wrong: [
      [
        'You swing the hand down from above',
        'That is a chop. Here the hand passes underneath and throws from there.'
      ]
    ],
    needs: { cascade: 'gohUnder' },
    levels: [['jja', '9級']],
    read: ['jja'],
    tutorial: goh('2019/01/12/073000', '地味だがこれがミルズメスへの布石：アンダージアーム')
  },
  {
    id: 'slow-turn',
    name: 'Cascade with a turn',
    ja: 'カスケード回転',
    track: 'body',
    stage: 2,
    what: 'Turn once on the spot while the cascade goes on. It also cures throws that drift forwards.',
    steps: [
      'Be able to juggle about 20 catches in a row.',
      'Juggle on and turn slowly on the spot, 30 to 45 degrees with each throw at most.',
      'Take at least 6 catches for the full turn.',
      'Does your right hand throw forwards? Turn clockwise. The left hand? Turn the other way.'
    ],
    wrong: [
      ['The cascade tears', 'You turn too far with one throw. Take more throws for the same turn.']
    ],
    needs: { cascade: 'gohTurn' },
    levels: [['jja', '9級']],
    read: ['jja'],
    tutorial: goh('slowturn', '技っていうか練習法：カスケード回転')
  },
  {
    id: 'claw',
    name: 'Claw catches',
    ja: 'クローキャッチ',
    track: 'arms',
    stage: 2,
    what: 'Grab the ball from above, palm down, instead of letting it fall into the hand.',
    steps: [
      'Turn one palm down and lift that arm while the ball rises.',
      'Wait until the ball has passed its highest point. Then swipe down onto it with open fingers.',
      'Let hand and ball go on downwards together.',
      'Turn the palm up again and throw as usual. That is one claw catch.',
      'For several in a row, keep the palm down, bring the hand back up and let go high.',
      'Do it with one hand first, then the other, then both.'
    ],
    wrong: [
      ['The ball drops out of your hand', 'You stopped the movement at the catch. Follow through.'],
      [
        'The ball flops away from you when you throw',
        'You let go too early. Hold on longer than seems right.'
      ],
      ['You rush', 'Slow the pattern down. The ball has to fall a little before you grab it.']
    ],
    needs: { cascade: 'tutorial' },
    levels: [['jja', '8級, 10 catches']],
    read: ['jja', 'gohClaw'],
    tutorial: yt(
      '1CMqHGoC4iI',
      'Taylor Tries',
      'Learn to juggle CLAW CATCHES - Beginner Juggling Tutorial',
      608,
      [473, 490]
    )
  },
  {
    id: 'under-the-leg',
    name: 'Under the leg',
    ja: 'アンダー・ザ・レッグ',
    track: 'body',
    stage: 2,
    what: 'One ball of the cascade goes up from below your raised leg.',
    steps: [
      'Juggle low. Your hands should already be close to the height of the raised leg.',
      'Throw one ball a little higher than usual. That gives you time.',
      'Lift the leg on the side of the throwing hand and throw the next ball from under it.',
      'Put the leg down and juggle on.',
      'Learn both sides. Throwing under the opposite leg comes later.'
    ],
    wrong: [
      ['The rhythm breaks', 'Your hands were too high. Lower the whole cascade first.'],
      ['It looks clumsy', 'Point your toes down, so that nobody sees the sole of your foot.']
    ],
    needs: { cascade: 'gohLeg' },
    levels: [['jja', '8級']],
    read: ['jja', 'gohLeg'],
    tutorial: yt(
      '_TaIksu7y2o',
      'Niels Duinker',
      'Juggling Tutorial: Under the Leg & Behind the Back',
      126,
      [34, 45]
    )
  },
  {
    id: 'kick-up',
    name: 'Kick-up start',
    ja: 'キックアップスタート',
    track: 'body',
    stage: 3,
    what: 'A ball lies on your foot, flies up and becomes the third ball of the cascade. Handy after a drop.',
    steps: [
      'Lay the ball on your instep, above the roots of the middle toe to the little toe.',
      'Lift your toes slightly or tilt the foot inwards, so that it stays there. Hold the other two balls.',
      'Stand upright. Fold your lower leg up and push the ball upwards with the instep.',
      'Move the outer ankle towards the hand on that side. The thigh hardly rises.',
      'Go straight into the cascade.',
      'Learn both feet.'
    ],
    wrong: [
      [
        'The ball flies away in front of you',
        'You kicked forwards. Fold the leg up beside you instead.'
      ],
      [
        'The ball rolls off',
        'Squeeze a hollow into a beanbag, and start barefoot or in flat, wide shoes.'
      ]
    ],
    needs: { cascade: 'own' },
    levels: [['jja', '8級']],
    read: ['jja', 'gohKick'],
    tutorial: yt(
      'MP8i1ssP4s4',
      'mikecorrcircus',
      'How To Pick Up A Ball With Your Foot (Juggling Tutorial)',
      360,
      [188, 270]
    )
  },
  {
    id: 'all-release',
    name: 'All release start',
    ja: 'オールリリーススタート',
    track: 'more',
    stage: 3,
    what: 'One hand throws all three balls at once, and out of the cloud comes a cascade.',
    steps: [
      'Hold the first ball with your little finger and the second with thumb and index finger.',
      'Hold the third with middle and ring finger.',
      'Press the second towards your palm with the thumb. Then the balls fly more upright.',
      'Flick all three up from the wrist. They rise one above the other.',
      'Catch the lowest first, with the other hand. Then take turns.',
      'Go straight into the cascade, at least 6 catches.'
    ],
    wrong: [['The three fly in one lump', 'Your arm threw them. Use the wrist only.']],
    needs: { cascade: 'own', 'two-in-one': 'own' },
    levels: [['jja', '7級']],
    read: ['jja'],
    tutorial: goh('allrelease', 'ぬるっとスタートからの卒業：オールリリーススタート')
  },
  {
    id: 'flash-clap',
    name: 'Flash with a clap',
    ja: 'フラッシュ1クラップ',
    track: 'cross',
    stage: 3,
    what: 'All three balls are in the air at once, and you clap. The first taste of five balls.',
    steps: [
      'Juggle a low cascade and feel its quick rhythm.',
      'Keep that rhythm and throw three in a row high. Do not wait for the one before to come down.',
      'Both hands are empty now. Clap once.',
      'Catch and go on with the cascade.',
      'Start it with either hand.'
    ],
    wrong: [
      [
        'There is no time to clap',
        'You waited between the throws. Throw high, but as fast as in the low cascade.'
      ]
    ],
    needs: { 'one-up': 'own' },
    levels: [['jja', '7級']],
    read: ['jja'],
    tutorial: goh('flash1clap', '"00"なら手をたたこう：フラッシュ1クラップ')
  },
  {
    id: 'behind-the-back',
    name: 'Behind the back',
    ja: 'ビハインド・ザ・バック',
    track: 'body',
    stage: 3,
    what: 'One throw goes round your back and comes over the opposite shoulder. Backcrosses are a row of these.',
    steps: [
      'Warm up your shoulders first, every time.',
      'With one ball: put your hand behind your back and throw over the opposite shoulder. Catch it in front.',
      'Throw from close to your spine. Do not reach further round.',
      'In the cascade, throw one ball a little higher. Then throw the next one behind your back.',
      'Learn both sides.'
    ],
    wrong: [
      ['The ball flies out to the side', 'You reach too far round. Stop at your spine.'],
      ['Your shoulder pulls', 'Stop there. Do not twist the arm to push the ball forwards.']
    ],
    needs: { cascade: 'own' },
    levels: [['jja', '7級']],
    read: ['jja', 'gohBack'],
    tutorial: yt(
      '_TaIksu7y2o',
      'Niels Duinker',
      'Juggling Tutorial: Under the Leg & Behind the Back',
      126,
      [99, 119]
    )
  },
  {
    id: 'body-bounce',
    name: 'Body bounces',
    ja: 'ボディーバウンス',
    track: 'body',
    stage: 3,
    what: 'A ball taps off your hand, elbow or arm and drops back into the cascade.',
    steps: [
      'Take beanbags. Hard balls hurt.',
      'With one ball: throw it up and tap it back with the back of your hand. Aim for the middle.',
      'Do the same with your forearm. The ball goes wide there, so be ready to reach for it.',
      'Throw it high enough that you get there in time.',
      'In the cascade, throw one ball to the right place and hold the other two while it bounces.',
      'The Japanese test wants back of the hand, elbow, then arm, once each.'
    ],
    wrong: [
      [
        'The ball flies off anywhere',
        'Tap it back the way it came. It has enough speed of its own.'
      ]
    ],
    needs: { cascade: 'tutorial' },
    levels: [['jja', '6級']],
    read: ['jja'],
    tutorial: yt(
      'aKyJrFgxz7s',
      'Juggling Gym',
      'How to Juggle OFF YOUR BODY | Body Bounce Tutorial | Beginner Juggling Tricks',
      263,
      [60, 77]
    )
  },
  {
    id: 'pirouette',
    name: 'Pirouette under one high throw',
    ja: '1アップピルエット',
    track: 'body',
    stage: 4,
    what: 'One ball goes high, you turn once and juggle on.',
    steps: [
      'Without balls: fix a point on the wall, turn once and find it again. Choose your better side.',
      'Make the high throw straight and safe. Then do throw, turn and catch with one ball.',
      'Turning left? Throw with your left hand, the right one catches. Turning right, the other way round.',
      'Watch the ball only while it rises. Then turn, and find it again on its way down.',
      'Keep your arms close to your body as you turn.',
      'Three separate things: throw, turn, juggle. Never turn while you throw.'
    ],
    wrong: [
      [
        'You turn round and the ball is not there',
        'You did not look. Follow it up for a moment before you turn.'
      ],
      ['The throw goes astray', 'You began to turn while you threw. Throw higher and turn later.']
    ],
    needs: { 'one-up': 'tutorial' },
    levels: [['jja', '4級']],
    read: ['jja', 'thompson360'],
    tutorial: yt(
      'OmgNRPhgc1E',
      'Juggling Guild',
      "3 Ball Juggling Ep. 7 - Intro to 360's",
      258,
      [181, 194]
    )
  },
  {
    id: 'neck-catch',
    name: 'Neck catch',
    ja: 'ネックキャッチ',
    track: 'body',
    stage: 4,
    what: 'The last ball lands on the back of your neck and stays there. A finish.',
    steps: [
      'Throw the last ball straight up, not backwards.',
      'As it comes down, bow and bring your neck under it.',
      'Pull your shoulders up, almost like a bird. That makes the hollow.',
      'Hold it. The Japanese test asks for 3 seconds.',
      'To let it go, roll it onto your head and flick it straight up.'
    ],
    wrong: [
      [
        'The ball lands on your back',
        'You threw it backwards. It goes straight up, and you move under it.'
      ]
    ],
    needs: { 'one-up': 'gohUp' },
    levels: [['jja', '5級']],
    read: ['jja', 'gohUp'],
    tutorial: yt('vlUXvyITzww', 'Niels Duinker', 'Tutorial Neck Catch - Juggling', 101, [43, 52])
  },
  {
    id: 'high-low-shower',
    name: 'High-Low Shower',
    ja: 'ハイローシャワー',
    track: 'shower',
    stage: 5,
    what: 'A shower whose throws alternate between very high and very low.',
    steps: [
      'Start with three balls, two of them in the hand that throws high.',
      'Throw one very high, and at once a second one clearly lower than in a shower.',
      'Pass the ball of the other hand across. Then catch both throws there, and stop.',
      'Repeat that until both heights are right every time.',
      'Then make the next high throw and its pass before the first high ball comes down.',
      'With four balls it is the same idea, higher and faster. The Japanese test asks for that one.'
    ],
    wrong: [
      [
        'The low throw becomes high too',
        'The hand wants to repeat itself. Practise only the pair, one high and one low.'
      ]
    ],
    needs: { shower: 'lib' },
    levels: [
      ['lib', 'Difficulty 5'],
      ['jja', '1級, with four balls']
    ],
    read: ['jja'],
    tutorial: lib('3balltricks/High-LowShower', 'High-Low Shower')
  },
  {
    id: 'four-half-shower',
    name: 'Four-ball Half-Shower',
    ja: '4ボールハーフシャワー',
    track: 'shower',
    stage: 5,
    what: 'One hand always throws high over the top, the other always low underneath, with four balls.',
    steps: [
      'With one ball in each hand, throw both at once: one high over the top, one low underneath.',
      'With two in each hand, throw one such pair. When both balls are at their highest, throw the second pair.',
      'Catch all four and stop. Then add one pair at a time.',
      'Learn the other direction too.',
      'With alternating hands instead of both at once it is the siteswap 53. Make the heights clearly different.'
    ],
    wrong: [
      [
        'Two balls meet in the middle',
        'They fly at the same height. One path has to be clearly over the other.'
      ]
    ],
    needs: { 'half-shower': 'lib' },
    levels: [
      ['lib', 'Difficulty 6'],
      ['jja', '3級, also as 53']
    ],
    read: ['jja'],
    tutorial: lib('4balltricks/FourBallHalfShower', 'Four Ball Half-Shower')
  },
  {
    id: 'multiplex-cascade',
    name: 'Multiplex cascade',
    ja: 'マルチプレックスカスケード',
    track: 'more',
    stage: 5,
    what: 'Five balls, two of them thrown at a time from one hand. Far easier than the five-ball cascade.',
    steps: [
      'Take two balls in each hand.',
      'Throw both from one hand: one crosses to the other side, one stays on its own side.',
      'As they come down, do the same with the other hand to make room. Then catch everything.',
      'Practise that from both hands.',
      'Fifth ball: start with three in one hand and throw a single one across.',
      'Answer with a pair from the other hand, then with a pair from the first. Catch and stop.',
      'Then go on, a pair from each hand in turn.'
    ],
    wrong: [
      [
        'The two balls stick together',
        'Practise the pair alone, until one crosses and one stays every time.'
      ]
    ],
    needs: { cascade: 'lib', 'all-release': 'gohAll' },
    levels: [
      ['lib', 'Difficulty 6'],
      ['jja', '2級']
    ],
    read: ['jja', 'gohAll'],
    tutorial: lib('5balltricks/FiveBallSplitMultiplexCascade', 'Five Ball Split Multiplex Cascade')
  },
  {
    id: 'three-in-one',
    name: 'Three in one hand',
    ja: '3イン1ハンド',
    track: 'columns',
    stage: 5,
    what: 'Three balls in one hand, circling outwards. It is half of a six-ball fountain.',
    steps: [
      'With two balls: throw both quickly one after the other, so that your hand is empty for a moment.',
      'Throw from the middle and slightly outwards. Do it until it runs smoothly.',
      'Take three balls and make the same two throws. Throw the third just as the first comes back.',
      'Catch all three and stop.',
      'Add one throw at a time. Then train the other hand.'
    ],
    wrong: [
      [
        'You have no time',
        'With two balls, your hand was never empty. Throw higher and quicker there first.'
      ]
    ],
    needs: { 'two-in-one': 'lib' },
    levels: [
      ['lib', 'Difficulty 7'],
      ['jja', '1級, 10 catches with each hand']
    ],
    read: ['jja'],
    tutorial: lib('3balltricks/ThreeInOne', 'Three In One')
  },
  {
    id: 'overheads',
    name: 'Overhead cascade',
    ja: 'オーバーヘッドカスケード',
    track: 'arms',
    stage: 5,
    what: 'The whole cascade runs above your head.',
    steps: [
      'Be sure of your normal cascade. Lift your arms with the elbows out to the sides, not in front.',
      'Throw from the inside and catch on the outside, a little further back than you throw.',
      'Start from a normal cascade: throw one ball higher and slightly backwards.',
      'Bring the other hand up and make the first overhead throw. The second hand follows.',
      'Add one catch at a time.',
      'After a bad throw, bring the ball back to the right place first. Only then throw again.'
    ],
    wrong: [
      [
        'The balls run away forwards',
        'Your elbows point forwards, as if you were throwing a dart. Turn them out.'
      ],
      ['The balls hit each other', 'The pattern is too narrow. Throw further across.']
    ],
    needs: { cascade: 'tutorial' },
    levels: [['jja', '4級, 20 catches']],
    read: ['jja'],
    tutorial: yt(
      's2ayLUpWLpg',
      'Phil Thompson',
      'Overheads Juggling Tutorial | 3, 4, and 5',
      473,
      [92, 123]
    )
  },
  {
    id: 'penguin',
    name: 'Penguins',
    ja: 'ペンギン',
    track: 'arms',
    stage: 5,
    what: 'You catch beside your body with elbows out and palms turned backwards.',
    steps: [
      'Without a ball: turn one arm inwards until the palm faces up behind you. Your wrist will complain.',
      'Throw one ball to that hand, slightly outside your body. Catch it a little behind the shoulder.',
      'Swing into the catch and at once back into a normal throw. Do not wait in that position.',
      'Two balls: throw, throw, and catch only the first as a penguin. Then both.',
      'Three balls: one more catch each time. Start high and get lower later.'
    ],
    wrong: [
      [
        'The hand does not reach the ball',
        'You throw to the middle as in a cascade. Aim outside your body.'
      ],
      ['It hurts', 'It may feel strange, not painful. Do short sets and stop in time.']
    ],
    needs: { cascade: 'tutorial' },
    levels: [['jja', '3級, 6 catches']],
    read: ['jja', 'duinkerPenguin'],
    tutorial: yt(
      'fqIpJjUzy4A',
      'FlyJuggler',
      'How to Juggle Penguins (BEST Tutorial)',
      401,
      [319, 331]
    )
  },
  {
    id: 'behind-the-neck',
    name: 'Behind the neck',
    ja: 'ビハインド・ザ・ネック',
    track: 'body',
    stage: 5,
    what: 'One throw passes behind your neck, below the top of your head.',
    steps: [
      'Start with one ball. Bend the arm beside your head and pop the ball round behind your neck.',
      'At once, turn shoulders and head to the other side. Look for the ball and catch it.',
      'Keep it low. In the Japanese test it must stay below the top of your head.',
      'Juggle with your hands a little lower than usual, so the arm finds the way more easily.',
      'In the cascade, choose one ball, throw it and hold the other two while you turn.',
      'Go on once you have seen it. Learn both sides.'
    ],
    wrong: [
      [
        'The ball hits your head or neck',
        'Take the arm further out. A good throw just brushes past.'
      ],
      [
        'Everything flies apart after the throw',
        'You threw the next ball too early. Hold both until this one is caught.'
      ],
      ['You make no progress', 'A month for one in five is normal.']
    ],
    needs: { 'behind-the-back': 'own' },
    levels: [['jja', '2級']],
    read: ['jja', 'limaNeck'],
    tutorial: yt('-SD1elfaF8k', 'Ruggler11', 'Behind-The-Neck throw juggling tutorial', 183)
  },
  {
    id: 'flash-pirouette',
    name: 'Pirouette under three high throws',
    ja: '3アップピルエット',
    track: 'body',
    stage: 6,
    what: 'All three balls go high, you turn once under them and juggle on.',
    steps: [
      'Be sure of the flash with a clap and of the pirouette under one high throw.',
      'Stand still and throw all three high and straight. Do not turn yet.',
      'Look at the ball that will come down first. Then turn fast, with your arms close.',
      'Turn on the back foot and stop with the front one. Only then catch.',
      'Turning left? Begin with your left hand. The first ball then falls to your right one.'
    ],
    wrong: [
      [
        'The last throw is crooked',
        'You were already turning. Throw, turn, catch: three separate things.'
      ],
      ['There is not enough time', 'Throw higher. Never save time by turning badly.']
    ],
    needs: { 'flash-clap': 'gohClap', pirouette: 'tutorial' },
    levels: [['jja', '1級']],
    read: ['jja', 'gohClap'],
    tutorial: yt('-5Os55kSBLo', 'Phil Thompson', "360's Tutorial | Juggling", 422, [181, 219])
  }
];
