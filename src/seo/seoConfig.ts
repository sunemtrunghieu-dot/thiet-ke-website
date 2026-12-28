import type {PageRoute} from '../components/Navbar';
import {getLocalizedProduct, translateCategory, type Language} from '../i18n';
import type {CompanyInfo, Product} from '../types';
import {getProductLineLabel, type ProductLineId} from '../utils/productGroups';
import {getProductDetailPath, getProductLinePath, getRoutePath} from '../utils/routes';
import staticRoutesData from './staticRoutes.json';

export const SITE_URL = staticRoutesData.siteUrl;
export const DEFAULT_OG_IMAGE = staticRoutesData.defaultOgImage;

export interface StaticRouteSeoEntry {
  id: string;
  path: string;
  robots: string;
  inSitemap: boolean;
  changefreq: string;
  priority: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  keywordsVi?: string;
  keywordsEn?: string;
  headingVi: string;
  headingEn: string;
  summaryVi: string;
  summaryEn: string;
}

const STATIC_ROUTES = staticRoutesData.routes as StaticRouteSeoEntry[];

export interface ResolvedSeoMeta {
  title: string;
  description: string;
  keywords?: string;
  robots: string;
  canonicalUrl: string;
  ogType: 'website' | 'product';
  ogImage: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  jsonLd: Array<Record<string, unknown>>;
}

export function toAbsoluteSeoUrl(rawUrl?: string | null): string {
  const value = (rawUrl || '').trim();
  if (!value || value.startsWith('data:') || value.startsWith('botanical:')) {
    return DEFAULT_OG_IMAGE;
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (value.startsWith('/')) {
    return `${SITE_URL}${value}`;
  }
  return `${SITE_URL}/${value.replace(/^\/+/, '')}`;
}

export function buildOrganizationJsonLd(company?: CompanyInfo): Record<string, unknown> {
  const sameAs: string[] = [staticRoutesData.zaloUrl];
  const rawFb = (company?.facebook || '').trim();
  if (/^https?:\/\//i.test(rawFb) && !sameAs.includes(rawFb)) {
    sameAs.push(rawFb);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: staticRoutesData.brandNameVi,
    alternateName: [staticRoutesData.brandNameEn, staticRoutesData.shortBrandVi],
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: DEFAULT_OG_IMAGE,
    },
    image: DEFAULT_OG_IMAGE,
    slogan: 'Lưu Giữ Giá Trị Thiên Nhiên',
    description:
      'Công ty TNHH Lê Trung Thiên chuyên sản xuất trái cây sấy dẻo tự nhiên, xoài sấy dẻo, trái cây sấy dẻo không đường và gia công trái cây sấy dẻo B2B tại Việt Nam.',
    telephone: staticRoutesData.telephone,
    email: staticRoutesData.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: staticRoutesData.streetAddress,
      addressLocality: staticRoutesData.addressLocality,
      addressCountry: staticRoutesData.addressCountry,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: staticRoutesData.telephone,
        email: staticRoutesData.email,
        areaServed: ['VN', 'US', 'EU', 'KR', 'IL', 'TH', 'PH'],
        availableLanguage: ['vi', 'en'],
        url: `${SITE_URL}/contact`,
      },
    ],
    sameAs,
    areaServed: ['VN', 'Worldwide'],
  };
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: staticRoutesData.brandNameVi,
    alternateName: staticRoutesData.brandNameEn,
    url: SITE_URL,
    inLanguage: ['vi', 'en'],
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

