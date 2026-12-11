/**
 * Servidor estático local para visualizar o resultado de `npm run build`.
 * Uso apenas em desenvolvimento: não é o servidor de produção.
 * Variáveis: PORT (padrão 4173), SERVE_DIR (padrão dist) e API_DEV_URL (padrão http://127.0.0.1:3000).
 *
 * Como em produção, tudo o que começa com /api é repassado à API institucional (apps/corporate-api),
 * então o formulário de contato funciona no mesmo endereço, sem CORS.
 */
import { createServer, request as httpRequest } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// SERVE_DIR (relativo ao app) permite visualizar outra pasta de saída; o padrão é dist.
const root = resolve(appDir, process.env.SERVE_DIR ?? 'dist');
const port = Number(process.env.PORT ?? 4173);
const apiTarget = new URL(process.env.API_DEV_URL ?? 'http://127.0.0.1:3000');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function resolveFile(urlPath: string): Promise<string | null> {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/');
  const target = normalize(join(root, decoded));
  if (target !== root && !target.startsWith(root + sep)) return null;
  try {
    const info = await stat(target);
    if (info.isDirectory()) return join(target, 'index.html');
    return target;
  } catch {
    return null;
  }
}

function proxyToApi(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse): void {
  const upstream = httpRequest(
    { hostname: apiTarget.hostname, port: apiTarget.port, path: req.url, method: req.method, headers: { ...req.headers, host: apiTarget.host } },
    (answer) => {
      res.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(res);
    },
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ success: false, message: 'API institucional fora do ar em desenvolvimento.', data: null, meta: { code: 'BAD_GATEWAY' } }));
  });
  req.pipe(upstream);
}

const server = createServer(async (req, res) => {
  if (req.url === '/api' || req.url?.startsWith('/api/')) {
    proxyToApi(req, res);
    return;
  }
  try {
    let file = await resolveFile(req.url ?? '/');
    let status = 200;
    if (file === null) {
      file = join(root, '404.html');
      status = 404;
    }
    const data = await readFile(file);
    res.writeHead(status, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Erro interno');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Servindo ${root} em http://127.0.0.1:${port} (/api -> ${apiTarget.origin})`);
});
