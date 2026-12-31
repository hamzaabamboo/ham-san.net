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
