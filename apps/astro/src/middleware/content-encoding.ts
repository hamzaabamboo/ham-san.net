import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const pack = promisify(gzip);

export const acceptsGzip = (request: Request) =>
  request.headers
    .get('accept-encoding')
    ?.split(',')
    .some((coding) => {
      const match = /^gzip(?:\s*;\s*q\s*=\s*([\d.]+))?$/i.exec(coding.trim());
      return match && Number(match[1] ?? 1) > 0;
    });

export const jsonFeed = async (request: Request, value: unknown, headers: HeadersInit) => {
  const body = JSON.stringify(value);
  const encoded = body.length >= 1024 && acceptsGzip(request);
  const result = new Headers(headers);
  result.set('Content-Type', 'application/json; charset=utf-8');
  result.set('Vary', 'Accept-Encoding');
  if (encoded) result.set('Content-Encoding', 'gzip');
  const payload =
    request.method === 'HEAD'
      ? null
      : encoded
        ? new Uint8Array(await pack(body, { level: 1 }))
        : body;
  return new Response(payload, { headers: result });
};
