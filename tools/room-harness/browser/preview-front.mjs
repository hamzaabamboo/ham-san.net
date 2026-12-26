import { createServer, request } from 'node:http';
import { Readable } from 'node:stream';

const port = Number(process.env.PORT);
const inner = port + 10000;
process.env.PORT = String(inner);
const { serve } = await import(new URL('./server.mjs', import.meta.url));
await serve({ warmup: false });

createServer(async (asked, answer) => {
  const media = '/dev-media/';
  if (asked.url.startsWith(media)) {
    try {
      const found = await fetch(`https://s3.ham-san.net/${asked.url.slice(media.length)}`);
      answer.writeHead(found.status, {
        'content-type': found.headers.get('content-type') ?? 'application/octet-stream',
        'cache-control': 'public, max-age=86400'
      });
      return Readable.fromWeb(found.body).pipe(answer);
    } catch {
      return answer.writeHead(502).end();
    }
  }
  const { method, headers, url: path } = asked;
  const passed = request({ host: '127.0.0.1', port: inner, method, headers, path }, (reply) => {
    answer.writeHead(reply.statusCode, reply.headers);
    reply.pipe(answer);
  });
  passed.on('error', () => answer.writeHead(502).end());
  asked.pipe(passed);
}).listen(port, '127.0.0.1');
