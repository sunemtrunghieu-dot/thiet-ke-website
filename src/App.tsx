import {onAuthStateChanged, signOut} from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  Pencil,
  Settings,
  ShieldCheck,
  Type,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {AboutPage} from './components/AboutPage';
import {CertificationsSection} from './components/CertificationsSection';
import {GlobalPresenceSection} from './components/GlobalPresenceSection';
import {ContactPage} from './components/ContactPage';
import {FirestoreRulesModal} from './components/FirestoreRulesModal';
import {Footer} from './components/Footer';
import {HomeGroupedProducts} from './components/HomeGroupedProducts';
import {
  InlineQuickEditorModal,
  type InlineEditTarget,
} from './components/InlineQuickEditorModal';
import {InternalPortal} from './components/InternalPortal';
import {Navbar} from './components/Navbar';
import type {PageRoute} from './components/Navbar';
import {NewsSection} from './components/NewsSection';
import {PartnersPage} from './components/PartnersPage';
import {ProductDetailPage} from './components/ProductDetailPage';
import {ResearchPage} from './components/ResearchPage';
import {SeoHead} from './components/SeoHead';
import {SmartProductSearch} from './components/SmartProductSearch';
import {UniversalDirectEditor} from './components/UniversalDirectEditor';
import {WatermarkedImage} from './components/WatermarkedImage';
import {
  DEFAULT_COMPANY,
  DEFAULT_SITE_CONTENT,
  SEED_NEWS_ARTICLES,
} from './data/seedData';
import {auth} from './firebase';
import {getLocalizedCompany, useLanguage} from './i18n';
import {
  clearAdminSessionToken,
  getAdminSessionToken,
} from './services/adminSession';
import {
  CMS_UPDATED_EVENT,
  fetchServerCmsOverrides,
  mergeNewsWithOverrides,
  mergeProductsWithOverrides,
  mergeSiteContentWithOverrides,
  readLocalCmsOverrides,
  type CmsOverridesState,
} from './services/cmsSync';
import {
  ensureInitialFirestoreSeed,
  resolvePortalUser,
  subscribeInternalProductPrices,
  subscribePublicCompany,
  subscribePublicNews,
  subscribePublicProducts,
  subscribePublicSiteContent,
  userCanAccessModule,
  type ProductPriceRecord,
} from './services/firestoreStore';
import type {
  CompanyInfo,
  HomeSectionId,
  NewsArticle,
  Product,
  PublicUser,
  SiteContent,
} from './types';
import {
  getProductLineLabel,
  setActiveCustomProductLines,
  type ProductLineId,
} from './utils/productGroups';
import {
  findProductByRouteSlug,
  getProductDetailPath,
  getProductLinePath,
  getRoutePath,
  isProductLineSlug,
  parseAppLocation,
  type ParsedRoute,
} from './utils/routes';

const DEFAULT_HOME_SECTION_ORDER: HomeSectionId[] = [
  'hero',
  'story',
  'certifications',
  'global-presence',
  'products',
  'news',
  'b2b',
];

function getInitialParsedRoute(): ParsedRoute {
  if (typeof window !== 'undefined') {
    return parseAppLocation(window.location.pathname);
  }
  return {page: 'home', productLine: 'all', productSlug: null};
}

