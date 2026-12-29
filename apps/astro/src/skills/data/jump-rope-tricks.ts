import type { Skill } from './types';
import { fukkun, ja, nate, takkun, yt } from './jump-rope-tutorial';

export const jumpRopeTricks: Skill[] = [
  {
    id: 'double-under',
    name: 'Double under',
    ja: '二重とび',
    track: 'multi',
    stage: 2,
    what: 'The rope passes under you twice in one jump.',
    steps: [
      'Build a steady rhythm with three basic jumps.',
      'Before the next takeoff, speed up the rope while it is still in front of you.',
      'Jump higher and turn the rope twice with small wrist circles.',
      'For a side drill, hold both handles and the midpoint of the rope together in one hand.',
      'Practise three slow turns, then a higher jump with two fast turns. Repeat with the other hand.'
    ],
    wrong: [
      ['The second turn comes too late', 'Speed the rope up before you leave the floor.'],
      [
        'Your shins and calves ache',
        'Stop sooner. Doubles load your legs far more than single jumps.'
      ]
    ],
    needs: { 'front-jump': 'tt' },
    levels: [
      ['nerima', '5級 for years 3 to 6, 2級 for years 1 and 2'],
      ['fukui', '9級'],
      ['tt', 'Level 1'],
      ['jjru1', 'Lion course'],
      ['ijru', 'Multiples, level 1'],
      ['fukkun', 'Level 1']
    ],
    goal: ['5 jumps for years 3 to 6, 5級. Years 1 and 2 start with 1 jump for 2級.', 'nerima'],
    read: ['lauren'],
    tutorial: yt(
      'T8O5CMhppdo',
      'Curbside Circus',
      'HOW TO DOUBLE UNDER | Jump Rope Tutorial',
      150,
      [19, 25]
    )
  },
  {
    id: 'hayabusa',
    name: 'Double under criss cross',
    ja: 'はやぶさ',
    track: 'multi',
    stage: 2,
    what: 'One jump, two turns: one open and one crossed.',
    steps: [
      'Get smooth double unders and a quick criss cross first.',
      'From a few basic jumps, do one: open turn, then crossed turn.',
      'Go for single ones before you chain them.',
      'Look just ahead of your feet, so you can cross deeper.'
    ],
    wrong: [
      ['It catches because you open early', 'Stay crossed until the rope has gone under.'],
      ['The arms get muddled', 'Try it from standing, with no jumps before it.']
    ],
    needs: { 'double-under': 'tutorial', aya: 'tutorial' },
    levels: [
      ['nerima', '4級 for years 3 to 6'],
      ['fukui', '3級, as 二重あやとび'],
      ['tt', 'Level 1'],
      ['jjru2', 'Express course'],
      ['fukkun', 'Level 1']
    ],
    goal: ['3 jumps for years 3 to 6, 4級.', 'nerima'],
    read: ['kumakkeHaya'],
    tutorial: fukkun(
      'E2MtZLrNMrU',
      '「はやぶさ」の練習法やコツの解説・ナワトビライド',
      247,
      [22, 31]
    )
  },
  {
    id: 'back-double',
    name: 'Backward double under',
    ja: '後ろ二重とび',
    track: 'multi',
    stage: 3,
    what: 'A double under with the rope turning backwards.',
    steps: [
      'With both handles in one hand, turn backwards twice for each jump.',
      'Jump backwards three times, then go big for two turns.',
      'Keep your hands a little forward, where they can turn fast.',
      'Bend slightly at the hips or knees so the rope fits under.'
    ],
    wrong: [
      ['The turns are too slow', 'Your hands slid behind you. Bring them forward.'],
      ['You get one but not the next', 'Look down in front of you and add one at a time.']
    ],
    needs: { 'double-under': 'tt', 'back-jump': 'own' },
    levels: [
      ['nerima', '3級 for years 3 to 6'],
      ['fukui', '4級'],
      ['tt', 'Level 2'],
      ['jjru3', 'Ozeki course']
    ],
    goal: ['3 jumps for years 3 to 6, 3級.', 'nerima'],
    read: ['takkunBack'],
    tutorial: ja(
      'tefJKBI07SI',
      'くまっけ体育',
      '【うしろ二重とび】後ろ二重跳びの3つのコツ！',
      184,
      [23, 38]
    )
  },
  {
    id: 'side-open-double',
    name: 'Side swing double under',
    ja: 'サイドオープン',
    track: 'multi',
    stage: 3,
    what: 'A side swing and an open turn inside one jump.',
    steps: [
      'Learn 10 to 15 side-swing-to-jump sequences in a row first.',
      'Use the side swing where the hand on top has crossed your body, so you can open the rope.',
      'For the timing drill, take off as the side swing touches the floor beside you.',
      'While airborne, open your hands and take the rope beneath your feet before landing.',
      'Practise one at a time, then alternate sides.',
      'For a full multiple, leave the ground before the first side swing passes your feet.'
    ],
    wrong: [['You run out of air', 'Move your hands quicker and jump a bit higher.']],
    needs: { 'double-under': 'tt', 'side-open': 'tt' },
    levels: [
      ['tt', 'Level 2'],
      ['fukkun', 'Level 1']
    ],
    read: ['kyleSwing', 'ijru'],
    tutorial: yt(
      'aThDVXxRAqM',
      'Jump Rope Mom',
      'Learn how to do Double Under Side Swings Jumping Rope Tutorial',
      227,
      [7, 11]
    )
  },
  {
    id: 'cross-double',
    name: 'Crossed double under',
    ja: '交差二重とび',
    track: 'multi',
    stage: 3,
    what: 'Two turns in one jump with your arms crossed the whole time.',
    steps: [
      'Learn steady double unders and held crosses first.',
      'Keep your hands crossed below your navel and look slightly down to lean forwards.',
      'Jump once and turn the rope twice with quick wrist circles, keeping your arms crossed.'
    ],
    wrong: [
      [
        'Your feet catch the rope',
        'Try bending your knees up. If that is worse, keep them straight.'
      ]
    ],
    needs: { 'cross-hold': 'own', 'double-under': 'own' },
    levels: [
      ['nerima', '2級 for years 3 to 6'],
      ['fukui', '2段'],
      ['tt', 'Level 2'],
      ['jjru2', 'Express course'],
      ['fukkun', 'Level 1']
    ],
    goal: ['3 jumps for years 3 to 6, 2級.', 'nerima'],
    tutorial: ja(
      'y3zQkWMcLxg',
      'くまっけ体育',
      'なわとびのツバメ3つのコツ！【二重交差】',
      147,
      [8, 13]
    )
  },
  {
    id: 'side-cross-double',
    name: 'Side cross double under',
    ja: 'サイドクロス二重とび',
    track: 'multi',
    stage: 3,
    what: 'A side swing and a cross inside one jump.',
    steps: [
      'Learn a fast side-swing cross on both sides first.',
      'Without jumping, practise a side swing followed by a deep cross in front of your navel.',
      'Jump high as the side swing reaches the floor, then pull the crossed loop under your feet before landing.',
      'A bent-knee landing is fine at first. Gradually land taller so you can jump again.',
      'For a full multiple, leave the ground before the first side swing passes your feet.',
      'Practise on the other side too, keeping your hands far enough across to clear your body.'
    ],
    wrong: [
      ['The cross comes too late', 'Time the take off to the side swing touching the floor.']
    ],
    needs: { 'side-cross': 'tt', 'double-under': 'tt' },
    levels: [
      ['fukui', '2級'],
      ['tt', 'Level 2'],
      ['fukkun', 'Level 1']
    ],
    goal: ['5 jumps for 2級. This card is the same for all school years.', 'fukui'],
    read: ['ijru'],
    tutorial: takkun(
      '1HkS9hPmc90',
      '【縄跳び】サイドクロス２重（速側振とび）のやり方　＃オンライン授業　＃たっくん',
      248,
      [24, 34]
    )
  },
  {
    id: 'back-hayabusa',
    name: 'Backward double criss cross',
    ja: '後ろはやぶさ',
    track: 'multi',
    stage: 4,
    what: 'One open and one crossed turn in a jump, going backwards.',
    steps: [
      'Learn backward double unders and backward criss-cross jumps first.',
      'If the cross catches your heels, try a slightly longer rope without making it excessively long.',
      'Jump once and turn the rope backwards twice, using one open turn and one crossed turn.',
      'Keep the movement compact and quick. Try bending your knees if it helps the crossed loop clear.',
      'Look diagonally down to create a slight forward lean.',
      'Aim for one clean jump before adding more.'
    ],
    wrong: [
      ['The crossed rope catches your heels', 'Bend your knees more and make yourself small.']
    ],
    needs: { 'back-double': 'tutorial', 'back-aya': 'tutorial' },
    levels: [['fukui', '1級']],
    goal: ['5 jumps for 1級. This card is the same for all school years.', 'fukui'],
    tutorial: ja(
      'lNNjCldn35s',
      'くまっけ体育',
      '後ろはやぶさ3つのコツ！できるためにやったことは？【なわとび】',
      319,
      [200, 213]
    )
  },
  {
    id: 'triple-under',
    name: 'Triple under',
    ja: '三重とび',
    track: 'multi',
    stage: 4,
    what: 'The rope passes under you three times in one jump.',
    steps: [
      'Start with slow double unders, then gradually lower your jump height and increase the rope speed.',
      'Practise holding your fastest double-under pace for 20 to 30 seconds without losing your form.',
      'Enter from basic jumps, followed by two or three fast double unders.',
      'Jump higher and turn the rope three times before landing, keeping your usual arm position.'
    ],
    wrong: [
      ['You go straight from single jumps and tangle', 'Build the speed with double unders first.'],
      ['Your hands creep up as you tire', 'Keep the same arm shape as in your basic jump.']
    ],
    needs: { 'double-under': 'tt', hayabusa: 'kumakkeTriple', 'cross-double': 'kumakkeTriple' },
    levels: [
      ['nerima', 'Ultra A for years 3 to 6'],
      ['fukui', '4段'],
      ['tt', 'Level 2'],
      ['jjru3', 'Yokozuna course'],
      ['ijru', 'Multiples, level 2'],
      ['fukkun', 'Level 2']
    ],
    goal: ['1 jump for years 3 to 6, Ultra A.', 'nerima'],
    read: ['kumakkeTriple'],
    tutorial: yt(
      'ej7J0OKvTHQ',
      'Kyle Easter',
      'How To Jump Rope: Triple Unders Tutorial',
      288,
      [19, 29]
    )
  },
  {
    id: 'double-eb',
    name: 'Double under EB',
    track: 'multi',
    stage: 4,
    what: 'A side swing and an EB cross inside one jump.',
    steps: [
      'Learn EB first. The creator suggests 25 double unders in a row before trying this.',
      'Practise the EB with your left arm behind your back and your right arm across your stomach.',
      'Take three basic jumps and two double unders, then try a fast side swing into EB.',
      'Fit the side swing and EB into one high jump, taking the EB loop beneath your feet before landing.',
      'Bring your left hand forwards from behind your back, then open for a basic jump or double under.'
    ],
    wrong: [
      ['The cross is too slow', 'Flick from the side swing into the EB in one fast move.'],
      ['You trip as you come out', 'The rope leaves at an angle. Keep turning fast and jump again.']
    ],
    needs: { 'double-under': 'tt', eb: 'tt' },
    levels: [
      ['tt', 'Level 2'],
      ['ijru', 'Multiples, level 2, one arm restricted']
    ],
    tutorial: yt(
      'T0MaN_C7SFg',
      'RopeNflash',
      'Double Under EB Tutorial | Jump Rope Tutorial',
      329,
      [249, 265]
    )
  },
  {
    id: 'sebo',
    name: 'SEBO',
    track: 'multi',
    stage: 5,
    what: 'Side swing, EB, open: a triple under with one arm behind your back.',
    steps: [
      'Practise a side swing, an EB jump and an open jump, using a separate hop for each turn.',
      'As you jump the EB loop, bring the hand from behind your back to the front.',
      'Fit all three turns into one high jump, taking off before the side swing passes your feet.',
      'Make the final open turn pass beneath your feet before you land.'
    ],
    wrong: [
      [
        'The rope stops before the last open',
        'Your back hand is late. Go back to single jumps and fix the timing.'
      ],
      [
        'It looks done but the last turn missed',
        'Check that the open turn really goes under your feet.'
      ]
    ],
    needs: { 'triple-under': 'tt', 'double-eb': 'tt' },
    levels: [
      ['tt', 'Level 3, as triple under EB'],
      ['fukkun', 'Level 3'],
      ['ijru', 'Multiples, level 3']
    ],
    tutorial: fukkun('v9GFaCi0Yqg', '「SEBO」練習方法やコツの解説・ナワトビライド', 183, [23, 31])
  },
  {
    id: 'tj',
    name: 'TJ',
    track: 'multi',
    stage: 5,
    what: 'Side swing, toad, open, all in one jump.',
    steps: [
      'Learn a swing-cross-open triple: one side swing, one crossed pass and one open pass, all in one jump.',
      'Practise side swing, Toad and open as separate single jumps, keeping your hands close to your body.',
      'Combine the side swing and Toad into a double under, then exit with an open single jump.',
      'Repeat that double under, then exit with an open double under.',
      'Put a normal double under before that sequence too.',
      'From a double under, jump for TJ early: be in the air already when the first side swing passes your feet.',
      'Raise your left knee in front as your right hand passes underneath. Keep your right leg behind you.',
      'Open both arms and take the rope beneath your feet again before landing.',
      'Finish the first attempts in a toe catch, then work towards another double under after the TJ.'
    ],
    phases: [
      { text: 'Prepare the swing-cross-open triple and the single-jump sequence.', through: 2 },
      { text: 'Join the swing and Toad, then practise the double-under exits.', through: 5 },
      { text: 'Take off early and split your legs through the Toad.', through: 7 },
      { text: 'Open for the last turn and land under control.', through: 9 }
    ],
    wrong: [
      [
        'Your chest drops and you stare at the floor',
        'Look straight ahead and pull the legs up to you.'
      ],
      ['The rope sticks at the open', 'Open both arms all the way, the one under the leg too.']
    ],
    needs: { toad: 'tutorial', 'triple-under': 'own', 'side-cross': 'tutorial' },
    levels: [
      ['tt', 'Level 3'],
      ['fukkun', 'Level 3'],
      ['ijru', 'Multiples, level 3']
    ],
    read: ['sarahTj', 'fukkunTj'],
    tutorial: nate(
      'dxRxtQ-ewkY',
      'JUMP ROPE TUTORIAL - TJ TRIPLE UNDER (with slow motion)',
      285,
      [5, 9]
    )
  },
  {
    id: 'ek',
    name: 'EK',
    track: 'multi',
    stage: 5,
    what: 'A full turn in one jump with three turns of the rope.',
    steps: [
      'Set your hips slightly towards the turn before takeoff, rather than turning only your shoulders.',
      'Take off with a side swing and turn halfway round, as in the 180 turn.',
      'Keep the rope turning the same way as you face backwards and take it beneath your feet.',
      'Continue the body turn to face forwards and take the rope underneath again before landing.',
      'Keep your elbows in and your wrists turning quickly through the last loop.'
    ],
    wrong: [
      ['You miss on the backward turn', 'Keep your elbows in and use your wrists.'],
      ['You do not get all the way round', 'Turn from the hips, not the shoulders.']
    ],
    needs: { 'triple-under': 'tt', 'full-twist': 'tt', spin: 'tt' },
    levels: [
      ['tt', 'Level 3'],
      ['fukkun', 'Level 3'],
      ['ijru', 'Multiples, level 3']
    ],
    tutorial: yt(
      'Qr8O40WPNHw',
      "Learnin' The Ropes",
      'Multiple Under Skill: EK Full Twist',
      60,
      [4, 11]
    )
  },
  {
    id: 'quad',
    name: 'Quadruple under',
    ja: '四重とび',
    track: 'multi',
    stage: 6,
    what: 'Four turns of the rope in one jump.',
    steps: [
      'Learn clean triple unders first.',
      'Use a well-fitted PVC rope. The coach suggests trying a slightly shorter rope.',
      'Prepare with a high, slow double or triple under to set up the takeoff.',
      'Jump high and turn the rope four times, bringing your knees up while keeping your chest upright.',
      'Keep turning the rope for the jump after the quad instead of relaxing at the landing.'
    ],
    wrong: [
      ['Your chest drops in the air', 'Look ahead, and bring the knees up to you instead.'],
      ['You clip the jump after the quad', 'Keep your attention until that landing jump is done.']
    ],
    needs: { 'triple-under': 'tt' },
    levels: [
      ['tt', 'Level 4'],
      ['fukkun', 'Level 3'],
      ['ijru', 'Multiples, level 3']
    ],
    tutorial: nate(
      'SCNhCLVu9rY',
      'How To Do Quadruple Under Jump Rope Skills | JUMP ROPE COACHING',
      316,
      [255, 265]
    )
  },
  {
    id: 'eb-tj',
    name: 'EB TJ',
    ja: 'EBTJ',
    track: 'multi',
    stage: 6,
    what: 'A TJ whose toad also has the other arm behind your back.',
    steps: [
      'Learn SEBO and TJ first.',
      'Practise an EB Toad: keep your left hand behind your back and your right hand under your raised left knee.',
      'Hop through that loop, then bring your left hand forwards and open into a normal jump.',
      'Practise a side swing, EB Toad and open, using a separate hop for each turn.',
      'Join the side swing and EB Toad in one jump, then land and make an open jump.',
      'For EB TJ, take off before the side swing passes your feet and fit all three turns into that jump.',
      'Bring your left hand forwards during the EB Toad pass so the last open turn clears before landing.'
    ],
    wrong: [
      [
        'You seem to land it but the open never went under',
        'Watch the last turn. The back hand has to come out sooner.'
      ]
    ],
    needs: { sebo: 'tt', tj: 'tt' },
    levels: [
      ['tt', 'Level 3'],
      ['fukkun', 'Level 4']
    ],
    tutorial: fukkun('6t0KEIonEjk', '「EBTJ」の練習法やコツの解説・ナワトビライド', 277, [25, 34])
  },

  {
    id: 'leg-wrap',
    name: 'Under leg wrap',
    ja: '足下アームラップ',
    track: 'release',
    stage: 3,
    what: 'Let the rope wind round your arm under a raised leg, then unwind it.',
    steps: [
      'Swing the rope forwards, lift your right leg and reach your right arm underneath it.',
      'Let the rope wrap once round your right forearm, then lower your leg.',
      'Keep it swinging and wrap your forearm a second time.',
      'Reverse the swing for one turn to unwrap once.',
      'Step your right foot through the hanging loop as it comes round in front.',
      'Raise your right hand and swing behind your back, drawing the forearm wrap onto your right leg.',
      'Lift your right leg and extend your right arm to slide the remaining loop off your foot.',
      'Swing the freed rope behind your back, then go on into Awesome Annie if you know it.'
    ],
    wrong: [['The rope dies half way', 'Do not stop it. Move a bit faster so it keeps swinging.']],
    needs: { 'side-swing': 'own', crougar: 'own' },
    levels: [['tt', 'Level 1']],
    tutorial: yt(
      'XT43hEWvmbE',
      "Rope ain't lame",
      'Crougar and Under Leg Wrap - Learn Two Amazing Wrap Combos!',
      322,
      [36, 46]
    )
  },
  {
    id: 'release',
    name: 'Basic release',
    ja: 'リリース',
    track: 'release',
    stage: 3,
    what: 'Let go of one handle, send it round and catch it again.',
    steps: [
      'Put the left handle on the floor and hold the right handle in your right hand behind you.',
      'Pull your right arm forwards so the free handle slides along the floor.',
      'Just before your right arm points straight ahead, add a small wrist flick to lift the free handle.',
      'Watch the free handle and catch it with your left hand.',
      'For the full release, hold both handles and start with the rope behind you.',
      'Swing forwards and cross your left arm to the right, tossing its handle backwards as the rope falls.',
      'Use the same pull and flick with your right arm to bring the handle up in front.',
      'Catch the released handle with your left hand.'
    ],
    wrong: [
      ['The handle flies at your face', 'Use less power. Start gently and mind your head.'],
      ['The handle never leaves the floor', 'Add the flick at the very end of the pull.']
    ],
    needs: { 'side-swing': 'own' },
    levels: [
      ['tt', 'Level 1'],
      ['fukkun', 'Level 1'],
      ['ijru', 'Level 1']
    ],
    tutorial: yt(
      'k-Sz1dQkWXs',
      'Tori Boggs',
      'JUMP ROPE TUTORIAL // BASIC RELEASE',
      503,
      [145, 156]
    )
  },
  {
    id: 'snake',
    name: 'Snake',
    track: 'release',
    stage: 4,
    what: 'Let one handle go and circle it along flat before pulling it back.',
    steps: [
      'Keep a rope’s length clear all round you. Swing the rope horizontally, parallel to the floor.',
      'Release the left handle behind your back while bringing your right hand to the front.',
      'Make a stirring circle with your right hand in front of your body.',
      'For the front catch, flick your right wrist straight up while keeping the rope in front.',
      'Catch the released handle with your left hand.'
    ],
    wrong: [['The rope goes all over the place', 'Get the circle flat before you let go.']],
    needs: { release: 'tt' },
    levels: [['tt', 'Level 2']],
    tutorial: yt('fCqq0gkevus', "Learnin' The Ropes", 'Releasing Skill: Snake', 60, [5, 16])
  },
  {
    id: 'mic',
    name: 'Mic release',
    ja: 'MICリリース',
    track: 'release',
    stage: 5,
    what: 'Balance one handle on your wrist, swing it free and catch it while holding the other.',
    steps: [
      'Practise single-arm side swings in a one-two-three, one-two-three-four rhythm.',
      'During the triplet count, keep the swinging rope off the ground.',
      'Keep one handle in your right hand and balance the other across the back of that wrist.',
      'Drape the cord over your wrist so the free handle stays balanced instead of hanging off.',
      'Whisk the rope in a vertical circle, rising on your left and falling on your right.',
      'Whisk from the wrist, gripping with the fingers behind your index finger, as the free handle lifts off.',
      'Send the free handle high enough to clear the floor, then catch it with your left hand.',
      'Catching the cord and sliding up to the handle is fine while learning.'
    ],
    wrong: [
      ['The free end clips the floor', 'Send it higher.'],
      ['The rope loses its circle', 'One hand carries the whole rope, so whisk faster.']
    ],
    needs: { snake: 'tt' },
    levels: [
      ['tt', 'Level 3'],
      ['fukkun', 'Level 2'],
      ['ijru', 'Level 2']
    ],
    tutorial: yt(
      'STiRyZU-gZI',
      'Forte Athletics',
      'How to (FINALLY) Unlock the Mic Release | *5-Minute Tutorial*',
      300,
      [232, 246]
    )
  },
  {
    id: 'crougar-wrap',
    name: 'Crougar wrap',
    ja: '足ラップ',
    track: 'release',
    stage: 6,
    what: 'Wind two turns round your leg, unwind them and finish in a toad.',
    steps: [
      'Keep both feet on the floor and take the Crougar grip, with your right hand under your right knee.',
      'Step your left foot over the rope to wrap your right leg once.',
      'When the rope comes round in front, step over again so your right leg has two wraps.',
      'Swing the other way to unwrap once, then take your right leg a little to the side and stretch that arm out.',
      'Slide the remaining loop off your leg into a side swing.',
      'Let the rope pass behind your back, then lift your left knee and enter Toad with your right hand underneath.',
      'For the jumping version, raise your right leg and hop on your left foot instead of stepping.'
    ],
    wrong: [
      ['The rope stops on your leg', 'Keep the pace up so it never stops swinging.'],
      ['It will not slide off', 'Take the leg a little to the side and stretch your arm out.']
    ],
    needs: { crougar: 'tutorial', toad: 'tt' },
    levels: [
      ['tt', 'Level 4 for the jumping version into Toad'],
      ['ijru', 'Level 2 for the wrapped Crougar, with other parts scored separately']
    ],
    tutorial: yt(
      'XT43hEWvmbE',
      "Rope ain't lame",
      'Crougar and Under Leg Wrap - Learn Two Amazing Wrap Combos!',
      322,
      [25, 33]
    )
  },

  {
    id: 'rump-jump',
    name: 'Rump jump',
    ja: 'おしりとび',
    track: 'power',
    stage: 3,
    what: 'Jump the rope from sitting, by bouncing your seat off the floor.',
    steps: [
      'Sit on a mat with your legs straight out and one handle in each hand, with plenty of space around you.',
      'Tighten your abdominal and glute muscles to help lift yourself off the floor.',
      'Swing the rope overhead from behind you.',
      'As it approaches your feet, lift them and bounce your seat off the floor so the rope passes underneath.'
    ],
    wrong: [
      [
        'You cannot get off the ground',
        'Squeeze stomach and backside hard. One clean jump takes a lot of tries.'
      ]
    ],
    needs: { 'front-jump': 'own' },
    levels: [['tt', 'Level 1']],
    tutorial: yt('5ELmkPXU-cY', 'Amber MIller', 'Jump Rope - Rump Jumps', 93, [72, 86])
  },
  {
    id: 'frog',
    name: 'Frog (donkey kick)',
    ja: 'ドンキー',
    track: 'power',
    stage: 4,
    what: 'Kick up onto your hands and pull the rope under as your feet come down.',
    steps: [
      'Get a steady handstand first, against a wall and then free.',
      'Without the rope, practise kicking up and bending your knees instead of keeping your legs straight.',
      'Lay the rope in front of your hands. Hold its handles with your fingers, with your palms on the floor.',
      "Push strongly off one foot to kick your legs up, as in the tutorial's Donkey entry.",
      'Bend your knees while balancing over your hands.',
      'As your feet descend, spring off your hands and pull the rope under your feet fast and hard.',
      'Land standing with a handle still in each hand.'
    ],
    wrong: [
      [
        'You topple over',
        'Turn on one hand and let your feet come down beside you, like half a cartwheel. Practise that first.'
      ],
      [
        'The rope catches your feet',
        'Drive up strongly from your takeoff leg, then pull faster as your feet descend.'
      ]
    ],
    needs: { 'front-jump': 'own' },
    levels: [
      ['tt', 'Level 2'],
      ['fukkun', 'Level 2'],
      ['ijru', 'Level 2 for the standing exit with the rope pulled under the feet']
    ],
    tutorial: yt('tac7vOzkRDs', 'JumpRopeTutorials', 'Donkey Tutorial (JUMP ROPE)', 247, [58, 65])
  },
  {
    id: 'push-up',
    name: 'Push-up',
    ja: 'プッシュアップ',
    track: 'power',
    stage: 4,
    what: 'Drop into a push-up, spring back to your feet and jump the rope.',
    steps: [
      'Without the rope, take a push-up position with your shoulders over your hands and your back flat.',
      'Push through both shoulders and lift your hips, then land softly back in the push-up. Practise five times.',
      'Next, spring up and bring your feet beneath your waist while throwing your hands behind you.',
      'Hold the handles with your fingers while keeping your palms on the floor, shoulder-width apart.',
      'Lay the rope on the floor in front of your hands and return to the push-up position.',
      'Repeat the motion and practise throwing the rope behind you without trying to jump it.',
      'For the full skill, keep both handles and pull the rope beneath your feet as you spring up.',
      'Land standing after the rope has passed underneath.'
    ],
    wrong: [
      ['Your back sags', 'Hold your stomach tight and your body straight, to spare your back.'],
      ['You rock back and leap forwards', 'Push straight up through both shoulders.']
    ],
    needs: { 'front-jump': 'own' },
    levels: [
      ['tt', 'Level 2'],
      ['fukkun', 'Level 2'],
      ['ijru', 'Level 2 for the standing exit with the rope pulled under the feet']
    ],
    read: ['natePush'],
    tutorial: yt(
      'FaMM7kTefrU',
      "Learnin' The Ropes",
      'Push Up Tutorial - Learnin The Ropes',
      270,
      [149, 154]
    )
  }
];
