import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from './build.ts';
import { configFromEnv } from './config.ts';
import { ContentError, loadContent } from './content.ts';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(appRoot, '..', '..');

try {
  const cfg = configFromEnv();
  const content = await loadContent(join(appRoot, 'content'));
  const { files } = await buildSite(cfg, content, { appRoot, repoRoot, outDir: join(appRoot, 'dist') });
  console.log(`Site gerado em apps/corporate-web/dist (${files.length} arquivos)`);
  console.log(`  URL do site: ${cfg.siteUrl}`);
  console.log(`  Academy:     ${cfg.academyUrl}`);
  console.log(`  API:         ${cfg.siteUrl}/api (mesmo endereço do site)`);
  console.log(`  Indexação:   ${cfg.allowIndexing ? 'permitida' : 'bloqueada (noindex e robots.txt)'}`);
  console.log(`  Serviços publicados: ${content.services.length}`);
} catch (err) {
  console.error(err instanceof ContentError ? `Erro no conteúdo: ${err.message}` : err);
  process.exitCode = 1;
}
