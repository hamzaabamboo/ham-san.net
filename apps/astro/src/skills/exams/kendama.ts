import type { Exam, Grade, Task } from './types';

const JKA = 'https://kendama.or.jp';
const trick = (name: string, ja: string, skill?: string, note?: string) => ({
  name,
  ja,
  skill,
  note
});
const jka = {
  big: trick('Big cup', '大皿', 'big-cup', 'In sara grip.'),
  small: trick('Small cup', '小皿', 'small-cup', 'In sara grip, small cup on the thumb side.'),
  base: trick(
    'Base cup',
    '中皿',
    'base-cup',
    'In sara grip. The small cup may be on the thumb side.'
  ),
  candle: trick('Candlestick', 'ろうそく', 'candlestick', 'Hold the spike, not the cups.'),
  spike: trick('Spike', 'とめけん', 'spike', 'The ball must not spin.'),
  airplane: trick('Airplane', '飛行機', 'airplane'),
  swing: trick('Swing spike', 'ふりけん', 'swing-spike'),
  prefecture: trick(
    'Around the prefecture',
    '県一周',
    'around-prefecture',
    'Base cup, then spike.'
  ),
  japan: trick('Around Japan', '日本一周', 'around-japan'),
  world: trick('Around the world', '世界一周', 'around-the-world'),
  lighthouse: trick(
    'Lighthouse',
    '灯台',
    'lighthouse',
    'Hold still until the examiner calls it, about 3 seconds.'
  ),
  slip: trick('Slip on stick', 'けん先すべり', 'slip-on-stick', 'On the side without the string.'),
  earth: trick('Earth turn', '地球まわし', 'earth-turn', 'Starts with a swing spike.'),
  fall: trick(
    'Lighthouse in',
    'さか落とし',
    'lighthouse-in',
    'The lighthouse has to stand still first.'
  ),
  inward: trick(
    'Inward swing spike',
    'うらふりけん',
    'inward-swing-spike',
    'Ken and ball stay within the width of your shoulders.'
  ),
  universe: trick(
    'Around the universe',
    '宇宙一周',
    'around-the-universe',
    'Spike and cups, spike, small cup, spike, big cup, spike, base cup, spike.'
  ),
  bird: trick(
    'Bird',
    'うぐいす',
    'bird',
    'Hold still until the examiner calls it, about 3 seconds.'
  ),
  hanging: trick('Hanging spike', 'つるしとめけん', 'hanging-spike', 'One hand only.'),
  jumping: trick('Jumping stick', 'はねけん', 'jumping-stick'),
  oneTurn: trick('1-turn airplane', '一回転飛行機', 'one-turn-airplane'),
  oneTurnLighthouse: trick(
    '1-turn lighthouse',
    '一回転灯台',
    'one-turn-lighthouse',
    'Hold still about 3 seconds.'
  ),
  slipGrip: trick('Slip grip stall', 'すべり止め極意', 'slip-grip', 'Hold still about 3 seconds.'),
  valley: trick(
    'Bird over the valley',
    'うぐいすの谷渡り',
    'bird-over-the-valley',
    'Stop about 1 second on each rim.'
  ),
  flip: trick(
    'Lighthouse flip',
    '灯台とんぼ返り',
    'lighthouse-flip',
    'Hold still about 3 seconds.'
  ),
  hangingAirplane: trick(
    'Hanging 1-turn airplane',
    'つるし一回転飛行機',
    'hanging-airplane',
    'One hand only.'
  ),
  twoTurnLighthouse: trick(
    '2-turn lighthouse',
    '二回転灯台',
    'two-turn-lighthouse',
    'Hold still about 3 seconds.'
  )
};
type Jka = keyof typeof jka;
const land = (wanted: Partial<Record<Jka, number>>): Task[] =>
  Object.entries(wanted).map(([key, need]) => ({
    ...jka[key as Jka],
    kind: 'tries',
    need,
    tries: 10
  }));
