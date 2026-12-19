const DEFAULT_EVENT = {
  isoDateTime: '2026-12-22T14:00',
  venue: 'Bonam Venkata Chalamayya Institute of Technology & Science Main Auditorium / Campus Grounds, Amalapuram'
};

const SESSION_TTL_SECONDS = 8 * 60 * 60;
const LOGIN_ATTEMPT_TTL_SECONDS = 15 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const PASSWORD_ITERATIONS = 100000;
const encoder = new TextEncoder();

function response(status, payload, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
}

function getCorsHeaders(origin, allowedOrigin) {
  if (origin !== allowedOrigin) return null;
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin'
  };
}

async function readJson(request) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().startsWith('application/json')) return null;
  const text = await request.text();
  if (text.length > 4096) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function derivePasswordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const digest = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: PASSWORD_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function authorize(request, env) {
  const authorization = request.headers.get('Authorization') || '';
  const match = /^Bearer ([A-Za-z0-9_-]{40,50})$/.exec(authorization);
  if (!match) return false;
  const key = `session:${await sha256(match[1])}`;
  const sessionSalt = await env.EVENTS.get(key);
  return Boolean(sessionSalt && constantTimeEqual(sessionSalt, env.ADMIN_PASSWORD_SALT));
}

function validDateTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const [date, time] = value.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const parsed = new Date(year, month - 1, day, hour, minute);
  return parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day &&
    parsed.getHours() === hour &&
    parsed.getMinutes() === minute;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const corsHeaders = getCorsHeaders(origin, env.ALLOWED_ORIGIN);
    if (!corsHeaders) return new Response('Forbidden', { status: 403 });

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const { pathname } = new URL(request.url);

    if (pathname === '/api/config' && request.method === 'GET') {
      const config = await env.EVENTS.get('event-config', 'json');
      return response(200, config || DEFAULT_EVENT, corsHeaders);
    }

    if (pathname === '/api/login' && request.method === 'POST') {
      const body = await readJson(request);
      if (!body || typeof body.username !== 'string' || typeof body.password !== 'string' ||
          body.username.length > 100 || body.password.length > 200) {
        return response(400, { error: 'Enter a valid username and password.' }, corsHeaders);
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const attemptsKey = `login-attempts:${await sha256(ip)}`;
      const attempts = await env.EVENTS.get(attemptsKey, 'json') || { count: 0 };
      if (attempts.count >= MAX_LOGIN_ATTEMPTS) {
        return response(429, { error: 'Too many sign-in attempts. Try again in 15 minutes.' }, corsHeaders);
      }
      await env.EVENTS.put(
        attemptsKey,
        JSON.stringify({ count: attempts.count + 1 }),
        { expirationTtl: LOGIN_ATTEMPT_TTL_SECONDS }
      );

      const submittedHash = await derivePasswordHash(body.password, env.ADMIN_PASSWORD_SALT);
      const usernameMatches = body.username === env.ADMIN_USERNAME;
      const passwordMatches = constantTimeEqual(submittedHash, env.ADMIN_PASSWORD_HASH);
      if (!usernameMatches || !passwordMatches) {
        return response(401, { error: 'Incorrect username or password.' }, corsHeaders);
      }

      await env.EVENTS.delete(attemptsKey);
      const token = randomToken();
      await env.EVENTS.put(`session:${await sha256(token)}`, env.ADMIN_PASSWORD_SALT, {
        expirationTtl: SESSION_TTL_SECONDS
      });
      return response(200, { token, expiresIn: SESSION_TTL_SECONDS }, corsHeaders);
    }

    if (pathname === '/api/session' && request.method === 'GET') {
      if (!(await authorize(request, env))) {
        return response(401, { error: 'Administrator sign-in required.' }, corsHeaders);
      }
      return response(200, { authenticated: true }, corsHeaders);
    }

    if (pathname === '/api/logout' && request.method === 'POST') {
      const authorization = request.headers.get('Authorization') || '';
      const match = /^Bearer ([A-Za-z0-9_-]{40,50})$/.exec(authorization);
      if (match) await env.EVENTS.delete(`session:${await sha256(match[1])}`);
      return response(200, { ok: true }, corsHeaders);
    }

    if (pathname === '/api/config' && request.method === 'POST') {
      if (!(await authorize(request, env))) {
        return response(401, { error: 'Administrator sign-in required.' }, corsHeaders);
      }
      const body = await readJson(request);
      if (!body || !validDateTime(body.isoDateTime) ||
          typeof body.venue !== 'string' || body.venue.trim().length === 0 || body.venue.length > 200) {
        return response(400, { error: 'Enter a valid event date, time, and venue.' }, corsHeaders);
      }

      const config = { isoDateTime: body.isoDateTime, venue: body.venue.trim() };
      await env.EVENTS.put('event-config', JSON.stringify(config));
      return response(200, { ok: true, config }, corsHeaders);
    }

    return response(404, { error: 'Not found.' }, corsHeaders);
  }
};
