import { contactForm, serviceCards } from './components.ts';
import type { Service } from './content.ts';
import { html, type Html } from './html.ts';
import { abs, type Ctx, type Page } from './layout.ts';

const paragraphs = (items: string[]): Html => html`${items.map((p) => html`<p>${p}</p>`)}`;

function organizationLd(ctx: Ctx): Record<string, unknown> {
  const { site } = ctx.content;
  const point: Record<string, unknown>[] = [];
  if (site.contact.email || site.contact.phone) {
    point.push({
      '@type': 'ContactPoint',
      contactType: 'customer service',
      ...(site.contact.email ? { email: site.contact.email } : {}),
      ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
    });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${ctx.cfg.siteUrl}/#organization`,
    name: site.name,
    url: `${ctx.cfg.siteUrl}/`,
    logo: abs(ctx.cfg, '/brand/logo-compact-dark.png'),
    description: site.description,
    ...(point.length > 0 ? { contactPoint: point } : {}),
  };
}

function breadcrumbLd(ctx: Ctx, items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: abs(ctx.cfg, item.path),
    })),
  };
}

export function homePage(ctx: Ctx): Page {
  const { site } = ctx.content;
  const services = ctx.content.services;
  const featured = services.slice(0, 6);
  const main = html`<section class="hero">
  <div class="container">
    <h1>${site.heroTitle}</h1>
    <p class="lead">${site.heroText}</p>
    <div class="actions">
      <a class="btn btn-primary" href="/contato/">Fale com a ZinidTech</a>
      <a class="btn btn-secondary" href="/sobre/">Conheça a ZinidTech</a>
    </div>
  </div>
</section>

<section class="section section-alt" aria-labelledby="servicos-titulo">
  <div class="container">
    <h2 id="servicos-titulo" class="section-title">Serviços e soluções</h2>
    ${featured.length > 0
      ? html`${serviceCards(featured)}
    <p class="more"><a href="/servicos/">Ver todos os serviços</a></p>`
      : html`<div class="empty">
      <p>Os serviços da ZinidTech serão publicados aqui. Enquanto isso, fale com a gente para conversar sobre a sua necessidade.</p>
      <p><a class="btn btn-secondary" href="/contato/">Entrar em contato</a></p>
    </div>`}
  </div>
</section>

${site.differentials.length > 0
  ? html`<section class="section" aria-labelledby="diferenciais-titulo">
  <div class="container">
    <h2 id="diferenciais-titulo" class="section-title">Diferenciais</h2>
    <ul class="cards">
      ${site.differentials.map((d) => html`<li class="card"><h3>${d.title}</h3><p class="muted">${d.text}</p></li>`)}
    </ul>
  </div>
</section>`
  : ''}

<section class="section section-alt academy" aria-labelledby="academy-titulo">
  <div class="container academy-inner">
    <img src="/brand/logo-academy-horizontal-dark.svg" alt="${site.academy.title}" width="${ctx.brand.academy.width}" height="${ctx.brand.academy.height}" loading="lazy">
    <div>
      <h2 id="academy-titulo" class="section-title">${site.academy.title}</h2>
      <p class="lead">${site.academy.text}</p>
      ${site.academy.slogan ? html`<p class="muted">${site.academy.slogan}</p>` : ''}
      <p><a class="btn btn-primary" href="${ctx.cfg.academyUrl}">${site.academy.cta}</a></p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="contato-titulo">
  <div class="container cta">
    <h2 id="contato-titulo" class="section-title">Fale com a ZinidTech</h2>
    <p class="lead">Conte o que você precisa e retornaremos o contato.</p>
    <p><a class="btn btn-primary" href="/contato/">Enviar mensagem</a></p>
  </div>
</section>`;

  return {
    file: 'index.html',
    nav: 'home',
    main,
    meta: {
      path: '/',
      title: site.name,
      description: site.description,
      jsonLd: [
        organizationLd(ctx),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${ctx.cfg.siteUrl}/#website`,
          name: site.name,
          url: `${ctx.cfg.siteUrl}/`,
          inLanguage: 'pt-BR',
          publisher: { '@id': `${ctx.cfg.siteUrl}/#organization` },
        },
      ],
    },
  };
}

