import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const sessions = new Map();

createServer((req, res) => {
  const send = (status, body, headers = {}) => {
    res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    res.end(JSON.stringify(body));
  };
  const sid = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const role = sessions.get(sid);
  const login = /^\/api\/login\/(admin|user)$/.exec(req.url);

  if (req.method === 'POST' && login) {
    const id = randomUUID();
    sessions.set(id, login[1]);

    // add "; Secure" in a real HTTPS app
    return send(
      200,
      { role: login[1] },
      { 'Set-Cookie': `sid=${id}; HttpOnly; SameSite=Strict; Path=/` },
    );
  }

  if (req.url === '/api/salaries') {
    if (!role) return send(401, { error: 'Not logged in' });
    if (role !== 'admin') return send(403, { error: 'Admins only' });

    return send(200, [90000, 120000]);
  }

  if (req.method === 'GET' && req.url === '/api/me') {
    if (!role) return send(401, { error: 'Not logged in' });

    return send(200, role);
  }

  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/employees') {
    if (!role) return send(401, { error: 'Not logged in' });
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const names = ['Amina', 'Bilal', 'Chloe', 'Daniel', 'Elena', 'Farid'];

    return setTimeout(() => {
      if (q === 'x') return send(500, { error: 'Boom' });
      send(
        200,
        names.filter((n) => n.toLowerCase().includes(q)),
      );
    }, Math.random() * 1500);
  }

  send(404, { error: 'Not found' });
}).listen(3000, '127.0.0.1');
