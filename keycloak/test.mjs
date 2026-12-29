import { createHmac } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createMailSink } from 'node:net';
import { launch } from '../browser.mjs';

const version = process.argv[2];
const only = process.argv[3]?.split(',');
const pictures = new URL(`../results-keycloak-${version}/`, import.meta.url).pathname;
mkdirSync(pictures, { recursive: true });
const PASSWORD = process.env.TEST_PASSWORD;
const HOST = 'http://localhost:8098/realms/';
const auth = (realm = 'plain', client = 'app', back = 'http://127.0.0.1:8099/cb') => `${HOST}${realm}/protocol/openid-connect/auth?client_id=${client}&response_type=code&scope=openid&redirect_uri=${encodeURIComponent(back)}`;
const HOME = /8099.*code=/;
const EYE = '.ham-eye, [data-password-toggle]';

const app = createServer((_, response) => response.end('app')).listen(8099, '127.0.0.1');
const mail = createMailSink((socket) => {
  let letter = false;
  const answer = (line) => socket.write(`${line}\r\n`);
  answer('220 local');
  socket.on('error', () => {});
  socket.on('data', (data) => {
    for (const line of data.toString().split('\r\n').filter(Boolean)) {
      if (letter) { if (line === '.') { letter = false; answer('250 ok'); } }
      else if (/^DATA/i.test(line)) { letter = true; answer('354 go'); }
      else if (/^QUIT/i.test(line)) { answer('221 bye'); socket.end(); }
      else answer('250 local');
    }
  });
}).listen(8025);

const browser = await launch();
const report = [];
const note = (good, name, detail = '') => { const line = `${good ? 'ok  ' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`; report.push(good); console.log(line); };

const start = async (view = [1280, 800], options = {}) => {
  const { dpr = 1, ...rest } = options;
  const context = await browser.newContext({ viewport: { width: view[0], height: view[1] }, deviceScaleFactor: dpr, locale: 'en-US', colorScheme: 'light', timezoneId: 'Asia/Tokyo', ...rest });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.wrong = [];
  page.on('request', (request) => { const url = new URL(request.url()); if (/^http/.test(url.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) page.wrong.push(`asks ${url.hostname}`); });
  page.on('response', (response) => response.status() >= 404 && page.wrong.push(`${response.status()} ${response.url().split('?')[0].slice(-60)}`));
  page.on('pageerror', (error) => page.wrong.push(`script: ${error.message}`));
  return page;
};
const enter = async (page, user, password = PASSWORD) => { await page.fill('#username', user); await page.fill('#password', password); await page.click('#kc-login'); await page.waitForLoadState('load').catch(() => {}); };
const signIn = async (page, user, realm, client) => { await page.goto(auth(realm, client)); await enter(page, user); };
const text = (page, where) => page.locator(where).first().innerText().then((words) => words.replace(/\u200b/g, '').trim());
const code = (secret) => {
  const bits = [...secret.replace(/ /g, '')].map((letter) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(letter).toString(2).padStart(5, '0')).join('');
  const moment = Buffer.alloc(8);
  moment.writeBigInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)))).update(moment).digest();
  return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1e6).padStart(6, '0');
};
const toJapanese = async (page) => {
  const button = page.locator('button#kc-current-locale-link');
  if (await button.count()) await button.click();
  await page.locator('#kc-locale li a', { hasText: '日本語' }).click();
  await page.waitForLoadState('load');
};

