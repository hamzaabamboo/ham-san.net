import type { Hobby } from './types';
import { yoyoStringTricks } from './yoyo-string-tricks';
import { yoyoStyles } from './yoyo-styles';
import { expert, film, tricks, yt } from './yoyo-tutorial';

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
    { id: 'loops', name: 'Loops', ja: 'ルーピングトリック' },
    { id: 'styles', name: '3A, 4A, 5A' }
  ],
  stages: [
    {
      name: 'First throws',
      basis:
        'App grouping, guided by SkillAddicts ladder 1 to 4 and Japan Yo-Yo Federation basic set 1'
    },
    {
      name: 'Basics',
      basis: 'App grouping, guided by Japan Yo-Yo Federation basic sets 1 and 2 (no bind allowed)'
    },
    {
      name: 'String tricks',
      basis: 'App grouping, guided by Japan Yo-Yo Federation basic sets 3 and 4'
    },
    {
      name: 'Combos',
      basis:
        'App grouping, guided by Japan Yo-Yo Federation 1A and 2A level 1, GIOY list Lv 1 and 2'
    },
    {
      name: 'Whips and hops',
      basis: 'App grouping, guided by Japan Yo-Yo Federation level 2, GIOY list Lv 3 and 4'
    },
    { name: 'Advanced', basis: 'App grouping, guided by GIOY list Lv 5 and 6' },
    {
      name: 'Pro',
      basis: 'App grouping, guided by GIOY list Lv 7 and 8, the end of the 1A Sport Ladder'
    }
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
    },
    magicDrop: {
      title: 'YoTricks: Magic Drop and Shockwave, including the rejection and back-string catch',
      url: 'https://yoyotricks.com/yoyo-tricks/magic-drop/'
    },
    jadeWhip: {
      title: 'YoTricks: Jade Whip, the wrist motion recommended by the Iron Whip tutorial',
      url: 'https://yoyotricks.com/yoyo-tricks/jade-whip/'
    },
    kamikazeEntry: {
      title: 'YoTricks: Kamikaze Sport Ladder entry and thumb release',
      url: 'https://yoyotricks.com/yoyo-trick-sport-ladder/1a-22-kamikaze/13659/'
    },
    milkCow: {
      title:
        'YoTricks: Milk the Cow, the two-handed Hop the Fence preparation for Vertical Punches',
      url: 'https://yoyotricks.com/yoyo-tricks/milk-the-cow/'
    },
    houdiniMount: {
      title: 'YoTricks: Houdini Mount, replacing only the first Double or Nothing pass',
      url: 'https://yoyotricks.com/yoyo-tricks/houdini-mount/'
    },
    wristHelp: {
      title: 'YoTricks: Wrist Mount, including its opposite-index underpass',
      url: 'https://www.youtube.com/watch?v=Z87hfaNGEEo'
    },
    kentei: {
      title: 'Japan Yo-Yo Federation: yo-yo grades (ヨーヨー検定), 10級 to 3級',
      url: 'https://www.jyyf.org/kentei'
    },
    list1a: {
      title: 'REWIND trick database: 1A tricks by level',
      url: 'https://trick.yoyorewind.com/en/1a/'
    },
    list2a: {
      title: 'REWIND trick database: 2A tricks by level',
      url: 'https://trick.yoyorewind.com/en/2a/'
    },
    list3a: {
      title: 'REWIND trick database: 3A tricks by level',
      url: 'https://trick.yoyorewind.com/en/3a/'
    },
    list4a: {
      title: 'REWIND trick database: 4A tricks by level',
      url: 'https://trick.yoyorewind.com/en/4a/'
    },
    list5a: {
      title: 'REWIND trick database: 5A tricks by level',
      url: 'https://trick.yoyorewind.com/en/5a/'
    },
    ripcordHelp: {
      title: 'REWIND trick database: Ripcord, both ways',
      url: 'https://trick.yoyorewind.com/en/ripcord/'
    },
    tajimaHelp: {
      title: "REWIND trick database: Tajima's Bound",
      url: 'https://trick.yoyorewind.com/en/tajimabound/'
    },
    pinwheelHelp: {
      title: 'YoTricks: Pinwheel, with the pinch and the line of the throw',
      url: 'https://yoyotricks.com/yoyo-tricks/pinwheel/1007/'
    },
    warpHelp: {
      title: 'REWIND trick database: Warp Drive',
      url: 'https://trick.yoyorewind.com/en/warpdrive/'
    },
    warpText: {
      title: 'YoTricks: Warp Drive, where to stop the circle',
      url: 'https://yoyotricks.com/yoyo-tricks/warp-drive/4540/'
    },
    twoSleepers: {
      title: 'REWIND trick database: 2H Sleeper',
      url: 'https://trick.yoyorewind.com/en/2hsleeper/'
    },
    start3a: {
      title: 'REWIND: getting started with 3A',
      url: 'https://yoyorewind.com/en/yo-yo-knowledge/try/3a/'
    },
    passMount: {
      title: 'REWIND trick database: Forward Pass Mount',
      url: 'https://trick.yoyorewind.com/en/forwardpassmount/'
    },
    start4a: {
      title: 'REWIND: getting started with 4A',
      url: 'https://yoyorewind.com/en/yo-yo-knowledge/try/4a/'
    },
    throw4a: {
      title: 'YoTricks: the basic throw for off-string yo-yos',
      url: 'https://yoyotricks.com/yoyo-tricks/basic-throw-for-offstring-yoyos/2845/'
    },
    tilt4a: {
      title: 'REWIND trick database: OS Tilt Correction',
      url: 'https://trick.yoyorewind.com/en/ostiltcorrection/'
    },
    switch5a: {
      title: 'REWIND trick database: Trapeze Switch',
      url: 'https://trick.yoyorewind.com/en/trapezeswitch/'
    },
    start5a: {
      title: 'REWIND: getting started with the counterweight',
      url: 'https://yoyorewind.com/en/yo-yo-knowledge/try/5a/'
    },
    hold5a: {
      title: 'YoTricks: how to hold, throw and catch a freehand yo-yo',
      url: 'https://yoyotricks.com/yoyo-tricks/freehand-fundamentals/holding-a-freehand-yoyo/2923/'
    },
    brother5a: {
      title: 'YoTricks: Switch Trapeze and his Brother, with the plain switch first',
      url: 'https://yoyotricks.com/yoyo-tricks/switch-trapeze-brother/166725/'
    },
    turn5a: {
      title: 'REWIND trick database: Three-Sixty',
      url: 'https://trick.yoyorewind.com/en/5a360/'
    },
    fsrule: {
      title: 'Japan Yo-Yo Federation: freestyle rules and scoring, 2019 to 2026',
      url: 'https://www.jyyf.org/fsrule'
    },
    music: {
      title: 'Japan Yo-Yo Federation: songs for the preliminary round',
      url: 'https://www.jyyf.org/competition/jyyfmusic'
    },
    league: {
      title: 'Japan Yo-Yo League 2026: 1A to 5A divisions',
      url: 'https://jl26.yoyocontest.jp/contest/fs-a/'
    },
    worlds: {
      title: 'International Yo-Yo Federation: freestyle rules, World Contest 2026',
      url: 'https://iyyf.org/wyyc2026-rules/2026-freestyle-rules/'
    }
  },
  skills: [
    {
      id: 'string',
      name: 'String length and slipknot',
      ja: 'ストリングカット',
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
      ja: 'ハンドワインド',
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
      levels: [
        ['kentei', '10級'],
        ['sa', 'Trick 1']
      ],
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
        ['kentei', '9級'],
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
        'Hold your throwing arm at your side with the back of your throwing hand facing forwards.',
        'Release the yo-yo as your throwing hand swings forwards past your hip.',
        'Give a small tug at the end of the string.',
        'Turn your throwing hand palm up. Let the yo-yo drop into your throwing hand.'
      ],
      wrong: [
        ['It goes out and just drops', 'You let go late. Release a bit earlier.'],
        ['It swings off round a circle', 'You let go early. Find the release by your hip.']
      ],
      needs: { sleeper: 'own', 'gravity-pull': 'tutorial' },
      levels: [
        ['kentei', '9級'],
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
      what: 'A sideways throw across your body that opens most side-on string tricks.',
      steps: [
        'Hold the yo-yo as for a throw. Turn your hand a little right if right-handed, left if left-handed.',
        'Lift your throwing elbow out to the side.',
        'Let the yo-yo roll off the side of your throwing hand and swing across your body.'
      ],
      wrong: [
        [
          'Turning your body feels awkward',
          'Stand square. Let the angle of your throwing hand send the yo-yo across.'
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
        ['kentei', '9級'],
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
      ja: 'サイドアラウンド',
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
      ja: 'ウォーク・ザ・ドッグ',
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
        'Tug; as the yo-yo nears your hand, release the string and let it fly past.',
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
        'Land a Trapeze with the yo-yo still spinning.',
        'Move your throwing hand under the yo-yo. Its strand now runs below the yo-yo.',
        'Pinch the top strand with your other hand.',
        'Lift your other hand slightly until the string starts to grab.',
        'Lower your other hand. Raise your throwing hand.',
        'Release the pinch. Catch the yo-yo.'
      ],
      wrong: [
        ['Nothing grabs', 'Lift a touch more, until the string starts winding on the axle.'],
        ['You let go too soon', 'Wait for the tug in your fingers before you release.']
      ],
      needs: { trapeze: 'tutorial', sleeper: 'own' },
      levels: [
        ['kentei', '1A, 7級'],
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
        'Make an L with your throwing hand.',
        "Lay the string over the far side of your throwing hand's thumb.",
        'With your other hand, pull out the string between that thumb and the middle finger, like a slingshot.',
        'Pass your other hand through that loop.',
        "Pinch the hanging strand with your other hand's thumb and index finger.",
        'Pull that single strand back through the loop and keep hold of it. Let the other strands go.',
        'Turn your throwing hand until its thumb points straight down. The strings cross.',
        "Pinch the hanging strand with your throwing hand's index and middle fingers. Turn both hands sideways."
      ],
      wrong: [
        ['The tower is lopsided', 'Adjust the tension until the parts come out even.'],
        [
          'The spin runs out',
          'Learn the shape with a still yo-yo. Add a strong Sleeper once it is familiar.'
        ]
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
        'Pinch the string just above the yo-yo with your throwing hand.',
        'Move your other hand below the yo-yo with its fingers pointing forward.',
        'Spread the fingers of your other hand to open the cradle.',
        'Rock the yo-yo through the cradle.',
        'Release the cradle strings. Catch the yo-yo.'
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
        'Throw a hard Sleeper.',
        "Push the string forwards with your other hand's index finger, starting on the side nearest your body.",
        'Your throwing hand is now the lower one. Lift the yo-yo onto the string just above its middle finger.',
        'Pull your hands apart vertically. The yo-yo should climb the string.',
        'Toss the yo-yo off the string at the top.'
      ],
      wrong: [
        [
          'It bounces on the way up',
          'Keep your throwing hand a little in front of your other hand.'
        ],
        ['It tilts and loses spin', 'Pull straight up and down.']
      ],
      needs: { sleeper: 'tutorial' },
      levels: [
        ['kentei', '8級'],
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
        "Pinch the top of the cradle with your throwing hand's thumb and index finger.",
        'Swing the yo-yo towards your body in full circles around the cradle.',
        'Release the cradle strings. Catch the yo-yo.'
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
      goal: ['3 back-and-forth rocks, then 3 full turns or more', 'jb34'],
      tutorial: expert(
        'PZTaZa5OQMs',
        'Learn the "Dizzy Baby" Yoyo trick - YoYoExpert Tutorials',
        104,
        [82, 91]
      )
    },

    ...yoyoStringTricks,
    ...yoyoStyles,
    {
      id: 'finger-grind',
      name: 'Finger grind',
      track: 'grinds',
      stage: 4,
      what: 'Rest the spinning yo-yo on your fingertip. Only with an unresponsive yo-yo.',
      steps: [
        'Use a fully unresponsive yo-yo. Throw a hard breakaway and land a Trapeze.',
        'Hop it off. Hook the string with your other index finger and let the yo-yo hang.',
        'Extend your throwing index and middle fingers. Catch on the index edge, tipped down and in line with the gap.',
        'Slide onto the string below. Straighten your other index finger to return to Trapeze.'
      ],
      wrong: [
        ['It shoots up your arm', 'Tip your finger down a little more.'],
        ['It leans and falls', 'Line your finger up with the gap and correct with small turns.']
      ],
      needs: { bind: 'own', breakaway: 'tutorial', trapeze: 'tutorial' },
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
      what: 'Pop the yo-yo from Trapeze onto the back of your throwing hand, twice.',
      steps: [
        'Land a Trapeze. Swing the yo-yo out.',
        "Pop it over your other hand's middle finger onto the back of your throwing hand.",
        'Let it grind briefly. Drop it back onto the string.',
        'Do the reverse flip from Matrix. Its swing throws the yo-yo up into a second grind. Land a Trapeze.'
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
      ja: 'フィンガースピン',
      track: 'grinds',
      stage: 5,
      what: 'Balance the yo-yo flat on your fingertip while it spins like a plate.',
      steps: [
        'Use an unresponsive yo-yo with a bowl or a dimple in its cup. On a flat cup your finger wanders.',
        'Throw hard across your body at a slight tilt.',
        "Meet the high point inside the cup with your other hand's index fingertip.",
        'Move that fingertip down with the yo-yo.',
        'Keep that finger relaxed.',
        'Raise your throwing hand so the string stays off the lower side.',
        'To bind, bring the yo-yo towards your neck and swing the string over your shoulder, both strands on it.',
        'Feed the string into the gap from the inside.',
        'Pull your throwing hand outwards to bind.'
      ],
      wrong: [
        ['It dies almost at once', 'Throw much harder. A grind eats spin fast.'],
        [
          'The string winds tight round your finger',
          "Raise your throwing hand to keep the string clear of your other hand's index finger."
        ]
      ],
      needs: { 'finger-grind': 'own', bind: 'own' },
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
      what: 'Use a narrow yo-yo that returns on a tug to loop without a catch.',
      steps: [
        'Throw a Forward Pass.',
        'Curl your throwing hand in as the yo-yo returns, pulling it past the inside of your throwing wrist.',
        'Flick the yo-yo straight back out without a catch. Keep the string tight.'
      ],
      wrong: [
        ['It just drops', 'You start late. Begin while it is still on the way back.'],
        ['The loops grow and hit your chest', 'You start early. Wait a little longer.']
      ],
      needs: { 'forward-pass': 'tutorial' },
      levels: [
        ['kentei', '2A, 7級'],
        ['jb12', 'Set 1, trick 10, 1 loop'],
        ['jb12', 'Set 2, trick 8, 5 loops'],
        ['ladder', '2A trick 5']
      ],
      goal: ['5 loops or more for set 2 of the federation test; set 1 asks for one', 'jb12'],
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
        ['kentei', '2A, 7級'],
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
        ['kentei', '2A, 5級'],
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
        ['kentei', '2A, 7級'],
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
        "Throw straight down with your throwing wrist bent and your throwing hand's middle finger pointing out.",
        'Flip backwards as the yo-yo returns if the string winds up the front.',
        'Flip forwards on the next return if the string winds up the back.',
        "Keep your middle finger perpendicular to the yo-yo's motion, its string loop in line with the gap."
      ],
      wrong: [
        ['It turns into a loop', 'You flipped to the side the string climbs on. Go the other way.'],
        [
          'The flips drift off line',
          "Line up the string loop on your middle finger with the yo-yo's gap."
        ]
      ],
      needs: { 'inside-loop': 'own' },
      levels: [
        ['kentei', '2A, 5級'],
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
      what: 'Move a sleeping yo-yo to either side so the string spins out, loosening or tightening it.',
      steps: [
        'Throw a strong Sleeper.',
        'Swing the yo-yo slowly out to one side.',
        'Draw it slightly towards your body near the top so it rises level with your throwing hand.',
        'Let the string spin out. Right loosens it and left tightens it for a right-handed throw.'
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
      id: 'warp-drive',
      name: 'Warp drive',
      ja: 'ワープドライブ',
      track: 'loops',
      stage: 3,
      what: 'Loops with an Around the World in between, all without a catch.',
      steps: [
        'Check that nobody stands in front of you or behind you.',
        'Loop until the loops run straight.',
        'Send the next one out hard, and give a little with your hand at the end so that it sleeps.',
        'Let it go once all the way round.',
        'Stop it slowly only when it is in front of you again. There it comes back.',
        'Catch it at first. Later flip it straight into the next loop or the next circle.'
      ],
      wrong: [
        [
          'It comes back halfway round',
          'It returns wherever you stop it. Do not slow it down before it is in front of you.'
        ],
        ['It does not sleep', 'Soften the end of the throw with your hand.']
      ],
      needs: { 'inside-loop': 'tutorial', 'around-the-world': 'tutorial' },
      levels: [
        ['kentei', '2A, 4級, out of a forward pass'],
        ['list2a', 'Level 2']
      ],
      goal: ['Once or more', 'kentei'],
      read: ['warpText', 'warpHelp'],
      tutorial: film('3yLT3IqALt4', 'YoTricks', 'Warp Drive Looping Yoyo Trick')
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
        ['kentei', '2A, 3級'],
        ['jb34', 'Set 4, trick 4'],
        ['ladder', '2A trick 16']
      ],
      goal: ['5 or more, taking turns', 'jb34'],
      tutorial: tricks('LPdN6tw0HAM', 'Learn how to do Two-handed Loops', 101, [2, 5])
    },
    {
      id: 'shoot-the-moon',
      name: 'Shoot the moon',
      ja: 'シュートザムーン',
      track: 'loops',
      stage: 3,
      what: 'A loop thrown straight up above your hand, also called Reach for the Moon.',
      steps: [
        'Throw the yo-yo out at 45 to 60 degrees above horizontal.',
        'Send the returning yo-yo just below your throwing hand.',
        'Lift your throwing hand a little as the yo-yo passes to send it straight up.',
        'At the peak, lower your hand a little to cushion it, then repeat from step 2. Keep your wrist bent at 90°.'
      ],
      wrong: [
        ['It goes forward instead of up', 'Your first throw was too steep. Stay below 60 degrees.'],
        ['You cannot push it up', 'Your first throw was too flat. Start it higher.'],
        [
          'It comes down on your face',
          'Hold your hand a little above and in front of your head, and be ready to move your head aside.'
        ]
      ],
      needs: { 'planet-hops': 'tutorial' },
      levels: [
        ['kentei', '2A, 3級'],
        ['ladder', '2A trick 12']
      ],
      tutorial: tricks('Sx8EDfel-Dw', 'Shoot the Moon Yoyo Trick', 185, [3, 9])
    },
    {
      id: 'punching-bags',
      name: 'Punching bags',
      ja: 'パンチングバッグ',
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
        'Practise fast, alternating Hop the Fence with both hands. This is Milk the Cow.',
        'Enter from a straight-up Shoot the Moon, or throw upwards and slightly behind you to the end of the string.',
        'Move your right hand a little right and your left hand a little left to tilt the path.',
        'Punch straight up with one hand first, then both.'
      ],
      wrong: [
        ['Gravity beats you', 'Punch faster. Build the speed with one hand first.'],
        [
          'Your back aches from leaning',
          'Practise leaning back in a chair. Keep the yo-yo clear of your face and stop when it slows down.'
        ]
      ],
      needs: {
        'shoot-the-moon': 'tutorial',
        'hop-the-fence': 'milkCow',
        'two-handed-loops': 'milkCow'
      },
      levels: [
        ['j2a', 'Level 1, trick 10'],
        ['ladder', '2A trick 14']
      ],
      goal: ['10 or more, taking turns', 'j2a'],
      read: ['milkCow'],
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
