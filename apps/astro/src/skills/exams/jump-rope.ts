import type { Exam, Grade } from './types';

const classes: [id: string, name: string, en: string, rows: string[]][] = [
  [
    'start',
    'かけだし',
    'Starter',
    ['O O O O O O O O', 'O C O C O C O C', 'O O O O C C C C', 'S C S C S O S O', 'S C S O S C S O']
  ],
  [
    'basic',
    '初級',
    'Beginner',
    [
      'O O O OO O O O OO',
      'O O O OC O O O OC',
      'O O O CO O O O CO',
      'O O O CC O O O CC',
      'O O O SC O O O SO',
      'O O O OO O O O SO',
      'O O O OO O O O SC',
      'O O O CC O O O OO',
      'O O O OC O O O CO',
      'O O O CC O O O CO'
    ]
  ],
  [
    'middle',
    '中級',
    'Intermediate',
    [
      'S C S O SC SO SC SO',
      'S Toad O O O O OO CC',
      'Crougar S S O O O OC CO',
      'O AS O O S S SC CO',
      'O CL O O S S SC OC',
      'O TS O O S S SO CC',
      'S EB S O O O CO OC',
      'S C S O SC SO OO C',
      'S EB O O O C CO CC',
      'O OO O OC O CO O CC'
    ]
  ],
  [
    'upper',
    '上級',
    'Advanced',
    [
      'O AS O CL O SC SO OO',
      'O AS O TS O OO OC CO',
      'SC SO SSO SSC S S Toad O',
      'SC SO SCC SOO O O TS O',
      'O O SCC SOO O O SSO SSC',
      'O AS O CL O TS SCC SOO',
      'OO OC CC CO O O O OOO',
      'O O SC SO OO OC CC CO',
      'SC SO SCO SOC S S OO SSO',
      'S Toad Crougar C O SCC SOO SSO'
    ]
  ]
];
const letters =
  'O is a basic jump, C a cross, S a side swing. Two letters are one double under, three a triple.';

const grades: Grade[] = classes.flatMap(([id, name, en, rows]) =>
  rows.map((row, index) => {
    const number = rows.length - index;
    return {
      id: `${id}-${number}`,
      name: `${name}${number}級`,
      en: `${en} ${number}`,
      tasks: [
        {
          name: 'Eight in a row',
          ja: '8拍の連続',
          kind: 'run' as const,
          run: row.split(' '),
          note: letters
        }
      ]
    };
  })
);

export const jumpRopeExams: Exam[] = [
  {
    id: 'nawatobi',
    hobby: 'jump-rope',
    kind: 'exam',
    name: 'Rope skipping skill test',
    ja: 'なわとび実力検定',
    short: 'なわとび検定',
    by: 'Japan Nawatobi Academy',
    read: '2026-12-29',
    sources: [
      {
        title: 'Table of all grades, with a video of each',
        url: 'https://nawatobi-academy.com/wp-content/uploads/2020/05/52ed266db440f1a6068a46be6ccd7c89.pdf'
      }
    ],
    rules: [
      'Every grade is one row of eight jumps, in the order printed.',
      letters,
      'AS, CL, TS, EB, Toad and Crougar are the crosses with their own sheets here.',
      'The table names no number of tries.',
      'The table names a further test for athletes, but its page is gone.'
    ],
    take: {
      text: 'The table is public and each grade has a model video. It does not say where the test is taken, so ask the academy.',
      url: 'https://nawatobi-academy.com/'
    },
    grades
  }
];
