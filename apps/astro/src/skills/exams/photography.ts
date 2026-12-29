import type { Exam, Grade } from './types';

const home = 'https://www.pm-kentei.com/';
const closure = `${home}pdf/closure_2025.pdf`;
const stopped = {
  text: 'Grades 3 through 1 stopped after the November 2026 examination. No restart is planned.',
  url: closure
};
const written = (id: string, name: string, en: string, questions: number, fee: number): Grade => ({
  id,
  name,
  en,
  closed: stopped,
  tasks: [
    {
      name: 'Written photography knowledge examination',
      kind: 'judged',
      note: `${questions} questions in 80 minutes. The published pass standard is around 70% correct, not a fixed 70% threshold.`
    }
  ],
  notes: [
    'Japanese mark-sheet test; direct entry to any of these four grades was permitted. These are knowledge qualifications.'
  ],
  fee: `2026 regular examination fee: ¥${fee.toLocaleString('en-US')}.`
});

export const photographyExams: Exam[] = [
  {
    id: 'photo-master',
    hobby: 'photography',
    name: 'Photo Master Certification',
    ja: 'フォトマスター検定',
    short: 'Photo Master',
    by: '公益財団法人 国際文化カレッジ（フォトマスター検定事務局）',
    kind: 'exam',
    read: '2026-12-29',
    sources: [
      { title: 'Current notices, including the final EX deadline', url: home },
      { title: 'Notice of suspension after the 2026 examination', url: closure },
      { title: '2026 examination outline', url: `${home}guide/index.html` },
      { title: 'Questions about the examination', url: `${home}question/` },
      { title: 'Photo Master EX requirements', url: `${home}license/expert.html` }
    ],
    rules: [
      'The four written grades are retained as historical qualifications; their closure is recorded on each grade.',
      'EX requires Grade 1. Its specialist and general routes have equal rank.',
      'Learning a sheet does not certify an examination result.'
    ],
    take: {
      text: 'Only the final EX round remains: existing Grade 1 holders must request the application pack from the office, send in the materials and pay by postal transfer at a post office, all by the end of February 2027. The current homepage overrides the older twice-yearly schedule.',
      url: home
    },
    grades: [
      written('3', '3級', 'Grade 3', 60, 4500),
      written('2', '2級', 'Grade 2', 60, 5700),
      written('pre-1', '準1級', 'Pre-Grade 1', 70, 6800),
      written('1', '1級', 'Grade 1', 80, 7600),
      {
        id: 'ex',
        after: '1',
        name: 'フォトマスターEX',
        en: 'Photo Master Expert',
        closed: {
          text: 'The last round ends in February 2027, and only holders of Grade 1 may enter.',
          url: home,
          from: '2027-03-01'
        },
        tasks: [
          {
            name: 'Documented photographic activity',
            kind: 'judged',
            note: 'Prove at least one: awards, exhibitions/publications, or teaching. Send copies; submissions are not returned.'
          },
          {
            name: 'Judged print portfolio',
            kind: 'judged',
            near: 'portfolio',
            note: 'Specialist: 5 A4 or quarter-cut glossy prints in one subject genre. General: 15 prints, 5 in each of 3 distinct subject genres. Technique categories do not qualify as subject genres.'
          },
          {
            name: 'Assigned-theme essay',
            kind: 'judged',
            note: '800 to 1,200 Japanese characters. Activity, prints and essay are assessed together.'
          }
        ],
        notes: [
          'Grade 1 required; EX closes after the end-of-February 2027 round. No later round is offered.',
          'Exporting a file does not satisfy the judged print portfolio.'
        ],
        fee: 'Specialist ¥10,000; general ¥15,000, including tax.'
      }
    ]
  }
];
