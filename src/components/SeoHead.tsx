import {useEffect} from 'react';
import type {Language} from '../i18n';
import type {CompanyInfo, Product} from '../types';
import type {ProductLineId} from '../utils/productGroups';
import type {PageRoute} from './Navbar';
import {resolvePageSeoMeta} from '../seo/seoConfig';

interface SeoHeadProps {
  activePage: PageRoute;
  lang: Language;
  selectedProductLine: 'all' | ProductLineId;
  activeProduct: Product | null;
  publicProducts: Product[];
  company: CompanyInfo;
}

const DYNAMIC_JSONLD_ATTR = 'data-ltt-seo-jsonld';

function upsertMetaTag(
  selector: string,
  attrs: Record<string, string>,
  content: string,
): void {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) {
      el.setAttribute('hreflang', hreflang);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function serializeJsonLdSafe(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function SeoHead({
  activePage,
  lang,
  selectedProductLine,
  activeProduct,
  publicProducts,
  company,
}: SeoHeadProps) {
  useEffect(() => {
    const meta = resolvePageSeoMeta({
      page: activePage,
      lang,
      selectedProductLine,
      activeProduct,
      publicProducts,
      company,
    });

    document.title = meta.title;
    document.documentElement.lang = lang;

    upsertMetaTag('meta[name="application-name"]', {name: 'application-name'}, 'Cty TNHH Lê Trung Thiên');
    upsertMetaTag('meta[name="description"]', {name: 'description'}, meta.description);
    upsertMetaTag('meta[name="robots"]', {name: 'robots'}, meta.robots);
    upsertMetaTag('meta[name="googlebot"]', {name: 'googlebot'}, meta.robots);
    if (meta.keywords) {
      upsertMetaTag('meta[name="keywords"]', {name: 'keywords'}, meta.keywords);
    }

    upsertLinkTag('canonical', meta.canonicalUrl);
    if (meta.robots.startsWith('index')) {
      upsertLinkTag('alternate', meta.canonicalUrl, 'vi');
      upsertLinkTag('alternate', meta.canonicalUrl, 'en');
      upsertLinkTag('alternate', meta.canonicalUrl, 'x-default');
    }

    upsertMetaTag('meta[property="og:type"]', {property: 'og:type'}, meta.ogType);
    upsertMetaTag(
      'meta[property="og:site_name"]',
      {property: 'og:site_name'},
      'Cty TNHH Lê Trung Thiên',
    );
    upsertMetaTag('meta[property="og:title"]', {property: 'og:title'}, meta.title);
    upsertMetaTag(
      'meta[property="og:description"]',
      {property: 'og:description'},
      meta.description,
    );
    upsertMetaTag('meta[property="og:url"]', {property: 'og:url'}, meta.canonicalUrl);
    upsertMetaTag('meta[property="og:image"]', {property: 'og:image'}, meta.ogImage);
    upsertMetaTag(
      'meta[property="og:image:alt"]',
      {property: 'og:image:alt'},
      meta.ogImageAlt,
    );
    if (meta.ogImageWidth && meta.ogImageHeight) {
      upsertMetaTag(
        'meta[property="og:image:width"]',
        {property: 'og:image:width'},
        String(meta.ogImageWidth),
      );
      upsertMetaTag(
        'meta[property="og:image:height"]',
        {property: 'og:image:height'},
        String(meta.ogImageHeight),
      );
    }
    upsertMetaTag(
      'meta[property="og:locale"]',
      {property: 'og:locale'},
      meta.ogLocale,
    );
    upsertMetaTag(
      'meta[property="og:locale:alternate"]',
      {property: 'og:locale:alternate'},
      meta.ogLocaleAlternate,
    );

    upsertMetaTag(
      'meta[name="twitter:card"]',
      {name: 'twitter:card'},
      'summary_large_image',
    );
    upsertMetaTag(
      'meta[name="twitter:title"]',
      {name: 'twitter:title'},
      meta.title,
    );
    upsertMetaTag(
      'meta[name="twitter:description"]',
      {name: 'twitter:description'},
      meta.description,
    );
    upsertMetaTag(
      'meta[name="twitter:image"]',
      {name: 'twitter:image'},
      meta.ogImage,
    );
    upsertMetaTag(
      'meta[name="twitter:image:alt"]',
      {name: 'twitter:image:alt'},
      meta.ogImageAlt,
    );

    // Replace existing dynamic & static JSON-LD scripts cleanly
    const existing = document.head.querySelectorAll(
      `script[type="application/ld+json"]`,
    );
    existing.forEach((node) => node.remove());

    for (const schema of meta.jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute(DYNAMIC_JSONLD_ATTR, '1');
      script.textContent = serializeJsonLdSafe(schema);
      document.head.appendChild(script);
    }
  }, [
    activePage,
    lang,
    selectedProductLine,
    activeProduct,
    publicProducts,
    company,
  ]);

  return null;
}
