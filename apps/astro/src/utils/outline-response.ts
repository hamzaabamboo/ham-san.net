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
  typeof row?.id === 'string' && row.id.trim().length > 0;

export const requireDocument = <T extends { id?: string }>(document: T | undefined) => {
  if (!document || !identified(document)) throw new Error('Missing Outline document');
  return document;
};

type TreeNode = {
  id?: string;
  title?: string;
  url?: string;
  children?: TreeNode[];
};

type PageLink = { id: string; title?: string; url?: string };

export const indexCollection = (nodes: TreeNode[] | undefined) => {
  const index = new Map<string, PageLink & { children: PageLink[] }>();
  const visit = (rows?: TreeNode[]): PageLink[] => {
    if (!Array.isArray(rows)) throw new Error('Invalid Outline collection');
    return rows.map((node) => {
      const { id, title, url, children = [] } = requireDocument(node);
      const links = visit(children);
      if (
        index.has(id) ||
        (title != null && typeof title !== 'string') ||
        (url != null && typeof url !== 'string')
      )
        throw new Error('Invalid Outline node');
      const page = { id, title, url };
      index.set(id, { ...page, children: links });
      return page;
    });
  };
  visit(nodes);
  return index;
};

export type OutlineReader<T> = (
  offset: number,
  limit: number,
  signal: AbortSignal
) => Promise<Page<T> | undefined>;

const readOutlinePage = async <T extends { id?: string }>(
  read: OutlineReader<T>,
  offset: number,
  signal: AbortSignal
) => {
  signal.throwIfAborted();
  const pageSize = 100;
  const page = await read(offset, pageSize, signal);
  const rows = page?.data;
  const { limit = pageSize, offset: start = offset } = page?.pagination ?? {};
  if (
    !Array.isArray(rows) ||
    start !== offset ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    rows.length > limit ||
    rows.length > pageSize
  )
    throw new Error('Invalid Outline page');
  if (!rows.every(identified<T>) || new Set(rows.map((row) => row.id)).size !== rows.length)
    throw new Error('Invalid Outline entry');
  return { rows, more: rows.length === limit };
};

export const readFirstPage = <T extends { id?: string }>(
  read: OutlineReader<T>,
  signal = AbortSignal.timeout(14_000)
) => readOutlinePage(read, 0, signal);

export const readOutlineList = async <T extends { id?: string }>(
  read: OutlineReader<T>,
  first = (signal: AbortSignal) => readFirstPage(read, signal)
) => {
  const signal = AbortSignal.timeout(14_000);
  let page = await first(signal);
  if (!page.more) return page.rows;
  const all = [...page.rows];
  const seen = new Set(all.map((row) => row.id));
  while (page.more) {
    page = await readOutlinePage(read, all.length, signal);
    for (const row of page.rows) {
      if (seen.has(row.id)) throw new Error('Invalid Outline entry');
      seen.add(row.id);
      all.push(row);
    }
  }
  return all;
};
