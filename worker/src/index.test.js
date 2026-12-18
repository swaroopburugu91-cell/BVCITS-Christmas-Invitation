import { strict as assert } from 'node:assert';
import { afterEach, test } from 'node:test';
import handler, { derivePasswordHash } from './index.js';

class MemoryKV {
  values = new Map();

  async get(key, type) {
    const value = this.values.get(key);
    if (value === undefined) return null;
    return type === 'json' ? JSON.parse(value) : value;
  }

  async put(key, value) {
    this.values.set(key, value);
  }

  async delete(key) {
    this.values.delete(key);
  }
}

const password = 'correct-horse-battery-staple';
const salt = 'test-salt';
const env = {
  EVENTS: new MemoryKV(),
  ALLOWED_ORIGIN: 'https://swaroopburugu91-cell.github.io',
  ADMIN_USERNAME: 'admin',
  ADMIN_PASSWORD_SALT: salt,
  ADMIN_PASSWORD_HASH: await derivePasswordHash(password, salt)
};

afterEach(() => {
  env.EVENTS.values.clear();
});

function request(path, { method = 'GET', body, token, origin = env.ALLOWED_ORIGIN } = {}) {
  const headers = { Origin: origin };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return new Request(`https://worker.example${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('public event configuration has a default and allows the published site', async () => {
  const result = await handler.fetch(request('/api/config'), env);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get('Access-Control-Allow-Origin'), env.ALLOWED_ORIGIN);
  assert.equal((await result.json()).isoDateTime, '2026-12-22T14:00');
});

test('rejects writes without an administrator session', async () => {
  const session = await handler.fetch(request('/api/session'), env);
  assert.equal(session.status, 401);
  const result = await handler.fetch(request('/api/config', {
    method: 'POST',
    body: { isoDateTime: '2026-12-22T14:00', venue: 'Auditorium' }
  }), env);
  assert.equal(result.status, 401);
});

test('rejects incorrect credentials and throttles repeated attempts', async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await handler.fetch(request('/api/login', {
      method: 'POST',
      body: { username: 'admin', password: 'wrong-password' }
    }), env);
    assert.equal(result.status, 401);
  }
  const limited = await handler.fetch(request('/api/login', {
    method: 'POST',
    body: { username: 'admin', password }
  }), env);
  assert.equal(limited.status, 429);
});

test('administrator can sign in and update shared event settings', async () => {
  const login = await handler.fetch(request('/api/login', {
    method: 'POST',
    body: { username: 'admin', password }
  }), env);
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const session = await handler.fetch(request('/api/session', { token }), env);
  assert.equal(session.status, 200);
  const update = await handler.fetch(request('/api/config', {
    method: 'POST',
    token,
    body: { isoDateTime: '2026-12-22T16:30', venue: 'Main Auditorium' }
  }), env);
  assert.equal(update.status, 200);
  assert.deepEqual(await (await handler.fetch(request('/api/config'), env)).json(), {
    isoDateTime: '2026-12-22T16:30',
    venue: 'Main Auditorium'
  });
});

test('rejects invalid dates and origins', async () => {
  const login = await handler.fetch(request('/api/login', {
    method: 'POST',
    body: { username: 'admin', password }
  }), env);
  const { token } = await login.json();
  const invalidDate = await handler.fetch(request('/api/config', {
    method: 'POST',
    token,
    body: { isoDateTime: '2026-02-31T14:00', venue: 'Auditorium' }
  }), env);
  assert.equal(invalidDate.status, 400);
  const untrustedOrigin = await handler.fetch(request('/api/config', {
    origin: 'https://attacker.example'
  }), env);
  assert.equal(untrustedOrigin.status, 403);
});

test('changing the password salt revokes existing administrator sessions', async () => {
  const login = await handler.fetch(request('/api/login', {
    method: 'POST',
    body: { username: 'admin', password }
  }), env);
  const { token } = await login.json();
  env.ADMIN_PASSWORD_SALT = 'rotated-salt';
  const oldSession = await handler.fetch(request('/api/session', { token }), env);
  assert.equal(oldSession.status, 401);
});
