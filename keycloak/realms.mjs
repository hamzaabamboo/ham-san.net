import { mkdirSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const password = process.env.TEST_PASSWORD;
if (!password) throw new Error('TEST_PASSWORD is missing');
const link = randomBytes(16).toString('hex');
const app = 'http://127.0.0.1:8099/';
const user = (username, ...requiredActions) => ({ username, enabled: true, email: `${username}@example.test`, emailVerified: username !== 'mail', firstName: 'Test', lastName: 'Person', requiredActions, credentials: [{ type: 'password', value: password, temporary: false }] });
const client = (clientId, more = {}) => ({ clientId, name: 'Made-up app', publicClient: true, standardFlowEnabled: true, redirectUris: [`${app}*`], baseUrl: app, attributes: { 'post.logout.redirect.uris': '+' }, ...more });
const realm = (name, more = {}) => ({
  realm: name, displayName: 'Test', enabled: true, loginTheme: 'ham', sslRequired: 'none', rememberMe: true, loginWithEmailAllowed: true,
  clients: [client('app'), client('consent', { consentRequired: true })],
  identityProviders: [{ alias: 'google', providerId: 'google', enabled: true, config: { clientId: 'made-up', clientSecret: 'made-up' } }],
  users: [user('plain'), user('newpass', 'UPDATE_PASSWORD'), user('profile', 'UPDATE_PROFILE'), user('totp', 'CONFIGURE_TOTP'), user('totp2', 'CONFIGURE_TOTP'), user('key', 'webauthn-register'), user('key2', 'webauthn-register'), user('mail', 'VERIFY_EMAIL')],
  ...more,
});

const plain = realm('plain');
plain.clients.push({ clientId: 'sister', secret: link, publicClient: false, redirectUris: ['http://localhost:8098/*'] });
const open = realm('open', {
  registrationAllowed: true, resetPasswordAllowed: true,
  internationalizationEnabled: true, supportedLocales: ['en', 'ja'], defaultLocale: 'en',
  bruteForceProtected: true, permanentLockout: false, failureFactor: 3, waitIncrementSeconds: 300, maxFailureWaitSeconds: 300, quickLoginCheckMilliSeconds: 0,
  smtpServer: { host: 'host.docker.internal', port: '8025', from: 'keycloak@example.test' },
});
open.users.push(user('locked'));
const inside = 'http://127.0.0.1:8080/realms/plain/protocol/openid-connect';
open.identityProviders.push({ alias: 'sister', displayName: 'Test link', providerId: 'oidc', enabled: true, config: { clientId: 'sister', clientSecret: link, clientAuthMethod: 'client_secret_post', authorizationUrl: 'http://localhost:8098/realms/plain/protocol/openid-connect/auth', tokenUrl: `${inside}/token`, userInfoUrl: `${inside}/userinfo`, disableUserInfo: 'true', defaultScope: 'openid email profile' } });

const folder = new URL('import/', import.meta.url);
mkdirSync(folder, { recursive: true });
for (const each of [plain, open, realm('today', { loginTheme: 'ham-today' })]) writeFileSync(new URL(`${each.realm}-realm.json`, folder), JSON.stringify(each));
