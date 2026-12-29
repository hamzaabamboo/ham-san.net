import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const sweets = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Sweets Kendamas', title, seconds, show);

export const kendama: Hobby = {
  id: 'kendama',
  name: 'Kendama',
  ja: 'けん玉',
  tracks: [
    { id: 'cups', name: 'Cups', ja: '皿' },
    { id: 'spike', name: 'Spikes', ja: 'けん' },
    { id: 'plane', name: 'Airplanes', ja: '飛行機' },
    { id: 'stall', name: 'Balances', ja: '灯台・うぐいす' },
    { id: 'flip', name: 'Flips', ja: 'フリップ' },
    { id: 'release', name: 'Releases', ja: '空中' }
  ],
  stages: [
    { name: 'First catches', basis: 'Japan Kendama Association, 10級 to 7級' },
    { name: 'Basics', basis: 'Kendama World Cup 2023, level 1' },
    { name: 'Going round', basis: 'Kendama World Cup 2023, level 2' },
    { name: 'Turns and flips', basis: 'Kendama World Cup 2023, level 3' },
    { name: 'Style', basis: 'Kendama World Cup 2023, level 4' },
    { name: 'Advanced', basis: 'Kendama World Cup 2023, levels 5 and 6' },
    { name: 'Pro', basis: 'Kendama World Cup 2023, level 7 and up' }
  ],
  sources: {
    jka: {
      title: 'Japan Kendama Association: 級 and 準初段 tables',
      url: 'https://kendama.or.jp/tricks/basic_tricks/'
    },
    dan: {
      title: 'Japan Kendama Association: 段 tables',
      url: 'https://kendama.or.jp/tricks/advanced_tricks/'
    },
    jka123: {
      title: 'Japan Kendama Association: 123 tricks with star ratings',
      url: 'https://kendama.or.jp/tricks/123-2/'
    },
    first: {
      title: 'Japan Kendama Association: はじめてのけん玉',
      url: 'https://kendama.or.jp/tricks/for_beginners/'
    },
    kwc: {
      title: 'Kendama World Cup 2023 trick list',
      url: 'https://www.gloken.net/en/kwc/202304241654/'
    },
    kentei: {
      title: 'Kendama Kentei trick list (GLOKEN)',
      url: 'https://kendamakentei.com/en/trick/'
    },
    batb: {
      title: 'Battle at the Border 2025 open lists (Sol Kendamas)',
      url: 'https://www.solkendamas.com/blogs/announcements/kendama-tricks-list'
    },
    ladder: {
      title: 'SkillAddicts 40-trick ladder',
      url: 'https://skilladdicts.com/how-to-play-with-kendama/'
    },
    turn: {
      title: 'Sweets Kendamas: one-turn lighthouse, which explains the same turn',
      url: 'https://www.youtube.com/watch?v=6eShQur7Hck'
    },
    kco: {
      title: 'Kendama Co: beginner to pro',
      url: 'https://www.kendamaco.com/blogs/news/beginner_to_pro'
    }
  },
  skills: [
    {
      id: 'grips',
      name: 'Grips',
      ja: '持ち方',
      track: 'cups',
      stage: 0,
      what: 'Three ways to hold it: ken grip, sara grip and tama grip. Every trick starts from one of them.',
      steps: [
        'Ken grip: thumb and index finger under the cups, the other fingers loose below.',
        'Sara grip: hold it like a pencil, thumb under the big cup.',
        'Tama grip: hold the ball with your fingertips, hole up.'
      ],
      wrong: [
        ['Squeezing the handle', 'Hold with the fingertips. A loose hand catches softer.'],
        ['Stiff legs', 'Stand shoulder width apart and bend your knees on every pull.']
      ],
      needs: {},
      levels: [['ladder', 'Trick 1']],
      read: ['first'],
      tutorial: sweets('4EKZIV2qDQc', 'Learn the Kendama Grips', 209, [35, 52])
    },
    {
      id: 'big-cup',
      name: 'Big cup',
      ja: '大皿',
      track: 'cups',
      stage: 0,
      what: 'Pull the ball straight up and catch it in the biggest cup.',
      steps: [
        'Ken grip, big cup flat to the sky, at belly height.',
        'Bend your knees, then rise and let the ball float up.',
        'Put the cup under it and sink with the ball.'
      ],
      wrong: [
        ['The ball bounces out', 'Bend your knees as it lands.'],
        ['The ball swings away', 'Let it hang still, then pull straight up.']
      ],
      needs: { grips: 'ladder' },
      levels: [
        ['jka', '10級'],
        ['kwc', 'Level 1']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('xSKYv5BcdQE', 'How to Big Cup', 151, [99, 107])
    },
    {
      id: 'small-cup',
      name: 'Small cup',
      ja: '小皿',
      track: 'cups',
      stage: 0,
      what: 'The same catch on the smaller cup on the other side.',
      steps: [
        'Ken grip, small cup flat to the sky, about chest height.',
        'Keep your index finger right under the cup. It shows you where to aim.',
        'Knees down, straight up, then sink with the ball.'
      ],
      wrong: [
        ['The ball rolls off the edge', 'Level the cup before you pull.'],
        ['Your arm tenses up', 'Lower it to where the grip feels easy.']
      ],
      needs: { 'big-cup': 'jka' },
      levels: [['jka', '9級']],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('WDQzNMNibXY', 'How to Small Cup', 107, [73, 81])
    },
    {
      id: 'base-cup',
      name: 'Base cup',
      ja: '中皿',
      track: 'cups',
      stage: 0,
      what: 'Turn the ken over and catch the ball on the cup under the handle.',
      steps: [
        'Start with the spike up, big cup facing you.',
        'Pull straight up.',
        'Turn your wrist like a doorknob until the base cup faces the sky.',
        'Catch at waist height, as if the ball lands on your little finger.'
      ],
      wrong: [
        ['The cup is still tilted at the catch', 'Turn the wrist while the ball is rising.'],
        ['It feels cramped', 'Catch lower, near your waist.']
      ],
      needs: { 'small-cup': 'jka' },
      levels: [['jka', '8級']],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('nrh2a5_Iras', 'How to Base/Bottom Cup', 107, [61, 69])
    },
    {
      id: 'candlestick',
      name: 'Candlestick',
      ja: 'ろうそく',
      track: 'cups',
      stage: 0,
      what: 'Hold the ken upside down by the spike and catch the ball on the base cup.',
      steps: [
        'Turn the kendama upside down.',
        'Hold the spike with thumb, index and middle finger.',
        'Pull straight up with your knees and give as it lands.'
      ],
      wrong: [['The ball comes up crooked', 'Pull straight up and down, as for a spike.']],
      needs: { 'base-cup': 'jka' },
      levels: [
        ['jka', '7級'],
        ['kwc', 'Level 1'],
        ['batb', 'Beginner']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('k182pcI5yR8', 'How to Candlestick', 82, [49, 56])
    },
    {
      id: 'around-the-block',
      name: 'Around the block',
      ja: '小皿〜大皿〜中皿',
      track: 'cups',
      stage: 1,
      what: 'Small cup, big cup, base cup in one run. Finish on the base cup.',
      steps: [
        'Pull up to the small cup.',
        'Lift it over to the big cup.',
        'Lift again and turn over to the base cup.'
      ],
      wrong: [
        ['You twist the ken in your fingers', 'Keep the grip and turn your wrist.'],
        ['The ball flies off between cups', 'Small, straight lifts from the knees.']
      ],
      needs: { 'base-cup': 'own' },
      levels: [
        ['kentei', 'Basic, 1st class'],
        ['ladder', 'Trick 3']
      ],
      tutorial: sweets('iuxCLH1a78w', 'How to do Around the Block', 105, [50, 61])
    },
    {
      id: 'moshikame',
      name: 'Moshikame',
      ja: 'もしかめ',
      track: 'cups',
      stage: 1,
      what: 'Big cup and base cup, back and forth, in a steady rhythm.',
      steps: [
        'Sara grip, big cup up, and pull up to the big cup.',
        'Give the ball a small float.',
        'Move the ken under it to the base cup, then back.'
      ],
      wrong: [
        ['You throw the ball high', 'Move the ken more than the ball.'],
        ['You lose the rhythm', 'Let your knees set the beat.']
      ],
      needs: { 'base-cup': 'own' },
      levels: [
        ['kwc', 'Level 1'],
        ['jka', 'Optional from 6級, required for 1級']
      ],
      goal: ['50 in a row at 135 a minute for 1級', 'jka'],
      tutorial: yt('gyCbfVgVoGg', 'Kendama USA', 'How to Moshikame', 148, [91, 101])
    },
    {
      id: 'clack-back',
      name: 'Clack back',
      track: 'cups',
      stage: 2,
      what: 'Knock the ball off the base cup edge and straight back into the big cup.',
      steps: [
        'Sara grip, ball in the big cup.',
        'Let it slide a little towards the base cup.',
        'Hit it with the base cup and catch it in the big cup again.'
      ],
      wrong: [['You cannot roll and hit in one move', 'Toss it slightly first, then hit.']],
      needs: { moshikame: 'own' },
      levels: [['ladder', 'Trick 13']],
      tutorial: sweets('a3Fe-zGfMOw', 'How to Clack Back', 87, [41, 47])
    },

    {
      id: 'spike',
      name: 'Spike',
      ja: 'とめけん',
      track: 'spike',
      stage: 1,
      what: 'Pull the ball straight up and let its hole drop onto the spike.',
      steps: [
        'Ken grip, spike pointing straight up. Let the ball hang still.',
        'Bend your knees and pull straight up.',
        'Watch the small string hole on top. It tells you where the big hole is.',
        'Move the spike under it and let the ball fall on.'
      ],
      wrong: [
        ['The top of the ball tips towards you', 'You pulled it in. Pull straight up.'],
        ['You stab upwards', 'Wait under it and sink with the ball.'],
        [
          'The ball turns in the air',
          'Let it hang still first. A little sideways spin steadies it.'
        ]
      ],
      needs: { 'big-cup': 'ladder', candlestick: 'jka' },
      levels: [
        ['jka', '6級'],
        ['kwc', 'Level 1']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('c-7Uy3xvcTA', 'How to Spike', 141, [86, 93])
    },
    {
      id: 'swing-spike',
      name: 'Swing spike',
      ja: 'ふりけん',
      track: 'spike',
      stage: 1,
      what: 'Swing the ball out, make it turn once, and catch it on the spike.',
      steps: [
        'Pull the ball back and let it swing forward.',
        'At the far end, pull back with a small downward flick.',
        'Follow the hole as it comes round.',
        'Put the spike under it.'
      ],
      wrong: [
        [
          'The ball turns too much or too little',
          'Pull later or earlier. Timing decides the turn.'
        ],
        ['You lose the hole', 'Use a ball with a stripe or a clear mark.']
      ],
      needs: { spike: 'tutorial', airplane: 'jka' },
      levels: [
        ['jka', '4級'],
        ['batb', 'Beginner'],
        ['kentei', 'Advance, 3rd class']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('M8EPqc9rND4', 'How to Swing Spike', 124, [33, 39])
    },
    {
      id: 'cup-spike',
      name: 'Big cup to spike',
      ja: '大皿〜けん',
      track: 'spike',
      stage: 1,
      what: 'Catch the big cup so that you can see the hole, then toss to the spike.',
      steps: [
        'Start with the ken over your opposite leg.',
        'Pull up and across your body, so the hole ends facing you.',
        'From the cup, toss in a small curve and follow the hole down.'
      ],
      wrong: [['The hole lands out of sight', 'Pull across your body a little more.']],
      needs: { spike: 'own', 'big-cup': 'tutorial' },
      levels: [
        ['batb', 'Beginner'],
        ['kwc', 'Level 1, easy version']
      ],
      tutorial: sweets('4a91vgQPX5g', 'How to Big Cup Spike', 207, [114, 122])
    },
    {
      id: 'frying-pan',
      name: 'Frying pan',
      ja: 'フライパン',
      track: 'spike',
      stage: 1,
      what: 'Rest the ball on top of the cups, against the side of the spike.',
      steps: [
        'Pull straight up with the hole at the bottom.',
        'Catch it above the cups, leaning on the spike.',
        'Sink with it and hold.'
      ],
      wrong: [['The ball rolls off', 'Pull straighter, so the hole stays at the bottom.']],
      needs: { spike: 'own' },
      levels: [
        ['batb', 'Beginner'],
        ['kentei', 'Basic, 1st class']
      ],
      tutorial: sweets('p3a40bP0oxQ', 'How to Frying Pan', 90, [25, 33])
    },
    {
      id: 'around-japan',
      name: 'Around Japan',
      ja: '日本一周',
      track: 'spike',
      stage: 1,
      what: 'Small cup, big cup, spike.',
      steps: [
        'Pull straight up to the small cup with the hole facing you.',
        'Turn your wrist and toss over to the big cup.',
        'Find the hole, toss up and spike.'
      ],
      wrong: [['The hole turns away', 'Keep every toss straight, so it stays in view.']],
      needs: { 'cup-spike': 'own', 'small-cup': 'own', 'swing-spike': 'jka' },
      levels: [
        ['jka', '3級'],
        ['batb', 'Beginner']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('gqjbQfI_dwE', 'How to do Around Japan', 103, [40, 51])
    },
    {
      id: 'around-the-world',
      name: 'Around the world',
      ja: '世界一周',
      track: 'spike',
      stage: 2,
      what: 'Small cup, big cup, base cup, spike.',
      steps: [
        'Small cup, then big cup, with the hole in view.',
        'Move calmly to the base cup.',
        'Toss straight up and bring the spike under the hole.'
      ],
      wrong: [['The last toss flies away', 'Straight up from the knees, then turn the ken.']],
      needs: { 'around-japan': 'jka', 'around-the-block': 'tutorial' },
      levels: [
        ['jka', '2級'],
        ['kwc', 'Level 2']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('_k9figvFb9Q', 'How to do Around the World', 153, [43, 55])
    },
    {
      id: 'slip-on-stick',
      name: 'Slip on stick',
      ja: 'けん先すべり',
      track: 'spike',
      stage: 2,
      what: 'Land the ball in the frying pan position, then let it slide up the spike and drop on.',
      steps: [
        'Get the frying pan.',
        'Slide the ball along the spike until the hole reaches the tip.',
        'Let it drop on.'
      ],
      wrong: [['The ball falls off at the tip', 'Keep it touching the spike all the way.']],
      needs: { 'frying-pan': 'own' },
      levels: [
        ['jka', '準初段'],
        ['jka123', '3 of 5 stars']
      ],
      goal: ['1 of 10 tries for 準初段', 'jka'],
      tutorial: yt(
        'j9nGyhdd5dc',
        '山形工房 Yamagata Koubou',
        'けん先すべり / Slip on stick',
        70,
        [23, 34]
      )
    },
    {
      id: 'earth-turn',
      name: 'Earth turn',
      ja: '地球まわし',
      track: 'spike',
      stage: 2,
      what: 'Throw the ball off the spike, let it turn once, and spike it again.',
      steps: [
        'Start with the ball on the spike, tilted slightly away.',
        'Lift with your whole body.',
        'Halfway off, flick the spike outwards.',
        'Follow the hole round and let it fall on.'
      ],
      wrong: [
        ['You chase the ball', 'Let it come down to the spike.'],
        ['It turns too far', 'Practise the lift alone, then add a smaller flick.']
      ],
      needs: { spike: 'ladder' },
      levels: [
        ['kwc', 'Level 2'],
        ['dan', '初段']
      ],
      goal: ['3 of 10 tries for 初段', 'dan'],
      tutorial: sweets('4h6F_xLTcLs', 'How to Earthturn', 144, [47, 56])
    },
    {
      id: 'hanging-spike',
      name: 'Hanging spike',
      ja: 'つるしとめけん',
      track: 'spike',
      stage: 2,
      what: 'Hold only the string, pull both parts up, grab the ken and spike.',
      steps: [
        'Let ken and ball hang level, side by side.',
        'Pull straight up.',
        'Grab the ken low and from the outside.',
        'Come in under the hole.'
      ],
      wrong: [
        ['Your hand hits the ball', 'Grab lower and further out.'],
        ['One part flies higher', 'Level them before you pull.']
      ],
      needs: { spike: 'own' },
      levels: [
        ['kwc', 'Level 2'],
        ['dan', '初段']
      ],
      goal: ['1 of 10 tries for 初段', 'dan'],
      tutorial: sweets('f32CsUbgNow', 'How to do Hanging Spike', 108, [65, 71])
    },
    {
      id: 'downspike',
      name: 'Downspike',
      ja: 'ダウンスパイク',
      track: 'spike',
      stage: 2,
      what: 'Spike the ball from above, with the spike pointing down.',
      steps: [
        'Sara grip, spike straight down.',
        'Pull with a small outward flick, so the hole turns up to you.',
        'Push the spike in, as if your middle finger went into the hole.',
        'Follow through and tip the ken up.'
      ],
      wrong: [
        ['You cannot see the hole', 'Flick a little more on the pull.'],
        ['The ball drops off again', 'Keep going down with it, then tilt up.']
      ],
      needs: { spike: 'own', grips: 'tutorial' },
      levels: [
        ['kwc', 'Level 2'],
        ['batb', 'Intermediate']
      ],
      tutorial: sweets('aVM81Aj9dM8', 'How to Downspike', 125, [43, 51])
    },
    {
      id: 'around-europe',
      name: 'Around Europe',
      ja: 'ヨーロッパ一周',
      track: 'spike',
      stage: 3,
      what: 'All three cups, with a spike after each.',
      steps: [
        'Big cup, spike.',
        'Toss it nearly like an earth turn to the small cup, then spike.',
        'Half a turn to the base cup, then spike.'
      ],
      wrong: [
        ['The hole lands facing away', 'Turn your wrist a little on the toss to bring it round.']
      ],
      needs: { 'around-the-world': 'own', 'earth-turn': 'own' },
      levels: [
        ['kwc', 'Level 3'],
        ['kentei', 'Advance, 2nd class']
      ],
      tutorial: sweets('Z_El3mNijzA', 'How to do Around Europe', 128, [16, 32])
    },
    {
      id: 'around-usa',
      name: 'Around USA',
      ja: 'USA一周',
      track: 'spike',
      stage: 4,
      what: 'Around Europe with an earth turn after every spike: 3 cups, 3 spikes, 3 earth turns.',
      steps: [
        'Big cup, spike, earth turn.',
        'Small cup, spike, earth turn.',
        'Base cup, spike, earth turn.'
      ],
      wrong: [['You lose it late in the run', 'Bring the hole back to face you on every cup.']],
      needs: { 'around-europe': 'own', 'earth-turn': 'tutorial' },
      levels: [
        ['kwc', 'Level 4'],
        ['kentei', 'Expert, 3rd class']
      ],
      tutorial: sweets('6AJARBf47Oc', 'How to do Around USA', 157, [17, 29])
    },
    {
      id: 'downspike-fasthand',
      name: 'Downspike fasthand',
      ja: 'ダウンスパイクファストハンド',
      track: 'spike',
      stage: 5,
      what: 'Downspike, but let go of the ken at the last moment and hold the ball.',
      steps: [
        'Do a downspike with a full turn of the ball.',
        'Wait until the spike is just inside the hole.',
        'Switch your hand to the ball in the same movement.'
      ],
      wrong: [
        ['You spike it, then change hands', 'That is two tricks. Wait longer, then move faster.']
      ],
      needs: { downspike: 'tutorial' },
      levels: [
        ['batb', 'AM'],
        ['ladder', 'Trick 34']
      ],
      tutorial: sweets('cl37WShmRNg', 'How to Fast Hands', 182, [31, 35])
    },

    {
      id: 'airplane',
      name: 'Airplane',
      ja: '飛行機',
      track: 'plane',
      stage: 1,
      what: 'Hold the ball, swing the ken out and catch its spike in the hole.',
      steps: [
        'Tama grip, thumb and index finger beside the hole.',
        'Pull the ken up with the other hand and let it go.',
        'When the string is straight, tug it back towards you.',
        'Watch the spike and guide the hole onto it.'
      ],
      wrong: [
        ['You throw the ken', 'Just let go. The swing does the work.'],
        ['You miss the hole', 'Pretend to pinch the spike with your two fingers.']
      ],
      needs: { spike: 'jka', grips: 'tutorial' },
      levels: [
        ['jka', '5級'],
        ['kwc', 'Level 1']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: sweets('5dR9hG39zh0', 'How to Airplane', 97, [63, 68])
    },
    {
      id: 'jumping-stick',
      name: 'Jumping stick',
      ja: 'はねけん',
      track: 'plane',
      stage: 2,
      what: 'From airplane, flip the ken once and catch the spike in the hole again.',
      steps: [
        'Start in airplane, below eye level, tilted slightly forward.',
        'Feel the wiggle in the hole.',
        'Flick back with your wrist, a bit higher than seems needed.',
        'Watch the spike all the way in.'
      ],
      wrong: [
        ['No time to catch it', 'Throw a little higher, but stay inside the string length.'],
        ['You lose the spike', 'Keep the throw at eye level.']
      ],
      needs: { airplane: 'tutorial' },
      levels: [
        ['kwc', 'Level 2'],
        ['dan', '初段']
      ],
      goal: ['1 of 10 tries for 初段', 'dan'],
      tutorial: sweets('xZ35WwhjwNo', 'How to Jumping Stick', 140, [80, 86])
    },
    {
      id: 'stuntplane',
      name: 'Stuntplane',
      ja: 'スタントプレーン',
      track: 'plane',
      stage: 2,
      what: 'Pull the hanging ken up and push the ball down onto the spike.',
      steps: [
        'Hold the ball with the hole down, middle finger beside it.',
        'Let the ken hang still, then pull straight up.',
        'Aim with that finger and slide the hole over the spike.',
        'Turn your hand inwards in the same moment.'
      ],
      wrong: [
        ['The ken falls out', 'Turn the ken up as you spike it.'],
        ['It comes up crooked', 'Pull straighter, from the knees.']
      ],
      needs: { downspike: 'tutorial', airplane: 'own' },
      levels: [
        ['kwc', 'Level 2'],
        ['batb', 'Intermediate']
      ],
      tutorial: yt('1r7JzaGV_0Q', 'YoTricks', 'How to do Stunt Plane', 132, [0, 6])
    },
    {
      id: 'one-turn-airplane',
      name: '1-turn airplane',
      ja: '一回転飛行機',
      track: 'plane',
      stage: 3,
      what: 'Airplane, with one extra turn of the ken on the way.',
      steps: [
        'Spin the ken slightly before you let go.',
        'Pop it up so that it turns once.',
        'Find the spike and catch it in the hole.'
      ],
      wrong: [
        [
          'Too much or too little turn',
          'Change only the strength of the pop, and keep the rest the same.'
        ]
      ],
      needs: { airplane: 'own' },
      levels: [
        ['kwc', 'Level 3'],
        ['dan', '三段']
      ],
      goal: ['1 of 10 tries for 三段', 'dan'],
      tutorial: sweets('icOtzbSRVss', 'How to One-Turn Airplane', 169, [14, 21]),
      read: ['turn']
    },
    {
      id: 'swap-spike',
      name: 'Airplane, 1.5 swap spike',
      ja: '飛行機〜1.5回転スワップけん',
      track: 'plane',
      stage: 4,
      what: 'Flip the ken one and a half turns, toss the ball, catch the ken and spike.',
      steps: [
        'Airplane, small cup facing you.',
        'Throw it like a jumping stick, slightly harder.',
        'When the ken comes round, toss the ball so it turns half.',
        'Grab the ken and spike.'
      ],
      wrong: [
        [
          'The ball tips left or right',
          'Practise the 1.5 flip alone first, without caring about the ball.'
        ],
        ['No time for the spike', 'Toss the ball up a little. Do not just drop it.']
      ],
      needs: { 'jumping-stick': 'tutorial', 'trade-spike': 'tutorial' },
      levels: [
        ['kwc', 'Level 4'],
        ['kentei', 'Master, 3rd class']
      ],
      tutorial: sweets('_PFhVbpHKZs', 'How to 1.5 Flip Trade Spike', 229, [11, 18])
    },
    {
      id: 'ufo',
      name: 'UFO',
      track: 'plane',
      stage: 4,
      what: 'From airplane, spin the ken flat like a saucer and catch it again.',
      steps: [
        'Airplane, turned to the left if you are right-handed.',
        'Bend your knees and slide the ball away from under the ken.',
        'Keep the ken flat as it spins.',
        'Jab at the spike when it points at you, then swoop.'
      ],
      wrong: [
        ['It tumbles like a jumping stick', 'Slide it out sideways, and flatter.'],
        ['You arrive late', 'Go when the spike points at you, not at the hole.']
      ],
      needs: { airplane: 'tutorial', 'jumping-stick': 'tutorial' },
      levels: [['ladder', 'Trick 30, advanced']],
      tutorial: sweets('dIHwYLQxj0o', 'How to UFO', 153, [120, 127])
    },
    {
      id: 'stuntplane-fasthand',
      name: 'Stuntplane fasthand',
      ja: 'スタントプレーンファストハンド',
      track: 'plane',
      stage: 5,
      what: 'Drop the ball onto the rising ken and catch the ken instead.',
      steps: [
        'Hold the ball, hole down, finger over the hole.',
        'Pull the ken straight up to its highest point.',
        'As the hole covers the spike, open your hand and let both fall into it.'
      ],
      wrong: [
        ['You hear two clicks', 'You let go too late.'],
        ['It is a normal spike', 'You let go too early.']
      ],
      needs: { stuntplane: 'tutorial' },
      levels: [
        ['kwc', 'Level 5, after a 1-turn lighthouse'],
        ['batb', 'Advanced']
      ],
      tutorial: sweets('BT0mWQ3TioU', 'How to Stuntplane Fasthands', 131)
    },
    {
      id: 'tap-juggle-spike',
      name: 'Single taps',
      ja: 'タップ',
      track: 'plane',
      stage: 5,
      what: 'Tap the base cup with the ball in mid-air, so that the ken turns back the other way.',
      steps: [
        'Pop the ken as for a 1-turn airplane.',
        'When it is level with the ground, tap the edge of the base cup.',
        'Keep a finger over the hole, so you tap with a smooth side.',
        'Trade to big cup first, then to spike.'
      ],
      wrong: [['The tap goes sideways', 'Hit with the smooth side, not the edge of the hole.']],
      needs: { 'one-turn-airplane': 'tutorial', 'trade-spike': 'own' },
      levels: [
        ['kwc', 'Level 5, as tap juggle spike'],
        ['batb', 'AM']
      ],
      tutorial: sweets('DQbcqnnCjEI', 'How to do Single Taps', 293, [21, 29])
    },
    {
      id: 'two-tap',
      name: '2-tap juggle spike',
      track: 'plane',
      stage: 6,
      what: 'Two taps on the base cup, one juggle, one spike.',
      steps: [
        'First tap: the firmest one.',
        'Second tap: softer, so the ken makes only half a turn.',
        'Trade out, juggle the ball once and spike.'
      ],
      wrong: [
        ['The first tap sends it anywhere', 'Hit neither hard nor soft. Practise that tap alone.']
      ],
      needs: {
        'tap-juggle-spike': 'own',
        'one-turn-airplane': 'tutorial',
        'juggle-spike': 'tutorial'
      },
      levels: [
        ['batb', 'Pro, with 2 turns'],
        ['kco', 'Advanced']
      ],
      tutorial: yt(
        'M3pE3DMvvYc',
        'Sosarama Kendama',
        'How to 2 tap, juggle, spike',
        277,
        [193, 204]
      )
    },

    {
      id: 'lighthouse',
      name: 'Lighthouse',
      ja: '灯台',
      track: 'stall',
      stage: 2,
      what: 'Stand the ken upright on top of the ball.',
      steps: [
        'Tama grip with the fingertips.',
        'Set the ken on the ball by hand and learn the balance.',
        'Then pull it up softly, straight, to chest height.',
        'Catch it at its highest point and sink.'
      ],
      wrong: [
        ['It tips over', 'Watch the top of the ken. It moves first.'],
        ['It lands hard', 'Meet it at the top and give with your knees.']
      ],
      needs: { airplane: 'own', grips: 'tutorial' },
      levels: [
        ['jka', '1級'],
        ['kwc', 'Level 2'],
        ['batb', 'Beginner']
      ],
      goal: ['1 of 10 tries', 'jka'],
      tutorial: yt('CbjFaR87InU', 'YoTricks', 'How to do Lighthouse', 179, [1, 7])
    },
    {
      id: 'trade-spike',
      name: 'Trade spike',
      ja: '灯台〜けん',
      track: 'stall',
      stage: 3,
      what: 'From lighthouse, let go of the ball, grab the ken and spike.',
      steps: [
        'Lighthouse with a bit of the hole peeking out.',
        'Bend, then lift both together so the ball turns slightly.',
        'Grab the ken and let the ball fall on the spike.'
      ],
      wrong: [['You cannot find the hole', 'Land the lighthouse with the hole in sight.']],
      needs: { lighthouse: 'tutorial', spike: 'own' },
      levels: [
        ['kwc', 'Level 3, after a 1-turn lighthouse'],
        ['jka123', '4 of 5 stars']
      ],
      tutorial: sweets('pznu1uGKlJ8', 'How to Trade Spike from Lighthouse', 163, [101, 108])
    },
    {
      id: 'bird',
      name: 'Bird',
      ja: 'うぐいす',
      track: 'stall',
      stage: 2,
      what: 'Balance the ball on the rim of the big cup, leaning against the spike.',
      steps: [
        'Let the ball hang completely still, ken tilted slightly forward.',
        'Pull straight up, as for a spike.',
        'Catch the hole on the cup rim at the highest point.',
        'Give with your knees and a loose hand.'
      ],
      wrong: [
        ['It wobbles off', 'Start again from a still ball.'],
        ['It bounces', 'Catch it at the top, when it stops moving.']
      ],
      needs: { spike: 'tutorial' },
      levels: [
        ['kwc', 'Level 2'],
        ['dan', '初段']
      ],
      goal: ['1 of 10 tries for 初段', 'dan'],
      tutorial: sweets('y1EbwFXQDCI', 'How to Bird', 178, [115, 122])
    },
    {
      id: 'nightingale',
      name: 'Nightingale',
      ja: '小皿うぐいす',
      track: 'stall',
      stage: 3,
      what: 'Bird on the small cup side.',
      steps: [
        'Set it by hand first to feel the balance.',
        'Pull up with the ken upright.',
        'As it lands, lean the spike towards you.'
      ],
      wrong: [
        ['It slides off at once', 'The spike has to lean towards you. Upright does not hold here.']
      ],
      needs: { bird: 'tutorial' },
      levels: [['ladder', 'Trick 23, as small bird']],
      tutorial: yt('QtbZXHxEg8U', 'YoTricks', 'How to do Nightingale', 98, [2, 8])
    },
    {
      id: 'one-turn-lighthouse',
      name: '1-turn lighthouse',
      ja: '一回転灯台',
      track: 'stall',
      stage: 3,
      what: 'The ken turns once before it lands standing on the ball.',
      steps: [
        'Pop the ken as for a 1-turn airplane, slightly softer.',
        'Look for the base cup straight away.',
        'Go down with your knees as much as you need.'
      ],
      wrong: [
        ['It lands leaning', 'Turn the hole to the side, so the cup meets a smooth part.'],
        ['Too much or too little turn', 'Change the pop, a little at a time.']
      ],
      needs: { lighthouse: 'own', 'one-turn-airplane': 'tutorial' },
      levels: [
        ['kwc', 'Level 3'],
        ['dan', '三段']
      ],
      goal: ['1 of 10 tries for 三段', 'dan'],
      tutorial: sweets('6eShQur7Hck', 'How to One-Turn Lighthouse', 165, [14, 21])
    },
    {
      id: 'lunar',
      name: 'Lunar',
      ja: '月面着陸',
      track: 'stall',
      stage: 3,
      what: 'Land the big cup on the ball, handle rising away from you, spike pointing down at you.',
      steps: [
        'Set it by hand first: about 45°, resting on your fingertips.',
        'Start with the cups to the left and right.',
        'Swing the ken out with a quarter turn, big cup towards you.',
        'At the end of the string, pull gently and let it settle.'
      ],
      wrong: [
        ['It slides off', 'Bend your knees far more, and loosen your grip.'],
        ['It hits your fingers', 'Keep them low and out of the landing spot.']
      ],
      needs: { airplane: 'ladder', lighthouse: 'ladder' },
      levels: [
        ['kwc', 'Level 3'],
        ['batb', 'Intermediate'],
        ['jka123', '4 of 5 stars']
      ],
      tutorial: sweets('iI4Di_WWT8g', 'How to Lunar', 185, [120, 127])
    },
    {
      id: 'lighthouse-flip',
      name: 'Lighthouse flip',
      ja: '灯台とんぼ返り',
      track: 'stall',
      stage: 4,
      what: 'From lighthouse, flip the ken once and land it standing again.',
      steps: [
        'Lighthouse, big cup facing you, cups in line.',
        'Bend your knees and push up against the base cup.',
        'Watch the base cup come round and sink with it.'
      ],
      wrong: [
        ['It twists sideways', 'Keep the cups pointing straight front and back.'],
        ['It lands on your fingers', 'Hold the ball lower.']
      ],
      needs: { lighthouse: 'tutorial' },
      levels: [
        ['batb', 'Advanced'],
        ['dan', '五段']
      ],
      goal: ['2 of 10 tries for 五段', 'dan'],
      tutorial: sweets('YsNVXKTSXCU', 'How to Lighthouse Flip', 165, [86, 96])
    },
    {
      id: 'stilt',
      name: 'Stilt',
      ja: 'たけうま',
      track: 'stall',
      stage: 4,
      what: 'Balance the ken upside down on the ball: big cup rim on the hole, spike against the side facing you.',
      steps: [
        'Set it by hand and move your thumb out of the way.',
        'Swing it up as for a lunar, but steeper.',
        'Rest the spike against the ball just above your thumb.'
      ],
      wrong: [['It falls left or right', 'It has to be dead straight. Reset and pull again.']],
      needs: { lunar: 'tutorial', bird: 'own' },
      levels: [
        ['kwc', 'Level 4'],
        ['batb', 'Advanced'],
        ['jka123', '5 of 5 stars']
      ],
      tutorial: sweets('2l0wrtboiFU', 'How to Stilt', 199, [83, 93])
    },
    {
      id: 'handlestall',
      name: 'Handlestall',
      ja: '中皿極意',
      track: 'stall',
      stage: 4,
      what: 'Balance the ball on the side of the handle end.',
      steps: [
        'Turn the ken on its side, little finger at the handle end.',
        'Pull the ball straight up with the hole down.',
        'Make a flat place under it and let it settle.'
      ],
      wrong: [
        ['It rolls off', 'There is no spike to lean on here, so pull straighter and give more.']
      ],
      needs: { bird: 'tutorial' },
      levels: [
        ['kwc', 'Level 4'],
        ['batb', 'Advanced'],
        ['jka123', '4 of 5 stars']
      ],
      tutorial: sweets('_SUcCQGXKYE', 'How to Handle Stall', 145, [25, 32])
    },
    {
      id: 'bird-over-the-valley',
      name: 'Bird over the valley',
      ja: 'うぐいすの谷渡り',
      track: 'stall',
      stage: 4,
      what: 'Hop the ball from bird across to nightingale, then spike.',
      steps: [
        'Bird, spike leaning slightly away.',
        'Bend and pop the ball up without turning it.',
        'Slide the ken towards you and tilt the spike in.',
        'Settle on the small side, pop and spike.'
      ],
      wrong: [['The hole moves in the air', 'Pop straight up from a completely still bird.']],
      needs: { bird: 'tutorial', nightingale: 'tutorial' },
      levels: [
        ['dan', '五段'],
        ['batb', 'AM'],
        ['ladder', 'Trick 32']
      ],
      goal: ['3 of 10 tries for 五段', 'dan'],
      tutorial: yt('fadeiu0runk', 'YoTricks', 'How to do the Bird Over the Valley', 100, [2, 9])
    },
    {
      id: 'lunar-flip',
      name: 'Lunar flip',
      ja: '月面着陸とんぼ返り',
      track: 'stall',
      stage: 4,
      what: 'From lunar, flip the ken once and land the lunar again.',
      steps: [
        'Hold the lunar with two fingers, not three, for more landing room.',
        'Bend your knees deep and flip.',
        'Watch the big cup come round and sink with it.'
      ],
      wrong: [['It slides off on landing', 'Bend your knees much more.']],
      needs: { lunar: 'tutorial' },
      levels: [['jka123', '5 of 5 stars']],
      tutorial: sweets('WxYY0g5lDJQ', 'How to Lunar Flip', 213, [33, 40])
    },
    {
      id: 'stilt-flip',
      name: 'Stilt flip',
      ja: 'たけうまとんぼ返り',
      track: 'stall',
      stage: 5,
      what: 'From stilt, flip the ken once and land the stilt again.',
      steps: [
        'Get a perfectly straight stilt, right above your thumb.',
        'Keep the hole facing straight up.',
        'Flip in a straight line and bend your knees a lot.'
      ],
      wrong: [
        ['The flip starts crooked', 'Only flip from a straight stilt.'],
        ['The hole has moved', 'Keep the ball still while the ken turns.']
      ],
      needs: { stilt: 'tutorial' },
      levels: [
        ['kwc', 'Level 5'],
        ['batb', 'AM']
      ],
      tutorial: sweets('_R2yABGrTCw', 'How to Stilt Flip', 233, [25, 34])
    },
    {
      id: 'underbird',
      name: 'Underbird',
      ja: 'アンダーバード',
      track: 'stall',
      stage: 5,
      what: 'Bird from below: the ball rests on the underside of the big cup, against the handle.',
      steps: [
        'Put four fingers underneath and the thumb at the handle ring, clear of the landing spot.',
        'Tilt the ken slightly.',
        'Pull as for a bird and catch it at the top.'
      ],
      wrong: [
        ['Your fingers touch the ball', 'Move the grip further away. Touching does not count.']
      ],
      needs: { bird: 'tutorial' },
      levels: [
        ['batb', 'Advanced, in ken grip'],
        ['kwc', 'Level 9']
      ],
      tutorial: sweets('af_nVexClj0', 'How to Underbird', 176, [72, 80])
    },
    {
      id: 'double-lighthouse-flip',
      name: 'Double lighthouse flip',
      ja: '2回転灯台とんぼ返り',
      track: 'stall',
      stage: 5,
      what: 'Two flips of the ken between two lighthouses.',
      steps: [
        'Do single flips until they hardly miss.',
        'Push harder and only count two flips, without landing.',
        'Then add the landing.'
      ],
      wrong: [
        [
          'You lose count of the turns',
          'Practise two flips without the landing until you can see both.'
        ]
      ],
      needs: { 'lighthouse-flip': 'tutorial' },
      levels: [['kwc', 'Level 6']],
      tutorial: yt('mBXjDRBFqbI', 'DAVECHER', 'Multiple Lighthouse Flips', 365, [28, 43])
    },
    {
      id: 'lunar-barrel-roll',
      name: 'Lunar barrel roll',
      ja: '月面バレルロール',
      track: 'stall',
      stage: 5,
      what: 'Roll the ken sideways around its handle and land back in lunar.',
      steps: [
        'Land a lunar.',
        'Think of a clock and throw towards 9.',
        'Keep the base cup at the same angle the whole time.',
        'Quick pop, then sink with the big cup.'
      ],
      wrong: [['It flips instead of rolling', 'Watch the base cup. It should hardly move.']],
      needs: { lunar: 'tutorial', 'lunar-flip': 'tutorial' },
      levels: [['batb', 'AM']],
      tutorial: sweets('yzAX3gp9fwc', 'How to Lunar Barrel Roll', 137, [31, 40])
    },
    {
      id: 'lunar-tre-flip',
      name: 'Lunar tre flip',
      track: 'stall',
      stage: 6,
      what: 'A flip and a barrel roll in one, from lunar to lunar.',
      steps: [
        'Land a lunar.',
        'Flip at 45° to the right. Left-handed: to the left.',
        'Find the big cup early and sink with it.'
      ],
      wrong: [
        ['Too much roll', 'Aim less to the side.'],
        ['Too much flip', 'Aim more to the side.']
      ],
      needs: { 'lunar-flip': 'tutorial', 'lunar-barrel-roll': 'own' },
      levels: [['kco', 'Pro']],
      tutorial: sweets('ltQLvIHnyKY', 'How to Lunar Tre Flip', 169, [23, 31])
    },
    {
      id: 'lunar-cushion',
      name: 'Flip cushion lunar',
      track: 'stall',
      stage: 6,
      what: 'Flip out of lunar, stop the ken softly on the ball, and drop back into lunar.',
      steps: [
        'Flip from lunar.',
        'Meet the handle with the ball like a wall. Do not tap it.',
        'Bend your knees at the touch.',
        'Let the ken turn back into lunar.'
      ],
      wrong: [['The ken bounces the other way', 'Softer touch and more knees.']],
      needs: { 'lunar-flip': 'tutorial' },
      levels: [
        ['batb', 'AM, inward version'],
        ['kwc', 'Level 7 and up, as cushion tap']
      ],
      tutorial: sweets('sadETLma8gY', 'How to do Lunar Cushions', 304)
    },

    {
      id: 'kenflip',
      name: 'Kenflip',
      ja: 'けんフリップ',
      track: 'flip',
      stage: 3,
      what: 'Flip the ken once in your hand while the ball is in the air.',
      steps: [
        'Hold the ball still in the other hand and practise only the flip.',
        'Open your fingers, push down with the thumb, grab again.',
        'Then pull the ball up and flip at the same time.',
        'Catch it in the big cup.'
      ],
      wrong: [
        ['The ken drifts away', 'Smaller and quicker, with the thumb only.'],
        ['No time to catch', 'Bend your knees deeper before the pull.']
      ],
      needs: { 'big-cup': 'own' },
      levels: [
        ['kwc', 'Level 3'],
        ['ladder', 'Trick 16']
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
        'Sit the ball in the big cup.',
        'Bend your knees. The spin happens on the way up.',
        'Flick close to the cups with your thumb.',
        'Open the hand and stretch out the index finger.'
      ],
      wrong: [
        ['A finger stops it', 'Open the whole hand.'],
        ['The ball falls out', 'Keep the spin flat.']
      ],
      needs: { 'big-cup': 'tutorial' },
      levels: [
        ['kwc', 'Level 3'],
        ['kentei', 'Expert, 3rd class']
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
        'Hold the ball in the other hand and tap it during the flip.',
        'Then pull the ball up and wait until it falls.',
        'Flip, lift the ball gently, catch the ken, big cup.'
      ],
      wrong: [
        ['The ball shoots off', 'Your palm is a trampoline: soft and straight up.'],
        ['You go too early', 'Start when the ball is already falling.']
      ],
      needs: { kenflip: 'tutorial' },
      levels: [
        ['kwc', 'Level 3'],
        ['batb', 'Intermediate']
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
        ['batb', 'Intermediate']
      ],
      tutorial: sweets('gznz-w6VHSc', 'How to Whirlwind', 173, [68, 76])
    },
    {
      id: 'gunslinger',
      name: 'Gunslinger spike',
      ja: 'ガンマン',
      track: 'flip',
      stage: 4,
      what: 'Roll the ken round your index finger, then spike.',
      steps: [
        'Index finger under the small cup, carrying the weight.',
        'Pull up and roll the ken round that finger.',
        'Move the other fingers out of the way.',
        'Catch and spike.'
      ],
      wrong: [
        ['It gets stuck halfway', 'Open the other fingers.'],
        ['Not enough swing', 'Start with the middle finger under the big cup and the ken hanging.']
      ],
      needs: { spike: 'tutorial', 'swing-spike': 'own' },
      levels: [
        ['kwc', 'Level 4'],
        ['jka123', '4 of 5 stars']
      ],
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
        'Hold low, thumb on one side, ken pointing down.',
        'Pull straight up and flip upwards.',
        'Watch the string hole and put the spike right below it.'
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
        'Pull up like an inward swing spike, so the hole comes up towards you.',
        'Let the ball rest in the palm a moment, hole up and away.',
        'Lift it into a slow half turn.',
        'Catch the ken and spike.'
      ],
      wrong: [['The hole is anywhere', 'Keep the ball in the palm slightly longer and steer it.']],
      needs: { juggle: 'tutorial', spike: 'own' },
      levels: [
        ['kwc', 'Level 4'],
        ['batb', 'AM']
      ],
      tutorial: sweets('nnMarVRNKOM', 'How to Juggle Spike', 211, [27, 36])
    },
    {
      id: 'around-denmark',
      name: 'Around Denmark',
      ja: 'デンマーク一周',
      track: 'flip',
      stage: 5,
      what: 'Big cup, kenflip to small cup, airplane, base cup, downspike.',
      steps: [
        'Pull up to the big cup.',
        'Kenflip over to the small cup, hole facing up.',
        'Toss both in a crescent and catch airplane.',
        'Let go of the ball, take the base cup in sara grip, then downspike.'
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
      ja: 'ダブルガンマン',
      track: 'flip',
      stage: 5,
      what: 'Two rolls round the finger before the spike.',
      steps: [
        'Index finger under the small cup, middle finger under the big one.',
        'Release the middle finger as you pull.',
        'Let it roll straight into the second turn. Do not catch it between.'
      ],
      wrong: [['It stops after one', 'Follow the ken with your finger in a small circle.']],
      needs: { gunslinger: 'own' },
      levels: [['batb', 'AM']],
      tutorial: yt(
        '86t3EU1HcnY',
        'Uriel Sanchez',
        'Gunslinger and Double Gunslinger',
        176,
        [99, 108]
      )
    },
    {
      id: 'multiple-juggles',
      name: 'Multiple juggles',
      ja: '連続ジャグル',
      track: 'flip',
      stage: 5,
      what: 'Two, three, then five juggles in a row, to the big cup.',
      steps: [
        'Tap the ball after every kenflip with the ball in your hand.',
        'Listen for an even beat, like a heartbeat.',
        'Then do it live and add one juggle at a time.'
      ],
      wrong: [
        [
          'The flip lands somewhere else each time',
          'Do it with closed eyes until it comes back to the same place.'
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
        'Practise a very quick flip with the thumb.',
        'Juggle with a clean, slow ball.',
        'Flip as soon as the ken is back in your hand.',
        'Spike.'
      ],
      wrong: [['No time left', 'Use the fast whirlwind flip, not the slow cup flip.']],
      needs: { 'juggle-spike': 'tutorial', whirlwind: 'tutorial' },
      levels: [['batb', 'Pro']],
      tutorial: yt('hVMrVEhC9_4', 'DAVECHER', 'Juggle Late Kenflip', 338, [17, 27])
    },
    {
      id: 'juggle-bird',
      name: 'Juggle to bird',
      track: 'flip',
      stage: 6,
      what: 'Juggle, but land the ball in bird instead of on the spike.',
      steps: [
        'Pull the ken out of the ball cleanly, so the ball does not turn.',
        'Catch the ball in your palm with the hole down.',
        'Push it forward into one full earth turn.',
        'Watch the hole onto the rim and sink deep.'
      ],
      wrong: [
        ['The turn is different every time', 'Do spike, juggle, spike in a row until it repeats.'],
        ['It slides off the bird', 'Bend your knees much more at the catch.']
      ],
      needs: { 'juggle-spike': 'tutorial', bird: 'own' },
      levels: [
        ['batb', 'Pro'],
        ['kwc', 'Level 7, with a swap']
      ],
      tutorial: yt('ZY1Vh-mSqRA', 'KROM KENDAMA', 'Juggle to Stalls', 104, [15, 22])
    },
    {
      id: 'ghost-juggle',
      name: 'Ghost juggle',
      track: 'flip',
      stage: 6,
      what: 'A juggle where the ken floats upright without turning.',
      steps: [
        'Practise throwing the ken straight up with no turn.',
        'Pull up with the hole up, as for a juggle spike.',
        'Ghost the ken, lift the ball, catch and spike.'
      ],
      wrong: [['The ken turns', 'Let go with the whole hand at once.']],
      needs: { 'juggle-spike': 'tutorial', 'multiple-juggles': 'tutorial' },
      levels: [
        ['kco', 'Pro'],
        ['kwc', 'Level 10, in a combo']
      ],
      tutorial: yt('TzzSwI-UIpk', 'DAVECHER', 'Ghost Juggle', 290, [8, 19])
    },

    {
      id: 'spacewalk',
      name: 'Spacewalk',
      ja: '宇宙遊泳',
      track: 'release',
      stage: 3,
      what: 'Let everything go, catch the ball behind the ken, and pull in to airplane.',
      steps: [
        'Practise over grass.',
        'Ken in one hand, ball in the other. Swing out and up.',
        'Let go when the ball is level with the ground.',
        'Turn your hand over, grab the ball and pull in the airplane.'
      ],
      wrong: [
        ['The ball is out of reach', 'First practise letting go and catching the same part again.']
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
        'Throw higher and faster than a spacewalk, about 30 cm above your head.',
        'Let it go round twice.',
        'Grab the ball and slow the ken down.',
        'Pull in the airplane.'
      ],
      wrong: [['The ken whips past', 'Soften your arm when you catch the ball.']],
      needs: { spacewalk: 'tutorial' },
      levels: [
        ['kwc', 'Level 6, with a swap'],
        ['jka123', '4 of 5 stars']
      ],
      tutorial: sweets('vPrA3Yp1FGk', 'How to Lightning Drop', 161, [27, 33])
    },
    {
      id: 'gooncircle',
      name: 'Gooncircle',
      track: 'release',
      stage: 6,
      what: 'Circle the kendama in front of you, let go, catch the ken and spike.',
      steps: [
        'Swing the circle in front of your body.',
        'Let go and only practise catching the ken grip.',
        'Bend your knees at the catch, so the string goes slack.',
        'Go straight to the spike.'
      ],
      wrong: [['The ball jerks away', 'Sink with your knees at the moment you catch.']],
      needs: { spacewalk: 'own', 'swing-spike': 'own' },
      levels: [
        ['batb', 'AM'],
        ['kwc', 'Level 7, in a combo']
      ],
      tutorial: sweets('lamrqa_9XII', 'How to Goon Circle', 245, [10, 19])
    }
  ]
};
