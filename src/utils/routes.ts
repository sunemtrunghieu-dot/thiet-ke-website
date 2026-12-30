import type {PageRoute} from '../components/Navbar';
import type {Product} from '../types';
import {
  classifyProductLine,
  getCustomProductLines,
  PRODUCT_LINE_ORDER,
  type CustomProductLine,
  type ProductLineId,
} from './productGroups';

export interface ParsedRoute {
  page: PageRoute;
  productLine: 'all' | ProductLineId;
  productSlug: string | null;
}

const PRODUCT_LINE_SET = new Set<string>(PRODUCT_LINE_ORDER);

export function isProductLineSlug(
  value: string,
  customLinesOverride?: CustomProductLine[],
): value is ProductLineId {
  const lower = value.toLowerCase();
  if (PRODUCT_LINE_SET.has(lower)) return true;
  return getCustomProductLines(customLinesOverride).some((c) => c.id === lower);
}

export function getRoutePath(page: PageRoute): string {
  switch (page) {
    case 'home':
      return '/';
    case 'about':
      return '/about';
    case 'rd':
      return '/rd';
    case 'products':
      return '/products';
    case 'product-detail':
      return '/products';
    case 'partners':
      return '/partners';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
  }
}

export function getProductLinePath(lineId: 'all' | ProductLineId): string {
  if (lineId === 'all') return '/products';
  return `/products/${lineId}`;
}

export function getProductSlugSegment(product: Product): string {
  const raw = (product.slug || product.id || '').trim().toLowerCase();
  return encodeURIComponent(raw);
}

export function getProductDetailPath(product: Product): string {
  const lineId = classifyProductLine(product);
  return `/products/${lineId}/${getProductSlugSegment(product)}`;
}

export function parseAppLocation(pathname: string): ParsedRoute {
  const trimmed = pathname.replace(/\/+$/, '') || '/';
  const lower = trimmed.toLowerCase();

  if (lower === '/admin' || lower.startsWith('/admin/')) {
    return {page: 'admin', productLine: 'all', productSlug: null};
  }
  if (lower === '/about') {
    return {page: 'about', productLine: 'all', productSlug: null};
  }
  if (lower === '/rd' || lower === '/pg/rd') {
    return {page: 'rd', productLine: 'all', productSlug: null};
  }
  if (lower === '/partners') {
    return {page: 'partners', productLine: 'all', productSlug: null};
  }
  if (lower === '/contact') {
    return {page: 'contact', productLine: 'all', productSlug: null};
  }
  if (lower === '/products') {
    return {page: 'products', productLine: 'all', productSlug: null};
  }
  if (lower.startsWith('/products/')) {
    const segments = trimmed
      .slice('/products/'.length)
      .split('/')
      .map((s) => {
        try {
          return decodeURIComponent(s).trim();
        } catch {
          return s.trim();
        }
      })
      .filter(Boolean);

    if (segments.length === 0) {
      return {page: 'products', productLine: 'all', productSlug: null};
    }

    if (segments.length === 1) {
      const seg = segments[0].toLowerCase();
      if (isProductLineSlug(seg)) {
        return {page: 'products', productLine: seg, productSlug: null};
      }
      return {page: 'product-detail', productLine: 'all', productSlug: seg};
    }

    const first = segments[0].toLowerCase();
    const second = segments[1].toLowerCase();
    return {
      page: 'product-detail',
      productLine: isProductLineSlug(first) ? first : 'all',
      productSlug: second,
    };
  }

  return {page: 'home', productLine: 'all', productSlug: null};
}

export function findProductByRouteSlug(
  products: Product[],
  slugOrId: string | null,
): Product | null {
  if (!slugOrId) return null;
  const target = slugOrId.trim().toLowerCase();
  if (!target) return null;
  return (
    products.find((p) => p.slug?.trim().toLowerCase() === target) ??
    products.find((p) => p.id.trim().toLowerCase() === target) ??
    null
  );
}
