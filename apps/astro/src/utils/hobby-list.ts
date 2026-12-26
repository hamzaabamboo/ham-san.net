import { withFailureDelay, withQuickLastGood } from './cms-cache';
import { outlineClient } from './outline-api';
import { readOutlineList, requireOutlineOk } from './outline-response';
import { getOutlineSettings } from './outline-settings';

const readDocuments = async () => {
  const settings = await getOutlineSettings();
  const collectionId = settings?.['hobbies-collection'];
  if (!collectionId) throw new Error('hobbies collection not configured');
  return readOutlineList(async (offset, limit, signal) => {
    const request = await outlineClient.POST('/documents.list', {
      body: { collectionId, offset, limit },
      signal
    });
    return requireOutlineOk(request, 'documents.list').data;
  });
};

export const createHobbyReader =
  (key: string, read: typeof readDocuments) => async (untitled: string) => {
    const documents = await withQuickLastGood(key, () => withFailureDelay(key, read));
    const childrenByParent = new Map<string, { id: string; title: string }[]>();
    for (const document of documents) {
      if (!document.parentDocumentId) continue;
      const children = childrenByParent.get(document.parentDocumentId) ?? [];
      children.push({ id: document.id, title: document.title?.trim() || untitled });
      childrenByParent.set(document.parentDocumentId, children);
    }
    return documents
      .filter((document) => !document.parentDocumentId)
      .map((document) => ({
        ...document,
        title: document.title?.trim() || untitled,
        childPages: childrenByParent.get(document.id) ?? []
      }));
  };

export const fetchHobbyList = createHobbyReader('hobbies:list', readDocuments);
