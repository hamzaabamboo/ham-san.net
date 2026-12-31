import {
  recentEntry,
  withFailureDelay,
  withFreshLastGoodState,
  withLastGoodState,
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
  includeChildDocuments?: boolean;
};

const keptFor = 300_000;

const validDate = (value?: string) =>
  value && Number.isFinite(Date.parse(value)) ? value : undefined;
export const noteDateOf = (note: Dated) =>
  validDate(note.documentCreatedAt) ?? validDate(note.createdAt);
export const newestNotes = <T extends Dated>(notes: T[]) =>
  notes
    .map((note) => ({ note, time: Date.parse(noteDateOf(note) ?? '') || 0 }))
    .sort((a, b) => b.time - a.time)
    .map(({ note }) => note);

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
  const readAt = () => recentEntry<FirstPage>(latest, Infinity)?.storedAt ?? 0;
  let lastComplete: FirstPage['rows'] | undefined;
  let completeAt = 0;
  const first = async (signal?: AbortSignal, refresh = false) => {
    const page = await withFreshLastGoodState(
      latest,
      () => withFailureDelay(latest, () => readFirstPage(read, signal)),
      refresh ? 0 : undefined
    );
    if (!page.fromCache && !page.value.more) {
      lastComplete = page.value.rows;
      completeAt = readAt();
    }
    return page;
  };

  let completeHead: FirstPage | undefined;
  const complete = async () => {
    let head: FirstPage | undefined;
    let headAt = 0;
    const rows = await readOutlineList(read, async (signal) => {
      const page = await first(signal, saved()?.more);
      if (page.fromCache) throw new Error('Notes could not be refreshed');
      head = page.value;
      headAt = readAt();
      return head;
    });
    completeHead = head;
    lastComplete = rows;
    completeAt = headAt;
    return rows;
  };

  return {
    recentShares: async ({ freshOnly = false } = {}) => {
      const { value, fromCache } = await keepWhileRefreshing(
        first(),
        freshOnly ? undefined : saved()
      );
      if (freshOnly && fromCache) throw new Error('Notes could not be refreshed');
      return { rows: value.rows.slice(), stale: fromCache };
    },
    fetchNoteList: async ({ waitWhenOld = 0 } = {}) => {
      if (waitWhenOld && lastComplete && completeAt + keptFor <= Date.now())
        await within(
          withLastGoodState(key, () => withFailureDelay(key, complete)),
          waitWhenOld
        ).catch(() => undefined);
      const reusable = completeHead && recentEntry<FirstPage>(latest)?.value === completeHead;
      const all = withQuickLastGoodState(
        key,
        () => withFailureDelay(key, complete),
        undefined,
        reusable ? undefined : 0
      );
      const { value, fromCache } = await keepWhileRefreshing(all, lastComplete);
      const current = recentEntry<FirstPage>(latest)?.value;
      const updated = current && !current.more ? current.rows : undefined;
      const notes = newestNotes(updated ?? (fromCache ? (lastComplete ?? value) : value));
      const stale = !updated && fromCache;
      return { notes, stale, refreshingUntil: stale ? completeAt + keptFor : undefined };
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
