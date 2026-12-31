import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseHTML } from 'linkedom';
import { Markdown } from '../src/components/lib/Markdown';

const render = (content: string) =>
  parseHTML(renderToStaticMarkup(<Markdown content={content} />)).document;

test('keeps picture and other element content in a table header', () => {
  const document = render('| ![Photo](/photo.jpg) |\n| --- |\n| Caption |');
  expect(document.querySelector('thead img')?.getAttribute('src')).toBe('/photo.jpg');
  expect(render('| [](/target) |\n| --- |\n| Caption |').querySelector('thead a')).not.toBeNull();
});

test('picture tables support linked captions and authored width limits', () => {
  const document = render(
    '| ![One](/one.jpg " =372x279") | ![Two](/two.jpg " =180x240") |\n| --- | --- |\n| [Source](/source) | [Source](/source) |'
  );
  expect(document.querySelector('table[data-picture-table]')).not.toBeNull();
  expect(document.querySelectorAll('img').length).toBe(2);
  expect(document.querySelector('img')?.getAttribute('style')).toContain('372px');
  expect(document.querySelectorAll('tbody a').length).toBe(2);
  expect(
    render('| Name | Photo |\n| --- | --- |\n| Example | ![Photo](/one.jpg) |').querySelector(
      'table[data-picture-table]'
    )
  ).toBeNull();
});

test('dimension-labelled video attachments render native video only in standalone paragraphs', () => {
  for (const extension of ['mp4', 'webm', 'mov']) {
    const link = `[clip.${extension} 304x540](/api/attachments.redirect?id=00000000-0000-4000-8000-000000000000)`;
    const video = render(link).querySelector('video');
    const source = new URL(video?.getAttribute('src') ?? '', 'https://example.com');
    expect(source.pathname).toBe('/api/outline-asset.webp');
    expect(source.searchParams.get('id')).toBe('00000000-0000-4000-8000-000000000000');
    expect(video?.hasAttribute('controls')).toBe(true);
    expect(video?.getAttributeNames().some((name) => name.toLowerCase() === 'playsinline')).toBe(
      true
    );
    expect(video?.getAttribute('preload')).toBe('metadata');
    expect(video?.getAttribute('width')).toBe('304');
    expect(video?.getAttribute('height')).toBe('540');
    expect(render(`See ${link} here.`).querySelector('video')).toBeNull();
  }
});
