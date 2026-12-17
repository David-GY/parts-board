import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = new Map([
  ['html', 'text/html; charset=utf-8'],
  ['css', 'text/css; charset=utf-8'],
  ['js', 'text/javascript; charset=utf-8'],
]);
const port = Number(process.argv[2] ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Provide a valid TCP port.');

await build();
const server = createServer(async (request, response) => {
  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const allowed = /^(?:\/|\/index\.html|\/app\/(?:board\.css|board\.js|icons\.js|catalog\.js|workspace\.js|tuning\.js|reels\.js|compare\.js))$/;
    if (!allowed.test(pathname)) {
      response.writeHead(404).end('File not found');
      return;
    }
    const name = pathname === '/' ? '/index.html' : pathname;
    const file = resolve(root, '.' + name);
    const withinRoot = relative(root, file);
    if (isAbsolute(withinRoot) || withinRoot.startsWith('..')) {
      response.writeHead(404).end('File not found');
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': types.get(name.split('.').at(-1)),
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    }).end(method === 'GET' ? body : undefined);
  } catch {
    response.writeHead(400).end('Request could not be served');
  }
});
server.listen(port, '127.0.0.1', () => {
  console.log('Parts Board is running at http://127.0.0.1:' + server.address().port + '/');
});

