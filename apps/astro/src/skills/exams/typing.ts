import type { Exam, Grade } from './types';

const names = ['6級', '5級', '4級', '3級', '準2級', '2級', '準1級', '1級', '初段', '特段'];
const ladder = (steps: number[], unit: string, name: string, ja: string, from: string[]): Grade[] =>
  steps.map((score, index) => ({
    id: names[index],
    name: names[index],
    tasks: [{ name, ja, kind: 'score', score, unit, minutes: 10, from }]
  }));
const nikken = {
  hobby: 'typing',
  kind: 'exam',
  by: 'Japan Data Processing Certification Association',
  read: '2026-12-29',
  take: {
    text: 'Four times a year at schools that hold it, online or with an app. The next one is on 28 February 2027. ¥1,500.',
    url: 'https://www.goukaku.ne.jp/'
  }
} as const;

export const typingExams: Exam[] = [
  {
    ...nikken,
    id: 'nikken-en',
    name: 'Typing speed test, English',
    ja: '文章入力スピード認定試験 英語',
    short: '日検 英語',
    sources: [
      { title: 'Grades and scoring', url: 'https://www.goukaku.ne.jp/test_pcspeed_eg.html' }
    ],
    rules: [
      'Copy a text for 10 minutes, straight through.',
      'Net keystrokes are all keystrokes minus 2 for every mistake.',
      'Every grade has the same text. The result decides the grade.'
    ],
    grades: ladder(
      [100, 200, 500, 700, 900, 1200, 1600, 2000, 3000, 4000],
      'net keystrokes',
      'Copy an English text',
      '英文入力',
      ['speed-2kyu', 'speed-1kyu', 'speed-shodan', 'speed-tokudan']
    )
  },
  {
    ...nikken,
    id: 'nikken-ja',
    name: 'Typing speed test, Japanese',
    ja: '文章入力スピード認定試験 日本語',
    short: '日検 日本語',
    sources: [{ title: 'Grades and scoring', url: 'https://www.goukaku.ne.jp/test_pcspeed.html' }],
    rules: [
      'Copy a text for 10 minutes, straight through, with kanji.',
      'Net characters are what counts after mistakes are taken off.',
      'Every grade has the same text. The result decides the grade.'
    ],
    grades: ladder(
      [50, 100, 250, 350, 450, 600, 800, 1000, 1500, 2000],
      'net characters',
      'Copy a Japanese text',
      '日本語入力',
      ['nikken-jp']
    )
  },
  {
    id: 'keytouch',
    hobby: 'typing',
    kind: 'exam',
    name: 'Key Touch 2000',
    ja: 'キータッチ2000テスト',
    short: 'キータッチ2000',
    by: 'Japan Chamber of Commerce and Industry',
    read: '2026-12-29',
    sources: [{ title: 'The test', url: 'https://www.kentei.ne.jp/keytouch' }],
    rules: [
      'Type the characters shown for 10 minutes. The cursor waits until the key is right.',
      'There is no pass or fail: the certificate states your number of characters.',
      'All 2,000 characters within the time earn the Gold Holder certificate, which is digital.'
    ],
    take: {
      text: 'At a net test centre of the chamber, on dates the centre sets. ¥2,200.',
      url: 'https://www.kentei.ne.jp/keytouch'
    },
    grades: [
      {
        id: 'gold',
        name: 'ゴールドホルダー',
        en: 'Gold Holder',
        tasks: [
          {
            name: 'All 2,000 characters',
            ja: '2,000字',
            kind: 'score',
            score: 2000,
            unit: 'characters',
            minutes: 10,
            from: ['keytouch']
          }
        ]
      }
    ]
  }
];
