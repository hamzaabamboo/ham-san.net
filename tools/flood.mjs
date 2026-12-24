import http from 'node:http';

const [base = 'http://127.0.0.1:4392', seconds = '6', wide = '100'] = process.argv.slice(2);
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(`${base}/`))
  throw new Error('Only floods a copy on this machine');
const paths = ['', '/projects', '/notes', '/hobbies', '/events', '/about', '/contact'].flatMap(
  (page) => ['en', 'ja', 'th'].map((locale) => `/${locale}${page}`)
);
const agent = new http.Agent({ keepAlive: true, maxSockets: Number(wide) });
const end = Date.now() + Number(seconds) * 1000;
const times = [];
let failed = 0;
let asked = 0;

const ask = () =>
  new Promise((done) => {
    const started = performance.now();
    const headers = { 'accept-encoding': 'gzip' };
    http
      .get(base + paths[asked++ % paths.length], { agent, headers }, (answer) => {
        answer.resume();
        answer.on('end', () => {
          if (answer.statusCode === 200) times.push(performance.now() - started);
          else failed++;
          done();
        });
      })
      .on('error', () => {
        failed++;
        done();
      });
  });

await Promise.all(
  Array.from({ length: Number(wide) }, async () => {
    while (Date.now() < end) await ask();
  })
);
times.sort((a, b) => a - b);
const [middle, slowest] = [times[times.length >> 1], times.at(-1)].map(Math.round);
console.log(
  `${Math.round(times.length / seconds)} answers a second, usually ${middle} ms, slowest ${slowest} ms, failed ${failed}`
);
process.exit(Number(failed > 0));
