import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';

const run = promisify(execFile);
const owner = 'hamzaabamboo';
const repository = `${owner}/ham-san.net`;
const workflow = 'import-photos.yml';
const inputLimit = 60_000;
const pollMs = 5_000;
const deadlineMs = 12 * 60_000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const toSnapshot = (created, catalog) => ({
  ...catalog,
  posts: created.map((record) => ({
    id: record.sourceId,
    url: record.url,
    createdAt: record.postedAt,
    text: record.text,
    author: { userName: record.authorUserName, name: record.authorName },
    hashtags: record.hashtags,
    mentions: record.mentions,
    media: record.media
  }))
});

export const packSnapshot = (snapshot) => {
  const packed = gzipSync(JSON.stringify(snapshot), { level: 9 }).toString('base64');
  if (packed.length > inputLimit) {
    throw new Error(`${snapshot.posts.length} posts are too many for one workflow run.`);
  }
  return packed;
};

const createGh = async () => {
  const { stdout } = await run('gh', ['auth', 'token', '--user', owner]).catch(() => {
    throw new Error(`gh is not signed in as ${owner}.`);
  });
  const env = { ...process.env, GH_TOKEN: stdout.trim() };
  return async (...args) => {
    try {
      const result = await run('gh', [...args, '-R', repository], { env, maxBuffer: 1 << 24 });
      return result.stdout;
    } catch (error) {
      const reason = String(error.stderr ?? '')
        .trim()
        .split('\n')[0];
      throw new Error(`gh ${args.slice(0, 2).join(' ')} failed: ${reason}`);
    }
  };
};

const listRuns = async (gh) =>
  JSON.parse(
    await gh(
      ...['run', 'list', '--workflow', workflow, '--event', 'workflow_dispatch'],
      ...['--limit', '10', '--json', 'databaseId,status,conclusion,url']
    )
  );

const outcomeLine = /mode=write posts=\d+ create=(\d+) update=(\d+)[^\n]*/;

const runImport = async (gh, packed) => {
  const before = new Set((await listRuns(gh)).map((entry) => entry.databaseId));
  await gh(
    ...['workflow', 'run', workflow, '--ref', 'main'],
    ...['-f', `snapshot=${packed}`, '-f', 'inspect=false', '-f', 'write=true']
  );
  const deadline = Date.now() + deadlineMs;
  while (Date.now() < deadline) {
    await wait(pollMs);
    const entry = (await listRuns(gh)).find((candidate) => !before.has(candidate.databaseId));
    if (entry?.status !== 'completed') continue;
    if (entry.conclusion !== 'success') {
      throw new Error(`Import workflow ended with ${entry.conclusion}: ${entry.url}`);
    }
    const outcome = (await gh('run', 'view', String(entry.databaseId), '--log')).match(outcomeLine);
    if (!outcome) throw new Error(`Import workflow printed no result: ${entry.url}`);
    return { create: Number(outcome[1]), update: Number(outcome[2]), url: entry.url };
  }
  throw new Error('Import workflow did not finish in time. Check it before running again.');
};

const restarted = async (cms) => {
  const deadline = Date.now() + 2 * 60_000;
  while (Date.now() < deadline) {
    if (await cms.getCatalog().catch(() => null)) return;
    await wait(3_000);
  }
  throw new Error('Posts were written, but the CMS did not come back within two minutes.');
};

export const createWorkflowPublisher =
  (cms) =>
  async (records, catalog, expected = { create: records.length, update: 0 }) => {
    const packed = packSnapshot(toSnapshot(records, catalog));
    const gh = await createGh();
    const { create, update, url } = await runImport(gh, packed);
    if (create !== expected.create || update !== expected.update) {
      throw new Error(
        `Import wrote ${create} new and ${update} changed posts, ` +
          `expected ${expected.create} new and ${expected.update} changed: ${url}`
      );
    }
    await restarted(cms);
  };
