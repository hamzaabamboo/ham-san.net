import { withQuickLastGood } from './cms-cache';
import { outlineClient } from './outline-api';
import { getOutlineSettings } from './outline-settings';

export const fetchHobbyList = (locale: string, untitled: string): Promise<any[]> =>
  withQuickLastGood(`hobbies:list:${locale}`, async () => {
    const settings = await getOutlineSettings();
    if (!settings?.['hobbies-collection']) throw new Error('hobbies collection not configured');
    const allDocuments: any[] = [];
    const pageLimit = 100;
    let offset = 0;
    while (true) {
      const res = await outlineClient.POST('/documents.list', {
        body: { collectionId: settings['hobbies-collection'], offset, limit: pageLimit }
      });
      if (!res.response.ok) throw new Error(`documents.list ${res.response.status}`);
      const rows = res.data?.data ?? [];
      allDocuments.push(...rows);
      if (rows.length < (res.data?.pagination?.limit ?? pageLimit)) break;
      offset += rows.length;
    }
    const childrenByParent = new Map<string, { id: string; title: string }[]>();
    allDocuments.forEach((document) => {
      if (!document.parentDocumentId) return;
      const children = childrenByParent.get(document.parentDocumentId) ?? [];
      children.push({ id: document.id, title: document.title ?? untitled });
      childrenByParent.set(document.parentDocumentId, children);
    });
    return allDocuments
      .filter((document) => !document.parentDocumentId)
      .map((document) => ({ ...document, childPages: childrenByParent.get(document.id) ?? [] }));
  });
