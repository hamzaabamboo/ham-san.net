import { describe, expect, it, spyOn } from 'bun:test';
import {
  withFailureDelay,
  withFreshLastGoodState,
  within,
  withLastGood,
  withLastGoodState,
  withQuickLastGood,
  withRecentLastGoodState
} from '../src/utils/cms-cache';
import { directoryCache, directoryExpiry } from '../src/utils/directory-cache';

describe('directoryCache', () => {
  it('limits page and shelf reuse to the original deadline during a pending refresh', () => {
    const clock = spyOn(Date, 'now').mockReturnValue(2000);
    try {
      const pending = { stale: true, refreshingUntil: 301_000 };
      const early = directoryExpiry(1000, pending);
      expect(early).toBe(61_000);
      const late = directoryExpiry(284_000, pending);
      expect(late).toBe(301_000);
      clock.mockReturnValue(285_250);
      expect(directoryCache(late)).toEqual({
        page: 'public, max-age=0, must-revalidate',
        cdn: 'public, max-age=15, must-revalidate',
        feed: 'public, max-age=15, must-revalidate',
        expires: new Date(301_000).toUTCString()
      });
      const empty = { page: 'no-store', cdn: 'no-store', feed: 'no-store' };
      expect(directoryCache(directoryExpiry(284_000, { stale: true }))).toEqual(empty);
      expect(directoryCache(directoryExpiry(284_000, null))).toEqual(empty);
      clock.mockReturnValue(301_000);
      expect(directoryCache(late)).toEqual(empty);
    } finally {
      clock.mockRestore();
    }
  });
});

describe('withFailureDelay', () => {
  it('shares a failed read, rests only that source and resumes on the next room retry', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const ask = (key: string) =>
      withRecentLastGoodState(key, () =>
        withFailureDelay(key, async () => {
          if (++calls === 1) throw new Error('offline');
          return key;
        })
      );
    try {
      const rejected = await Promise.allSettled([ask('career:ja'), ask('career:ja')]);
      expect(rejected.map(({ status }) => status)).toEqual(['rejected', 'rejected']);
      expect(calls).toBe(1);
      expect(await ask('career:en')).toEqual({ value: 'career:en', stale: false });
      clock.mockReturnValue(3999);
      await expect(ask('career:ja')).rejects.toThrow('temporarily unavailable');
      expect(calls).toBe(2);
      clock.mockReturnValue(4000);
      expect(await ask('career:ja')).toEqual({ value: 'career:ja', stale: false });
      expect(calls).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });

  it('retries after three seconds when the only saved copy has expired', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const key = 'career:expired';
    const ask = () =>
      withRecentLastGoodState(key, () =>
        withFailureDelay(key, async () => {
          if (++calls === 2) throw new Error('offline');
          return calls;
        })
      );
    try {
      expect(await ask()).toEqual({ value: 1, stale: false });
      clock.mockReturnValue(301_000);
      await expect(ask()).rejects.toThrow('expired');
      clock.mockReturnValue(303_999);
      await expect(ask()).rejects.toThrow('expired');
      expect(calls).toBe(2);
      clock.mockReturnValue(304_000);
      expect(await ask()).toEqual({ value: 3, stale: false });
    } finally {
      clock.mockRestore();
    }
  });

  it('keeps a slow refresh alive after returning a temporary copy', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    const read = Promise.withResolvers<number>();
    const ask = () =>
      withRecentLastGoodState('career:slow', () => read.promise, { refreshWait: 1 });
    try {
      await withRecentLastGoodState('career:slow', async () => 1);
      clock.mockReturnValue(61_000);
      expect(await ask()).toEqual({ value: 1, stale: true, refreshingUntil: 301_000 });
      read.resolve(2);
      expect(await ask()).toEqual({ value: 2, stale: false });
    } finally {
      clock.mockRestore();
    }
  });
});

