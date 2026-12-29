import type { Skill } from './types';
import { film, tricks } from './yoyo-tutorial';

export const yoyoStringTricks: Skill[] = [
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
      ['kentei', '1A, 7級'],
      ['jb34', 'Set 3, trick 4'],
      ['ladder', '1A trick 7'],
      ['sa', 'Trick 18']
    ],
    tutorial: tricks('3_-zympXLB8', 'Learn Man on the Flying Trapeze Yoyo Trick', 131, [3, 8])
  },
  {
    id: 'pinwheel',
    name: 'Side throw pinwheel',
    ja: 'サイドスローピンホイール',
    track: 'mounts',
    stage: 2,
    what: 'Pinch the string and let the sleeping yo-yo turn in circles in front of you, like a windmill.',
    steps: [
      'Throw a breakaway and hold out your other hand as for a Trapeze.',
      'As the yo-yo passes under that hand, drop the finger and pinch the string.',
      'Open the fingers again so that the yo-yo can go on round.',
      'Keep the circle on the line of your throw, and let it turn the way it came.',
      'Go on into a Trapeze, or bind.'
    ],
    wrong: [
      [
        'The spin dies at once',
        'It turns the wrong way, or the circle has left the line of the throw.'
      ],
      ['It lands back on the string', 'Pull your other hand back a little.']
    ],
    needs: { trapeze: 'tutorial' },
    levels: [
      ['jb12', 'Set 2, trick 3'],
      ['kentei', '3A, 6級, with each hand']
    ],
    goal: ['3 turns or more', 'jb12'],
    read: ['pinwheelHelp'],
    tutorial: film('zLghtef6N8s', 'YoTricks', 'Pinwheel Yoyo Trick - Learn how')
  },
  {
    id: 'brain-twister',
    name: 'Brain twister',
    ja: 'ブレインツイスター',
    track: 'mounts',
    stage: 2,
    what: 'A front mount where the yo-yo somersaults over and over between your hands.',
    steps: [
      "Hold your other hand's index finger sideways and still.",
      'Throw so the yo-yo swings out and back, bringing its string against that finger.',
      'Pull up with your throwing hand to land the yo-yo on the front strand.',
      'Bring your hands together.',
      "Push your throwing hand's middle finger just below your other hand's index finger to start a flip.",
      "Swing the yo-yo forwards after the flips. Pull your other hand's index finger down to dismount."
    ],
    wrong: [
      [
        'You miss left or right',
        'Keep your other hand still. Correct the alignment with your throwing hand.'
      ],
      ['The flips never start', 'Give it a swing forward first for some momentum.']
    ],
    needs: { elevator: 'own' },
    levels: [
      ['kentei', '1A, 7級'],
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
    ja: 'トラピーズ＆ブラザー',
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
    ja: 'スプリットボトムマウント',
    track: 'mounts',
    stage: 2,
    what: 'The one and a half front mount. Most front-style tricks start here.',
    steps: [
      "Throw. Put your other hand's index finger between the string and your body and lift the string.",
      "Hold your throwing hand's first finger just above the yo-yo, not on the string.",
      'Swing the yo-yo, and as it comes back, lift the other hand a little.',
      'It flips over your throwing finger and lands on the string.'
    ],
    wrong: [
      ['You chase it with the throwing hand', 'Hold that hand still. The other hand does the work.']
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
      'Pass your other hand under the yo-yo from a Split Bottom Mount.',
      'Land the yo-yo on the strand that this hand brought under it, the one furthest from you.',
      "Push your other hand's index finger forwards into the two strands.",
      'Pass your throwing hand under the yo-yo. Land on the same strand.',
      "Push your throwing hand's index finger into the strands.",
      'Flip three times. Pull that index finger out to dismount.'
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
      ['kentei', '1A, 6級'],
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
      'Throw a strong Breakaway.',
      "Guide the string over your other hand's index, your throwing hand's index, then your other hand's index again.",
      'Land only on the strand furthest from your body.',
      "Free your throwing hand's index finger. Swing outwards. Pull your throwing hand down to flip the yo-yo off."
    ],
    wrong: [
      ['It does not get all the way round', 'Throw a harder breakaway.'],
      ['The dismount tangles', 'You landed on the wrong strand. Aim for the far one.']
    ],
    needs: { trapeze: 'own', breakaway: 'tutorial' },
    levels: [
      ['kentei', '1A, 6級'],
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
      'Land on the far string, the one coming straight from the yo-yo. Swing off and round to a Trapeze.'
    ],
    wrong: [
      ['It is too fast to land', 'Stop it, swing it gently and pull it on with your other hand.']
    ],
    needs: { trapeze: 'own', breakaway: 'tutorial' },
    levels: [
      ['kentei', '1A, 5級'],
      ['gioy', 'Lv 1']
    ],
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
      "Start a 1.5 mount around your other hand's index finger.",
      "Wrap the string around your throwing wrist, behind your throwing hand's thumb.",
      "Swing over your other hand's index finger into the triangle.",
      'Land on the strand coming directly from the yo-yo.',
      "Push your other hand's index into the back strand. Pop the yo-yo towards your body."
    ],
    wrong: [
      ['You get a knot coming out', 'Pop it towards you, never away.'],
      [
        'There is no triangle to drop into',
        "Keep the string behind your throwing hand's thumb. That holds the triangle open."
      ]
    ],
    needs: { 'one-and-a-half': 'tutorial' },
    levels: [
      ['kentei', '1A, 4級'],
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
      ['kentei', '1A, 5級'],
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
      'Dismount, then push your throwing index finger into the string for a forward flip.',
      'Reverse flip: throwing hand forwards over the other index finger, so that its string rests on that finger.',
      'Swing the yo-yo towards you, between arms and body, and tug down lightly. Bring it home.'
    ],
    wrong: [
      ['The toss to the second mount misses', 'Practise that toss alone before you add the flips.']
    ],
    needs: { 'double-or-nothing': 'tutorial', trapeze: 'tutorial' },
    levels: [
      ['kentei', '1A, 5級'],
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
    id: 'ripcord',
    name: 'Ripcord',
    ja: 'リップコード',
    track: 'mounts',
    stage: 3,
    what: 'Two rolls over the double string open a front mount into a Trapeze, and two more close it again.',
    steps: [
      'Land a Split Bottom Mount. Two strings now run on your side of the yo-yo.',
      "Put your other hand's index finger against those two strings from the inside.",
      'Roll the yo-yo round that finger towards you and land it on the two strings. Do it twice.',
      "Right after the second landing, let the string go from your throwing hand's index finger.",
      'A Trapeze opens. With the same finger, take its near string and move the yo-yo onto the front string.',
      'Roll twice away from you round your other index finger, then let go with the throwing hand again.',
      'Undo it as in Brain Twister, and catch.'
    ],
    wrong: [
      [
        'The spin dies halfway',
        'Move briskly, and use a new string on an unresponsive yo-yo. It has to slide.'
      ],
      [
        'The strings do not open',
        'Let go straight after the second landing. Waiting costs all the spin.'
      ]
    ],
    needs: { 'split-bottom': 'tutorial', trapeze: 'tutorial' },
    levels: [
      ['kentei', '1A, 4級'],
      ['j1a', 'Level 1, trick 7'],
      ['list1a', 'Level 3']
    ],
    goal: ['Both ways: open it towards you, close it away from you', 'kentei'],
    read: ['ripcordHelp'],
    tutorial: film('onNlmfbmmRI', 'YoTricks', 'Learn the Ripcord Yoyo Trick - Yoyo String Trick')
  },
  {
    id: 'tajima-bound',
    name: 'Tajima bound',
    ja: 'タジマバウンド',
    track: 'mounts',
    stage: 3,
    what: 'Bounce the yo-yo off a single upright string, from the front and from the back in turn.',
    steps: [
      "Throw a hard Sleeper. Put the string on your other hand's index finger and pull the yo-yo up.",
      'Hold that finger at about chest height, so that the string stands upright.',
      'Swing the yo-yo a little and send it towards you against the string.',
      'Use the rebound: hit the string from the front and from the back in turn, without a pause.',
      'After three times there and back, bring the yo-yo home.'
    ],
    wrong: [
      ['You miss the string', 'Watch the yo-yo closely and do not let your hands change height.'],
      ['The beat is uneven', 'Hold your throwing hand still and the string upright.'],
      ['The yo-yo tilts', 'The string touches its side. Aim the gap at the string.']
    ],
    needs: { elevator: 'tajimaHelp' },
    levels: [
      ['kentei', '1A, 4級'],
      ['j1a', 'Level 1, trick 8'],
      ['list1a', 'Level 3']
    ],
    goal: ['3 times there and back or more', 'kentei'],
    read: ['tajimaHelp'],
    tutorial: film(
      'y0wFUCEGuK8',
      'Yo-Yo Store REWIND',
      '【みんなのも教えて】あれ？意外とむずくね？ってなったトリック3選【ヨーヨー】',
      [91, 106],
      'ja'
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
      'Start as for Trapeze and his Brother.',
      'Swing the yo-yo behind the top strand, towards your body.',
      "Swing it over your throwing hand's index finger and catch it on the string, as in the Brother mount.",
      "Slip the extra wrap off your other hand. A triangle now hangs from your throwing hand's index finger.",
      'Hook the top strand forwards. Pop the yo-yo towards your body.'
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
      'Start in Split Bottom Mount.',
      "Guide your other hand's index under the yo-yo, over your throwing hand's index, then under again.",
      'Circle your hands around each other. Keep the yo-yo still between them.',
      "Bring your hands together. Free your throwing hand's index finger. Dismount the single mount."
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
      ['gioy', 'Lv 2, 5 rotations']
    ],
    goal: ['3 rolls or more for JYYF level 1', 'j1a'],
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
      'Pass your throwing hand under the yo-yo onto the outer strand.',
      'Press into the strings with your throwing index finger. Pass your other hand under the yo-yo.',
      'Pull your throwing index finger out of the strings again. That leaves a 1.5 mount.',
      'Swing over your other hand and back. Continue for two twists.',
      'Unwrap twice.',
      'Roll the yo-yo off the strand and back onto the same strand.'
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
      'Dismount into a Trapeze. Throwing hand forwards over the other index finger: its string rests on that finger.',
      'Reverse flip: swing the yo-yo towards you, between arms and body, and tug down lightly.',
      'Toss it out to the side and straight back into Double or Nothing.',
      'Repeat while it still spins.'
    ],
    wrong: [
      ['String stays wrapped on your finger', 'Drop that finger to unwrap it, then go round again.']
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
      'Set up as for Mach 5 with your throwing hand in front.',
      'Lift both hands together to hop the yo-yo off the string.',
      'Swap your hands from front to back in straight lines.',
      'Catch the yo-yo on the string.',
      'Leave through a 1.5 mount after the hops.'
    ],
    wrong: [
      ['You circle round the yo-yo', 'Keep both hands dead straight as they swap.'],
      ['The hop is weak', 'Lift with both hands instead of only pulling them apart.']
    ],
    needs: { 'mach-5': 'tutorial' },
    levels: [
      ['kentei', '1A, 3級'],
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
    what: 'A rhythm of flips and double trapezes (a second Trapeze landed on top of the first), with one miss on purpose.',
    steps: [
      'From Trapeze, do two forward flips into a double trapeze and flip off.',
      'Do a double trapeze over your throwing hand and flip off again.',
      'Go over your other hand for one more, but let the yo-yo pass in front of the string. Swing again and land.',
      'Flip off and bring it back.'
    ],
    wrong: [
      ['You lose your place', 'Count it aloud: two flips, double, double, miss, double, off.']
    ],
    needs: { trapeze: 'tutorial', 'trapeze-brother': 'own', 'roller-coaster': 'own' },
    levels: [
      ['kentei', '1A, 3級'],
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
      'For a higher hop, bring your hands closer as it rises. Pull them apart to meet it, then in as it lands.',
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
      'Start in Split Bottom Mount.',
      "Straighten your throwing hand's middle finger.",
      "Lay its strand over your throwing hand's index finger.",
      'Keep your index fingers parallel. Your other hand stays still below and just in front of your throwing hand.',
      'Move your throwing hand straight up and down to bounce the yo-yo between the strands.',
      'Bring your hands closer at each end of the bounce.',
      'Move your hands apart to send it across again.'
    ],
    wrong: [
      [
        'It twists or misses the strings',
        "Keep your index fingers parallel and the strands aligned. Lay the strand from your throwing hand's middle finger over its index finger."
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
      'Hop out of a Trapeze.',
      'Cross your throwing hand over your other hand to catch in a 1.5 mount.',
      'Uncross your hands. Cross them the other way to prepare the next hop.',
      'Toss the yo-yo. Uncross your hands to land on the outer strand in Double or Nothing.',
      'Dismount from Double or Nothing.'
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
      "Wrap the string around your other hand's thumb as if starting a 1.5 mount.",
      'Push the string on that thumb forwards so the yo-yo passes behind it.',
      "Hook the returning string with your throwing hand's index finger.",
      'Twist that index finger inward until it points forward.',
      "Open its loop with your throwing hand's thumb.",
      "Mount over your other hand's index finger. A ladder of string now spans your hands.",
      "Hop the yo-yo over your other hand's middle finger.",
      "Pass down between the strand from your throwing hand's middle finger and the bottom strand.",
      "Open the loop on your other hand's middle finger with that hand's thumb and index finger.",
      'Swing one full circle in front of all the strings. Land on the bottom strand of that loop.',
      "Bounce the yo-yo onto your throwing hand's index finger.",
      'Swing one full circle in front of the strings in the opposite direction.',
      "Land on the strand around your throwing hand's index finger.",
      "Release your other hand's finger loops. Keep its original thumb wrap.",
      "Toss the yo-yo towards your throwing hand's side of your body.",
      "Mount over your other hand's index finger.",
      "Pinch the string with your other hand. Release that hand's thumb wrap.",
      "Lift the strand between your throwing hand's thumb and index finger with your other hand's thumb.",
      "Pull your throwing hand's thumb down and back towards your body.",
      'Turn your throwing hand inward. Insert its fingers behind the string.',
      "Release your throwing hand's thumb loop so it falls over that wrist.",
      "Press your other hand's thumb inside the kink. Hook the string with your other hand's index finger.",
      'Pass the yo-yo through that opening. Circle it once more in front of the strings.',
      "Drop your other hand's index loop as the yo-yo makes that second pass.",
      "Free your throwing hand's fingers. Keep only your thumbs in the strings.",
      "Lift the string with your other hand's index finger. Pinch it there.",
      "Release the loop on your throwing hand's thumb.",
      "Move your other hand's thumb forward by turning that hand.",
      'Move your throwing hand forward to place the slack below the yo-yo.',
      'Release the pinch. The yo-yo drops into a Green Triangle with an extra twist across the top.',
      'Pop the yo-yo away from your body onto a Trapeze.'
    ],
    phases: [
      { text: 'Make the ladder mount.', through: 6, show: [3, 5] },
      { text: 'Hop through the gap beside your other hand.', through: 9, show: [4, 6] },
      {
        text: 'Circle once each way, until only the thumb wrap is left.',
        through: 14,
        show: [5, 10]
      },
      { text: 'Drape the wrist loop and pass through the next gap.', through: 25, show: [9, 14] },
      {
        text: 'Drop into a Green Triangle and pop out away from your body.',
        through: 31,
        show: [13, 15]
      }
    ],
    wrong: [
      [
        'You end up in a knot',
        'Release one or two loops at a time. Look for the opening that lets the yo-yo out. Keep the other loops in place.'
      ],
      [
        'It lands on the throwing hand string',
        "Move your throwing hand's middle finger back to slip the yo-yo off that strand."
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
      'Start in a Wrist Mount.',
      "Hook the back strand with your other hand's index finger.",
      'Pass that index finger under the yo-yo, as in the Wrist Mount exit, and land on both strands.',
      'Toss the yo-yo up. Bring your throwing hand under it to catch on the single strand.',
      'Uncross your hands at the peak of a high toss. The yo-yo falls through the triangle onto the bottom strand.',
      'Roll back. Twist your throwing wrist. Roll onto the nearest strand.',
      'Release the loops. Catch the yo-yo.'
    ],
    wrong: [
      [
        'The triangle is too small to hit',
        'Toss higher. Spread your hand wide to open the triangle.'
      ],
      ['You miss the first catch', 'Turn your throwing hand over for the first catch.']
    ],
    needs: { 'wrist-mount': 'tutorial' },
    levels: [
      ['ladder', '1A trick 23'],
      ['gioy', 'Lv 7']
    ],
    read: ['wristHelp'],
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
      "Enter a Houdini Mount by making the first Double or Nothing pass around your other hand's thumb.",
      "Pop the yo-yo onto the top strand. Release your other hand's thumb.",
      'Roll the yo-yo over your throwing hand.',
      "Roll over your other hand's index finger onto the back one of the two outer strands.",
      "Hook your other hand's index finger inward. Let the top strand fall off that finger.",
      "Hop onto that top strand. Roll over your other hand's index finger.",
      "Free your throwing hand's index finger to return to a Trapeze.",
      "Wrap the Trapeze strand behind your throwing hand's thumb and over the tip of its index finger.",
      'Roll the yo-yo closely over your throwing hand. The bottom strand should reject from the gap.',
      'Land on the back strand.',
      "Roll back onto the top strand. Roll over your throwing hand's index finger to hit it twice more: three hits.",
      "Roll out. Slip the loop off your throwing hand's index finger to finish in a Trapeze."
    ],
    phases: [
      { text: 'Enter the Kamikaze mount from a Houdini Mount.', through: 2, show: [3, 5] },
      { text: 'Roll and hop back to a Trapeze, where you can pause.', through: 7, show: [4, 8] },
      { text: 'Land the Magic Drop on the back strand.', through: 10, show: [7, 10] },
      { text: 'Roll out of the last loops into a Trapeze.', through: 12, show: [9, 13] }
    ],
    wrong: [
      ['It falls apart in the middle', 'Get the first half flowing before you add the second.'],
      ['The kamikaze mount will not set', 'Practise that mount on its own.']
    ],
    needs: { 'double-or-nothing': 'houdiniMount', 'mach-5': 'own' },
    levels: [
      ['ladder', '1A trick 22'],
      ['gioy', 'Lv 7']
    ],
    read: ['houdini', 'magicDrop', 'kamikazeEntry', 'houdiniMount'],
    tutorial: tricks('GFJKfB4SsnY', 'How to do the Kamikaze Yoyo Trick', 241, [3, 15])
  },
  {
    id: 'black-hops',
    name: 'Black hops',
    ja: 'ブラックホップ',
    track: 'mounts',
    stage: 6,
    what: 'Hops down from Triple or Nothing and hooks back up, the final trick on the 1A Sport Ladder.',
    steps: [
      'Throw as for Double or Nothing.',
      "Continue around your throwing hand's index finger and your other hand's index once more.",
      'Hop from side to side, dropping the nearest finger loop each time. Four hops lead down to a Trapeze.',
      'Land only on the outermost strand.',
      'Hop up from Trapeze.',
      "Cross your throwing hand's index finger past the strand. Hook it back onto the outer strand.",
      'Alternate your index fingers. Four hops lead back up to Triple or Nothing.',
      'Pull your throwing index finger out and let the yo-yo turn outwards twice into a Trapeze.'
    ],
    wrong: [
      [
        'The strings crowd together',
        'Bend your fingers so each string stays well back on the finger.'
      ],
      ['You miss the landing', 'Aim for the outside string. Practise one half at a time.']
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
      'Throw a Breakaway with an unresponsive yo-yo.',
      'Pop the yo-yo up. With your throwing hand, whip the slack string into its gap, so a small loop opens.',
      "Put your other hand's index finger through the small loop to land in Trapeze."
    ],
    wrong: [
      [
        'The string misses the gap',
        "Whip the string just below the yo-yo. Put your other hand's index finger into the loop."
      ]
    ],
    needs: { trapeze: 'tutorial', breakaway: 'tutorial', bind: 'own' },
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
      "Throw a strong Sleeper. Lift the strand with your throwing hand's thumb.",
      'Bounce the yo-yo up to make plenty of slack.',
      'Throw the slack forwards so it opens into a hoop.',
      'Guide the left side of the hoop all the way round the yo-yo. Left-handed: the right side.'
    ],
    wrong: [
      ['No hoop forms', 'Give a bigger bounce for more slack.'],
      ['The slack misses the yo-yo', 'Watch that side of the hoop and steer it on.']
    ],
    needs: { laceration: 'own', sleeper: 'tutorial' },
    levels: [
      ['kentei', '1A, 3級'],
      ['ladder', '1A trick 14'],
      ['sa', 'Trick 31'],
      ['gioy', 'Lv 2, from a side throw'],
      ['j1a', 'Level 2, trick 1, side throw towards the throwing hand']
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
      'Turn your throwing hand outwards until you see three strands.',
      "Grip the strand running from your throwing hand's thumb to the gap with your other hand.",
      'Grip the other two strands with your throwing hand.',
      "Free your throwing hand's thumb. Pull your hands apart with the yo-yo centred.",
      "Brush the two strands against the yo-yo's side in the direction it turns.",
      'Check which side of the yo-yo the two strands sit on before you exit.',
      'Move your throwing hand to that side and give slack. The two strands drop out; bring the yo-yo back.'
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
      ['j1a', 'Level 2, trick 8, entered from Houdini Whip']
    ],
    read: ['houdini'],
    tutorial: tricks('Uxgpo5xaY0M', 'How to do Gyroscopic Flop Yoyo Trick', 420, [5, 17])
  },
  {
    id: 'slack-trapeze',
    name: 'Slack trapeze',
    ja: 'スラックトラピーズ',
    track: 'whips',
    stage: 5,
    what: 'Throw a loose loop of string over your other wrist and into the gap, then reopen the Trapeze.',
    steps: [
      'Land a Trapeze. Hop the yo-yo straight off.',
      'Pinch the string with your other hand. The piece from there to your throwing hand is the slack.',
      'With your throwing hand, swing that slack slowly over the wrist of the pinching hand.',
      'Catch the outer strand in the gap. Its momentum carries it underneath.',
      'Release the pinch.',
      'Bring your hands together. Swing the yo-yo round both hands to return to a Trapeze.'
    ],
    wrong: [
      [
        'Both strings go in the gap',
        'End with your throwing hand a little behind, so the wrist splits them.'
      ],
      [
        'It comes back wrapped round the axle',
        'Swing around both your throwing hand and your other hand.'
      ]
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
    what: 'A whip that hooks a loop round your finger and into the gap, using an unresponsive yo-yo.',
    steps: [
      'Throw a Breakaway with an unresponsive yo-yo.',
      "Hold your other hand's index finger beside the yo-yo.",
      'Lift the yo-yo level with that finger by moving your throwing hand away.',
      'Whip the string in a smile under the yo-yo. Pull your throwing hand towards your chest halfway through.',
      "Stop the loop with your other hand's index finger so it wraps the yo-yo and lands in the gap.",
      "Roll the yo-yo over your other hand. Keep that hand's index finger in the string.",
      'Bind the yo-yo.'
    ],
    wrong: [
      ['You only get a laceration', 'Pull in halfway through so the string opens into a hoop.'],
      [
        'You cannot see the shape',
        'Practise the whip while holding the yo-yo still in your fingers.'
      ]
    ],
    needs: { laceration: 'own', breakaway: 'tutorial', bind: 'tutorial' },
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
    what: "Let go of a loop mid-swing and catch it again with your other hand's index finger.",
    steps: [
      'Untwist the string. Land a Trapeze.',
      "Swing towards your throwing hand. Release the loop from your other hand's index just before it arrives.",
      'Let the yo-yo pass over your throwing hand. Watch the released loop open.',
      "Catch the loop with your other hand's index finger."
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
      'Untwist the string. Land a Trapeze.',
      'Pinch the string with your other hand, directly across from your throwing hand.',
      'Hold your fists level and facing each other.',
      'Pull your hands apart to pop the yo-yo up.',
      'Push the pinched string forwards to form slack.',
      'Turn your other hand palm up.',
      'Roll your other wrist so the whip drops onto the yo-yo.'
    ],
    wrong: [
      ['The pop is lopsided', 'Keep both fists level and even.'],
      [
        'The whip will not form',
        'Check the string twist. The linked Jade Whip lesson teaches the same turn of the wrist.'
      ]
    ],
    needs: { 'plastic-whip': 'own', trapeze: 'tutorial' },
    levels: [
      ['ladder', '1A trick 21'],
      ['gioy', 'Lv 6']
    ],
    goal: ['1 time', 'gioy'],
    read: ['jadeWhip'],
    tutorial: tricks('tyE4NKsYDV8', 'How to do the Iron Whip Yoyo Trick', 93, [2, 8])
  }
];
