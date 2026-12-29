import type { Exam, Grade, Task } from './types';

type Link = { skill?: string; near?: string };
const is = (skill: string): Link => ({ skill });
const near = (id: string): Link => ({ near: id });
/** The whole exam allows five misses, so each trick alone could be tried as often. */
const TRIES = 5;
const run = (name: string, ja: string, catches: number, link: Link, note?: string): Task => ({
  name,
  ja,
  ...link,
  note,
  kind: 'count',
  count: catches,
  unit: 'catches',
  tries: TRIES
});
const trick = (name: string, ja: string, link: Link = {}, note?: string): Task => ({
  name,
  ja,
  ...link,
  note,
  kind: 'tries',
  need: 1,
  tries: TRIES
});
const both = 'Once to each side.';
/** The two required tricks, then the ones to choose from. */
const kyu = (number: number, required: Task[], options: Task[]): Grade => ({
  id: `${number}kyu`,
  name: `${number}級`,
  tasks: [...required, ...options.map((task) => ({ ...task, option: true as const }))],
  choose: 2,
  misses: 5,
  minutes: 5
});

export const jugglingExams: Exam[] = [
  {
    id: 'jja',
    hobby: 'juggling',
    kind: 'exam',
    name: 'Juggling test',
    ja: 'ジャグリング検定',
    short: 'JJA',
    by: 'Japan Juggling Association',
    read: '2026-12-29',
    sources: [
      { title: 'Trick table', url: 'https://juggling.jp/certification/table_2020.pdf' },
      { title: 'Pass conditions', url: 'https://juggling.jp/certification/criteria_2020.pdf' },
      { title: 'Online test', url: 'https://juggling.jp/certification/online_2022.pdf' }
    ],
    rules: [
      'Two required tricks and two you choose from the list, in any order.',
      'The exam ends with the fifth miss, in 10級 with the third. Throwing again counts as a miss.',
      'Five minutes in all, as a rule.',
      'Take any grade you like. The one below is not needed.',
      'Balls or bean bags only, and you bring your own.',
      'In a single trick, juggle before and after it: 6 catches with three balls, 8 with four.',
      'Online there is no second try after a miss.',
      'The two official papers differ in a few numbers. Those tricks name both.'
    ],
    take: {
      text: 'Online with one uncut video, ¥1,500. You pay only when you pass. The association has also held it at its yearly Japan Juggling Festival. Ask before you go.',
      url: 'https://juggling.jp/certification/'
    },
    grades: [
      {
        id: '10kyu',
        name: '10級',
        tasks: [{ ...run('Cascade', 'カスケード', 10, is('cascade')), tries: 3 } as Task],
        misses: 3,
        minutes: 5
      },
      kyu(
        9,
        [
          run('Cascade', 'カスケード', 30, is('cascade')),
          trick('Two in one hand', '2イン1ハンド', is('two-in-one'), '10 catches with each hand.')
        ],
        [
          trick('Over the top', 'オーバー・ザ・トップ', is('over-the-top'), both),
          trick('Under the arm', 'アンダー・ジ・アーム', is('under-the-arm'), both),
          trick(
            'One high throw',
            '1アップ',
            is('one-up'),
            `Twice as high as your cascade. ${both}`
          ),
          trick(
            'Cascade with a turn',
            'カスケード回転',
            is('slow-turn'),
            'Turn once on the spot while juggling, over 6 catches or more.'
          )
        ]
      ),
      kyu(
        8,
        [
          run('Cascade', 'カスケード', 50, is('cascade')),
          trick(
            'Half shower',
            'ハーフシャワー',
            is('half-shower'),
            '10 catches to each side in the table, 5 rounds in the conditions.'
          )
        ],
        [
          trick('Under the leg', 'アンダー・ザ・レッグ', is('under-the-leg'), both),
          trick('423', '423', is('423'), '4 rounds, 8 catches.'),
          trick(
            'Kick-up start',
            'キックアップスタート',
            is('kick-up'),
            `Kick the ball up from your foot into a cascade. ${both}`
          ),
          run('Claw catch', 'クローキャッチ', 10, is('claw'), 'Back of the hand up, all the time.')
        ]
      ),
      kyu(
        7,
        [
          run('Cascade', 'カスケード', 100, is('cascade')),
          trick(
            'All release start',
            'オールリリーススタート',
            is('all-release'),
            'Throw all three from one hand and go into the cascade.'
          )
        ],
        [
          run('Juggler’s Tennis', 'ジャグラーズテニス', 12, is('tennis')),
          trick('Behind the back', 'ビハインド・ザ・バック', is('behind-the-back'), both),
          trick('One up, two up', '1アップ2アップ', is('columns'), '5 rounds.'),
          trick(
            'Flash with a clap',
            'フラッシュ1クラップ',
            is('flash-clap'),
            `Throw all three and clap once. ${both}`
          )
        ]
      ),
      kyu(
        6,
        [
          run('Four-ball fountain', 'ファウンテン', 10, is('fountain')),
          trick('Box', 'ボックス', is('box'), '4 rounds, 16 catches.')
        ],
        [
          run('Reverse cascade', 'リバースカスケード', 20, is('reverse-cascade')),
          run('Windmill', 'ウィンドミル', 10, is('windmill')),
          trick('Half turn under one high throw', '1アップハーフターン', near('pirouette')),
          trick(
            'Body bounce',
            'ボディーバウンス',
            is('body-bounce'),
            'Back of the hand, elbow, arm, in this order, once each.'
          )
        ]
      ),
      kyu(
        5,
        [
          run('Four-ball fountain', 'ファウンテン', 30, is('fountain')),
          run('Shower', 'シャワー', 20, is('shower'))
        ],
        [
          run(
            'Mills mess',
            'ミルズメス',
            18,
            is('mills-mess'),
            '18 catches in the table, 5 rounds in the conditions.'
          ),
          trick('441', '441', is('441'), '6 rounds, 18 catches.'),
          trick(
            'Neck catch',
            'ネックキャッチ',
            is('neck-catch'),
            'Out of a cascade. Hold it 3 seconds.'
          ),
          run('Shower the other way', '逆方向シャワー', 20, near('shower'))
        ]
      ),
      kyu(
        4,
        [
          run('Four-ball fountain', 'ファウンテン', 50, is('fountain')),
          trick(
            'Full turn under one high throw',
            '1アップピルエット',
            is('pirouette'),
            'Throw with one hand and catch with the other.'
          )
        ],
        [
          run(
            'Sync fountain',
            'シンクロファウンテン',
            30,
            is('sync-fountain'),
            'With four balls as in the table. The conditions say three.'
          ),
          run(
            'Overhead cascade',
            'オーバーヘッドカスケード',
            20,
            is('overheads'),
            'Elbows at shoulder height or above.'
          ),
          trick('531', '531', is('531'), '4 rounds, 12 catches.'),
          trick(
            'Behind catch',
            'ビハインドキャッチ',
            near('behind-the-back'),
            `Over the shoulder, caught behind your back. ${both}`
          )
        ]
      ),
      kyu(
        3,
        [
          run('Four-ball fountain', 'ファウンテン', 100, is('fountain')),
          trick(
            '53 with four balls',
            '53',
            is('four-half-shower'),
            '10 rounds, with clearly different heights.'
          )
        ],
        [
          run(
            'Four-ball half shower',
            'ハーフシャワー',
            20,
            is('four-half-shower'),
            '20 catches in the table, 5 rounds in the conditions.'
          ),
          run('Penguin', 'ペンギン', 6, is('penguin'), 'Elbows out, palms turned backwards.'),
          trick(
            'Half turn under three high throws',
            '3アップハーフターン',
            near('flash-pirouette')
          ),
          run(
            'Fountain variation',
            '変形ファウンテン',
            20,
            near('fountain'),
            'Any four-ball fountain in another shape.'
          )
        ]
      ),
      kyu(
        2,
        [
          run('Five-ball cascade', 'カスケード', 30, is('five-cascade')),
          trick(
            'Multiplex cascade',
            'マルチプレックスカスケード',
            is('multiplex-cascade'),
            '10 rounds with five balls.'
          )
        ],
        [
          run('Four-ball shower', 'シャワー', 30, is('four-shower')),
          trick('Behind the neck', 'ビハインド・ザ・ネック', is('behind-the-neck'), both),
          trick('534', '534', is('534'), '6 rounds in the table, 5 in the conditions.'),
          run('Carry', 'キャリー', 10, {})
        ]
      ),
      kyu(
        1,
        [
          run('Five-ball cascade', 'カスケード', 100, is('five-cascade')),
          run('Backcrosses', 'バッククロス', 10, is('backcrosses'))
        ],
        [
          trick(
            'High-low shower',
            'ハイローシャワー',
            is('high-low-shower'),
            '3 rounds with four balls.'
          ),
          trick('(6x,4)(4,6x)', '(6x,4)(4,6x)', {}, '6 rounds with five balls, 24 catches.'),
          trick('Full turn under three high throws', '3アップピルエット', is('flash-pirouette')),
          trick(
            'Three in one hand',
            '3イン1ハンド',
            is('three-in-one'),
            '10 catches with each hand.'
          )
        ]
      )
    ]
  }
];
