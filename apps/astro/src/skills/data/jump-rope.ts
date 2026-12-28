import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });
const fukkun = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(
    id,
    'ナワトビライドチャンネル(なわとび技研究科ふっくん・第二チャンネル)',
    title,
    seconds,
    show
  );
const takkun = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(id, 'たっくんフレンズ', title, seconds, show);
const nate = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Nate K-G', title, seconds, show);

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
    { id: 'power', name: 'Power', ja: 'パワー' }
  ],
  stages: [
    {
      name: 'First jumps',
      basis: 'Nakamura Nishi Elementary card for years 1 and 2, 10級 and 9級'
    },
    {
      name: 'School basics',
      basis: 'Nakamura Nishi Elementary cards, 8級 to 6級, and the JJRU beginner test'
    },
    {
      name: 'First doubles',
      basis: 'Nakamura Nishi Elementary card for years 3 to 6, 5級 and 4級'
    },
    { name: 'Freestyle', basis: 'The Tricktionary level 1, and the school card from 3級' },
    { name: 'Advanced', basis: 'The Tricktionary level 2' },
    { name: 'Expert', basis: 'The Tricktionary level 3' },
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
      what: 'Cut or tie the rope to your height before anything else.',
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
        'Rest the rope against your calves and hold your hands in front, rope tight.',
        'Move your hands back a little, then swing the rope up and over.',
        'Keep it going with your wrists. Arms stay close to your sides.'
      ],
      wrong: [
        ['Big circles from the shoulders', 'Turn from the wrists only.'],
        ['You grip the handles hard', 'Hold them loosely, thumbs on top.']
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
        'Swing the rope over and trap it under your lifted toes.',
        'Do one jump, then trap it again.',
        'Add jumps one at a time: two, three, five in a row.',
        'Jump only a few centimetres, on the balls of your feet.'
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
      goal: ['5 jumps for 10級', 'nerima'],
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
      what: 'The same jump with the rope turning backwards.',
      steps: [
        'Start with the rope on the floor in front of your toes.',
        'Swing it up and back over your head.',
        'Let it run under your heels and catch it under your toes.',
        'Then add a small hop, so it passes right through.'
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
      goal: ['5 jumps for 8級', 'nerima'],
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
      track: 'basic',
      stage: 2,
      what: 'Turn half way round and go from forward jumping to backward, and back again.',
      steps: [
        'Jump forwards, then swing the rope to one side instead of jumping.',
        'Turn with that swing and open into a backward jump.',
        'To come back, turn as the rope goes over your head and swing it forwards.'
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
      track: 'basic',
      stage: 3,
      what: 'A whole turn: round to jump backwards once, then round to the front again.',
      steps: [
        'To go left, side swing once on the left, then twice on the right.',
        'As the second swing comes over, turn and bring the rope through upright.',
        'Open for one backward jump.',
        'Keep turning to the front and carry on forwards.'
      ],
      wrong: [
        [
          'The rope comes round crooked',
          'Let the side swings buy you time and keep the rope upright.'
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
        'First turn all the way round on the floor, with the rope always in front.',
        'Without the rope, jump a full spin and land facing front.',
        'With the rope, take off as it comes down and whip it under before you land.'
      ],
      wrong: [
        [
          'The rope ends up behind your back',
          'Keep your arms forward, so you can see the rope all the way.'
        ],
        [
          'You cannot make the whole spin',
          'Start a quarter turn round, then take that head start away.'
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
        'Jump on both feet, then try a few turns on each foot alone.',
        'Change feet every two turns.',
        'Then change every turn: one turn of the rope, one step.',
        'Stay on your toes and land quietly.'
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
        ['nerima', '8級'],
        ['fukui', '14級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Cat course']
      ],
      goal: ['10 steps for 8級', 'nerima'],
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
        ['The rope catches when your feet are apart', 'Go only a bit wider than your shoulders.'],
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
        'Stand with one foot about a foot length ahead and jump like that.',
        'Try the same with the other foot ahead.',
        'Now swap feet in the air each time the rope passes.'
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
        'Without the rope, make small hops left and right, feet together.',
        'Hold both handles in one hand and hop while it swings beside you.',
        'Then jump it for real, pushing off and landing on both feet at once.'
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
        'Without the rope, hop a little forwards, then back, turning your wrists.',
        'Swing the rope beside you in one hand while you hop.',
        'Then jump it, one hop forwards or back for each turn.'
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
      ja: '片足とび',
      track: 'steps',
      stage: 1,
      what: 'Keep jumping on one leg while the other stays off the floor.',
      steps: [
        'Start with the basic jump.',
        'Lift one foot, knee forward, out of the way of the rope.',
        'Do a few hops, then change legs.'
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
        'Start the alternate foot step slowly.',
        'Raise your knees a little more with each step.',
        'Go until your thigh is level with the floor, then pick up speed.'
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
        'Without the rope, hop on one foot while the other taps lightly.',
        'Change sides and do the same.',
        'Switch sides every other hop: right with a left tap, left with a right tap.',
        'Add the rope, on one side first, then switching.'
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
      track: 'steps',
      stage: 2,
      what: 'Tap a heel in front and a toe behind in a repeating pattern.',
      steps: [
        'From a two foot bounce, tap your left heel in front.',
        'Shift both feet back and tap your right toe behind.',
        'Bring the right foot forward to a heel tap. Now it repeats mirrored.'
      ],
      wrong: [
        [
          'Your feet and the rope fight each other',
          'Drill the feet without the rope, then add it slowly.'
        ]
      ],
      needs: { 'boxer-step': 'tutorial' },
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
        'Warm up your ankles, then jump feet wide and together.',
        'Twist both feet one way, then the other, without crossing yet.',
        'Cross your feet, then jump them apart, first without the rope.',
        'Add the rope, with your hands held a little lower.'
      ],
      wrong: [
        ['Your legs feel stiff and tangle', 'Loosen up and practise the twist on its own first.']
      ],
      needs: { 'side-straddle': 'tutorial' },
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
      what: 'The alternate foot step as fast as you can, as raced for 30 seconds.',
      steps: [
        'Do a few basic jumps to set your pace.',
        'Change to one foot per turn: right, left, right, left.',
        'Keep hips forward, elbows slightly back and only your wrists turning.'
      ],
      wrong: [
        ['It sounds like a gallop', 'Each foot has to jump the rope on its own turn.'],
        [
          'Your hips go back and your arms spread',
          'Push the hips forward and pull the elbows in behind you.'
        ]
      ],
      needs: { 'jog-step': 'own' },
      levels: [['nerima', 'かけ足とび, up to 2級']],
      goal: ['80 かけ足とび steps for 2級', 'nerima'],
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
        'With hands close together, swing the rope down beside one hip.',
        'Cross over and swing it down the other side.',
        'Lead with the top hand, out past your side. Keep your chest still.'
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
      ja: 'サイドオープン',
      track: 'cross',
      stage: 1,
      what: 'Two side swings, then open the rope and jump it.',
      steps: [
        'Swing on your right, then on your left with your right hand on top.',
        'When the rope comes up over your head, pull your hands apart.',
        'Trap it under your toes first, then hop over it.'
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
        'Swing the rope over, cross your arms and trap it under your toes.',
        'Keep your hands low by your hips, handles pointing back.',
        'Now alternate: cross, jump, open, jump.',
        'Keep flicking your wrists while your arms are crossed.'
      ],
      wrong: [
        ['Only one foot gets through the loop', 'Cross deeper and keep the loop in the middle.'],
        ['The rope dies in the cross', 'Your wrists froze. Keep them turning.']
      ],
      needs: { 'front-jump': 'tt' },
      levels: [
        ['nerima', '7級 for years 3 to 6, 6級 for years 1 and 2'],
        ['fukui', '13級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Rabbit course'],
        ['fukkun', 'Level 0.5']
      ],
      goal: ['5 jumps for 7級', 'nerima'],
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
        'Get a steady criss cross first.',
        'With both handles in one hand, circle the wrist where it sits when crossed.',
        'Cross wide and stay there, turning with your wrists only.'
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
        ['nerima', '6級'],
        ['fukui', '5級'],
        ['jjru1', 'Cat course'],
        ['fukkun', 'Level 0.5']
      ],
      goal: ['5 jumps for 6級', 'nerima'],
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
        'After a few basic jumps, swing the rope beside you.',
        'Cross your arms low and wide in front of your navel and jump.',
        'Say the two beats out loud while you do it.',
        'Practise it to the other side too.'
      ],
      wrong: [
        ['The cross is small and your legs show through', 'Cross until the rope hides your legs.'],
        ['The second arm stays against your body', 'Carry it out past your side before it crosses.']
      ],
      needs: { 'side-open': 'tt', aya: 'tt' },
      levels: [
        ['nerima', '6級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Rabbit course']
      ],
      goal: ['5 jumps for 6級', 'nerima'],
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
        'Get steady backward jumps first, standing tall.',
        'With the rope in front of your toes, cross at your navel and draw it back under.',
        'Then alternate: one open backward jump, one crossed.'
      ],
      wrong: [
        [
          'The crossed turn catches',
          'Cross deeply, down in front of your navel, not out in front of you.'
        ]
      ],
      needs: { 'back-jump': 'tt', aya: 'tt' },
      levels: [
        ['nerima', '5級'],
        ['fukui', '10級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Lion course']
      ],
      goal: ['5 jumps for 5級', 'nerima'],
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
        'Get a steady backward criss cross first.',
        'Turn the rope backwards with one hand, wrist in its crossed place.',
        'Cross, stay crossed and jump, turning from the wrists.'
      ],
      wrong: [['The rope will not keep going', 'Practise the wrist turn alone, with each hand.']],
      needs: { 'back-aya': 'tutorial', 'cross-hold': 'own' },
      levels: [
        ['nerima', '5級'],
        ['fukui', '5級'],
        ['jjru1', 'Lion course']
      ],
      goal: ['5 jumps for 5級', 'nerima'],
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
        'Put one arm across your front and the other across your back.',
        'Turn the rope like that until it comes round in front of you.',
        'Open both hands. You are back where you started.',
        'Then swap which arm goes behind, side after side.'
      ],
      wrong: [
        ['The rope stalls', 'Take the back hand right across behind you, not just to your hip.']
      ],
      needs: { 'side-swing': 'own' },
      levels: [
        ['nerima', '5級'],
        ['jjru2', 'Shinkansen course']
      ],
      goal: ['5 in a row for 5級', 'nerima'],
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
        'Side swing right, with the right handle pointing at the floor.',
        'Take the right hand behind your back and cross the left one to your right hip.',
        'Practise it as a swing, then jump through the loop.',
        'Open again once the loop drops to eye level.'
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
        'Without the rope, lift your right leg and pass your right hand under it.',
        'Swing the rope over, reach under the leg and hop through on your left foot.',
        'To get out, send both hands towards the raised foot and side swing off.'
      ],
      wrong: [
        [
          'The raised foot stays caught on the way out',
          'Guide the rope off and bring that leg a little more to the front.'
        ]
      ],
      needs: { aya: 'tt' },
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
        'Without the rope, lift your left leg, reach the right arm under it, left arm over.',
        'Push both hands out until they show on each side of you.',
        'Swing the rope over, cross under the leg and hop through.',
        'Open as the rope comes up in front and land on two feet.'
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
        'Lift your right knee high and keep your chest up.',
        'Pass the right arm under it from outside, all the way across. Cross the left too.',
        'Trap the rope on your toes in that shape, with no jump.',
        'Then jump it crossed, and jump out open.'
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
        'Crouch and cross your arms behind both knees, legs bent or straight.',
        'Practise dropping into that shape from small bounces.',
        'Swing harder to bring the rope over. Stay low at first.',
        'Wait a split second longer than usual before you jump.'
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
        'Pull your shoulders back and cross behind you until your forearms touch.',
        'Start with the rope in front, pull it under, then scoop into the cross.',
        'Catch it under your toes, still crossed.',
        'Then jump it crossed, and open with both arms at once.'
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
        'Squat, one hand behind both knees and the other behind your back.',
        'Stop the rope on the floor, then drag it through as you scoop into the cross.',
        'Catch it on your toes in the cross, then later jump out open.',
        'Last, drop the stop: jump a bit early and keep both wrists turning.'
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
      track: 'cross',
      stage: 3,
      what: 'Swing from a crougar straight into a toad and back, legs swapping.',
      steps: [
        'Hop a crougar and let the rope swing past your side.',
        'Drop that leg as the rope crosses over, and lift the other into a toad.',
        'Step through the change first, then jump it.',
        'Keep your hands close in and your chest up.'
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
      track: 'cross',
      stage: 4,
      what: 'A cross with both arms under the same leg.',
      steps: [
        'Lift one leg and cross both arms under it, as wide as you can.',
        'The video teaches it backwards: swing from the front, over your head, and jump.',
        'Link it: backward jump, cross as you lift, jump through, then open.',
        'Open your arms before the raised foot touches down.'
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
      ja: 'カブース',
      track: 'cross',
      stage: 4,
      what: 'A cross between your legs and behind your knees that turns into backward jumping.',
      steps: [
        'Jump twice, then straddle and stop the rope in front of you.',
        'Cross your arms between your legs, behind your knees, and swing the rope round.',
        'Snap your feet together and jump as high as you can over it.',
        'Swing it out behind and carry on jumping backwards.'
      ],
      wrong: [
        ['The rope catches between your feet', 'Get your feet right together before it arrives.']
      ],
      needs: { as: 'own', 'back-jump': 'tutorial' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Level 2, two arms restricted']
      ],
      tutorial: yt('19g6jVQdF-o', "Let's Jump, LA", 'Jump Rope Tutorial: Caboose', 144, [97, 106])
    },

    {
      id: 'double-under',
      name: 'Double under',
      ja: '二重とび',
      track: 'multi',
      stage: 2,
      what: 'The rope passes under you twice in one jump.',
      steps: [
        'Take three easy jumps, then jump high and spin fast.',
        'Speed up on the third jump, while the rope is still in front.',
        'Make small circles with your wrists.',
        'Practise the rhythm with both handles in one hand at your side.'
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
        ['nerima', '5級'],
        ['fukui', '9級'],
        ['tt', 'Level 1'],
        ['jjru1', 'Lion course'],
        ['ijru', 'Multiples, level 1'],
        ['fukkun', 'Level 1']
      ],
      goal: ['5 jumps for 5級', 'nerima'],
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
        ['nerima', '4級'],
        ['fukui', '3級, as 二重あやとび'],
        ['tt', 'Level 1'],
        ['jjru2', 'Express course'],
        ['fukkun', 'Level 1']
      ],
      goal: ['3 jumps for 4級', 'nerima'],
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
        ['nerima', '3級'],
        ['fukui', '4級'],
        ['tt', 'Level 2'],
        ['jjru3', 'Ozeki course']
      ],
      goal: ['3 jumps for 3級', 'nerima'],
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
      track: 'multi',
      stage: 3,
      what: 'A side swing and an open turn inside one jump.',
      steps: [
        'First do ten side swings with jumps in a row.',
        'Swing to one side and jump as the rope hits the floor there.',
        'In the air, open your hands and take the rope under your feet.',
        'Do them one at a time, then add the other side.'
      ],
      wrong: [['You run out of air', 'Move your hands quicker and jump a bit higher.']],
      needs: { 'double-under': 'tt', 'side-open': 'tt' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 1']
      ],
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
      ja: '二重交差とび',
      track: 'multi',
      stage: 3,
      what: 'Two turns in one jump with your arms crossed the whole time.',
      steps: [
        'Get solid double unders and held crosses first.',
        'Cross in front of your navel and stay crossed through both turns.',
        'Snap the wrists fast and look down so you lean a little forward.'
      ],
      wrong: [
        [
          'Your feet catch the rope',
          'Try bending your knees up. If that is worse, keep them straight.'
        ]
      ],
      needs: { 'cross-hold': 'own', 'double-under': 'own' },
      levels: [
        ['nerima', '2級'],
        ['fukui', '2段'],
        ['tt', 'Level 2'],
        ['jjru2', 'Express course'],
        ['fukkun', 'Level 1']
      ],
      goal: ['3 jumps for 2級', 'nerima'],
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
        'Have the side swing cross on both sides first.',
        'Jump as the side swing hits the floor.',
        'Pull a big cross through in front of your navel before you land.',
        'Land any way you like at first, then taller so the next can follow.'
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
      goal: ['5 jumps for 2級', 'fukui'],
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
        'Get backward double unders and the backward criss cross first.',
        'Use a slightly longer rope, so the cross clears your heels.',
        'Keep it small and quick, knees bent.',
        'Look diagonally down and aim for just one.'
      ],
      wrong: [
        ['The crossed rope catches your heels', 'Bend your knees more and make yourself small.']
      ],
      needs: { 'back-double': 'tutorial', 'back-aya': 'tutorial' },
      levels: [['fukui', '1級']],
      goal: ['5 jumps for 1級', 'fukui'],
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
        'Do slow double unders, then make them lower and faster.',
        'Practise top speed for 20 to 30 seconds, wrists in step.',
        'Enter from basic jumps, two or three fast doubles, then go higher.',
        'Land one, jump a few basics, and try again.'
      ],
      wrong: [
        [
          'You go straight from single jumps and tangle',
          'Build the speed with double unders first.'
        ],
        ['Your hands creep up as you tire', 'Keep the same arm shape as in your basic jump.']
      ],
      needs: { 'double-under': 'tt', hayabusa: 'kumakkeTriple', 'cross-double': 'kumakkeTriple' },
      levels: [
        ['nerima', 'Ultra A'],
        ['fukui', '4段'],
        ['tt', 'Level 2'],
        ['jjru3', 'Yokozuna course'],
        ['ijru', 'Multiples, level 2'],
        ['fukkun', 'Level 2']
      ],
      goal: ['1 jump for Ultra A', 'nerima'],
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
      what: 'An EB cross thrown inside a double under.',
      steps: [
        'Have the EB cross and 25 double unders in a row first.',
        'Three jumps, two doubles, then throw the EB shape and do not mind a miss.',
        'Keep that rhythm until the loop goes under you.',
        'Bring the front hand back out and carry on jumping.'
      ],
      wrong: [
        ['The cross is too slow', 'Flick from the side swing into the EB in one fast move.'],
        [
          'You trip as you come out',
          'The rope leaves at an angle. Keep turning fast and jump again.'
        ]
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
        'Run side swing, EB, open with a small jump for each turn.',
        'Learn the moment the back hand comes to the front.',
        'Then fit all three into one high jump.'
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
        'Do side swing, toad, open quickly on the ground, hands close in.',
        'Join swing and toad in one double under, then toad and open in another.',
        'Jump as the swing passes your feet and fit all three in the air.',
        'Split your legs, crossed leg forward, other leg back. Look ahead.'
      ],
      wrong: [
        [
          'Your chest drops and you stare at the floor',
          'Look straight ahead and pull the legs up to you.'
        ],
        ['The rope sticks at the open', 'Open both arms all the way, the one under the leg too.']
      ],
      needs: { toad: 'tutorial', 'triple-under': 'tutorial', 'side-cross': 'tutorial' },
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
        'Set your hips, then use a side swing to start the turn.',
        'Facing back, take the rope under you backwards.',
        'Spin on to the front and take it under forwards before you land.'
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
        'Have clean triple unders first.',
        'Use a PVC rope with no spare length.',
        'Set up with a high, slow double or triple.',
        'Then jump your highest, spin your fastest, chest up.'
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
      track: 'multi',
      stage: 6,
      what: 'A TJ whose toad also has the other arm behind your back.',
      steps: [
        'Have SEBO and TJ first.',
        'Run side swing, toad with the free arm behind you, open, one hop each.',
        'Then start the jump on the side swing and take all three in the air.',
        'Bring the back hand to the front in time to open.'
      ],
      wrong: [
        [
          'You seem to land it but the open never went under',
          'Watch the last turn. The back hand has to come out sooner.'
        ]
      ],
      needs: { sebo: 'tutorial', tj: 'tutorial' },
      levels: [
        ['tt', 'Level 3'],
        ['fukkun', 'Level 4']
      ],
      tutorial: fukkun('6t0KEIonEjk', '「EBTJ」の練習法やコツの解説・ナワトビライド', 277, [25, 34])
    },

    {
      id: 'leg-wrap',
      name: 'Under leg wrap',
      track: 'release',
      stage: 3,
      what: 'Let the rope wind round your arm under a raised leg, then unwind it.',
      steps: [
        'Swing the rope to the front and lift one leg as it swings.',
        'Put the arm under that leg and let the rope wrap the arm once.',
        'Unwrap one turn, step over the rope and send it behind your back.'
      ],
      wrong: [
        ['The rope dies half way', 'Do not stop it. Move a bit faster so it keeps swinging.']
      ],
      needs: { 'side-swing': 'own' },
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
        'Lay the left handle on the floor and hold the right one behind you.',
        'Drag it forward and flick just before your arm points ahead.',
        'Watch the handle rise and catch it with your left hand.',
        'Then throw it yourself: let go as the rope comes down.'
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
        'Swing the rope round flat, level with the floor.',
        'Let go of one handle behind your back and bring the other hand in front.',
        'Stir as if a big pot stood in front of you.',
        'Flick up and the handle comes back to your free hand.'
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
      what: 'Spin the rope overhead by one handle, then catch the other like a microphone.',
      steps: [
        'With one handle, side swing in a one two three beat, clear of the floor.',
        'Take the rope up and whisk it round with your wrist and fingers.',
        'Let the free handle rise high and keep your eyes on it.',
        'Catch it. At first, catching the cord and sliding up is fine.'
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
      track: 'release',
      stage: 6,
      what: 'Wind two turns round your leg, unwind them and finish in a toad.',
      steps: [
        'Lift your right leg and step the other one over the rope, winding it on.',
        'Step over once more, so two turns sit on the leg.',
        'Unwind one turn and slide the rope off into a side swing.',
        'Let it pass behind your back and go into a toad.'
      ],
      wrong: [
        ['The rope stops on your leg', 'Keep the pace up so it never stops swinging.'],
        ['It will not slide off', 'Take the leg a little to the side and stretch your arm out.']
      ],
      needs: { crougar: 'tutorial', toad: 'tt' },
      levels: [
        ['tt', 'Level 4'],
        ['ijru', 'Level 2']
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
      track: 'power',
      stage: 3,
      what: 'Jump the rope from sitting, by bouncing your seat off the floor.',
      steps: [
        'Sit down with your legs out and plenty of room around you.',
        'Swing the rope over your head from behind.',
        'As it reaches you, lift your feet and bounce your seat off the floor.'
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
        'Kick up holding the handles and bend your legs a little.',
        'Push off and pull the rope under you fast and hard as you come down.'
      ],
      wrong: [
        ['You topple over', 'Practise more handstands and balance with your fingers.'],
        ['The rope catches your feet', 'Push off harder and pull faster.']
      ],
      needs: { 'front-jump': 'own' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Power, level 2']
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
        'In a push-up position, bounce your feet a few times and land softly.',
        'Push off your shoulders and jump your feet in under your hips.',
        'With the rope, spring up and throw it back behind you.',
        'Then jump over it as you come up.'
      ],
      wrong: [
        ['Your back sags', 'Hold your stomach tight and your body straight, to spare your back.'],
        ['You rock back and leap forwards', 'Push straight up through both shoulders.']
      ],
      needs: { 'front-jump': 'own' },
      levels: [
        ['tt', 'Level 2'],
        ['fukkun', 'Level 2'],
        ['ijru', 'Power, level 2']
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
  ]
};
