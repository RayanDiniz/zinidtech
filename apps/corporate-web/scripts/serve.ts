/**
 * Servidor estático local para visualizar o resultado de `npm run build`.
 * Uso apenas em desenvolvimento: não é o servidor de produção.
 * Variáveis: PORT (padrão 4173) e SERVE_DIR (padrão dist).
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// SERVE_DIR (relativo ao app) permite visualizar outra pasta de saída; o padrão é dist.
const root = resolve(appDir, process.env.SERVE_DIR ?? 'dist');
const port = Number(process.env.PORT ?? 4173);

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

const server = createServer(async (req, res) => {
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
  console.log(`Servindo ${root} em http://127.0.0.1:${port}`);
});
