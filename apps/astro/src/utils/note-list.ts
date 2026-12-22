import { withQuickLastGood } from './cms-cache';
import { outlineClient } from './outline-api';
import { requireOutlineOk } from './outline-response';
import { retryOnce } from './retry';

const pageLimit = 100;
const headers = { Authorization: undefined as unknown as 'Bearer hoge' };

const fetchSharePage = async (offset: number) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    return await outlineClient.POST('/shares.list', {
      body: { sort: 'createdAt', direction: 'DESC', limit: pageLimit, offset },
      headers,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
};

const fetchAllShares = async () => {
  const shares: any[] = [];
  while (true) {
    const request = await retryOnce(async () =>
      requireOutlineOk(await fetchSharePage(shares.length), 'shares.list')
    );
    const rows = request.data?.data ?? [];
    shares.push(...rows);
    if (rows.length < (request.data?.pagination?.limit ?? pageLimit)) return shares;
  }
};

type Dated = { documentCreatedAt?: string; createdAt?: string };

export const noteDateOf = (note: Dated) => note.documentCreatedAt ?? note.createdAt;
const noteTimeOf = (note: Dated) => Date.parse(noteDateOf(note) ?? '') || 0;

export const fetchNoteList = async () => {
  const value = await withQuickLastGood('notes:list', fetchAllShares);
  return { notes: value.filter(Boolean).sort((a, b) => noteTimeOf(b) - noteTimeOf(a)) };
};
