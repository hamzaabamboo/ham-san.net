import { withFailureDelay, withFreshLastGoodState, withQuickLastGood } from './cms-cache';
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

export const createNoteReader = (key: string, read: OutlineReader<Share>) => {
  const latest = key + ':recent';
  const first = (signal?: AbortSignal) =>
    withFreshLastGoodState(latest, () =>
      withFailureDelay(latest, () => readFirstPage(read, signal))
    );

  const complete = () =>
    readOutlineList(read, async (signal) => {
      const page = await first(signal);
      if (page.fromCache) throw new Error('Notes could not be refreshed');
      return page.value;
    });

  return {
    recentShares: async () => {
      const { value, fromCache } = await first();
      return { rows: value.rows.slice(), stale: fromCache };
    },
    fetchNoteList: async () => {
      const all = await withQuickLastGood(key, () => withFailureDelay(key, complete));
      return { notes: all.toSorted((a, b) => noteTimeOf(b) - noteTimeOf(a)) };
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
