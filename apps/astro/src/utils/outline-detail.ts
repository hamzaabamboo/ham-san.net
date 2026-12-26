import { withFailureDelay, withRecentLastGoodState, within } from './cms-cache';
import { directoryCache, directoryExpiry } from './directory-cache';

export const createDetailReader = () => {
  const started = Date.now();
  let partial = false;

  const load = async <T>(
    key: string,
    read: () => Promise<T>,
    shouldStore?: (value: T) => boolean
  ) => {
    const { value, stale } = await withRecentLastGoodState(key, () => withFailureDelay(key, read), {
      shouldStore,
      refreshWait: 50
    });
    if (stale) partial = true;
    return value;
  };

  const optional = async <T>(request: Promise<T>) => {
    try {
      const value = await within(request, 2500);
      if (value == null) partial = true;
      return value;
    } catch {
      partial = true;
      return null;
    }
  };

  const cache = (complete: boolean) =>
    directoryCache(complete ? directoryExpiry(started, { stale: partial }) : 0);

  return {
    load,
    cache,
    optional,
    get partial() {
      return partial;
    }
  };
};
