import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';
import {Miniflare, Response} from 'miniflare';
import {readSession, sessionCookie} from '../lib/admin-session.ts';

const root = resolve('dist/server');
const config = JSON.parse(readFileSync(resolve(root, 'wrangler.json'), 'utf8'));
const endpoint = 'https://ngfinance.co.in/api/auth/google';
const secret = 'local-only-test-signing-key'.repeat(2);

test('built Worker exchanges the Google code and sets a usable admin cookie', async t => {
  const calls = [];
  let email = 'ngfinance212@gmail.com';
  let redirectToken = false;
  const worker = new Miniflare({
    modulesRoot: root,
    modules: [config.main, ...readdirSync(root, {recursive:true})
      .filter(file => file !== config.main && /\.m?js$/.test(file))]
      .map(path => ({type:'ESModule', path:resolve(root, path)})),
    compatibilityDate: config.compatibility_date,
    compatibilityFlags: config.compatibility_flags,
    bindings: {
      GOOGLE_OAUTH_CLIENT_ID: 'test-client',
      GOOGLE_OAUTH_CLIENT_SECRET: 'test-secret',
      ADMIN_SESSION_SECRET: secret,
    },
    // All outbound requests are intercepted. No real credentials or Google account.
    outboundService: async req => {
      calls.push(req.url);
      if (req.url === 'https://oauth2.googleapis.com/token') {
        if (redirectToken) return Response.redirect('https://example.invalid/');
        const body = new URLSearchParams(await req.text());
        assert.equal(body.get('code'), 'test/code');
        assert.equal(body.get('redirect_uri'), endpoint);
        assert.equal(body.get('client_secret'), 'test-secret');
        assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'), challenge);
        return Response.json({access_token: 'test-token'});
      }
      assert.equal(req.url, 'https://openidconnect.googleapis.com/v1/userinfo');
      assert.equal(req.headers.get('Authorization'), 'Bearer test-token');
      return Response.json({email, email_verified: true});
    },
  });
  t.after(() => worker.dispose());
  let challenge;
  async function login() {
    const start = await worker.dispatchFetch(endpoint+'?action=start', {redirect:'manual'});
    const params = new URL(start.headers.get('location')).searchParams;
    challenge = params.get('code_challenge');
    const cookie = start.headers.get('set-cookie').split(';')[0];
    const query = new URLSearchParams({state:params.get('state'), code:'test/code'});
    return worker.dispatchFetch(endpoint+'?'+query, {redirect:'manual', headers:{cookie}});
  }
  const success = await login();
  assert.equal(success.headers.get('location'), 'https://ngfinance.co.in/admin');
  assert.equal(calls.length, 2);
  const session = success.headers.getSetCookie().find(c => c.startsWith(sessionCookie+'='));
  assert.ok(session);
  const cookie = session.split(';')[0];
  assert.equal((await readSession(cookie.slice(sessionCookie.length+1), secret)).role, 'owner');
  const page = await worker.dispatchFetch('https://ngfinance.co.in/admin', {headers:{cookie}});
  assert.equal(page.status, 200);
  assert.doesNotMatch(await page.text(), /Sign in with Google/);
  email = 'unlisted@example.invalid';
  const denied = await login();
  assert.match(denied.headers.get('location'), /login=denied/);
  assert.ok(!denied.headers.get('set-cookie').includes(sessionCookie));
  redirectToken = true;
  calls.length = 0;
  const failed = await login();
  assert.match(failed.headers.get('location'), /login=retry/);
  assert.deepEqual(calls, ['https://oauth2.googleapis.com/token']);
});
