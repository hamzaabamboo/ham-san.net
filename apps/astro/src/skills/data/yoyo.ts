import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const tricks = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'YoTricks', title, seconds, show);
const expert = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'YoYoExpert', title, seconds, show);

export const yoyo: Hobby = {
  id: 'yoyo',
  name: 'Yo-yo',
  ja: 'ヨーヨー',
  tracks: [
    { id: 'throws', name: 'Throws' },
    { id: 'picture', name: 'Pictures' },
    { id: 'mounts', name: 'Strings', ja: 'ストリングトリック' },
    { id: 'whips', name: 'Whips' },
    { id: 'grinds', name: 'Grinds' },
    { id: 'loops', name: 'Loops', ja: 'ルーピングトリック' }
  ],
  stages: [
    {
      name: 'First throws',
      basis: 'SkillAddicts ladder 1 to 4 and Japan Yo-Yo Federation basic set 1'
    },
    { name: 'Basics', basis: 'Japan Yo-Yo Federation basic sets 1 and 2 (no bind allowed)' },
    { name: 'String tricks', basis: 'Japan Yo-Yo Federation basic sets 3 and 4' },
    { name: 'Combos', basis: 'Japan Yo-Yo Federation 1A and 2A level 1, GIOY list Lv 1 and 2' },
    { name: 'Whips and hops', basis: 'Japan Yo-Yo Federation level 2, GIOY list Lv 3 and 4' },
    { name: 'Advanced', basis: 'GIOY list Lv 5 and 6' },
    { name: 'Pro', basis: 'GIOY list Lv 7 and 8, the end of the 1A Sport Ladder' }
  ],
  sources: {
    jb12: {
      title: 'Japan Yo-Yo Federation: basic tricks, sets 1 and 2',
      url: 'https://www.jyyf.org/trick-test/basic_1-2'
    },
    jb34: {
      title: 'Japan Yo-Yo Federation: basic tricks, sets 3 and 4',
      url: 'https://www.jyyf.org/trick-test/basic_3-4'
    },
    j1a: {
      title: 'Japan Yo-Yo Federation: 1A string tricks, levels 1 and 2',
      url: 'https://www.jyyf.org/trick-test/5style-1a'
    },
    j2a: {
      title: 'Japan Yo-Yo Federation: 2A looping tricks, levels 1 and 2',
      url: 'https://www.jyyf.org/trick-test/5style-2a'
    },
    gioy: {
      title: 'Japan Yo-Yo Federation: GIOY 1A trick list, Lv 1 to 8',
      url: 'https://www.jyyf.org/gioy-1a'
    },
    ladder: {
      title: 'YoYoTricks.com Sport Ladder, 1A and 2A',
      url: 'https://yoyotricks.com/yoyo-trick-sport-ladder/'
    },
    rules: {
      title: 'Pacific Northwest Yo-Yo Championship: Sport Ladder rules',
      url: 'https://yoyocontest.com/pnwr/rules/sport-ladder/'
    },
    sa: {
      title: 'SkillAddicts 40-trick ladder',
      url: 'https://skilladdicts.com/best-yoyo-tricks/'
    },
    mach5: {
      title: 'YoYoExpert: Mach 5 tutorial',
      url: 'https://www.youtube.com/watch?v=SNF9qPUHEuQ'
    },
    eli: {
      title: 'YoTricks: Eli Hops, horizontal and vertical',
      url: 'https://www.youtube.com/watch?v=2OOW7pfowAI'
    },
    houdini: {
      title: 'SkillAddicts: Gyroscopic Flop from a Houdini mount',
      url: 'https://www.youtube.com/watch?v=gNsUgjckq9g'
    }
  },
  skills: [
    {
      id: 'string',
      name: 'String length and slipknot',
      track: 'throws',
      stage: 0,
      what: 'Cut the string to your height and tie the loop that goes on your middle finger.',
      steps: [
        'Let the yo-yo touch the floor and pinch the string level with your belly button.',
        'Cut it there, fold the end over and tie a loop with both strands as one.',
        'Pull the string through that loop to make a slipknot.',
        'Tighten it on your middle finger, between the first and second knuckle.'
      ],
      wrong: [
        [
          'The yo-yo keeps hitting the floor',
          'The string is too long. Shorten it before you practise.'
        ],
        ['The loop slides on your finger', 'Use the slipknot and pull it snug.']
      ],
      needs: {},
      levels: [],
      tutorial: tricks('bY35K7gSPF4', 'Adjust the yoyo string for your height', 112, [80, 98])
    },
    {
      id: 'wind',
      name: 'Wind it up',
      track: 'throws',
      stage: 0,
      what: 'Wind the string onto the axle without it slipping round.',
      steps: [
        'Hold the yo-yo in your free hand and lay that first finger across the gap.',
        'Wind once over the finger, then three or four times under it.',
        'Ease the finger out and wind the rest as normal.'
      ],
      wrong: [
        [
          'The string only spins round the axle',
          'Trap it under your finger first, as in step two.'
        ],
        [
          'The string is badly twisted',
          'Take the loop off your finger and let it hang from the yo-yo to untwist.'
        ]
      ],
      needs: { string: 'own' },
      levels: [['sa', 'Trick 1']],
      tutorial: tricks(
        'UxTiFFkEkIs',
        'How to Wind A Yoyo - 4 Easy Beginner Yoyo Tricks',
        635,
        [96, 108]
      )
    },
    {
      id: 'gravity-pull',
      name: 'Gravity pull',
      ja: 'グラビティプル',
      track: 'throws',
      stage: 0,
      what: 'Throw straight down and catch it as it comes back on a tug. Start with a yo-yo that does that.',
      steps: [
        'Palm up, with the string running over the top of the yo-yo.',
        'Bend your arm as if showing your muscle.',
        'Snap your forearm straight out and down.',
        'As it hits the bottom, tug, turn your palm down and catch.'
      ],
      wrong: [
        [
          'It sticks on your fingers or leaves crooked',
          'Turn it over so the string goes over the top.'
        ],
        [
          'It stays at the bottom',
          'Tug the moment it arrives. A yo-yo made for binds will not return this way.'
        ]
      ],
      needs: { wind: 'sa' },
      levels: [
        ['jb12', 'Set 1, trick 1'],
        ['sa', 'Trick 2']
      ],
      goal: ['Down and up twice, without letting it sleep', 'jb12'],
      read: ['sa'],
      tutorial: expert(
        'qYD38FPsir4',
        'Learn the "Gravity Pull" Yoyo trick - YoYoExpert Tutorials',
        153,
        [131, 141]
      )
    },
    {
      id: 'sleeper',
      name: 'Sleeper',
      ja: 'スリーパー',
      track: 'throws',
      stage: 0,
      what: 'Throw hard and let it spin at the bottom of the string. A tug brings it back.',
      steps: [
        'Hold it as for a gravity pull, elbow raised.',
        'Drop the elbow, reach out and let the yo-yo roll off your fingers.',
        'Just before the bottom, give a little with your hand so it does not bounce.',
        'Turn your palm down, tug and catch.'
      ],
      wrong: [
        ['It comes straight back up', 'Soften the end of the throw. A bounce gives slack.'],
        ['It spins crooked', 'Check that the string goes over the top before you throw.']
      ],
      needs: { 'gravity-pull': 'sa' },
      levels: [
        ['jb12', 'Set 1, trick 3'],
        ['ladder', '1A trick 1'],
        ['sa', 'Trick 4']
      ],
      goal: ['Spin for 5 seconds or more', 'jb12'],
      read: ['rules'],
      tutorial: tricks(
        '9vmUMfUa7wk',
        'Learn to Throw a Yoyo - the Sleeper Yoyo Trick',
        154,
        [14, 22]
      )
    },

    {
      id: 'forward-pass',
      name: 'Forward pass',
      ja: 'フォワードパス',
      track: 'throws',
      stage: 1,
      what: 'Swing it out in front of you and take it back in your upturned hand.',
      steps: [
        'Arm at your side, back of the hand facing forward.',
        'Swing forward and let go as your hand passes your hip.',
        'At the end of the string, give a small tug.',
        'Turn your palm up and let it drop into your hand.'
      ],
      wrong: [
        ['It goes out and just drops', 'You let go late. Release a bit earlier.'],
        ['It swings off round a circle', 'You let go early. Find the release by your hip.']
      ],
      needs: { sleeper: 'sa', 'gravity-pull': 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 4'],
        ['sa', 'Trick 3'],
        ['ladder', '2A trick 1']
      ],
      tutorial: tricks(
        'JuEalZd5HuQ',
        'Learn the Forward Toss Yoyo Trick - AKA Forward Pass',
        191,
        [158, 170]
      )
    },
    {
      id: 'breakaway',
      name: 'Breakaway',
      ja: 'ブレイクアウェイ',
      track: 'throws',
      stage: 1,
      what: 'A sideways throw across your body. It opens most side-on string tricks.',
      steps: [
        'Hold it as for a throw, then turn your hand a little to the right.',
        'Lift your elbow out to the side.',
        'Let it roll off the side of your hand and swing across your body.'
      ],
      wrong: [
        [
          'You turn your whole body to do it',
          'Stand square and let the angle of your hand send it across.'
        ],
        ['It leaves crooked', 'Keep the string running over the top of the yo-yo.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 7'],
        ['sa', 'Trick 8'],
        ['ladder', '2A trick 3']
      ],
      goal: ['Rise to shoulder height or higher, then catch', 'jb12'],
      tutorial: tricks('C0Rc7hjAQQs', 'The Breakaway Yoyo Trick - Learn How', 115, [8, 13])
    },
    {
      id: 'around-the-world',
      name: 'Around the world',
      ja: 'アラウンドザワールド',
      track: 'throws',
      stage: 1,
      what: 'A forward pass that keeps spinning and goes one full circle before you take it back.',
      steps: [
        'Make room, and check the string is not worn.',
        'Throw a hard forward pass and do not tug yet.',
        'Swing it one full circle round your hand.',
        'As it comes out in front again, tug and catch.'
      ],
      wrong: [
        ['It comes back halfway round', 'Do not jerk the string until the circle is done.'],
        ['The string is frayed', 'Change it first. A yo-yo that breaks loose can hit somebody.']
      ],
      needs: { 'forward-pass': 'tutorial', sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 6'],
        ['sa', 'Trick 5'],
        ['ladder', '2A trick 2']
      ],
      goal: ['One full circle or more', 'jb12'],
      tutorial: yt(
        'oQZYXaIHEbQ',
        'Howcast',
        'How to Do the Around-the-World Yo Yo Trick',
        55,
        [30, 38]
      )
    },
    {
      id: 'side-throw',
      name: 'Side throw (World tour)',
      ja: 'サイドスロー',
      track: 'throws',
      stage: 1,
      what: 'A breakaway that goes once round in a sideways circle and ends in a sleeper.',
      steps: [
        'Throw a breakaway.',
        'Let it travel once all the way round, sideways.',
        'Stop it at the bottom so it sleeps, then bring it back.'
      ],
      wrong: [
        ['The circle wanders', 'Get the breakaway running straight before you add the circle.']
      ],
      needs: { breakaway: 'tutorial', 'around-the-world': 'tutorial' },
      levels: [
        ['ladder', '1A trick 2'],
        ['jb12', 'Set 1, trick 8']
      ],
      goal: ['Still asleep 5 seconds after it stops circling, then caught', 'jb12'],
      tutorial: tricks('IY_uJxmoNi4', 'Yoyo Trick Sport Ladder 1a #2 Side Throw', 37, [16, 24])
    },
    {
      id: 'walk-the-dog',
      name: 'Walk the dog',
      track: 'throws',
      stage: 1,
      what: 'Set a sleeping yo-yo on the floor and it rolls along on its own spin.',
      steps: [
        'Throw a strong sleeper.',
        'Swing it back a little, then forward as you set it gently on the floor.',
        'Let it roll ahead and walk after it.',
        'Pull it back up.'
      ],
      wrong: [
        ['It hardly moves forward', 'Swing it behind you first, so it lands with some speed.'],
        ['It jumps back early', 'Keep your hand the same distance from it, never closer.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [['sa', 'Trick 7']],
      tutorial: tricks('c74H0oOIg1A', 'Learn how to Walk the Dog with a Yoyo', 59, [22, 30])
    },
    {
      id: 'sky-rocket',
      name: 'Sky rocket',
      ja: 'ロケット',
      track: 'throws',
      stage: 1,
      what: 'Slip the string off your finger, tug the yo-yo up past your head and catch it.',
      steps: [
        'Throw a long sleeper.',
        'While it spins, take the loop off your finger and hold the string.',
        'Tug, and let the yo-yo fly up past your hand.',
        'Catch it as it comes down.'
      ],
      wrong: [
        ['It hits your knuckles or barely rises', 'Work on the timing of the tug.'],
        ['It flies off somewhere', 'Practise away from people and windows. A loose yo-yo hurts.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 5'],
        ['sa', 'Trick 6']
      ],
      goal: ['Higher than your head; a two-handed catch counts', 'jb12'],
      tutorial: yt('Ecmo_T2aO74', 'Howcast', 'How to Do the Skyrocket | Yo-Yo Tricks', 65, [31, 37])
    },
    {
      id: 'bind',
      name: 'Bind',
      ja: 'バインド',
      track: 'throws',
      stage: 2,
      what: 'Now you can use an unresponsive yo-yo: it ignores a tug and comes back only when you bind it.',
      steps: [
        'With the yo-yo spinning, land it in a Trapeze.',
        'Bring your throwing hand under the yo-yo, so that string runs below it.',
        'Pinch the string on top and lift a little until you feel it grab.',
        'Drop your other hand, let go of the string and catch.'
      ],
      wrong: [
        ['Nothing grabs', 'Lift a touch more, until the string starts winding on the axle.'],
        ['You let go too soon', 'Wait for the tug in your fingers before you release.']
      ],
      needs: { trapeze: 'tutorial', sleeper: 'own' },
      levels: [
        ['jb34', 'Set 3, trick 1'],
        ['sa', 'Trick 21']
      ],
      goal: ['Wind all the way up', 'jb34'],
      tutorial: tricks(
        'npYfNhkzbaE',
        'Easiest Yoyo Bind Ever - Learn How to Bind a Yoyo',
        154,
        [85, 94]
      )
    },

    {
      id: 'eiffel-tower',
      name: 'Eiffel Tower',
      ja: 'タワー',
      track: 'picture',
      stage: 1,
      what: 'Weave the string into the shape of a tower while the yo-yo sleeps below.',
      steps: [
        'Make an L with your throwing hand and lay the string over the thumb.',
        'With the other hand, pull the string towards you into a loop, like a slingshot.',
        'Put that whole hand through the loop and pull the hanging string back through.',
        'Turn the throwing hand down, pinch the hanging string with two fingers and show it.'
      ],
      wrong: [
        ['The tower is lopsided', 'Adjust the tension until the parts come out even.'],
        ['The spin runs out', 'Learn the shape with a still yo-yo, then add a strong sleeper.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 9'],
        ['ladder', '1A trick 3'],
        ['sa', 'Trick 12']
      ],
      goal: ['Hold it still for 5 seconds or more, then catch', 'jb12'],
      tutorial: expert(
        'nel8kDlE1DA',
        'Learn the "Eiffel Tower" Yoyo trick - YoYoExpert Tutorials',
        169,
        [16, 26]
      )
    },
    {
      id: 'rock-the-baby',
      name: 'Rock the baby',
      ja: 'ロックザベイビー',
      track: 'picture',
      stage: 1,
      what: 'Make a cradle out of the string and swing the sleeping yo-yo through it.',
      steps: [
        'Grab the string about halfway down with your other hand.',
        'With your throwing hand, pinch it a little way above the yo-yo.',
        'Spread the other hand under it into a wide cradle and rock the yo-yo through.',
        'Let go of the picture and catch.'
      ],
      wrong: [
        [
          'The spin dies before the cradle is made',
          'Learn the shape first with the yo-yo just hanging.'
        ],
        ['The yo-yo bumps the string', 'Spread your fingers for a wider cradle.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 2, trick 2'],
        ['ladder', '1A trick 4'],
        ['sa', 'Trick 11']
      ],
      goal: ['Rock it there and back 5 times or more', 'jb12'],
      tutorial: tricks('ISHHuEnFajY', 'Rock the Baby Yoyo Trick How to Video', 78, [53, 63])
    },
    {
      id: 'elevator',
      name: 'Elevator',
      ja: 'エレベーター',
      track: 'picture',
      stage: 1,
      what: 'The sleeping yo-yo climbs up its own string.',
      steps: [
        'Throw a hard sleeper.',
        'Push your other first finger into the string.',
        'Lift the yo-yo onto the string just above your throwing finger.',
        'Pull your hands apart so it climbs, then toss it off at the top.'
      ],
      wrong: [
        ['It bounces on the way up', 'Keep your throwing hand a little in front of the other.'],
        ['It tilts and loses spin', 'Pull straight up and down.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['jb12', 'Set 2, trick 1'],
        ['ladder', '1A trick 5'],
        ['sa', 'Trick 10']
      ],
      goal: ['Climb all the way from the bottom to the top', 'jb12'],
      tutorial: tricks('3ww8IaH_K-k', 'Elevator Yoyo Trick - Learn How', 180, [39, 51])
    },
    {
      id: 'dizzy-baby',
      name: 'Dizzy baby',
      ja: 'ディジーベイビー',
      track: 'picture',
      stage: 2,
      what: 'Rock the baby, then swing the yo-yo in full circles round the cradle.',
      steps: [
        'Make Rock the Baby.',
        'Pinch the top of the cradle with thumb and first finger.',
        'Swing the yo-yo towards you and keep it going round in full circles.',
        'Drop the picture and catch.'
      ],
      wrong: [
        [
          'The string wraps round itself',
          'That is normal after a few turns. It unwinds when you drop it.'
        ],
        ['It will not make the full circle', 'Practise one smooth turn before you chain them.']
      ],
      needs: { 'rock-the-baby': 'tutorial' },
      levels: [['jb34', 'Set 3, trick 2']],
      goal: ['3 rocks and 3 full turns or more', 'jb34'],
      tutorial: expert(
        'PZTaZa5OQMs',
        'Learn the "Dizzy Baby" Yoyo trick - YoYoExpert Tutorials',
        104,
        [82, 91]
      )
    },

    {
      id: 'trapeze',
      name: 'Man on the flying trapeze',
      ja: 'トラピーズ',
      track: 'mounts',
      stage: 2,
      what: 'The first side mount: the string wraps your other finger and the yo-yo lands on it. Also called Trapeze.',
      steps: [
        'Point your other first finger forward and keep that hand still.',
        'Throw a breakaway so the string meets that finger.',
        'Move your throwing hand out, land the yo-yo near the finger, then hands in.',
        'Pull your hands apart to pop it off, slip the finger out and catch.'
      ],
      wrong: [
        ['It bounces straight off', 'Bring your hands together as it lands.'],
        [
          'You keep missing to one side',
          'Shift only your throwing hand, back or forward, to line it up.'
        ]
      ],
      needs: { breakaway: 'tutorial' },
      levels: [
        ['jb34', 'Set 3, trick 4'],
        ['ladder', '1A trick 7'],
        ['sa', 'Trick 18']
      ],
      tutorial: tricks('3_-zympXLB8', 'Learn Man on the Flying Trapeze Yoyo Trick', 131, [3, 8])
    },
    {
      id: 'brain-twister',
      name: 'Brain twister',
      ja: 'ブレインツイスター',
      track: 'mounts',
      stage: 2,
      what: 'A front mount where the yo-yo somersaults over and over between your hands.',
      steps: [
        'Hold your other first finger out and throw so the yo-yo swings out and back.',
        'As the string meets that finger, pull up so the yo-yo lands on it.',
        'Hands together, throwing finger just under the other, and push it into a flip.',
        'Flip as often as you like, swing forward and pull the other finger down.'
      ],
      wrong: [
        [
          'You miss left or right',
          'Leave the other hand still and correct with the throwing hand.'
        ],
        ['The flips never start', 'Give it a swing forward first for some momentum.']
      ],
      needs: { elevator: 'own' },
      levels: [
        ['jb34', 'Set 3, trick 3'],
        ['ladder', '1A trick 6'],
        ['sa', 'Trick 13']
      ],
      goal: ['One turn or more', 'jb34'],
      tutorial: tricks(
        'q61hZvjt-3I',
        'The Brain-Scrambler Yoyo Trick (AKA Brain-Twister)',
        169,
        [3, 10]
      )
    },
    {
      id: 'trapeze-brother',
      name: 'Trapeze and his brother',
      track: 'mounts',
      stage: 2,
      what: 'Hop off the Trapeze, take the string round both hands in turn and land back on it.',
      steps: [
        'Land a Trapeze.',
        'Hop it off and let the string wrap the middle finger of your other hand.',
        'Catch it on the string after it wraps your throwing first finger.',
        'Swing it back into a plain Trapeze.'
      ],
      wrong: [
        [
          'The middle finger wrap is awkward',
          'Pinch the string there instead. It works as a second version.'
        ],
        ['The whole run falls apart', 'Do it one mount at a time and pause on each.']
      ],
      needs: { trapeze: 'tutorial' },
      levels: [['sa', 'Trick 19']],
      tutorial: tricks(
        'Xmt8aAQ4g7M',
        'Learn Man on the Flying Trapeze and his Brother the Yoyo Trick',
        99,
        [4, 11]
      )
    },
    {
      id: 'split-bottom',
      name: 'Split bottom mount',
      track: 'mounts',
      stage: 2,
      what: 'The one and a half front mount. Most front-style tricks start here.',
      steps: [
        'Throw, then lift the string with your other hand.',
        'Set your throwing first finger just in front of the yo-yo.',
        'Swing the yo-yo, and as it comes back, lift the other hand a little.',
        'It flips over your throwing finger and lands on the string.'
      ],
      wrong: [
        [
          'You chase it with the throwing hand',
          'Hold that hand still. The other hand does the work.'
        ]
      ],
      needs: { 'brain-twister': 'own' },
      levels: [],
      tutorial: tricks('7oISVJvAWFc', 'How to do the Split-Bottom Mount yo-yo trick.', 180, [3, 8])
    },
    {
      id: 'split-the-atom',
      name: 'Split the atom',
      ja: 'スプリットジアトム',
      track: 'mounts',
      stage: 2,
      what: 'Two passes under the yo-yo from the split bottom mount, then three flips.',
      steps: [
        'From the split bottom mount, pass your other hand under and catch on that string.',
        'Push your other first finger forward into the two strings.',
        'Pass your throwing hand under and catch on the same string.',
        'Push that finger into the strings, do three flips, pull it out and dismount.'
      ],
      wrong: [
        [
          'The strings turn into a mess',
          'Add one underpass at a time and check each shape before the next.'
        ],
        ['The flips stall', 'Start with a harder throw.']
      ],
      needs: { 'split-bottom': 'tutorial' },
      levels: [
        ['jb34', 'Set 4, trick 1'],
        ['ladder', '1A trick 8'],
        ['gioy', 'Lv 1']
      ],
      goal: ['3 somersaults or more at the end', 'jb34'],
      tutorial: tricks('0k25KK79-E4', 'Split the Atom yoyo trick - Learn how', 108, [4, 10])
    },
    {
      id: 'double-or-nothing',
      name: 'Double or nothing',
      ja: 'ダブルオアナッシング',
      track: 'mounts',
      stage: 2,
      what: 'Wrap the string one and a half times round both first fingers and land on the far strand.',
      steps: [
        'Throw a strong breakaway.',
        'Let the string go over your other finger, your throwing one, then the other again.',
        'Land on the string furthest from you.',
        'Pull your throwing finger out, swing outwards and pull down so it flips off.'
      ],
      wrong: [
        ['It does not get all the way round', 'Throw a harder breakaway.'],
        ['The dismount tangles', 'You landed on the wrong strand. Aim for the far one.']
      ],
      needs: { trapeze: 'own', breakaway: 'tutorial' },
      levels: [
        ['jb34', 'Set 4, trick 2'],
        ['ladder', '1A trick 9'],
        ['sa', 'Trick 20'],
        ['gioy', 'Lv 1']
      ],
      goal: ['Mount on the outermost string only', 'jb34'],
      tutorial: tricks('jKHaKpZ_rGM', 'Double or Nothing Yoyo Trick - Learn How', 96, [3, 7])
    },
    {
      id: 'one-and-a-half',
      name: '1.5 side mount',
      ja: '1.5マウント',
      track: 'mounts',
      stage: 3,
      what: 'One wrap further than Trapeze: round both hands and onto the string by the yo-yo.',
      steps: [
        'Throw a good breakaway.',
        'Let the string pass over your other first finger, then your throwing one.',
        'Land on the far string, the one coming straight from the yo-yo.'
      ],
      wrong: [
        ['It is too fast to land', 'Stop it, swing it gently and pull it on with your other hand.']
      ],
      needs: { trapeze: 'own', breakaway: 'tutorial' },
      levels: [['gioy', 'Lv 1']],
      tutorial: tricks('DVEuMOiZAk8', 'One-and-a-Half Side Mount Yoyo Trick', 94, [3, 8])
    },
    {
      id: 'wrist-mount',
      name: 'Wrist mount',
      ja: 'リストマウント',
      track: 'mounts',
      stage: 3,
      what: 'A 1.5 mount that goes round your throwing wrist instead of your finger.',
      steps: [
        'Start as for a 1.5 mount, round your other first finger.',
        'Take the next wrap round your throwing wrist, with the string behind the thumb.',
        'Swing over the finger again and drop into the triangle, onto the string.',
        'Push a finger into the back string and pop the yo-yo out towards you.'
      ],
      wrong: [
        ['You get a knot coming out', 'Pop it towards you, never away.'],
        [
          'There is no triangle to drop into',
          'Keep the string behind your thumb. That holds it open.'
        ]
      ],
      needs: { 'one-and-a-half': 'tutorial' },
      levels: [
        ['j1a', 'Level 1, trick 3'],
        ['gioy', 'Lv 1']
      ],
      tutorial: tricks('Z87hfaNGEEo', 'Learn the Wrist Mount 1A Yoyo Trick', 241, [3, 9])
    },
    {
      id: 'barrel-rolls',
      name: 'Barrel rolls',
      ja: 'バレルロール',
      track: 'mounts',
      stage: 3,
      what: 'Roll the yo-yo round and round between two strings. Also called Atomic Bomb.',
      steps: [
        'Start in a front mount.',
        'Put your throwing first finger between the two strings.',
        'Swing a little and hop the yo-yo over that finger.',
        'Draw your other finger under the yo-yo and keep it rolling.'
      ],
      wrong: [
        ['It stops after one', 'Keep the motion flowing and use the swing you already have.'],
        ['String gathers on your finger', 'That is normal. Stop before it gets too short.']
      ],
      needs: { 'brain-twister': 'own' },
      levels: [
        ['j1a', 'Level 1, trick 2'],
        ['gioy', 'Lv 1'],
        ['sa', 'Trick 22']
      ],
      goal: ['3 rolls or more', 'j1a'],
      tutorial: tricks('_UBJpJK78Cs', 'Barrel Rolls yoyo trick (AKA Atomic Bomb)', 164, [3, 10])
    },
    {
      id: 'roller-coaster',
      name: 'Roller coaster',
      ja: 'ローラーコースター',
      track: 'mounts',
      stage: 3,
      what: 'Trapeze, a toss into Double or Nothing, then forward and reverse flips to get out.',
      steps: [
        'Land a Trapeze.',
        'Toss it off across your body and wrap both first fingers into Double or Nothing.',
        'Dismount as usual but carry it into a forward flip.',
        'Add a reverse flip and bring it home.'
      ],
      wrong: [
        [
          'The toss to the second mount misses',
          'Practise that toss alone. It is the only new move.'
        ]
      ],
      needs: { 'double-or-nothing': 'tutorial', trapeze: 'tutorial' },
      levels: [
        ['j1a', 'Level 1, trick 1'],
        ['gioy', 'Lv 1']
      ],
      tutorial: tricks(
        '1bujv-T9UEA',
        'Learn the Roller Coaster Yoyo Trick (as made famous by Arnie Dixon)',
        128,
        [3, 10]
      )
    },
    {
      id: 'green-triangle',
      name: 'Green triangle',
      ja: 'グリーントライアングル',
      track: 'mounts',
      stage: 3,
      what: 'A triangle-shaped mount that knots if you leave it the wrong way.',
      steps: [
        'Start as for Trapeze and his brother.',
        'Go behind the string, mount over your hand and let the other wraps fall off.',
        'Show the triangle with the yo-yo held in it.',
        'Hook the top string forward and pop the yo-yo out towards you.'
      ],
      wrong: [
        ['You get a knot', 'You popped it out the wrong side. This one comes out towards you.'],
        ['The yo-yo snags on the way out', 'Move the top string forward out of its path.']
      ],
      needs: { 'trapeze-brother': 'tutorial' },
      levels: [
        ['j1a', 'Level 1, trick 4'],
        ['gioy', 'Lv 2']
      ],
      tutorial: tricks('bu_2xeBIehg', 'Green Triangle Yoyo Trick - Learn GT Basics', 171, [4, 14])
    },
    {
      id: 'mach-5',
      name: 'Mach 5',
      ja: 'マッハファイブ',
      track: 'mounts',
      stage: 3,
      what: 'Your hands circle each other while the yo-yo stays in one spot between them.',
      steps: [
        'Start in the split bottom mount.',
        'Take your other finger under the yo-yo, over your throwing finger, then under again.',
        'Roll both hands round, keeping the yo-yo still in the middle.',
        'Bring hands together, pull your throwing finger out and dismount the single mount.'
      ],
      wrong: [
        [
          'The yo-yo wanders about',
          'Keep one finger straight above it and the other straight below.'
        ],
        ['Your hands get lost', 'Walk through the circle slowly with a still yo-yo.']
      ],
      needs: { 'split-the-atom': 'tutorial' },
      levels: [
        ['j1a', 'Level 1, trick 5'],
        ['ladder', '1A trick 10'],
        ['sa', 'Trick 24'],
        ['gioy', 'Lv 2']
      ],
      goal: ['3 rolls or more', 'j1a'],
      read: ['mach5'],
      tutorial: tricks('pncJApHuaN4', 'Learn the Mach 5 Yoyo Trick', 109, [3, 11])
    },
    {
      id: 'cold-fusion',
      name: 'Cold fusion',
      ja: 'コールドフュージョン',
      track: 'mounts',
      stage: 3,
      what: 'Underpasses out of Double or Nothing into a 1.5 mount, two turns, and back out.',
      steps: [
        'Land Double or Nothing.',
        'Pass your throwing hand under, push into the strings, pass the other under, pull out.',
        'In the 1.5 mount, swing over your other hand and back, then keep going two twists.',
        'Unwrap twice and catch the yo-yo back on the string.'
      ],
      wrong: [
        ['You lose track partway', 'Learn it as far as the 1.5 mount before you add the rest.'],
        [
          'You miss the last catch',
          'Roll it off toward the same string each time. This is the hard bit.'
        ]
      ],
      needs: { 'double-or-nothing': 'tutorial', 'one-and-a-half': 'tutorial' },
      levels: [
        ['ladder', '1A trick 11'],
        ['sa', 'Trick 27'],
        ['gioy', 'Extra list']
      ],
      tutorial: tricks('OFFWnHdSLNc', 'Learn how to do the yoyo trick Cold Fusion', 184, [3, 9])
    },
    {
      id: 'matrix',
      name: 'Matrix',
      ja: 'マトリックス',
      track: 'mounts',
      stage: 4,
      what: 'Double or Nothing, a reverse flip and straight back again, as often as the spin lasts.',
      steps: [
        'Land Double or Nothing.',
        'Dismount into a reverse flip on the Trapeze.',
        'Toss it out to the side and straight back into Double or Nothing.',
        'Repeat while it still spins.'
      ],
      wrong: [
        [
          'String stays wrapped on your finger',
          'Drop that finger to unwrap it, then go round again.'
        ]
      ],
      needs: { 'double-or-nothing': 'tutorial' },
      levels: [
        ['sa', 'Trick 26'],
        ['gioy', 'Lv 3']
      ],
      tutorial: tricks('V4QLEtVs4fs', 'The Matrix Yoyo Trick - Learn How', 177, [3, 9])
    },
    {
      id: 'pop-n-fresh',
      name: "Pop n' Fresh",
      ja: 'ポッピンフレッシュ',
      track: 'mounts',
      stage: 4,
      what: 'Hop the yo-yo out of the Mach 5 setup while your hands swap places.',
      steps: [
        'Set up as for Mach 5: under, over, under, with your throwing hand in front.',
        'Lift both hands so the yo-yo hops off.',
        'Swap your hands past each other in straight lines and catch.',
        'Keep hopping, then leave through a 1.5 mount.'
      ],
      wrong: [
        ['You circle round the yo-yo', 'Keep both hands dead straight as they swap.'],
        ['The hop is weak', 'Lift with both hands instead of only pulling them apart.']
      ],
      needs: { 'mach-5': 'tutorial' },
      levels: [
        ['ladder', '1A trick 12'],
        ['gioy', 'Lv 3']
      ],
      goal: ['2 times', 'gioy'],
      tutorial: tricks('JvI2XRxHYPI', "Learn how to do the Pop N' Fresh Yoyo Trick", 166, [3, 11])
    },
    {
      id: 'gerbil',
      name: 'Skin the gerbil',
      ja: 'ジャーブル',
      track: 'mounts',
      stage: 4,
      what: 'A rhythm of rolls and double trapezes, with one miss on purpose.',
      steps: [
        'From Trapeze, roll forward twice into a double trapeze and flip off.',
        'Do a double trapeze over your throwing hand and flip off again.',
        'Head over the other hand, miss in front on purpose, swing again and land.',
        'Flip off and bring it back.'
      ],
      wrong: [
        ['You lose your place', 'Count it aloud: two rolls, double, double, miss, double, off.']
      ],
      needs: { trapeze: 'tutorial', 'trapeze-brother': 'own' },
      levels: [
        ['ladder', '1A trick 13'],
        ['sa', 'Trick 23'],
        ['gioy', 'Lv 3'],
        ['j1a', 'Level 2, trick 2']
      ],
      goal: ['All in one go, without stopping', 'j1a'],
      tutorial: tricks('zmQ_XqYX4Fw', 'Learn how to do the Skin the Gerbil Yoyo Trick', 85, [3, 10])
    },
    {
      id: 'eli-hops',
      name: 'Eli hops',
      ja: 'イーライホップ',
      track: 'mounts',
      stage: 4,
      what: 'Pop the yo-yo off the Trapeze and catch it back on the string, again and again.',
      steps: [
        'Land a Trapeze.',
        'Pull your hands apart, then straight back, so it hops and lands on the string.',
        'For a higher hop, move your other hand further towards your throwing hand.',
        'Keep hopping while there is spin.'
      ],
      wrong: [
        ['It snaps back to your hand', 'Never let your other finger leave the string.'],
        ['You keep missing the string', 'Do not push either hand forward or back.']
      ],
      needs: { trapeze: 'tutorial' },
      levels: [
        ['ladder', '1A trick 15'],
        ['sa', 'Trick 30'],
        ['gioy', 'Lv 4']
      ],
      goal: ['3 hops, each at least half the string length high', 'gioy'],
      read: ['eli'],
      tutorial: tricks('yWpBwpayhPw', 'Learn how to do Eli Hops the yoyo trick', 73, [3, 11])
    },
    {
      id: 'boingy-boing',
      name: 'Boingy-boing',
      ja: 'ボヨンボヨン',
      track: 'mounts',
      stage: 4,
      what: 'The yo-yo springs up and down between two strings in the split bottom mount.',
      steps: [
        'Get into the split bottom mount with both first fingers parallel.',
        'Keep the lower hand still and slightly in front.',
        'Move the top hand straight up and down to bounce the yo-yo between the strings.',
        'Hands closer as it reaches the far string, apart to send it back.'
      ],
      wrong: [
        [
          'It twists or misses the strings',
          'Get the strings dead vertical and your fingers parallel.'
        ],
        [
          'It just rattles off one string',
          'Bring your hands in on each hit instead of only pulling apart.'
        ]
      ],
      needs: { 'split-bottom': 'tutorial' },
      levels: [
        ['ladder', '1A trick 16'],
        ['sa', 'Trick 28'],
        ['gioy', 'Lv 4']
      ],
      goal: ['5 boings', 'gioy'],
      tutorial: tricks(
        'syYF_zV0h5g',
        'Learn the Yoyo Trick Boingy-Boing + Practice Tips',
        661,
        [3, 12]
      )
    },
    {
      id: 'kwijibo',
      name: 'Kwijibo',
      ja: 'クイジボ',
      track: 'mounts',
      stage: 5,
      what: 'A chain of hops from one mount to the next, ending in Double or Nothing.',
      steps: [
        'From Trapeze, cross your hands and catch the hop in a 1.5 mount.',
        'Uncross, then cross the other way and catch in the next mount.',
        'Toss, uncross and land on the outer string, into Double or Nothing.',
        'Dismount as you would from Double or Nothing.'
      ],
      wrong: [
        ['The first hop misses', 'As you cross, meet the string close to the yo-yo.'],
        ['The dismount tangles', 'End on the outside string.']
      ],
      needs: { 'double-or-nothing': 'tutorial', 'one-and-a-half': 'own', 'eli-hops': 'own' },
      levels: [
        ['ladder', '1A trick 18'],
        ['gioy', 'Lv 5']
      ],
      tutorial: tricks('6E02Bfn4lxg', 'Kwyjibo Yoyo Trick - Learn the skills!', 108, [3, 8])
    },
    {
      id: 'ladder-escape',
      name: 'Ladder escape',
      track: 'mounts',
      stage: 5,
      what: 'A long combo that starts in a ladder-shaped mount and threads its way out without a knot.',
      steps: [
        'Throw round your thumb as if starting a 1.5 mount.',
        'Hook the string, open the loop with your thumb and mount to make the ladder.',
        'Hop the yo-yo up and down through the gap that opens under your middle finger.',
        'Swing a full circle each way, drop into a Green Triangle, then pop out to Trapeze.'
      ],
      wrong: [
        [
          'You end up in a knot',
          'Undo one or two strings at a time and find the gap. Do not drop everything.'
        ],
        [
          'It lands on the throwing hand string',
          'Move that first finger back and the yo-yo usually slides off.'
        ]
      ],
      needs: { 'one-and-a-half': 'tutorial', 'green-triangle': 'tutorial' },
      levels: [],
      tutorial: tricks('D4snnRGivpk', 'Learn How to do Ladder Escape Yoyo Trick', 611, [3, 15])
    },
    {
      id: 'spirit-bomb',
      name: 'Spirit bomb',
      ja: 'スピリットボム',
      track: 'mounts',
      stage: 6,
      what: 'From a wrist mount, two big hops, the second through a triangle of string.',
      steps: [
        'From a wrist mount, roll under the yo-yo and onto the two strings.',
        'Toss it up, bring your throwing hand under and catch on the single string.',
        'Toss high, uncross your hands and drop it through the triangle to the bottom string.',
        'Dismount as from a wrist mount.'
      ],
      wrong: [
        ['The triangle is too small to hit', 'Toss higher and spread your hand wide.'],
        ['You miss the first catch', 'Try it with your hand turned upside down.']
      ],
      needs: { 'wrist-mount': 'tutorial' },
      levels: [
        ['ladder', '1A trick 23'],
        ['gioy', 'Lv 7']
      ],
      tutorial: tricks('b5VM3YvoWMQ', 'Learn the Spirit Bomb Yoyo Trick', 228, [3, 14])
    },
    {
      id: 'kamikaze',
      name: 'Kamikaze',
      ja: 'カミカゼ',
      track: 'mounts',
      stage: 6,
      what: 'Two long halves of hops and rolls, out of the Houdini and kamikaze mounts.',
      steps: [
        'Start in a Houdini mount: Double or Nothing on your thumb, not your other first finger.',
        'Hit the top string into the kamikaze mount, then roll and hop back to Trapeze.',
        'Do a magic drop onto the back string and roll over into it twice more.',
        'Roll out, let one loop go and finish in Trapeze.'
      ],
      wrong: [
        ['It falls apart in the middle', 'Get the first half flowing before you add the second.'],
        ['The kamikaze mount will not set', 'Practise that mount on its own.']
      ],
      needs: { 'double-or-nothing': 'own', 'gyroscopic-flop': 'own' },
      levels: [
        ['ladder', '1A trick 22'],
        ['gioy', 'Lv 7']
      ],
      read: ['houdini'],
      tutorial: tricks('GFJKfB4SsnY', 'How to do the Kamikaze Yoyo Trick', 241, [3, 15])
    },
    {
      id: 'black-hops',
      name: 'Black hops',
      ja: 'ブラックホップ',
      track: 'mounts',
      stage: 6,
      what: 'Hops down out of Triple or Nothing and hooks all the way back up. The last ladder trick.',
      steps: [
        'Make Triple or Nothing: Double or Nothing with one more pass round your fingers.',
        'Hop it side to side, dropping a loop each time, down to a Trapeze.',
        'Hop it up, take a hand past the string, hook it, land outside. Build back to three.',
        'Drop the loops and twist the yo-yo out twice.'
      ],
      wrong: [
        [
          'The strings crowd together',
          'Bend your fingers so each string stays well back on the finger.'
        ],
        ['You miss the landing', 'Always aim for the outside string, and drill one half at a time.']
      ],
      needs: { 'double-or-nothing': 'tutorial', kwijibo: 'own' },
      levels: [
        ['ladder', '1A trick 25'],
        ['gioy', 'Lv 8']
      ],
      tutorial: tricks('4i5U1NQPRn0', 'Black Hops Yoyo Trick - Learn How to Yoyo', 314, [3, 15])
    },

    {
      id: 'laceration',
      name: 'Laceration',
      ja: 'ラセレーション',
      track: 'whips',
      stage: 3,
      what: 'Whip the string round the spinning yo-yo and catch the loop to make a Trapeze.',
      steps: [
        'Throw a breakaway.',
        'Pop the yo-yo up and whip the string into its gap.',
        'Stick your first finger into the small loop that opens. That is your Trapeze.'
      ],
      wrong: [
        [
          'The string misses the gap',
          'Start the easy way: whip it just under the yo-yo and put your finger in.'
        ]
      ],
      needs: { trapeze: 'tutorial', breakaway: 'tutorial' },
      levels: [
        ['j1a', 'Level 1, trick 6'],
        ['gioy', 'Lv 2']
      ],
      tutorial: tricks('zlV7S0f7sro', 'Laceration Yoyo Trick - Learn How', 115, [3, 8])
    },
    {
      id: 'plastic-whip',
      name: 'Plastic whip',
      ja: 'プラスチックウィップ',
      track: 'whips',
      stage: 4,
      what: 'Bounce up slack, throw it into a hoop and let it wrap round the yo-yo.',
      steps: [
        'Throw a good sleeper and lift the string with your thumb.',
        'Bounce the yo-yo up to get plenty of slack.',
        'Throw the slack forward so it opens into a hoop.',
        'Guide the left side of the hoop all the way round the yo-yo.'
      ],
      wrong: [
        ['No hoop forms', 'Give a bigger bounce for more slack.'],
        ['The slack misses the yo-yo', 'Watch the left side of the hoop and steer that side on.']
      ],
      needs: { laceration: 'own', sleeper: 'tutorial' },
      levels: [
        ['ladder', '1A trick 14'],
        ['sa', 'Trick 31'],
        ['gioy', 'Lv 2'],
        ['j1a', 'Level 2, trick 1']
      ],
      tutorial: tricks('GGVsL8zFYsw', 'Learn the Plastic Whip Yoyo Trick', 92, [3, 8])
    },
    {
      id: 'gyroscopic-flop',
      name: 'Gyroscopic flop',
      ja: 'ジャイロスコーピックフロップ',
      track: 'whips',
      stage: 4,
      what: 'Turn the spinning yo-yo round on a second axis and keep it turning with the strings.',
      steps: [
        'Make a Plastic Whip.',
        'Take the thumb string in your other hand and the other two in your throwing hand.',
        'Let it off your thumb and pull apart, with the yo-yo in the middle.',
        'Brush the two strings against its side, the way it turns, to keep it going.'
      ],
      wrong: [
        ['It turns once and stops', 'Keep nudging with the two strings in the direction it turns.'],
        ['It spins round too fast to manage', 'Keep the strings taut, but not too tight.']
      ],
      needs: { 'plastic-whip': 'tutorial' },
      levels: [
        ['ladder', '1A trick 17'],
        ['sa', 'Trick 29'],
        ['gioy', 'Lv 4'],
        ['j1a', 'Level 2, trick 8']
      ],
      tutorial: tricks('Uxgpo5xaY0M', 'How to do Gyroscopic Flop Yoyo Trick', 420, [5, 17])
    },
    {
      id: 'slack-trapeze',
      name: 'Slack trapeze',
      ja: 'スラックトラピーズ',
      track: 'whips',
      stage: 5,
      what: 'Throw a loose loop of string over your wrist and into the gap, then reopen the Trapeze.',
      steps: [
        'Land a Trapeze and hop it straight off.',
        'Pinch the string to open up slack and swing it over your wrist.',
        'Steer the outer string into the gap, then let go of the pinch.',
        'Swing the yo-yo round both hands to open back into Trapeze.'
      ],
      wrong: [
        [
          'Both strings go in the gap',
          'End with your throwing hand a little behind, so the wrist splits them.'
        ],
        ['It comes back wrapped round the axle', 'Swing round both hands, not only the other one.']
      ],
      needs: { trapeze: 'tutorial', laceration: 'own' },
      levels: [['gioy', 'Lv 5']],
      goal: ['2 times', 'gioy'],
      tutorial: tricks('13bVvd9b-fA', 'How to do Slack Trapeze Yoyo Trick', 208, [3, 10])
    },
    {
      id: 'hook',
      name: 'Hook',
      ja: 'フック',
      track: 'whips',
      stage: 5,
      what: 'A whip that hooks a loop round your finger and into the gap. Needs an unresponsive yo-yo.',
      steps: [
        'Throw a breakaway with an unresponsive yo-yo.',
        'Set your other first finger right beside the yo-yo and lift it up level.',
        'Whip the string in a smile shape under it, pulling to your chest halfway.',
        'Let that finger interrupt the string so it hooks round into the gap.'
      ],
      wrong: [
        ['You only get a laceration', 'Pull in halfway through so the string opens into a hoop.'],
        [
          'You cannot see the shape',
          'Practise the whip while holding the yo-yo still in your fingers.'
        ]
      ],
      needs: { laceration: 'own', breakaway: 'tutorial' },
      levels: [
        ['ladder', '1A trick 19'],
        ['sa', 'Trick 37'],
        ['gioy', 'Lv 5']
      ],
      tutorial: tricks(
        'Ce4PFvTQnF8',
        'How to do Hook and Hook Repeater Yoyo Tricks - Hidemasa Hook',
        467
      )
    },
    {
      id: 'suicide',
      name: 'Suicide catch',
      ja: 'スーサイドキャッチ',
      track: 'whips',
      stage: 5,
      what: 'Let go of a whole loop mid-swing and stab your finger back into it.',
      steps: [
        'Take the twists out of your string and land a Trapeze.',
        'Swing the yo-yo towards you and let the loop off your finger just before it arrives.',
        'The yo-yo passes and the string opens into a small loop.',
        'Put your finger back through it.'
      ],
      wrong: [
        ['The loop twists shut', 'Untwist the string before you practise.'],
        [
          'You catch it only by luck',
          'Pick one timing, quick or late, and repeat it until it is steady.'
        ]
      ],
      needs: { trapeze: 'tutorial', laceration: 'own' },
      levels: [
        ['ladder', '1A trick 20'],
        ['gioy', 'Lv 6']
      ],
      goal: ['1 time', 'gioy'],
      tutorial: tricks('kYRnfQU8dJc', 'Learn the Suicide Yoyo Trick', 104, [3, 13])
    },
    {
      id: 'iron-whip',
      name: 'Iron whip',
      ja: 'アイアンウィップ',
      track: 'whips',
      stage: 5,
      what: 'Pop slack out of a Trapeze and roll your wrist so the whip drops onto the yo-yo.',
      steps: [
        'Check your string twist and land a Trapeze.',
        'Grab the string straight across from your throwing hand, fists facing each other.',
        'Pull apart to pop it up and push the string forward to make slack.',
        'Turn your palm up, then roll your wrist so the whip comes down on the yo-yo.'
      ],
      wrong: [
        ['The pop is lopsided', 'Keep both fists level and even.'],
        ['The whip will not form', 'Check the string twist. Learning the Jade Whip first helps.']
      ],
      needs: { 'plastic-whip': 'own', trapeze: 'tutorial' },
      levels: [
        ['ladder', '1A trick 21'],
        ['gioy', 'Lv 6']
      ],
      goal: ['1 time', 'gioy'],
      tutorial: tricks('tyE4NKsYDV8', 'How to do the Iron Whip Yoyo Trick', 93, [2, 8])
    },

    {
      id: 'finger-grind',
      name: 'Finger grind',
      track: 'grinds',
      stage: 4,
      what: 'Rest the spinning yo-yo on your fingertip. Only with an unresponsive yo-yo.',
      steps: [
        'Use a yo-yo that never comes back on a tug, and throw a hard breakaway.',
        'Catch it on the edge of your first finger, finger tipped slightly down.',
        'Keep the finger in line with the gap.',
        'Slide it off and back onto the string.'
      ],
      wrong: [
        ['It shoots up your arm', 'Tip your finger down a little more.'],
        ['It leans and falls', 'Line your finger up with the gap and correct with small turns.']
      ],
      needs: { bind: 'own', breakaway: 'tutorial' },
      levels: [['sa', 'Trick 32']],
      tutorial: tricks(
        '67I7h-lPFBQ',
        'Grind Yoyo Tricks Introduction - Finger Grinds 1A Yoyo Trick',
        325
      )
    },
    {
      id: 'throwhand-grind',
      name: 'Throwhand grind',
      ja: 'スローハンドグラインド',
      track: 'grinds',
      stage: 5,
      what: 'Pop the yo-yo from Trapeze onto the back of your hand, twice.',
      steps: [
        'Land a Trapeze and swing it out.',
        'Pop it over your other middle finger so it tips up onto the back of your hand.',
        'Let it grind for a moment and drop it back on the string.',
        'Swing over as in Matrix, grind once more and land in Trapeze.'
      ],
      wrong: [
        [
          'It will not stay on your hand',
          'Practise the plain catch on the hand before the whole trick.'
        ],
        ['You hang on to it too long', 'A short grind shows it. Then let it fall back.']
      ],
      needs: { 'finger-grind': 'own', trapeze: 'tutorial', matrix: 'tutorial' },
      levels: [
        ['ladder', '1A trick 24'],
        ['gioy', 'Lv 6']
      ],
      tutorial: expert(
        'mqAI7OMMzZ0',
        'How To Do The Throwhand Grind Yo Yo Trick - 18 How To Do Advanced YoYo Tricks Part 2',
        151,
        [39, 50]
      )
    },
    {
      id: 'finger-spin',
      name: 'Fingerspin',
      track: 'grinds',
      stage: 5,
      what: 'Balance the yo-yo flat on your fingertip while it spins like a plate.',
      steps: [
        'With a dimpled or bowl-shaped yo-yo, throw hard across your body at a slight tilt.',
        'Meet the high point of the cup with your fingertip and move down with it.',
        'Keep that finger soft, not stiff.',
        'Hold your throwing hand up so the string stays off the lower side.'
      ],
      wrong: [
        ['It dies almost at once', 'Throw much harder. A grind eats spin fast.'],
        [
          'The string winds tight round your finger',
          'Raise your throwing hand. It can hurt, so keep the string clear.'
        ]
      ],
      needs: { 'finger-grind': 'own' },
      levels: [['sa', 'Trick 34']],
      tutorial: tricks(
        'srZ1xcE05Dw',
        'How to do Yoyo Finger Spins - Horizontal Yoyo Trick',
        819,
        [4, 15]
      )
    },

    {
      id: 'inside-loop',
      name: 'Inside loop',
      ja: 'インサイドループ',
      track: 'loops',
      stage: 1,
      what: 'Throw it out again and again without catching. Use a narrow yo-yo that snaps back on a tug.',
      steps: [
        'Throw a forward pass.',
        'As it comes back, curl your hand in and pull it past the inside of your wrist.',
        'Flick it straight back out without catching it, keeping the string tight.'
      ],
      wrong: [
        ['It just drops', 'You start late. Begin while it is still on the way back.'],
        ['The loops grow and hit your chest', 'You start early. Wait a little longer.']
      ],
      needs: { 'forward-pass': 'tutorial' },
      levels: [
        ['jb12', 'Set 1, trick 10'],
        ['ladder', '2A trick 5']
      ],
      goal: ['5 loops or more for set 2', 'jb12'],
      tutorial: tricks(
        'dFBKNwssCio',
        'Learn to Loop - Beginner Looping Yoyo Trick',
        516,
        [201, 212]
      )
    },
    {
      id: 'outside-loop',
      name: 'Outside loop',
      ja: 'アウトサイドループ',
      track: 'loops',
      stage: 1,
      what: 'The same loop, passing round the outside of your wrist.',
      steps: [
        'Get your inside loops steady first.',
        'Flick it out so it comes round behind the back of your hand, on the outside.',
        'Slip one outside loop in between inside loops, then add more.'
      ],
      wrong: [
        ['It keeps looping on the inside', 'That is habit. Send the string round the outer side.']
      ],
      needs: { 'inside-loop': 'tutorial' },
      levels: [
        ['jb12', 'Set 2, trick 9'],
        ['ladder', '2A trick 6']
      ],
      goal: ['5 loops or more', 'jb12'],
      tutorial: expert(
        'BHrR5_9g1lo',
        'How to Do Outside Loop Yo Yo Tricks - 09 How to Do Looping Yo Yo Tricks',
        99,
        [31, 39]
      )
    },
    {
      id: 'time-warp',
      name: 'Time warp',
      ja: 'タイムワープ',
      track: 'loops',
      stage: 1,
      what: 'Around the world that stops halfway and goes back the other way.',
      steps: [
        'Throw a strong Around the World.',
        'As it comes round, check it with your hand but do not catch it.',
        'Flick it back over the way it came.',
        'Let it make the circle backwards, then catch.'
      ],
      wrong: [
        ['It dies at the turn', 'Give a quick flick and help it round with your hand.'],
        ['The circle is out of control', 'Get Around the World solid before you add the reverse.']
      ],
      needs: { 'around-the-world': 'tutorial' },
      levels: [
        ['jb12', 'Set 2, trick 10'],
        ['ladder', '2A trick 7']
      ],
      tutorial: expert(
        'WCezNs8nqu4',
        'How to Do Time Warp Yo Yo Tricks - 13 How to Do Looping Yo Yo Tricks',
        89,
        [14, 24]
      )
    },
    {
      id: 'hop-the-fence',
      name: 'Hop the fence',
      ja: 'ホップザフェンス',
      track: 'loops',
      stage: 2,
      what: 'Flip the yo-yo over the top of your hand, again and again, downwards.',
      steps: [
        'Throw straight down.',
        'As it comes back near your hand, push your hand forward over the top of it.',
        'Let it flip over and go down again, without catching.'
      ],
      wrong: [
        ['The flip is hard to steer', 'Turn your hand over together with the yo-yo.'],
        ['The string gets tight', 'That happens right-handed. Untwist it now and then.']
      ],
      needs: { 'inside-loop': 'own' },
      levels: [
        ['jb34', 'Set 3, trick 6'],
        ['ladder', '2A trick 8']
      ],
      goal: ['5 times or more', 'jb34'],
      tutorial: tricks('suOq8eoGRxo', 'Hop the Fence Yoyo Trick - Learn How', 91, [3, 8])
    },
    {
      id: 'planet-hops',
      name: 'Planet hops',
      ja: 'プラネットホップ',
      track: 'loops',
      stage: 2,
      what: 'Looping flips that go to one side of your hand and then the other in turn.',
      steps: [
        'Throw down at the floor with your wrist bent and first finger pointing out.',
        'As it comes back, flip it over to the side away from the string.',
        'Flip the other way next time: forward, then back.'
      ],
      wrong: [
        ['It turns into a loop', 'You flipped to the side the string climbs on. Go the other way.'],
        ['The flips drift off line', 'Keep your finger square to the yo-yo.']
      ],
      needs: { 'inside-loop': 'tutorial' },
      levels: [
        ['jb34', 'Set 3, trick 8'],
        ['ladder', '2A trick 9']
      ],
      goal: ['3 times there and back or more', 'jb34'],
      tutorial: tricks(
        '2zpvKam36Uc',
        'Learn the yoyo trick Planet Hops AKA Looping Flips',
        169,
        [3, 9]
      )
    },
    {
      id: 'sidewinder',
      name: 'Sidewinder',
      ja: 'サイドワインダー',
      track: 'loops',
      stage: 2,
      what: 'Let a sleeping yo-yo spin on its side to tighten or loosen a twisted string.',
      steps: [
        'Throw a good sleeper.',
        'Swing it slowly out to one side.',
        'Near the top, draw it a little towards you so it rises level with your hand.',
        'Let it spin flat: out to the right loosens the string, to the left tightens it.'
      ],
      wrong: [
        ['The twist gets worse', 'You used the wrong side. Right loosens, left tightens.'],
        ['It never gets up level', 'Move slowly and add the small pull at the top.']
      ],
      needs: { sleeper: 'tutorial', 'inside-loop': 'own' },
      levels: [
        ['jb34', 'Set 3, trick 9'],
        ['ladder', '2A trick 10']
      ],
      goal: ['Done to both sides', 'jb34'],
      tutorial: tricks(
        'fl2r0ODW_os',
        'Learn the Sidewinder yoyo trick to adjust string tension while two-handing',
        87,
        [3, 11]
      )
    },
    {
      id: 'two-handed-loops',
      name: 'Two-handed loops',
      ja: '2ハンドインサイドループ',
      track: 'loops',
      stage: 2,
      what: 'A yo-yo in each hand, both looping.',
      steps: [
        'Get loops solid with your weaker hand on its own.',
        'Start that hand looping, then bring in your strong one.',
        'Choose to loop them together or strictly in turn.'
      ],
      wrong: [
        ['Both fall apart', 'Go back and drill the weaker hand alone.'],
        [
          'The hands drift out of time',
          'Aim for cleanly together or cleanly in turn, nothing between.'
        ]
      ],
      needs: { 'inside-loop': 'tutorial' },
      levels: [
        ['jb34', 'Set 4, trick 4'],
        ['ladder', '2A trick 16']
      ],
      goal: ['5 or more, taking turns', 'jb34'],
      tutorial: tricks('LPdN6tw0HAM', 'Learn how to do Two-handed Loops', 101, [2, 5])
    },
    {
      id: 'shoot-the-moon',
      name: 'Shoot the moon',
      track: 'loops',
      stage: 3,
      what: 'A loop that goes straight up above your hand. Also listed as Reach for the Moon.',
      steps: [
        'Throw it out and up, about halfway between level and straight up.',
        'As it comes back, send it just below your hand.',
        'Lift your hand a little as it passes, so it shoots straight up.',
        'Cushion it at the top and keep your wrist at a right angle.'
      ],
      wrong: [
        [
          'It goes forward instead of up',
          'Your first throw was too steep. Aim about 45 to 60 degrees.'
        ],
        ['You cannot push it up', 'Your first throw was too flat. Start it higher.']
      ],
      needs: { 'planet-hops': 'tutorial' },
      levels: [['ladder', '2A trick 12']],
      tutorial: tricks('Sx8EDfel-Dw', 'Shoot the Moon Yoyo Trick', 185, [3, 9])
    },
    {
      id: 'punching-bags',
      name: 'Punching bags',
      track: 'loops',
      stage: 3,
      what: 'Hop the fence aimed straight out in front of you.',
      steps: [
        'Get Hop the Fence solid.',
        'Send the same motion further forward each time instead of down.',
        'As it comes back, draw your hand in a touch, then punch it out again.',
        'Push a little above your target, since it drops on the way back.'
      ],
      wrong: [
        [
          'It will not come back well',
          'Use a very responsive yo-yo and a slightly shorter string.'
        ],
        ['The string keeps tightening', 'As with Hop the Fence, untwist it now and then.']
      ],
      needs: { 'hop-the-fence': 'tutorial' },
      levels: [['ladder', '2A trick 15']],
      tutorial: tricks('lSOkQsrO2Go', 'Learn how to do the Punching Bags Yoyo Trick', 177, [3, 11])
    },
    {
      id: 'vertical-punches',
      name: 'Two-handed vertical punches',
      ja: '2ハンドバーティカルパンチ',
      track: 'loops',
      stage: 3,
      what: 'Loops punched straight up with a yo-yo in each hand.',
      steps: [
        'Get Shoot the Moon going straight up with each hand.',
        'Enter from it, or throw straight up and slightly behind you.',
        'Tilt the path by moving your right hand a little right, left hand a little left.',
        'Keep punching up, one hand first, then both.'
      ],
      wrong: [
        ['Gravity beats you', 'Punch faster. Build the speed with one hand first.'],
        [
          'Your back aches from leaning',
          'Practise lying back in a chair or on the floor, then stand up again.'
        ]
      ],
      needs: { 'shoot-the-moon': 'tutorial', 'two-handed-loops': 'own' },
      levels: [
        ['j2a', 'Level 1, trick 10'],
        ['ladder', '2A trick 14']
      ],
      goal: ['10 or more, taking turns', 'j2a'],
      tutorial: tricks(
        'droDL8PLbEY',
        'Vertical Punches Two-Handed 2A Yoyo Trick - Learn How',
        191,
        [3, 9]
      )
    },
    {
      id: 'inside-outside',
      name: 'Two-handed inside-outside loops',
      ja: '2ハンドインアウトループ',
      track: 'loops',
      stage: 4,
      what: 'Both hands switching between inside and outside loops.',
      steps: [
        'Learn inside and outside loops with each hand on its own.',
        'With both looping, send one loop inside and the next outside.',
        'Start with the hands in time, then try them in turn.'
      ],
      wrong: [['One side keeps breaking down', 'Drill that hand alone until both feel as easy.']],
      needs: { 'two-handed-loops': 'own', 'outside-loop': 'tutorial' },
      levels: [['j2a', 'Level 2, trick 6']],
      goal: ['10 sets or more, one inside plus one outside counting as a set', 'j2a'],
      tutorial: tricks('Ujih9yDNIkY', 'Inside-Outside Loops Two-Handed Yoyo Trick', 79, [4, 11])
    }
  ]
};
