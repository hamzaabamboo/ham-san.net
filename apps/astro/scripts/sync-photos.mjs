import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { assertWriteConfigured, createKamekoCms } from './kameko-cms.mjs';
import { createFxTwitter } from './kameko-fxtwitter.mjs';
import { syncPhotos, withdrawPosts } from './kameko-sync.mjs';
import { createWorkflowPublisher } from './kameko-workflow.mjs';

const usage =
  'Usage: bun run sync:photos [--dry-run | --workflow] [--accept=<post id>] [--remove=<post id>]\n' +
  'Only accepted posts are written. Look at every picture of a post before accepting it.';
const backupDir = resolve(import.meta.dirname, '../../../.scratch/photo-catalog-backups');

const backup = async (snapshot) => {
  await mkdir(backupDir, { recursive: true });
  const name = `${new Date().toISOString().replaceAll(':', '-')}.json`;
  await writeFile(resolve(backupDir, name), JSON.stringify(snapshot, null, 2), { flag: 'wx' });
};

const postFlag = /^--(accept|remove)=(\d+)$/;
const postIds = (args, name) =>
  args.map((arg) => arg.match(postFlag)).flatMap((match) => (match?.[1] === name ? match[2] : []));

const describe = (mark, entry) =>
  [
    `${mark} ${entry.shotOn}`,
    entry.event || '(no event)',
    entry.subjects.map(({ name }) => name).join('、') ||
      '(no person named: stored, not shown on the page)',
    `${entry.media.length} photo(s)`,
    entry.caption.replaceAll('\n', ' / ') || '(no caption)',
    entry.unfamiliar.length ? `name not seen before: ${entry.unfamiliar.join('、')}` : '',
    entry.url,
    ...entry.media.map(({ url }) => url)
  ]
    .filter(Boolean)
    .join(' | ');

const run = async () => {
  const args = process.argv.slice(2);
  if (args.includes('--help')) return console.log(usage);
  if (args.some((arg) => !['--dry-run', '--workflow'].includes(arg) && !postFlag.test(arg))) {
    throw new Error(`Unknown option. ${usage}`);
  }
  const accepted = postIds(args, 'accept');
  const dryRun = args.includes('--dry-run');
  const cms = createKamekoCms();
  const publish = args.includes('--workflow') ? createWorkflowPublisher(cms) : undefined;
  if (!dryRun && !publish) assertWriteConfigured();

  const removed = postIds(args, 'remove');
  if (removed.length) {
    if (!publish) throw new Error('--remove needs --workflow.');
    const count = await withdrawPosts({ cms, backup, publish, ids: removed });
    return console.log(`photos removed: ${count}, read back and empty`);
  }

  const source = createFxTwitter();
  const result = await syncPhotos({ cms, source, backup, dryRun, publish, accepted });
  result.entries.forEach((entry) => console.log(describe('+', entry)));
  result.held.forEach((entry) => console.log(describe('? not accepted:', entry)));
  const skipped = Object.entries(result.skipped).map(([reason, count]) => `${reason} ${count}`);
  console.log(
    `photos ${dryRun ? 'dry-run' : 'sync'}: found=${result.found} new=${result.entries.length} ` +
      `held=${result.held.length} ` +
      `skipped=${result.found - result.entries.length - result.held.length}` +
      `${skipped.length ? ` (${skipped.join(', ')})` : ''} written=${result.written} ` +
      `read-back=${result.verified} watermark=${result.newestSeenAt} ` +
      `requests=${source.requestCount()}`
  );
};

try {
  await run();
} catch (error) {
  console.error(`Photo sync failed: ${error.message}`);
  process.exitCode = 1;
}
