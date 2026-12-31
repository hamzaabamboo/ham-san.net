import { withFailureDelay, withRecentLastGoodState, within } from './cms-cache';
import { directoryCache, directoryExpiry, type DirectoryRead } from './directory-cache';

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

  const cache = (complete: boolean, list?: DirectoryRead | null) => {
    const until = Math.min(refreshingUntil, list?.stale ? (list.refreshingUntil ?? 0) : Infinity);
    return directoryCache(
      directoryExpiry(
        started,
        complete && !partial ? { stale: until < Infinity, refreshingUntil: until } : null
      )
    );
  };

  return {
    load,
    cache,
    optional,
    get partial() {
      return partial || refreshingUntil < Infinity;
    }
  };
};