const moshikame = (count: number, tries = 1): Task => ({
  name: 'Moshikame',
  ja: 'もしかめ',
  skill: 'moshikame',
  kind: 'count',
  count,
  unit: 'transfers',
  perMinute: 135,
  tries,
  note: 'Big cup to base cup is 1, back to big cup is 2.'
});
const timeB = (seconds: number): Task => ({
  name: 'Time attack B',
  ja: 'タイム競技B',
  kind: 'clock',
  seconds,
  tries: 2,
  note: 'A miss does not end it: repeat that trick until it lands.',
  run: [
    'Forward swing candlestick (前ふりろうそく)',
    'Around the prefecture (県一周)',
    'Around Japan, twice in a row (日本一周)',
    'Around the world, twice in a row (世界一周)',
    'Around Europe (ヨーロッパ一周)',
    'Earth turn (地球まわし)',
    'Bird, spike (うぐいす〜けん)',
    'Jumping stick (はねけん)',
    '1-turn airplane (一回転飛行機)',
    'Lighthouse in (さか落とし)'
  ]
});
const kyu = (number: number, wanted: Partial<Record<Jka, number>>, before: Task[] = []): Grade => ({
  id: `${number}kyu`,
  name: `${number}級`,
  tasks: [...before, ...land(wanted)]
});
const dan = (
  id: string,
  name: string,
  en: string,
  fee: string,
  tasks: Task[],
  notes: string[] = []
): Grade => ({ id, name, en, fee, tasks, notes });
const month =
  'You need the dan below, and a month of practice since then. After a fail, wait a month.';

