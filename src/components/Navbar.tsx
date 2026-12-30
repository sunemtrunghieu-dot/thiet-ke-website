import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {useLanguage} from '../i18n';
import {getRoutePath} from '../utils/routes';

export type PageRoute =
  | 'home'
  | 'about'
  | 'rd'
  | 'products'
  | 'product-detail'
  | 'partners'
  | 'contact'
  | 'admin';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: Array<{id: PageRoute; vi: string; en: string}> = [
  {id: 'home', vi: 'Trang chủ', en: 'Home'},
  {id: 'about', vi: 'About Us', en: 'About Us'},
  {id: 'rd', vi: 'Nghiên cứu (R&D)', en: 'R&D'},
  {id: 'products', vi: 'Sản phẩm', en: 'Products'},
  {id: 'partners', vi: 'Đối tác', en: 'Partners'},
  {id: 'contact', vi: 'Contact Us', en: 'Contact Us'},
];

export function Navbar({activePage, onNavigate}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {lang, setLang} = useLanguage();

  const handleSelect = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleSelect(page);
  };

  const ctaLabel = lang === 'en' ? 'Contact Us' : 'Liên hệ hợp tác';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E8E0]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Company image logo */}
        <a
          href={getRoutePath('home')}
          onClick={(e) => handleLinkClick(e, 'home')}
          aria-label={
            lang === 'en'
              ? 'Le Trung Thien Ltd., Co. Home'
              : 'Trang chủ Công ty TNHH Lê Trung Thiên'
          }
          className="flex items-center h-full shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DBF45]"
        >
          <img
            src="/assets/aistudio/logo_letrungthien_header.png"
            alt={
              lang === 'en'
                ? 'Le Trung Thien Ltd., Co. – Preserving the value of nature'
                : 'Logo Công ty TNHH Lê Trung Thiên – Lưu giữ giá trị thiên nhiên'
            }
            className="h-9 sm:h-11 lg:h-12 xl:h-[56px] w-auto max-w-[170px] sm:max-w-none object-contain object-left"
          />
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label={lang === 'en' ? 'Main navigation' : 'Điều hướng chính'}
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-[#475548]"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              activePage === item.id ||
              (item.id === 'products' && activePage === 'product-detail');
            return (
              <a
                key={item.id}
                href={getRoutePath(item.id)}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8DBF45] ${
                  active
                    ? 'text-[#315C32] font-semibold'
                    : 'hover:text-[#1A261B]'
                }`}
              >
                {lang === 'en' ? item.en : item.vi}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#8DBF45]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Top-right corner Language Switcher + Primary Action + Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={
              lang === 'en'
                ? 'Switch language'
                : 'Chuyển đổi ngôn ngữ Tiếng Việt / English'
            }
            className="inline-flex items-center p-0.5 bg-[#F3F6EE] border border-[#DCE4D0] rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              title="English"
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DBF45] ${
                lang === 'en'
                  ? 'bg-white text-[#315C32] shadow-xs'
                  : 'text-[#5A695C] hover:text-[#1A261B]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('vi')}
              aria-pressed={lang === 'vi'}
              title="Tiếng Việt"
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DBF45] ${
                lang === 'vi'
                  ? 'bg-white text-[#315C32] shadow-xs'
                  : 'text-[#5A695C] hover:text-[#1A261B]'
              }`}
            >
              VI
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSelect('contact')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DBF45]"
          >
            {ctaLabel}
          </button>

          <button
            type="button"
            aria-label={
              mobileOpen
                ? lang === 'en'
                  ? 'Close menu'
                  : 'Đóng menu'
                : lang === 'en'
                  ? 'Open menu'
                  : 'Mở menu'
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5E8E0] text-[#315C32] hover:bg-[#F7F9F4] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E8E0] bg-white px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F2F7EA] text-[#315C32] font-semibold'
                    : 'text-[#475548] hover:bg-[#F7F9F4]'
                }`}
              >
                {lang === 'en' ? item.en : item.vi}
              </button>
            );
          })}
          <div className="pt-2 border-t border-[#E5E8E0]">
            <button
              type="button"
              onClick={() => handleSelect('contact')}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] rounded-lg cursor-pointer"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
