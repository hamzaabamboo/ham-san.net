import { Parser } from 'htmlparser2';
import { escapeXml } from 'utils/xml';
import { photoCount, type PhotoCountCopy } from '../utils/photo-count';
import { photoFacets, type PhotoFacet } from '../utils/photo-gallery';
import { photoIndex, type Selection } from './photo-selection';

type Field = (view: Selection) => string;
type Range = { start: number; end: number };
type Slot = Range & { render: Field };
type Choice = { facet: PhotoFacet; value: string };

const detached = (text: string) => Buffer.from(text).toString();

export const galleryAddress = (url: URL) => {
  if (!/^\/(en|ja|th)\/hobbies\/photography\/?$/.test(url.pathname)) return;
  const base = new URL(url);
  base.pathname = base.pathname.replace(/\/$/, '');
  base.search = url.searchParams.get('roomEmbed') === '1' ? '?roomEmbed=1' : '';
  return base;
};

const hiddenInputs: Field = ({ url }) =>
  Array.from(url.searchParams)
    .filter(([key, value]) => key !== 'q' && value)
    .map(
      ([key, value]) => `<input type="hidden" name="${escapeXml(key)}" value="${escapeXml(value)}">`
    )
    .join('');

const missingOption =
  (key: PhotoFacet): Field =>
  (view) => {
    if (!view.unknown(key)) return '';
    const value = view.filters[key];
    const label = escapeXml(view.label(key));
    const person = key === 'person';
    const name = person ? label : `<span data-photo-option-name>${label}</span>`;
    const href = escapeXml(view.address(key, value));
    return `<a${person ? ' class="chip"' : ''} href="${href}" data-astro-prefetch="false" data-facet="${key}" data-value="${escapeXml(value)}" aria-current="true">${name} <span data-facet-count>0</span></a>`;
  };

export const preparePhotoPage = (html: string) => {
  const index = photoIndex();
  const slots: Slot[] = [];
  const attributes = new Map<string, Range>();
  const last = new Map<PhotoFacet, number>();
  let menu: PhotoFacet | undefined;
  let option: Choice | undefined;
  let readingName = false;
  let form = false;
  let wall = false;
  let status = false;
  let text: { start: number; render: Field } | undefined;
  const insert = (start: number, render: Field) => slots.push({ start, end: start, render });
  const replace = (name: string, render: Field) => {
    const range = attributes.get(name);
    if (!range) throw new Error(`Missing gallery attribute ${name}`);
    slots.push({ ...range, render });
  };

  const parser = new Parser({
    onopentagname() {
      attributes.clear();
    },
    onattribute(name) {
      attributes.set(name, { start: parser.startIndex, end: parser.endIndex });
    },
    onopentag(tag, data) {
      const end = parser.endIndex;
      if (data.hreflang && data.href && !data.href.includes('#')) {
        const path = detached(data.href.split('?')[0]);
        replace('href', ({ url }) => `href="${escapeXml(path + url.search)}"`);
      }
      if (tag === 'form' && data.class === 'photos-search') {
        form = true;
        insert(end + 1, hiddenInputs);
      }
      if (form && tag === 'input') {
        if (data.type === 'hidden')
          slots.push({ start: parser.startIndex, end: end + 1, render: () => '' });
        if (data.name === 'q') replace('value', ({ filters }) => `value="${escapeXml(filters.q)}"`);
      }
      if ('data-photo-menu' in data) {
        const facet = data['data-photo-menu'] as PhotoFacet;
        menu = facet;
        insert(end, ({ filters }) => (filters[facet] ? ' data-chosen' : ''));
      }
      if (menu && 'data-photo-menu-value' in data) {
        const key = menu;
        text = { start: end + 1, render: (view) => escapeXml(view.label(key)) };
      }
      if (tag === 'a' && 'data-facet' in data) {
        const facet = data['data-facet'] as PhotoFacet;
        const value = detached(data['data-value']);
        option = { facet, value };
        if (value) index.names[facet].set(value, '');
        replace('href', (view) => `href="${escapeXml(view.address(facet, value))}"`);
        replace('aria-current', (view) => {
          const active = view.filters[facet] === value;
          const none = !active && !view.count(facet, value);
          return `aria-current="${active}"${none && value ? ' data-none' : ''}`;
        });
      }
      if (option && 'data-photo-option-name' in data) readingName = true;
      if (option && 'data-facet-count' in data) {
        const { facet, value } = option;
        text = { start: end + 1, render: (view) => String(view.count(facet, value)) };
      }
      if ('data-photos-status' in data) {
        status = true;
        const copy: PhotoCountCopy = JSON.parse(data['data-copy']);
        text = {
          start: end + 1,
          render: ({ url, visible, posts }) =>
            escapeXml(photoCount(url.pathname.slice(1, 3), copy, visible.size, posts.size))
        };
      }
      if ('data-instant-clear' in data)
        replace('hidden', ({ filtered }) => (filtered ? '' : 'hidden'));
      if ('data-instant-empty' in data && attributes.has('hidden'))
        replace('hidden', ({ visible }) => (visible.size ? 'hidden' : ''));
      if ('data-photo-wall' in data) wall = true;
      if (wall && 'data-item' in data) {
        const i = index.tiles.length;
        index.addTile(data);
        insert(end, ({ visible }) => (visible.has(i) ? '' : ' hidden'));
      }
      if (wall && tag === 'img') {
        const i = index.tiles.length - 1;
        replace('loading', ({ eager }) => (eager.has(i) ? 'loading="eager"' : 'loading="lazy"'));
      }
    },
    ontext(value) {
      if (!readingName || !option) return;
      const { facet, value: key } = option;
      index.names[facet].set(key, (index.names[facet].get(key) ?? '') + detached(value));
    },
    onclosetag(tag) {
      if (tag === 'span') {
        readingName = false;
        if (text) slots.push({ ...text, end: parser.startIndex });
        text = undefined;
      }
      if (tag === 'a' && option) {
        last.set(option.facet, parser.endIndex + 1);
        option = undefined;
      }
      if (tag === 'details') menu = undefined;
      if (tag === 'form') form = false;
      if (tag === 'ul') wall = false;
    }
  });
  parser.end(html);
  parser.reset();
  for (const facet of photoFacets) {
    const after = last.get(facet);
    if (!after || !status) throw new Error('Incomplete gallery template');
    insert(after, missingOption(facet));
  }
  slots.sort((a, b) => a.start - b.start);
  for (let i = 1; i < slots.length; i++) {
    if (slots[i].start < slots[i - 1].end) throw new Error('Overlapping gallery fields');
  }
  const render = (source: string, view: Selection) => {
    let cursor = 0;
    const parts: string[] = [];
    for (const slot of slots) {
      parts.push(source.slice(cursor, slot.start), slot.render(view));
      cursor = slot.end;
    }
    parts.push(source.slice(cursor));
    return parts.join('');
  };
  return { select: index.select, render };
};
