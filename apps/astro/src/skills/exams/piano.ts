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

export const pianoExams = [yamahaConcert];
