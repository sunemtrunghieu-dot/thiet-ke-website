import type {PageRoute} from '../components/Navbar';
import {getLocalizedProduct, translateCategory, type Language} from '../i18n';
import type {CompanyInfo, Product} from '../types';
import {getProductLineLabel, type ProductLineId} from '../utils/productGroups';
import {getProductDetailPath, getProductLinePath, getRoutePath} from '../utils/routes';
import staticRoutesData from './staticRoutes.json';

export const SITE_URL = staticRoutesData.siteUrl;
export const SITE_NAME = staticRoutesData.siteName;
export const LOGO_URL = staticRoutesData.logoUrl;
export const DEFAULT_OG_IMAGE = staticRoutesData.defaultOgImage;
export const PRIMARY_PREVIEW_IMAGE = staticRoutesData.primaryPreviewImage;
export const DEFAULT_OG_IMAGE_ALT = staticRoutesData.defaultOgImageAlt;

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
  ogType: 'website';
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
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
    name: SITE_NAME,
    legalName: staticRoutesData.brandNameVi,
    alternateName: [
      staticRoutesData.brandNameVi,
      staticRoutesData.brandNameEn,
      staticRoutesData.shortBrandVi,
    ],
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 512,
      height: 512,
    },
    image: {
      '@type': 'ImageObject',
      url: PRIMARY_PREVIEW_IMAGE,
      width: 1200,
      height: 900,
    },
    slogan: 'Lưu Giữ Giá Trị Thiên Nhiên',
    description:
      'Công ty TNHH Lê Trung Thiên (Le Trung Thien Ltd., Co.) là nhà sản xuất trái cây sấy dẻo, sấy dẻo không đường, chuối nhúng sô-cô-la và gia công OEM/ODM B2B đạt chứng chỉ BRC (BRCGS), IFS, ISO 22000, HACCP, FDA, Kosher và Halal tại Việt Nam.',
    knowsAbout: [
      'Trái cây sấy dẻo',
      'Sấy dẻo không đường',
      'Xoài sấy dẻo',
      'Chuối sấy nhúng sô-cô-la',
      'Gia công trái cây sấy dẻo B2B (OEM/ODM)',
      'Soft-dried fruits Vietnam',
      'No-sugar-added dried fruit',
      'Chocolate-dipped dried fruits',
      'BRCGS Food Safety',
      'IFS Food',
      'ISO 22000',
      'HACCP',
      'FDA',
      'Kosher',
      'Halal',
    ],
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'BRCGS Global Standard for Food Safety (BRC Food)',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'IFS Food (International Featured Standards)',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'ISO 22000 Food Safety Management System',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'HACCP Food Safety System',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'U.S. FDA Food Facility Registration',
        credentialCategory: 'registration',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'Kosher Dietary Certification (cRc)',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'Halal Food Certification',
        credentialCategory: 'certification',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'GMP & SMETA Ethical Trade Compliance',
        credentialCategory: 'certification',
      },
    ],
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
    name: SITE_NAME,
    alternateName: [
      staticRoutesData.brandNameVi,
      staticRoutesData.brandNameEn,
      staticRoutesData.shortBrandVi,
    ],
    url: `${SITE_URL}/`,
    inLanguage: ['vi', 'en'],
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function buildFaqJsonLd(lang: Language): Record<string, unknown> {
  if (lang === 'en') {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What international certifications does Le Trung Thien hold?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Le Trung Thien Ltd., Co. operates a certified soft-dried fruit manufacturing facility holding BRCGS (BRC Food), IFS Food, ISO 22000, HACCP, GMP, U.S. FDA registration, cRc Kosher, Halal, and SMETA compliance for export to the US, EU, Israel, South Korea, and ASEAN.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do you manufacture no-sugar-added soft-dried fruits?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Our no-sugar-added soft-dried fruit line preserves 100% natural sweetness from ripe Vietnamese mango, red dragon fruit, and banana with zero added refined sugar.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do you provide B2B OEM/ODM private-label dried fruit manufacturing?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. We supply 20 kg bulk export cartons and turnkey retail OEM/ODM packaging across low-sugar, no-sugar-added, chocolate-dipped, chili & salt, crispy oil-free baked, and fruit bar lines.',
          },
        },
      ],
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Công ty TNHH Lê Trung Thiên có những chứng chỉ quốc tế nào?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Nhà máy sản xuất trái cây sấy dẻo Lê Trung Thiên đạt các chứng chỉ an toàn thực phẩm quốc tế gồm BRC (BRCGS), IFS Food, ISO 22000, HACCP, GMP, đăng ký FDA Hoa Kỳ, Kosher (cRc), Halal và SMETA.',
        },
      },
      {
        '@type': 'Question',
        name: 'Lê Trung Thiên có sản xuất trái cây sấy dẻo không đường không?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Có. Chúng tôi cung cấp dòng trái cây sấy dẻo không đường 100% vị ngọt tự nhiên từ xoài, thanh long ruột đỏ và chuối chín cây, không thêm đường tinh luyện.',
        },
      },
      {
        '@type': 'Question',
        name: 'Công ty có nhận gia công trái cây sấy dẻo B2B (OEM/ODM) xuất khẩu không?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Có. Chúng tôi cung ứng sỉ thùng 20 kg và gia công nhãn riêng OEM/ODM cho các dòng trái cây sấy dẻo ít đường, không đường, nhúng sô-cô-la, sấy muối ớt, sấy giòn không chiên dầu và thanh trái cây (Fruit Bar).',
        },
      },
    ],
  };
}

