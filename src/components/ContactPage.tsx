import {CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  getLocalizedCompany,
  getLocalizedProduct,
  translateInquiryType,
  useLanguage,
} from '../i18n';
import {submitPublicInquiry} from '../services/firestoreStore';
import type {CompanyInfo, InquiryType, Product} from '../types';

interface ContactPageProps {
  company: CompanyInfo;
  products: Product[];
  prefilledProduct?: string;
  prefilledMessage?: string;
}

const INQUIRY_TYPES: InquiryType[] = [
  'Báo giá sỉ / Đại lý',
  'Tư vấn sản phẩm',
  'Hợp tác nguồn cung',
  'Gia công OEM / Xuất khẩu',
];

export function ContactPage({
  company,
  products,
  prefilledProduct = '',
  prefilledMessage = '',
}: ContactPageProps) {
  const {lang} = useLanguage();
  const displayCompany = useMemo(
    () => getLocalizedCompany(company, lang),
    [company, lang],
  );
  const displayProducts = useMemo(
    () => products.map((p) => getLocalizedProduct(p, lang)),
    [products, lang],
  );

  const normalizedPrefilledProduct =
    !prefilledProduct || prefilledProduct === 'General Consultation'
      ? 'Tư vấn chung'
      : prefilledProduct;

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryType>('Báo giá sỉ / Đại lý');
  const [interestedProduct, setInterestedProduct] = useState(
    normalizedPrefilledProduct,
  );
  const [message, setMessage] = useState(prefilledMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [emailForwarded, setEmailForwarded] = useState(false);

  useEffect(() => {
    setInterestedProduct(normalizedPrefilledProduct);
  }, [normalizedPrefilledProduct]);

  useEffect(() => {
    setMessage(prefilledMessage);
  }, [prefilledMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !phone.trim() || !message.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter your Name, Phone number, and Request details.'
          : 'Vui lòng điền Họ tên, Số điện thoại và Nội dung yêu cầu.',
      );
      return;
    }
    setSubmitting(true);
    setEmailForwarded(false);
    try {
      const created = await submitPublicInquiry({
        customerName,
        phone,
        email,
        inquiryType,
        interestedProduct,
        message,
      });

      try {
        const mailResp = await fetch('/api/send-inquiry-email', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            inquiryId: created.id,
            customerName,
            phone,
            email,
            inquiryType,
            interestedProduct,
            message,
          }),
        });
        if (mailResp.ok) {
          const mailData = (await mailResp.json()) as {ok?: boolean};
          if (mailData.ok) {
            setEmailForwarded(true);
          }
        }
      } catch {
        // Inquiry is already persisted in Firestore; avoid blocking confirmation
      }

      setSubmittedId(created.id);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError(
        lang === 'en'
          ? 'Unable to submit your request to the cloud system. Please try again.'
          : 'Không thể gửi yêu cầu lên hệ thống đám mây. Vui lòng thử lại.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
            {lang === 'en' ? 'Contact & Quotes' : 'Liên hệ & Báo giá'}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1A261B] leading-tight">
            {lang === 'en'
              ? `Connect with ${displayCompany.companyName}`
              : `Kết nối với ${displayCompany.companyName}`}
          </h1>
          <p className="mt-3 text-base text-[#4B5B4D] leading-relaxed">
            {lang === 'en'
              ? 'To receive wholesale price lists, product samples, or discuss fresh fruit supply partnerships, please fill out the inquiry form.'
              : 'Để nhận bảng giá sỉ, mẫu thử sản phẩm hoặc trao đổi hợp tác cung ứng nguyên liệu, vui lòng để lại thông tin qua biểu mẫu bên cạnh.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Company Contact Info */}
          <div className="lg:col-span-5 space-y-6 bg-[#FAF9F5] border border-[#E6EAE0] rounded-2xl p-7">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A261B]">
                {displayCompany.companyName}
              </h2>
              <p className="text-sm text-[#5A695C] mt-1">
                {displayCompany.slogan}
              </p>
            </div>

            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#315C32] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-[#5E6E60]">
                    {lang === 'en' ? 'Address' : 'Địa chỉ'}
                  </dt>
                  <dd className="text-[#1A261B] mt-0.5">
                    {displayCompany.address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#315C32] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-[#5E6E60]">
                    {lang === 'en' ? 'Phone' : 'Số điện thoại'}
                  </dt>
                  <dd className="text-[#1A261B] mt-0.5 tabular-nums">
                    {displayCompany.phone}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#315C32] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-[#5E6E60]">Email</dt>
                  <dd className="text-[#1A261B] mt-0.5">
                    {displayCompany.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="w-4 h-4 text-[#315C32] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-[#5E6E60]">
                    {lang === 'en' ? 'Online Channels' : 'Kênh trực tuyến'}
                  </dt>
                  <dd className="text-[#1A261B] mt-0.5">
                    Zalo: {displayCompany.zalo} · Facebook: {displayCompany.facebook}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#315C32] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-[#5E6E60]">
                    {lang === 'en' ? 'Business Hours' : 'Giờ làm việc'}
                  </dt>
                  <dd className="text-[#1A261B] mt-0.5">
                    {displayCompany.businessHours}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Contact Submission Form */}
          <div className="lg:col-span-7 bg-white border border-[#E5E8E0] rounded-2xl p-7">
            {submittedId ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#EEF6DF] text-[#315C32] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1A261B]">
                  {lang === 'en'
                    ? 'Your inquiry has been received'
                    : 'Đã tiếp nhận yêu cầu của quý khách'}
                </h2>
                <p className="text-sm text-[#4B5B4D] max-w-md mx-auto leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      Reference ID{' '}
                      <span className="font-mono font-medium">{submittedId}</span>{' '}
                      has been recorded in Le Trung Thien Ltd., Co.&apos;s system
                      {emailForwarded
                        ? ' and forwarded via email to our sales team'
                        : ''}
                      . Our team will get back to you shortly.
                    </>
                  ) : (
                    <>
                      Mã yêu cầu{' '}
                      <span className="font-mono font-medium">{submittedId}</span>{' '}
                      đã được lưu vào hệ thống của Công ty TNHH Lê Trung Thiên
                      {emailForwarded
                        ? ' và chuyển tiếp qua email tới bộ phận phụ trách'
                        : ''}
                      . Bộ phận kinh doanh sẽ liên hệ phản hồi trong thời gian
                      sớm nhất.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedId(null);
                    setEmailForwarded(false);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  {lang === 'en'
                    ? 'Submit another inquiry'
                    : 'Gửi thêm yêu cầu khác'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#1A261B]">
                  {lang === 'en'
                    ? 'Contact & Quote Request Form'
                    : 'Biểu mẫu liên hệ & yêu cầu báo giá'}
                </h2>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#334134] mb-1.5"
                    >
                      {lang === 'en'
                        ? 'Your Name / Company *'
                        : 'Tên khách hàng / Doanh nghiệp *'}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'e.g. Minh Anh Nguyen'
                          : 'Ví dụ: Nguyễn Minh Anh'
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg focus:outline-none focus:border-[#8DBF45]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#334134] mb-1.5"
                    >
                      {lang === 'en'
                        ? 'Phone / WhatsApp / Zalo *'
                        : 'Số điện thoại / Zalo *'}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+84 9xx xxx xxx"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg focus:outline-none focus:border-[#8DBF45] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#334134] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@company.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg focus:outline-none focus:border-[#8DBF45]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-xs font-semibold text-[#334134] mb-1.5"
                    >
                      {lang === 'en' ? 'Inquiry Type' : 'Nhu cầu liên hệ'}
                    </label>
                    <select
                      id="contact-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg bg-white focus:outline-none focus:border-[#8DBF45]"
                    >
                      {INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {translateInquiryType(type, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-product"
                    className="block text-xs font-semibold text-[#334134] mb-1.5"
                  >
                    {lang === 'en' ? 'Product of Interest' : 'Sản phẩm quan tâm'}
                  </label>
                  <select
                    id="contact-product"
                    value={interestedProduct}
                    onChange={(e) => setInterestedProduct(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg bg-white focus:outline-none focus:border-[#8DBF45]"
                  >
                    <option value="Tư vấn chung">
                      {lang === 'en'
                        ? 'General catalog consultation'
                        : 'Tư vấn chung toàn bộ danh mục'}
                    </option>
                    {displayProducts.map((p, idx) => {
                      const rawName = products[idx]?.name || p.name;
                      return (
                        <option key={p.id} value={rawName}>
                          {p.name}
                        </option>
                      );
                    })}
                    {normalizedPrefilledProduct !== 'Tư vấn chung' &&
                      !products.some(
                        (p) => p.name === normalizedPrefilledProduct,
                      ) && (
                        <option value={normalizedPrefilledProduct}>
                          {normalizedPrefilledProduct}
                        </option>
                      )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#334134] mb-1.5"
                  >
                    {lang === 'en' ? 'Request Details *' : 'Nội dung yêu cầu *'}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Please describe estimated order quantity, packaging format, or consultation needs...'
                        : 'Vui lòng mô tả số lượng dự kiến, quy cách đóng gói hoặc yêu cầu tư vấn...'
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg focus:outline-none focus:border-[#8DBF45]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting
                    ? lang === 'en'
                      ? 'Submitting request...'
                      : 'Đang gửi yêu cầu...'
                    : lang === 'en'
                      ? 'Submit Inquiry'
                      : 'Gửi yêu cầu liên hệ'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
