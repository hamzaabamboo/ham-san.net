const minutes = 10;
const counts = new Map<string, number>();

export const visitor = (agent: string | null) =>
  !agent || /bot|crawl|spider|slurp|preview|curl|python|scan|http/i.test(agent)
    ? 'crawler'
    : 'visitor';

export const tally = (kind: string) => counts.set(kind, (counts.get(kind) ?? 0) + 1);

export const readTally = () => {
  const line = [...counts]
    .sort(([, a], [, b]) => b - a)
    .map(([kind, count]) => `${kind} ${count}`)
    .join(', ');
  counts.clear();
  return line;
};

setInterval(() => {
  const line = readTally();
  if (line) console.log(`Answers in ${minutes} minutes: ${line}`);
}, minutes * 60_000).unref();
