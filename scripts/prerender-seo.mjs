import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const ROUTES_JSON_PATH = path.join(ROOT, 'src/seo/staticRoutes.json');
const SEED_DATA_PATH = path.join(ROOT, 'src/data/seedData.ts');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function toAbsoluteUrl(siteUrl, fallbackImage, rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val || val.startsWith('data:') || val.startsWith('botanical:')) {
    return fallbackImage;
  }
  if (/^https?:\/\//i.test(val)) return val;
  if (val.startsWith('/')) return `${siteUrl}${val}`;
  return `${siteUrl}/${val.replace(/^\/+/, '')}`;
}

function extractSeedProductsForSeo(siteUrl, fallbackImage) {
  try {
    const src = fs.readFileSync(SEED_DATA_PATH, 'utf-8');
    const marker = src.indexOf('export const SEED_PRODUCTS: Product[] = [');
    if (marker === -1) return [];
    const endMarker = src.indexOf('export const SEED_PRODUCTS_BY_ID', marker);
    const slice = src.slice(marker, endMarker === -1 ? undefined : endMarker);

    const items = [];
    const blockRegex = /\{\s*id:\s*'([^']+)'[\s\S]*?(?=\n  \},)/g;
    let match;
    while ((match = blockRegex.exec(slice)) !== null) {
      const block = match[0];
      const id = match[1];
      const slugMatch = block.match(/slug:\s*'([^']+)'/);
      const nameMatch = block.match(/name:\s*'([^']+)'/);
      const catMatch = block.match(/fruitCategory:\s*'([^']+)'/);
      const imgMatch = block.match(/imageUrl:\s*'([^']+)'/);
      const shortMatch = block.match(/shortDescription:\s*\n?\s*'([^']+)'/);
      if (!nameMatch) continue;
      const slug = slugMatch ? slugMatch[1] : id;
      items.push({
        id,
        slug,
        name: nameMatch[1],
        category: catMatch ? catMatch[1] : 'Trái cây sấy dẻo',
        imageUrl: toAbsoluteUrl(siteUrl, fallbackImage, imgMatch ? imgMatch[1] : ''),
        description: shortMatch ? shortMatch[1] : `${nameMatch[1]} – Công ty TNHH Lê Trung Thiên`,
      });
    }
    return items;
  } catch {
    return [];
  }
}

function inferLineForSeed(product) {
  const hay = `${product.id} ${product.slug} ${product.name}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
  if (hay.includes('socola') || hay.includes('chocolate')) return 'chocolate';
  if (/\bbar\b/.test(hay)) return 'fruit-bar';
  if (hay.includes('muoi ot') || hay.includes('muoi-ot') || hay.includes('chili')) return 'chili-salt';
  if (product.id === 'prod-thanh-long' || hay.includes('khong duong') || hay.includes('khong-duong') || hay.includes('no sugar')) return 'no-sugar';
  if (hay.includes('say gion') || hay.includes('say-gion') || hay.includes('crispy')) return 'crispy';
  if (
    hay.includes('it duong') ||
    hay.includes('it-duong') ||
    product.id === 'prod-cam-say-deo' ||
    product.id === 'prod-vo-buoi-chanh-day' ||
    product.id === 'prod-du-du-say-deo' ||
    product.id === 'prod-mang-cau' ||
    product.id === 'prod-mix-nhiet-doi'
  ) {
    return 'low-sugar';
  }
  return 'other';
}

function buildOrgSchema(cfg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${cfg.siteUrl}/#organization`,
    name: cfg.brandNameVi,
    alternateName: [cfg.brandNameEn, cfg.shortBrandVi],
    url: cfg.siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: cfg.defaultOgImage,
    },
    image: cfg.defaultOgImage,
    slogan: 'Lưu Giữ Giá Trị Thiên Nhiên',
    description:
      'Công ty TNHH Lê Trung Thiên chuyên sản xuất trái cây sấy dẻo tự nhiên, xoài sấy dẻo, trái cây sấy dẻo không đường và gia công trái cây sấy dẻo B2B tại Việt Nam.',
    telephone: cfg.telephone,
    email: cfg.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: cfg.streetAddress,
      addressLocality: cfg.addressLocality,
      addressCountry: cfg.addressCountry,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: cfg.telephone,
        email: cfg.email,
        areaServed: ['VN', 'US', 'EU', 'KR', 'IL', 'TH', 'PH'],
        availableLanguage: ['vi', 'en'],
        url: `${cfg.siteUrl}/contact`,
      },
    ],
    sameAs: [cfg.zaloUrl],
    areaServed: ['VN', 'Worldwide'],
  };
}

