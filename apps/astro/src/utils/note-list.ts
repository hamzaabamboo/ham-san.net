import {
  recentEntry,
  withFailureDelay,
  withFreshLastGoodState,
  withQuickLastGoodState,
  within
} from './cms-cache';
import { outlineClient } from './outline-api';
import {
  type OutlineReader,
  readFirstPage,
  readOutlineList,
  requireOutlineOk
} from './outline-response';
import { retryOnce } from './retry';

const headers = { Authorization: undefined as unknown as 'Bearer hoge' };

type Dated = { documentCreatedAt?: string; createdAt?: string };
type Share = Dated & {
  id?: string;
  urlId?: string | null;
  documentTitle?: string;
  collectionName?: string;
  documentSummary?: string;
};

export const noteDateOf = (note: Dated) => note.documentCreatedAt ?? note.createdAt;
const noteTimeOf = (note: Dated) => Date.parse(noteDateOf(note) ?? '') || 0;

type FirstPage = Awaited<ReturnType<typeof readFirstPage<Share>>>;

const keepWhileRefreshing = async <T>(
  request: Promise<{ value: T; fromCache: boolean }>,
  saved?: T
) => {
  if (saved === undefined) return request;
  return within(request, 50).catch(() => ({ value: saved, fromCache: true }));
};

export const createNoteReader = (key: string, read: OutlineReader<Share>) => {
  const latest = key + ':recent';
  const saved = () => recentEntry<FirstPage>(latest, Infinity)?.value;
  const first = (signal?: AbortSignal, refresh = false) =>
    withFreshLastGoodState(
      latest,
      () => withFailureDelay(latest, () => readFirstPage(read, signal)),
      refresh ? 0 : undefined
    );

  const complete = () =>
    readOutlineList(read, async (signal) => {
      const page = await first(signal, saved()?.more);
      if (page.fromCache) throw new Error('Notes could not be refreshed');
      return page.value;
    });

  return {
    recentShares: async () => {
      const { value, fromCache } = await keepWhileRefreshing(first(), saved());
      return { rows: value.rows.slice(), stale: fromCache };
    },
    fetchNoteList: async () => {
      const head = saved();
      const current = recentEntry<FirstPage>(latest)?.value;
      const all =
        current && !current.more
          ? Promise.resolve({ value: current.rows, fromCache: false })
          : withQuickLastGoodState(key, () => withFailureDelay(key, complete));
      const { value, fromCache } = await keepWhileRefreshing(
        all,
        head?.more ? undefined : head?.rows
      );
      return { notes: value.toSorted((a, b) => noteTimeOf(b) - noteTimeOf(a)), stale: fromCache };
    }
  };
};

export const { recentShares, fetchNoteList } = createNoteReader(
  'notes:list',
  (offset, limit, signal) =>
    retryOnce(async () => {
      signal.throwIfAborted();
      const request = await outlineClient.POST('/shares.list', {
        body: { sort: 'createdAt', direction: 'DESC', limit, offset },
        headers,
        signal: AbortSignal.any([signal, AbortSignal.timeout(5000)])
      });
      return requireOutlineOk(request, 'shares.list').data;
    })
);
