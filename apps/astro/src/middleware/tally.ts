const minutes = 10;
const counts = new Map<string, number>();

export const visitor = (agent: string | null) => {
  if (agent === 'HamSanNet/warmup') return 'warmup';
  return !agent || /bot|crawl|spider|slurp|preview|curl|python|scan|http/i.test(agent)
    ? 'crawler'
    : 'visitor';
};

const sections = new Set([
  'projects',
  'events',
  'notes',
  'hobbies',
  'tags',
  'about',
  'contact',
  'room-things',
  'namecard',
  'finder.json',
  'sitemap.xml',
  'rss.xml'
]);

const sectionOf = (path: string) => {
  const [, lang, section, detail] = path.split('/', 4);
  if (!['en', 'ja', 'th'].includes(lang)) return 'other';
  if (!section) return 'home';
  if (section === 'api' && /^outline-asset(?:\.webp)?$/.test(detail)) return 'asset';
  if (section === 'hobbies' && detail === 'photography') return 'photos';
  return sections.has(section) ? section : 'other';
};

export const answerKind = (url: URL, status: number, rendered: boolean, elapsed: number) => {
  const kind = status !== 200 ? status : rendered ? 'rendered' : 'from memory';
  const slow = elapsed >= 2500;
  const group = url.search || status >= 400 || slow ? ' ' + sectionOf(url.pathname) : '';
  return `${kind}${url.search ? ' with a query' : ''}${group}${slow ? ' slow' : ''}`;
};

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
