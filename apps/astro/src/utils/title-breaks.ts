const japanese = /[\u3040-\u30ff\u4e00-\u9fff]/;
const katakana = /^[\u30a1-\u30fc]+$/;
const kanji = /^[\u4e00-\u9fff]+$/;
const particle = /..[のはがをにでと]$/;
const opening = /^[（「『【]/;
const joints =
  /(?<=[_/])|(?<=[\u30a1-\u30fc]{3})(?=(?:ビューア|ビジュアライザー|ジェネレーター|ツール)(?![\u30a1-\u30fc]))/;
const words = new Intl.Segmenter('ja', { granularity: 'word' });

const mayBreak = (before: string, next: string) => {
  if (opening.test(next)) return true;
  const last = before.at(-1) ?? '';
  if (katakana.test(next)) {
    if (!katakana.test(last)) return kanji.test(last) || !japanese.test(last) || next.length > 1;
    return next.length > 3 && /[\u30a1-\u30fc]{3}$/.test(before);
  }
  if (particle.test(before) && /^[\u4e00-\u9fff]./.test(next)) return true;
  if (!kanji.test(next)) return false;
  return next.length > 1 && before.length > 1;
};

export const titleParts = (text: string) => {
  const parts: string[] = [];
  for (const piece of text.split(joints)) {
    parts.push('');
    if (!japanese.test(piece)) {
      parts[parts.length - 1] = piece;
      continue;
    }
    for (const { segment } of words.segment(piece)) {
      if (parts.at(-1) && mayBreak(parts.at(-1)!, segment)) parts.push('');
      parts[parts.length - 1] += segment;
    }
  }
  return parts.filter(Boolean);
};

export const longestPart = (text: string) =>
  Math.max(
    1,
    ...titleParts(text)
      .flatMap((part) => part.trim().split(/\s+/))
      .map((part) =>
        [...part].reduce((sum, character) => sum + (japanese.test(character) ? 1 : 0.6), 0)
      )
  );
