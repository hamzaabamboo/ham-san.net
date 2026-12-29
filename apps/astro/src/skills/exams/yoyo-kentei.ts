import type { Exam, Grade, Task } from './types';

const PAGE = 'https://www.jyyf.org/kentei';
const MEMBER = 'https://www.jyyf.org/jyyf-member';
const table = (path: string) => `https://www.jyyf.org/wp-content/uploads/${path}.jpg`;
const trick = (
  name: string,
  ja: string,
  link: { skill?: string; near?: string } = {},
  note?: string
): Task => ({ name, ja, ...link, note, kind: 'tries', need: 1, tries: 3 });
const is = (skill: string) => ({ skill });
const near = (id: string) => ({ near: id });
const kyu = (number: number, ...tasks: Task[]): Grade => ({
  id: `${number}kyu`,
  name: `${number}級`,
  tasks
});
const each = 'Once with each hand, one after the other.';
const both = 'Throw both yo-yos at the same time.';

const common = {
  hobby: 'yoyo',
  kind: 'exam',
  by: 'Japan Yo-Yo Federation',
  read: '2026-12-29',
  take: {
    text: 'The federation plans test days at yo-yo meetings (練習会) all over Japan and online over Zoom. Its pages name no fee for the test itself.',
    url: PAGE
  }
} as const;
const rules = [
  'Three tricks for each grade, from left to right, up to three tries each. The tables list more tricks to practise.',
  'If one of the three fails, all three are done again next time.',
  'Grades above 3級 are not out yet.',
  'No breaks and no practice once a grade has begun. You keep the same yo-yo until its end.',
  'Start with the string wound up. Catch with one hand, wound the right way for the next throw.',
  'A catch with 12 cm or more of loose string counts as a miss.'
];
const style = (
  id: string,
  name: string,
  ja: string,
  images: string[],
  grades: Grade[],
  extra: string[] = []
): Exam => ({
  ...common,
  id: `yoyo-kentei-${id}`,
  name: `Yo-yo grades, ${name}`,
  ja: `ヨーヨー検定 ${ja}`,
  short: `JYYF ${id.toUpperCase()}`,
  grades,
  sources: [
    { title: 'Rules and tables', url: PAGE },
    ...images.map((path, index) => ({
      title: images.length > 1 ? `Table, part ${index + 1}` : 'Table',
      url: table(path)
    })),
    { title: 'Memberships', url: MEMBER }
  ],
  rules: [
    ...rules,
    ...extra,
    'From 7級 on you need a membership for tests (検定会員): ¥1,000 a year, nothing up to junior high school, plus a system fee. These are the amounts of 2024.'
  ]
});