export default function App() {
  const {lang} = useLanguage();
  const initialRoute = useMemo(() => getInitialParsedRoute(), []);
  const [activePage, setActivePage] = useState<PageRoute>(initialRoute.page);
  const [selectedProductLine, setSelectedProductLine] = useState<
    'all' | ProductLineId
  >(initialRoute.productLine);
  const [routeProductSlug, setRouteProductSlug] = useState<string | null>(
    initialRoute.productSlug,
  );
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [publicNews, setPublicNews] =
    useState<NewsArticle[]>(SEED_NEWS_ARTICLES);
  const [newsIsLive, setNewsIsLive] = useState(false);
  const [company, setCompany] = useState<CompanyInfo>(DEFAULT_COMPANY);
  const [siteContent, setSiteContent] =
    useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [siteContentIsLive, setSiteContentIsLive] = useState(false);
  const [cmsOverrides, setCmsOverrides] = useState<CmsOverridesState>(() =>
    readLocalCmsOverrides(),
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Admin / Internal Portal Auth & Internal Prices & Inline Edit Mode
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(
    null,
  );
  const [internalPriceMap, setInternalPriceMap] = useState<
    Record<string, ProductPriceRecord>
  >({});
  const [editMode, setEditMode] = useState(false);
  const [inlineEditTarget, setInlineEditTarget] =
    useState<InlineEditTarget | null>(null);
  const [inlineSavedMsg, setInlineSavedMsg] = useState('');
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [manageTextOpen, setManageTextOpen] = useState(false);

  const isAdminUser = currentUser?.role === 'admin';

  useEffect(() => {
    if (!isAdminUser) {
      setEditMode(false);
      setInlineEditTarget(null);
      setRulesModalOpen(false);
      setManageTextOpen(false);
    }
  }, [isAdminUser]);

  useEffect(() => {
    let cancelled = false;
    fetchServerCmsOverrides()
      .then((serverOverrides) => {
        if (!cancelled) {
          setCmsOverrides(serverOverrides);
        }
      })
      .catch(() => {});

    const handleCmsUpdate = (e: Event) => {
      const detail = (e as CustomEvent<CmsOverridesState>).detail;
      setCmsOverrides(detail || readLocalCmsOverrides());
    };
    window.addEventListener(CMS_UPDATED_EVENT, handleCmsUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener(CMS_UPDATED_EVENT, handleCmsUpdate);
    };
  }, []);

  const effectiveSiteContent = useMemo(
    () =>
      mergeSiteContentWithOverrides(
        siteContent,
        siteContentIsLive,
        cmsOverrides,
      ),
    [siteContent, siteContentIsLive, cmsOverrides],
  );

  setActiveCustomProductLines(effectiveSiteContent.customProductLines);

  useEffect(() => {
    if (
      activePage === 'product-detail' &&
      routeProductSlug &&
      !selectedProduct &&
      isProductLineSlug(routeProductSlug, effectiveSiteContent.customProductLines)
    ) {
      const hasProductMatch = effectivePublicProducts.some(
        (p) =>
          p.slug?.trim().toLowerCase() === routeProductSlug.toLowerCase() ||
          p.id.trim().toLowerCase() === routeProductSlug.toLowerCase(),
      );
      if (!hasProductMatch) {
        setActivePage('products');
        setSelectedProductLine(routeProductSlug.toLowerCase());
        setRouteProductSlug(null);
      }
    }
  }, [
    activePage,
    routeProductSlug,
    selectedProduct,
    effectiveSiteContent.customProductLines,
  ]);

  const effectivePublicNews = useMemo(
    () => mergeNewsWithOverrides(publicNews, newsIsLive, cmsOverrides),
    [publicNews, newsIsLive, cmsOverrides],
  );

  const allMergedProducts = useMemo(
    () => mergeProductsWithOverrides(publicProducts, cmsOverrides),
    [publicProducts, cmsOverrides],
  );

  const effectivePublicProducts = useMemo(
    () => allMergedProducts.filter((p) => p.isVisible !== false),
    [allMergedProducts],
  );

  const displayCompany = useMemo(
    () => getLocalizedCompany(company, lang),
    [company, lang],
  );
  const activeSelectedProduct = useMemo(() => {
    if (activePage === 'product-detail' && routeProductSlug) {
      const matched = findProductByRouteSlug(
        effectivePublicProducts,
        routeProductSlug,
      );
      if (matched) return matched;
    }
    if (!selectedProduct) return null;
    if (
      activePage === 'product-detail' &&
      routeProductSlug &&
      selectedProduct.slug?.trim().toLowerCase() !==
        routeProductSlug.trim().toLowerCase() &&
      selectedProduct.id.trim().toLowerCase() !==
        routeProductSlug.trim().toLowerCase()
    ) {
      return null;
    }
    return (
      effectivePublicProducts.find((p) => p.id === selectedProduct.id) ??
      selectedProduct
    );
  }, [activePage, routeProductSlug, effectivePublicProducts, selectedProduct]);

  const adminProducts = useMemo(() => {
    return allMergedProducts.map((p) => {
      const priceRec = internalPriceMap[p.id];
      return priceRec
        ? {
            ...p,
            priceVnd: priceRec.priceVnd,
            originalPriceVnd: priceRec.originalPriceVnd ?? null,
            priceUnit: priceRec.priceUnit || p.priceUnit,
          }
        : p;
    });
  }, [allMergedProducts, internalPriceMap]);

  const orderedHomeSections = useMemo<HomeSectionId[]>(() => {
    const rawOrder = effectiveSiteContent.homeSectionOrder;
    if (!Array.isArray(rawOrder) || rawOrder.length === 0) {
      return DEFAULT_HOME_SECTION_ORDER;
    }
    const seen = new Set<HomeSectionId>();
    const result: HomeSectionId[] = [];
    for (const id of rawOrder) {
      if (DEFAULT_HOME_SECTION_ORDER.includes(id) && !seen.has(id)) {
        seen.add(id);
        result.push(id);
      }
    }
    for (const id of DEFAULT_HOME_SECTION_ORDER) {
      if (!seen.has(id)) {
        if (id === 'global-presence') {
          const certIdx = result.indexOf('certifications');
          if (certIdx !== -1) {
            result.splice(certIdx + 1, 0, id);
            seen.add(id);
            continue;
          }
        }
        result.push(id);
      }
    }
    return result;
  }, [effectiveSiteContent.homeSectionOrder]);

  const homeSectionVisibility =
    effectiveSiteContent.homeSectionVisibility || {};

  const homeDisplayedProducts = useMemo(() => {
    const ids = effectiveSiteContent.featuredProductIds;
    if (!Array.isArray(ids) || ids.length === 0) {
      return effectivePublicProducts;
    }
    const byId = new Map(effectivePublicProducts.map((p) => [p.id, p]));
    const picked: Product[] = [];
    for (const id of ids) {
      const match = byId.get(id);
      if (match) picked.push(match);
    }
    return picked.length > 0 ? picked : effectivePublicProducts;
  }, [effectivePublicProducts, effectiveSiteContent.featuredProductIds]);

  const [quoteSubject, setQuoteSubject] = useState<
    {type: 'general'} | {type: 'partner'; viTitle: string; enTitle: string}
  >({type: 'general'});

  const quoteProduct = useMemo(() => {
    if (quoteSubject.type === 'partner') {
      return lang === 'en' ? quoteSubject.enTitle : quoteSubject.viTitle;
    }
    return 'Tư vấn chung';
  }, [quoteSubject, lang]);

  const quoteMessage = useMemo(() => {
    if (quoteSubject.type !== 'partner') {
      return '';
    }
    const label = lang === 'en' ? quoteSubject.enTitle : quoteSubject.viTitle;
    return lang === 'en'
      ? `I would like to discuss partnership regarding: ${label}.`
      : `Tôi muốn trao đổi hợp tác về: ${label}.`;
  }, [quoteSubject, lang]);

  // Public real-time Firestore listeners (Company, Products, News, Homepage Content)
  useEffect(() => {
    const unsubCompany = subscribePublicCompany((nextCompany) => {
      setCompany(nextCompany);
    });
    const unsubProducts = subscribePublicProducts((items) => {
      setPublicProducts(items);
      setProductsLoading(false);
    });
    const unsubNews = subscribePublicNews((articles, isLive) => {
      setPublicNews(articles);
      setNewsIsLive(Boolean(isLive));
    });
    const unsubSiteContent = subscribePublicSiteContent((content, isLive) => {
      setSiteContent(content);
      setSiteContentIsLive(Boolean(isLive));
    });
    return () => {
      unsubCompany();
      unsubProducts();
      unsubNews();
      unsubSiteContent();
    };
  }, []);

  // Browser URL history sync (/, /about, /rd, /products, /products/:line, /products/:line/:slug, /partners, /contact, /admin)
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseAppLocation(window.location.pathname);
      setActivePage(parsed.page);
      setSelectedProductLine(parsed.productLine);
      setRouteProductSlug(parsed.productSlug);
      if (parsed.page !== 'product-detail') {
        setSelectedProduct(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic robots meta protection for /admin & page title sync
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      activePage === 'admin' ? 'noindex, nofollow' : 'index, follow',
    );

    const brand =
      lang === 'en' ? 'Le Trung Thien Ltd., Co.' : 'Công ty TNHH Lê Trung Thiên';
    if (activePage === 'product-detail' && activeSelectedProduct) {
      const titleName =
        lang === 'en' && activeSelectedProduct.nameEn
          ? activeSelectedProduct.nameEn
          : activeSelectedProduct.name;
      document.title = `${titleName} | ${brand}`;
    } else if (activePage === 'products') {
      const lineTitle =
        selectedProductLine === 'all'
          ? lang === 'en'
            ? 'Products'
            : 'Sản phẩm'
          : getProductLineLabel(selectedProductLine, lang);
      document.title = `${lineTitle} | ${brand}`;
    } else if (activePage === 'about') {
      document.title = `${lang === 'en' ? 'About Us' : 'Giới thiệu'} | ${brand}`;
    } else if (activePage === 'rd') {
      document.title = `${lang === 'en' ? 'Research & Development' : 'Nghiên cứu (R&D)'} | ${brand}`;
    } else if (activePage === 'partners') {
      document.title = `${lang === 'en' ? 'Partners' : 'Đối tác'} | ${brand}`;
    } else if (activePage === 'contact') {
      document.title = `${lang === 'en' ? 'Contact' : 'Liên hệ'} | ${brand}`;
    } else if (activePage === 'admin') {
      document.title = `Quản trị | ${brand}`;
    } else {
      document.title = brand;
    }
  }, [activePage, activeSelectedProduct, selectedProductLine, lang]);

  // Firebase Auth listener for /admin portal
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        if (!getAdminSessionToken()) {
          setCurrentUser(null);
          setUnauthorizedEmail(null);
        }
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      try {
        const portalUser = await resolvePortalUser(fbUser);
        if (portalUser) {
          setCurrentUser(portalUser);
          setUnauthorizedEmail(null);
          ensureInitialFirestoreSeed(portalUser).catch(() => {});
        } else {
          setCurrentUser(null);
          setUnauthorizedEmail(fbUser.email || fbUser.uid);
        }
      } catch {
        setCurrentUser(null);
        setUnauthorizedEmail(fbUser.email || null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  // Internal product prices subscription (authenticated Firebase staff/admin only)
  useEffect(() => {
    if (
      !currentUser ||
      !auth.currentUser ||
      !userCanAccessModule(currentUser, 'products')
    ) {
      setInternalPriceMap({});
      return;
    }
    const unsubPrices = subscribeInternalProductPrices((priceMap) => {
      setInternalPriceMap(priceMap);
    });
    return () => unsubPrices();
  }, [currentUser]);

  const handleLogout = async () => {
    clearAdminSessionToken();
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch {
      // Ignore Firebase signOut failure if using server session only
    }
    setCurrentUser(null);
    setUnauthorizedEmail(null);
  };

  const pushPath = (nextPath: string) => {
    if (typeof window === 'undefined') return;
    const current = window.location.pathname.replace(/\/+$/, '') || '/';
    const target = nextPath.replace(/\/+$/, '') || '/';
    if (current !== target) {
      window.history.pushState(null, '', target);
    }
  };

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    if (page === 'products') {
      setSelectedProductLine('all');
      setRouteProductSlug(null);
      setSelectedProduct(null);
      pushPath(getRoutePath('products'));
    } else if (page !== 'product-detail') {
      setRouteProductSlug(null);
      if (page !== 'admin') {
        setSelectedProduct(null);
      }
      pushPath(getRoutePath(page));
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectProductLine = (line: 'all' | ProductLineId) => {
    setSelectedProductLine(line);
    setRouteProductSlug(null);
    setSelectedProduct(null);
    setActivePage('products');
    pushPath(getProductLinePath(line));
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectProduct = (product: Product) => {
    const cleanSlug = (product.slug || product.id || '').trim().toLowerCase();
    setSelectedProduct({...product, priceVnd: null});
    setRouteProductSlug(cleanSlug);
    setActivePage('product-detail');
    pushPath(getProductDetailPath(product));
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleGoToGeneralContact = () => {
    setQuoteSubject({type: 'general'});
    navigate('contact');
  };

  const handleExploreProductsFromHome = () => {
    const el = document.getElementById('tim-kiem-san-pham');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    } else {
      navigate('products');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A261B]">
      <SeoHead
        activePage={activePage}
        lang={lang}
        selectedProductLine={selectedProductLine}
        activeProduct={activeSelectedProduct}
        publicProducts={effectivePublicProducts}
        company={company}
      />
      <Navbar activePage={activePage} onNavigate={navigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            {orderedHomeSections.map((sectionId) => {
              if (homeSectionVisibility[sectionId] === false) {
                return null;
              }
              if (sectionId === 'hero') {
                return (
                  <section
                    key="hero"
                    className="relative overflow-hidden bg-[#172C18] border-b border-[#29472A]"
                  >
                    <img
                      src={
                        effectiveSiteContent.heroImageUrl ||
                        DEFAULT_SITE_CONTENT.heroImageUrl
                      }
                      alt={
                        lang === 'en'
                          ? 'Vietnamese tropical fruits and Le Trung Thien soft-dried fruit products'
                          : 'Trái cây nhiệt đới Việt Nam và các sản phẩm trái cây sấy dẻo Lê Trung Thiên'
                      }
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-r from-[#132414]/92 via-[#183019]/80 to-[#183019]/35"
                    />

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
                      {isAdminUser && editMode && (
                        <div
                          data-direct-edit-ui="true"
                          className="flex justify-end mb-4 sm:mb-0 sm:absolute sm:top-5 sm:right-6 lg:right-8 z-10"
                        >
                          <button
                            type="button"
                            onClick={() => setInlineEditTarget({type: 'hero'})}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg shadow-md cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'en'
                                ? 'Edit Banner & Headline'
                                : 'Sửa Banner & Tiêu đề'}
                            </span>
                          </button>
                        </div>
                      )}

                      <div className="max-w-2xl space-y-5">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#C7E09E]">
                          <Leaf className="w-4 h-4 text-[#A7D65E]" aria-hidden="true" />
                          <span className="text-sm sm:text-base">{displayCompany.companyName}</span>
                        </div>

                        <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.12] tracking-tight">
                          {lang === 'en'
                            ? effectiveSiteContent.heroTitleEn || displayCompany.slogan
                            : effectiveSiteContent.heroTitleVi !==
                                DEFAULT_SITE_CONTENT.heroTitleVi
                              ? effectiveSiteContent.heroTitleVi
                              : displayCompany.slogan}
                        </h1>

                        <p className="text-base sm:text-lg font-medium text-[#EEF4E8] leading-relaxed">
                          {lang === 'en'
                            ? effectiveSiteContent.heroSubtitleEn ||
                              DEFAULT_SITE_CONTENT.heroSubtitleEn
                            : effectiveSiteContent.heroSubtitleVi ||
                              DEFAULT_SITE_CONTENT.heroSubtitleVi}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={handleExploreProductsFromHome}
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>
                              {lang === 'en'
                                ? effectiveSiteContent.heroPrimaryCtaEn ||
                                  'Explore Products'
                                : effectiveSiteContent.heroPrimaryCtaVi ||
                                  'Khám phá sản phẩm'}
                            </span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={handleGoToGeneralContact}
                            className="px-6 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/35 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {lang === 'en'
                              ? effectiveSiteContent.heroSecondaryCtaEn ||
                                'Partner With Us'
                              : effectiveSiteContent.heroSecondaryCtaVi ||
                                'Liên hệ hợp tác'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              }

              if (sectionId === 'story') {
                return (
                  <section
                    key="story"
                    className="relative bg-[#FAF9F4] border-b border-[#E7EBE0]"
                  >
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                      {isAdminUser && editMode && (
                        <div
                          data-direct-edit-ui="true"
                          className="flex justify-end mb-5"
                        >
                          <button
                            type="button"
                            onClick={() => setInlineEditTarget({type: 'story'})}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg shadow-xs cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'en'
                                ? 'Edit Brand Story & Factory Photos'
                                : 'Sửa Giới thiệu & Ảnh Nhà máy'}
                            </span>
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                        <div className="lg:col-span-7 flex flex-col justify-center">
                          <p className="w-full text-sm sm:text-[15px] text-[#465548] leading-relaxed text-justify space-y-3">
                            <span className="block text-left font-semibold text-[#1A261B]">
                              {lang === 'en'
                                ? effectiveSiteContent.storyTitleEn
                                : effectiveSiteContent.storyTitleVi}
                            </span>
                            {(lang === 'en'
                              ? effectiveSiteContent.storyBodyEn
                              : effectiveSiteContent.storyBodyVi
                            )
                              .split(/\n{2,}/)
                              .map((para) => para.trim())
                              .filter(Boolean)
                              .map((para, idx) => (
                                <span key={idx} className="block">
                                  {para}
                                </span>
                              ))}
                          </p>
                        </div>

                        <div className="lg:col-span-5 flex flex-col justify-center">
                          <div className="grid grid-cols-2 gap-3">
                            {effectiveSiteContent.factoryPhotos.map((photo, idx) => (
                              <figure
                                key={`${photo.imageUrl.slice(0, 24)}-${idx}`}
                                className={`rounded-xl overflow-hidden border border-[#E2E6DA] bg-[#F3F5EE] ${
                                  effectiveSiteContent.factoryPhotos.length === 3 &&
                                  idx === 0
                                    ? 'col-span-2 aspect-[16/9]'
                                    : 'aspect-[4/3]'
                                }`}
                              >
                                <WatermarkedImage
                                  src={photo.imageUrl}
                                  alt={
                                    lang === 'en' ? photo.captionEn : photo.captionVi
                                  }
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </figure>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              }

              if (sectionId === 'certifications') {
                return <CertificationsSection key="certifications" />;
              }

              if (sectionId === 'global-presence') {
                return <GlobalPresenceSection key="global-presence" />;
              }

              if (sectionId === 'products') {
                return (
                  <HomeGroupedProducts
                    key="products"
                    products={homeDisplayedProducts}
                    totalCatalogCount={effectivePublicProducts.length}
                    loading={productsLoading}
                    onSelectProduct={handleSelectProduct}
                    onOpenGroup={handleSelectProductLine}
                    onViewAllProducts={() => navigate('products')}
                    onContact={handleGoToGeneralContact}
                    editMode={isAdminUser && editMode}
                    onEditProduct={(product) =>
                      setInlineEditTarget({type: 'product', product})
                    }
                    onCreateProduct={() =>
                      setInlineEditTarget({type: 'product', product: null})
                    }
                    productLineOrder={effectiveSiteContent.productLineOrder}
                  />
                );
              }

              if (sectionId === 'news') {
                return (
                  <NewsSection
                    key="news"
                    articles={effectivePublicNews}
                    featuredArticleIds={effectiveSiteContent.featuredNewsIds}
                    editMode={isAdminUser && editMode}
                    onEditArticle={(article) =>
                      setInlineEditTarget({type: 'news', article})
                    }
                    onCreateArticle={() =>
                      setInlineEditTarget({type: 'news', article: null})
                    }
                  />
                );
              }

              if (sectionId === 'b2b') {
                return (
                  <section key="b2b" className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                      <div className="rounded-2xl bg-[#315C32] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-8 space-y-3">
                          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                            {lang === 'en'
                              ? 'Connecting Agricultural Supply Chains & Nationwide Distribution'
                              : 'Kết nối nguồn cung ứng nông sản & hợp tác phân phối toàn quốc'}
                          </h2>
                          <p className="text-sm sm:text-base text-[#DCE7DC] leading-relaxed max-w-2xl">
                            {lang === 'en'
                              ? 'We fulfill wholesale bulk orders, private-label OEM manufacturing, and procure fresh tropical fruits directly from certified orchards and cooperatives.'
                              : 'Chúng tôi cung ứng đơn hàng sỉ, gia công OEM nhãn hiệu riêng và trực tiếp thu mua trái cây tươi từ nhà vườn, hợp tác xã đạt chuẩn chất lượng.'}
                          </p>
                        </div>
                        <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => navigate('partners')}
                            className="px-5 py-3 text-sm font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-xl transition-colors cursor-pointer"
                          >
                            {lang === 'en'
                              ? 'Explore Partnerships'
                              : 'Tìm hiểu hợp tác'}
                          </button>
                          <button
                            type="button"
                            onClick={handleGoToGeneralContact}
                            className="px-5 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                          >
                            {lang === 'en' ? 'Contact Us' : 'Liên hệ hợp tác'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              }

              return null;
            })}
          </>
        )}

        {activePage === 'about' && (
          <AboutPage
            slogan={displayCompany.slogan}
            onExploreProducts={() => navigate('products')}
            onContact={() => navigate('contact')}
          />
        )}

        {activePage === 'products' && (
          <SmartProductSearch
            products={effectivePublicProducts}
            loading={productsLoading}
            onSelectProduct={handleSelectProduct}
            onContact={handleGoToGeneralContact}
            onNavigateHome={() => navigate('home')}
            initialLine={selectedProductLine}
            onSelectLine={handleSelectProductLine}
            title={
              selectedProductLine !== 'all'
                ? getProductLineLabel(selectedProductLine, lang)
                : lang === 'en'
                  ? 'Soft-Dried Fruit Product Catalog'
                  : 'Danh mục sản phẩm trái cây sấy dẻo'
            }
            subtitle={
              lang === 'en'
                ? 'Quickly search mango, dragon fruit, jackfruit, passion fruit, pomelo peel, soursop, and pineapple varieties by Le Trung Thien Ltd., Co.'
                : 'Tìm kiếm nhanh các dòng xoài, thanh long, mít, chanh dây, vỏ bưởi, mãng cầu, thơm sấy dẻo của Công ty TNHH Lê Trung Thiên.'
            }
            editMode={isAdminUser && editMode}
            onEditProduct={(product) =>
              setInlineEditTarget({type: 'product', product})
            }
            onCreateProduct={() =>
              setInlineEditTarget({type: 'product', product: null})
            }
            productLineOrder={effectiveSiteContent.productLineOrder}
          />
        )}

        {activePage === 'product-detail' && activeSelectedProduct && (
          <ProductDetailPage
            product={activeSelectedProduct}
            relatedProducts={effectivePublicProducts
              .filter((p) => p.id !== activeSelectedProduct.id)
              .slice(0, 3)}
            onBack={() => navigate('products')}
            onSelectLine={handleSelectProductLine}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activePage === 'product-detail' && !activeSelectedProduct && (
          <section className="py-20 bg-white">
            <div className="max-w-xl mx-auto px-4 text-center space-y-4">
              {productsLoading ? (
                <p className="text-sm text-[#556457]">
                  {lang === 'en'
                    ? 'Loading product details...'
                    : 'Đang tải thông tin sản phẩm...'}
                </p>
              ) : (
                <>
                  <h1 className="font-display text-2xl font-bold text-[#1A261B]">
                    {lang === 'en'
                      ? 'Product not found'
                      : 'Không tìm thấy sản phẩm'}
                  </h1>
                  <p className="text-sm text-[#556457]">
                    {lang === 'en'
                      ? 'This product URL may have changed or is currently hidden.'
                      : 'Đường dẫn sản phẩm có thể đã thay đổi hoặc hiện đang tạm ẩn.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('products')}
                    className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'en'
                      ? 'Browse all products'
                      : 'Xem tất cả sản phẩm'}
                  </button>
                </>
              )}
            </div>
          </section>
        )}

        {activePage === 'rd' && <ResearchPage />}

        {activePage === 'partners' && (
          <PartnersPage
            onRequestPartner={(subject) => {
              setQuoteSubject({
                type: 'partner',
                viTitle: subject.viTitle,
                enTitle: subject.enTitle,
              });
              navigate('contact');
            }}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage
            company={company}
            products={effectivePublicProducts}
            prefilledProduct={quoteProduct}
            prefilledMessage={quoteMessage}
          />
        )}

        {activePage === 'admin' && (
          <InternalPortal
            initialTab="products"
            authLoading={authLoading}
            currentUser={currentUser}
            unauthorizedEmail={unauthorizedEmail}
            products={adminProducts}
            company={company}
            siteContent={effectiveSiteContent}
            onLogout={handleLogout}
            onServerAuthSuccess={(user) => {
              setCurrentUser(user);
              setUnauthorizedEmail(null);
              setAuthLoading(false);
            }}
            onBackToWebsite={() => navigate('home')}
          />
        )}
      </main>

      <Footer company={company} onNavigate={navigate} />

      <UniversalDirectEditor
        siteContent={effectiveSiteContent}
        activePage={activePage}
        editMode={isAdminUser && editMode}
        isAdmin={isAdminUser}
        currentUser={currentUser}
        manageOpen={manageTextOpen}
        onCloseManage={() => setManageTextOpen(false)}
        onSavedNotice={(msg) => setInlineSavedMsg(msg)}
      />

      {/* Admin Direct-Edit Floating Toolbar & Modals (visible only to authenticated Admin) */}
      {isAdminUser && activePage !== 'admin' && currentUser && (() => {
        const editedTextCount = Object.keys(
          effectiveSiteContent.textOverrides || {},
        ).length;
        return (
          <div
            data-direct-edit-ui="true"
            className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
          >
            {inlineSavedMsg && (
              <div className="bg-[#1A261B] text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-[#315C32]">
                <CheckCircle2
                  className="w-4 h-4 text-[#A7D65E] shrink-0"
                  aria-hidden="true"
                />
                <span>{inlineSavedMsg}</span>
                <button
                  type="button"
                  onClick={() => setInlineSavedMsg('')}
                  aria-label={lang === 'en' ? 'Dismiss' : 'Đóng thông báo'}
                  className="p-0.5 text-white/75 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {editMode && (
              <div className="bg-[#1A261B]/95 text-[#EAF3DD] text-[11px] font-medium px-3 py-1.5 rounded-lg shadow-lg border border-[#315C32]">
                {lang === 'en'
                  ? 'Direct Edit ON — click any text on the page to edit'
                  : 'Đang bật sửa trực tiếp — nhấn vào bất kỳ chữ nào trên trang để sửa'}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-1.5 p-1.5 bg-white/95 backdrop-blur border border-[#CFE0B8] rounded-2xl shadow-xl">
              <button
                type="button"
                onClick={() => setEditMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  editMode
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#A7D65E] hover:bg-[#95C849] text-[#1A261B]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {editMode
                    ? lang === 'en'
                      ? 'Direct Edit: ON'
                      : 'Sửa trực tiếp: ĐANG BẬT'
                    : lang === 'en'
                      ? 'Direct Edit Mode'
                      : 'Chỉnh sửa trực tiếp'}
                </span>
              </button>

              {activePage === 'product-detail' && activeSelectedProduct && (
                <button
                  type="button"
                  onClick={() =>
                    setInlineEditTarget({
                      type: 'product',
                      product: activeSelectedProduct,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1A261B] bg-[#E8F3D4] hover:bg-[#DCEBBE] border border-[#CFE0B8] rounded-xl cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Edit Product' : 'Sửa sản phẩm'}</span>
                </button>
              )}

              {(editMode || editedTextCount > 0) && (
                <button
                  type="button"
                  onClick={() => setManageTextOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-xl cursor-pointer whitespace-nowrap"
                >
                  <Type className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'en'
                      ? `Edited text (${editedTextCount})`
                      : `Chữ đã sửa (${editedTextCount})`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Admin (/admin)' : 'Quản trị (/admin)'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRulesModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#92400E] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {lang === 'en' ? 'Firestore Rules' : 'Quy tắc Firestore'}
                </span>
              </button>
            </div>
          </div>
        );
      })()}

      {isAdminUser && currentUser && (
        <>
          <InlineQuickEditorModal
            target={inlineEditTarget}
            onClose={() => setInlineEditTarget(null)}
            siteContent={effectiveSiteContent}
            articles={effectivePublicNews}
            currentUser={currentUser}
            onSavedNotice={(msg) => setInlineSavedMsg(msg)}
          />
          <FirestoreRulesModal
            open={rulesModalOpen}
            onClose={() => setRulesModalOpen(false)}
            currentUser={currentUser}
          />
        </>
      )}
    </div>
  );
}