const jkaExam: Exam = {
  id: 'jka',
  hobby: 'kendama',
  kind: 'exam',
  name: 'Japan Kendama Association',
  ja: '日本けん玉協会 級・段位',
  short: 'JKA',
  by: 'Japan Kendama Association',
  read: '2026-12-29',
  sources: [
    { title: 'Grade table, 10級 to 準初段', url: `${JKA}/tricks/basic_tricks/` },
    { title: 'Grade table, 段', url: `${JKA}/tricks/advanced_tricks/` },
    { title: 'Examination regulation and forms', url: `${JKA}/kiteitou/kyudanikitei/` },
    {
      title: 'How the exams are held, June 2024 (Word file)',
      url: `${JKA}/wp-content/uploads/2024/06/級・段位認定試験細部実施要領　20240606改訂.docx`
    },
    {
      title: 'Rules for each trick',
      url: `${JKA}/wp-content/uploads/2019/09/f1a67030e4f0167d14488f72596fe8bd.pdf`
    },
    { title: 'Registration fees', url: `${JKA}/information/danitoryokuryou/` }
  ],
  rules: [
    'Tricks go in the order of the table, up to 10 tries each. A trick is done as soon as the number is reached.',
    'The exam ends at the first trick that misses its number.',
    'As a guide, start within 15 seconds of the call and finish within 40. The examiners may be more generous.',
    'You may start at any 級, as long as you have the skill of the one below it.',
    'After a fail in 級 or 準初段, try again from the next day.',
    'No practice tries between the first try of a trick and its end.',
    'Moshikame at 135 or more a minute, without a break. Moshikame and the timed event come first when you have no earlier record. A registered record that reaches the number of the grade you take replaces them.',
    'A kendama approved by the association (認定, 推奨 or 特別推奨). For the dan only 認定.'
  ],
  take: {
    text: 'Local exam days, listed under news on the site of the association. Each one names its place and entry fee. 級 certificates come from the examiner on the spot, a 段 is registered with the association.',
    url: JKA
  },
  grades: [
    kyu(10, { big: 1 }),
    kyu(9, { big: 2, small: 1 }),
    kyu(8, { big: 3, small: 2, base: 1 }),
    kyu(7, { small: 3, base: 2, candle: 1 }),
    kyu(6, { base: 3, candle: 2, spike: 1 }),
    kyu(5, { candle: 3, spike: 2, airplane: 1 }),
    kyu(4, { spike: 3, airplane: 2, swing: 1 }),
    kyu(3, { airplane: 3, swing: 2, japan: 1 }),
    kyu(2, { swing: 3, japan: 2, world: 1 }),
    kyu(1, { japan: 3, world: 2, lighthouse: 1 }, [moshikame(50, 2)]),
    {
      id: 'jun-shodan',
      name: '準初段',
      en: 'between 1級 and first dan',
      tasks: [
        moshikame(100),
        ...land({
          spike: 5,
          airplane: 5,
          swing: 5,
          prefecture: 4,
          japan: 4,
          world: 3,
          lighthouse: 2,
          slip: 1
        })
      ]
    },
    dan(
      'shodan',
      '初段',
      'first dan',
      '¥18,000 to register, ¥4,000 for members. Up to junior high school ¥6,000, members ¥1,500.',
      [
        moshikame(200),
        ...land({
          world: 4,
          lighthouse: 4,
          slip: 3,
          earth: 3,
          fall: 2,
          inward: 2,
          universe: 1,
          bird: 1,
          hanging: 1,
          jumping: 1
        })
      ],
      ['Your first dan is always this one. After a fail, wait a month.']
    ),
    dan(
      'nidan',
      '二段',
      'second dan',
      '¥24,000 to register, ¥6,000 for members. Up to junior high school ¥7,500, members ¥1,500.',
      [
        moshikame(300),
        ...land({
          world: 5,
          lighthouse: 5,
          slip: 4,
          earth: 4,
          fall: 3,
          inward: 3,
          universe: 2,
          bird: 2,
          hanging: 2,
          jumping: 2
        })
      ],
      [month]
    ),
    dan(
      'sandan',
      '三段',
      'third dan',
      '¥30,000 to register, ¥8,000 for members. Up to junior high school ¥9,000, members ¥2,000.',
      [
        moshikame(500),
        timeB(120),
        ...land({
          slip: 5,
          earth: 5,
          fall: 4,
          inward: 4,
          universe: 3,
          bird: 3,
          hanging: 3,
          jumping: 3,
          oneTurn: 1,
          oneTurnLighthouse: 1
        })
      ],
      [month]
    ),
    dan(
      'yondan',
      '四段',
      'fourth dan',
      '¥45,000 to register, ¥10,000 for members. Up to junior high school ¥10,500, members ¥2,500.',
      [
        moshikame(1000),
        timeB(60),
        ...land({
          slip: 6,
          earth: 6,
          fall: 5,
          inward: 5,
          universe: 4,
          bird: 4,
          hanging: 4,
          jumping: 4,
          oneTurn: 2,
          oneTurnLighthouse: 2
        })
      ],
      [month]
    ),
    dan(
      'godan',
      '五段',
      'fifth dan',
      '¥90,000 to register, ¥20,000 for members. Up to junior high school ¥21,000, members ¥5,000.',
      [
        timeB(45),
        ...land({
          universe: 6,
          bird: 6,
          hanging: 6,
          jumping: 6,
          oneTurn: 4,
          oneTurnLighthouse: 4,
          slipGrip: 3,
          valley: 3,
          flip: 2,
          hangingAirplane: 2,
          twoTurnLighthouse: 1
        })
      ],
      [month]
    ),
    dan(
      'rokudan',
      '六段',
      'sixth dan',
      '¥120,000 to register, ¥30,000 for members, and an exam fee of ¥9,000 or ¥2,000',
      [
        ...land({
          universe: 8,
          bird: 8,
          hanging: 8,
          jumping: 8,
          oneTurn: 6,
          oneTurnLighthouse: 6,
          slipGrip: 5,
          valley: 5,
          flip: 4,
          hangingAirplane: 4,
          twoTurnLighthouse: 3
        }),
        {
          name: 'Two free tricks',
          ja: '自由種目',
          kind: 'judged',
          note: 'Original or very hard tricks, up to 10 tries. The examiners decide.'
        }
      ],
      [
        'Apply a month ahead. The committee decides whether you may take it.',
        'From the age of 20, a year after 五段. A second review looks at the person, not only the tricks.',
        '七段 to 十段 are awarded, not examined.'
      ]
    )
  ]
};

const once = (name: string, ja: string, skill?: string, note?: string): Task => ({
  name,
  ja,
  skill,
  note,
  kind: 'tries',
  need: 1,
  tries: 5
});
const again = (count: number): Task => ({
  name: `Moshikame, ${count} times`,
  ja: `もしかめ${count}回`,
  skill: 'moshikame',
  kind: 'count',
  count,
  unit: 'transfers',
  tries: 5
});
/** The exam wants more than the sheet teaches. */
const part = (name: string, ja: string, near: string): Task => ({
  name,
  ja,
  near,
  kind: 'tries',
  need: 1,
  tries: 5
});
const level = (id: string, name: string, en: string, tasks: Task[], notes?: string[]): Grade => ({
  id,
  name,
  en,
  tasks,
  notes
});

const medal =
  'For small children and first tries. The tries are not counted strictly, and there is no registration and no certificate.';

