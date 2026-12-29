import type { Exam, Grade } from './types';

const under = (name: string, seconds: number, sides: 'one' | 'all'): Grade => ({
  id: name,
  name,
  tasks: [
    sides === 'all'
      ? {
          name: 'Solve the whole cube',
          ja: '6面完成',
          kind: 'score',
          score: seconds,
          unit: 'seconds',
          less: true,
          from: ['timing', 'twist-corners']
        }
      : {
          name: 'Solve one side',
          ja: '1面完成',
          kind: 'score',
          score: seconds,
          unit: 'seconds',
          less: true,
          note: 'Any colour. The rows around it do not have to match.'
        }
  ]
});
const steps = [600, 120, 60, 45, 30, 25, 20, 15, 10];

export const cubeExams: Exam[] = [
  {
    id: 'scj',
    hobby: 'cube',
    kind: 'exam',
    name: 'Speedcubing grades',
    ja: 'スピードキュービング段級位',
    short: 'SCJ',
    by: 'Speedcubing Japan',
    read: '2026-12-29',
    sources: [
      {
        title: 'The grades, with the table and the rules as PDF files',
        url: 'https://speedcubing.or.jp/?page_id=45'
      },
      {
        title: 'Table, version 2.0 of 1 February 2024',
        url: 'https://speedcubing.or.jp/wp-content/uploads/2025/09/段級位基準_ver2.0.pdf'
      },
      { title: 'Grading days in 2026', url: 'https://speedcubing.or.jp/?p=714' }
    ],
    rules: [
      'One attempt a day for each person. The next day you may enter again.',
      '級 is for one side, 段 for the whole cube. Say which of the two before you start.',
      'Bring your own 3x3x3 or use one of theirs.',
      'No certificate over 10 minutes.',
      'Whoever holds the day sets how to enter and what it costs.'
    ],
    take: {
      text: 'At grading days (段級位認定会) of Speedcubing Japan, several times a year, often together with a cube meeting. Each notice names place and entry fee.',
      url: 'https://speedcubing.or.jp/'
    },
    grades: [
      ...steps.map((seconds, index) => under(`${9 - index}級`, seconds, 'one')),
      ...steps.map((seconds, index) =>
        under(`${['初', '二', '三', '四', '五', '六', '七', '八', '九'][index]}段`, seconds, 'all')
      )
    ]
  }
];
