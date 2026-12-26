import { withFailureDelay, withQuickLastGood } from './cms-cache';
import { outlineClient } from './outline-api';
import { readOutlineList, requireOutlineOk } from './outline-response';
import { retryOnce } from './retry';

const key = 'notes:list';
const headers = { Authorization: undefined as unknown as 'Bearer hoge' };

const fetchAllShares = () =>
  readOutlineList((offset, limit, signal) =>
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

type Dated = { documentCreatedAt?: string; createdAt?: string };
type Share = Dated & {
  id: string;
  urlId?: string | null;
  documentTitle?: string;
  collectionName?: string;
  documentSummary?: string;
};

const shares = (): Promise<Share[]> =>
  withQuickLastGood(key, () => withFailureDelay(key, fetchAllShares));

export const recentShares = async () => (await shares()).slice(0, 100);
export const noteDateOf = (note: Dated) => note.documentCreatedAt ?? note.createdAt;
const noteTimeOf = (note: Dated) => Date.parse(noteDateOf(note) ?? '') || 0;

export const fetchNoteList = async () => ({
  notes: (await shares()).toSorted((a, b) => noteTimeOf(b) - noteTimeOf(a))
});
