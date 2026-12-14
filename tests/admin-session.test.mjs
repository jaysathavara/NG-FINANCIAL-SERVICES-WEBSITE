import test from 'node:test';
import assert from 'node:assert/strict';
import {account,issueSession,readSession,sessionSeconds} from '../lib/admin-session.ts';

const secret='test'.repeat(10);
test('approved Google addresses retain roles and others cannot access admin',async()=>{
  for(const [email,role] of [
    ['shivamshukl280@gmail.com','owner'],
    ['ngfinance212@gmail.com','owner'],
    ['riasathwara191@gmail.com','advisor']
  ]){
    const token=await issueSession(email,secret);
    assert.deepEqual(await readSession(token,secret),{email,role});
    assert.equal(account(email.toUpperCase()).role,role);
  }
  for(const email of ['seedy@sites.test','unknown@example.com']){
    assert.equal(await readSession(await issueSession(email,secret),secret),null);
  }
});
test('rejects changed, expired and incorrectly signed sessions',async t=>{
  t.mock.timers.enable({apis:['Date'],now:1000});
  const token=await issueSession('ngfinance212@gmail.com',secret);
  assert.equal(await readSession('a'+token,secret),null);
  assert.equal(await readSession(token,secret+'!'),null);
  assert.equal(await readSession(token,''),null);
  t.mock.timers.tick(sessionSeconds*1000);
  assert.equal(await readSession(token,secret),null);
});