const acts = {
  async show() {
    const page = await start([390, 844], { dpr: 2, isMobile: true, hasTouch: true });
    const picture = async (name) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); await page.screenshot({ path: `${pictures}show-${name}.png` }); };
    await page.goto(auth('today'));
    await page.reload();
    const old = await page.evaluate(() => [...document.styleSheets].map(({ href }) => href?.split('/').slice(-3).join('/')).join());
    note(version !== '21' || old === 'ham-today/css/ham.css', "today's look in the same Keycloak", old);
    await picture('today');
    await page.goto(auth());
    await picture('new');
    await enter(page, 'plain', 'not-the-password');
    note((await text(page, '#input-error')) === 'Invalid username or password.', 'shown: wrong password', await text(page, '#input-error'));
    await picture('wrong');
    await enter(page, 'plain');
    await page.waitForURL(HOME);
    note(true, 'shown: signed in, back in the app');
    await page.goto(`${HOST}plain/protocol/openid-connect/logout`);
    await picture('sign-out');
    await page.click('#kc-logout');
    await page.waitForLoadState('load');
    note((await text(page, 'h1')) === 'You are signed out', 'shown: signed out', await text(page, 'h1'));
    await picture('signed-out');
  },
  async 'sign in and out'() {
    const page = await start();
    await signIn(page, 'plain');
    await page.waitForURL(HOME);
    note(true, 'sign in returns to the app');
    await page.goto(`${HOST}plain/protocol/openid-connect/logout`);
    await page.click('#kc-logout');
    await page.waitForLoadState('load');
    note((await text(page, 'h1')) === 'You are signed out', 'sign out', await text(page, 'h1'));
    await page.goto(auth());
    note(await page.isVisible('#password'), 'the session is gone');
  },
  async 'without scripts'() {
    const page = await start([412, 915], { javaScriptEnabled: false });
    await signIn(page, 'plain');
    await page.waitForURL(HOME);
    note(true, 'sign in without scripts');
  },
  async 'keyboard only'() {
    const page = await start();
    await page.goto(auth());
    const order = [];
    for (let step = 0; step < 5; step++) { order.push(await page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label'))); await page.keyboard.press('Tab'); }
    note(order.join() === 'username,password,Show password,rememberMe,kc-login', 'Tab order', order.join(' > '));
    await page.fill('#username', 'plain');
    await page.fill('#password', PASSWORD);
    await page.click(EYE);
    note((await page.getAttribute('#password', 'type')) === 'text', 'the eye shows the password');
    await page.focus('#password');
    await page.keyboard.press('Enter');
    await page.waitForURL(HOME);
    note(true, 'Enter signs in');
  },
  async 'wrong password'() {
    const page = await start();
    await page.goto(auth());
    const hints = await page.evaluate(() => ['username', 'password'].map((id) => document.getElementById(id).autocomplete).join());
    note(hints === 'username,current-password', 'hints for password managers', hints);
    await enter(page, 'nobody-here', 'x');
    const read = await page.evaluate(() => ['username', 'password'].map((id) => document.getElementById(document.getElementById(id).getAttribute('aria-describedby'))?.innerText.trim()));
    note(read.every((words) => words === 'Invalid username or password.'), 'the error belongs to both fields', read.join(' / '));
  },
  async 'remember me'() {
    const page = await start();
    await page.goto(auth());
    await page.check('#rememberMe');
    await enter(page, 'plain');
    await page.waitForURL(HOME);
    const cookie = (await page.context().cookies(HOST)).find(({ name }) => name.startsWith('KEYCLOAK_IDENTITY'));
    note(cookie?.expires > 0, 'remember me is kept');
  },
  async 'Google button'() {
    const page = await start();
    await page.goto(auth());
    const answer = await page.context().request.get(new URL(await page.getAttribute('#social-google', 'href'), page.url()).href, { maxRedirects: 0 });
    note(/^https:\/\/accounts\.google\.com\/.*client_id=made-up/.test(answer.headers().location ?? ''), 'the Google button leads to Google');
  },
  async 'one-time code'() {
    const page = await start();
    await signIn(page, 'totp2');
    await page.click('#mode-manual');
    const secret = await text(page, '#kc-totp-secret-key');
    const first = code(secret);
    await page.fill('#totp', first);
    await page.fill('#userLabel', 'phone');
    await page.click('#saveTOTPBtn');
    await page.waitForURL(HOME);
    note(true, 'authenticator app set up');
    const again = await start();
    await signIn(again, 'totp2');
    await again.fill('#otp', '000000');
    await again.click('#kc-login');
    note(Boolean(await text(again, '#input-error-otp-code')), 'wrong code is refused', await text(again, '#input-error-otp-code'));
    await again.waitForFunction((before) => Math.floor(Date.now() / 30000) > before, Math.floor(Date.now() / 30000), { timeout: 40000 });
    await again.fill('#otp', code(secret));
    await again.click('#kc-login');
    await again.waitForURL(HOME);
    note(true, 'right code signs in');
  },
  async 'security key'() {
    const page = await start();
    const tools = await page.context().newCDPSession(page);
    await tools.send('WebAuthn.enable');
    await tools.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'usb', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    page.on('dialog', (dialog) => dialog.accept('test key'));
    await signIn(page, 'key');
    await page.click('#registerWebAuthn');
    await page.waitForURL(HOME);
    note(true, 'security key added');
  },
  async Japanese() {
    const page = await start([412, 915]);
    await page.goto(auth('open'));
    await toJapanese(page);
    note((await page.getAttribute('html', 'lang')) === 'ja' && (await text(page, 'h1')) === 'ログイン', 'the page turns Japanese', await text(page, 'h1'));
    await enter(page, 'nobody-here', 'x');
    note((await text(page, '#input-error')) === 'ユーザー名またはパスワードが違います。', 'Japanese error', await text(page, '#input-error'));
    await page.screenshot({ path: `${pictures}japanese-wrong.png`, fullPage: true });
  },
  async 'locked account'() {
    const page = await start();
    const answers = {};
    for (const lang of ['en', 'ja']) {
      await page.goto(auth('open'));
      if (lang === 'ja') await toJapanese(page);
      await enter(page, 'nobody-here', 'x');
      answers[`${lang} unknown`] = await text(page, '#input-error');
      for (let round = 0; round < 4; round++) await enter(page, 'locked', 'x');
      await enter(page, 'locked');
      answers[`${lang} locked`] = await text(page, '#input-error');
    }
    const same = answers['ja unknown'] === answers['ja locked'] && (version === '21' || answers['en unknown'] === answers['en locked']);
    note(same, 'a locked account does not give itself away', JSON.stringify(answers));
  },
};

const pages = {
  signin: (page) => page.goto(auth()),
  wrong: async (page) => { await page.goto(auth()); await enter(page, 'nobody-here', 'x'); },
  newpass: (page) => signIn(page, 'newpass'),
  profile: async (page) => { await signIn(page, 'profile'); await page.fill('#lastName', ''); await page.click('#kc-form-buttons [type=submit]'); await page.waitForSelector('[id^=input-error]'); },
  totp: (page) => signIn(page, 'totp'),
  key: (page) => signIn(page, 'key'),
  mail: (page) => signIn(page, 'mail', 'open'),
  logout: async (page) => { await signIn(page, 'plain'); await page.goto(`${HOST}plain/protocol/openid-connect/logout`); },
  'signed-out': async (page) => { await pages.logout(page); await page.click('#kc-logout'); await page.waitForLoadState('load'); },
  error: (page) => page.goto(auth('plain', 'app', 'https://example.test/')),
  expired: async (page) => { await signIn(page, 'newpass'); await page.goto(page.url().replace(/execution=[^&]+/, 'execution=UPDATE_PROFILE')); await page.waitForSelector('.ham-choices'); },
  'open-signin': (page) => page.goto(auth('open')),
  forgot: async (page) => { await page.goto(auth('open')); await page.getByText('Forgot your password?').click(); await page.waitForSelector('#kc-reset-password-form'); },
  'forgot-sent': async (page) => { await pages.forgot(page); await page.fill('#username', 'plain'); await page.click('[type=submit]'); await page.waitForSelector('.alert-success'); },
  register: async (page) => { await page.goto(auth('open')); await page.locator('#kc-registration a').click(); await page.waitForSelector('#kc-register-form'); },
  consent: (page) => signIn(page, 'plain', 'plain', 'consent'),
  'link-account': async (page) => { await page.goto(auth('open')); await page.click('#social-sister'); await enter(page, 'plain'); await page.waitForSelector('#linkAccount'); },
};
const EXPECTED = { error: /^400 /, expired: /^400 / };

for (const [name, act] of Object.entries(acts)) {
  if (only && !only.includes(name)) continue;
  const before = browser.contexts().length;
  await act().catch((problem) => note(false, name, problem.message.split('\n')[0]));
  for (const context of browser.contexts()) await context.close();
  if (before) note(false, name, 'a page of the test before was still open');
}
for (const [name, go] of Object.entries(pages)) for (const [width, height] of [[1440, 900], [412, 915], [320, 640]]) {
  if (only && !only.includes(name)) continue;
  const page = await start([width, height], width < 500 ? { isMobile: true, hasTouch: true } : {});
  try {
    await go(page);
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(() => ({ title: document.querySelector('h1')?.innerText ?? document.querySelector('#kc-attempted-username')?.innerText, styled: getComputedStyle(document.querySelector('.login-pf-page')).display === 'grid', font: document.fonts.check('700 16px Manrope'), wide: document.documentElement.scrollWidth > innerWidth, lang: document.documentElement.lang }));
    const wrong = page.wrong.filter((line) => !EXPECTED[name]?.test(line));
    await page.screenshot({ path: `${pictures}${name}-${width}.png`, fullPage: true });
    note(found.styled && found.font && !found.wide && found.lang && !wrong.length, `${name} ${width}`, [found.title, found.wide && 'too wide', !found.styled && 'no style', ...wrong].filter(Boolean).join(' | '));
  } catch (problem) {
    await page.screenshot({ path: `${pictures}${name}-${width}.png` }).catch(() => {});
    note(false, `${name} ${width}`, `${problem.message.split('\n')[0]} at ${page.url().slice(0, 110)}`);
  }
  await page.context().close();
}
await browser.close();
app.close(); app.closeAllConnections(); mail.close();
console.log(`Keycloak ${version}: ${report.filter(Boolean).length} of ${report.length} checks good`);
process.exit(report.every(Boolean) ? 0 : 1);
