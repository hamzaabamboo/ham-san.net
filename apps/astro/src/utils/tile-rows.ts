export const tileSpans = (count: number) => {
  const spans: number[] = [];
  let left = count;
  let wideFirst = true;
  let size = 2;
  while (left > 0) {
    const take = left === 4 || left === 2 ? 2 : left === 1 ? 1 : Math.min(size, left);
    if (take === 1) spans.push(12);
    else if (take === 2) {
      spans.push(...(wideFirst ? [7, 5] : [5, 7]));
      wideFirst = !wideFirst;
    } else spans.push(4, 4, 4);
    left -= take;
    size = size === 2 ? 3 : 2;
  }
  return spans;
};