export function servicesPage(ctx: Ctx): Page {
  const services = ctx.content.services;
  const main = html`<section class="page-head">
  <div class="container">
    <h1>Serviços</h1>
    <p class="lead">Serviços e soluções de tecnologia da ${ctx.content.site.name}.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    ${services.length > 0
      ? serviceCards(services)
      : html`<div class="empty">
      <p>Os serviços da ZinidTech serão publicados aqui. Enquanto isso, fale com a gente para conversar sobre a sua necessidade.</p>
      <p><a class="btn btn-secondary" href="/contato/">Entrar em contato</a></p>
    </div>`}
  </div>
</section>`;
  return {
    file: 'servicos/index.html',
    nav: 'services',
    main,
    meta: {
      path: '/servicos/',
      title: 'Serviços',
      description: `Serviços e soluções de tecnologia da ${ctx.content.site.name}: desenvolvimento, infraestrutura, redes, segurança, suporte e capacitação.`,
      noindex: services.length === 0,
      jsonLd: [breadcrumbLd(ctx, [{ name: 'Início', path: '/' }, { name: 'Serviços', path: '/servicos/' }])],
    },
  };
}

export function servicePage(ctx: Ctx, service: Service): Page {
  const path = `/servicos/${service.slug}/`;
  const main = html`<section class="page-head">
  <div class="container">
    <nav class="breadcrumb" aria-label="Você está em">
      <ol>
        <li><a href="/">Início</a></li>
        <li><a href="/servicos/">Serviços</a></li>
        <li aria-current="page">${service.name}</li>
      </ol>
    </nav>
    <h1>${service.name}</h1>
    <p class="lead">${service.summary}</p>
  </div>
</section>
<section class="section">
  <div class="container service-layout">
    <div class="prose">
      ${paragraphs(service.description)}
      ${service.benefits.length > 0
        ? html`<h2>Benefícios</h2><ul>${service.benefits.map((b) => html`<li>${b}</li>`)}</ul>`
        : ''}
      ${service.applications.length > 0
        ? html`<h2>Aplicações</h2><ul>${service.applications.map((a) => html`<li>${a}</li>`)}</ul>`
        : ''}
    </div>
    <aside class="panel" aria-labelledby="orcamento-titulo">
      <h2 id="orcamento-titulo">Solicitar orçamento</h2>
      ${contactForm(ctx, { id: 'orcamento', selected: service.slug, submitLabel: 'Solicitar orçamento' })}
    </aside>
  </div>
</section>`;
  return {
    file: `servicos/${service.slug}/index.html`,
    nav: 'services',
    main,
    meta: {
      path,
      title: service.name,
      description: service.summary,
      scripts: ['/js/contact-form.js'],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.name,
          description: service.summary,
          url: abs(ctx.cfg, path),
          provider: { '@id': `${ctx.cfg.siteUrl}/#organization` },
        },
        breadcrumbLd(ctx, [
          { name: 'Início', path: '/' },
          { name: 'Serviços', path: '/servicos/' },
          { name: service.name, path },
        ]),
      ],
    },
  };
}

export function aboutPage(ctx: Ctx): Page {
  const { site, about } = ctx.content;
  const hasContent =
    about.history.length > 0 ||
    about.mission !== null ||
    about.vision !== null ||
    about.values.length > 0 ||
    about.areas.length > 0;
  const main = html`<section class="page-head">
  <div class="container">
    <h1>Sobre a ${site.name}</h1>
    <p class="lead">${site.description}</p>
  </div>
</section>
<section class="section">
  <div class="container"><div class="prose">
    ${about.history.length > 0 ? html`<h2>História</h2>${paragraphs(about.history)}` : ''}
    ${about.mission ? html`<h2>Missão</h2><p>${about.mission}</p>` : ''}
    ${about.vision ? html`<h2>Visão</h2><p>${about.vision}</p>` : ''}
    ${about.values.length > 0
      ? html`<h2>Valores</h2><ul>${about.values.map((v) => html`<li><strong>${v.title}.</strong> ${v.text}</li>`)}</ul>`
      : ''}
    ${about.areas.length > 0
      ? html`<h2>Áreas de atuação</h2><ul>${about.areas.map((a) => html`<li><strong>${a.name}</strong>${a.text ? html`. ${a.text}` : ''}</li>`)}</ul>`
      : ''}
    ${hasContent ? '' : html`<p class="muted">Mais informações sobre a empresa serão publicadas em breve.</p>`}
  </div></div>
</section>`;
  return {
    file: 'sobre/index.html',
    nav: 'about',
    main,
    meta: {
      path: '/sobre/',
      title: `Sobre a ${site.name}`,
      description: site.description,
      noindex: !hasContent,
      jsonLd: [organizationLd(ctx), breadcrumbLd(ctx, [{ name: 'Início', path: '/' }, { name: 'Sobre', path: '/sobre/' }])],
    },
  };
}