export const yoyoKentei: Exam[] = [
  {
    ...common,
    id: 'yoyo-kentei',
    name: 'Yo-yo grades, basic tricks',
    ja: 'ヨーヨー検定 ベーシックトリック',
    short: 'JYYF',
    sources: [
      { title: 'Rules and tables', url: PAGE },
      { title: 'Table', url: table('2021/07/basictrick2021') },
      { title: 'Memberships', url: MEMBER }
    ],
    rules: [
      ...rules,
      'Winding up with a bind does not count here.',
      'Everybody may take these three with a free registration.'
    ],
    grades: [
      kyu(
        10,
        trick(
          'Wind it by hand',
          'プレップ3 ハンドワインド',
          is('wind'),
          'Hold the string down with a finger while you wind.'
        ),
        trick(
          'Hold it palm up',
          'プレップ4 パームアップホールド',
          near('gravity-pull'),
          'The right way round, with the string coming off the top.'
        ),
        trick('Slow down', 'スローダウン', near('gravity-pull'), 'A short sleep is fine.')
      ),
      kyu(
        9,
        trick('Sleeper', 'スリーパー', is('sleeper'), '5 seconds or more.'),
        trick(
          'Forward pass',
          'フォワードパス',
          is('forward-pass'),
          'Turn your palm up for the catch.'
        ),
        trick(
          'Around the world',
          'アラウンド・ザ・ワールド',
          is('around-the-world'),
          'One circle or more.'
        )
      ),
      kyu(
        8,
        trick('Side sleeper', 'サイドスリーパー', near('breakaway'), '5 seconds or more.'),
        trick(
          'Elevator',
          'エレベーター',
          is('elevator'),
          'From the bottom to the top. It does not have to hop up.'
        ),
        trick(
          'Stall',
          'ストール',
          near('forward-pass'),
          'A slow down that goes straight into a forward pass without a catch.'
        )
      )
    ]
  },
  style(
    '1a',
    '1A string tricks',
    '1A ストリングトリック',
    ['2021/07/kentei1a', '2021/07/kentei1a2'],
    [
      kyu(
        7,
        trick('Bind', 'バインド', is('bind')),
        trick('Brain twister', 'ブレインツイスター', is('brain-twister'), 'One turn or more.'),
        trick('Trapeze', 'トラピーズ', is('trapeze'))
      ),
      kyu(
        6,
        trick(
          'Split the atom',
          'スプリット・ジ・アトム',
          is('split-the-atom'),
          '3 somersaults or more at the end.'
        ),
        trick(
          'Double or nothing',
          'ダブル・オア・ナッシング',
          is('double-or-nothing'),
          'Land on the outermost string only. Undo it any way you like.'
        ),
        trick(
          '1.5 out of a Trapeze',
          '1.5トラピーズ',
          near('one-and-a-half'),
          'Start from the Trapeze.'
        )
      ),
      kyu(
        5,
        trick('Roller coaster', 'ローラーコースター', is('roller-coaster')),
        trick('Barrel rolls', 'バレルロール', is('barrel-rolls'), '3 or more.'),
        trick('1.5 mount', '1.5マウント', is('one-and-a-half'))
      ),
      kyu(
        4,
        trick('Wrist mount', 'リストマウント', is('wrist-mount')),
        trick('Ripcord', 'リップコード', is('ripcord'), 'To the front and to the back.'),
        trick(
          'Tajima bound',
          'タジマバウンド',
          is('tajima-bound'),
          '3 times there and back or more.'
        )
      ),
      kyu(
        3,
        trick('Plastic whip', 'プラスチックウィップ', is('plastic-whip'), 'From a side sleeper.'),
        trick('Skin the gerbil', 'ジャーブル', is('gerbil')),
        trick(
          'Pop n’ Fresh',
          'ポッピンフレッシュ',
          is('pop-n-fresh'),
          '3 times there and back or more.'
        )
      )
    ]
  ),
  style(
    '2a',
    '2A looping',
    '2A ルーピングトリック',
    ['2021/07/kentei2a', '2021/07/kentei2a2'],
    [
      kyu(
        7,
        trick('Inside loop, once', 'インサイドループ', is('inside-loop'), 'Once or more.'),
        trick('Outside loop, once', 'アウトサイドループ', is('outside-loop'), 'Once or more.'),
        trick('Hop the fence', 'ホップ・ザ・フェンス', is('hop-the-fence'), 'Once or more.')
      ),
      kyu(
        6,
        trick('Inside loop, 3 times', 'インサイドループ', is('inside-loop'), '3 or more.'),
        trick('Outside hop', 'アウトサイドホップ', near('hop-the-fence'), 'Once or more.'),
        trick('Outside loop, 3 times', 'アウトサイドループ', is('outside-loop'), '3 or more.')
      ),
      kyu(
        5,
        trick(
          'Inside loop and outside loop in turn',
          'インアウトループ',
          near('inside-outside'),
          'Twice or more.'
        ),
        trick('Planet hop', 'プラネットホップ', is('planet-hops'), 'Once there and back or more.'),
        trick('Time warp', 'タイムワープ', is('time-warp'))
      ),
      kyu(
        4,
        trick('Inside loop, 10 times', 'インサイドループ', near('inside-loop'), '10 or more.'),
        trick('Outside loop, 10 times', 'アウトサイドループ', near('outside-loop'), '10 or more.'),
        trick(
          'Warp drive',
          'ワープドライブ',
          is('warp-drive'),
          'Once or more: a forward pass that goes straight on into an around the world.'
        )
      ),
      kyu(
        3,
        trick(
          'Reach for the moon',
          'リーチ・フォー・ザ・ムーン',
          is('shoot-the-moon'),
          'Once or more.'
        ),
        trick('Arm wrap twist', 'アームラップツイスト'),
        trick(
          'Two-handed inside loops',
          '2H・インサイドループ',
          is('two-handed-loops'),
          'Once or more.'
        )
      )
    ]
  ),
  style(
    '3a',
    '3A two-handed string tricks',
    '3A 2ハンドストリングトリック',
    ['2022/02/kentei3a2'],
    [
      kyu(
        7,
        trick(
          'Sleeper with each hand',
          'EH・スリーパー',
          near('sleeper'),
          `5 seconds or more. ${each}`
        ),
        trick(
          'Side sleeper with each hand',
          'EH・サイドスリーパー',
          near('breakaway'),
          `5 seconds or more. ${each}`
        ),
        trick(
          'Elevator with each hand',
          'EH・エレベーター',
          near('elevator'),
          `From the bottom to the top, no hop needed. ${each}`
        )
      ),
      kyu(
        6,
        trick('Two sleepers', '2H・スリーパー', is('two-sleepers'), `${both} 5 seconds or more.`),
        trick(
          'Pinwheel with each hand',
          'EH・ピンホイール',
          near('pinwheel'),
          `3 turns forwards or more. ${each}`
        ),
        trick(
          'Side throw pinwheel with each hand',
          'EH・サイドスロー・ピンホイール',
          near('pinwheel'),
          `3 turns or more. ${each}`
        )
      ),
      kyu(
        5,
        trick(
          'Two side sleepers',
          '2H・サイドスリーパー',
          near('two-sleepers'),
          `${both} 5 seconds or more.`
        ),
        trick(
          'Brain twister with each hand',
          'EH・ブレインツイスター',
          near('brain-twister'),
          `One turn or more. ${each}`
        ),
        trick('Trapeze with each hand', 'EH・トラピーズ', near('trapeze'), each)
      ),
      kyu(
        4,
        trick(
          'Side sleeper and side around the world',
          'サイドスリーパー／サイドアラウンド',
          near('side-throw'),
          'One hand each, one circle or more.'
        ),
        trick(
          'Somersault with each hand',
          'EH・サマーソルト',
          near('trapeze'),
          `Out of a Trapeze, 3 or more forwards and 3 or more backwards. ${each}`
        ),
        trick('Atom mount with each hand', 'EH・アトムマウント', near('split-bottom'), each)
      ),
      kyu(
        3,
        trick(
          'Side sleeper and Trapeze',
          'サイドスリーパー／トラピーズ',
          near('trapeze'),
          'One hand each.'
        ),
        trick(
          'One-handed bind with each hand',
          'EH・ワンハンド・バインド',
          near('bind'),
          `Out of a 1.5 on the Trapeze. ${each}`
        ),
        trick(
          'Gun slinger with each hand',
          'EH・ガン・スリンガー',
          near('split-bottom'),
          `From the atom mount, 3 or more forwards and 3 or more backwards. ${each}`
        )
      )
    ]
  ),
  style(
    '4a',
    '4A off-string',
    '4A オフストリングトリック',
    ['2021/07/kentei4a', '2021/07/kentei4a3'],
    [
      kyu(
        7,
        trick('Wind it by hand, off-string', 'OS・ハンドワインド', near('wind')),
        trick(
          'Forward pass and let go',
          'フォワードパス・リリース',
          near('forward-pass'),
          'Catch the yo-yo with both hands.'
        ),
        trick(
          'Forward pass mount',
          'フォワードパス・マウント',
          is('forward-pass-mount'),
          'Only up to the landing on the string. No winding up.'
        )
      ),
      kyu(
        6,
        trick(
          'Straighten a tilt, off-string',
          'OS・チルト・コレクション',
          near('forward-pass-mount'),
          'Land it, then keep it spinning 10 seconds or more. No winding up.'
        ),
        trick(
          'Forward pass mount and wind up',
          'フォワードパス・マウント＆ワインド',
          is('forward-pass-mount'),
          'Wind it all the way up.'
        ),
        trick('Toss and hand catch', 'トス＆ハンドキャッチ', {}, 'Catch the yo-yo with both hands.')
      ),
      kyu(
        5,
        trick(
          'Barrel rolls, off-string',
          'OS・バレルロール',
          near('barrel-rolls'),
          '3, rolling towards you only.'
        ),
        trick(
          'Outside somersault',
          'アウトサイド・サマーソルト',
          {},
          'Once or more forwards and once or more backwards.'
        ),
        trick('Toss and catch 1', 'トス＆キャッチ1', {}, 'Hands apart, twice or more.')
      ),
      kyu(
        4,
        trick(
          'Toss and catch 2',
          'トス＆キャッチ2',
          {},
          'With the string in a ring, twice or more, caught on the same string.'
        ),
        trick('Swoosh', 'スウォッシュ', {}, 'Twice or more.'),
        trick('String release', 'ストリングリリース', {}, 'Twice or more.')
      ),
      kyu(
        3,
        trick(
          'Recapture 1',
          'リキャプチャー1',
          {},
          'Catch it with your other hand and unwrap it by going round.'
        ),
        trick('Back burner', 'バックバーナー', {}, 'Twice or more.'),
        trick(
          'Over chicken whip',
          'オーバー・チキンウィップ',
          {},
          'It has to land on the right string.'
        )
      )
    ]
  ),
  style(
    '5a',
    '5A counterweight',
    '5A カウンターウエイトトリック',
    ['2021/07/kentei5a', '2021/07/kentei5a2'],
    [
      kyu(
        7,
        trick(
          'Sleeper, holding the weight',
          'ウエイトホールド・スリーパー',
          near('sleeper'),
          '5 seconds or more.'
        ),
        trick(
          'Side sleeper, holding the weight',
          'ウエイトホールド・サイドスリーパー',
          near('breakaway'),
          '5 seconds or more.'
        ),
        trick('Weight switch', 'ウエイトスイッチ', {}, 'Once there and back or more.')
      ),
      kyu(
        6,
        trick(
          'Swing the weight off the mount 1',
          'ウエイトスイング・アンマウント1',
          {},
          'From the bottom mount.'
        ),
        trick(
          'Swing the weight off the mount 2',
          'ウエイトスイング・アンマウント2',
          {},
          'From the Trapeze.'
        ),
        trick(
          'Atom mount, holding the weight',
          'ウエイトホールド・アトムマウント',
          near('split-bottom')
        )
      ),
      kyu(
        5,
        trick(
          'Trapeze switch',
          'トラピーズスイッチ',
          is('trapeze-switch'),
          'Once there and back or more, which is 3 mounts in all.'
        ),
        trick(
          '360',
          '360（スリーシックスティ）',
          is('three-sixty'),
          'One turn or more after the Trapeze.'
        ),
        trick('Weight swing to a double Trapeze', 'ウエイトスイング・ダブルトラピーズ')
      ),
      kyu(
        4,
        trick('Windmill', 'ウィンドミル', {}, '3 or more. No Trapeze needed.'),
        trick('Meltdown jump', 'メルトダウンジャンプ'),
        trick('360 to the bottom mount', '360・トゥ・ボトムマウント', near('three-sixty'))
      ),
      kyu(
        3,
        trick(
          'Swing under mount, repeated',
          'スイングアンダーマウント・リピート',
          {},
          '3 or more.'
        ),
        trick('One-handed weight swing to Trapeze', 'ワンハンド・ウエイトスイング・トラピーズ'),
        trick('Half bee sting', 'ハーフ・ビースティング')
      )
    ]
  )
];
