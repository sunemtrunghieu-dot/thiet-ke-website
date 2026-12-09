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
import {SmartProductSearch} from './components/SmartProductSearch';
import {DEFAULT_COMPANY} from './data/seedData';
import {auth} from './firebase';
import {getLocalizedCompany, useLanguage} from './i18n';
import {
  ensureInitialFirestoreSeed,
  resolvePortalUser,
  subscribeInternalProductPrices,
  subscribePublicCompany,
  subscribePublicProducts,
  userCanAccessModule,
  type ProductPriceRecord,
} from './services/firestoreStore';
import type {CompanyInfo, Product, PublicUser} from './types';

export default function App() {
  const {lang} = useLanguage();
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [company, setCompany] = useState<CompanyInfo>(DEFAULT_COMPANY);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const displayCompany = useMemo(
    () => getLocalizedCompany(company, lang),
    [company, lang],
  );

  const [quoteProduct, setQuoteProduct] = useState('');
  const [quoteMessage, setQuoteMessage] = useState('');

  // Firebase Auth & Internal Prices State
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);
  const [internalPrices, setInternalPrices] = useState<
    Record<string, ProductPriceRecord>
  >({});

  // Public real-time Firestore listeners (Company & Public Catalog without prices)
  useEffect(() => {
    const unsubCompany = subscribePublicCompany((nextCompany) => {
      setCompany(nextCompany);
    });
    const unsubProducts = subscribePublicProducts((items) => {
      setPublicProducts(items);
      setProductsLoading(false);
    });
    return () => {
      unsubCompany();
      unsubProducts();
    };
  }, []);

  // Firebase Auth state persistence across reloads & devices
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setUnauthorizedEmail(null);
        setInternalPrices({});
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const portalUser = await resolvePortalUser(fbUser);
        if (!portalUser) {
          setCurrentUser(null);
          setUnauthorizedEmail(fbUser.email || 'Tài khoản Google');
          setInternalPrices({});
        } else {
          setUnauthorizedEmail(null);
          setCurrentUser(portalUser);
          await ensureInitialFirestoreSeed(portalUser);
        }
      } catch (err) {
        console.error('Auth resolution failed:', err);
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  // Internal confidential prices listener (active only when authorized for products or costing)
  useEffect(() => {
    const canViewPrices =
      userCanAccessModule(currentUser, 'products') ||
      userCanAccessModule(currentUser, 'costing');
    if (!currentUser || !canViewPrices) {
      setInternalPrices({});
      return;
    }
    const unsubPrices = subscribeInternalProductPrices((priceMap) => {
      setInternalPrices(priceMap);
    });
    return () => unsubPrices();
  }, [currentUser]);

  // Merge internal prices only for authenticated portal components
  const internalProducts = useMemo(() => {
    return publicProducts.map((p) => {
      const rec = internalPrices[p.id];
      return rec
        ? {...p, priceVnd: rec.priceVnd, priceUnit: rec.priceUnit || p.priceUnit}
        : p;
    });
  }, [publicProducts, internalPrices]);

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct({...product, priceVnd: null});
    navigate('product-detail');
  };

  const handleGoToGeneralContact = () => {
    setQuoteProduct('Tư vấn chung');
    setQuoteMessage('');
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

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUnauthorizedEmail(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A261B]">
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        isAuthenticated={Boolean(currentUser)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            {/* Storefront Opening Showcase Banner (vietnamdriedfruits.vn style) */}
            <section className="relative overflow-hidden bg-[#172C18] border-b border-[#29472A]">
              <img
                src="/src/assets/images/hero_le_trung_thien_1796193456495.jpg"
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
                    {displayCompany.slogan}
                  </h1>

                  <p className="text-base sm:text-lg font-medium text-[#EEF4E8] leading-relaxed">
                    {lang === 'en'
                      ? 'Le Trung Thien — letrungthien.com is the official website of the manufacturer Le Trung Thien Co., Ltd.'
                      : 'Lê Trung Thiên — letrungthien.com là trang web chính thức của nhà sản xuất Công ty TNHH Lê Trung Thiên.'}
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
                      onClick={() => {
                        setQuoteProduct(
                          lang === 'en' ? 'General Consultation' : 'Tư vấn chung',
                        );
                        setQuoteMessage('');
                        navigate('contact');
                      }}
                      className="px-6 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/35 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'en' ? 'Partner With Us' : 'Liên hệ hợp tác'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Manufacturer Story Section (Preserving exact user-designed wording) */}
            <section className="relative bg-[#FAF9F4] border-b border-[#E7EBE0]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-center">
                    <p className="w-full text-sm sm:text-[15px] text-[#465548] leading-relaxed text-justify space-y-3">
                      {lang === 'en' ? (
                        <>
                          <span className="block text-left font-semibold text-[#1A261B]">
                            Le Trung Thien — letrungthien.com is the official
                            website of the manufacturer Le Trung Thien Co., Ltd.
                          </span>
                          <span className="block">
                            Our team was founded by Assoc. Prof. Dr. Lê Trung
                            Thiên, a lecturer in the Faculty of Food Technology
                            at Nong Lam University – Ho Chi Minh City. Our
                            journey began with a collaborative research project
                            with Prof. Dr. ir. Katleen Raes and other Food
                            Technology professors at Ghent University, Belgium,
                            sponsored by VLIR-UOS. The project focused on
                            increasing the value of fruit and supporting a more
                            sustainable fruit industry through the use of fruit
                            by-products. From this effort, our first two
                            products were dried pomelo peel and dried passion
                            fruit.
                          </span>
                          <span className="block">
                            Guided by our mission to research and develop
                            healthier products while offering greater
                            convenience for modern lifestyles, we continue to
                            expand our production capacity and broaden our
                            product range to cover almost all dried fruits
                            grown in Vietnam. We serve both customers in Vietnam
                            and international markets with products that are
                            natural, distinctive, and more nutritious.
                          </span>
                          <span className="block">
                            With our core value of passion to serve, we are
                            always open to collaboration. Together, we work with
                            our partners to generate the most suitable
                            solutions—helping bring our products closer to
                            consumers.
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="block text-left font-semibold text-[#1A261B]">
                            Lê Trung Thiên — letrungthien.com là trang web chính
                            thức của nhà sản xuất Công ty TNHH Lê Trung Thiên.
                          </span>
                          <span className="block">
                            Đội ngũ của chúng tôi được sáng lập bởi PGS.TS. Lê
                            Trung Thiên, giảng viên Khoa Công nghệ Thực phẩm tại
                            Trường Đại học Nông Lâm TP. Hồ Chí Minh. Hành trình
                            bắt đầu từ dự án nghiên cứu hợp tác với GS.TS.
                            Katleen Raes và các giáo sư Công nghệ Thực phẩm tại
                            Đại học Ghent (Bỉ), do VLIR-UOS tài trợ, tập trung
                            gia tăng giá trị và phát triển bền vững ngành trái
                            cây thông qua tận dụng phụ phẩm từ quả. Hai sản phẩm
                            đầu tiên từ nỗ lực này là vỏ bưởi sấy và chanh dây
                            sấy.
                          </span>
                          <span className="block">
                            Với sứ mệnh nghiên cứu phát triển các sản phẩm lành
                            mạnh và tiện lợi hơn cho lối sống hiện đại, chúng
                            tôi tiếp tục mở rộng năng lực sản xuất và đa dạng hóa
                            danh mục bao phủ hầu hết các loại trái cây sấy tại
                            Việt Nam, phục vụ cả thị trường trong nước và quốc
                            tế bằng những sản phẩm tự nhiên, đặc trưng và giàu
                            dinh dưỡng hơn.
                          </span>
                          <span className="block">
                            Với giá trị cốt lõi là đam mê phục vụ, chúng tôi
                            luôn cởi mở hợp tác cùng các đối tác để tạo ra những
                            giải pháp phù hợp nhất, đưa sản phẩm đến gần hơn với
                            người tiêu dùng.
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="h-full min-h-[260px] sm:min-h-[320px] rounded-2xl overflow-hidden border border-[#E2E6DA]">
                      <img
                        src="/src/assets/images/about_factory_production_1796193457663.jpg"
                        alt={
                          lang === 'en'
                            ? 'Le Trung Thien Co., Ltd food science and fruit drying production facility'
                            : 'Dây chuyền kiểm tra và chế biến trái cây sấy dẻo Công ty TNHH Lê Trung Thiên'
                        }
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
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
            <NewsSection />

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
                      onClick={() => navigate('suppliers')}
                      className="px-5 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                    >
                      {lang === 'en' ? 'Fruit Sourcing' : 'Nguồn cung ứng'}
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

        {activePage === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            relatedProducts={publicProducts
              .filter((p) => p.id !== selectedProduct.id)
              .slice(0, 3)}
            onBack={() => navigate('products')}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {(activePage === 'suppliers' || activePage === 'admin') && (
          <InternalPortal
            initialTab={activePage === 'suppliers' ? 'suppliers' : 'products'}
            authLoading={authLoading}
            currentUser={currentUser}
            unauthorizedEmail={unauthorizedEmail}
            products={internalProducts}
            company={company}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'partners' && (
          <PartnersPage
            onRequestPartner={(subject) => {
              setQuoteProduct(subject);
              setQuoteMessage(
                lang === 'en'
                  ? `I would like to discuss partnership regarding: ${subject}.`
                  : `Tôi muốn trao đổi hợp tác về: ${subject}.`,
              );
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
      </main>

      <Footer company={company} onNavigate={navigate} />
    </div>
  );
}
