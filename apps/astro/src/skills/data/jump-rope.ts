import type { Hobby } from './types';
import { ja, nate, takkun, yt } from './jump-rope-tutorial';
import { jumpRopeContest } from './jump-rope-contest';
import { jumpRopeTricks } from './jump-rope-tricks';

export const jumpRope: Hobby = {
  id: 'jump-rope',
  name: 'Jump rope',
  ja: 'なわとび',
  tracks: [
    { id: 'basic', name: 'Turns', ja: '基本' },
    { id: 'steps', name: 'Footwork', ja: 'ステップ' },
    { id: 'cross', name: 'Crosses', ja: '交差・側振' },
    { id: 'multi', name: 'Unders', ja: '多回旋' },
    { id: 'release', name: 'Releases', ja: 'リリース' },
    { id: 'power', name: 'Power', ja: 'パワー' },
    { id: 'group', name: 'Together', ja: '集団' },
    { id: 'contest', name: 'Contests', ja: '競技' }
  ],
  stages: [
    {
      name: 'First jumps',
      basis: 'Nakamura Nishi Elementary card for years 1 and 2, 10級 and 9級'
    },
    {
      name: 'School basics',
      basis:
        'Nakamura Nishi Elementary cards, 8級 to 6級, and the JJRU beginner test; the rest by this app'
    },
    {
      name: 'First doubles',
      basis: 'Nakamura Nishi Elementary card for years 3 to 6, 5級 and 4級; the rest by this app'
    },
    {
      name: 'Freestyle',
      basis: 'The Tricktionary level 1, and the school card from 3級; the rest by this app'
    },
    { name: 'Advanced', basis: 'The Tricktionary level 2; the rest by this app' },
    { name: 'Expert', basis: 'The Tricktionary level 3; the rest by this app' },
    { name: 'Pro', basis: 'The Tricktionary levels 3 and 4, IJRU levels 2 to 4' }
  ],
  sources: {
    nerima: {
      title: 'Nakamura Nishi Elementary School, Nerima: なわとびカード with 級 grades',
      url: 'https://cms.nerima-tky.ed.jp/weblog/files/108/doc/55964/446142.pdf'
    },
    fukui: {
      title: 'Fukui City elementary schools: なわとび技跳び 進級カード',
      url: 'http://www.fukui-city.ed.jp/elm/bukai1/right/card/card_wazatobi.pdf'
    },
    jjru1: {
      title: 'JJRU jump rope test for schools: beginner courses',
      url: 'http://test.jjru.sport/school_basic/'
    },
    jjru2: {
      title: 'JJRU jump rope test for schools: intermediate courses',
      url: 'http://test.jjru.sport/school_intermediate/'
    },
    jjru3: {
      title: 'JJRU jump rope test for schools: advanced courses',
      url: 'http://test.jjru.sport/school_advanced/'
    },
    tt: {
      title: 'The Tricktionary: single rope tricks, levels 1 to 5, and what comes before each',
      url: 'https://the-tricktionary.com/'
    },
    hands: {
      title: 'Tricktionary+: which hand goes where in each cross',
      url: 'https://tricktionaryplus.com/theory/hand-placements'
    },
    ijru: {
      title: 'IJRU Competition Rules 5.0.0: single rope difficulty levels',
      url: 'https://rules.ijru.sport/judging-manual/freestyle/single-rope/difficulty/'
    },
    fukkun: {
      title: 'ナワトビライド: 縄跳び競技代表技とレベルの一覧表',
      url: 'https://nawatobifukkun.com/level/'
    },
    konamiMae: {
      title: 'Konami Sports Club: まえとび',
      url: 'https://www.youtube.com/watch?v=T-q5Z33nzYg'
    },
    konamiBack: {
      title: 'Konami Sports Club: うしろとび',
      url: 'https://www.youtube.com/watch?v=HJb43HSVBC0'
    },
    konamiAya: {
      title: 'Konami Sports Club: あやとび',
      url: 'https://www.youtube.com/watch?v=qC11RLMCd0g'
    },
    alternate: {
      title: 'Crossrope Jump Ropes: alternate foot step',
      url: 'https://www.youtube.com/watch?v=s_nuLdHYmBY'
    },
    kyleSwing: {
      title: 'Kyle Easter: side-swing hand position and opening',
      url: 'https://www.youtube.com/watch?v=RmeF1YtCk84'
    },
    naoty: {
      title: 'なわとびなおてぃ: かけ足とび and 30-second speed racing',
      url: 'https://www.youtube.com/watch?v=X0ZpXflYa4E'
    },
    lauren: {
      title: 'Lauren Jumps: how to do double unders',
      url: 'https://www.youtube.com/watch?v=uZ5CVcrCaYg'
    },
    takkunBack: {
      title: 'たっくんフレンズ: 後ろ二重とびのやり方',
      url: 'https://www.youtube.com/watch?v=MlEyfLR8chE'
    },
    kumakkeHaya: {
      title: 'くまっけ体育: はやぶさ2つのコツ',
      url: 'https://www.youtube.com/watch?v=YzDBbQt-bQc'
    },
    kumakkeTriple: {
      title: 'くまっけ体育: 三重とびの飛び方, after はやぶさ and 二重交差',
      url: 'https://www.youtube.com/watch?v=QUFN3m5tsPw'
    },
    sarahAnnie: {
      title: 'sarahjumprope: Awesome Annie',
      url: 'https://www.youtube.com/watch?v=kzUjuaorktM'
    },
    sarahTj: { title: 'sarahjumprope: TJ', url: 'https://www.youtube.com/watch?v=C1xYKahebN4' },
    fukkunTj: {
      title: 'ナワトビライド: TJの練習法',
      url: 'https://www.youtube.com/watch?v=YplZg-VebwA'
    },
    ijruEvents: {
      title: 'IJRU Competition Rules: the events and their times',
      url: 'https://rules.ijru.sport/competition-manual/competitions'
    },
    ijruFalse: {
      title: 'IJRU Competition Rules: false starts and other violations',
      url: 'https://rules.ijru.sport/judging-manual/speed/violations'
    },
    ijruDeduct: {
      title: 'IJRU Competition Rules: misses, breaks, time and space',
      url: 'https://rules.ijru.sport/judging-manual/freestyle/single-rope/deductions'
    },
    chunichi8: {
      title: '中日新聞: ８の字跳びを連続で跳べるようになるコツ',
      url: 'https://www.youtube.com/watch?v=hB3VHd65oq4'
    },
    eduprac: {
      title: '教育実践研究所: 8の字連続跳びの指導',
      url: 'https://eduprac.blog.jp/archives/1069951327.html'
    },
    ropesFive: {
      title: "Learnin' The Ropes: five steps to teaching Double Dutch",
      url: 'https://www.learnintheropes.com/post/5-steps-to-teaching-double-dutch'
    },
    ropeSecretsDd: {
      title: 'Jump Rope Secrets: how to jump Double Dutch',
      url: 'https://jumpropesecrets.com/how-to-jump-double-dutch/'
    },
    regstyle: {
      title: 'REGSTYLE Double Dutch School: 縄の入り方',
      url: 'https://www.youtube.com/watch?v=M84p8c-orcw'
    },
    skipHopWheel: {
      title: 'Skip Hop: Chinese wheel',
      url: 'https://skip-hop.co.uk/skipping-skills/chinese-wheel/'
    },
    namuWheel: {
      title: 'NamuWiki: jumping rope in pairs',
      url: 'https://en.namu.wiki/w/%EC%A4%84%EB%84%98%EA%B8%B0/%EC%BB%A4%ED%94%8C%20%EC%A4%84%EB%84%98%EA%B8%B0/%EC%A7%9D%EC%A4%84%EB%84%98%EA%B8%B0'
    },
    yahooQuint: {
      title: 'Yahoo!知恵袋: 四重跳び、五重跳びの跳び方',
      url: 'https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q10141348870'
    },
    tarzanEight: {
      title: 'Tarzan: 森口明利 on seven and eight turns',
      url: 'https://tarzanweb.jp/post-243119'
    },
    natePush: {
      title: 'Nate K-G: how to push up with a jump rope',
      url: 'https://www.youtube.com/watch?v=l75uFC74fPg'
    }
  },
  skills: [
    {
      id: 'rope-length',
      name: 'Rope length',
      ja: '縄の長さ',
      track: 'basic',
      stage: 0,
      what: 'Size the rope to your height before learning to jump.',
      steps: [
        'Stand on the middle of the rope.',
        'Pull both handles up your body, level with each other.',
        'Start with them between the middle and top of your chest.'
      ],
      wrong: [
        [
          'The rope slaps the floor and trips you',
          'It is too long. Shorten it a little at a time until it only skims the ground.'
        ],
        [
          'You trip more after shortening',
          'That is normal at first. Take off less and give yourself time.'
        ]
      ],
      needs: {},
      levels: [],
      tutorial: yt(
        'oc9dRcjs3k0',
        'Kyle Easter',
        'How to Size Your Jump Rope - Sizing Your Jump Rope Correctly Is Very Important!',
        204,
        [48, 62]
      )
    },
    {
      id: 'turning',
      name: 'Start and turn',
      ja: '回し方',
      track: 'basic',
      stage: 0,
      what: 'Get the rope going from behind you and keep it going with your wrists.',
      steps: [
        'Hold one handle in each hand, in the back half away from the rope, with your thumbs resting on top.',
        'Rest the rope against the back of your calves and hold your hands in front to keep it taut.',
        'Move your hands back a little, then follow the rope up and over your head with your wrists.',
        'Once it is turning, keep your arms close to your sides and turn from your wrists.'
      ],
      wrong: [
        [
          'You make big shoulder circles',
          'After the small backward motion that starts the rope, keep it turning with your wrists.'
        ],
        ['You grip the handles hard', 'Hold them loosely, with your thumbs on top.']
      ],
      needs: { 'rope-length': 'own' },
      levels: [],
      read: ['konamiMae'],
      tutorial: yt(
        'IFgQfVQT_68',
        'Kyle Easter',
        'How To Jump Rope Beginner Basics: STARTING YOUR ROPE',
        241,
        [102, 112]
      )
    },
    {
      id: 'front-jump',
      name: 'Basic jump',
      ja: '前とび',
      track: 'basic',
      stage: 0,
      what: 'One small jump for each turn of the rope, going forwards.',
      steps: [
        'Without the rope, jump on the spot and tap your hips at the top of each jump to practise the timing.',
        'Swing the rope overhead and lift your toes to catch it underneath without jumping.',
        'Keep your hands low and close to your body so the rope can touch the ground.',
        'Jump the rope once, then stop the next turn beneath your lifted toes.',
        'Build to two, three and five jumps, with a toe catch after each set.',
        'Jump only a few centimetres on the balls of your feet, with nearly straight legs and soft knees.'
      ],
      wrong: [
        ['The rope lifts and catches your feet', 'Keep your hands low and close to your body.'],
        ['You kick your heels back', 'Keep your legs nearly straight with soft knees.']
      ],
      needs: { turning: 'own' },
      levels: [
        ['nerima', '10級, as まえとび'],
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      goal: ['5 jumps for 10級, the same for years 1 to 6.', 'nerima'],
      read: ['konamiMae'],
      tutorial: yt(
        'knhqqXCtoEU',
        'Lauren Jumps',
        'JUMP ROPE 101 - Learn The Basic Bounce',
        483,
        [339, 351]
      )
    },
    {
      id: 'back-jump',
      name: 'Backward jump',
      ja: '後ろとび',
      track: 'basic',
      stage: 1,
      what: 'The rope turns backwards while you hop over it.',
      steps: [
        'Start with the rope on the floor in front of your toes.',
        'Keep your hands relaxed beside your hips and turn the rope backwards over your head.',
        'Rise onto the balls of your feet so the rope can pass under your heels and stop beneath your toes.',
        'Repeat with a small hop, letting the rope pass all the way underneath.'
      ],
      wrong: [
        [
          'Your hips drop back and your hands drift',
          'Stand tall, with your hands beside your hips.'
        ],
        [
          'The rope will not come round',
          'Practise the wrist circle with both handles in one hand first.'
        ]
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['nerima', '7級 for years 1 and 2, 8級 for years 3 to 6'],
        ['fukui', '12級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      goal: ['5 jumps for years 3 to 6, 8級. Years 1 and 2 use 7級.', 'nerima'],
      read: ['konamiBack'],
      tutorial: yt(
        'uQWJDvNXdyM',
        'Jump Rope Canada',
        'JUMP ROPE Beginner Program - Backwards Jump // @JumpRopeCanada.ca',
        162,
        [116, 127]
      )
    },
    {
      id: 'half-turn',
      name: '180 turn',
      ja: '180°',
      track: 'basic',
      stage: 2,
      what: 'Turn half way round and go from forward jumping to backward, and back again.',
      steps: [
        'For a right turn, jump forwards, then side swing on your right. Mirror both directions for a left turn.',
        'Turn right halfway round with the swing, then open into backward jumps.',
        'To return, turn as the rope rises overhead and scoop it forwards into forward jumps.'
      ],
      wrong: [
        ['The rope tangles as you turn', 'Go slowly and let the swing carry the rope round.']
      ],
      needs: { 'back-jump': 'tutorial', 'side-swing': 'tutorial' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru2', 'Shinkansen course']
      ],
      tutorial: yt(
        'bmNFr71as9A',
        'Jump Rope Mom',
        'Learn how to 180 turn Jump Rope Trick Tutorial ~ Beginner',
        169,
        [93, 104]
      )
    },
    {
      id: 'spin',
      name: '360 turn',
      ja: '360°',
      track: 'basic',
      stage: 3,
      what: 'A whole turn: round to jump backwards once, then round to the front again.',
      steps: [
        'To turn left, make one side swing on your left, then two on your right.',
        'As the second right swing rises overhead, turn left, away from the swing, the rope still in a vertical plane.',
        'Open your arms and make one backward jump.',
        'Keep turning left to face the front again, then resume forward jumps.'
      ],
      wrong: [
        [
          'The rope comes round crooked',
          'Let the side swings buy you time and keep the rope turning in a vertical plane.'
        ]
      ],
      needs: { 'half-turn': 'tt', 'side-swing': 'tutorial' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru2', 'Shinkansen course']
      ],
      tutorial: yt(
        'Ck5sLntmg3I',
        'Kyle Easter',
        'How To Jump Rope: 360 Skill Tutorial',
        279,
        [198, 210]
      )
    },
    {
      id: 'full-twist',
      name: 'Full twist',
      track: 'basic',
      stage: 4,
      what: 'A whole turn in one big jump, with the rope passing under you before you land.',
      steps: [
        'Practise a right turn on the ground first. Start with a forward jump and your left foot ahead.',
        'As the rope drops in front, turn halfway right and scoop your arms down.',
        'Step with your left foot and keep turning right as your arms lift the rope in an arch.',
        'Face the front and jump the rope forwards. Keep the rope in front of you throughout the turn.',
        'Without the rope, practise turning all the way round in one jump and landing facing the front.',
        'With the rope, start with your left foot ahead and take off as the rope drops in front.',
        'Turn all the way round in the air, using the same scoop and arch with your arms.',
        'Speed up your arms to send the rope under your feet before you land.'
      ],
      wrong: [
        [
          'The rope goes behind your back',
          'Keep your arms forward and the rope visible throughout the turn.'
        ],
        [
          'You cannot complete the spin',
          'Start with a half-turn head start, then a quarter turn, before trying the whole airborne turn.'
        ]
      ],
      needs: { spin: 'own', 'double-under': 'own' },
      levels: [['tt', 'Level 2']],
      tutorial: yt(
        'h_MGxV40Fdo',
        'Tori Boggs',
        'JUMP ROPE TUTORIAL // FULL TURN & TWIST',
        554,
        [412, 421]
      )
    },

    {
      id: 'jog-step',
      name: 'Alternate foot step',
      ja: 'かけ足とび',
      track: 'steps',
      stage: 1,
      what: 'Run on the spot, one foot over the rope for each turn.',
      steps: [
        'Start with basic jumps, then practise a few turns on each foot separately.',
        'Change feet every two turns.',
        'Then change feet on every turn, with one step for each turn of the rope.',
        'Land quietly on the balls of your feet, keeping your heels off the floor.'
      ],
      wrong: [
        ['You hop twice on each foot', 'Change feet on every turn.'],
        [
          'The rope catches as you speed up',
          'Your arms drifted out. Keep your hands near your hips.'
        ]
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['nerima', '8級, years 1 and 2 or years 3 to 6'],
        ['fukui', '14級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      goal: ['10 steps for years 3 to 6, 8級. The years 1 and 2 card starts at 5.', 'nerima'],
      read: ['alternate'],
      tutorial: ja(
        'X0ZpXflYa4E',
        'なわとびなおてぃ',
        '【なわとび】解説！はじめてのかけ足とび',
        252,
        [132, 142]
      )
    },
    {
      id: 'side-straddle',
      name: 'Side straddle',
      ja: 'グーパーとび',
      track: 'steps',
      stage: 1,
      what: 'Jump your feet apart on one turn and together on the next.',
      steps: [
        'Bounce with your feet together.',
        'As the rope comes round, jump and land with your feet apart.',
        'On the next turn, jump your feet back together.',
        'Land on the balls of your feet both ways.'
      ],
      wrong: [
        [
          'The rope catches when your feet are apart',
          'Keep the wide jump close to shoulder width.'
        ],
        [
          'You lose the timing',
          'Try the feet without the rope, turning your hands as if you held one.'
        ]
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt(
        'doS8MDxQbaw',
        'The Way of the Jump Rope',
        'Learn the Side Straddle Jump Rope move: Important move involved in many tricks',
        232,
        [145, 157]
      )
    },
    {
      id: 'scissors',
      name: 'Scissors',
      ja: 'グーチョキとび',
      track: 'steps',
      stage: 1,
      what: 'One foot forward and one back, swapping as the rope goes under.',
      steps: [
        'Stand with one foot about 30 cm ahead of the other and jump the rope in that stance.',
        'Practise with the other foot ahead.',
        'Swap your feet in the air on each turn as the rope passes underneath.'
      ],
      wrong: [
        ['The rope clips you during the swap', 'Keep the jumps low and the elbows in by your ribs.']
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt('ipz6ubzBogM', 'Punk Rope', 'Learn the Scissors Step', 89, [12, 22])
    },
    {
      id: 'skier',
      name: 'Skier',
      ja: '左右とび',
      track: 'steps',
      stage: 1,
      what: 'Feet together, hopping from side to side.',
      steps: [
        'Without the rope, make small hops left and right with your feet together.',
        'Hold both handles in one hand and keep hopping as you swing the rope beside you.',
        'Hold one handle in each hand and jump the rope, hopping sideways once on each turn.'
      ],
      wrong: [
        ['You leap high and wide', 'Small hops are enough.'],
        ['One side goes further than the other', 'Aim for the same distance left and right.']
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt('pwChCKLLwN8', 'Punk Rope', 'The Skier Step', 303, [160, 171])
    },
    {
      id: 'bell',
      name: 'Bell',
      ja: '前後とび',
      track: 'steps',
      stage: 1,
      what: 'Feet together, hopping forwards and back like a swinging bell.',
      steps: [
        'Without the rope, hop a little forwards and back with your feet together.',
        'Hold both handles in one hand and keep hopping as you swing the rope beside you.',
        'Hold one handle in each hand and jump the rope, with one forward or backward hop per turn.'
      ],
      wrong: [
        ['You land stiff and feel it in your head', 'Bend ankles, knees and hips as you land.']
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt('z2ktpARV1qE', 'Punk Rope', 'The Bell Jump', 318, [146, 158])
    },
    {
      id: 'one-foot',
      name: 'One foot hop',
      ja: 'けんけんとび',
      track: 'steps',
      stage: 1,
      what: 'Keep jumping on one leg while the other stays off the floor.',
      steps: [
        'Start with basic jumps on both feet.',
        'Lift one foot with its knee in front, clear of the rope.',
        'Do a few hops on the other foot, then change legs.'
      ],
      wrong: [
        [
          'One leg gives up much sooner',
          'Swap often and build up both. Stop if a calf or ankle hurts.'
        ]
      ],
      needs: { 'front-jump': 'own' },
      levels: [['jjru1', 'Cat course']],
      tutorial: yt('SD9_ZuQ9MXk', 'Punk Rope', 'Learn How to Jump Rope on One Leg', 102, [34, 44])
    },
    {
      id: 'high-knees',
      name: 'High knees',
      ja: 'ハイニー',
      track: 'steps',
      stage: 2,
      what: 'The alternate foot step with your thighs coming up level.',
      steps: [
        'Start the alternate foot step slowly, keeping a steady rhythm.',
        'Raise your knees a little higher on each step until your lifted thigh is parallel to the floor.',
        'Keep landing on one foot per turn, then increase your pace as you become comfortable.'
      ],
      wrong: [
        [
          'You trip when the knees come up',
          'Drop back to the easy step and raise them again bit by bit.'
        ]
      ],
      needs: { 'jog-step': 'tutorial' },
      levels: [['jjru1', 'Lion course']],
      tutorial: yt(
        'MII0QvoM9M8',
        'Crossrope Jump Ropes',
        'Jump Rope Exercise Tutorial - High Knees [Crossrope]',
        287,
        [12, 21]
      )
    },
    {
      id: 'boxer-step',
      name: 'Boxer step',
      track: 'steps',
      stage: 2,
      what: 'Rock your weight from foot to foot while the free foot only taps.',
      steps: [
        'Without the rope, hop on your right foot while your left foot taps lightly.',
        'Change sides and practise hopping on your left foot while your right foot taps.',
        'Alternate on every hop. Put your weight on one foot while the other taps.',
        'Add the rope and practise each side separately, then alternate on every turn.'
      ],
      wrong: [
        ['Both feet take the weight', 'Keep all of it on one foot. The other barely touches.'],
        ['It feels counted and stiff', 'Say right, left, and let your arms hang easy.']
      ],
      needs: { 'one-foot': 'tutorial' },
      levels: [],
      tutorial: yt(
        '1-KvIEU03yc',
        'Jump Rope Dudes',
        'Learn The Jump Rope Boxer Skip In 5 Easy Steps',
        421,
        [191, 202]
      )
    },
    {
      id: 'heel-toe',
      name: 'Heel toe step',
      ja: 'トーヒールタッチ',
      track: 'steps',
      stage: 2,
      what: 'Tap a heel in front and a toe behind in a repeating pattern.',
      steps: [
        'Practise without the rope first. From a two-foot bounce, tap your left heel in front.',
        'On the next hop, move both feet back at once and tap your right toe behind you.',
        'On the next hop, bring your right foot forward to a heel tap, then repeat with the feet reversed.',
        'Add the rope slowly once the footwork feels familiar.'
      ],
      wrong: [
        [
          'Your feet and the rope fight each other',
          'Drill the feet without the rope, then add it slowly.'
        ]
      ],
      needs: { 'front-jump': 'tutorial' },
      levels: [['tt', 'Level 1']],
      tutorial: yt(
        'yAn8MDqKKkQ',
        'Kyle Easter',
        'If You Want To Jump Rope Like A Boxer, Learn This Footwork',
        152,
        [1, 11]
      )
    },
    {
      id: 'foot-cross',
      name: 'Foot cross',
      ja: 'クロスフット',
      track: 'steps',
      stage: 2,
      what: 'Cross your legs on one jump and open them wide again.',
      steps: [
        'Warm up your ankles, then practise jumping your feet wide and together.',
        'Without the rope, hop wide with your toes out, then narrow with your toes turned in.',
        'Add a small leg cross on the narrow hop, turning your feet out again as the ankles cross.',
        'Open your feet on the next hop. Practise with either leg in front.',
        'Add the rope, with your hands held a little lower.'
      ],
      wrong: [
        ['Your legs feel stiff and tangle', 'Loosen up and practise the twist on its own first.']
      ],
      needs: { 'front-jump': 'tutorial', 'side-straddle': 'tutorial' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt(
        'VN6Z29zph6c',
        'BRIX KNOW OH',
        'JUMP ROPE FEET CROSS/ X-FOOT CROSS TUTORIAL | Footwork series',
        481,
        [23, 31]
      )
    },
    {
      id: 'speed-step',
      name: 'Speed step',
      ja: '30秒スピード駆け足とび',
      track: 'steps',
      stage: 3,
      what: 'The alternate foot step at speed, also used for 30-second races.',
      steps: [
        'Do a few basic jumps to set your pace.',
        'Jump the rope with one foot per turn, alternating right and left.',
        'Keep your hips forward, knees in front and toes pointing down.',
        'Keep your elbows slightly behind you and drive each turn with your wrists.'
      ],
      wrong: [
        ['It sounds like a gallop', 'Each foot has to jump the rope on its own turn.'],
        [
          'Your hips go back and your arms spread',
          'Push the hips forward and pull the elbows in behind you.'
        ]
      ],
      needs: { 'jog-step': 'own' },
      levels: [['nerima', '2級 for years 3 to 6, as かけ足とび']],
      goal: ['80 steps for years 3 to 6, 2級. The card gives no time limit.', 'nerima'],
      read: ['naoty'],
      tutorial: yt(
        '54tq-D0lCFw',
        'JumpNropeTV',
        'JumpNrope Quick Tips - The Basics of Speed Step',
        188,
        [16, 21]
      )
    },

    {
      id: 'side-swing',
      name: 'Side swing',
      ja: 'サイドスイング',
      track: 'cross',
      stage: 1,
      what: 'Swing the rope past one side, then the other, without jumping over it.',
      steps: [
        'Bring your hands close together and swing the rope down beside your right hip.',
        'Move both hands across your body and swing the rope down beside your left hip.',
        'Lead with the top hand so its side of the rope travels outside the other strand.',
        'Alternate sides while keeping your torso still. Practise with either hand on top.'
      ],
      wrong: [
        ['The rope twists round itself', 'Take the top hand further to the outside on each swing.'],
        ['Your whole body turns', 'Move only your hands.']
      ],
      needs: { 'front-jump': 'own' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt(
        'RmeF1YtCk84',
        'Kyle Easter',
        'Ultimate Guide To Jump Rope Side Swings',
        261,
        [48, 58]
      )
    },
    {
      id: 'side-open',
      name: 'Side swing to jump',
      track: 'cross',
      stage: 1,
      what: 'Two side swings, then open the rope and jump it.',
      steps: [
        'Swing the rope beside your right hip, then beside your left with your right hand on top.',
        'As the rope rises overhead from the left swing, move your right hand back to your right hip.',
        'Open both hands to their usual jumping positions and trap the rope beneath both toes.',
        'Repeat the swings, then replace the toe catch with a small jump as the rope nears the floor.'
      ],
      wrong: [
        ['The rope will not open', 'Open from the swing where your right hand has crossed over.'],
        ['You open too soon', 'Wait until the rope is up over your head.']
      ],
      needs: { 'side-swing': 'tt', 'front-jump': 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      tutorial: yt(
        'moff-ZxKX94',
        'Jump Rope Canada',
        'JUMP ROPE Beginner Program - Side Swing Jump // @JumpRopeCanada.ca',
        264,
        [207, 219]
      )
    },
    {
      id: 'aya',
      name: 'Criss cross',
      ja: 'あやとび',
      track: 'cross',
      stage: 1,
      what: 'Jump with your arms crossed and open in turn.',
      steps: [
        'Without the rope, practise opening with your palms up and turning them down as you cross.',
        'Start with the rope taut behind your calves and swing it up and over.',
        'Cross your arms and catch the loop beneath both toes without jumping.',
        'Keep crossed hands low by your hips, with the rope ends of the handles angled slightly backwards.',
        'Add a small jump through the crossed loop, then open your arms for the next jump.',
        'Alternate crossed and open jumps, keeping your wrists turning through both.'
      ],
      wrong: [
        [
          'Only one foot fits through the loop',
          'Centre the loop and cross deeply enough to clear both feet. Check with a toe catch first.'
        ],
        [
          'The rope slows during the cross',
          'Keep your wrists turning and give a small flick as your arms open and cross.'
        ]
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['nerima', '7級 for years 3 to 6, 6級 for years 1 and 2'],
        ['fukui', '13級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Rabbit course'],
        ['fukkun', 'Level 0.5']
      ],
      goal: ['5 jumps for years 3 to 6, 7級. Years 1 and 2 use 6級.', 'nerima'],
      read: ['konamiAya'],
      tutorial: yt(
        'N6XdCUqpDvA',
        'Kyle Easter',
        'How To Jump Rope Criss Cross (This Makes It EASY)',
        203,
        [105, 117]
      )
    },
    {
      id: 'cross-hold',
      name: 'Held cross',
      ja: '交差とび',
      track: 'cross',
      stage: 1,
      what: 'Keep your arms crossed and jump turn after turn.',
      steps: [
        'Learn steady criss-cross jumps first.',
        'Hold both handles in one hand and practise wrist turns with that arm in its crossed position.',
        'Practise with the other hand too.',
        'Hold one handle in each hand, cross your arms deeply and keep jumping without opening.'
      ],
      wrong: [
        ['The rope hits your body', 'The cross is too shallow. Reach further across.'],
        [
          'The rope slows and stops',
          'Practise the wrist circle in the crossed place, one hand at a time.'
        ]
      ],
      needs: { aya: 'tutorial' },
      levels: [
        ['nerima', '6級 for years 3 to 6, 5級 for years 1 and 2'],
        ['fukui', '5級'],
        ['jjru1', 'Cat course'],
        ['fukkun', 'Level 0.5']
      ],
      goal: ['5 jumps for years 3 to 6, 6級. Years 1 and 2 use 5級.', 'nerima'],
      tutorial: ja(
        'trgWUNk1Z7o',
        'Konami Sports Club',
        'コナミスポーツクラブ 体操スクール／なわとび ～交差とび～',
        181,
        [104, 113]
      )
    },
    {
      id: 'side-cross',
      name: 'Side swing cross',
      ja: '側振とび',
      track: 'cross',
      stage: 2,
      what: 'A side swing, then a crossed jump, on each side in turn.',
      steps: [
        'From basic jumps, make a side swing.',
        'Cross your arms deeply and low in front of your navel, then jump through the crossed loop.',
        'Make another side swing instead of reopening for a basic jump.',
        'Repeat that slowly, with every side swing on the same side. Then the other side, and at last in turn.'
      ],
      wrong: [
        [
          'The crossed loop catches your feet',
          'Cross your arms more deeply in front of your navel.'
        ],
        [
          'The second arm stays against your body',
          'Move it a little outside your body before bringing it across.'
        ]
      ],
      needs: { 'side-open': 'tt', aya: 'tt' },
      levels: [
        ['nerima', '6級 for years 3 to 6'],
        ['tt', 'Level 1'],
        ['jjru1', 'Rabbit course']
      ],
      goal: ['5 jumps for years 3 to 6, 6級.', 'nerima'],
      tutorial: takkun(
        'ibV0qxIh1mU',
        '【縄跳び】サイドクロス（側振とび）の仕方　＃オンライン授業　＃たっくん',
        361,
        [4, 14]
      )
    },
    {
      id: 'back-aya',
      name: 'Backward criss cross',
      ja: '後ろあやとび',
      track: 'cross',
      stage: 2,
      what: 'Criss cross with the rope turning backwards.',
      steps: [
        'Practise steady backward jumps with your body upright and your hands beside your hips.',
        'Start with the rope in front. Swing it backwards over your head and cross deeply at your navel.',
        'Without jumping, stop the crossed loop against the backs of your heels; repeat after one open backward jump.',
        'Next, jump through the crossed loop, then open your arms for another backward jump.',
        'Alternate one open backward jump and one crossed backward jump.'
      ],
      wrong: [
        [
          'The crossed turn catches',
          'Cross deeply, down in front of your navel, not out in front of you.'
        ]
      ],
      needs: { 'back-jump': 'tt', aya: 'tt' },
      levels: [
        ['nerima', '5級 for years 3 to 6, 4級 for years 1 and 2'],
        ['fukui', '10級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Lion course']
      ],
      goal: ['5 jumps for years 3 to 6, 5級. Years 1 and 2 use 4級.', 'nerima'],
      tutorial: takkun(
        '6qoJs8adABk',
        '【縄跳び】後ろあやとびのやり方　＃オンライン授業　＃たっくん',
        340,
        [18, 30]
      )
    },
    {
      id: 'back-cross',
      name: 'Backward held cross',
      ja: '後ろ交差とび',
      track: 'cross',
      stage: 2,
      what: 'Stay crossed while the rope turns backwards.',
      steps: [
        'Learn steady backward criss-cross jumps first.',
        'Hold both handles in one hand and turn the rope backwards with that arm in its crossed position.',
        'Practise with the other hand too.',
        'Hold one handle in each hand, cross your arms and keep jumping backwards without opening.'
      ],
      wrong: [['The rope will not keep going', 'Practise the wrist turn alone, with each hand.']],
      needs: { 'back-aya': 'tutorial', 'cross-hold': 'own' },
      levels: [
        ['nerima', '5級 for years 3 to 6, 3級 for years 1 and 2'],
        ['fukui', '5級'],
        ['jjru1', 'Lion course']
      ],
      goal: ['5 jumps for years 3 to 6, 5級. Years 1 and 2 use 3級.', 'nerima'],
      tutorial: ja(
        'trgWUNk1Z7o',
        'Konami Sports Club',
        'コナミスポーツクラブ 体操スクール／なわとび ～交差とび～',
        181,
        [160, 168]
      )
    },
    {
      id: 'kaeshi',
      name: 'Front and back cross',
      ja: '返しとび',
      track: 'cross',
      stage: 2,
      what: 'Turn the rope with one arm in front and one behind your back. No jumping.',
      steps: [
        'Start with the rope behind your legs and a handle in each hand in front of you.',
        'Swing it forwards over your head, then take your left arm behind your back and your right across your stomach.',
        'Keep both wrists turning. The rope passes one side of you and comes round to the front.',
        'Now open your arms. You are back at the start, with the rope behind your legs, and never jumped.',
        'Practise with your right arm behind your back, then alternate sides.'
      ],
      wrong: [
        ['The rope stalls', 'Take the back hand right across behind you, not just to your hip.']
      ],
      needs: { 'side-swing': 'own' },
      levels: [
        ['nerima', '5級 for years 3 to 6'],
        ['jjru2', 'Shinkansen course']
      ],
      goal: ['5 in a row for years 3 to 6, 5級.', 'nerima'],
      tutorial: ja(
        '8ONlylcWyBM',
        'Konami Sports Club',
        'コナミスポーツクラブ 体操スクール／なわとび ～かえしとび　まえ～',
        140,
        [111, 119]
      )
    },
    {
      id: 'eb',
      name: 'EB cross',
      ja: '前後交差とび',
      track: 'cross',
      stage: 3,
      what: 'A cross with one arm in front of your hips and one behind your back.',
      steps: [
        'Practise without jumping. Make a right side swing with the right handle pointing at the floor.',
        'Take your right hand up and across your back, with the back of your hand against your back.',
        'Cross your left hand to your right hip and keep both wrists turning.',
        'Uncross as the loop drops into view near eye level. Practise on both sides.',
        'For the jump, hold the EB shape for a full rope turn and first let the loop touch your feet.',
        'Add a hop through the loop. Try one foot or both feet, then open and keep jumping.'
      ],
      wrong: [
        [
          'The rope catches your arm as you open',
          'You opened a moment early. Wait for the loop to come down.'
        ],
        ['The rope hits your shoulder', 'Reach further round your back.']
      ],
      needs: { 'side-cross': 'tt', aya: 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru3', 'Ozeki course'],
        ['fukkun', 'Level 1'],
        ['ijru', 'Level 1, one arm restricted']
      ],
      read: ['hands'],
      tutorial: yt(
        'NuJZlQv7WS0',
        'Kyle Easter',
        'If You Want To Learn The Jump Rope EB Skill, Watch This',
        270,
        [6, 9]
      )
    },
    {
      id: 'crougar',
      name: 'Crougar (leg over)',
      ja: 'クルーガー',
      track: 'cross',
      stage: 3,
      what: 'One arm goes under the knee of the same side while you hop on the other foot.',
      steps: [
        'Without the rope, lift your right knee and reach your right hand under it from the inside.',
        'Reach in only as far as the knee: your foot sticks out beyond your hand. The left hand stays at the left hip.',
        'Swing the rope overhead, reach under your right knee and hop through on your left foot.',
        'As the rope rises again, guide both hands down towards your raised right foot.',
        'Slide the loop off that foot into a side swing, bringing the raised leg a little more forward.'
      ],
      wrong: [
        [
          'The raised foot stays caught on the way out',
          'Guide the rope off and bring that leg a little more to the front.'
        ]
      ],
      needs: { aya: 'tt', 'side-swing': 'tutorial' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru3', 'Sekiwake course'],
        ['fukkun', 'Level 1'],
        ['ijru', 'Level 1, one arm restricted']
      ],
      read: ['hands'],
      tutorial: yt(
        'gRnscMCE8PE',
        'Curbside Circus',
        'How to Circus! | JUMP ROPE CROUGAR',
        127,
        [23, 31]
      )
    },
    {
      id: 'toad',
      name: 'Toad',
      ja: 'トード',
      track: 'cross',
      stage: 3,
      what: 'A cross with the lower arm under the opposite leg.',
      steps: [
        'Without the rope, lift your left knee and reach your right hand underneath from the inside.',
        'Cross your left arm over your right and extend both hands beyond the sides of your body.',
        'With the rope behind you, swing it overhead and cross your arms as you lift your left knee.',
        'Hop through the crossed loop on your right foot, keeping your chest up.',
        'As the rope comes round in front again, open your arms and jump through it onto both feet.'
      ],
      wrong: [
        ['The loop is too small to get through', 'Cross further, so both hands poke out wide.'],
        ['You fold forwards', 'Keep your chest up and bring the knee to you.']
      ],
      needs: { aya: 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru2', 'Express course'],
        ['fukkun', 'Level 1'],
        ['ijru', 'Level 1, one arm restricted']
      ],
      read: ['hands'],
      tutorial: yt('Xu-SD-4sP9o', 'Curbside Circus', 'How to Circus! | JUMP ROPE TOAD', 140, [2, 8])
    },
    {
      id: 'inverse-toad',
      name: 'Inverse toad',
      ja: 'インバーストード',
      track: 'cross',
      stage: 4,
      what: 'A toad with the arm coming under the leg of its own side, from outside.',
      steps: [
        'Stand with the rope behind you. Lift your right knee high and keep your chest up.',
        'Reach your right hand under that knee from the outside and cross your left hand to your right hip.',
        'Swing the rope overhead, form the cross and catch it beneath your left toes without jumping.',
        'Repeat with a hop through the crossed loop, keeping your right knee raised until the rope clears.',
        'Return both hands directly to your sides and make an open jump, keeping your chest upright.'
      ],
      wrong: [
        ['The leg drops too soon', 'Hold the knee up until the rope is past.'],
        [
          'The rope clips you as you come out',
          'Bring your hands straight back to your sides, not wide.'
        ]
      ],
      needs: { toad: 'tt' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 1']
      ],
      read: ['hands'],
      tutorial: nate(
        'mf5wdJ2tONA',
        'INVERSE TOAD CROSS (with slow motion) JUMP ROPE TUTORIAL | COACH NATE K-G',
        270,
        [6, 11]
      )
    },
    {
      id: 'as',
      name: 'AS cross',
      track: 'cross',
      stage: 3,
      what: 'A cross with both arms behind your knees.',
      steps: [
        'Without the rope, cross both arms behind your knees. Your legs may be bent or straight.',
        'Start basic jumps and practise lowering your hands into that position after a bounce.',
        'Keep turning with a little more power so the rope comes up and over your head.',
        'Stay low at first to give the loop room to clear your body.',
        'Wait a little longer than for a basic jump before hopping through the crossed loop.'
      ],
      wrong: [
        [
          'The rope drifts to one side or catches your head',
          'Cross the hand on that side further across.'
        ]
      ],
      needs: { aya: 'tt' },
      levels: [
        ['tt', 'Level 1'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Level 2, two arms restricted']
      ],
      read: ['hands'],
      tutorial: yt(
        'QB3ixx8Ns8A',
        'RDZP',
        'How to do the A.S (Behind the Knees cross) jump rope trick.',
        197,
        [18, 27]
      )
    },
    {
      id: 'ts',
      name: 'TS cross',
      ja: '背面交差とび',
      track: 'cross',
      stage: 3,
      what: 'A cross with both arms behind your back.',
      steps: [
        'Pull your shoulders back and cross both hands behind your waist until your forearms or wrists touch.',
        'Start with the rope in front of your feet and swing it gently away from your body.',
        'Hop over the rope as you pull it underneath, then scoop both hands into the cross behind your waist.',
        'Keep your hands turning and catch the rope beneath your toes while holding the cross.',
        'Repeat from a basic jump, then jump through the TS loop and finish in another crossed toe catch.',
        'Next, jump through the TS loop and bring both arms out together for an open jump.'
      ],
      wrong: [
        [
          'You cannot get the hands across',
          'Stand upright, do not round your back. Stretch your shoulders.'
        ],
        ['One arm leaves the cross first', 'Bring both out together.']
      ],
      needs: { aya: 'tt', eb: 'own' },
      levels: [
        ['tt', 'Level 1'],
        ['jjru3', 'Yokozuna course'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Level 2, two arms restricted']
      ],
      read: ['hands'],
      tutorial: nate(
        'PZ3ztmqQrpo',
        'TS CROSS (with slow motion) - JUMP ROPE TUTORIAL | COACH NATE K-G',
        286,
        [274, 285]
      )
    },
    {
      id: 'cl',
      name: 'CL cross',
      track: 'cross',
      stage: 3,
      what: 'A cross with one arm behind your knees and the other behind your back.',
      steps: [
        'Squat with your chest parallel to the floor.',
        'Practise crossing your left hand behind both knees and your right hand across your back.',
        'Start with the rope behind you, swing it overhead and let it stop on the floor in front.',
        'Hop as you drag the rope underneath, then scoop both hands into the CL cross.',
        'Keep both wrists turning and catch the next loop beneath your toes while holding the cross.',
        'Repeat, then jump the next loop and open only after it has passed beneath your feet.',
        'Once this works, remove the stop. Jump a little earlier and keep your hands a little higher as you squat.'
      ],
      wrong: [
        ['The knee hand comes out early', 'Hold the cross until the rope has gone under.'],
        ['The rope will not go round', 'Turn with both hands, not just the top or bottom one.']
      ],
      needs: { eb: 'tutorial', as: 'own' },
      levels: [
        ['tt', 'Level 1'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Level 2, two arms restricted']
      ],
      read: ['tt'],
      tutorial: nate(
        'RJB-neNnwrs',
        'CL CROSS (with slow motion) JUMP ROPE TUTORIAL | COACH NATE K-G',
        276,
        [4, 13]
      )
    },
    {
      id: 'awesome-annie',
      name: 'Awesome Annie',
      ja: 'オウサムアニー',
      track: 'cross',
      stage: 3,
      what: 'Swing from a crougar straight into a toad and back, legs swapping.',
      steps: [
        'Start in a right Crougar, with your right hand under your raised right knee. Keep your chest up.',
        'Hop through the Crougar and let the rope swing beside your right leg while keeping that knee up.',
        'Lower your right leg as the rope swings across to your left side.',
        'Lift your left knee and bring your right hand underneath, with your left arm crossing over, to form Toad.',
        'Learn that change by stepping first, then add a hop through the Toad loop as you switch legs.',
        'Reverse the swing and leg change to return from Toad to Crougar, first by stepping.',
        'Replace the stepping return with a hop, keeping both hands close to your body.',
        'Finish by exiting the Crougar into a regular crossed jump.'
      ],
      wrong: [
        ['The free hand flies high or wide', 'Keep it compact, near your body.'],
        ['You hunch over and lose sight', 'Stand upright and lift the leg to you.']
      ],
      needs: { toad: 'tt', crougar: 'tt' },
      levels: [['tt', 'Level 1']],
      read: ['sarahAnnie'],
      tutorial: nate(
        'SV4xe4NgHIQ',
        'AWESOME ANNIE (with slow motion) - JUMP ROPE TUTORIAL | COACH NATE K-G',
        264,
        [6, 13]
      )
    },
    {
      id: 'elephant',
      name: 'Elephant',
      ja: 'エレファントトード',
      track: 'cross',
      stage: 4,
      what: 'A cross with both arms under the same leg.',
      steps: [
        'Start with the rope in front. Lift your right leg and cross both arms underneath it.',
        'Make the cross wide enough for both wrists to keep turning.',
        'Swing the rope backwards over your head and let it touch the floor behind your left foot.',
        'Repeat with a hop on your left foot through that loop.',
        'To enter from backward jumps, lift your right leg and hop the rope on your left foot before crossing.',
        'Cross both arms under your right leg immediately after that hop, then jump the next loop.',
        'Open your arms as your right leg lowers, before the foot touches the floor, and resume backward jumps.'
      ],
      wrong: [
        ['The rope will not get round', 'Widen the cross, so your wrists have room to turn.'],
        ['The rope hits the standing foot', 'Jump a bit higher on that leg.']
      ],
      needs: { 'inverse-toad': 'tt', toad: 'tt', 'back-jump': 'tutorial' },
      levels: [['tt', 'Level 2']],
      tutorial: yt(
        'f6f8ZHX_emU',
        'Jumpplus World',
        'JUMP ROPE TUTORIAL // Trick : Elephant',
        285,
        [6, 16]
      )
    },
    {
      id: 'caboose',
      name: 'Caboose',
      ja: 'カブースクロス',
      track: 'cross',
      stage: 4,
      what: 'A cross between your legs and behind your knees that turns into backward jumping.',
      steps: [
        'Practise crossing both arms between your legs and behind your knees, with your wrists behind your knees.',
        'Take two basic jumps, then straddle your feet on the third and stop the rope in front.',
        'Cross between your legs, close your feet and swing the rope backwards round your body without jumping it.',
        'On the next turn, jump high through the loop with your feet close together.',
        'As the rope comes out in front, pull your arms out, open them and go on with backward jumps.',
        'For the crossed exit, keep your arms crossed as you come out and make a backward crossed jump.'
      ],
      wrong: [
        [
          'The rope catches between your feet',
          'Bring your feet together before the jump. Your knees do not have to touch.'
        ]
      ],
      needs: { as: 'own', 'back-jump': 'tutorial' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Level 2, two arms restricted']
      ],
      tutorial: yt('19g6jVQdF-o', "Let's Jump, LA", 'Jump Rope Tutorial: Caboose', 144, [97, 106])
    },

    ...jumpRopeTricks,
    ...jumpRopeContest
  ]
};
