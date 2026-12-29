import type { Exam, Grade } from './types';

const JSA = 'https://www.shogi.or.jp/license';
const rated = (id: string, name: string, fee: string, en?: string, notes?: string[]): Grade => ({
  id,
  name,
  en,
  fee,
  notes,
  tasks: [
    {
      name: 'Be rated at this grade',
      ja: '棋力の認定',
      kind: 'judged',
      note: 'By one of the ways listed below. There is no list of tasks to tick off.'
    }
  ]
});

export const shogiExams: Exam[] = [
  {
    id: 'jsa',
    hobby: 'shogi',
    kind: 'rating',
    name: 'Japan Shogi Association',
    ja: '日本将棋連盟 免状・級位認定状',
    short: '将棋連盟',
    by: 'Japan Shogi Association',
    read: '2026-12-29',
    sources: [
      { title: 'Diplomas and fees', url: `${JSA}/` },
      { title: 'How to earn a grade', url: `${JSA}/howto.php` }
    ],
    rules: [
      'Somebody has to confirm your strength first. Then you may apply for the diploma.',
      'Ways named by the association: a professional or a certified instructor recommends you, the dojos in Tokyo and Osaka, membership in a branch, the course in 将棋世界 (初段 to 六段), problems in newspapers, problems in the NHK textbook or on the shogi channel (both up to 三段), 将棋ウォーズ, 将棋倶楽部24 and 81Dojo (5級 to 六段).',
      '段 diplomas are signed by hand by the president, the Meijin and the Ryuo. 級 certificates are printed.'
    ],
    take: {
      text: 'Choose one of the ways above. Then apply online, by post with the recommendation, or through the professional, branch or dojo that rated you.',
      url: `${JSA}/payment.php`
    },
    grades: [
      ...[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((number) =>
        rated(`${number}kyu`, `${number}級`, '¥4,400')
      ),
      rated('shodan', '初段', '¥33,000', 'first dan'),
      rated('nidan', '二段', '¥44,000', 'second dan'),
      rated('sandan', '三段', '¥55,000', 'third dan'),
      rated('yondan', '四段', '¥77,000', 'fourth dan'),
      rated('godan', '五段', '¥110,000, or ¥148,500 without the 四段 diploma', 'fifth dan'),
      rated('rokudan', '六段', '¥275,000, or ¥330,000 without the 五段 diploma', 'sixth dan')
    ]
  }
];