const kentei: Exam = {
  id: 'kentei',
  hobby: 'kendama',
  kind: 'exam',
  name: 'Kendama Kentei',
  ja: 'けん玉検定',
  short: 'Kentei',
  by: 'Global Kendamas Network (GLOKEN)',
  read: '2026-12-29',
  sources: [
    { title: 'Trick list', url: 'https://kendamakentei.com/trick' },
    { title: 'Rules', url: 'https://kendamakentei.com/' },
    {
      title: 'Trick list and rules on paper',
      url: 'https://kendamakentei.com/wp-content/uploads/2024/07/kendamakentei_trick.pdf'
    },
    { title: 'Certificates and prices', url: 'https://kendamakentei.com/apply' }
  ],
  rules: [
    'Five tricks, in order from 1 to 5. Land each one once in 5 tries.',
    'Start in any class, then 3級, 2級, 1級 without skipping.',
    'One exam a day. Whoever passes may go on to the next.',
    'Any kendama is fine.',
    'The Master tricks change every year.'
  ],
  take: {
    text: 'At a Kentei day or with an examiner, on the map of places. The pass sticker comes from the examiner. A certificate is optional: ¥3,300 as a PDF, ¥8,800 on paper with an ID card.',
    url: 'https://kendamakentei.com/#howto'
  },
  grades: [
    level(
      'medal-3',
      'けん玉メダルチャレンジ3級',
      'Medal Challenge 3',
      [
        part('Big cup, ball set on by hand', '手のせ大皿', 'big-cup'),
        once('Kendama blocks, spike', 'けん玉つみき とめけん'),
        once('Ball on the big cup, squats', '手のせ大皿 スクワット'),
        once('Ball on the big cup, walk 5 steps', '手のせ大皿 ウォーク5歩'),
        once('Big cup, ball dropped from above', '大皿おとし玉')
      ],
      [medal]
    ),
    level(
      'medal-2',
      'けん玉メダルチャレンジ2級',
      'Medal Challenge 2',
      [
        once('Loach scooping', 'どじょうすくい'),
        once('Kendama blocks, lighthouse', 'けん玉つみき 灯台'),
        once('Base cup, ball dropped from above', '中皿おとし玉'),
        once('Hang it, catch with both hands', 'つるし〜両手キャッチ'),
        once('Ball on the big cup, hop', '手のせ大皿ホップ')
      ],
      [medal]
    ),
    level(
      'medal-1',
      'けん玉メダルチャレンジ1級',
      'Medal Challenge 1',
      [
        once('Takoyaki', 'たこやき'),
        once('Ball on the candlestick, squats', '手のせろうそく スクワット'),
        once('Ball on the big cup, hopscotch twice', '手のせ大皿 けんけんぱ2回'),
        once('Hang it, catch with one hand', 'つるし〜片手キャッチ'),
        once('Ball on the big cup, 3 hops', '手のせ大皿ホップ3回')
      ],
      [medal]
    ),
    level('basic-3', 'ベーシック3級', 'Basic 3', [
      once('Big cup', '大皿', 'big-cup'),
      once('Small cup', '小皿', 'small-cup'),
      once('Base cup', '中皿', 'base-cup'),
      again(5),
      once('Spike', 'とめけん', 'spike', 'A spinning ball is allowed.')
    ]),
    level('basic-2', 'ベーシック2級', 'Basic 2', [
      once('Baseball', '野球'),
      once('Hand to big cup, spike', '手のせ大皿〜けん'),
      once('Small cup to big cup', '小皿〜大皿'),
      again(10),
      once('Airplane', '飛行機', 'airplane')
    ]),
    level('basic-1', 'ベーシック1級', 'Basic 1', [
      part('Frying pan, spike', 'フライパン〜けん', 'frying-pan'),
      once('Around the block', '小皿〜大皿〜中皿', 'around-the-block'),
      once('Trapeze', '空中ブランコ'),
      again(20),
      once('Around Japan', '日本一周', 'around-japan')
    ]),
    level('advance-3', 'アドバンス3級', 'Advance 3', [
      part('Moshikame 10 or more, spike', 'もしかめ10回以上〜けん', 'moshikame'),
      once('Swing spike', 'ふりけん', 'swing-spike'),
      once('Around the world', '世界一周', 'around-the-world'),
      once('Stuntplane', 'すくいけん', 'stuntplane'),
      once('Lighthouse in', '灯台〜さかおとし', 'lighthouse-in')
    ]),
    level('advance-2', 'アドバンス2級', 'Advance 2', [
      part('Bird, spike', 'うぐいす〜けん', 'bird'),
      once('Around Europe', 'ヨーロッパ一周', 'around-europe'),
      once('Earth turn', '地球まわし', 'earth-turn'),
      once('Downspike', 'ダウンスパイク', 'downspike'),
      once('Jumping stick', 'はねけん', 'jumping-stick')
    ]),
    level('advance-1', 'アドバンス1級', 'Advance 1', [
      part('1-turn lighthouse, spike', '1回転灯台〜けん', 'one-turn-lighthouse'),
      part('Big cup, spike, flip, big cup, spike', '大皿〜けんフリップ大皿〜けん', 'kenflip'),
      once('1-turn airplane', '1回転飛行機', 'one-turn-airplane'),
      part('Lighthouse flip in', '灯台とんぼ返り〜さかおとし', 'lighthouse-flip'),
      once('Legend', 'レジェンド')
    ]),
    level('expert-3', 'エキスパート3級', 'Expert 3', [
      once('Gunslinger spike', '風車けん', 'gunslinger'),
      part('Juggle big cup, spike', 'ジャグル大皿〜けん', 'juggle'),
      part('Lunar, 1-turn in', '月面着陸〜1回転さかおとし', 'lunar'),
      part('Turntable, spike', 'ターンテーブル〜けん', 'turntable'),
      once('Around USA', 'USA一周', 'around-usa')
    ]),
    level('expert-2', 'エキスパート2級', 'Expert 2', [
      once('2-turn airplane', '2回転飛行機'),
      part('Stilt, 1-turn in', 'たけうま〜1回転さかおとし', 'stilt'),
      once('Spacewalk', '宇宙遊泳', 'spacewalk'),
      once('Kenflip lighthouse in', 'けんフリップ灯台〜さかおとし'),
      once('Whirlwind', 'ワールウィンド', 'whirlwind')
    ]),
    level('expert-1', 'エキスパート1級', 'Expert 1', [
      part('Handlestall, turning spike', '中皿極意〜回転けん', 'handlestall'),
      once('Spiral airplane', 'らせん飛行機'),
      once('Spacewalk swap spike', '宇宙遊泳スワップけん'),
      once('1-turn lunar in', '1回転月面〜さかおとし'),
      once('Juggle spike', 'ジャグルとめけん', 'juggle-spike')
    ]),
    level('master-3', 'マスター3級', 'Master 3', [
      once('Sweets special', 'スイーツスペシャル'),
      once('Airplane, 1.5 swap spike', '飛行機〜1.5回転スワップけん', 'swap-spike'),
      once('Kenflip downspike', 'けんフリップダウンスパイク'),
      part(
        '2-turn lighthouse, stuntplane fasthand',
        '2回転灯台〜すくいけんファストハンド',
        'two-turn-lighthouse'
      ),
      once('Double whirlwind', 'ダブルワールウィンド')
    ]),
    level('master-2', 'マスター2級', 'Master 2', [
      once('Around Denmark', 'デンマーク一周', 'around-denmark'),
      once('2-turn airplane, 2-turn jumping stick', '2回転飛行機〜2回転はねけん'),
      part('Tap juggle spike', 'タップジャグルけん', 'tap-juggle-spike'),
      once('Around the rims, turning spike', 'ふち一周〜回転けん'),
      part('Lightning drop swap spike', '稲妻おとしスワップけん', 'lightning-drop')
    ]),
    level('master-1', 'マスター1級', 'Master 1', [
      once('Gooncircle', '円月はやてけん', 'gooncircle'),
      part('Stilt flip, 1-turn in', 'たけうまとんぼ返り〜1回転さかおとし', 'stilt-flip'),
      part(
        'Bird, juggle bird, turning spike',
        'うぐいす〜ジャグルうぐいす〜回転けん',
        'juggle-bird'
      ),
      once(
        'Inward lunar, 1-turn cushion, inward lunar in',
        'うら月面〜1回転クッションうら月面〜さかおとし'
      ),
      once('Mateo chance', 'マテオチャンス')
    ])
  ]
};

export const kendamaExams = [jkaExam, kentei];
