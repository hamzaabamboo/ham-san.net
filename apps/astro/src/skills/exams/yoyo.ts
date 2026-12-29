import type { Exam, Grade, Task } from './types';
import { yoyoKentei } from './yoyo-kentei';

const JYYF = 'https://www.jyyf.org/trick-test';
const trick = (
  name: string,
  ja: string,
  link: { skill?: string; near?: string } = {},
  note?: string
): Task => ({ name, ja, ...link, note, kind: 'tries', need: 1, tries: 3 });
const is = (skill: string) => ({ skill });
const near = (id: string) => ({ near: id });
const common = {
  hobby: 'yoyo',
  kind: 'exam',
  by: 'Japan Yo-Yo Federation',
  read: '2026-12-29',
  take: {
    text: 'This test is no longer held. Take the yo-yo grades (ヨーヨー検定) instead.',
    url: 'https://www.jyyf.org/kentei'
  },
  closed: {
    text: 'The federation replaced this test with the yo-yo grades (ヨーヨー検定) in 2021. Its tables stay here to look up tricks.',
    url: 'https://www.jyyf.org/kentei'
  }
} as const;
const rules = [
  'Three tries for each trick on one day, in any order you like.',
  'Start with the string wound up. Catch with one hand, wound the right way for the next throw.',
  'A catch with 12 cm or more of loose string counts as a miss.',
  'No practising a trick during its test. You may change yo-yos between tricks.'
];
const set = (number: number, tasks: Task[], notes: string[]): Grade => ({
  id: `set-${number}`,
  name: `Set ${number}`,
  tasks,
  notes
});

