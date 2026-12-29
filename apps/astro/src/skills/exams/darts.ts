import type { Exam, Grade } from './types';

const flights: [string, number, string][] = [
  ['CC', 4, 'from 50.0 in 01 games and 1.70 in cricket'],
  ['B', 6, 'from 60.0 and 2.10'],
  ['BB', 8, 'from 70.0 and 2.50'],
  ['A', 10, 'from 80.0 and 2.90'],
  ['AA', 13, 'from 95.0 and 3.50'],
  ['SA', 16, 'from 116.0 and 4.25']
];

/** The three parts of the practical test of JAPAN. */
const japan = (
  id: string,
  name: string,
  en: string,
  shootOut: number,
  start: 501 | 701,
  rounds: number,
  bull: string,
  stats: number,
  marks: number
): Grade => ({
  id,
  name,
  en,
  tasks: [
    {
      name: 'SHOOT OUT',
      kind: 'score',
      score: shootOut,
      unit: 'points',
      skill: 'shoot-out',
      note: 'Once. When this is passed, the rest may follow on another day within a year.'
    },
    {
      name: `${start} in ${rounds} rounds`,
      ja: `${start}`,
      kind: 'score',
      score: rounds + 1,
      unit: 'rounds',
      less: true,
      near: 'master-out',
      note: `Twice. Any first dart, master out, ${bull}.`
    },
    {
      name: 'Cricket count-up',
      ja: 'CRICKET COUNT UP',
      kind: 'score',
      score: stats,
      unit: 'marks a round',
      near: 'cricket-count-up',
      note: `Twice. That is ${marks} marks in 8 rounds.`
    }
  ]
});

export const dartsExams: Exam[] = [
  {
    id: 'dartslive',
    hobby: 'darts',
    kind: 'rating',
    name: 'DARTSLIVE flights',
    ja: 'フライト',
    short: 'Flight',
    by: 'DARTSLIVE',
    read: '2026-12-29',
    sources: [{ title: 'Rating table', url: 'https://www.dartslive.com/us/guide/rating/' }],
    rules: [
      'No exam: the machine works out your rating from your 01 games and standard cricket.',
      'Ratings go from 1 to 18. Flights group them, from C to SA.'
    ],
    take: {
      text: 'Play with a DARTSLIVE card or the app. The rating shows after 10 games against an opponent.',
      url: 'https://www.dartslive.com/us/guide/rating/'
    },
    grades: flights.map(([name, rating, stats]) => ({
      id: name.toLowerCase(),
      name,
      tasks: [
        {
          name: `Rating ${rating}`,
          kind: 'score',
          score: rating,
          unit: 'rating',
          note: `The stats ${stats}.`,
          from: ['rating-4', 'flight-aa', 'flight-sa']
        }
      ]
    }))
  },
  {
    id: 'japan-pro',
    hobby: 'darts',
    kind: 'exam',
    name: 'Professional test, JAPAN',
    ja: 'JAPAN プロテスト',
    short: 'JAPAN プロ',
    by: 'Soft Darts Professional Tour JAPAN',
    read: '2026-12-30',
    sources: [
      { title: 'Licence and test', url: 'https://japanprodarts.jp/license/' },
      {
        title: 'DARTSLIVE: how to get the licence',
        url: 'https://www.dartslive.com/jp/news/126821/'
      }
    ],
    rules: [
      'The practical test comes first. SHOOT OUT is thrown before the other two, whose order is free.',
      'A passed SHOOT OUT is valid for one year.',
      'Then a written test on the rules, online: 45 of 50 right. You may repeat it.',
      'You have to be 16 on the day of the practical test. Under age, your parents have to agree in writing.'
    ],
    take: {
      text: 'In shops that hold the test, on a DARTSLIVE machine. The site lists shops and days. The licence costs ¥30,000 a year from the age of 20, and nothing below that.',
      url: 'https://japanprodarts.jp/license/'
    },
    grades: [
      japan(
        'ladies',
        'JAPAN LADIES',
        'Women only',
        4500,
        501,
        6,
        'the whole bull counts 50',
        3.5,
        28
      ),
      japan('japan', 'JAPAN', 'Open to all', 5500, 701, 7, 'the outer bull counts 25', 5.1, 41)
    ]
  },
  {
    id: 'perfect-pro',
    hobby: 'darts',
    kind: 'exam',
    name: 'Professional test, PERFECT',
    ja: 'PERFECT プロテスト',
    short: 'PERFECT プロ',
    by: 'PERFECT',
    read: '2026-12-30',
    sources: [{ title: 'Outline of the test', url: 'https://www.prodarts.jp/protest/' }],
    rules: [
      'A written test on the basics of darts: 70 of 100 points in at most 90 minutes.',
      'The practical test is 501. You get five legs, and one of them within 24 darts is enough.',
      'You have to be 17 on the day. Pupils of a high school may take the test, but not play on the tour.',
      'You need a registered address in Japan, or a main sponsor who recommends you.'
    ],
    take: {
      text: 'In 2027 in Tokyo (16 January), Sendai (17 January), Osaka (24 January), Fukuoka (30 January), Okinawa (7 February), Sapporo (21 February) and Shizuoka (28 February). ¥10,000, or ¥5,000 to repeat one half.',
      url: 'https://www.prodarts.jp/protest/'
    },
    grades: [
      {
        id: 'women',
        name: '女子',
        en: 'Women',
        tasks: [
          {
            name: '501 in 24 darts, master out',
            ja: '501 マスターアウト',
            kind: 'tries',
            need: 1,
            tries: 5,
            near: 'master-out',
            note: 'The whole bull counts 50.'
          }
        ]
      },
      {
        id: 'men',
        name: '男子',
        en: 'Men',
        tasks: [
          {
            name: '501 in 24 darts, double out',
            ja: '501 ダブルアウト',
            kind: 'tries',
            need: 1,
            tries: 5,
            near: 'leg-501',
            note: 'The outer bull counts 25, the inner bull 50.'
          }
        ]
      }
    ]
  }
];
