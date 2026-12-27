import { describe, expect, it } from 'bun:test';
import { parseHTML } from 'linkedom';
import { pageMemory } from '../src/middleware/page-memory';

const base = 'https://example.org/en/hobbies/photography';
const titles = {
  photos: { one: '{n} photo', other: '{n} photos' },
  posts: { one: '{n} post', other: '{n} posts' }
};
const options = (key: string, values: string[]) =>
  ['', ...values]
    .map(
      (value) =>
        `<a href="/en/hobbies/photography" data-facet="${key}" data-value="${value}" aria-current="${!value}"><span data-photo-option-name>${value || 'all'}</span><span data-facet-count>0</span></a>`
    )
    .join('');
const menu = (key: string, values: string[]) =>
  `<details data-photo-menu="${key}"><summary><span data-photo-menu-value>2</span></summary>${options(key, values)}</details>`;
const tile = (i: number, person: string, event: string, tag: string) =>
  `<li data-item data-post="${i < 3 ? 'one' : 'two'}" data-person="${person}" data-event="${event}" data-tag="${tag}" data-words="${person} ${event} ${tag} カメラ"><img loading="${i < 4 ? 'eager' : 'lazy'}"></li>`;
const gallery = (embedded: boolean, mark = '') =>
  `<html><head><link rel="alternate" hreflang="ja" href="https://example.org/ja/hobbies/photography"></head><body>
  <b>${mark}</b>
  <form class="photos-search">${embedded ? '<input type="hidden" name="roomEmbed" value="1">' : ''}<input name="q" value autocomplete="off"></form>
  ${menu('tag', ['spring', 'fall'])}${menu('event', ['Day', 'Night'])}
  <span data-photos-status data-copy='${JSON.stringify(titles)}'>6 photos</span>
  <a href="/en/hobbies/photography${embedded ? '?roomEmbed=1' : ''}" data-instant-clear hidden>Clear</a>
  ${options('person', ['a', 'b'])}
  <p data-instant-empty hidden>Empty</p>
  <ul data-photo-wall>${Array.from({ length: 6 }, (_, i) => tile(i, i === 2 ? 'a|b' : i < 3 ? 'a' : 'b', i === 2 ? 'Night' : 'Day', i < 3 ? 'spring|fall' : 'fall')).join('')}</ul>
  <a hreflang="th" href="/th/hobbies/photography">Thai</a>
  <a hreflang="ja" href="/ja#room">Room</a></body></html>`;

const serve = (now = Date.now) => {
  const answer = pageMemory(undefined, now);
  const reads: string[] = [];
  const query = (search: string, init?: RequestInit, status = 200) => {
    const request = new Request(base + search, init);
    return answer(request, async (target) => {
      const url = target ?? new URL(request.url);
      reads.push(url.pathname + url.search);
      const content =
        status === 200
          ? gallery(url.searchParams.get('roomEmbed') === '1', String(reads.length))
          : 'unavailable';
      return new Response(content, {
        status,
        headers: {
          'Content-Type': 'text/html',
          'CDN-Cache-Control': status === 200 ? 'public, max-age=60' : 'no-store'
        }
      });
    });
  };
  return { query, reads };
};

const doc = async (response: Response) => {
  const html =
    response.headers.get('content-encoding') === 'gzip'
      ? new TextDecoder().decode(Bun.gunzipSync(await response.arrayBuffer()))
      : await response.text();
  return parseHTML(html).document;
};

