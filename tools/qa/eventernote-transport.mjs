import { readFileSync } from 'node:fs';

const originalFetch = globalThis.fetch;
const originalNow = Date.now;
Date.now = () => {
  try {
    return Number(readFileSync(process.env.QA_CLOCK_FILE, 'utf8'));
  } catch {
    return originalNow();
  }
};
globalThis.fetch = (input, options) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (url.origin !== 'https://www.eventernote.com') {
    throw new Error('External requests are disabled in the isolated verification runtime');
  }
  const destination = new URL(url.pathname + url.search, process.env.QA_UPSTREAM);
  return originalFetch(destination, options);
};
