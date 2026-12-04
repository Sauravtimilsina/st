// Cloudflare Worker entry point.
// Static files in /public are served directly by Cloudflare. This code only runs for /api/*.
// POST /api/contact returns the email or phone number from encrypted secrets, so they are
// never stored in the website code or in the GitHub repository.
// Set CONTACT_EMAIL and CONTACT_PHONE as secrets (see README).

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
};

function reply(status, body) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

async function handleContact(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
  }
  const url = new URL(request.url);

  // Only this website may call the endpoint (blocks other sites and simple scripts).
  if (request.headers.get('Origin') !== url.origin) return reply(403, { error: 'forbidden' });
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return reply(403, { error: 'forbidden' });
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return reply(415, { error: 'unsupported' });

  const text = await request.text();
  if (text.length > 100) return reply(413, { error: 'too large' });
  let body;
  try { body = JSON.parse(text); } catch { return reply(400, { error: 'bad request' }); }

  // Allow-list: only these two values can ever be requested.
  const value = body && body.t === 'email' ? env.CONTACT_EMAIL
              : body && body.t === 'phone' ? env.CONTACT_PHONE
              : null;
  if (!value) return reply(404, { error: 'not available' });
  return reply(200, { v: String(value).trim() });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') return handleContact(request, env);
    if (pathname.startsWith('/api/')) return reply(404, { error: 'not found' });
    return env.ASSETS.fetch(request);
  },
};