export function buildWebPageJsonLd(
  url: string,
  title: string,
  imageUrl: string,
  caption: string,
  width = 1200,
  height = 900,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    isPartOf: {'@id': `${SITE_URL}/#website`},
    about: {'@id': `${SITE_URL}/#organization`},
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: imageUrl,
      width,
      height,
      caption,
    },
    thumbnailUrl: imageUrl,
  };
}

export function buildCatalogCollectionJsonLd(
  products: Product[],
  lang: Language,
  listName: string,
  pageUrl: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    name: listName,
    url: pageUrl,
    isPartOf: {'@id': `${SITE_URL}/#website`},
    about: {'@id': `${SITE_URL}/#organization`},
    mainEntity: {
      '@type': 'ItemList',
      name: listName,
      url: pageUrl,
      numberOfItems: products.length,
      itemListElement: products.slice(0, 36).map((p, idx) => {
        const localized = getLocalizedProduct(p, lang);
        const url = `${SITE_URL}${getProductDetailPath(p)}`;
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: localized.name || p.name,
          url,
        };
      }),
    },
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
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      ogImageWidth: 1200,
      ogImageHeight: 630,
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

    const imageUrl = toAbsoluteSeoUrl(activeProduct.imageUrl);
    // B2B/OEM catalog items do not publish retail prices (offers), reviews, or aggregateRating.
    // Emit WebPage + BreadcrumbList instead of Product to avoid Search Console Product snippet errors.
    const detailPageSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description: cleanDesc,
      isPartOf: {'@id': `${SITE_URL}/#website`},
      about: {
        '@type': 'Thing',
        name: localized.name || activeProduct.name,
        description: cleanDesc,
        image: imageUrl,
        additionalType: translateCategory(activeProduct.fruitCategory, lang),
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
        caption: localized.name || activeProduct.name,
      },
      thumbnailUrl: imageUrl,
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
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      canonicalUrl,
      ogType: 'website',
      ogImage: imageUrl,
      ogImageAlt: localized.name || activeProduct.name,
      ogLocale: isEn ? 'en_US' : 'vi_VN',
      ogLocaleAlternate: isEn ? 'vi_VN' : 'en_US',
      jsonLd: [orgSchema, detailPageSchema, breadcrumb],
    };
  }

  const routePath =
    page === 'products'
      ? getProductLinePath(selectedProductLine)
      : getRoutePath(page);
  const entry = findStaticEntry(routePath);
  const canonicalUrl = `${SITE_URL}${entry.path}`;

  const jsonLd: Array<Record<string, unknown>> = [orgSchema];
  const resolvedTitle = isEn ? entry.titleEn : entry.titleVi;
  if (page === 'home') {
    jsonLd.push(webSiteSchema);
    jsonLd.push(
      buildWebPageJsonLd(
        canonicalUrl,
        resolvedTitle,
        PRIMARY_PREVIEW_IMAGE,
        DEFAULT_OG_IMAGE_ALT,
      ),
    );
    jsonLd.push(buildFaqJsonLd(lang));
    if (publicProducts.length > 0) {
      jsonLd.push(
        buildCatalogCollectionJsonLd(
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
    if (page === 'partners' || page === 'about') {
      jsonLd.push(buildFaqJsonLd(lang));
    }
    if (page === 'products' && publicProducts.length > 0) {
      jsonLd.push(
        buildCatalogCollectionJsonLd(
          publicProducts,
          lang,
          label,
          canonicalUrl,
        ),
      );
    }
  }

  return {
    title: resolvedTitle,
    description: isEn ? entry.descriptionEn : entry.descriptionVi,
    keywords: isEn ? entry.keywordsEn : entry.keywordsVi,
    robots: entry.robots,
    canonicalUrl,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogLocale: isEn ? 'en_US' : 'vi_VN',
    ogLocaleAlternate: isEn ? 'vi_VN' : 'en_US',
    jsonLd,
  };
}
