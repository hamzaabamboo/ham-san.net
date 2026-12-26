import { withFailureDelay, withQuickLastGoodState, within } from './cms-cache';

export const createDetailReader = () => {
  let partial = false;

  const load = async <T>(
    key: string,
    read: () => Promise<T>,
    shouldStore?: (value: T) => boolean
  ) => {
    const { value, fromCache } = await withQuickLastGoodState(
      key,
      () => withFailureDelay(key, read),
      shouldStore
    );
    if (fromCache) partial = true;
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

  return {
    load,
    optional,
    get partial() {
      return partial;
    }
  };
};
