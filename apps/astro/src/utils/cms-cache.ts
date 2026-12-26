const lastGood = new Map<string, unknown>();
const savedAt = new Map<string, number>();
const retryAfter = new Map<string, number>();
const MAX_ENTRIES = 256;
const fresh = new Map<string, { value: unknown; storedAt: number }>();
const inFlight = new Map<string, Promise<{ value: unknown; fromCache: boolean }>>();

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

export const withQuickLastGood = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  shouldStore?: (value: T) => boolean,
  maxAge = 60_000
): Promise<T> => {
  if (!lastGood.has(key)) return withLastGood(key, fetcher, shouldStore);
  const now = Date.now();
  if (
    now - (savedAt.get(key) ?? 0) >= maxAge &&
    now >= (retryAfter.get(key) ?? 0) &&
    !inFlight.has(key)
  ) {
    void withLastGoodState(key, fetcher, shouldStore)
      .then(({ value, fromCache }) => {
        if (fromCache && lastGood.has(key)) retryAfter.set(key, Date.now() + 30_000);
        else if (shouldStore && !shouldStore(value)) forget(key);
      })
      .catch(() => undefined);
  }
  return lastGood.get(key) as T;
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
