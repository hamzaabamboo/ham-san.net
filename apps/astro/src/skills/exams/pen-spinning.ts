import type { Exam, Grade, Task } from './types';

type Link = { skill?: string; near?: string };
const is = (skill: string): Link => ({ skill });
const near = (id: string): Link => ({ near: id });
const timed =
  (seconds: number, times: string) =>
  (name: string, ja: string, link: Link = {}, note?: string): Task => ({
    name,
    ja,
    ...link,
    note: [note, times].filter(Boolean).join(' '),
    kind: 'clock',
    seconds,
    run: [name],
    tries: 1
  });
const once = timed(30, 'Once within the time. Misses do not matter.');
const twice = timed(60, 'Twice in a row within the time.');
const grade = (id: string, name: string, en: string, fee: string, tasks: Task[]): Grade => ({
  id,
  name,
  en,
  fee,
  tasks
});

export const penSpinningExams: Exam[] = [
  {
    id: 'penspin',
    hobby: 'pen-spinning',
    kind: 'exam',
    name: 'Pen spinning test',
    ja: 'ペン回し検定',
    short: 'ペン回し検定',
    by: 'Japan Pen Spinning Association',
    read: '2026-12-29',
    sources: [
      { title: 'Rules and trick table', url: 'https://penspin.jp/kentei/' },
      { title: 'A video of each trick', url: 'https://penspin.jp/trick_video/' }
    ],
    rules: [
      'Tricks go in the order of the table, and all of them have to land. What you landed does not carry over to the next try.',
      'Start with Challenge 初級 or Basic 3級. After that no grade may be skipped.',
      'Each grade once a day. Whoever passes may go on to the next.',
      'Bring your own pens. You may change pens between tricks.',
      'Choose the starting fingers yourself unless the trick names a finger.',
      'Two grades above these, エキスパート2級 and 1級, are announced. Their tricks are not out yet.'
    ],
    take: {
      text: 'At events of the association. Its page announces a class in Kami-Nagaya (Kanagawa) on 16 January 2027, with reservation, and the West Japan tournament in Osaka on 6 March 2027. The first pass earns a card.',
      url: 'https://penspin.jp/kentei/'
    },
    grades: [
      grade('challenge-1', 'チャレンジ初級', 'Challenge, first', '¥100', [
        once('Charge', 'フェイクトソニック', is('charge')),
        once('Triangle pass', 'トライアングルパス', is('triangle-pass'))
      ]),
      grade('challenge-2', 'チャレンジ上級', 'Challenge, upper', '¥100', [
        once('ThumbAround', 'ノーマル', is('thumbaround')),
        once('Half IndexAround', '2-ハーフガンマン', near('indexaround-rev'))
      ]),
      grade('basic-3', 'ベーシック3級', 'Basic 3', '¥500', [
        once('Harmonic, 3 times', 'ハーモニック ×3', is('harmonic')),
        once('Sonic', 'ソニック', is('sonic')),
        once('Infinity, 3 times', 'インフィニティ ×3', is('infinity')),
        once('BackAround', 'バックアラウンド', is('backaround'))
      ]),
      grade('basic-2', 'ベーシック2級', 'Basic 2', '¥500', [
        once('Tornado', 'トルネード', is('fake-double')),
        once('Drummer', 'ドラマー', is('drummer')),
        once('Double charge, 3 times', 'ダブルチャージ ×3', is('double-charge')),
        once('Single axel', 'シングルアクセル', near('thumb-spin'))
      ]),
      grade('basic-1', 'ベーシック1級', 'Basic 1', '¥500', [
        once('Square', 'スクエア', is('square')),
        once('Shadow', 'シャドウ', is('shadow')),
        once('Around the ring finger, reverse', '4-ガンマンリバース', near('middlearound')),
        once('BackAround fall', 'バックアラウンドフォール', is('bakfall'))
      ]),
      grade('advance-3', 'アドバンス3級', 'Advance 3', '¥1,000', [
        once(
          'Harmonic around the ring finger, 3 times',
          '4-ハーモニカルガンマン ×3',
          near('middlearound')
        ),
        once('Cube', 'キューブ', is('cube-spread')),
        once(
          'Double charge on the ring finger, 3 times there and back',
          '4-ダブルチャージ ×3往復',
          near('double-charge')
        ),
        once('122 spread', '122スプレッド', is('spread-122'))
      ]),
      grade('advance-2', 'アドバンス2級', 'Advance 2', '¥1,000', [
        twice('NeoSA 233', 'NeoSA233', is('neosa-233')),
        twice(
          'Continuous palm spin, 3 times',
          'コンティニュアスパームスピン ×3',
          is('palmspin-fl')
        ),
        twice('PowerPass', 'パワーパス', is('powerpass')),
        twice('Hai Tua', 'hai tua', is('hai-tua'))
      ]),
      grade('advance-1', 'アドバンス1級', 'Advance 1', '¥1,000', [
        twice('NeoSA 255', 'NeoSA255', is('neosa-255')),
        twice(
          'Continuous spider spin, 3 times',
          'コンティニュアススパイダースピン ×3',
          near('spider-spin')
        ),
        twice('Storm', 'ストーム', is('storm')),
        twice('Pun Kan', 'pun kan', is('pun-kan'))
      ])
    ]
  }
];