describe('withLastGood', () => {
  it('returns and caches successful results', async () => {
    expect(await withLastGood('a', async () => 1)).toBe(1);
    expect(await withLastGood('a', async () => 2)).toBe(2);
  });

  it('serves the last good value when the fetcher fails', async () => {
    await withLastGood('b', async () => 'good');
    expect(
      await withLastGood('b', async () => {
        throw new Error('down');
      })
    ).toBe('good');
  });

  it('reports whether a value came from the last-good cache', async () => {
    expect(await withLastGoodState('state', async () => 'fresh')).toEqual({
      value: 'fresh',
      fromCache: false
    });
    expect(
      await withLastGoodState('state', async () => {
        throw new Error('down');
      })
    ).toEqual({ value: 'fresh', fromCache: true });
  });

  it('rethrows when there is no cached value', async () => {
    await expect(
      withLastGood('c', async () => {
        throw new Error('down');
      })
    ).rejects.toThrow('down');
  });

  it('keeps keys independent', async () => {
    await withLastGood('d1', async () => 'one');
    await expect(
      withLastGood('d2', async () => {
        throw new Error('down');
      })
    ).rejects.toThrow('down');
  });

  it('does not replace last-good data when shouldStore rejects a value', async () => {
    await withLastGood('store-filter', async () => 'good');
    expect(
      await withLastGood(
        'store-filter',
        async () => 'bad',
        () => false
      )
    ).toBe('bad');
    expect(
      await withLastGood('store-filter', async () => {
        throw new Error('down');
      })
    ).toBe('good');
  });

  it('evicts the oldest entry when the cache reaches its bound', async () => {
    for (let index = 0; index < 257; index += 1) {
      await withLastGood(`evict:${index}`, async () => index);
    }

    await expect(
      withLastGood('evict:0', async () => {
        throw new Error('down');
      })
    ).rejects.toThrow('down');
  });
});

describe('withFreshLastGoodState', () => {
  it('retains stale data if the shared last-good entry is evicted', async () => {
    await withFreshLastGoodState('fresh:evicted', async () => 'retained', 0);
    for (let index = 0; index < 256; index += 1) {
      await withLastGood(`fresh:other:${index}`, async () => index);
    }
    expect(
      await withFreshLastGoodState(
        'fresh:evicted',
        async () => {
          throw new Error('unavailable');
        },
        0
      )
    ).toEqual({ value: 'retained', fromCache: true });
  });

  it('retries after a failure when there is no earlier value', async () => {
    let calls = 0;
    const fetcher = async () => {
      calls += 1;
      if (calls === 1) throw new Error('unavailable');
      return 'recovered';
    };
    await expect(withFreshLastGoodState('fresh:cold-error', fetcher)).rejects.toThrow(
      'unavailable'
    );
    expect(await withFreshLastGoodState('fresh:cold-error', fetcher)).toEqual({
      value: 'recovered',
      fromCache: false
    });
  });

  it('shares concurrent requests for the same key', async () => {
    let calls = 0;
    let resolve!: (value: string) => void;
    const fetcher = () => {
      calls += 1;
      return new Promise<string>((done) => {
        resolve = done;
      });
    };
    const first = withFreshLastGoodState('fresh:concurrent', fetcher);
    const second = withFreshLastGoodState('fresh:concurrent', fetcher);
    expect(calls).toBe(1);
    resolve('public notes');
    expect(await Promise.all([first, second])).toEqual([
      { value: 'public notes', fromCache: false },
      { value: 'public notes', fromCache: false }
    ]);
  });

  it('refreshes after expiry and does not make a failed refresh fresh', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const fetcher = async () => {
      calls += 1;
      if (calls === 2) throw new Error('unavailable');
      return `version ${calls}`;
    };
    try {
      expect(await withFreshLastGoodState('fresh:expiry', fetcher)).toEqual({
        value: 'version 1',
        fromCache: false
      });
      clock.mockReturnValue(60_999);
      expect((await withFreshLastGoodState('fresh:expiry', fetcher)).value).toBe('version 1');
      expect(calls).toBe(1);
      clock.mockReturnValue(61_000);
      expect(await withFreshLastGoodState('fresh:expiry', fetcher)).toEqual({
        value: 'version 1',
        fromCache: true
      });
      clock.mockReturnValue(61_001);
      expect(await withFreshLastGoodState('fresh:expiry', fetcher)).toEqual({
        value: 'version 3',
        fromCache: false
      });
    } finally {
      clock.mockRestore();
    }
  });
});

