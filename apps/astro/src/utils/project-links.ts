import { Enum_Componentutilslink_Type } from '~/graphql/generated/client';
import { formatBareUrlLabel } from '~/utils/link-label';

type RawLink = {
  title?: string | null;
  url?: string | null;
  type?: Enum_Componentutilslink_Type | null;
} | null;

export type ProjectLink = {
  href: string;
  host: string;
  title?: string;
  kind: 'site' | 'source' | 'other';
};

const kindOf = (type?: Enum_Componentutilslink_Type | null): ProjectLink['kind'] =>
  type === Enum_Componentutilslink_Type.Web
    ? 'site'
    : type === Enum_Componentutilslink_Type.Github
      ? 'source'
      : 'other';

const hrefOf = (url: string, kind: ProjectLink['kind']) => {
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || /^[/#?]/.test(url)) return url;
  if (kind === 'source' && !/github\.com/i.test(url))
    return `https://github.com/${url.replace(/^\/+/, '')}`;
  return `https://${url}`;
};

const order = { site: 0, source: 1, other: 2 };

export const projectLinks = (links?: RawLink[] | null): ProjectLink[] =>
  (links ?? [])
    .flatMap((link) => {
      const url = link?.url?.trim();
      if (!url) return [];
      const kind = kindOf(link?.type);
      const href = hrefOf(url, kind);
      return [
        { href, kind, host: formatBareUrlLabel(href, 32), title: link?.title?.trim() || undefined }
      ];
    })
    .sort((a, b) => order[a.kind] - order[b.kind]);
