import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { buildSite } from '../src/build.ts';
import { appRoot, buildTo, fixtureContent, listHtml, repoRoot, seedContent, testConfig, type Built } from './helpers.ts';

const exists = (p: string) =>
  access(p).then(
    () => true,
    () => false,
  );

function meta(doc: string, attr: 'name' | 'property', key: string): string | undefined {
  const m = new RegExp(`<meta ${attr}="${key}" content="([^"]*)">`).exec(doc);
  return m?.[1];
}

function jsonLd(doc: string): Record<string, unknown>[] {
  return [...doc.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1] as string));
}

describe('build com serviços (dados fictícios)', () => {
  let b: Built;
  let pages: string[];
  before(async () => {
    b = await buildTo(fixtureContent());
    pages = await listHtml(b.dir);
  });
  after(() => b.cleanup());

  it('gera as páginas esperadas e só as dos serviços publicados', () => {
    assert.deepEqual(pages, [
      '404.html',
      'contato/index.html',
      'index.html',
      'privacidade/index.html',
      'servicos/index.html',
      'servicos/servico-a/index.html',
      'servicos/servico-b/index.html',
      'sobre/index.html',
    ]);
  });

  it('não vaza rascunhos em páginas, sitemap ou arquivos', async () => {
    assert.ok(!(await exists(join(b.dir, 'servicos', 'rascunho-secreto'))));
    for (const f of b.files.filter((x) => /\.(html|xml|txt|css|js)$/.test(x))) {
      const text = await b.read(f);
      assert.ok(!text.includes('rascunho-secreto'), f);
      assert.ok(!text.includes('Rascunho Secreto'), f);
    }
  });

  it('cada página tem lang, título, descrição, um único h1 e imagens com alt', async () => {
    for (const f of pages) {
      const doc = await b.read(f);
      assert.match(doc, /<html lang="pt-BR">/, f);
      assert.match(doc, /<title>[^<]{5,}<\/title>/, f);
      const desc = meta(doc, 'name', 'description') ?? '';
      assert.ok(desc.length >= 30 && desc.length <= 170, `${f}: descrição com ${desc.length} caracteres`);
      assert.equal(doc.match(/<h1[ >]/g)?.length, 1, `${f}: deve ter um único h1`);
      for (const img of doc.match(/<img\b[^>]*>/g) ?? []) assert.match(img, / alt="[^"]+"/, `${f}: ${img}`);
      assert.match(doc, /<meta name="viewport" content="width=device-width, initial-scale=1">/, f);
    }
  });

  it('canonical, Open Graph e Twitter Card corretos nas páginas indexáveis', async () => {
    const home = await b.read('index.html');
    assert.match(home, /<link rel="canonical" href="https:\/\/exemplo\.test\/">/);
    assert.equal(meta(home, 'property', 'og:url'), 'https://exemplo.test/');
    assert.equal(meta(home, 'property', 'og:image'), 'https://exemplo.test/og-default.png');
    assert.equal(meta(home, 'property', 'og:locale'), 'pt_BR');
    assert.equal(meta(home, 'name', 'twitter:card'), 'summary_large_image');
    assert.ok(!home.includes('name="robots"'), 'página indexável não deve ter noindex');

    const svc = await b.read('servicos/servico-a/index.html');
    assert.match(svc, /<link rel="canonical" href="https:\/\/exemplo\.test\/servicos\/servico-a\/">/);
    assert.match(svc, /<title>Serviço A \| ZinidTech<\/title>/);
    assert.equal(meta(svc, 'name', 'description'), 'Resumo do serviço A para testes.');
  });

  it('a página 404 não tem canonical e é noindex', async () => {
    const doc = await b.read('404.html');
    assert.ok(!doc.includes('rel="canonical"'));
    assert.match(doc, /<meta name="robots" content="noindex, follow">/);
  });

  it('dados estruturados são JSON válido com os tipos certos', async () => {
    const home = jsonLd(await b.read('index.html'));
    assert.deepEqual(
      home.map((d) => d['@type']),
      ['Organization', 'WebSite'],
    );
    const org = home[0] as Record<string, any>;
    assert.equal(org.name, 'ZinidTech');
    assert.equal(org.logo, 'https://exemplo.test/brand/logo-compact-dark.png');
    assert.equal(org.contactPoint[0].email, 'contato@exemplo.test');

    const svc = jsonLd(await b.read('servicos/servico-b/index.html'));
    assert.deepEqual(
      svc.map((d) => d['@type']),
      ['Service', 'BreadcrumbList'],
    );
    const crumbs = (svc[1] as Record<string, any>).itemListElement;
    assert.deepEqual(
      crumbs.map((c: { position: number; item: string }) => [c.position, c.item]),
      [
        [1, 'https://exemplo.test/'],
        [2, 'https://exemplo.test/servicos/'],
        [3, 'https://exemplo.test/servicos/servico-b/'],
      ],
    );
  });

  it('sitemap lista só páginas indexáveis; robots aponta para o sitemap', async () => {
    const sitemap = await b.read('sitemap.xml');
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual(urls, [
      'https://exemplo.test/',
      'https://exemplo.test/servicos/',
      'https://exemplo.test/servicos/servico-a/',
      'https://exemplo.test/servicos/servico-b/',
      'https://exemplo.test/sobre/',
      'https://exemplo.test/contato/',
      'https://exemplo.test/privacidade/',
    ]);
    const robots = await b.read('robots.txt');
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Sitemap: https:\/\/exemplo\.test\/sitemap\.xml/);
  });

  it('serviços aparecem ordenados na lista e na home', async () => {
    for (const f of ['index.html', 'servicos/index.html']) {
      const doc = await b.read(f);
      const a = doc.indexOf('/servicos/servico-a/');
      const bb = doc.indexOf('/servicos/servico-b/');
      assert.ok(a > 0 && bb > a, `${f}: ordem incorreta`);
    }
  });

  it('a Academy é apresentada com a chamada e o botão pedidos, apontando para o domínio configurado', async () => {
    const home = await b.read('index.html');
    assert.match(home, /<a class="btn btn-primary" href="https:\/\/cursos\.exemplo\.test">Conhecer cursos<\/a>/);
    assert.match(home, /<a class="nav-academy" href="https:\/\/cursos\.exemplo\.test">Academy<\/a>/);
  });

  it('todos os links e recursos internos existem', async () => {
    const missing: string[] = [];
    for (const f of pages) {
      const doc = await b.read(f);
      for (const m of doc.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
        const target = (m[1] as string).split(/[?#]/)[0] as string;
        if (target.startsWith('//')) continue;
        const rel = target.endsWith('/') ? `${target}index.html` : target;
        if (!(await exists(join(b.dir, rel)))) missing.push(`${f} -> ${target}`);
      }
    }
    assert.deepEqual(missing, []);
  });

  it('a versão do CSS no HTML corresponde ao conteúdo do arquivo', async () => {
    const css = await b.read('css/site.css');
    const hash = createHash('sha256').update(css).digest('hex').slice(0, 8);
    assert.match(await b.read('index.html'), new RegExp(`/css/site\\.css\\?v=${hash}`));
    assert.ok(css.includes('--zt-red: #E32636'), 'tokens da marca devem vir antes dos estilos');
    assert.ok(css.includes('@font-face'));
  });

  it('formulário de contato tem todos os campos pedidos, proteção anti-spam e endpoint da API', async () => {
    const doc = await b.read('contato/index.html');
    for (const name of ['name', 'email', 'phone', 'company', 'service', 'message', 'consent', 'website', 'startedAt']) {
      assert.match(doc, new RegExp(`name="${name}"`), name);
    }
    // Mesmo endereço do site: caminho relativo, nunca um subdomínio de API.
    assert.match(doc, /action="\/api\/v1\/contact"/);
    assert.match(doc, /data-api-endpoint="\/api\/v1\/contact"/);
    assert.doesNotMatch(doc, /api\.zinidtech|api\.exemplo/);
    assert.match(doc, /<div class="hp" aria-hidden="true">/);
    assert.match(doc, /<script type="module" src="\/js\/contact-form\.js">/);
    // só serviços publicados + "geral"
    const options = [...doc.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(options, ['', 'servico-a', 'servico-b', 'geral']);
    // cada campo de texto tem rótulo associado
    for (const id of doc.matchAll(/<input id="([^"]+)" name="(?:name|email|phone|company)"/g)) {
      assert.match(doc, new RegExp(`<label for="${id[1]}"`), `rótulo de ${id[1]}`);
    }
  });

  it('a página do serviço pré-seleciona o serviço e oferece solicitação de orçamento', async () => {
    const doc = await b.read('servicos/servico-b/index.html');
    assert.match(doc, /<option value="servico-b" selected>Serviço B<\/option>/);
    assert.match(doc, /Solicitar orçamento/);
    assert.match(doc, /<h2>Benefícios<\/h2>/);
    assert.match(doc, /<h2>Aplicações<\/h2>/);
    const a = await b.read('servicos/servico-a/index.html');
    assert.ok(!a.includes('<h2>Benefícios</h2>'), 'seções vazias não aparecem');
  });

  it('copia identidade visual, favicon e fontes', () => {
    for (const f of [
      'brand/logo-horizontal-dark.svg',
      'brand/logo-academy-horizontal-dark.svg',
      'brand/logo-compact-dark.png',
      'favicon.svg',
      'favicon.ico',
      'apple-touch-icon.png',
      'og-default.png',
      'fonts/Inter-Regular.woff',
      'fonts/Inter-Bold.woff',
      'fonts/Inter-LICENSE.txt',
      'js/contact-form.js',
      'js/validation.js',
    ]) {
      assert.ok(b.files.includes(f), `faltou ${f}`);
    }
  });
});

describe('segurança do conteúdo', () => {
  it('conteúdo com HTML ou script é escapado em páginas e dados estruturados', async () => {
    const evil = '</script><script>alert(1)</script><img src=x onerror=alert(1)>';
    const content = fixtureContent({
      services: [
        {
          slug: 'evil',
          name: evil,
          summary: `"><b>resumo</b> ${evil}`,
          description: [evil],
          benefits: [evil],
          applications: [evil],
          status: 'published',
        },
      ],
    });
    const b = await buildTo(content);
    try {
      for (const f of ['index.html', 'servicos/index.html', 'servicos/evil/index.html', 'contato/index.html']) {
        const doc = await b.read(f);
        assert.ok(!doc.includes('<script>alert(1)'), `${f}: script injetado`);
        assert.ok(!doc.includes('<img src=x'), `${f}: img injetada`);
        assert.ok(!doc.includes('"><b>'), `${f}: atributo quebrado`);
      }
      const svc = await b.read('servicos/evil/index.html');
      assert.ok(svc.includes('&lt;img src=x onerror=alert(1)&gt;'));
      assert.deepEqual(
        jsonLd(svc).map((d) => d['@type']),
        ['Service', 'BreadcrumbList'],
      );
    } finally {
      await b.cleanup();
    }
  });
});

describe('build sem conteúdo publicado (arquivos JSON reais)', () => {
  let b: Built;
  before(async () => {
    b = await buildTo(await seedContent());
  });
  after(() => b.cleanup());

  it('não apresenta serviços como disponíveis e usa o estado vazio', async () => {
    const pages = await listHtml(b.dir);
    assert.ok(!pages.some((p) => p.startsWith('servicos/') && p !== 'servicos/index.html'));
    for (const f of ['index.html', 'servicos/index.html']) {
      const doc = await b.read(f);
      assert.ok(doc.includes('serão publicados aqui'), f);
      assert.ok(!doc.includes('class="cards"'), `${f}: não deve listar cartões`);
    }
  });

  it('páginas sem conteúdo ficam noindex e fora do sitemap', async () => {
    for (const f of ['servicos/index.html', 'sobre/index.html', 'privacidade/index.html']) {
      assert.match(await b.read(f), /<meta name="robots" content="noindex, follow">/, f);
    }
    const sitemap = await b.read('sitemap.xml');
    assert.ok(sitemap.includes('<loc>https://exemplo.test/</loc>'));
    assert.ok(sitemap.includes('<loc>https://exemplo.test/contato/</loc>'));
    for (const p of ['/servicos/', '/sobre/', '/privacidade/', '/404.html']) {
      assert.ok(!sitemap.includes(`exemplo.test${p}<`), `${p} não deve estar no sitemap`);
    }
  });

  it('a home mostra o posicionamento e a chamada da Academy, e não inventa contatos', async () => {
    const home = await b.read('index.html');
    assert.ok(home.includes('Conheça a ZinidTech Academy e desenvolva suas habilidades em tecnologia.'));
    assert.ok(home.includes('Aprenda tecnologia. Desenvolva seu futuro.'));
    assert.ok(!home.includes('mailto:'));
    assert.ok(!home.includes('class="footer-title">Contato'));
  });

  it('o formulário só tem a opção geral quando não há serviços', async () => {
    const doc = await b.read('contato/index.html');
    assert.deepEqual(
      [...doc.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]),
      ['', 'geral'],
    );
  });
});

describe('indexação desativada (ambientes de teste)', () => {
  it('todas as páginas ficam noindex, o robots bloqueia tudo e o sitemap fica vazio', async () => {
    const b = await buildTo(fixtureContent(), { ...testConfig, allowIndexing: false });
    try {
      for (const f of await listHtml(b.dir)) {
        assert.match(await b.read(f), /<meta name="robots" content="noindex, follow">/, f);
      }
      assert.equal(await b.read('robots.txt'), 'User-agent: *\nDisallow: /\n');
      assert.ok(!(await b.read('sitemap.xml')).includes('<loc>'));
    } finally {
      await b.cleanup();
    }
  });
});

describe('segurança do build', () => {
  it('recusa gravar fora da pasta do app', async () => {
    await assert.rejects(
      buildSite(testConfig, fixtureContent(), { appRoot, repoRoot, outDir: resolve(dirname(appRoot), 'fora') }),
      /dentro de/,
    );
    await assert.rejects(buildSite(testConfig, fixtureContent(), { appRoot, repoRoot, outDir: appRoot }), /dentro de/);
  });
});