describe('withRecentLastGoodState', () => {
  it('keeps a late tag for the next request and forgets an explicit withdrawal', async () => {
    const result = Promise.withResolvers<string | undefined>();
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const read = async () => {
      calls++;
      if (calls === 1) return result.promise;
      if (calls === 2) return undefined;
      throw new Error('offline');
    };
    const ask = () => withRecentLastGoodState('direct:tag', read, { shouldStore: Boolean });
    try {
      const request = ask();
      await expect(within(request, 1)).rejects.toThrow('timeout');
      result.resolve('published');
      await request;
      expect(await ask()).toEqual({ value: 'published', stale: false });
      expect(calls).toBe(1);
      clock.mockReturnValue(61_000);
      expect(await ask()).toEqual({ value: undefined, stale: false });
      await expect(ask()).rejects.toThrow('offline');
      expect(calls).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });

  it('shares a healthy refresh before marking a directory stale', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const ask = () => withRecentLastGoodState('directory:refresh', async () => ++calls);
    try {
      expect(await ask()).toEqual({ value: 1, stale: false });
      clock.mockReturnValue(61_000);
      const next = await Promise.all([ask(), ask()]);
      expect(next).toEqual([
        { value: 2, stale: false },
        { value: 2, stale: false }
      ]);
      expect(calls).toBe(2);
    } finally {
      clock.mockRestore();
    }
  });

  it('confirms a missing tag before using a recent directory', async () => {
    const key = 'directory:published';
    let calls = 0;
    const read = async () => {
      calls++;
      if (calls > 2) throw new Error('down');
      return calls === 1 ? ['react'] : ['react', 'firebase'];
    };
    const ask = (slug: string) =>
      withRecentLastGoodState(key, read, { usable: (tags) => tags.includes(slug) });
    expect((await ask('react')).value).toEqual(['react']);
    expect((await ask('react')).value).toEqual(['react']);
    expect(await ask('firebase')).toEqual({ value: ['react', 'firebase'], stale: false });
    await expect(ask('unknown')).rejects.toThrow('expired');
    await expect(ask('unknown')).rejects.toThrow('expired');
    expect((await ask('react')).value).toEqual(['react', 'firebase']);
    expect(calls).toBe(3);
  });

  it('keeps a saved directory temporary and refuses expired data until recovery', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let online = true;
    let calls = 0;
    const read = async () => {
      calls++;
      if (!online) throw new Error('down');
      return calls;
    };
    const ask = () => withRecentLastGoodState('directory', read);
    try {
      expect(await ask()).toEqual({ value: 1, stale: false });
      clock.mockReturnValue(60_999);
      expect(await ask()).toEqual({ value: 1, stale: false });
      online = false;
      clock.mockReturnValue(61_000);
      expect(await ask()).toEqual({ value: 1, stale: true });
      await Bun.sleep(1);
      clock.mockReturnValue(300_999);
      expect(await ask()).toEqual({ value: 1, stale: true });
      await Bun.sleep(1);
      clock.mockReturnValue(301_000);
      await expect(ask()).rejects.toThrow('expired');
      expect(calls).toBe(3);
      clock.mockReturnValue(303_999);
      await expect(ask()).rejects.toThrow('expired');
      expect(calls).toBe(4);
      online = true;
      clock.mockReturnValue(362_001);
      expect(await ask()).toEqual({ value: 5, stale: false });
    } finally {
      clock.mockRestore();
    }
  });
});

describe('withQuickLastGood', () => {
  it('answers from memory at once and refreshes behind an old answer', async () => {
    let version = 0;
    const fetcher = async () => `version ${(version += 1)}`;
    const ask = (maxAge: number) => withQuickLastGood('quick', fetcher, undefined, maxAge);
    expect(await ask(1000)).toBe('version 1');
    expect(await ask(1000)).toBe('version 1');
    expect(version).toBe(1);
    expect(await ask(0)).toBe('version 1');
    await Bun.sleep(1);
    expect(version).toBe(2);
    expect(await ask(1000)).toBe('version 2');
  });

  it('forgets a page once the source says it is gone', async () => {
    let page: string | undefined = 'published';
    const ask = () =>
      withQuickLastGood(
        'gone',
        async () => page,
        (value) => !!value,
        0
      );
    expect(await ask()).toBe('published');
    page = undefined;
    expect(await ask()).toBe('published');
    await Bun.sleep(1);
    expect(await ask()).toBeUndefined();
  });

  it('shares a cold request with other readers and clears it after failure', async () => {
    const source = Promise.withResolvers<string>();
    let calls = 0;
    const read = () => {
      calls++;
      return source.promise;
    };
    const key = 'quick:cold';
    const first = withQuickLastGood(key, read);
    const second = withQuickLastGood(key, read);
    const third = withFreshLastGoodState(key, read);
    source.reject(new Error('down'));
    const settled = await Promise.allSettled([first, second, third]);
    expect(settled.map((result) => result.status)).toEqual(['rejected', 'rejected', 'rejected']);
    expect(calls).toBe(1);
    expect(await withQuickLastGood(key, async () => 'back')).toBe('back');
  });

  it('keeps serving the previous value while a failed source rests', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1000);
    let calls = 0;
    const read = async () => {
      calls++;
      if (calls === 2) throw new Error('down');
      return calls;
    };
    const ask = () => withQuickLastGood('quick:backoff', read, undefined, 1000);
    try {
      expect(await ask()).toBe(1);
      clock.mockReturnValue(2000);
      expect(await ask()).toBe(1);
      await Bun.sleep(1);
      clock.mockReturnValue(2500);
      expect(await ask()).toBe(1);
      expect(calls).toBe(2);
      clock.mockReturnValue(32_000);
      expect(await ask()).toBe(1);
      await Bun.sleep(1);
      expect(await ask()).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });
});
