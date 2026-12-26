import { cleanArticleContent } from 'outline/article';
import { parseMarkdown } from 'utils/markdown';
import { withFailureDelay, withQuickLastGood } from './cms-cache';
import { outlineClient, outlineSettingsDocumentId } from './outline-api';

import type { Link, Table, Text } from 'mdast';

const readSettings = async () => {
  const request = await outlineClient.POST('/documents.info', {
    body: { id: outlineSettingsDocumentId }
  });
  if (!request.response.ok) throw new Error(`documents.info ${request.response.status}`);
  const content = cleanArticleContent(request.data?.data?.text);
  if (!content) throw new Error('Missing Outline settings');
  const tree = await parseMarkdown(content);

  const settings = Object.fromEntries(
    tree.children
      ?.find((c: (typeof tree.children)[number]): c is Table => c.type === 'table')
      ?.children.slice(1)
      .map((c: Table['children'][number]) => [
        (c.children[0].children[0] as Text)?.value,
        (c.children[1].children[0] as Link)?.url ?? (c.children[1].children[0] as Text)?.value
      ]) as [string, string][]
  );

  if (!settings['hobbies-collection']) throw new Error('hobbies collection not configured');
  return settings;
};

export const getOutlineSettings = () =>
  withQuickLastGood('outline:settings', () => withFailureDelay('outline:settings', readSettings));
