import {getLocalizedCompany, useLanguage} from '../i18n';
import type {CompanyInfo} from '../types';
import {getRoutePath} from '../utils/routes';
import type {PageRoute} from './Navbar';

interface FooterProps {
  company: CompanyInfo;
  onNavigate: (page: PageRoute) => void;
}

export function Footer({company, onNavigate}: FooterProps) {
  const {lang} = useLanguage();
  const displayCompany = getLocalizedCompany(company, lang);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(page);
  };

  return (
    <footer className="bg-[#1B331C] text-[#E6ECE6] border-t border-[#2A4A2B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="bg-white p-1.5 rounded-xl shrink-0">
                <img
                  src="/assets/aistudio/logo_cty_639473c7.jpg"
                  alt={
                    lang === 'en'
                      ? 'Le Trung Thien Ltd., Co. Logo'
                      : 'Logo Công ty TNHH Lê Trung Thiên'
                  }
                  className="h-12 w-12 object-contain"
                />
              </div>
              <div className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                {displayCompany.companyName}
              </div>
            </div>
            <p className="text-sm text-[#C2D1C2] leading-relaxed max-w-md">
              {displayCompany.slogan}.{' '}
              {lang === 'en'
                ? 'Specializing in producing, processing, and supplying natural soft-dried fruits from clean Vietnamese agricultural regions.'
                : 'Chuyên sản xuất, chế biến và cung cấp các dòng trái cây sấy dẻo tự nhiên từ vùng nguyên liệu nông sản sạch Việt Nam.'}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#A9D16C]">
              {lang === 'en' ? 'Navigation' : 'Danh mục website'}
            </h3>
            <ul className="space-y-2 text-sm text-[#D8E2D8]">
              <li>
                <a
                  href={getRoutePath('home')}
                  onClick={(e) => handleLinkClick(e, 'home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Home' : 'Trang chủ'}
                </a>
              </li>
              <li>
                <a
                  href={getRoutePath('about')}
                  onClick={(e) => handleLinkClick(e, 'about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'About Us' : 'Giới thiệu doanh nghiệp'}
                </a>
              </li>
              <li>
                <a
                  href={getRoutePath('rd')}
                  onClick={(e) => handleLinkClick(e, 'rd')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en'
                    ? 'Research & Development (R&D)'
                    : 'Nghiên cứu & Phát triển (R&D)'}
                </a>
              </li>
              <li>
                <a
                  href={getRoutePath('products')}
                  onClick={(e) => handleLinkClick(e, 'products')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en'
                    ? 'Soft-Dried Fruit Catalog'
                    : 'Sản phẩm trái cây sấy dẻo'}
                </a>
              </li>
              <li>
                <a
                  href={getRoutePath('partners')}
                  onClick={(e) => handleLinkClick(e, 'partners')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en'
                    ? 'B2B Partnerships'
                    : 'Hợp tác & Đối tác B2B'}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#A9D16C]">
              {lang === 'en' ? 'Contact Information' : 'Thông tin liên hệ'}
            </h3>
            <dl className="space-y-2 text-sm text-[#D8E2D8]">
              <div>
                <dt className="text-xs text-[#9BB09B]">
                  {lang === 'en' ? 'Address' : 'Địa chỉ'}
                </dt>
                <dd>{displayCompany.address}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#9BB09B]">
                  {lang === 'en' ? 'Phone & Zalo' : 'Điện thoại & Zalo'}
                </dt>
                <dd className="tabular-nums">
                  {displayCompany.phone} · Zalo: {displayCompany.zalo}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#9BB09B]">Email</dt>
                <dd>{displayCompany.email}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB09B]">
          <p>
            © {new Date().getFullYear()} {displayCompany.companyName}.{' '}
            {lang === 'en' ? 'All rights reserved.' : 'Bảo lưu mọi quyền.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="text-[#C7E09E] hover:text-white transition-colors cursor-pointer"
          >
            {lang === 'en'
              ? 'Submit an online quote request →'
              : 'Gửi yêu cầu báo giá trực tuyến →'}
          </button>
        </div>
      </div>
    </footer>
  );
}
