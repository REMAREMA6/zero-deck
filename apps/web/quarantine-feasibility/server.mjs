import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(process.cwd(), 'quarantine-feasibility');
const server = createServer(async (request, response) => {
  if (request.url !== '/' && request.url !== '/index.html') {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const html = await readFile(resolve(root, 'index.html'));
    response.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'",
    });
    response.end(html);
  } catch {
    response.writeHead(500).end('Probe page unavailable');
  }
});
server.listen(4177, '127.0.0.1', () => {
  process.stdout.write('Quarantine feasibility probe listening on http://127.0.0.1:4177\n');
});
