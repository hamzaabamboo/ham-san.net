import { withFailureDelay, withRecentLastGoodState, within } from './cms-cache';
import { directoryCache, directoryExpiry } from './directory-cache';

export const createDetailReader = () => {
  const started = Date.now();
  let partial = false;
  let refreshingUntil = Infinity;

  const load = async <T>(
    key: string,
    read: () => Promise<T>,
    shouldStore?: (value: T) => boolean
  ) => {
    const saved = await withRecentLastGoodState(key, () => withFailureDelay(key, read), {
      shouldStore,
      refreshWait: 50
    });
    if (saved.stale) refreshingUntil = Math.min(refreshingUntil, saved.refreshingUntil ?? 0);
    return saved.value;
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

  const refreshing = () => refreshingUntil < Infinity;

  const cache = (complete: boolean, listStale = false) =>
    directoryCache(
      directoryExpiry(
        started,
        complete && !partial ? { stale: listStale || refreshing(), refreshingUntil } : null
      )
    );

  return {
    load,
    cache,
    optional,
    get partial() {
      return partial || refreshing();
    }
  };
};
