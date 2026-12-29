import type { Hobby } from './types';
import { kendamaBalances } from './kendama-balances';
import { kendamaFreestyle } from './kendama-freestyle';
import { jkaFilm, sweets, yt } from './kendama-tutorial';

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
    { name: 'First catches', basis: 'App grouping, guided by JKA 10級 to 7級' },
    { name: 'Basics', basis: 'App grouping, guided by KWC 2023 level 1' },
    { name: 'Going round', basis: 'App grouping, guided by KWC 2023 level 2' },
    { name: 'Turns and flips', basis: 'App grouping, guided by KWC 2023 level 3' },
    { name: 'Style', basis: 'App grouping, guided by KWC 2023 level 4' },
    { name: 'Advanced', basis: 'App grouping, guided by KWC 2023 levels 5 and 6' },
    { name: 'Pro', basis: 'App grouping, guided by KWC 2023 level 7 and up' }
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
    rules: {
      title: 'Japan Kendama Association: grading rules and trick definitions',
      url: 'https://kendama.or.jp/wp-content/uploads/2019/09/f1a67030e4f0167d14488f72596fe8bd.pdf'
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
    lunarHelp: {
      title: 'YoTricks: Lunar Flip, with the upward and forward pop explained',
      url: 'https://yoyotricks.com/kendama-tricks/lunar-flip/198761/'
    },
    tenTricks: {
      title: 'GLOKEN: ten basic tricks and how to do them, with 灯台〜さかおとし',
      url: 'https://www.gloken.net/jp/tricks/201706291430/'
    },
    universeHelp: {
      title: 'かごしまのけん玉おじさん, JKA: 宇宙一周',
      url: 'https://note.com/kagoshimakendama/n/na1923d2c9cd2'
    },
    inwardHelp: {
      title: 'かごしまのけん玉おじさん, JKA: うらふりけん',
      url: 'https://note.com/kagoshimakendama/n/nb55842789086'
    },
    slipHelp: {
      title: 'かごしまのけん玉おじさん, JKA: すべり止め極意',
      url: 'https://note.com/kagoshimakendama/n/nde1daefc3a12'
    },
    hangHelp: {
      title: 'かごしまのけん玉おじさん, JKA: つるし一回転飛行機',
      url: 'https://note.com/kagoshimakendama/n/n63153b1a6c1e'
    },
    twoTurnHelp: {
      title: 'かごしまのけん玉おじさん, JKA: 二回転灯台',
      url: 'https://note.com/kagoshimakendama/n/nea6d95f16de7'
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
      what: 'Four common holds: ken grip, sara grip, tama grip and candlestick grip.',
      steps: [
        'Ken grip: thumb and index finger under the cups, the other fingers loose below.',
        'Sara grip: pinch like a pencil below the cups; rest middle and ring fingers in the small cup.',
        'Tama grip: hole up, thumb and index finger on either side of it. Keep the string clear.',
        'Candlestick: turn the ken upside down and hold the spike with thumb, index and middle finger.'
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
        ['jka', '10級, sara grip'],
        ['kwc', 'Level 1']
      ],
      goal: ['1 of 10 tries for 10級; that test wants sara grip instead of ken grip', 'jka'],
      read: ['rules'],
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
        ['Your arm tenses up', 'Relax at chest height and let your knees start the lift.']
      ],
      needs: { 'big-cup': 'jka' },
      levels: [['jka', '9級, sara grip']],
      goal: ['1 of 10 tries for 9級; that test wants sara grip instead of ken grip', 'jka'],
      read: ['rules'],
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
        'Ken grip, spike up, big cup facing you.',
        'Bend your knees and pull straight up.',
        'Turn your wrist like a doorknob until the base cup faces the sky.',
        'Catch at waist height, as if the ball lands on your little finger.'
      ],
      wrong: [
        ['The cup is still tilted at the catch', 'Turn the wrist while the ball is rising.'],
        ['It feels cramped', 'Catch lower, near your waist.']
      ],
      needs: { 'small-cup': 'jka' },
      levels: [['jka', '8級, sara grip']],
      goal: ['1 of 10 tries for 8級; that test wants sara grip instead of ken grip', 'jka'],
      read: ['rules'],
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
        'Ken grip. Pull up to the small cup.',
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
        'Move the ken under it to the base cup, then back.',
        'Count each transfer: base cup is 1, back to big cup is 2.'
      ],
      wrong: [
        ['You throw the ball high', 'Move the ken more than the ball.'],
        ['You lose the rhythm', 'Let your knees set the beat.']
      ],
      needs: { 'base-cup': 'own' },
      levels: [
        ['kwc', 'Level 1, 11 transfers'],
        ['jka', 'Optional from 6級, required for 1級']
      ],
      goal: ['50 transfers in a row at 135 or more a minute for 1級', 'jka'],
      read: ['rules'],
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
        [
          'The ball turns in the air',
          'Let it hang still first. A small spin can help at the start, but the JKA test does not allow it.'
        ],
        ['You stab upwards', 'Wait under it and sink with the ball.']
      ],
      needs: { 'big-cup': 'ladder', candlestick: 'jka' },
      levels: [
        ['jka', '6級'],
        ['kwc', 'Level 1']
      ],
      goal: ['1 of 10 tries without spinning the ball for 6級', 'jka'],
      read: ['rules'],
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
        'Ken grip. Pull the ball back with your other hand and let it swing forward.',
        'At the far end, pull back with a small downward flick.',
        'Follow the hole as it comes round.',
        'Put the spike under it.'
      ],
      wrong: [
        [
          'The ball turns too much or too little',
          'The moment of the pull decides the turn. Change it a little at a time.'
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
      ja: '村一周',
      track: 'spike',
      stage: 1,
      what: 'Catch the big cup so that you can see the hole, then toss to the spike.',
      steps: [
        'Ken grip, big cup up, ken over your left leg (right leg if left-handed).',
        'Pull up and across your body to big cup, so the hole ends facing you.',
        'From the cup, toss in a small curve and let the ball fall onto the spike.'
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
      id: 'around-prefecture',
      name: 'Around the prefecture',
      ja: '県一周',
      track: 'spike',
      stage: 1,
      what: 'Base cup, then spike.',
      steps: [
        'Ken grip. Pull the ball straight up and catch it on the base cup.',
        'Find the hole. The next toss is easiest when it faces you.',
        'Toss the ball up and turn the ken until the spike points up.',
        'Put the spike under the hole and sink with the ball.'
      ],
      wrong: [
        [
          'The ball sits crooked on the cup',
          'The whole rim has to touch the ball. Level the cup before you toss.'
        ],
        ['You lose the hole', 'Pull straight, so that the ball does not turn on the way up.']
      ],
      needs: { 'base-cup': 'own', spike: 'own' },
      levels: [
        ['jka', '準初段'],
        ['dan', 'Second trick of time attack B, from 三段']
      ],
      goal: ['4 of 10 tries for 準初段', 'jka'],
      read: ['rules'],
      tutorial: jkaFilm('StB_R4dUpdE', '〜県一周(けんいっしゅう)〜けん玉の技にチャレンジ！')
    },
    {
      id: 'frying-pan',
      name: 'Frying pan',
      ja: 'フライパン',
      track: 'spike',
      stage: 1,
      what: 'Rest the ball on top of the cups, against the side of the spike.',
      steps: [
        'Ken grip. Pull straight up with the hole at the bottom.',
        'Lay the ken flat and catch the ball above the cups, leaning on the spike.',
        'Sink with it and hold.'
      ],
      wrong: [['The ball rolls off', 'Pull straighter, so the hole stays at the bottom.']],
      needs: { spike: 'own' },
      levels: [
        ['batb', 'Beginner'],
        ['kentei', 'Basic, 1st class, followed by spike']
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
        'Ken grip. Pull straight up to the small cup with the hole facing you.',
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
        'Ken grip. Small cup, then big cup, with the hole in view.',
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
      what: 'Slide the rim of the ball hole along the spike, then let the spike enter the hole.',
      steps: [
        'Pull up to frying pan on the side without the string, hole down and its rim touching the spike.',
        'Pause, keeping the hole rim against the spike.',
        'As you straighten your knees, draw the ken back and raise its tip, sliding the hole rim towards it.',
        'As the hole reaches the tip, quickly turn the spike upright and bend your knees to cushion the catch.'
      ],
      wrong: [['The ball falls off at the tip', 'Keep it touching the spike all the way.']],
      needs: { 'frying-pan': 'own' },
      levels: [
        ['jka', '準初段'],
        ['jka123', '3 of 5 stars']
      ],
      goal: ['1 of 10 tries for 準初段', 'jka'],
      read: ['rules'],
      tutorial: {
        ...yt(
          'j9nGyhdd5dc',
          '山形工房 Yamagata Koubou',
          'けん先すべり / Slip on stick',
          70,
          [23, 34]
        ),
        lang: 'ja'
      }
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
        ['dan', '初段, after swing spike']
      ],
      goal: ['Swing spike, earth turn: 3 of 10 tries for 初段', 'dan'],
      read: ['rules'],
      tutorial: sweets('4h6F_xLTcLs', 'How to Earthturn', 144, [47, 56])
    },
    {
      id: 'inward-swing-spike',
      name: 'Inward swing spike',
      ja: 'うらふりけん',
      track: 'spike',
      stage: 2,
      what: 'A swing spike the other way: the ball comes up close to your body and turns away from you.',
      steps: [
        'Ken grip. Let the ball hang in front of you and do not pull on the string.',
        'Swing the ball towards your body.',
        'Straighten your knees and move the ken forwards, turning your wrist inwards as if you stirred a bowl.',
        'The ball rises between you and the ken and turns once, away from you.',
        'Follow the hole and put the spike under it.'
      ],
      wrong: [
        [
          'The ball does not turn',
          'The string was tight. Keep it loose, and let wrist and knees move together.'
        ],
        [
          'The ball swings out to the side',
          'Swing it straight. In the JKA test ball and ken have to stay within the width of your shoulders.'
        ]
      ],
      needs: { 'swing-spike': 'own' },
      levels: [['dan', '初段']],
      goal: ['2 of 10 tries for 初段, within the width of your shoulders', 'dan'],
      read: ['rules', 'inwardHelp'],
      tutorial: jkaFilm('Q6I-0atKD2A', '16うらふりけん')
    },
    {
      id: 'hanging-spike',
      name: 'Hanging spike',
      ja: 'つるしとめけん',
      track: 'spike',
      stage: 2,
      what: 'Hold only the string, pull both parts up, grab the ken and spike.',
      steps: [
        'Pinch the string with thumb and index finger: ball on your left, ken on your right, hanging level.',
        'Pull straight up and release the string.',
        'With that same hand, grab the ken low from the right, clear of the ball.',
        'Bring the spike under the hole. Mirror the sides if left-handed.'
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
      read: ['rules'],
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
        'Ken grip. Big cup with the hole facing you, then spike.',
        'Toss it nearly like an earth turn to the small cup, then spike.',
        'Let the ball make almost half a turn to the base cup, then spike.'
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
      id: 'around-the-universe',
      name: 'Around the universe',
      ja: '宇宙一周',
      track: 'spike',
      stage: 3,
      what: 'Around Europe with one more stop at the start: the ball rests on the spike and cups first.',
      steps: [
        'Ken grip, ken lying flat. Pull the ball up with a small push forwards, so that its hole turns to you.',
        'Catch it on top of the spike and the cups, on the side without the string.',
        'Toss it up and spike.',
        'Small cup, spike. Big cup, spike. The big cup may come first.',
        'Base cup, spike.'
      ],
      wrong: [
        [
          'The hole turns away',
          'Keep it facing you from the first catch to the last. That is the whole trick.'
        ],
        ['The string winds up', 'Lift the ball off the spike without a turn.']
      ],
      needs: { 'around-europe': 'own', 'frying-pan': 'own' },
      levels: [['dan', '初段']],
      goal: ['1 of 10 tries for 初段', 'dan'],
      read: ['rules', 'universeHelp'],
      tutorial: jkaFilm('x9hMHQfhBw8', '17宇宙一周')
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
        'Do a downspike and make sure that the ball turns until its hole faces up.',
        'Wait until the spike is just inside the hole.',
        'Switch your hand to the ball in the same movement.'
      ],
      wrong: [
        [
          'You spike it, then change hands',
          'That is two tricks. Let go of the ken as soon as the spike is just inside the hole.'
        ]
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
        'With your other hand, draw the ken back towards you, then release it to swing forwards.',
        'When the string is straight, tug it back towards you.',
        'Watch the spike and guide the hole onto it.'
      ],
      wrong: [
        ['You throw the ken', 'Just let go. The swing does the work.'],
        [
          'The spike comes at your face',
          'Hold the ball at chest height and tug towards your chest, never towards your head.'
        ],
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
      ja: 'すくいけん',
      track: 'plane',
      stage: 2,
      what: 'Pull the hanging ken up and push the ball down onto the spike.',
      steps: [
        'Hold the ball with the hole down, fingers round its side, middle finger right beside the hole.',
        'Let the ken hang still, then pull straight up.',
        'Aim with that finger and push the hole down over the spike.',
        'In the same moment turn your hand inwards until the ken stands on top. Do not touch the ken.'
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
        'Tama grip, hole up; hold the ken in your other hand with the small cup facing you.',
        'Release it with a 180° twist as it swings out.',
        'When the big cup faces you, pop it back up.',
        'Track the spike into the hole, bending your knees.'
      ],
      wrong: [
        [
          'The ken twists sideways',
          'Start small cup towards you and add the 180° twist before the pop.'
        ],
        ['Too much or too little turn', 'Change the strength of the pop, a little at a time.']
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
        'Start in airplane.',
        'Throw it like a jumping stick, slightly harder.',
        'When the ken has come round once, toss the ball up over your thumb for half a turn.',
        'With the same hand, grab the ken and spike.'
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
      id: 'hanging-airplane',
      name: 'Hanging 1-turn airplane',
      ja: 'つるし一回転飛行機',
      track: 'plane',
      stage: 4,
      what: 'Hold only the string, turn the ken one and a half times, take the ball and catch the spike in it.',
      steps: [
        'Practise on grass. Pinch the middle of the string with two fingers: ken on the left, ball on the right.',
        'Swing both forwards on the string.',
        'Pull on the string, so that the ken turns end over end towards you.',
        'Let go of the string and take the ball with that same hand, hole up.',
        'Let the ken finish one and a half turns and catch the spike in the hole.'
      ],
      wrong: [
        [
          'The ken wobbles',
          'You hurried for the ball. Watch the ken turn and take the ball in passing.'
        ],
        ['The ken comes round too fast', 'Slow it down with your knees.']
      ],
      needs: { 'hanging-spike': 'own', 'one-turn-airplane': 'own' },
      levels: [['dan', '五段']],
      goal: ['2 of 10 tries for 五段, with one hand only', 'dan'],
      read: ['rules', 'hangHelp'],
      tutorial: jkaFilm('2yqECa7YXrg', '27つるしー一回転飛行機')
    },
    {
      id: 'ufo',
      name: 'UFO',
      track: 'plane',
      stage: 4,
      what: 'From airplane, spin the ken flat like a saucer and catch it again.',
      steps: [
        "Start in airplane, the ball's hole facing left (right if left-handed).",
        'Bend your knees, then move the ball out, away from you, so that the ken slides off and spins flat.',
        'When the spike points at you, jab the ball towards it.',
        'Sweep the ball down under the ken, turning the hole upward to keep the spike seated in airplane.'
      ],
      wrong: [
        ['It tumbles like a jumping stick', 'Slide it out flatter. The ken spins like a plate.'],
        ['You arrive late', 'Go when the spike points at you, not at the hole.']
      ],
      needs: { airplane: 'tutorial', 'jumping-stick': 'tutorial' },
      levels: [['ladder', 'Trick 30, advanced']],
      tutorial: sweets('dIHwYLQxj0o', 'How to UFO', 153, [120, 127])
    },
    {
      id: 'stuntplane-fasthand',
      name: 'Stuntplane fasthand',
      ja: 'すくいけんファストハンド',
      track: 'plane',
      stage: 5,
      what: 'Drop the ball onto the rising ken and catch the ken instead.',
      steps: [
        'Hold the ball, hole straight down, with one finger over the hole until the ken comes.',
        'Pull the ken straight up to its highest point.',
        'As the hole covers the spike, open your hand and let both fall into it.'
      ],
      wrong: [
        ['You hear two clicks', 'You let go too late.'],
        ['It is a normal spike', 'You let go too early.']
      ],
      needs: { stuntplane: 'tutorial', 'downspike-fasthand': 'tutorial' },
      levels: [
        ['kwc', 'Level 5, straight from a 1-turn lighthouse'],
        ['batb', 'Advanced, followed by earth turn']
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
        'Cover the ball hole with your index finger; pop the ken as for a 1-turn airplane.',
        'When the ken is horizontal, tap the base cup edge with the smooth side of the ball.',
        'Toss the ball clear of the ken, then catch the ken in ken grip as it turns once.',
        'Let the ball land in the big cup. That is the trick; later go to the spike or add a juggle.'
      ],
      wrong: [['The tap goes sideways', 'Hit with the smooth side, not the edge of the hole.']],
      needs: { 'one-turn-airplane': 'tutorial', 'trade-spike': 'own' },
      levels: [
        ['kwc', 'Level 5, tap juggle spike'],
        ['batb', 'AM, 1-turn tap juggle spike']
      ],
      tutorial: sweets('DQbcqnnCjEI', 'How to do Single Taps', 293, [21, 29])
    },
    {
      id: 'two-tap',
      name: '2-tap juggle spike',
      ja: '2タップジャグルけん',
      track: 'plane',
      stage: 6,
      what: 'Two taps on the base cup, one juggle, one spike.',
      steps: [
        'Pull up a clean 1-turn airplane rotation, keeping the ken just below eye level.',
        'Tap the base cup, then meet its other side with a softer tap.',
        'Let the second tap send the ken only half a turn; toss the ball clear and catch the ken.',
        'Juggle once and spike.'
      ],
      wrong: [
        [
          'The first tap sends it anywhere',
          'Practise it alone: firm enough to turn the ken, without tipping it sideways.'
        ],
        [
          'The ball hits the ken on the swap',
          'Practise the 1.5 swap into juggle spike, tossing the ball up on the other side of the ken.'
        ]
      ],
      needs: {
        'tap-juggle-spike': 'own',
        'one-turn-airplane': 'tutorial',
        'juggle-spike': 'tutorial',
        'swap-spike': 'own'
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

    ...kendamaBalances,
    ...kendamaFreestyle
  ]
};