function buildProductSchemaItem(
  product: Product,
  lang: Language,
): Record<string, unknown> {
  const localized = getLocalizedProduct(product, lang);
  const url = `${SITE_URL}${getProductDetailPath(product)}`;
  const imageUrl = toAbsoluteSeoUrl(product.imageUrl);
  const item: Record<string, unknown> = {
    '@type': 'Product',
    name: localized.name || product.name,
    description:
      localized.shortDescription ||
      localized.fullDescription ||
      `${localized.name} – ${staticRoutesData.brandNameVi}`,
    image: imageUrl,
    url,
    category: translateCategory(product.fruitCategory, lang),
    brand: {
      '@type': 'Brand',
      name: staticRoutesData.shortBrandVi,
    },
    manufacturer: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
  if (product.sku && product.sku.trim()) {
    item.sku = product.sku.trim();
  }
  return item;
}

export function buildProductItemListJsonLd(
  products: Product[],
  lang: Language,
  listName: string,
  pageUrl: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    url: pageUrl,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 36).map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}${getProductDetailPath(p)}`,
      item: buildProductSchemaItem(p, lang),
    })),
  };
}

export function buildBreadcrumbJsonLd(
  crumbs: Array<{name: string; url: string}>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

function findStaticEntry(path: string): StaticRouteSeoEntry {
  const normalized = path.replace(/\/+$/, '') || '/';
  return (
    STATIC_ROUTES.find((r) => r.path === normalized) || STATIC_ROUTES[0]
  );
}

export function resolvePageSeoMeta(params: {
  page: PageRoute;
  lang: Language;
  selectedProductLine: 'all' | ProductLineId;
  activeProduct: Product | null;
  publicProducts: Product[];
  company?: CompanyInfo;
}): ResolvedSeoMeta {
  const {page, lang, selectedProductLine, activeProduct, publicProducts, company} =
    params;

  const isEn = lang === 'en';
  const orgSchema = buildOrganizationJsonLd(company);
  const webSiteSchema = buildWebSiteJsonLd();

  if (page === 'admin') {
    const entry = findStaticEntry('/admin');
    return {
      title: isEn ? entry.titleEn : entry.titleVi,
      description: isEn ? entry.descriptionEn : entry.descriptionVi,
      robots: 'noindex, nofollow',
      canonicalUrl: `${SITE_URL}/admin`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogLocale: isEn ? 'en_US' : 'vi_VN',
      ogLocaleAlternate: isEn ? 'vi_VN' : 'en_US',
      jsonLd: [],
    };
  }

  if (page === 'product-detail' && activeProduct) {
    const localized = getLocalizedProduct(activeProduct, lang);
    const detailPath = getProductDetailPath(activeProduct);
    const canonicalUrl = `${SITE_URL}${detailPath}`;
    const rawDesc =
      localized.shortDescription ||
      localized.fullDescription ||
      (isEn
        ? `${localized.name} manufactured by Le Trung Thien Ltd., Co. in Vietnam.`
        : `${localized.name} sản xuất trực tiếp bởi Công ty TNHH Lê Trung Thiên tại Việt Nam.`);
    const cleanDesc = rawDesc.replace(/\s+/g, ' ').trim().slice(0, 160);
    const title = isEn
      ? `${localized.name} | Le Trung Thien`
      : `${localized.name} | Lê Trung Thiên`;

    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      ...buildProductSchemaItem(activeProduct, lang),
    };

    const breadcrumb = buildBreadcrumbJsonLd([
      {name: isEn ? 'Home' : 'Trang chủ', url: `${SITE_URL}/`},
      {name: isEn ? 'Products' : 'Sản phẩm', url: `${SITE_URL}/products`},
      {name: localized.name, url: canonicalUrl},
    ]);

    return {
      title,
      description: cleanDesc,
      keywords: isEn
        ? `${localized.name}, soft-dried fruit Vietnam, Le Trung Thien`
        : `${localized.name}, trái cây sấy dẻo, Lê Trung Thiên`,
      robots: 'index, follow',
      canonicalUrl,
      ogType: 'product',
      ogImage: toAbsoluteSeoUrl(activeProduct.imageUrl),
      ogLocale: isEn ? 'en_US' : 'vi_VN',
      ogLocaleAlternate: isEn ? 'vi_VN' : 'en_US',
      jsonLd: [orgSchema, productSchema, breadcrumb],
    };
  }

  const routePath =
    page === 'products'
      ? getProductLinePath(selectedProductLine)
      : getRoutePath(page);
  const entry = findStaticEntry(routePath);
  const canonicalUrl = `${SITE_URL}${entry.path}`;

  const jsonLd: Array<Record<string, unknown>> = [orgSchema];
  if (page === 'home') {
    jsonLd.push(webSiteSchema);
    if (publicProducts.length > 0) {
      jsonLd.push(
        buildProductItemListJsonLd(
          publicProducts,
          lang,
          isEn
            ? 'Le Trung Thien Soft-Dried Fruits'
            : 'Danh mục trái cây sấy dẻo Lê Trung Thiên',
          canonicalUrl,
        ),
      );
    }
  } else {
    const label =
      page === 'products' && selectedProductLine !== 'all'
        ? getProductLineLabel(selectedProductLine, lang)
        : isEn
          ? entry.headingEn
          : entry.headingVi;
    jsonLd.push(
      buildBreadcrumbJsonLd([
        {name: isEn ? 'Home' : 'Trang chủ', url: `${SITE_URL}/`},
        ...(page === 'products' && selectedProductLine !== 'all'
          ? [{name: isEn ? 'Products' : 'Sản phẩm', url: `${SITE_URL}/products`}]
          : []),
        {name: label, url: canonicalUrl},
      ]),
    );
    if (page === 'products' && publicProducts.length > 0) {
      jsonLd.push(
        buildProductItemListJsonLd(
          publicProducts,
          lang,
          label,
          canonicalUrl,
        ),
      );
    }
  }

  return {
    title: isEn ? entry.titleEn : entry.titleVi,
    description: isEn ? entry.descriptionEn : entry.descriptionVi,
    keywords: isEn ? entry.keywordsEn : entry.keywordsVi,
    robots: entry.robots,
    canonicalUrl,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogLocale: isEn ? 'en_US' : 'vi_VN',
    ogLocaleAlternate: isEn ? 'vi_VN' : 'en_US',
    jsonLd,
  };
}
