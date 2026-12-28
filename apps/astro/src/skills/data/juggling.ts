import type { Hobby, Tutorial } from './types';

const lib = (path: string, title: string): Tutorial => ({
  url: `https://libraryofjuggling.com/Tricks/${path}.html`,
  by: 'Library of Juggling, with animations',
  title
});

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
    { id: 'more', name: 'More balls' }
  ],
  stages: [
    { name: 'First throws', basis: 'SkillAddicts, first four steps' },
    { name: 'Three balls', basis: 'Library of Juggling, difficulty 2' },
    { name: 'First tricks', basis: 'Library of Juggling, difficulty 3' },
    { name: 'Variations', basis: 'Library of Juggling, difficulty 4' },
    { name: 'Big patterns', basis: 'Library of Juggling, difficulty 5' },
    { name: 'Advanced', basis: 'Library of Juggling, difficulty 6 and 7' },
    { name: 'Pro', basis: 'Library of Juggling, difficulty 8 and 9' }
  ],
  sources: {
    lib: {
      title: 'Library of Juggling: tricks by difficulty',
      url: 'https://libraryofjuggling.com/TricksByDifficulty.html'
    },
    ladder: {
      title: 'SkillAddicts: juggling from 1 to 5 balls',
      url: 'https://skilladdicts.com/learning-how-to-juggle/'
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
      track: 'columns',
      stage: 1,
      what: 'Two balls in one hand. Library of Juggling asks for it before ten other patterns.',
      steps: [
        'Two balls in one hand. Throw one straight up.',
        'When it is at its highest, throw the other one beside it.',
        'Keep the two in their own lanes, or let them circle outwards.',
        'Do it with both hands.'
      ],
      wrong: [['The balls bump into each other', 'Give each its own vertical lane.']],
      needs: { cascade: 'own' },
      levels: [['ladder', 'Trick 19']],
      tutorial: lib('3balltricks/Columns', 'Columns')
    },
    {
      id: 'tennis',
      name: 'Juggler’s Tennis',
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
      needs: { cascade: 'lib' },
      levels: [
        ['lib', 'Difficulty 2'],
        ['ladder', 'Trick 24']
      ],
      tutorial: lib('3balltricks/JugglersTennis', 'Juggler’s Tennis')
    },
    {
      id: 'fake-columns',
      name: 'Fake Columns',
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
      track: 'columns',
      stage: 1,
      what: 'Carry a ball above the thrown one, as if on a string. Oy-Oy: carry it below.',
      steps: [
        'Start with two balls and practise only the carry.',
        'Keep the same gap between carried and thrown ball all the way.',
        'Bring it into the columns, one at a time.',
        'Then carry from below instead: Oy-Oy.'
      ],
      wrong: [
        ['The string effect is gone', 'The gap changed. Match the speed of the thrown ball.']
      ],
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
        'Two balls in the strong hand, one in the other.',
        'Throw one straight up, then one across.',
        'As that one arrives, the other hand throws its ball straight up.',
        'Practise from both sides, then join them.'
      ],
      wrong: [['You throw all of them across', 'Up, across, up, across. Say it while you throw.']],
      needs: { 'two-in-one': 'lib' },
      levels: [['lib', 'Difficulty 2']],
      tutorial: lib('3balltricks/423', '423')
    },
    {
      id: 'the-w',
      name: 'The W',
      track: 'numbers',
      stage: 1,
      what: 'A 423 where every ball stays in its own column and your hands move between them.',
      steps: [
        'Throw one straight up on the outside.',
        'Move that hand to the middle and throw the next straight up.',
        'The other hand throws outside, then catches the middle one.'
      ],
      wrong: [['The columns lean', 'Move the hands, not the balls.']],
      needs: { '423': 'lib' },
      levels: [['lib', 'Difficulty 2']],
      tutorial: lib('3balltricks/TheW', 'The W')
    },

    {
      id: 'columns',
      name: 'Columns',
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
      track: 'columns',
      stage: 2,
      what: 'One arm carries a ball over the pattern like a robot and drops it on the other side.',
      steps: [
        'From Fake Columns, carry the ball up and over the other one.',
        'Let it drop on the far side.',
        'Catch the middle ball from above with that hand.',
        'Move stiffly, in straight lines. That sells it.'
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
        'Two balls, one in each hand. Throw one straight up.',
        'Pass the other sideways into the empty hand.',
        'Throw that one up too, catch the first and pass it back.',
        'Add the third ball from the cascade.'
      ],
      wrong: [['The pass becomes an arc', 'Flat and short, from palm to palm.']],
      needs: { 'two-in-one': 'lib', cascade: 'own' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Half-Box(441)', '441 (Half-Box)')
    },
    {
      id: 'chops',
      name: 'Chops',
      track: 'arms',
      stage: 3,
      what: 'Swing a held ball down across your body and throw under that arm.',
      steps: [
        'From the cascade, throw one ball up from under your other arm.',
        'Lift the other hand and bring it down diagonally: the chop.',
        'Let that chop end in the next throw under the arm.'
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
      track: 'arms',
      stage: 3,
      what: 'A normal cascade with your arms crossed all the time.',
      steps: [
        'Cross the strong arm over, one ball in each hand.',
        'Throw, and at the highest point throw the other.',
        'Make it three throws with three balls, then keep going.'
      ],
      wrong: [['It only works one way round', 'Swap which arm is on top and learn it again.']],
      needs: { cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/CrossedArmCascade', 'Crossed-Arm Cascade')
    },
    {
      id: 'statue',
      name: 'Statue of Liberty',
      track: 'shower',
      stage: 3,
      what: 'One hand high above your head drops balls, the other feeds them back up.',
      steps: [
        'Raise the weak arm almost straight.',
        'Throw a ball up to it, about 15 cm above that hand.',
        'As it peaks, drop the ball from the high hand.',
        'Add the third ball once two run smoothly.'
      ],
      wrong: [['The high hand misses', 'Throw a bit higher, so the ball falls into it.']],
      needs: { 'half-shower': 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/StatueofLiberty', 'Statue of Liberty')
    },
    {
      id: 'crossunder',
      name: 'Crossunder',
      track: 'columns',
      stage: 3,
      what: 'Columns in which the outer two are thrown with crossed arms.',
      steps: [
        'Two balls: cross your arms, throw both straight up, uncross and catch.',
        'Do it with either arm on top.',
        'Add the middle ball: throw it, cross, throw two, uncross.',
        'Catch the middle one with the hand that was below.'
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
      track: 'arms',
      stage: 3,
      what: 'Your arms make big circles around the middle ball.',
      steps: [
        'Two balls, arms crossed. Throw one straight up with the lower hand.',
        'Take the upper arm over the ball and back under.',
        'Add the third ball and do one circle per side.',
        'Then chain left and right.'
      ],
      wrong: [['There is no time for the circle', 'Throw the middle ball higher.']],
      needs: { '423': 'own', cascade: 'lib' },
      levels: [['lib', 'Difficulty 4']],
      tutorial: lib('3balltricks/Takeouts', 'Takeouts')
    },
    {
      id: 'burkes-barrage',
      name: 'Burke’s Barrage',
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
      track: 'arms',
      stage: 3,
      what: 'A 423 in which the resting hand carries its ball through in an S.',
      steps: [
        'Two balls in the weak hand, held across your body.',
        'Throw one back, and swing the other hand up and over behind it.',
        'Dip under that ball and swing down again: an S.',
        'Practise on both sides, then join them.'
      ],
      wrong: [['The S is too small to see', 'Practise the arm path without juggling.']],
      needs: { '423': 'lib', 'burkes-barrage': 'lib' },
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
        'One ball in each hand. Throw high and pass the other across at once.',
        'Then wait with the pass until the high ball is about to land.',
        'Throw, pass, throw, catch, pass, catch.',
        'Add the third ball, two in the throwing hand.'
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
        'Two balls: one high across, then the pass. Repeat.',
        'Two balls: one high, one low. The low one lands first.',
        'Put both together with the third ball.'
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
      track: 'arms',
      stage: 4,
      what: 'Arms cross and uncross while the balls flow from side to side.',
      steps: [
        'One ball: throw with the crossed arm on top, uncross, cross the other way, catch.',
        'Second ball: throw it as your arms are level, and catch it under the other arm.',
        'Both together, in the same direction.',
        'Add the third, thrown under the arm. Then the other side.'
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
      track: 'arms',
      stage: 4,
      what: 'The balls travel in one circle, thrown on one side and caught on the other.',
      steps: [
        'Arms crossed, weak hand on top with two balls.',
        'Throw to the middle, uncross, throw from the other hand the same way.',
        'Cross again, throw the last under your arm.',
        'Once three throws run, add two more.'
      ],
      wrong: [['It turns into Mills Mess', 'Always the same direction. Never swing back.']],
      needs: { 'reverse-cascade': 'lib', 'mills-mess': 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib('3balltricks/Windmill', 'Windmill')
    },
    {
      id: 'flos-mess',
      name: 'Flo’s Mess',
      track: 'arms',
      stage: 4,
      what: 'A Mills Mess with a windmill in it: one ball is carried from the middle to the outside.',
      steps: [
        'From Mills Mess, throw the last ball of a round over the top.',
        'Grab the middle ball with that hand, and throw the other under that arm.',
        'Send the grabbed ball over the top.',
        'Do it on both sides, then join them.'
      ],
      wrong: [['You lose the order', 'Over, under, over. Then change sides.']],
      needs: { 'mills-mess': 'lib' },
      levels: [['lib', 'Difficulty 5']],
      tutorial: lib("3balltricks/Flo'sMess", 'Flo’s Mess')
    },
    {
      id: 'boston-shuffle',
      name: 'Boston Shuffle',
      track: 'shower',
      stage: 4,
      what: 'Slam throws: push a ball down through the pattern, from left and right in turn.',
      steps: [
        'One ball in each hand. Throw one across.',
        'Raise the other hand over it and throw its ball down to the first hand.',
        'Catch the falling ball from above.',
        'One slam in the cascade, then one from each side.'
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
      track: 'shower',
      stage: 5,
      what: 'One ball up on the left, one up on the right, one passed straight across below.',
      steps: [
        'Two balls: one up, the other passed across at the same moment.',
        'As the first falls, pass back and catch it.',
        'Learn it starting from each side.',
        'Third ball: throw up on the other side together with the pass back.'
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
      track: 'shower',
      stage: 5,
      what: 'A shower whose pass goes down through the middle instead of underneath.',
      steps: [
        'Practise the slam with two balls.',
        'One slam: throw across, hand comes down on top, catch.',
        'Three balls, one slam, stop.',
        'Then keep the same direction.'
      ],
      wrong: [['The slam feels weak', 'Raise the hand higher before you push down.']],
      needs: { shower: 'lib', box: 'lib' },
      levels: [['lib', 'Difficulty 7']],
      tutorial: lib('3balltricks/Shuffle', 'Shuffle')
    },
    {
      id: 'rubensteins-revenge',
      name: 'Rubenstein’s Revenge',
      track: 'arms',
      stage: 5,
      what: 'Mills Mess with a full circle of the arms after every third throw.',
      steps: [
        'Two balls: uncross and trace a circle with both hands.',
        'Throw both back as in Mills Mess, one behind the other.',
        'Catch the first from above.',
        'In the full pattern, throw the third ball higher to make time.'
      ],
      wrong: [['No time for the circle', 'Only that one throw goes higher.']],
      needs: { 'mills-mess': 'lib' },
      levels: [['lib', 'Difficulty 6']],
      tutorial: lib("3balltricks/Rubenstein'sRevenge", 'Rubenstein’s Revenge')
    },
    {
      id: 'boston-mess',
      name: 'Boston Mess',
      track: 'arms',
      stage: 5,
      what: 'Mills Mess arms, but every ball stays in its own column.',
      steps: [
        'Run The W.',
        'After an outside throw, cross that hand under the other one.',
        'Now the hands have swapped columns. Go on like that.',
        'Cross back on the other side.'
      ],
      wrong: [['The balls start to travel', 'Straight up only. Your hands do all the moving.']],
      needs: { 'mills-mess': 'lib', 'the-w': 'lib' },
      levels: [['lib', 'Difficulty 6']],
      tutorial: lib('3balltricks/BostonMess', 'Boston Mess')
    },
    {
      id: 'backcrosses',
      name: 'Backcrosses',
      track: 'cross',
      stage: 5,
      what: 'A cascade thrown behind your back, over the shoulder, caught in front.',
      steps: [
        'One ball: behind the back, over the other shoulder, catch in front.',
        'Two balls: one normal throw, then one behind the back.',
        'One in the cascade, then one from each side.',
        'Then every throw.'
      ],
      wrong: [
        [
          'You turn round to look',
          'Look forward and up. The ball comes into view over your shoulder.'
        ],
        ['It takes weeks', 'That is normal. A month or more.']
      ],
      needs: { cascade: 'lib' },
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
        'Get two in one hand solid on both sides.',
        'Three balls: two in one hand, one in the other, throw alternately.',
        'Four balls: four throws, four catches, stop.',
        'Then add throws one by one.'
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
      name: 'Synchronous Fountain',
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
      track: 'more',
      stage: 5,
      what: 'Four balls circling the other way, thrown outside and caught in the middle.',
      steps: [
        'Two in one hand with the circle reversed, both hands.',
        'Four throws, four catches.',
        'Then run it.'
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
        'Three balls: one across from one hand, then two in a row from the other.',
        'Learn it from both sides.',
        'Four balls, two in each hand: 1, then 2, then catch and return.',
        'Run it at the height of five balls.'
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
        'Two balls in each hand.',
        'Throw right, left, right.',
        'As the first comes down, pass the last ball across and catch.',
        'Start again with the passed ball. Learn both sides.'
      ],
      wrong: [['The pass comes late', 'It leaves just before you catch the first ball.']],
      needs: { shower: 'lib', '552': 'own' },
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
        'Three balls: high, low, up, then catch all.',
        'The high one is caught after the low one.',
        'Fourth ball: high throw from the other hand. The mirror image starts.'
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
        'Three balls: two high throws, the second together with a pass.',
        'Then the passed ball goes up on the same path.',
        'Fourth ball: pair the last throw with another pass.',
        'Keep the high throws 30 cm or more above your head.'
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
        'Three balls: start like Mills Mess, two in the strong hand.',
        'As the first falls, do not catch it with the top hand. Throw the last ball first.',
        'Get that sequence clean on both sides.',
        'Then bring in the fourth.'
      ],
      wrong: [
        ['You catch with the wrong hand', 'Each ball returns to the hand that threw it.'],
        ['It takes months', 'That is what it takes. Keep the runs short and clean.']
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
        'From the Box, turn one straight throw into a high crossing throw.',
        'Answer with a high cross from the other hand, together with a pass.',
        'Go back to the Box.',
        'Then four balls: cross, cross, and a pass with every throw.'
      ],
      wrong: [['Pass and throw come apart', 'They leave at the same moment, as in the Box.']],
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
        'From the cascade, carry one ball over your other hand.',
        'Throw from below that arm, then drop the carried ball.',
        'Catch the thrown one from above.',
        'Two rounds, then three.'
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
        '552 first, for the throws.',
        'Then 5551, for the speed.',
        'Then 55550: five throws in a row with a short gap.',
        'Only then flash five, catch, and add throws.'
      ],
      wrong: [
        [
          'The throws are all different',
          'Go back to 552 and 5551 at the same height until they are even.'
        ]
      ],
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
        'From the five-ball cascade, throw one over all the others.',
        'Go back to the cascade.',
        'Add more in a row, and lower the throws of the other hand.'
      ],
      wrong: [['Both arcs are the same height', 'The upper one is about twice as high.']],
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
        'Run the four-ball shower higher than usual.',
        'Three balls in the throwing hand: two very high throws first.',
        'Then two throws, each paired with a pass.',
        'End as you started, three and two.'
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
        'Three balls in one hand: 15 to 20 catches, on both sides.',
        'Flash all six: throw each once, catch each once.',
        'Keep left on the left and right on the right.',
        'Add throws only when the flash is clean.'
      ],
      wrong: [['The sides mix', 'Throw from the middle outwards, both hands at the same height.']],
      needs: { fountain: 'lib', 'five-cascade': 'lib' },
      levels: [['lib', 'Difficulty 9']],
      tutorial: lib('6balltricks/SixBallFountain', 'Six Ball Fountain')
    }
  ]
};
