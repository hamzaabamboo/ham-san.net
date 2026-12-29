import { jugglingTest } from './juggling-test';
import { lib } from './juggling-tutorial';
import type { Hobby } from './types';

export const juggling: Hobby = {
  id: 'juggling',
  name: 'Juggling',
  ja: 'ジャグリング',
  tracks: [
    { id: 'cross', name: 'Crossing' },
    { id: 'columns', name: 'Columns' },
    { id: 'shower', name: 'Showers' },
    { id: 'arms', name: 'Arms' },
    { id: 'numbers', name: 'Siteswaps' },
    { id: 'more', name: 'More balls' },
    { id: 'body', name: 'Body' }
  ],
  stages: [
    { name: 'First throws', basis: 'SkillAddicts, first four steps' },
    {
      name: 'Three balls',
      basis: 'Library of Juggling, difficulty 2; the tricks of the Japanese test placed by this app'
    },
    {
      name: 'First tricks',
      basis: 'Library of Juggling, difficulty 3; the tricks of the Japanese test placed by this app'
    },
    {
      name: 'Variations',
      basis: 'Library of Juggling, difficulty 4; the tricks of the Japanese test placed by this app'
    },
    {
      name: 'Big patterns',
      basis: 'Library of Juggling, difficulty 5; the tricks of the Japanese test placed by this app'
    },
    {
      name: 'Advanced',
      basis:
        'Library of Juggling, difficulty 6 and 7; the tricks of the Japanese test placed by this app'
    },
    {
      name: 'Pro',
      basis:
        'Library of Juggling, difficulty 8 and 9; the tricks of the Japanese test placed by this app'
    }
  ],
  sources: {
    lib: {
      title: 'Library of Juggling: tricks by difficulty',
      url: 'https://libraryofjuggling.com/TricksByDifficulty.html'
    },
    ladder: {
      title: 'SkillAddicts: juggling from 1 to 5 balls',
      url: 'https://skilladdicts.com/learning-how-to-juggle/'
    },
    oyOy: {
      title: 'Library of Juggling: Oy-Oy',
      url: 'https://libraryofjuggling.com/Tricks/3balltricks/Oy-Oy.html'
    },
    fivePrep: {
      title: 'Library of Juggling: 55550',
      url: 'https://libraryofjuggling.com/Tricks/4balltricks/55550.html'
    },
    fourHalf: {
      title: 'Library of Juggling: Four Ball Half-Shower',
      url: 'https://libraryofjuggling.com/Tricks/4balltricks/FourBallHalfShower.html'
    },
    threeOne: {
      title: 'Library of Juggling: Three In One',
      url: 'https://libraryofjuggling.com/Tricks/3balltricks/ThreeInOne.html'
    },
    jja: {
      title: 'Japan Juggling Association: conditions of the juggling test (PDF)',
      url: 'https://juggling.jp/certification/criteria_2020.pdf'
    },
    gohUp: {
      title: '日々是ジャグリング: 1アップ',
      url: 'https://juggling-gohcho.hateblo.jp/entry/one-up'
    },
    gohTop: {
      title: '日々是ジャグリング: オーバーザトップ',
      url: 'https://juggling-gohcho.hateblo.jp/entry/2018/05/09/080000'
    },
    gohUnder: {
      title: '日々是ジャグリング: アンダージアーム',
      url: 'https://juggling-gohcho.hateblo.jp/entry/2019/01/12/073000'
    },
    gohTurn: {
      title: '日々是ジャグリング: カスケード回転',
      url: 'https://juggling-gohcho.hateblo.jp/entry/slowturn'
    },
    gohClaw: {
      title: '日々是ジャグリング: クローキャッチ',
      url: 'https://juggling-gohcho.hateblo.jp/entry/2019/03/21/200000'
    },
    gohLeg: {
      title: '日々是ジャグリング: アンダーザレッグ',
      url: 'https://juggling-gohcho.hateblo.jp/entry/2019/01/07/073000'
    },
    gohKick: {
      title: '日々是ジャグリング: キックアップスタート',
      url: 'https://juggling-gohcho.hateblo.jp/entry/kickup'
    },
    gohAll: {
      title: '日々是ジャグリング: オールリリーススタート',
      url: 'https://juggling-gohcho.hateblo.jp/entry/allrelease'
    },
    gohClap: {
      title: '日々是ジャグリング: フラッシュ1クラップ',
      url: 'https://juggling-gohcho.hateblo.jp/entry/flash1clap'
    },
    gohBack: {
      title: '日々是ジャグリング: ビハインドザバック',
      url: 'https://juggling-gohcho.hateblo.jp/entry/behindtheback'
    },
    thompson360: {
      title: 'Phil Thompson: 360s',
      url: 'https://www.youtube.com/watch?v=-5Os55kSBLo'
    },
    duinkerPenguin: {
      title: 'Niels Duinker: Penguin',
      url: 'https://www.youtube.com/watch?v=ZmFyssFh9uA'
    },
    limaNeck: {
      title: 'José Lima: behind the neck',
      url: 'https://www.youtube.com/watch?v=Qd3--F_noVQ'
    },
    taylorRR: {
      title: 'Taylor Tries: Rubensteins Revenge tutorial',
      url: 'https://www.youtube.com/watch?v=7no_Ah8RR4s'
    }
  },
  skills: [
    {
      id: 'one-ball',
      name: 'One ball, hand to hand',
      track: 'cross',
      stage: 0,
      what: 'Throw one ball from hand to hand in an even arc, a little above your head.',
      steps: [
        'Take beanbags. They stay where they drop.',
        'Throw from one hand to the other, just above head height.',
        'Do the same back, until both hands throw alike.'
      ],
      wrong: [
        [
          'The weak hand throws anywhere',
          'Give it more turns than the strong one. Everything later needs both.'
        ]
      ],
      needs: {},
      levels: [['ladder', 'Step 1']],
      tutorial: lib('3balltricks/Cascade', 'Three Ball Cascade')
    },
    {
      id: 'exchange',
      name: 'Two-ball exchange',
      track: 'cross',
      stage: 0,
      what: 'One ball in each hand. Throw the second when the first is at its highest.',
      steps: [
        'Throw the first ball across.',
        'At its highest point, throw the second one underneath it.',
        'Catch, catch. Then start with the other hand.'
      ],
      wrong: [
        [
          'You hand the second ball straight across',
          'Both balls go up in an arc. Never pass sideways here.'
        ]
      ],
      needs: { 'one-ball': 'ladder' },
      levels: [['ladder', 'Step 2']],
      tutorial: lib('3balltricks/Cascade', 'Three Ball Cascade')
    },
    {
      id: 'flash',
      name: 'Three-ball flash',
      track: 'cross',
      stage: 0,
      what: 'Three throws, three catches, stop.',
      steps: [
        'Two balls in the strong hand, one in the other.',
        'Throw, throw, throw: each when the one before is at its highest.',
        'Catch all three and stop.'
      ],
      wrong: [
        [
          'The third ball stays in your hand',
          'Say the throws aloud: one, two, three. Catching comes later.'
        ]
      ],
      needs: { exchange: 'ladder' },
      levels: [['ladder', 'Step 3']],
      tutorial: lib('3balltricks/Cascade', 'Three Ball Cascade')
    },

    {
      id: 'cascade',
      name: 'Cascade',
      ja: 'カスケード',
      track: 'cross',
      stage: 1,
      what: 'The basic pattern: every ball crosses to the other hand, one after another.',
      steps: [
        'Start like the flash, two balls in the strong hand.',
        'Each time a ball is at its highest, throw the next one under it.',
        'Go for five throws, then stop on purpose. Add a few each time.'
      ],
      wrong: [
        [
          'You drop after a few throws',
          'Stop earlier, while it is still clean, and build up from there.'
        ],
        ['The balls collide', 'Throw from the middle, catch on the outside.']
      ],
      needs: { flash: 'lib' },
      levels: [
        ['lib', 'Difficulty 2'],
        ['ladder', 'Trick 22']
      ],
      tutorial: lib('3balltricks/Cascade', 'Three Ball Cascade')
    },
    {
      id: 'two-in-one',
      name: 'Two in one hand',
      ja: '2in1ハンド',
      track: 'columns',
      stage: 1,
      what: 'Keep two balls moving in one hand, then practise with the other hand.',
      steps: [
        'Hold two balls in your right hand and throw one straight up.',
        'When it peaks, throw the second beside it and catch the first.',
        'Keep each ball in its own vertical lane, or circle them outwards.',
        'Practise with your left hand too.'
      ],
      wrong: [['The balls bump into each other', 'Give each its own vertical lane.']],
      needs: { cascade: 'own' },
      levels: [['ladder', 'Trick 19']],
      tutorial: lib('3balltricks/Columns', 'Columns')
    },
    {
      id: 'tennis',
      name: 'Juggler’s Tennis',
      ja: 'ジャグラーズテニス',
      track: 'cross',
      stage: 1,
      what: 'A cascade in which one ball always flies over the others, like a tennis match.',
      steps: [
        'From the cascade, throw one ball higher, over the one before it.',
        'Wait three or four throws, then do it from the other hand.',
        'Shorten the gap until the same ball always goes over.'
      ],
      wrong: [
        ['A different ball goes over each time', 'Use one ball in another colour and follow it.']
      ],
      needs: { cascade: 'lib', 'over-the-top': 'gohTop' },
      levels: [
        ['lib', 'Difficulty 2'],
        ['ladder', 'Trick 24']
      ],
      tutorial: lib('3balltricks/JugglersTennis', 'Juggler’s Tennis')
    },
    {
      id: 'fake-columns',
      name: 'Fake Columns',
      ja: 'フェイクコラム',
      track: 'columns',
      stage: 1,
      what: 'Two balls in one hand, while the other hand carries its ball up and down beside them.',
      steps: [
        'Two in one hand, in columns. Third ball in the other hand.',
        'As the outer ball goes up, lift your hand with it.',
        'Keep both exactly level, up and down.'
      ],
      wrong: [
        ['Hand and ball drift apart', 'Do one fake, a few normal throws, then the next fake.']
      ],
      needs: { 'two-in-one': 'lib' },
      levels: [
        ['lib', 'Difficulty 2'],
        ['ladder', 'Trick 26']
      ],
      tutorial: lib('3balltricks/FakeColumns', 'Fake Columns')
    },
    {
      id: 'yo-yo',
      name: 'Yo-Yo and Oy-Oy',
      ja: 'ヨーヨー',
      track: 'columns',
      stage: 1,
      what: 'Carry a ball above the thrown one, as if on a string. Oy-Oy: carry it below.',
      steps: [
        'With two balls, throw one straight up with your right hand and keep the other in your left.',
        'Carry the left ball above the thrown ball, keeping the same gap as both rise and fall.',
        'Add the third ball by running two vertical columns in your right hand.',
        'Follow its centre ball with the carried ball, first once, then on successive throws.',
        'For Oy-Oy, carry the left ball below the centre ball instead of above it.'
      ],
      wrong: [
        ['The string effect is gone', 'The gap changed. Match the speed of the thrown ball.']
      ],
      read: ['oyOy'],
      needs: { 'fake-columns': 'lib' },
      levels: [['lib', 'Difficulty 2']],
      tutorial: lib('3balltricks/Yo-Yo', 'Yo-Yo')
    },
    {
      id: '423',
      name: '423',
      track: 'numbers',
      stage: 1,
      what: 'One throw straight up, one across, in turn. The base of Takeouts and Burke’s Barrage.',
      steps: [
        'Start with two balls in your right hand and one in your left.',
        'Throw one right-hand ball up, as in Two in one hand.',
        'As it peaks, throw the other right-hand ball across to your left.',
        'Before that ball lands, throw the left-hand ball up and catch the incoming ball.',
        'Now throw the next left-hand ball across. Keep alternating an upward throw and a crossing throw.'
      ],
      wrong: [['You throw all of them across', 'Up, across, up, across. Say it while you throw.']],
      needs: { 'two-in-one': 'lib' },
      levels: [['lib', 'Difficulty 2']],
      tutorial: lib('3balltricks/423', '423')
    },
    {
      id: 'the-w',
      name: 'The W',
      ja: 'ザ・ダブリュー',
      track: 'numbers',
      stage: 1,
      what: 'A 423 where every ball stays in its own column and your hands move between them.',
      steps: [
        'Start with two balls in your right hand and one in your left.',
        'Throw one right-hand ball straight up on the outside.',
        'Move that hand to the centre and throw its second ball straight up.',
        'As the centre ball descends, throw the left-hand ball up outside, then catch the centre ball.',
        'Throw the centre ball again. Repeat on the other side, keeping all three balls in their columns.'
      ],
      wrong: [['The columns lean', 'Move the hands, not the balls.']],
      needs: { '423': 'lib' },
      levels: [['lib', 'Difficulty 2']],
      tutorial: lib('3balltricks/TheW', 'The W')
    },

    {
      id: 'columns',
      name: 'Columns',
      ja: 'コラム',
      track: 'columns',
      stage: 2,
      what: 'The outer two go up together, then the middle one alone.',
      steps: [
        'Two in one hand, in columns, third ball in the other hand.',
        'As you throw the outer ball, throw the third one at the same moment.',
        'A few normal throws in between at first, then every time.'
      ],
      wrong: [['The outer balls are not level', 'Throw both on the same word: now.']],
      needs: { 'two-in-one': 'lib' },
      levels: [
        ['lib', 'Difficulty 3'],
        ['ladder', 'Trick 27']
      ],
      tutorial: lib('3balltricks/Columns', 'Columns')
    },
    {
      id: 'factory',
      name: 'Factory',
      ja: 'ファクトリー',
      track: 'columns',
      stage: 2,
      what: 'One arm carries a ball over the pattern like a robot and drops it on the other side.',
      steps: [
        'Run Fake Columns and carry its held ball over the whole pattern, without letting go.',
        'Once that path is steady, release the carried ball when your hand reaches the far side.',
        'With that same hand, catch the rising centre ball from above.',
        'Return to Fake Columns, then try another cycle. Gradually join the cycles.',
        'Keep the carrying arm stiff and its movements straight for the robot effect.'
      ],
      wrong: [
        ['Drop and catch get mixed up', 'Do one round, then a few Fake Columns, then the next.']
      ],
      needs: { 'fake-columns': 'lib' },
      levels: [['lib', 'Difficulty 3']],
      tutorial: lib('3balltricks/Factory', 'Factory')
    },
    {
      id: 'rainbow-cross',
      name: 'Rainbow Cross',
      ja: 'レインボークロス',
      track: 'columns',
      stage: 2,
      what: 'Columns, but the outer two cross in wide arcs, one just under the other.',
      steps: [
        'Two balls only: throw both across at once, one slightly lower.',
        'Repeat until they never touch.',
        'Mix single crosses into normal columns.'
      ],
      wrong: [['They hit in the middle', 'Decide which hand throws under, and keep it.']],
      needs: { columns: 'lib' },
      levels: [['lib', 'Difficulty 3']],
      tutorial: lib('3balltricks/RainbowArches', 'Rainbow Cross')
    },
    {
      id: 'half-shower',
      name: 'Half-Shower',
      ja: 'ハーフシャワー',
      track: 'shower',
      stage: 2,
      what: 'One hand always throws over the top, the other always underneath.',
      steps: [
        'From the cascade, throw one over the top.',
        'Next time, two in a row from the same hand.',
        'Add one more each time, until that hand only throws over.',
        'Learn the other side too.'
      ],
      wrong: [['You fall back into tennis', 'Same hand each time, not the same ball.']],
      needs: { tennis: 'lib', cascade: 'lib' },
      levels: [
        ['lib', 'Difficulty 3'],
        ['ladder', 'Trick 23']
      ],
      tutorial: lib('3balltricks/Half-Shower', 'Half-Shower')
    },

    {
      id: 'reverse-cascade',
      name: 'Reverse Cascade',
      ja: 'リバースカスケード',
      track: 'cross',
      stage: 3,
      what: 'Every throw goes over the top: thrown outside, caught in the middle.',
      steps: [
        'From the cascade, two throws over the top: left, right. Then go back.',
        'Make it three, then four.',
        'Keep adding one until nothing else is left.'
      ],
      wrong: [['It gets wider and wider', 'Aim every throw at the middle.']],
      needs: { 'half-shower': 'lib', tennis: 'lib' },
      levels: [
        ['lib', 'Difficulty 4'],
        ['ladder', 'Trick 25']
      ],
      tutorial: lib('3balltricks/ReverseCascade', 'Reverse Cascade')
    },
    {
      id: '441',
      name: '441 (Half-Box)',
      track: 'numbers',
      stage: 3,
      what: 'Up, up, and a quick pass straight across.',
      steps: [
        'With one ball in each hand, throw the right-hand ball straight up.',
        'Pass the left-hand ball horizontally into your empty right hand.',
        'Throw that ball up too, then catch the first ball in your right hand.',
        'Pass the caught ball left and catch the second ball in your right hand. Practise both sides.',
        'Add the third ball, starting with two in your right hand and one in your left.',
        'Throw one right-hand ball up, then the left-hand ball up.',
        'Immediately pass the remaining right-hand ball into your left hand. Catch and stop.',
        'Repeat two upward throws and one pass, switching the passing hand each cycle.'
      ],
      wrong: [['The pass becomes an arc', 'Flat and short, from palm to palm.']],
      needs: { 'two-in-one': 'lib', cascade: 'own' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Half-Box(441)', '441 (Half-Box)')
    },
    {
      id: 'chops',
      name: 'Chops',
      ja: 'チョップ',
      track: 'arms',
      stage: 3,
      what: 'Swing a held ball down across your body and throw under that arm.',
      steps: [
        'From the cascade, reach your right hand under your left arm and throw its ball straight up.',
        'Move your left arm aside to let the ball rise, then return to the cascade. Practise both sides.',
        'Now exaggerate that clearing motion: raise the left hand, then carry its ball diagonally down across you.',
        'Finish that carry by throwing under the other arm to set up the next chop.',
        'Link two chops, then reduce the normal recovery throws until every throw follows a chop.'
      ],
      wrong: [
        ['The arms get in each other’s way', 'Move the free arm aside before the throw goes up.']
      ],
      needs: { cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Chops', 'Chops')
    },
    {
      id: 'crossed-arms',
      name: 'Crossed-Arm Cascade',
      ja: 'クロスアーム',
      track: 'arms',
      stage: 3,
      what: 'A normal cascade with your arms crossed all the time.',
      steps: [
        'With one ball in each hand, cross your right arm over your left.',
        'Throw from your right hand towards your left hand.',
        'As it peaks, throw the left-hand ball towards your right, then catch both. Keep your arms crossed.',
        'Practise starting with either hand, then add a third ball with two in your right hand.',
        'Make the same two throws, then throw the third ball right to left before catching in your right.',
        'Keep alternating throws. Afterwards, practise with the other arm on top.'
      ],
      wrong: [['It only works one way round', 'Swap which arm is on top and learn it again.']],
      needs: { cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/CrossedArmCascade', 'Crossed-Arm Cascade')
    },
    {
      id: 'statue',
      name: 'Statue of Liberty',
      ja: 'スタチューオブリバティ',
      track: 'shower',
      stage: 3,
      what: 'One hand high above your head drops balls, the other feeds them back up.',
      steps: [
        'Start with one ball in each hand and raise your left hand almost straight above your head.',
        'Throw the right-hand ball towards the raised hand, peaking about 15 cm above it.',
        'At that peak, drop the left-hand ball to your right and catch the first ball with your left.',
        'Catch the dropped ball with your right. Practise the exchange until it is steady.',
        'Add the third ball with two in your low right hand and one in your raised left.',
        'Throw right to left. As it peaks, drop the left ball, then throw the second right-hand ball.',
        'Keep alternating high throws from the low hand and drops from the high hand.'
      ],
      wrong: [['The high hand misses', 'Throw a bit higher, so the ball falls into it.']],
      needs: { 'half-shower': 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/StatueofLiberty', 'Statue of Liberty')
    },
    {
      id: 'crossunder',
      name: 'Crossunder',
      ja: 'クロスアンダー',
      track: 'columns',
      stage: 3,
      what: 'Columns in which the outer two are thrown with crossed arms.',
      steps: [
        'With one ball in each hand, cross your right arm over your left.',
        'Throw both balls straight up together, then uncross and catch each with the opposite hand.',
        'Practise with either arm on top, then add a third ball with two in your right hand.',
        'Throw one ball up in the centre. As it peaks, cross your arms and throw the outer two straight up.',
        'Uncross and catch the centre ball with the hand that was underneath, then catch the outer balls.',
        'Throw the centre ball again and cross the other way for the next pair. Alternate which arm is on top.'
      ],
      wrong: [
        ['The outer balls peak at different heights', 'Two balls only, until both rise alike.']
      ],
      needs: { columns: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Crossunder', 'Crossunder')
    },
    {
      id: 'takeouts',
      name: 'Takeouts',
      ja: 'テイクアウツ',
      track: 'arms',
      stage: 3,
      what: 'Your arms make big circles around the middle ball.',
      steps: [
        'With one ball in each hand, cross your right arm over your left.',
        'Throw the left ball straight up while carrying the right hand over it and back underneath your left arm.',
        'Catch the ball with the left hand that threw it. Practise both sides.',
        'Add a third ball with two in the lower left hand and one in the upper right.',
        'Throw left, orbit the right arm over and under, then throw the second left ball up. Catch and stop.',
        'That second ball is now the middle one. Before it lands, throw the ball of your lower right hand straight up.',
        'Catch the middle ball with that right hand. The left arm goes over the ball you just threw and back under.',
        'Repeat the mirrored cycle, alternating which arm makes the orbit.'
      ],
      wrong: [['There is no time for the circle', 'Throw the middle ball higher.']],
      needs: { '423': 'own', 'two-in-one': 'lib', cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Takeouts', 'Takeouts')
    },
    {
      id: 'burkes-barrage',
      name: 'Burke’s Barrage',
      ja: 'バークスバラージ',
      track: 'arms',
      stage: 3,
      what: 'Like Takeouts, but the hand circles between the two balls, fast and low.',
      steps: [
        'Run Takeouts.',
        'Carry the hand between the two middle balls, not over them.',
        'Throw slightly across your body, so it looks like Mills Mess.'
      ],
      wrong: [
        [
          'It looks like small Takeouts',
          'The path is different: through the gap, not around the outside.'
        ]
      ],
      needs: { takeouts: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib("3balltricks/Burke'sBarrage", 'Burke’s Barrage')
    },
    {
      id: 'weave',
      name: 'Weave',
      ja: 'ウィーブ',
      track: 'arms',
      stage: 3,
      what: 'A 423 in which the resting hand carries its ball through in an S.',
      steps: [
        'Hold two balls in your left hand across your body on the right, with your bent right arm above it.',
        'Throw one left-hand ball back towards your left while swinging the right hand up and over towards centre.',
        'Let the ball pass to the left of your carrying right hand, then dip that hand underneath it.',
        'Bring your right hand down to its usual cascade position, completing an S-shaped carry.',
        'Move your left hand back left, then throw its second ball across to your right.',
        'Catch the first ball a little high with your left hand, then keep raising that hand.',
        'Cross your right hand towards your left side, underneath the raised left hand.',
        'Repeat the same throws and S-shaped carry with the hands reversed.'
      ],
      wrong: [['The S is too small to see', 'Practise the arm path without juggling.']],
      needs: { '423': 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Weave', 'Weave')
    },

    {
      id: 'shower',
      name: 'Shower',
      ja: 'シャワー',
      track: 'shower',
      stage: 4,
      what: 'Balls run in a circle: one hand throws high, the other passes quickly across.',
      steps: [
        'With one ball in each hand, throw high from right to left and immediately pass the other ball right.',
        'Practise the same exchange with a later pass, just before the high ball reaches your left hand.',
        'Next, throw high, pass right, throw the passed ball high, catch left, pass right and catch left.',
        'Add the third ball with two in your right hand and one in your left.',
        'Throw both right-hand balls high in succession; as the second leaves, pass left to your empty right hand.',
        'Catch the first high ball left, throw the received ball high from your right and pass left to right again.',
        'Catch every pass right and throw it high to the left. Mirror all hands to practise the other direction.'
      ],
      wrong: [
        ['The pass turns into a throw', 'Keep it flat, like in 441.'],
        ['You run out of time', 'Throw higher.']
      ],
      needs: { 'half-shower': 'lib', '441': 'lib' },
      levels: [
        ['lib', 'Difficulty 5'],
        ['ladder', 'Trick 28']
      ],
      tutorial: lib('3balltricks/Shower', 'Shower')
    },
    {
      id: '531',
      name: '531',
      track: 'numbers',
      stage: 4,
      what: 'High, low, pass. The first of the tower patterns.',
      steps: [
        'With two balls in your right hand, throw one high across to your left, then pass the other ball left.',
        'Throw the passed ball high back to your right. Catch the first ball, pass it right and repeat.',
        'Next, start with one ball in each hand. Throw one high across, then the other low across.',
        'Time the low throw to land just before the high throw, and practise from both sides.',
        'Add the third ball with two in your right hand and one in your left.',
        'Throw high from right, low from left, then pass the remaining right-hand ball left.',
        'Throw the passed ball high and repeat the mirrored sequence: high, low, pass.'
      ],
      wrong: [
        [
          'The low throw is too high',
          'Lower than in the cascade. It has to land before the high one.'
        ]
      ],
      needs: { shower: 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('3balltricks/531', '531')
    },
    {
      id: 'snake',
      name: 'Snake',
      ja: 'スネーク',
      track: 'numbers',
      stage: 4,
      what: 'One hand throws all three in a row, then the other sends them back.',
      steps: [
        'All three balls in one hand.',
        'Throw them across one after another.',
        'The last leaves as the first is caught.',
        'Send each one back as it arrives.'
      ],
      wrong: [['Gaps between the balls', 'It is the timing of five balls. Faster and higher.']],
      needs: { shower: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Snake', 'Snake')
    },
    {
      id: 'mills-mess',
      name: 'Mills Mess',
      ja: 'ミルズメス',
      track: 'arms',
      stage: 4,
      what: 'Arms cross and uncross while the balls flow from side to side.',
      steps: [
        'With one ball, cross your right arm over your left and throw it from there towards your right side.',
        'Uncross and cross the other way, left arm on top, so your left hand catches it there. Practise both sides.',
        'With one ball in each hand, throw the first from the upper right hand as you uncross.',
        'When your arms are level, throw the left-hand ball towards the same side.',
        'Recross with your left arm on top. Catch the first ball left and the second right underneath it.',
        'Add a third ball with two in your right hand, then repeat those first two throws.',
        'Throw the last right-hand ball under your left arm before catching the second ball in your right.',
        'Repeat with the hands reversed. Learn one three-throw cycle per side before joining them.'
      ],
      wrong: [
        ['Your arms stop crossing', 'Do the arm movement without balls until it runs by itself.']
      ],
      needs: { 'reverse-cascade': 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('3balltricks/MillsMess', 'Mills Mess')
    },
    {
      id: 'windmill',
      name: 'Windmill',
      ja: 'ウィンドミル',
      track: 'arms',
      stage: 4,
      what: 'The balls travel in one circle, thrown on one side and caught on the other.',
      steps: [
        'Start with two balls in your left hand and one in your right, with your left arm crossed on top.',
        'Throw from your left hand towards centre, then uncross and throw from your right in the same direction.',
        'Cross again with your right arm on top and catch the first ball in your right hand.',
        'As the second ball falls, throw the last left-hand ball under your right arm, then catch left.',
        'Before catching the third ball, uncross and throw the next right-hand ball along the same path.',
        'Recross with your right arm still on top and catch the third ball in your right hand.',
        'Throw under your right arm with your left, then uncross to catch the right-hand throw.',
        'Keep alternating those last two throws in one direction, always crossing the same arm on top.'
      ],
      wrong: [['It turns into Mills Mess', 'Always the same direction. Never swing back.']],
      needs: { 'reverse-cascade': 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('3balltricks/Windmill', 'Windmill')
    },
    {
      id: 'flos-mess',
      name: 'Flo’s Mess',
      ja: 'フローズメス',
      track: 'arms',
      stage: 4,
      what: 'A Mills Mess with a windmill in it: one ball is carried from the middle to the outside.',
      steps: [
        'Run Mills Mess and identify the third ball in one three-throw cycle.',
        'Take a cycle whose third ball lies in your right hand and throw that ball over the top instead.',
        "With the empty right hand, catch the cycle's second ball in the middle and carry it to the outside.",
        'Throw the left-hand ball under your right arm, following the same path as the first overthrow.',
        'Throw the ball held in your right hand over the top, completing over, under, over.',
        'Practise the opposite side, then join the cycles. Keep each ball in the same role as the hands reverse.'
      ],
      wrong: [['You lose the order', 'Over, under, over. Then change sides.']],
      needs: { 'mills-mess': 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib("3balltricks/Flo'sMess", 'Flo’s Mess')
    },
    {
      id: 'boston-shuffle',
      name: 'Boston Shuffle',
      ja: 'ボストンシャッフル',
      track: 'shower',
      stage: 4,
      what: 'Slam throws: push a ball down through the pattern, from left and right in turn.',
      steps: [
        'With one ball in each hand, throw the left-hand ball across as in a cascade.',
        'Raise your right hand over it and slam its held ball down towards your left hand.',
        'Catch the slam with your left, then catch the first ball from above with your right. Practise both sides.',
        'In a cascade, slam right while throwing left over the pattern to clear space for the slam.',
        'After that slam, make one normal throw with your right, then slam with your left.',
        'Return to the cascade, then build longer alternating runs. The same ball should always make the slams.'
      ],
      wrong: [
        ['The slam hits the other ball', 'Wait until it has passed, then go down behind it.']
      ],
      needs: { cascade: 'lib', shower: 'own' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('3balltricks/BostonShuffle', 'Boston Shuffle')
    },

    {
      id: 'box',
      name: 'Box',
      ja: 'ボックス',
      track: 'shower',
      stage: 5,
      what: 'One ball up on the left, one up on the right, one passed straight across below.',
      steps: [
        'With one ball in each hand, throw right straight up while passing the left ball horizontally right.',
        'As the high ball falls, pass the held ball back left and catch the high ball right.',
        'Practise from both sides, then join the two-ball exchanges.',
        'Add a third ball with two in your right hand and one in your left. Throw one right-hand ball straight up.',
        'Just before it lands, throw the left ball up while passing your remaining right ball left.',
        'Catch the first ball right. Before the next catch, throw right up and pass the left-held ball back right.',
        'Keep alternating the vertical throw and the simultaneous pass beneath it.'
      ],
      wrong: [
        [
          'Throw and pass come one after the other',
          'They have to leave together. Go back to two balls.'
        ]
      ],
      needs: { '441': 'lib', shower: 'lib' },
      levels: [
        ['lib', 'Difficulty 6'],
        ['ladder', 'Trick 29']
      ],
      tutorial: lib('3balltricks/Box', 'Box')
    },
    {
      id: 'shuffle',
      name: 'Shuffle',
      ja: 'シャッフル',
      track: 'shower',
      stage: 5,
      what: 'A shower whose pass goes down through the middle instead of underneath.',
      steps: [
        'With one ball in each hand, throw the left ball across towards your right.',
        'Bring your right hand down over it, slamming the held ball down to your left.',
        'Catch the slam left and the first ball from above with your right. Practise until it is steady.',
        'Start with two balls in your left hand and one in your right.',
        'Throw one left-hand ball across. As it peaks, throw the second along the same path.',
        'Immediately slam the right-hand ball down to your left, then catch the first high ball right.',
        'Continue the left-hand throws and right-hand slams. Add one cycle at a time, then practise the other side.'
      ],
      wrong: [['The slam feels weak', 'Raise the hand higher before you push down.']],
      needs: { shower: 'lib', box: 'lib' },
      levels: [['lib', 'Difficulty 7']],
      tutorial: lib('3balltricks/Shuffle', 'Shuffle')
    },
    {
      id: 'rubensteins-revenge',
      name: 'Rubenstein’s Revenge',
      ja: 'ルーベンシュタインズリベンジ',
      track: 'arms',
      stage: 5,
      what: 'Mills Mess with a full circle of the arms after every third throw.',
      steps: [
        'With one ball in each hand, cross your left arm above your right.',
        'Raise your left hand out to your left as your right hand circles down to your right.',
        'Continue the circle, lowering your left hand under your right to recross with your right arm on top.',
        'Throw the left-hand ball back across your body from underneath, as in Mills Mess.',
        'Keep the right arm circling and throw its ball behind the first, again as in Mills Mess.',
        'Catch the first ball from above with your right, then catch the second with your left.',
        'Finish with your right arm on top. Practise the whole flourish from both sides.',
        'Add a third ball with two in your lower right hand and one in your upper left. Throw one right ball high up.',
        'With the remaining balls, circle as in steps 2–3, starting right below and finishing with right above.',
        'Throw the left-hand ball across, then catch the high vertical ball with that now empty left hand.',
        'Throw the right-hand ball behind the first flourish throw.',
        'Claw catch the first flourish throw with your right hand.',
        'Cross your left hand underneath and throw the high ball up again, freeing that hand for the second catch.',
        'Repeat the flourish with the hands reversed. The same ball keeps making the higher vertical throws.'
      ],
      wrong: [['No time for the circle', 'Only that one throw goes higher.']],
      phases: [
        { text: 'Learn the circular carry with two balls.', through: 3 },
        { text: 'Add the two throws and the claw catch.', through: 7 },
        { text: 'Add the higher vertical ball.', through: 10 },
        { text: 'Catch, rethrow and repeat on the other side.', through: 14 }
      ],
      read: ['taylorRR'],
      needs: { 'mills-mess': 'lib' },
      levels: [['lib', 'Difficulty 6']],
      tutorial: lib("3balltricks/Rubenstein'sRevenge", 'Rubenstein’s Revenge')
    },
    {
      id: 'boston-mess',
      name: 'Boston Mess',
      ja: 'ボストンメス',
      track: 'arms',
      stage: 5,
      what: 'Mills Mess arms, but every ball stays in its own column.',
      steps: [
        'Run The W. When your right hand catches the centre ball, keep the right outer ball in the air.',
        'Throw the left outer ball up, then cross your left hand under your right to catch the right outer ball.',
        'Throw the centre ball from your right hand, then catch the left outer ball with that hand.',
        'As the centre ball falls, throw the outer ball from your lower left hand and catch the centre ball there.',
        "Throw the right hand's outer ball up, uncross and catch the other outer ball with your right.",
        'Throw the centre ball from your left, then catch the remaining outer ball with your left.',
        'Repeat the mirrored cycle, crossing with the other arm on top. Every ball stays in its own column.'
      ],
      wrong: [['The balls start to travel', 'Straight up only. Your hands do all the moving.']],
      needs: { 'mills-mess': 'lib', 'the-w': 'lib' },
      levels: [['lib', 'Difficulty 6']],
      tutorial: lib('3balltricks/BostonMess', 'Boston Mess')
    },
    {
      id: 'backcrosses',
      name: 'Backcrosses',
      ja: 'バッククロス',
      track: 'cross',
      stage: 5,
      what: 'A cascade thrown behind your back, over the shoulder, caught in front.',
      steps: [
        'With one ball, reach your right arm behind your back and throw over your left shoulder to your left hand.',
        'Practise both sides, then hold one ball in each hand.',
        'Throw a normal cascade from your left, then quickly throw behind your back with your right. Catch both.',
        'Try one behind-the-back throw in the cascade, then return to normal throws. Practise both sides.',
        'Build to repeated backcrosses on one side, like a half-shower, then practise the other side.',
        'Join two or three backcrosses from alternating hands, then build longer runs. Take breaks for your shoulders.'
      ],
      wrong: [
        [
          'You turn round to look',
          'Look forward and up. The ball comes into view over your shoulder.'
        ],
        ['It takes weeks', 'That is normal. A month or more.']
      ],
      needs: { cascade: 'lib', 'behind-the-back': 'gohBack' },
      levels: [
        ['lib', 'Difficulty 7'],
        ['ladder', 'Trick 30']
      ],
      tutorial: lib('3balltricks/Backcrosses', 'Backcrosses')
    },
    {
      id: 'fountain',
      name: 'Four-ball Fountain',
      ja: 'ファウンテン',
      track: 'more',
      stage: 5,
      what: 'Two balls in each hand, never crossing.',
      steps: [
        'Get two balls in one hand steady on both sides.',
        'With two balls in your right hand and one in your left, throw one right, one left and one right.',
        'Keep all three throws on their own sides, then catch them. Practise starting with either hand.',
        'With two balls in each hand, throw right, left, right, left, then catch all four.',
        'Keep an even alternating rhythm. Each hand catches only its own two balls.',
        'Add one or two throws at a time once the four-throw start is steady.'
      ],
      wrong: [
        ['Balls cross to the other side', 'Throw from the middle and let them fall outside.'],
        ['One hand is late', 'Train that hand alone with two balls.']
      ],
      needs: { 'two-in-one': 'lib', '441': 'lib' },
      levels: [
        ['lib', 'Difficulty 7'],
        ['ladder', 'Trick 31']
      ],
      tutorial: lib('4balltricks/Fountain', 'Four Ball Fountain')
    },
    {
      id: 'sync-fountain',
      name: 'Sync Fountain',
      ja: 'シンクロファウンテン',
      track: 'more',
      stage: 5,
      what: 'The four-ball fountain with both hands throwing at the same moment.',
      steps: [
        'Throw one from each hand together.',
        'When they peak, throw the other pair on the same path.',
        'Catch, stop, then add a third and a fourth pair.'
      ],
      wrong: [['The pairs are uneven', 'Two throws only, until both rise to the same height.']],
      needs: { fountain: 'lib' },
      levels: [
        ['lib', 'Difficulty 7'],
        ['ladder', 'Trick 32']
      ],
      tutorial: lib('4balltricks/SynchFountain', 'Synchronous Fountain')
    },
    {
      id: 'reverse-fountain',
      name: 'Reverse Fountain',
      ja: 'リバースファウンテン',
      track: 'more',
      stage: 5,
      what: 'Four balls circling the other way, thrown outside and caught in the middle.',
      steps: [
        'Practise two in one hand with both hands, throwing from the outside and catching near the centre.',
        'With two balls in each hand, throw one right, then one left, keeping each ball on its own side.',
        'As the first peaks, throw the next right-hand ball, then the next left-hand ball. Catch all four.',
        'Once those four throws are accurate, add more in the same alternating rhythm.'
      ],
      wrong: [['Left and right collide in the middle', 'Aim each side just short of the centre.']],
      needs: { fountain: 'lib' },
      levels: [['lib', 'Difficulty 7']],
      tutorial: lib('4balltricks/ReverseFountain', 'Reverse Fountain')
    },
    {
      id: '552',
      name: '552',
      track: 'numbers',
      stage: 5,
      what: 'Four balls: each hand throws two across in a row. Exercise for five balls.',
      steps: [
        'With two balls in your right hand and one in your left, throw the left ball high across.',
        'Make two successive right-hand throws across, freeing your right hand to catch the first ball.',
        'Catch the two throws with your left. Practise the drill on both sides.',
        'Now start with two balls in each hand. Throw left, then twice from your right, as in the drill.',
        'Before the first right-hand throw lands left, throw the ball already in your left hand across.',
        'Throw the next ball back from your left after catching it, clearing space for the second incoming ball.',
        'Keep sending pairs of throws from alternate hands at five-ball height.'
      ],
      wrong: [['The two throws bunch up', 'Same height, same path, one clear beat apart.']],
      needs: { snake: 'lib', cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('4balltricks/552', '552')
    },
    {
      id: '5551',
      name: '5551',
      track: 'numbers',
      stage: 5,
      what: 'Four balls: three high throws, one quick pass. As fast as five balls.',
      steps: [
        'Start with two balls in each hand.',
        'Make three high crossing throws: right, left, right.',
        'As the first ball reaches your left, pass the remaining left-hand ball horizontally right, then catch left.',
        'Throw the passed ball high to start the next cycle. Practise the opposite direction too.'
      ],
      wrong: [['The pass comes late', 'It leaves just before you catch the first ball.']],
      needs: { shower: 'lib', cascade: 'lib', '552': 'own' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('4balltricks/5551', '5551')
    },
    {
      id: '534',
      name: '534',
      track: 'numbers',
      stage: 5,
      what: 'Four balls: high across, low across, straight up.',
      steps: [
        'Start with two balls in your right hand and one in your left.',
        'Throw high across from your right, then low across from your left, as in 531.',
        'Throw the remaining right-hand ball straight up before catching the low throw in your right.',
        'Catch the high throw left, then the vertical throw right. The low throw must land before the high one.',
        'Add a fourth ball with two in each hand and make those same first three throws.',
        'Before catching the first high throw left, throw the remaining left-hand ball high across.',
        'Repeat high, low, up with the hands reversed.'
      ],
      wrong: [['High and low arrive together', 'Exaggerate the difference in height.']],
      needs: { '531': 'lib', fountain: 'lib' },
      levels: [['lib', 'Difficulty 7']],
      tutorial: lib('4balltricks/534', '534')
    },
    {
      id: 'four-shower',
      name: 'Four-ball Shower',
      track: 'shower',
      stage: 5,
      what: 'The shower with four balls: higher and faster.',
      steps: [
        'Start with two balls in your right hand and one in your left.',
        'Throw one right-hand ball high across, at least 30 cm above your head.',
        'Quickly throw the second right-hand ball high while passing the left-hand ball horizontally right.',
        'As the first ball reaches your left, throw the passed ball high across, then catch all three.',
        'Add a fourth ball, with two in each hand, and repeat those first two high throws and the first pass.',
        'Pair the third high throw with another pass from your left, clearing space to catch the first ball.',
        'Continue the high right-hand throws with left-to-right passes before each left-hand catch.'
      ],
      wrong: [['The circle collapses', 'All high throws on exactly the same path.']],
      needs: { shower: 'lib' },
      levels: [['lib', 'Difficulty 7']],
      tutorial: lib('4balltricks/FourBallShower', 'Four Ball Shower')
    },

    {
      id: 'four-mills-mess',
      name: 'Four-ball Mills Mess',
      track: 'arms',
      stage: 6,
      what: 'Mills Mess on a fountain: four balls that never change hands.',
      steps: [
        'With three balls, hold two in your right hand and one in your left. Cross your right arm on top.',
        'Throw a right ball toward your left side as you uncross your arms.',
        'With your arms open, throw the left ball in the same direction.',
        'Recross with your left arm on top. Throw the last right ball under it, then catch the first with your right.',
        'Catch the second with your left and the third with your right. Practise this drill from both sides.',
        'Add the fourth ball: start with two in each hand and repeat those first three throws.',
        'Before your left catches the second ball, throw its spare ball back the other way, over the airborne balls.',
        'Catch the second ball with your left as you uncross your arms.',
        'Before catching the third with your right, throw its held ball in the same direction as the fourth.',
        'Catch the third with your right and recross with your right arm on top.',
        'Before catching the fourth with your left, throw its held ball under your right arm in that same direction.',
        'Throw from your top right hand back the other way, freeing it to catch the fifth throw.',
        'Uncross for the next left throw, then recross with your left on top for the next right underarm throw.',
        'Repeat three throws toward each side. Every ball returns to the hand that threw it.'
      ],
      wrong: [
        ['You catch with the wrong hand', 'Each ball returns to the hand that threw it.'],
        [
          'Runs fall apart',
          'Practise the three-, four-, five- and six-throw drills from both sides before extending them.'
        ]
      ],
      phases: [
        { text: 'Learn the three-ball drill from both sides.', through: 5 },
        { text: 'Add the fourth ball and reverse its direction.', through: 8 },
        { text: 'Finish the three throws toward the other side.', through: 11 },
        { text: 'Reverse again and continue without switching hands.', through: 14 }
      ],
      needs: { 'mills-mess': 'lib', 'reverse-fountain': 'lib' },
      levels: [['lib', 'Difficulty 8']],
      tutorial: lib('4balltricks/FourBallMillsMess', 'Four Ball Mills Mess')
    },
    {
      id: 'sprung-cascade',
      name: 'Sprung Cascade',
      track: 'more',
      stage: 6,
      what: 'A high three-ball cascade, with a fourth ball passed below on every throw.',
      steps: [
        'In a three-ball Box, replace one right-hand vertical throw with a high crossing throw.',
        'Throw a high cross from your left while passing your remaining right ball to your left.',
        'Before the first cross reaches your left, pass the held ball back to your right, then catch the cross.',
        'As the second cross falls, resume the Box with a left vertical throw and a right-to-left pass.',
        'Catch the second cross with your right. Practise until smooth, then start with two balls in each hand.',
        'Throw one high cross from your right, then one from your left.',
        'As the first cross approaches your left, throw high from your right and pass the left ball to your right.',
        'Catch with your left. As the second cross nears your right, throw high from your left and pass right to left.',
        'Catch with your right, then collect all four. Practise one throw/pass pair before chaining two.',
        'Continue those pairs, passing from the hand about to catch the incoming cross.'
      ],
      wrong: [['Pass and throw come apart', 'They leave at the same moment, as in the Box.']],
      phases: [
        { text: 'Turn two Box throws into high crossing throws.', through: 4 },
        { text: 'Start the four-ball version.', through: 6 },
        { text: 'Pair each high throw with the opposite-hand pass.', through: 8 },
        { text: 'Practise the catch, then continue the pairs.', through: 10 }
      ],
      needs: { box: 'lib', '5551': 'lib' },
      levels: [['lib', 'Difficulty 8']],
      tutorial: lib('4balltricks/SprungCascade', 'Sprung Cascade')
    },
    {
      id: 'inverted-shower',
      name: 'Inverted Shower',
      track: 'shower',
      stage: 6,
      what: 'One hand carries balls over the top and drops them, the other feeds from below.',
      steps: [
        'Run the cascade, then carry a right-hand ball up and over your left hand.',
        'Throw the left-hand ball under your raised right arm.',
        'Drop the carried ball towards your left hand and catch it there.',
        'Catch the underarm throw from above with your right hand, then return to the cascade.',
        'Practise that entry, then carry the next ball immediately after the claw catch instead of returning.',
        'Keep your right hand carrying and dropping while your left feeds from underneath. Add one cycle at a time.'
      ],
      wrong: [
        ['It gets too fast', 'Return to the cascade after each round, and chain them slowly.']
      ],
      needs: { factory: 'lib' },
      levels: [['lib', 'Difficulty 8']],
      tutorial: lib('3balltricks/InvertedShower', 'Inverted Shower')
    },
    {
      id: 'five-cascade',
      name: 'Five-ball Cascade',
      track: 'more',
      stage: 6,
      what: 'The cascade with five balls. Months of practice, sometimes years.',
      steps: [
        'Practise 552 for accurate throws at five-ball height, then 5551 for the alternating speed.',
        'With four balls, practise 55550: four high crossing throws from alternate hands, then one empty beat.',
        'Keep that missing fifth throw in the rhythm. Do not turn it into a pass or rush past the gap.',
        'For five balls, start with three in your right hand and two in your left.',
        'Make three high crossing throws, alternating right, left, right.',
        'Before the first ball lands left, throw the next left ball. Do the same from your right before its catch.',
        'Catch all five and stop. Once the flash is controlled, add more alternating throws.'
      ],
      wrong: [
        [
          'The throws are all different',
          'Go back to 552 and 5551 at the same height until they are even.'
        ]
      ],
      read: ['fivePrep'],
      needs: { '5551': 'lib', '552': 'lib', cascade: 'lib' },
      levels: [
        ['lib', 'Difficulty 9'],
        ['ladder', 'Trick 34']
      ],
      tutorial: lib('5balltricks/FiveBallCascade', 'Five Ball Cascade')
    },
    {
      id: 'five-half-shower',
      name: 'Five-ball Half-Shower',
      track: 'more',
      stage: 6,
      what: 'Five balls: one hand throws over, the other under.',
      steps: [
        'With two balls in each hand, practise four-ball half-shower pairs: one high cross and one low cross together.',
        'For five balls, start with a steady five-ball cascade.',
        'Make one high overthrow from your right over all the other balls, then return to the cascade.',
        'Add more successive overthrows from that same hand, keeping the left-hand throws underneath.',
        'Lower the left-hand arc as the pattern becomes steady. Practise the other direction too.'
      ],
      wrong: [
        [
          'The two arcs merge',
          'Keep the low arc clearly below the upper arc. Adjust both heights until the throws stop colliding.'
        ]
      ],
      read: ['fourHalf'],
      needs: { 'five-cascade': 'lib', 'half-shower': 'own' },
      levels: [['lib', 'Difficulty 9']],
      tutorial: lib('5balltricks/FiveBallHalf-Shower', 'Five Ball Half-Shower')
    },
    {
      id: 'five-reverse',
      name: 'Five-ball Reverse Cascade',
      track: 'cross',
      stage: 6,
      what: 'Five balls, all thrown from the outside to the middle.',
      steps: [
        'Get a steady five-ball cascade.',
        'Switch to throws over the top, as you did with three.',
        'Get used to the change before you run it.'
      ],
      wrong: [['It feels wrong at once', 'Normal. The change is the hard part, not the pattern.']],
      needs: { 'five-cascade': 'lib', 'reverse-cascade': 'own' },
      levels: [['lib', 'Difficulty 9']],
      tutorial: lib('5balltricks/FiveBallReverseCascade', 'Five Ball Reverse Cascade')
    },
    {
      id: 'five-shower',
      name: 'Five-ball Shower',
      track: 'shower',
      stage: 6,
      what: 'The shower with five balls, very high and very fast.',
      steps: [
        'Practise the four-ball shower higher than usual until its high throws are consistent.',
        'Start with three balls in your right hand and two in your left.',
        'Make two very high crossing throws from your right hand.',
        'Make two more right-hand throws, each paired with a horizontal pass from your left.',
        'Time the last pass just before the first high ball reaches your left hand.',
        'Catch the descending balls and pass them right to finish with three in your right hand and two in your left.',
        'Once this start is steady, add more high throws paired with left-to-right passes.'
      ],
      wrong: [['You cannot keep up', 'Throw higher. Height is time.']],
      needs: { 'four-shower': 'lib' },
      levels: [['lib', 'Difficulty 9']],
      tutorial: lib('5balltricks/FiveBallShower', 'Five Ball Shower')
    },
    {
      id: 'six-fountain',
      name: 'Six-ball Fountain',
      track: 'more',
      stage: 6,
      what: 'Three balls in each hand, never crossing.',
      steps: [
        'First practise three balls in one hand, circling outwards, for 15 to 20 catches with either hand.',
        'Start with three balls in each hand. Throw from alternate hands, keeping each ball on its own side.',
        'Throw each ball once and catch all six. Practise this flash until it feels balanced.',
        'Add more throws, stopping to collect all six when the pattern begins to lose its shape.',
        'If the left and right balls start crossing, end the run and work on keeping the two sides separate.'
      ],
      wrong: [['The sides mix', 'Throw from the middle outwards, both hands at the same height.']],
      read: ['threeOne'],
      needs: { fountain: 'lib', 'three-in-one': 'lib' },
      levels: [['lib', 'Difficulty 9']],
      tutorial: lib('6balltricks/SixBallFountain', 'Six Ball Fountain')
    },
    ...jugglingTest
  ]
};
