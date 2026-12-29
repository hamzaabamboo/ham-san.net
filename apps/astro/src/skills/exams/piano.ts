import type { Exam, Grade, Task } from './types';

const base = 'https://jp.yamaha.com/musical-instruments/pianos/explore/piano-concert-grade/';
const fee = (yen: number) =>
  `¥${yen.toLocaleString('en-US')} including tax; a venue charge may be added`;
const piece = (name: string, ja: string, note: string, near = 'dynamics'): Task => ({
  name,
  ja,
  note,
  near,
  kind: 'judged'
});

const concert = (
  id: string,
  name: string,
  en: string,
  seconds: number,
  yen: number,
  advanced = false,
  differentComposer = false
): Grade => ({
  id,
  name,
  en,
  fee: fee(yen),
  tasks: [
    piece(
      advanced ? 'At least 1 prescribed piece' : '1 prescribed piece',
      '課題曲',
      'Choose from the current official list for this grade.'
    ),
    piece(
      advanced ? 'At least 1 own-choice piece' : '1 own-choice piece',
      '自由曲',
      differentComposer
        ? 'Use a composer other than the prescribed selection; follow the repertoire rules.'
        : 'Choose a suitable published piano work under the repertoire rules.'
    )
  ],
  notes: [
    `Combined programme: ${advanced ? 'at least ' : ''}2 pieces within ${seconds} seconds, including the gap between pieces.`,
    advanced
      ? 'Play from memory. Overall grade B or higher is required.'
      : 'Both pieces require B or higher. Memorisation is optional.'
  ]
});

const composers =
  'Mendelssohn, Schumann, Chopin, Liszt, Brahms, Grieg, Tchaikovsky or Rachmaninoff';
const diploma = (number: 1 | 2, pieces: number, min: number, max: number, yen: number): Grade => ({
  id: `diploma-${number}`,
  name: `ディプロマ${number}`,
  en: `Diploma ${number}`,
  fee: fee(yen),
  tasks: [
    piece(
      `A programme of at least ${pieces} pieces`,
      '演奏プログラム',
      `Include exactly one work by one composer from this group: ${composers}. All other composers must be outside the group.`,
      'melody-balance'
    )
  ],
  notes: [
    `Programme duration: ${min} to ${max} seconds, including gaps. Follow the submitted order; play entirely from memory.`,
    'Use different composers for every work and a variety of periods and styles. Technical drills and elementary teaching pieces are excluded.',
    'Technique, expression and overall judgement must each receive S or SS.',
    'A sonata movement or suite selection counts as one work. Bach Well-Tempered Clavier requires both prelude and fugue as one work. No variation-set excerpts.',
    ...(number === 2
      ? [
          'Requires Diploma 1 or Advanced 3. Any spoken introduction, restart or offstage break counts towards 1800 seconds; actual playing must reach 1200 seconds.'
        ]
      : [])
  ]
});

const yamahaConcert: Exam = {
  id: 'yamaha-concert',
  hobby: 'piano',
  name: 'Yamaha Piano Concert Grade',
  ja: 'ヤマハピアノコンサートグレード',
  short: 'Yamaha Concert',
  by: 'Yamaha Music Japan; advisers certified by Yamaha Music Foundation',
  kind: 'exam',
  read: '2026-12-29',
  sources: [
    { title: 'Grades, programme counts and time limits', url: `${base}exam/` },
    { title: 'Application, fees and assessment', url: `${base}guidelines/` },
    { title: 'Repertoire and performance rules', url: `${base}provision/` }
  ],
  rules: [
    'Two certified advisers assess the live performance. Related sheets are preparation only; they do not satisfy a repertoire task.',
    'Use a prescribed list valid on the examination date. The list linked at review is valid from April 2024 through March 2027.',
    'Timing includes gaps between pieces but excludes entrance and exit. Going over the upper limit can cause failure.',
    'Follow submitted repertoire and order. Repeats are optional within the time limit; cuts must follow the published exceptions.',
    'Where a prescribed edition is specified, use it. Own arrangements and compositions are allowed only in the grades and conditions stated in the repertoire rules.',
    'For own-choice works, mechanical exercises and drills are unsuitable; artistic studies may be accepted. Check the detailed excerpt and arrangement rules before entering.'
  ],
  take: {
    text: 'Apply with the form and fee at a participating Yamaha dealer. Introductory through Upper Intermediate entries close one month before the event; Advanced and Diploma use announced application windows. Confirm the venue charge and schedule with that dealer.',
    url: `${base}guidelines/`
  },
  grades: [
    concert('intro-1', '入門1', 'Introductory 1', 120, 6600),
    concert('intro-2', '入門2', 'Introductory 2', 120, 6600),
    concert('intro-3', '入門3', 'Introductory 3', 120, 6600),
    concert('elementary-1', '初級1', 'Elementary 1', 180, 8800),
    concert('elementary-2', '初級2', 'Elementary 2', 180, 8800),
    concert('elementary-3', '初級3', 'Elementary 3', 180, 8800),
    concert('elementary-4', '初級4', 'Elementary 4', 180, 8800),
    concert('intermediate-1', '中級1', 'Intermediate 1', 240, 9900),
    concert('intermediate-2', '中級2', 'Intermediate 2', 240, 9900),
    concert('intermediate-3', '中級3', 'Intermediate 3', 240, 9900),
    concert('intermediate-4', '中級4', 'Intermediate 4', 240, 9900),
    concert('upper-intermediate-1', '中上級1', 'Upper Intermediate 1', 360, 12100, false, true),
    concert('upper-intermediate-2', '中上級2', 'Upper Intermediate 2', 360, 12100, false, true),
    concert('upper-intermediate-3', '中上級3', 'Upper Intermediate 3', 480, 14300, false, true),
    concert('upper-intermediate-4', '中上級4', 'Upper Intermediate 4', 480, 14300, false, true),
    concert('advanced-1', '上級1', 'Advanced 1', 600, 18700, true, true),
    concert('advanced-2', '上級2', 'Advanced 2', 600, 19800, true, true),
    concert('advanced-3', '上級3', 'Advanced 3', 720, 20900, true, true),
    diploma(1, 2, 720, 1200, 27500),
    diploma(2, 3, 1200, 1800, 38500)
  ]
};

