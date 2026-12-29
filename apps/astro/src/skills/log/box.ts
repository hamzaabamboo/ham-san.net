const memory = new Map<string, string>();

/** What the app keeps on the device. A browser may block storage, and it may be full: then everything lasts until the page is closed. */
export const box = {
  get: (key: string) => {
    if (memory.has(key)) return memory.get(key)!;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
  }
};
