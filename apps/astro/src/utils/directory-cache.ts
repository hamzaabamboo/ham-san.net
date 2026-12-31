export type DirectoryRead = { stale: boolean; refreshingUntil?: number };

export const directoryExpiry = (started: number, result: DirectoryRead | null) => {
  if (!result) return 0;
  return result.stale ? Math.min(started + 60_000, result.refreshingUntil ?? 0) : started + 240_000;
};

export const directoryCache = (until: number, limit = 240) => {
  const seconds = Math.min(limit, Math.floor((until - Date.now()) / 1000));
  const policy = (age: number) => `public, max-age=${age}, must-revalidate`;
  if (seconds < 1) return { cdn: 'no-store', page: 'no-store', feed: 'no-store' };
  return {
    cdn: policy(seconds),
    page: policy(0),
    feed: policy(Math.min(seconds, 60)),
    expires: new Date(until).toUTCString()
  };
};