const part = (name: string, ja: string, near: string, note: string): Task => ({
  name,
  ja,
  near,
  note,
  kind: 'judged'
});
/** The scales asked for and the fee in dollars, grade by grade. */
const abrsmGrades: [name: string, scales: string, dollars: number][] = [
  ['Initial Grade', 'C major and D minor over one octave, hands separately.', 182],
  [
    'Grade 1',
    'C major over one octave with both hands. G and F major, A and D minor over two octaves, hands separately.',
    202
  ],
  [
    'Grade 2',
    'G and F major, A and D minor over two octaves with both hands. D and A major, E and G minor separately. A chromatic scale.',
    255
  ],
  [
    'Grade 3',
    'D and A major, E and G minor with both hands. B flat and E flat major, B and C minor separately. Arpeggios with both hands.',
    265
  ],
  [
    'Grade 4',
    'B flat and E flat major, B and C minor with both hands. B, F sharp and A flat major, F sharp and F minor separately.',
    312
  ],
  [
    'Grade 5',
    'Five major and five minor keys over two octaves with both hands. Staccato scales. A diminished seventh.',
    324
  ],
  [
    'Grade 6',
    'Four major and four minor keys over four octaves, legato or staccato. Dominant and diminished sevenths.',
    398
  ],
  ['Grade 7', 'The same over four octaves in other keys, also a third apart and in thirds.', 460],
  [
    'Grade 8',
    'The same over four octaves in other keys, also a sixth apart, in thirds, in sixths and in whole tones.',
    523
  ]
];
const abrsm: Exam = {
  id: 'abrsm',
  hobby: 'piano',
  name: 'ABRSM Piano, Practical Grades',
  ja: '英国王立音楽検定 ピアノ',
  short: 'ABRSM',
  by: 'Associated Board of the Royal Schools of Music',
  kind: 'exam',
  read: '2026-12-30',
  sources: [
    {
      title: 'Syllabus 2027 and 2028 (PDF)',
      url: 'https://www.abrsm.org/sites/default/files/2026-06/Piano%20Practical%20Grades%20Qualification%20Specification%202027%20&%202028.pdf'
    },
    {
      title: 'Japan: dates, places and fees',
      url: 'https://www.kakehashi-foundation.jp/abrsm/schedule/'
    },
    { title: 'Japan: the practical exam', url: 'https://www.kakehashi-foundation.jp/abrsm/level/' }
  ],
  rules: [
    '100 of 150 marks are a pass, 120 a merit, 130 a distinction. You need not pass every part.',
    'Each piece counts 30 marks, the scales 21, the sight-reading 21, the aural tests 18.',
    'You may enter any grade without the ones below. Grade 6 and up need Grade 5 in music theory or an accepted alternative.',
    'In 2027 you may still play the pieces of the 2025 and 2026 syllabus, but not mix the two.',
    'Performance Grades are the other way: four pieces on one uncut video, no scales, no sight-reading, no aural tests.'
  ],
  take: {
    text: 'In Japan through the Kakehashi Foundation, before an examiner in Tokyo, Nagoya, Kobe or Tokushima (places of 2026). The next exams are in June 2027, with entry from 9 to 23 March. An interpreter can be booked. Performance Grades are open at any time.',
    url: 'https://www.kakehashi-foundation.jp/abrsm/schedule/'
  },
  grades: abrsmGrades.map(([name, scales, dollars], index) => ({
    id: index ? `grade-${index}` : 'initial',
    name,
    fee: `$${dollars}`,
    tasks: [
      part(
        'Three pieces',
        '課題曲3曲',
        'learn-a-piece',
        'One from each of the lists A, B and C of this grade.'
      ),
      part('Scales and arpeggios', 'スケール・アルペジオ', 'two-octave-scales', scales),
      part(
        'Sight-reading',
        '初見',
        'sight-reading',
        'A short piece you have never seen. Half a minute to look and try, then play.'
      ),
      part(
        'Aural tests',
        '聴音',
        index > 3 ? 'chords-by-ear' : 'aural-test',
        index > 3
          ? 'Sing or play back a melody, sing from the page, name cadences or keys as the grades rise, describe a piece.'
          : 'Clap, sing back, find a change and describe what you heard.'
      )
    ],
    ...(index > 5
      ? { notes: ['Grade 5 in music theory, or an accepted alternative, comes first.'] }
      : {})
  }))
};

export const pianoExams = [yamahaConcert, abrsm];
