import type { Exam } from './types';

const flights: [string, number, string][] = [
  ['CC', 4, 'from 50.0 in 01 games and 1.70 in cricket'],
  ['B', 6, 'from 60.0 and 2.10'],
  ['BB', 8, 'from 70.0 and 2.50'],
  ['A', 10, 'from 80.0 and 2.90'],
  ['AA', 13, 'from 95.0 and 3.50'],
  ['SA', 16, 'from 116.0 and 4.25']
];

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
      text: 'Play with a DARTSLIVE card or the app. The rating shows once there are enough games.',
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
  }
];