function buildItemListSchema(cfg, products, listName, pageUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    url: pageUrl,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 36).map((p, idx) => {
      const line = inferLineForSeed(p);
      const url = `${cfg.siteUrl}/products/${line}/${encodeURIComponent(p.slug)}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        url,
        item: {
          '@type': 'Product',
          name: p.name,
          description: p.description,
          image: p.imageUrl,
          url,
          category: p.category,
          brand: {
            '@type': 'Brand',
            name: cfg.shortBrandVi,
          },
          manufacturer: {
            '@id': `${cfg.siteUrl}/#organization`,
          },
        },
      };
    }),
  };
}

function replaceOrInjectTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function buildFallbackBody(cfg, route, products) {
  if (!route.robots.startsWith('index')) {
    return `<main style="padding:2rem;font-family:system-ui,sans-serif"><h1>${escapeHtml(route.headingVi)}</h1><p>${escapeHtml(route.summaryVi)}</p></main>`;
  }
  const productLinks =
    (route.path === '/products' || route.path === '/') && products.length > 0
      ? `<ul>${products
          .slice(0, 16)
          .map((p) => {
            const line = inferLineForSeed(p);
            return `<li><a href="/products/${line}/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a> – ${escapeHtml(p.category)}</li>`;
          })
          .join('')}</ul>`
      : '';

  return `<main style="max-width:960px;margin:0 auto;padding:2rem 1rem;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#1A261B">
    <nav aria-label="Điều hướng chính">
      <a href="/">Trang chủ</a> ·
      <a href="/about">Giới thiệu</a> ·
      <a href="/rd">Nghiên cứu (R&amp;D)</a> ·
      <a href="/products">Sản phẩm</a> ·
      <a href="/partners">Đối tác</a> ·
      <a href="/contact">Liên hệ</a>
    </nav>
    <h1>${escapeHtml(route.headingVi)}</h1>
    <p>${escapeHtml(route.summaryVi)}</p>
    <p lang="en"><strong>${escapeHtml(route.headingEn)}:</strong> ${escapeHtml(route.summaryEn)}</p>
    ${productLinks}
    <footer>
      <p><strong>${escapeHtml(cfg.brandNameVi)}</strong> (${escapeHtml(cfg.brandNameEn)})</p>
      <p>${escapeHtml(cfg.streetAddress)}, ${escapeHtml(cfg.addressLocality)}, Việt Nam · Điện thoại/Zalo: ${escapeHtml(cfg.telephoneDisplay)} · Email: ${escapeHtml(cfg.email)}</p>
    </footer>
  </main>`;
}

function run() {
  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.warn('[prerender-seo] dist/index.html not found, skipping prerender.');
    return;
  }

  const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
  const cfg = JSON.parse(fs.readFileSync(ROUTES_JSON_PATH, 'utf-8'));
  const products = extractSeedProductsForSeo(cfg.siteUrl, cfg.defaultOgImage);
  const orgSchema = buildOrgSchema(cfg);
  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${cfg.siteUrl}/#website`,
    name: cfg.brandNameVi,
    alternateName: cfg.brandNameEn,
    url: cfg.siteUrl,
    inLanguage: ['vi', 'en'],
    publisher: {'@id': `${cfg.siteUrl}/#organization`},
  };

  for (const route of cfg.routes) {
    const canonicalUrl = `${cfg.siteUrl}${route.path}`;
    const isIndexable = route.robots.startsWith('index');

    let html = baseHtml;
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.titleVi)}</title>`);
    html = replaceOrInjectTag(
      html,
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeAttr(route.descriptionVi)}" />`,
    );
    if (route.keywordsVi) {
      html = replaceOrInjectTag(
        html,
        /<meta\s+name="keywords"[\s\S]*?\/>/,
        `<meta name="keywords" content="${escapeAttr(route.keywordsVi)}" />`,
      );
    }
    html = replaceOrInjectTag(
      html,
      /<meta\s+name="robots"[\s\S]*?\/>/,
      `<meta name="robots" content="${escapeAttr(route.robots)}" />`,
    );
    html = replaceOrInjectTag(
      html,
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    );

    // Strip previous hreflang alternates before adding route-accurate ones
    html = html.replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/>/g, '');
    if (isIndexable) {
      const alternates = [
        `<link rel="alternate" hreflang="vi" href="${escapeAttr(canonicalUrl)}" />`,
        `<link rel="alternate" hreflang="en" href="${escapeAttr(canonicalUrl)}" />`,
        `<link rel="alternate" hreflang="x-default" href="${escapeAttr(canonicalUrl)}" />`,
      ].join('\n    ');
      html = html.replace('</head>', `    ${alternates}\n  </head>`);
    }

    html = replaceOrInjectTag(
      html,
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeAttr(route.titleVi)}" />`,
    );
    html = replaceOrInjectTag(
      html,
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeAttr(route.descriptionVi)}" />`,
    );
    html = replaceOrInjectTag(
      html,
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    );
    html = replaceOrInjectTag(
      html,
      /<meta\s+name="twitter:title"[\s\S]*?\/>/,
      `<meta name="twitter:title" content="${escapeAttr(route.titleVi)}" />`,
    );
    html = replaceOrInjectTag(
      html,
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${escapeAttr(route.descriptionVi)}" />`,
    );

    // Replace existing JSON-LD scripts cleanly
    html = html.replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

    const schemas = [];
    if (isIndexable) {
      schemas.push(orgSchema);
      if (route.path === '/') {
        schemas.push(webSiteSchema);
        if (products.length > 0) {
          schemas.push(
            buildItemListSchema(
              cfg,
              products,
              'Danh mục trái cây sấy dẻo Lê Trung Thiên',
              canonicalUrl,
            ),
          );
        }
      } else {
        const crumbs = [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Trang chủ',
            item: `${cfg.siteUrl}/`,
          },
        ];
        if (route.path.startsWith('/products/')) {
          crumbs.push({
            '@type': 'ListItem',
            position: 2,
            name: 'Sản phẩm',
            item: `${cfg.siteUrl}/products`,
          });
          crumbs.push({
            '@type': 'ListItem',
            position: 3,
            name: route.headingVi,
            item: canonicalUrl,
          });
        } else {
          crumbs.push({
            '@type': 'ListItem',
            position: 2,
            name: route.headingVi,
            item: canonicalUrl,
          });
        }
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs,
        });

        if (route.path === '/products' && products.length > 0) {
          schemas.push(
            buildItemListSchema(cfg, products, route.headingVi, canonicalUrl),
          );
        } else if (route.path.startsWith('/products/') && products.length > 0) {
          const lineSlug = route.path.slice('/products/'.length);
          const lineItems = products.filter((p) => inferLineForSeed(p) === lineSlug);
          if (lineItems.length > 0) {
            schemas.push(
              buildItemListSchema(cfg, lineItems, route.headingVi, canonicalUrl),
            );
          }
        }
      }
    }

    if (schemas.length > 0) {
      const jsonLdTags = schemas
        .map(
          (s) =>
            `    <script type="application/ld+json">${serializeJsonLd(s)}</script>`,
        )
        .join('\n');
      html = html.replace('</head>', `${jsonLdTags}\n  </head>`);
    }

    // Inject lightweight semantic fallback inside <div id="root"> for non-JS crawlers
    const fallbackContent = buildFallbackBody(cfg, route, products);
    html = html.replace('<div id="root"></div>', `<div id="root">${fallbackContent}</div>`);

    const outPath =
      route.path === '/'
        ? INDEX_HTML_PATH
        : path.join(DIST_DIR, route.path.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outPath), {recursive: true});
    fs.writeFileSync(outPath, html, 'utf-8');
  }

  console.log(
    `[prerender-seo] Generated ${cfg.routes.length} route HTML pages (${products.length} catalog products in JSON-LD, zero internal prices exposed).`,
  );
}

run();