export function contactPage(ctx: Ctx): Page {
  const c = ctx.content.site.contact;
  const hasContact = c.email !== null || c.phone !== null || c.address !== null;
  const main = html`<section class="page-head">
  <div class="container">
    <h1>Contato</h1>
    <p class="lead">Envie sua mensagem pelo formulário.</p>
  </div>
</section>
<section class="section">
  <div class="container contact-layout">
    <div class="panel">
      ${contactForm(ctx, { id: 'contato' })}
    </div>
    ${hasContact
      ? html`<div class="prose">
      <h2>Outros canais</h2>
      <ul>
        ${c.email ? html`<li>E-mail: <a href="mailto:${c.email}">${c.email}</a></li>` : ''}
        ${c.phone ? html`<li>Telefone: ${c.phone}</li>` : ''}
        ${c.address ? html`<li>Endereço: ${c.address}</li>` : ''}
      </ul>
    </div>`
      : ''}
  </div>
</section>`;
  return {
    file: 'contato/index.html',
    nav: 'contact',
    main,
    meta: {
      path: '/contato/',
      title: 'Contato',
      description: `Fale com a ${ctx.content.site.name}: envie uma mensagem ou solicite um orçamento de serviços de tecnologia.`,
      scripts: ['/js/contact-form.js'],
      jsonLd: [breadcrumbLd(ctx, [{ name: 'Início', path: '/' }, { name: 'Contato', path: '/contato/' }])],
    },
  };
}

export function privacyPage(ctx: Ctx): Page {
  const { privacy } = ctx.content;
  const ready = privacy.sections.length > 0;
  const main = html`<section class="page-head">
  <div class="container">
    <h1>Política de Privacidade</h1>
    ${privacy.updatedAt ? html`<p class="muted">Atualizada em ${privacy.updatedAt}</p>` : ''}
  </div>
</section>
<section class="section">
  <div class="container"><div class="prose">
    ${ready
      ? privacy.sections.map((s) => html`<h2>${s.title}</h2>${paragraphs(s.paragraphs)}`)
      : html`<p>A Política de Privacidade está em elaboração.</p>`}
  </div></div>
</section>`;
  return {
    file: 'privacidade/index.html',
    main,
    meta: {
      path: '/privacidade/',
      title: 'Política de Privacidade',
      description: `Política de Privacidade da ${ctx.content.site.name}.`,
      noindex: !ready,
    },
  };
}

export function notFoundPage(_ctx: Ctx): Page {
  const main = html`<section class="page-head">
  <div class="container">
    <h1>Página não encontrada</h1>
    <p class="lead">O endereço que você acessou não existe ou foi movido.</p>
    <p><a class="btn btn-primary" href="/">Voltar ao início</a></p>
  </div>
</section>`;
  return {
    file: '404.html',
    main,
    meta: {
      path: '/404.html',
      title: 'Página não encontrada',
      description: 'A página procurada não foi encontrada.',
      noindex: true,
      noCanonical: true,
    },
  };
}

export function buildPages(ctx: Ctx): Page[] {
  return [
    homePage(ctx),
    servicesPage(ctx),
    ...ctx.content.services.map((s) => servicePage(ctx, s)),
    aboutPage(ctx),
    contactPage(ctx),
    privacyPage(ctx),
    notFoundPage(ctx),
  ];
}
