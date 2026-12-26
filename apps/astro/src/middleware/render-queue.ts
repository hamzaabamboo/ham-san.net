import { getLangFromUrl, useTranslations } from '../i18n/utils';

export const busy = (request: Request) => {
  const t = useTranslations(getLangFromUrl(new URL(request.url)));
  return new Response(request.method === 'HEAD' ? null : String(t('home.section-unavailable')), {
    status: 503,
    headers: { 'Cache-Control': 'no-store', 'CDN-Cache-Control': 'no-store', 'Retry-After': '3' }
  });
};

export const renderQueue = (slots = 3, capacity = 24, patience = 3500) => {
  const line = new Set<(granted: boolean) => void>();
  let running = 0;

  const wait = (signal: AbortSignal) =>
    new Promise<boolean>((resolve) => {
      const finish = (granted: boolean) => {
        if (!line.delete(finish)) return;
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        resolve(granted);
      };
      const cancel = () => finish(false);
      const timer = setTimeout(cancel, patience);
      line.add(finish);
      signal.addEventListener('abort', cancel, { once: true });
    });

  return async (request: Request, render: () => Promise<Response>) => {
    if (request.signal.aborted) return busy(request);
    if (running < slots) running++;
    else if (line.size >= capacity || !(await wait(request.signal))) return busy(request);
    try {
      return request.signal.aborted ? busy(request) : await render();
    } finally {
      const next = line.values().next().value;
      if (next) next(true);
      else running--;
    }
  };
};
