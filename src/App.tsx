import {onAuthStateChanged, signOut} from 'firebase/auth';
import {ArrowRight, Leaf} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {AboutPage} from './components/AboutPage';
import {CertificationsSection} from './components/CertificationsSection';
import {ContactPage} from './components/ContactPage';
import {Footer} from './components/Footer';
import {InternalPortal} from './components/InternalPortal';
import {Navbar} from './components/Navbar';
import type {PageRoute} from './components/Navbar';
import {NewsSection} from './components/NewsSection';
import {PartnersPage} from './components/PartnersPage';
import {ProductDetailPage} from './components/ProductDetailPage';
import {ResearchPage} from './components/ResearchPage';
import {SmartProductSearch} from './components/SmartProductSearch';
import {WatermarkedImage} from './components/WatermarkedImage';
import {
  DEFAULT_COMPANY,
  DEFAULT_SITE_CONTENT,
  SEED_NEWS_ARTICLES,
} from './data/seedData';
import {auth} from './firebase';
import {getLocalizedCompany, useLanguage} from './i18n';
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
  NewsArticle,
  Product,
  PublicUser,
  SiteContent,
} from './types';

function resolveRouteFromPathname(pathname: string): PageRoute {
  const p = pathname.replace(/\/+$/, '').toLowerCase();
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin';
  if (p === '/pg/rd' || p === '/rd') return 'rd';
  return 'home';
}

function getInitialRoute(): PageRoute {
  if (typeof window !== 'undefined') {
    return resolveRouteFromPathname(window.location.pathname);
  }
  return 'home';
}

