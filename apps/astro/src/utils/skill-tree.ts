/** The skill tree that belongs to a hobby's note, found by the note's title in any of the three languages. */
const trees: [id: string, title: RegExp][] = [
  ['shogi', /shogi|将棋|โชกิ/],
  ['kendama', /kendama|けん玉|เคนดามะ/],
  ['yoyo', /yo-?yo|ヨーヨー|โยโย่/],
  ['pen-spinning', /pen[\s-]?spin|ペン回し|ペンスピニング|ควงปากกา/],
  ['jump-rope', /jump[\s-]?rope|skipping|縄跳び|なわとび|กระโดดเชือก/],
  ['juggling', /juggl|ジャグリング|จั๊กกลิ้ง|โยนรับ/],
  ['balisong', /balisong|バリソン|บาลิซอง/],
  ['cube', /rubik|cube|ルービック|รูบิก/],
  ['darts', /dart|ダーツ|ดาร์ต|ปาเป้า/],
  ['typing', /typing|keyboard|steno|タイピング|พิมพ์/],
  ['piano', /piano|keyboard music|ピアノ|เปียโน/],
  ['photography', /photograph|camera|写真|カメラ|ถ่ายภาพ|กล้อง/],
  ['cardistry', /cardistry|カーディストリー|การ์ด/]
];

export const skillTreesPath = '/hobbies/skills';

export const skillTreeOf = (title?: string | null) => {
  const name = (title ?? '').normalize('NFKC').toLowerCase();
  const tree = trees.find(([, pattern]) => pattern.test(name));
  return tree && `${skillTreesPath}/${tree[0]}`;
};
