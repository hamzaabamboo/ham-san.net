const lastGood = new Map<string, unknown>();
const savedAt = new Map<string, number>();
const retryAfter = new Map<string, number>();
const MAX_ENTRIES = 256;
const fresh = new Map<string, { value: unknown; storedAt: number }>();
const inFlight = new Map<string, Promise<{ value: unknown; fromCache: boolean }>>();

const failures = new Map<string, number>();

export const withFailureDelay = async <T>(key: string, fetcher: () => Promise<T>) => {
  const failedAt = failures.get(key);
  if (failedAt !== undefined) {
    const age = Date.now() - failedAt;
    if (age >= 0 && age < 3000) throw new Error('Source temporarily unavailable');
    failures.delete(key);
  }
  try {
    return await fetcher();
  } catch (error) {
    failures.set(key, Date.now());
    if (failures.size > MAX_ENTRIES) {
      const oldest = failures.keys().next().value;
      if (oldest !== undefined) failures.delete(oldest);
    }
    throw error;
  }
};

const forget = (key: string) => {
  lastGood.delete(key);
  savedAt.delete(key);
  retryAfter.delete(key);
};

const load = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean
) => {
  try {
    const value = await fetcher();
    if (!shouldStore || shouldStore(value)) {
      if (!lastGood.has(key) && lastGood.size >= MAX_ENTRIES) {
        const oldest = lastGood.keys().next().value;
        if (oldest !== undefined) forget(oldest);
      }
      lastGood.delete(key);
      lastGood.set(key, value);
      savedAt.set(key, Date.now());
      retryAfter.delete(key);
    }
    return { value, fromCache: false };
  } catch (error) {
    if (lastGood.has(key)) {
      return { value: lastGood.get(key) as T, fromCache: true };
    }
    throw error;
  }
};

export const withLastGoodState = <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean
) => {
  const pending = inFlight.get(key);
  if (pending) return pending as Promise<{ value: T; fromCache: boolean }>;
  const request = load(key, fetcher, shouldStore).finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
};

export const withLastGood = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean
): Promise<T> => {
  const { value } = await withLastGoodState(key, fetcher, shouldStore);
  return value;
};

export const withQuickLastGoodState = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean,
  maxAge = 60_000
): Promise<{ value: T; fromCache: boolean }> => {
  if (!lastGood.has(key)) return withLastGoodState(key, fetcher, shouldStore);
  const now = Date.now();
  const stale = now - (savedAt.get(key) ?? 0) >= maxAge;
  if (stale && now >= (retryAfter.get(key) ?? 0) && !inFlight.has(key)) {
    void withLastGoodState(key, fetcher, shouldStore)
      .then(({ value, fromCache }) => {
        if (fromCache && lastGood.has(key)) retryAfter.set(key, Date.now() + 30_000);
        else if (shouldStore && !shouldStore(value)) forget(key);
      })
      .catch(() => undefined);
  }
  return { value: lastGood.get(key) as T, fromCache: stale };
};

export const withQuickLastGood = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean,
  maxAge?: number
) => (await withQuickLastGoodState(key, fetcher, shouldStore, maxAge)).value;

export const withRecentLastGoodState = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  {
    usable,
    shouldStore,
    refreshWait = 1000
  }: {
    usable?: (value: T) => boolean;
    shouldStore?: (value: T) => boolean;
    refreshWait?: number;
  } = {}
): Promise<{ value: T; stale: boolean; refreshingUntil?: number }> => {
  const now = Date.now();
  const stamp = savedAt.get(key);
  const age = stamp === undefined ? Infinity : now - stamp;
  const value = lastGood.get(key) as T;
  const saved = age >= 0 && age < 300_000 && (!usable || usable(value));
  if (saved && age < 60_000) return { value, stale: false };
  if (now < (retryAfter.get(key) ?? 0)) {
    if (saved) return { value, stale: true };
    throw new Error('Saved data expired');
  }
  const refresh = withLastGoodState(key, fetcher, shouldStore).then((result) => {
    if (!result.fromCache) {
      if (shouldStore && !shouldStore(result.value)) forget(key);
      return { value: result.value, stale: false };
    }
    const stored = savedAt.get(key);
    if (stored !== undefined) {
      const failed = Date.now();
      retryAfter.set(key, Math.max(failed + 3000, Math.min(failed + 30_000, stored + 300_000)));
    }
    throw new Error('Saved data expired');
  });
  if (!saved) return refresh;
  try {
    return await within(refresh, refreshWait);
  } catch (error) {
    if (stamp !== undefined && Date.now() - stamp < 300_000 && savedAt.get(key) === stamp) {
      if (error instanceof DOMException && error.name === 'TimeoutError')
        return { value, stale: true, refreshingUntil: stamp + 300_000 };
      return { value, stale: true };
    }
    throw error;
  }
};

export const recentEntry = <T>(key: string, maxAge = 60_000) => {
  const cached = fresh.get(key);
  if (!cached) return;
  const age = Date.now() - cached.storedAt;
  if (age >= 0 && age < maxAge) return { value: cached.value as T, age, storedAt: cached.storedAt };
};

export const withFreshLastGoodState = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  maxAge = 60_000,
  shouldStore?: (value: T) => boolean
): Promise<{ value: T; fromCache: boolean }> => {
  const recent = recentEntry<T>(key, maxAge);
  if (recent) return { value: recent.value, fromCache: false };
  const cached = fresh.get(key);
  const started = Date.now();

  return withLastGoodState(key, fetcher, shouldStore)
    .then((result) => {
      if (!result.fromCache && fresh.get(key) === cached) {
        fresh.delete(key);
        if (shouldStore && !shouldStore(result.value)) {
          forget(key);
          return result;
        }
        fresh.set(key, { value: result.value, storedAt: started });
        if (fresh.size > MAX_ENTRIES) {
          const oldest = fresh.keys().next().value;
          if (oldest !== undefined) fresh.delete(oldest);
        }
      }
      return result;
    })
    .catch((error) => {
      if (cached) return { value: cached.value as T, fromCache: true };
      throw error;
    });
};

export const within = async <T>(promise: Promise<T>, ms: number, key?: string) => {
  const { promise: fallback, resolve, reject } = Promise.withResolvers<T>();
  const timer = setTimeout(
    () => {
      if (key && lastGood.has(key)) resolve(lastGood.get(key) as T);
      else reject(new DOMException('timeout', 'TimeoutError'));
    },
    key && lastGood.has(key) ? Math.min(ms, 50) : ms
  );
  try {
    return await Promise.race([promise, fallback]);
  } finally {
    clearTimeout(timer);
  }
};

export const withinLastGood = <T>(key: string, promise: Promise<T>, ms: number) =>
  within(promise, ms, key);