export default function App() {
  const {lang} = useLanguage();
  const [activePage, setActivePage] = useState<PageRoute>(getInitialRoute);
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [publicNews, setPublicNews] =
    useState<NewsArticle[]>(SEED_NEWS_ARTICLES);
  const [company, setCompany] = useState<CompanyInfo>(DEFAULT_COMPANY);
  const [siteContent, setSiteContent] =
    useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Admin / Internal Portal Auth & Internal Prices
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(
    null,
  );
  const [internalPriceMap, setInternalPriceMap] = useState<
    Record<string, ProductPriceRecord>
  >({});

  const displayCompany = useMemo(
    () => getLocalizedCompany(company, lang),
    [company, lang],
  );
  const activeSelectedProduct = useMemo(() => {
    if (!selectedProduct) return null;
    return (
      publicProducts.find((p) => p.id === selectedProduct.id) ?? selectedProduct
    );
  }, [publicProducts, selectedProduct]);

  const adminProducts = useMemo(() => {
    return publicProducts.map((p) => {
      const priceRec = internalPriceMap[p.id];
      return priceRec
        ? {
            ...p,
            priceVnd: priceRec.priceVnd,
            priceUnit: priceRec.priceUnit || p.priceUnit,
          }
        : p;
    });
  }, [publicProducts, internalPriceMap]);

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
    const unsubNews = subscribePublicNews((articles) => {
      setPublicNews(articles);
    });
    const unsubSiteContent = subscribePublicSiteContent((content) => {
      setSiteContent(content);
    });
    return () => {
      unsubCompany();
      unsubProducts();
      unsubNews();
      unsubSiteContent();
    };
  }, []);

  // Browser URL history sync (/admin, /rd, /)
  useEffect(() => {
    const onPopState = () => {
      setActivePage(resolveRouteFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Firebase Auth listener for /admin portal
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setUnauthorizedEmail(null);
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

  // Internal product prices subscription (authenticated staff/admin only)
  useEffect(() => {
    if (
      !currentUser ||
      (!userCanAccessModule(currentUser, 'products') &&
        !userCanAccessModule(currentUser, 'costing'))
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
    await signOut(auth);
    setCurrentUser(null);
    setUnauthorizedEmail(null);
  };

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const curPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      if (page === 'admin' && curPath !== '/admin') {
        window.history.pushState(null, '', '/admin');
      } else if (page === 'rd' && curPath !== '/rd') {
        window.history.pushState(null, '', '/rd');
      } else if (
        page !== 'admin' &&
        page !== 'rd' &&
        (curPath === '/admin' || curPath.startsWith('/admin/') || curPath === '/rd' || curPath === '/pg/rd')
      ) {
        window.history.pushState(null, '', '/');
      }
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct({...product, priceVnd: null});
    navigate('product-detail');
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
      <Navbar activePage={activePage} onNavigate={navigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            {/* Storefront Opening Showcase Banner (vietnamdriedfruits.vn style) */}
            <section className="relative overflow-hidden bg-[#172C18] border-b border-[#29472A]">
              <img
                src={
                  siteContent.heroImageUrl ||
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
                <div className="max-w-2xl space-y-5">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#C7E09E]">
                    <Leaf className="w-4 h-4 text-[#A7D65E]" aria-hidden="true" />
                    <span>{displayCompany.companyName}</span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.12] tracking-tight">
                    {lang === 'en'
                      ? siteContent.heroTitleEn || displayCompany.slogan
                      : siteContent.heroTitleVi !==
                          DEFAULT_SITE_CONTENT.heroTitleVi
                        ? siteContent.heroTitleVi
                        : displayCompany.slogan}
                  </h1>

                  <p className="text-base sm:text-lg font-medium text-[#EEF4E8] leading-relaxed">
                    {lang === 'en'
                      ? siteContent.heroSubtitleEn ||
                        DEFAULT_SITE_CONTENT.heroSubtitleEn
                      : siteContent.heroSubtitleVi ||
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
                          ? 'Explore Products'
                          : 'Khám phá sản phẩm'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={handleGoToGeneralContact}
                      className="px-6 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/35 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'en' ? 'Partner With Us' : 'Liên hệ hợp tác'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Manufacturer Story Section */}
            <section className="relative bg-[#FAF9F4] border-b border-[#E7EBE0]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-center">
                    <p className="w-full text-sm sm:text-[15px] text-[#465548] leading-relaxed text-justify space-y-3">
                      <span className="block text-left font-semibold text-[#1A261B]">
                        {lang === 'en'
                          ? siteContent.storyTitleEn
                          : siteContent.storyTitleVi}
                      </span>
                      {(lang === 'en'
                        ? siteContent.storyBodyEn
                        : siteContent.storyBodyVi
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
                      {siteContent.factoryPhotos.map((photo, idx) => (
                        <figure
                          key={`${photo.imageUrl.slice(0, 24)}-${idx}`}
                          className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E6DA] bg-[#F3F5EE]"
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

            {/* International Food Safety & Quality Certifications */}
            <CertificationsSection />

            {/* Primary Smart Product Search & Catalog (public prices hidden) */}
            <SmartProductSearch
              products={publicProducts}
              loading={productsLoading}
              onSelectProduct={handleSelectProduct}
              onContact={handleGoToGeneralContact}
            />

            {/* News & Events Layout */}
            <NewsSection articles={publicNews} />

            {/* B2B & Sourcing Quick Action Strip */}
            <section className="py-16 bg-white">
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
            products={publicProducts}
            loading={productsLoading}
            onSelectProduct={handleSelectProduct}
            onContact={handleGoToGeneralContact}
            title={
              lang === 'en'
                ? 'Soft-Dried Fruit Product Catalog'
                : 'Danh mục sản phẩm trái cây sấy dẻo'
            }
            subtitle={
              lang === 'en'
                ? 'Quickly search mango, dragon fruit, jackfruit, passion fruit, pomelo peel, soursop, and pineapple varieties by Le Trung Thien Co., Ltd.'
                : 'Tìm kiếm nhanh các dòng xoài, thanh long, mít, chanh dây, vỏ bưởi, mãng cầu, thơm sấy dẻo của Công ty TNHH Lê Trung Thiên.'
            }
          />
        )}

        {activePage === 'product-detail' && activeSelectedProduct && (
          <ProductDetailPage
            product={activeSelectedProduct}
            relatedProducts={publicProducts
              .filter((p) => p.id !== activeSelectedProduct.id)
              .slice(0, 3)}
            onBack={() => navigate('products')}
            onSelectProduct={handleSelectProduct}
          />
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
            products={publicProducts}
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
            siteContent={siteContent}
            onLogout={handleLogout}
            onBackToWebsite={() => navigate('home')}
          />
        )}
      </main>

      <Footer company={company} onNavigate={navigate} />
    </div>
  );
}
