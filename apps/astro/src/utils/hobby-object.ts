const objects = {
  camera: /camera|photo|film|カメラ|写真|กล้อง|ถ่ายภาพ/,
  typing: /typing|keyboard|steno|タイピング|พิมพ์/,
  music: /music|piano|chord|音楽|ピアノ|ดนตรี|เปียโน/,
  darts: /dart|ダーツ|ดาร์ต|ปาเป้า/,
  rubiks: /rubik|cube|ルービック|รูบิก/,
  penspinning: /pen[\s-]?spin|ペン回し|ペンスピニング|ควงปากกา/,
  kendama: /kendama|けん玉|เคนดามะ/,
  cardistry: /card|magic|カード|マジック|การ์ด|มายากล/,
  yoyo: /yo-?yo|ヨーヨー|โยโย่/,
  posture: /posture|roller|stretch|姿勢|ストレッチ/,
  shogi: /shogi|将棋|โชกิ/,
  books: /book|reading|読書|หนังสือ/,
  notebook: /draw|sketch|illust|お絵|イラスト|วาด/,
  desk: /geoguessr|game|ゲーム|เกม/
} as const;
export type HobbyObject = keyof typeof objects;
export const hobbyObjects = Object.keys(objects) as HobbyObject[];

const byType: Record<string, HobbyObject> = {
  'photo-gallery': 'camera',
  'typing-stats': 'typing',
  'piano-chords': 'music',
  'darts-board': 'darts',
  'rubik-algorithms': 'rubiks'
};

const entries = Object.entries(objects) as [HobbyObject, RegExp][];

export const hobbyObject = (title?: string | null, type?: string) => {
  const name = (title ?? '').normalize('NFKC').toLowerCase();
  const match = entries.find(([, pattern]) => pattern.test(name));
  return match?.[0] ?? (type ? byType[type] : undefined);
};

export const findCamera = <Hobby extends { title?: string | null }>(hobbies: Hobby[]) =>
  hobbies.find(({ title }) => hobbyObject(title) === 'camera');