describe('photography snapshots', () => {
  it('renders one clean document for simultaneous filters without mixing the results', async () => {
    const { query, reads } = serve();
    const [one, two, three] = await Promise.all(
      [query('?person=b&event=Night'), query('?tag=fall'), query('?event=Day&tag=spring')].map(
        async (result) => doc(await result)
      )
    );
    expect(reads).toEqual(['/en/hobbies/photography']);
    expect(one.querySelectorAll('li:not([hidden])')).toHaveLength(1);
    expect(one.querySelector('[data-photos-status]')?.textContent).toBe('1 photo, 1 post');
    expect(
      one.querySelector('[data-photo-menu="event"] [data-photo-menu-value]')?.textContent
    ).toBe('Night');
    expect(one.querySelector('[data-value="Day"] [data-facet-count]')?.textContent).toBe('3');
    expect(one.querySelector('[data-value="a"]')?.getAttribute('href')).toBe(
      '/en/hobbies/photography?person=a&event=Night'
    );
    expect(one.querySelectorAll('form [type="hidden"]')).toHaveLength(2);
    expect(one.querySelector('link')?.getAttribute('href')).toBe(
      'https://example.org/ja/hobbies/photography?person=b&event=Night'
    );
    expect(two.querySelectorAll('li:not([hidden])')).toHaveLength(6);
    expect(two.querySelectorAll('img[loading=eager]')).toHaveLength(4);
    expect(three.querySelectorAll('li:not([hidden])')).toHaveLength(2);
    expect(three.querySelectorAll('li[hidden] img[loading=eager]')).toHaveLength(0);
    expect(three.querySelector('[data-instant-clear]')?.hasAttribute('hidden')).toBe(false);
  });

  it('preserves search text, unusual selections, encoded links and empty results privately', async () => {
    const { query, reads } = serve();
    const value = '"><i>&';
    const params = new URLSearchParams({ q: value, tag: value, aux: value });
    const response = await query('?' + params);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('cdn-cache-control')).toBe('no-store');
    const page = await doc(response);
    expect(page.querySelector('i')).toBeNull();
    expect(page.querySelector('[name=q]')?.getAttribute('value')).toBe(value);
    expect(page.querySelector('[name=q]')?.getAttribute('autocomplete')).toBe('off');
    expect(page.querySelector('[name=aux]')?.getAttribute('value')).toBe(value);
    expect(
      page.querySelector('[data-facet=tag][aria-current=true]')?.getAttribute('data-value')
    ).toBe(value);
    expect(page.querySelector('[data-instant-empty]')?.hasAttribute('hidden')).toBe(false);
    expect(page.querySelector('a[hreflang]')?.getAttribute('href')).toBe(
      '/th/hobbies/photography?' + params
    );
    expect(page.querySelector('a[hreflang=ja]')?.getAttribute('href')).toBe('/ja#room');
    const kana = await doc(await query('?q=かめら%20Night'));
    expect(kana.querySelectorAll('li:not([hidden])')).toHaveLength(1);
    expect((await query('?q=')).headers.get('cdn-cache-control')).toBe('no-store');
    expect((await doc(await query(''))).querySelector('[name=q]')?.getAttribute('value')).toBe('');
    expect(reads).toHaveLength(1);
  });

  it('keeps embeds, signed requests, redirects, gzip and HEAD separate', async () => {
    const { query, reads } = serve();
    const redirect = await query('?event=night&q=x');
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get('location')).toBe('/en/hobbies/photography?event=Night&q=x');
    expect(redirect.headers.get('cache-control')).toBe('no-store');
    const headers = { 'accept-encoding': 'gzip' };
    const filter = '?person=b&roomEmbed=1';
    for (let i = 0; i < 2; i++) {
      const response = await query(filter, { headers });
      expect(response.headers.get('content-encoding')).toBe('gzip');
      const page = await doc(response);
      expect(page.querySelectorAll('[name=roomEmbed]')).toHaveLength(1);
      expect(page.querySelector('[data-instant-clear]')?.getAttribute('href')).toEndWith(
        '?roomEmbed=1'
      );
      expect(page.querySelectorAll('li:not([hidden])')).toHaveLength(4);
    }
    expect((await query(filter, { headers, method: 'HEAD' })).body).toBeNull();
    const plain = await query(filter);
    expect(plain.headers.get('content-encoding')).toBeNull();
    expect((await doc(plain)).querySelectorAll('li:not([hidden])')).toHaveLength(4);
    await query(filter, { headers: { cookie: 'session=test' } });
    await query(filter, { headers: { authorization: 'test' } });
    expect(reads.map((path) => path.split('photography')[1])).toEqual([
      '',
      '?roomEmbed=1',
      filter,
      filter
    ]);
  });

  it('preserves the first catalog spelling even when a later spelling is more popular', async () => {
    const answer = pageMemory();
    const content = gallery(false)
      .replace('data-value="spring"', 'data-value="idol"')
      .replace('data-value="fall"', 'data-value="Idol"')
      .replaceAll('data-tag="spring|fall"', 'data-tag="Idol|idol"')
      .replaceAll('data-tag="fall"', 'data-tag="idol"');
    const query = (tag: string) =>
      answer(
        new Request(base + '?tag=' + tag),
        async () =>
          new Response(content, {
            headers: { 'Content-Type': 'text/html', 'CDN-Cache-Control': 'public, max-age=60' }
          })
      );
    const canonical = await query('IDOL');
    expect(canonical.status).toBe(302);
    expect(canonical.headers.get('location')).toBe('/en/hobbies/photography?tag=Idol');
    expect((await doc(await query('idol'))).querySelectorAll('li:not([hidden])')).toHaveLength(6);
    expect((await doc(await query('Idol'))).querySelectorAll('li:not([hidden])')).toHaveLength(3);
  });

  it('serves simultaneous copies of a selection with each requested encoding', async () => {
    const { query, reads } = serve();
    await query('');
    const headers = { 'accept-encoding': 'gzip' };
    const [packed, plain, head] = await Promise.all([
      query('?person=b', { headers }),
      query('?person=b'),
      query('?person=b', { method: 'HEAD' })
    ]);
    expect(packed.headers.get('content-encoding')).toBe('gzip');
    expect(plain.headers.has('content-encoding')).toBe(false);
    expect(head.body).toBeNull();
    expect((await doc(packed)).toString()).toBe((await doc(plain)).toString());
    expect(reads).toHaveLength(1);
  });

  it('discards failures and refreshes every filter with the same catalog generation', async () => {
    let time = 0;
    const { query, reads } = serve(() => time);
    expect((await query('?person=a', undefined, 503)).status).toBe(503);
    const headers = { 'accept-encoding': 'gzip' };
    expect((await doc(await query('?person=a', { headers }))).querySelector('b')?.textContent).toBe(
      '2'
    );
    time = 61_000;
    const stale = await query('?tag=fall');
    expect(stale.headers.get('cache-control')).toBe('no-store');
    expect((await doc(stale)).querySelector('b')?.textContent).toBe('2');
    const deadline = performance.now() + 1000;
    let fresh: Response;
    do {
      await Bun.sleep(1);
      fresh = await query('?person=a', { headers });
    } while (fresh.headers.get('cache-control') === 'no-store' && performance.now() < deadline);
    expect(fresh.headers.get('cdn-cache-control')).toContain('max-age=60');
    expect((await doc(fresh)).querySelector('b')?.textContent).toBe('3');
    expect((await doc(await query('?event=Night'))).querySelector('b')?.textContent).toBe('3');
    expect(reads).toHaveLength(3);
    time += 661_000;
    expect((await doc(await query('?tag=fall'))).querySelector('b')?.textContent).toBe('4');
    expect(reads).toHaveLength(4);
  });
});