const basic: Exam = {
  ...common,
  id: 'jyyf',
  name: 'Yo-yo test, basic tricks',
  ja: 'トリック検定 ベーシックトリック',
  short: 'JYYF',
  sources: [
    { title: 'Rules', url: `${JYYF}/test-rule` },
    { title: 'Sets 1 and 2', url: `${JYYF}/basic_1-2` },
    { title: 'Sets 3 and 4', url: `${JYYF}/basic_3-4` }
  ],
  rules: [...rules, 'Everybody may take Set 1. Each further set needs the one before.'],
  grades: [
    set(
      1,
      [
        trick(
          'Gravity pull',
          'グラビティプル',
          is('gravity-pull'),
          'Down and up twice, without a sleep.'
        ),
        trick('Slow down', 'スローダウン', {}, 'Without a sleep.'),
        trick('Sleeper', 'スリーパー', is('sleeper'), '5 seconds or more.'),
        trick(
          'Forward pass',
          'フォワードパス',
          is('forward-pass'),
          'Mind the direction of the catch.'
        ),
        trick(
          'Sky rocket',
          'ロケット',
          is('sky-rocket'),
          'Higher than your head. Two hands may catch.'
        ),
        trick(
          'Around the world',
          'アラウンドザワールド',
          is('around-the-world'),
          'One circle or more.'
        ),
        trick(
          'Breakaway',
          'ブレイクアウェイ',
          is('breakaway'),
          'Up to your shoulder or higher, then catch.'
        ),
        trick(
          'Side around the world, sleeper',
          'サイドアラウンドザワールド・スリーパー',
          is('side-throw'),
          '5 seconds or more from the moment it hangs still, then catch.'
        ),
        trick('Tower', 'タワー', is('eiffel-tower'), 'Hold it 5 seconds or more, then catch.'),
        trick('Inside loop', 'インサイドループ', is('inside-loop'), 'Once or more.')
      ],
      ['Winding up with a bind does not count.']
    ),
    set(
      2,
      [
        trick('Elevator', 'エレベーター', is('elevator'), 'From the bottom to the top.'),
        trick(
          'Rock the baby',
          'ロックザベイビー',
          is('rock-the-baby'),
          '5 swings there and back or more.'
        ),
        trick(
          'Side throw pinwheel',
          'サイドスローピンホイール',
          is('pinwheel'),
          '3 turns or more.'
        ),
        trick('Pinwheel', 'ピンホイール', near('pinwheel'), '3 turns or more, forwards.'),
        trick(
          'Power sleeper',
          'パワースリーパー',
          near('sleeper'),
          'Touch the string with a finger before it is fully out. 5 seconds or more, then catch.'
        ),
        trick('Winder', 'ワインダー', near('wind'), 'One gravity pull is allowed.'),
        trick('Tidal wave', 'タイダルウェーブ', {}, 'Throw it up well with the other hand.'),
        trick('Inside loop, 5 times', 'インサイドループ5', is('inside-loop'), '5 or more.'),
        trick('Outside loop', 'アウトサイドループ', is('outside-loop'), '5 or more.'),
        trick('Time warp', 'タイムワープ', is('time-warp'))
      ],
      ['Winding up with a bind does not count.']
    ),
    set(
      3,
      [
        trick('Bind', 'バインド', is('bind'), 'Wind it all the way up.'),
        trick('Dizzy baby', 'ディジーベイビー', is('dizzy-baby'), '3 swings and 3 turns or more.'),
        trick('Brain twister', 'ブレインツイスター', is('brain-twister'), 'One turn or more.'),
        trick('Trapeze', 'トラピーズ', is('trapeze')),
        trick(
          'Brain twister 2',
          'ブレインツイスター２',
          near('brain-twister'),
          'One turn or more.'
        ),
        trick('Hop the fence', 'ホップザフェンス', is('hop-the-fence'), '5 or more.'),
        trick('Flying saucer', 'フライングソーサー', {}, 'One side is enough.'),
        trick(
          'Planet hop',
          'プラネットホップ',
          is('planet-hops'),
          '3 times there and back or more.'
        ),
        trick('Sidewinder', 'サイドワインダー', is('sidewinder'), 'Both sides.'),
        trick('Inside loop, 10 times', 'インサイドループ10', near('inside-loop'), '10 or more.')
      ],
      ['Winding up with a bind counts, except for the tricks printed in red on the official page.']
    ),
    set(
      4,
      [
        trick(
          'Split the atom',
          'スプリットジアトム',
          is('split-the-atom'),
          '3 somersaults or more at the end.'
        ),
        trick(
          'Double or nothing',
          'ダブルオアナッシング',
          is('double-or-nothing'),
          'Land on the outermost string only.'
        ),
        trick(
          'Two-handed around the world',
          '２ハンドアラウンドザワールド',
          {},
          '3 or more, thrown and caught together.'
        ),
        trick(
          'Two-handed inside loops',
          '２ハンドインサイドループ',
          is('two-handed-loops'),
          '5 or more, taking turns.'
        ),
        trick('Switchback', 'スイッチバック', {}, '4 hits or more, twice there and back.'),
        trick('Velvet mount', 'ベルベットマウント', {}, 'Mount, then undo it the same way back.'),
        trick('Forward pass mount', 'フォワードパスマウント', is('forward-pass-mount')),
        trick(
          'Toss and catch',
          'トスアンドキャッチ',
          {},
          'Throw the ring and catch it on the same string, twice or more.'
        ),
        trick(
          'Trapeze switch',
          'トラピーズスイッチ',
          is('trapeze-switch'),
          'Once there and back or more.'
        ),
        trick(
          '360',
          '360（スリーシックスティ）',
          is('three-sixty'),
          'One turn or more after the trapeze.'
        )
      ],
      [
        'Winding up with a bind counts, except for the tricks printed in red on the official page.',
        'It has the first tricks of all five styles, so you need the yo-yos for them.'
      ]
    )
  ]
};
const member = 'You need Set 4 and a membership of the federation.';
const oneA: Exam = {
  ...common,
  id: 'jyyf-1a',
  name: 'Yo-yo test, 1A string tricks',
  ja: 'トリック検定 1A',
  short: 'JYYF 1A',
  sources: [
    { title: 'Rules', url: `${JYYF}/test-rule` },
    { title: '1A string tricks', url: `${JYYF}/5style-1a` }
  ],
  rules,
  grades: [
    {
      id: 'level-1',
      name: 'Level 1',
      notes: [member],
      tasks: [
        trick('Roller coaster', 'ローラーコースター', is('roller-coaster')),
        trick(
          'Barrel rolls',
          'バレルロール（アトミックファイヤー）',
          is('barrel-rolls'),
          '3 or more.'
        ),
        trick('Wrist mount', 'リストマウント', is('wrist-mount')),
        trick(
          'Green triangle',
          'グリーントライアングル',
          is('green-triangle'),
          'Undo it any way you like.'
        ),
        trick('Mach 5', 'マッハファイブ', is('mach-5'), '3 or more.'),
        trick('Laceration', 'ラセレーション', is('laceration'), 'One circle or more.'),
        trick('Rip cord', 'リップコード', is('ripcord'), 'To the front and to the back.'),
        trick(
          'Tajima bound',
          'タジマバウンド',
          is('tajima-bound'),
          '3 times there and back or more.'
        ),
        trick('Atomic revolution', 'アトミックレボリューション'),
        trick('Crossed-arm trapeze', 'クロスアームトラピーズ', near('trapeze'))
      ]
    },
    {
      id: 'level-2',
      name: 'Level 2',
      notes: ['You need Level 1 and a membership of the federation.'],
      tasks: [
        trick(
          'Plastic whip',
          'プラスチックウィップ',
          is('plastic-whip'),
          'From the side, swung towards your throwing hand.'
        ),
        trick('Skin the gerbil', 'ジャーブル', is('gerbil'), 'Without stopping.'),
        trick('Zigzag rail', 'ジグザグレール'),
        trick('Revolution', 'レボリューション', {}, '3 or more, which is 6 circles.'),
        trick(
          'Cross laceration',
          'クロスラセレーション',
          near('laceration'),
          'Land on the second circle.'
        ),
        trick(
          'Chopsticks to rabbit',
          'チョップスティックトゥラビット',
          {},
          'Go straight into the rabbit.'
        ),
        trick(
          'Laceration bind',
          'ラセレーションバインド',
          near('laceration'),
          'Front throw, then lacerate from the side and wind up.'
        ),
        trick(
          'Gyroscopic flop',
          'ジャイロスコーピックフロップ',
          near('gyroscopic-flop'),
          'Go in from a Houdini whip.'
        ),
        trick('Sarabant', 'サラバント', {}, '3 or more.'),
        trick('Jason slack', 'ジェイソンスラック')
      ]
    }
  ]
};
const twoA: Exam = {
  ...common,
  id: 'jyyf-2a',
  name: 'Yo-yo test, 2A looping',
  ja: 'トリック検定 2A',
  short: 'JYYF 2A',
  sources: [
    { title: 'Rules', url: `${JYYF}/test-rule` },
    { title: '2A looping tricks', url: `${JYYF}/5style-2a` }
  ],
  rules,
  grades: [
    {
      id: 'level-1',
      name: 'Level 1',
      notes: [member],
      tasks: [
        trick(
          'Two-handed reverse around the world',
          '２ハンドリバースアラウンドザワールド',
          {},
          '3 or more, together or taking turns.'
        ),
        trick('Wrist cross around the world', 'リストクロスアラウンドザワールド'),
        trick(
          'Two-handed hop the fence',
          '２ハンドホップザフェンス',
          near('hop-the-fence'),
          '10 or more, taking turns.'
        ),
        trick(
          'Wrist cross, loop and around the world',
          'リストクロスインサイドループ／アラウンドザワールド'
        ),
        trick(
          'Wrist cross, hop and reverse around the world',
          'リストクロスホップ／リバースアラウンドザワールド'
        ),
        trick('Sword and shield', 'ソード＆シールド', {}, 'Cross 3 times or more.'),
        trick(
          'Inside loop and hop the fence',
          'インサイドループ／ホップザフェンス',
          near('two-handed-loops'),
          '10 or more.'
        ),
        trick(
          'Inside loop and vertical punch',
          'インサイドループ／バーティカルパンチ',
          near('vertical-punches'),
          '10 or more.'
        ),
        trick(
          'Inside loop and reach for the moon',
          'インサイドループ／リーチフォーザムーン',
          {},
          '10 or more, counted on the moon side.'
        ),
        trick(
          'Two-handed vertical punches',
          '２ハンドバーティカルパンチ',
          is('vertical-punches'),
          '10 or more, taking turns.'
        )
      ]
    },
    {
      id: 'level-2',
      name: 'Level 2',
      notes: ['You need Level 1 and a membership of the federation.'],
      tasks: [
        trick('Two-handed warp drive', '2ハンドワープドライブ', near('warp-drive'), '3 or more.'),
        trick(
          'Windshield wiper',
          'ウインドシールドワイパー',
          {},
          '3 times there and back or more.'
        ),
        trick(
          'Two-handed outside loops',
          '2ハンドアウトサイドループ',
          near('outside-loop'),
          '10 or more, taking turns.'
        ),
        trick(
          'Two-handed outside hops',
          '2ハンドアウトサイドホップ',
          {},
          '10 or more, taking turns.'
        ),
        trick(
          'Two-handed outside vertical punches',
          '2ハンドアウトサイドバーティカルパンチ',
          near('vertical-punches'),
          '10 or more, taking turns.'
        ),
        trick(
          'Two-handed inside-outside loops',
          '2ハンドインアウトループ',
          is('inside-outside'),
          '10 sets or more, one inside and one outside each.'
        ),
        trick('Two-handed inside-outside hops', '2ハンドインアウトホップ', {}, '10 sets or more.'),
        trick(
          'Two-handed inside-outside punches',
          '2ハンドインアウトバーティカルパンチ',
          {},
          '10 sets or more.'
        ),
        trick('Two-handed shoulder wrap twist', '2ハンドショルダーラップツイスト'),
        trick('Two-handed pinwheel', '2ハンドピンホイール', {}, '3 turns or more.')
      ]
    }
  ]
};
export const yoyoExams = [...yoyoKentei, basic, oneA, twoA];
