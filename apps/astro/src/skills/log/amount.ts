/** "1:23.4" and "83.4" are the same time. A comma before three digits separates thousands, except in a time: "12,345" are twelve seconds. */
export const parseAmount = (text: string, time = false) => {
  const plain = text.normalize('NFKC').trim();
  const parts = (time ? plain : plain.replace(/(?<=\d),(?=\d{3}(?!\d))/g, ''))
    .replace(',', '.')
    .split(':')
    .map(Number);
  const value = parts.reduce((sum, part) => sum * 60 + part, 0);
  return text.trim() && Number.isFinite(value) && value > 0 && parts.length < 3 ? value : undefined;
};
