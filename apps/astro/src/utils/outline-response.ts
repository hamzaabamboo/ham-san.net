export const requireOutlineOk = <T extends { response: Response }>(
  request: T,
  operation: string
) => {
  if (!request.response.ok) throw new Error(`${operation} ${request.response.status}`);
  return request;
};

type Page<T> = {
  data?: T[];
  pagination?: { offset?: number; limit?: number };
};

const identified = <T extends { id?: string }>(row: T): row is T & { id: string } =>
  typeof row?.id === 'string' && row.id.length > 0;

export const readOutlineList = async <T extends { id?: string }>(
  read: (offset: number, limit: number, signal: AbortSignal) => Promise<Page<T> | undefined>
) => {
  const pageSize = 100;
  const signal = AbortSignal.timeout(14_000);
  const seen = new Set<string>();
  const all: (T & { id: string })[] = [];
  while (true) {
    signal.throwIfAborted();
    const page = await read(all.length, pageSize, signal);
    const rows = page?.data;
    const { limit = pageSize, offset = all.length } = page?.pagination ?? {};
    if (!Array.isArray(rows) || offset !== all.length || !Number.isSafeInteger(limit) || limit < 1)
      throw new Error('Invalid Outline page');
    for (const row of rows) {
      if (!identified(row) || seen.has(row.id)) throw new Error('Invalid Outline entry');
      seen.add(row.id);
      all.push(row);
    }
    if (rows.length < limit) return all;
  }
};
