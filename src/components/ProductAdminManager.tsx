import {
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '../i18n';
import {uploadImageFile} from '../services/cmsSync';
import {
  deleteProductAndPrice,
  saveProductWithPrice,
} from '../services/firestoreStore';
import type {
  FlavorProfile,
  FruitCategory,
  Product,
  ProductLineId,
  PublicUser,
} from '../types';
import {
  getProductFruitCategories,
  getProductLineLabel,
  getProductLines,
  PRODUCT_LINE_ORDER,
} from '../utils/productGroups';
import {ProductVisual} from './ProductVisual';
import {formatVnd} from './SmartProductSearch';

interface ProductAdminManagerProps {
  products: Product[];
  currentUser: PublicUser;
}

const FRUIT_CATEGORIES: FruitCategory[] = [
  'Xoài',
  'Thanh long',
  'Mít',
  'Chanh dây',
  'Vỏ bưởi',
  'Mãng cầu',
  'Thơm (Dứa)',
  'Ổi',
  'Cam',
  'Đu đủ',
  'Khác',
];

const FLAVORS: FlavorProfile[] = [
  'Nguyên bản',
  'Ít đường',
  'Muối ớt',
  'Mật ong & Thảo mộc',
];

const CATEGORY_IMAGE_DEFAULTS: Record<FruitCategory, string> = {
  Xoài: '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
  'Thanh long': '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
  Mít: '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
  'Thơm (Dứa)': '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
  'Chanh dây': '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
  'Vỏ bưởi': '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg',
  'Mãng cầu': '/src/assets/images/soursop_bowl_clean_1797576570963.jpg',
  Ổi: '/assets/aistudio/image_78bbfaaf.png',
  Cam: '/src/assets/images/orange_bowl_clean_1797303604660.jpg',
  'Đu đủ': '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
  Khác: 'botanical:default',
};

interface ProductFormState {
  name: string;
  nameEn: string;
  fruitCategory: FruitCategory;
  fruitCategories: FruitCategory[];
  productLines: ProductLineId[];
  flavor: FlavorProfile;
  shortDescription: string;
  shortDescriptionEn: string;
  fullDescription: string;
  fullDescriptionEn: string;
  ingredients: string;
  ingredientsEn: string;
  highlightsText: string;
  highlightsEnText: string;
  packagingSpecs: string;
  packagingSpecsEn: string;
  storageInfo: string;
  storageInfoEn: string;
  origin: string;
  originEn: string;
  priceVnd: string;
  priceUnit: string;
  priceUnitEn: string;
  imageUrl: string;
  galleryImages: string[];
  sku: string;
  stockQuantity: string;
  isVisible: boolean;
  isFeatured: boolean;
}

const EMPTY_PRODUCT: ProductFormState = {
  name: '',
  nameEn: '',
  fruitCategory: 'Xoài',
  fruitCategories: ['Xoài'],
  productLines: [],
  flavor: 'Nguyên bản',
  shortDescription: '',
  shortDescriptionEn: '',
  fullDescription: '',
  fullDescriptionEn: '',
  ingredients: '',
  ingredientsEn: '',
  highlightsText: '',
  highlightsEnText: '',
  packagingSpecs: 'Túi zip 250g, 500g · Thùng sỉ 5kg',
  packagingSpecsEn: 'Zipper pouch 250g, 500g · 5kg wholesale carton',
  storageInfo: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
  storageInfoEn: 'Store in a cool, dry place away from direct sunlight.',
  origin: 'Việt Nam',
  originEn: 'Vietnam',
  priceVnd: '',
  priceUnit: 'Túi 250g',
  priceUnitEn: '250g Pouch',
  imageUrl: CATEGORY_IMAGE_DEFAULTS['Xoài'],
  galleryImages: [],
  sku: '',
  stockQuantity: '',
  isVisible: true,
  isFeatured: false,
};

export function ProductAdminManager({
  products,
  currentUser,
}: ProductAdminManagerProps) {
  const {lang} = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLangTab, setFormLangTab] = useState<'vi' | 'en'>('vi');
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      nameEn: p.nameEn || '',
      fruitCategory: p.fruitCategory,
      fruitCategories: getProductFruitCategories(p),
      productLines: getProductLines(p),
      flavor: p.flavor,
      shortDescription: p.shortDescription,
      shortDescriptionEn: p.shortDescriptionEn || '',
      fullDescription: p.fullDescription,
      fullDescriptionEn: p.fullDescriptionEn || '',
      ingredients: p.ingredients,
      ingredientsEn: p.ingredientsEn || '',
      highlightsText: p.highlights.join('\n'),
      highlightsEnText: (p.highlightsEn || []).join('\n'),
      packagingSpecs: p.packagingSpecs,
      packagingSpecsEn: p.packagingSpecsEn || '',
      storageInfo: p.storageInfo,
      storageInfoEn: p.storageInfoEn || '',
      origin: p.origin,
      originEn: p.originEn || '',
      priceVnd: p.priceVnd !== null ? String(p.priceVnd) : '',
      priceUnit: p.priceUnit,
      priceUnitEn: p.priceUnitEn || '',
      imageUrl: p.imageUrl,
      galleryImages: p.galleryImages ? [...p.galleryImages] : [],
      sku: p.sku || '',
      stockQuantity:
        p.stockQuantity !== null && p.stockQuantity !== undefined
          ? String(p.stockQuantity)
          : '',
      isVisible: p.isVisible !== false,
      isFeatured: p.isFeatured,
    });
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setError('');
    setModalOpen(true);
  };

  const isSupportedImageFile = (file: File) =>
    ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type) ||
    (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name || ''));

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setError(
        lang === 'en'
          ? 'Only JPG, PNG, or WebP images are supported.'
          : 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.',
      );
      return;
    }
    try {
      const uploaded = await uploadImageFile(
        file,
        form.sku || form.name || 'product',
        180_000,
      );
      setForm((prev) => ({...prev, imageUrl: uploaded.url}));
      setError('');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Could not upload the selected image file.'
            : 'Không thể tải tệp ảnh lên máy chủ.',
      );
    }
  };

  const handleAddGalleryFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (form.galleryImages.length >= 6) {
      setError(
        lang === 'en'
          ? 'Maximum 6 gallery photos per product.'
          : 'Tối đa 6 ảnh phụ trong bộ sưu tập sản phẩm.',
      );
      return;
    }
    if (!isSupportedImageFile(file)) {
      setError(
        lang === 'en'
          ? 'Only JPG, PNG, or WebP images are supported.'
          : 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.',
      );
      return;
    }
    try {
      const uploaded = await uploadImageFile(
        file,
        `${form.sku || form.name || 'product'}-gallery`,
        100_000,
      );
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, uploaded.url].slice(0, 6),
      }));
      setError('');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Could not upload gallery image.'
            : 'Không thể tải ảnh phụ lên máy chủ.',
      );
    }
  };

  const handleAddGalleryUrl = () => {
    const clean = galleryUrlInput.trim();
    if (!clean) return;
    if (form.galleryImages.length >= 6) {
      setError(
        lang === 'en'
          ? 'Maximum 6 gallery photos per product.'
          : 'Tối đa 6 ảnh phụ trong bộ sưu tập sản phẩm.',
      );
      return;
    }
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.includes(clean)
        ? prev.galleryImages
        : [...prev.galleryImages, clean].slice(0, 6),
    }));
    setGalleryUrlInput('');
    setError('');
  };

  const handleRemoveGalleryImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
    }));
  };

  const handleSetCoverImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrl: url,
      galleryImages: prev.galleryImages.includes(prev.imageUrl)
        ? prev.galleryImages
        : [prev.imageUrl, ...prev.galleryImages].filter(Boolean).slice(0, 6),
    }));
  };

  const handleToggleVisibility = async (p: Product) => {
    setError('');
    setSuccessMsg('');
    const nextVisible = p.isVisible === false;
    try {
      const res = await saveProductWithPrice(
        {
          slug: p.slug,
          name: p.name,
          nameEn: p.nameEn,
          fruitCategory: p.fruitCategory,
          fruitCategories: p.fruitCategories,
          productLines: p.productLines,
          flavor: p.flavor,
          shortDescription: p.shortDescription,
          shortDescriptionEn: p.shortDescriptionEn,
          fullDescription: p.fullDescription,
          fullDescriptionEn: p.fullDescriptionEn,
          ingredients: p.ingredients,
          ingredientsEn: p.ingredientsEn,
          highlights: p.highlights,
          highlightsEn: p.highlightsEn,
          packagingSpecs: p.packagingSpecs,
          packagingSpecsEn: p.packagingSpecsEn,
          storageInfo: p.storageInfo,
          storageInfoEn: p.storageInfoEn,
          origin: p.origin,
          originEn: p.originEn,
          priceVnd: p.priceVnd,
          priceUnit: p.priceUnit,
          priceUnitEn: p.priceUnitEn,
          imageUrl: p.imageUrl,
          galleryImages: p.galleryImages,
          sku: p.sku,
          stockQuantity: p.stockQuantity ?? null,
          isVisible: nextVisible,
          isFeatured: p.isFeatured,
        },
        p.id,
        currentUser.displayName || currentUser.email,
      );
      if (!res.savedToCloud && !res.savedToServer) {
        setError(
          lang === 'en'
            ? 'Could not update visibility on Firebase Cloud or the server. Please sign in with an authorized Google/Gmail admin account.'
            : 'Chưa cập nhật được trạng thái hiển thị lên Firebase Cloud hoặc máy chủ. Vui lòng đăng nhập bằng Google/Gmail Quản trị viên.',
        );
        return;
      }
      setSuccessMsg(
        nextVisible
          ? lang === 'en'
            ? `Shown "${p.name}" on the public storefront.`
            : `Đã bật hiển thị "${p.name}" trên website chính.`
          : lang === 'en'
            ? `Hidden "${p.name}" from the public storefront.`
            : `Đã ẩn "${p.name}" khỏi website chính.`,
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể thay đổi trạng thái hiển thị.',
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!form.name.trim() && !form.nameEn.trim()) {
      setError(
        lang === 'en'
          ? 'Product name is required.'
          : 'Tên sản phẩm không được để trống.',
      );
      return;
    }
    setSaving(true);
    try {
      const viName = form.name.trim() || form.nameEn.trim();
      const normalizedFruitCategories = Array.from(
        new Set<FruitCategory>([
          form.fruitCategory,
          ...form.fruitCategories,
        ]),
      ).slice(0, 11);
      const normalizedProductLines = Array.from(
        new Set<ProductLineId>(form.productLines),
      ).slice(0, 7);
      const payload = {
        name: viName,
        nameEn: form.nameEn.trim(),
        fruitCategory: form.fruitCategory,
        fruitCategories: normalizedFruitCategories,
        ...(normalizedProductLines.length > 0
          ? {productLines: normalizedProductLines}
          : {}),
        flavor: form.flavor,
        shortDescription: form.shortDescription,
        shortDescriptionEn: form.shortDescriptionEn.trim(),
        fullDescription: form.fullDescription,
        fullDescriptionEn: form.fullDescriptionEn.trim(),
        ingredients: form.ingredients,
        ingredientsEn: form.ingredientsEn.trim(),
        highlights: form.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        highlightsEn: form.highlightsEnText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        packagingSpecs: form.packagingSpecs,
        packagingSpecsEn: form.packagingSpecsEn.trim(),
        storageInfo: form.storageInfo,
        storageInfoEn: form.storageInfoEn.trim(),
        origin: form.origin,
        originEn: form.originEn.trim(),
        priceVnd: form.priceVnd.trim() === '' ? null : Number(form.priceVnd),
        priceUnit: form.priceUnit,
        priceUnitEn: form.priceUnitEn.trim(),
        imageUrl: form.imageUrl.trim() || CATEGORY_IMAGE_DEFAULTS[form.fruitCategory],
        galleryImages: form.galleryImages,
        sku: form.sku.trim(),
        stockQuantity:
          form.stockQuantity.trim() === '' ? null : Number(form.stockQuantity),
        isVisible: form.isVisible,
        isFeatured: form.isFeatured,
      };
      const res = await saveProductWithPrice(
        payload,
        editingId,
        currentUser.displayName || currentUser.email,
      );
      if (!res.savedToCloud && !res.savedToServer) {
        setError(
          lang === 'en'
            ? 'Could not persist this product to Firebase Cloud or the server. Please sign in with an authorized Google/Gmail admin account and try again.'
            : 'Chưa lưu được sản phẩm lên Firebase Cloud hoặc máy chủ website. Vui lòng đăng nhập bằng tài khoản Google/Gmail Quản trị viên rồi nhấn lưu lại (sản phẩm sẽ chưa xuất hiện trên web chính nếu chỉ đăng nhập mật khẩu trên Vercel).',
        );
        return;
      }
      setModalOpen(false);
      setSuccessMsg(
        res.savedToCloud
          ? lang === 'en'
            ? 'Product saved and updated live on the main website & Firebase Cloud.'
            : 'Đã lưu sản phẩm và cập nhật ngay lên website chính & Firebase Cloud.'
          : lang === 'en'
            ? 'Product saved directly to the website server and updated live on the main site.'
            : 'Đã lưu trực tiếp sản phẩm lên máy chủ website và cập nhật ngay trên trang chủ.',
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Unable to save product to database.'
            : 'Không thể lưu sản phẩm lên cơ sở dữ liệu.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    setSuccessMsg('');
    try {
      const res = await deleteProductAndPrice(id);
      setConfirmDeleteId(null);
      if (!res.savedToCloud && !res.savedToServer) {
        setError(
          lang === 'en'
            ? 'Could not delete this product on Firebase Cloud or the server. Please sign in with an authorized Google/Gmail admin account.'
            : 'Chưa xóa được sản phẩm trên Firebase Cloud hoặc máy chủ. Vui lòng đăng nhập bằng Google/Gmail Quản trị viên rồi thử lại.',
        );
        return;
      }
      setSuccessMsg(
        res.savedToCloud
          ? lang === 'en'
            ? 'Product deleted from the website.'
            : 'Đã xóa sản phẩm khỏi website.'
          : lang === 'en'
            ? 'Product removed directly on the website server.'
            : 'Đã xóa sản phẩm trực tiếp trên máy chủ website.',
      );
    } catch (err) {
      setConfirmDeleteId(null);
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Unable to delete product.'
            : 'Không thể xóa sản phẩm.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            {lang === 'en'
              ? 'Soft-Dried Fruit Catalog Management (VI / EN)'
              : 'Quản lý danh mục sản phẩm sấy dẻo (Tiếng Việt & Tiếng Anh)'}
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            {lang === 'en'
              ? 'Add, edit, upload or link product photos, set bilingual VI/EN copy, or remove items. Saving updates the public storefront immediately.'
              : 'Thêm mới, chỉnh sửa thông tin song ngữ Việt – Anh, tải ảnh lên hoặc dán URL và bấm Lưu để cập nhật ngay lên website chính.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>
            {lang === 'en' ? 'Add New Product' : 'Thêm sản phẩm mới'}
          </span>
        </button>
      </div>

      {error && !modalOpen && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-between gap-3 text-sm text-[#991B1B]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="p-1 text-[#991B1B] hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] flex items-center justify-between gap-3 text-sm font-medium text-[#315C32]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            className="p-1 text-[#475548] hover:text-[#1A261B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                <th className="py-3 px-4">
                  {lang === 'en' ? 'Product' : 'Sản phẩm'}
                </th>
                <th className="py-3 px-3">
                  {lang === 'en' ? 'Groups / Fruits' : 'Nhóm & trái cây'}
                </th>
                <th className="py-3 px-3">
                  {lang === 'en' ? 'Flavor' : 'Hương vị'}
                </th>
                <th className="py-3 px-3">
                  {lang === 'en' ? 'SKU / Qty' : 'SKU / SL'}
                </th>
                <th className="py-3 px-3">
                  {lang === 'en' ? 'Status' : 'Hiển thị'}
                </th>
                <th className="py-3 px-3 text-right">
                  {lang === 'en' ? 'Internal Price' : 'Giá bán'}
                </th>
                <th className="py-3 px-4 text-right">
                  {lang === 'en' ? 'Actions' : 'Thao tác'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0EA] text-sm">
              {products.map((p) => (
                <tr
                  key={p.id}
                  className={`hover:bg-[#FAFBF7] ${p.isVisible === false ? 'opacity-65' : ''}`}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-10 rounded-lg overflow-hidden border border-[#E5E8E0] shrink-0">
                        <ProductVisual imageUrl={p.imageUrl} alt={p.name} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1A261B] truncate max-w-[280px]">
                          {p.name}
                        </div>
                        <div className="text-xs text-[#647366] max-w-[280px] truncate">
                          {p.nameEn
                            ? `EN: ${p.nameEn}`
                            : p.ingredients.trim()
                              ? `Thành phần: ${p.ingredients}`
                              : lang === 'en'
                                ? 'No custom EN name yet'
                                : 'Chưa nhập tên tiếng Anh riêng'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs max-w-[220px]">
                    <div className="font-semibold text-[#315C32] leading-snug">
                      {getProductLines(p)
                        .map((id) => getProductLineLabel(id, lang, true))
                        .join(', ')}
                    </div>
                    <div className="text-[#5E6E60] mt-0.5 leading-snug">
                      {getProductFruitCategories(p).join(', ')}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-[#415042]">
                    {p.flavor}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#556457] whitespace-nowrap font-mono tabular-nums">
                    <div>{p.sku || '—'}</div>
                    {p.stockQuantity !== null &&
                      p.stockQuantity !== undefined && (
                        <div className="text-[11px] text-[#315C32]">
                          SL: {p.stockQuantity}
                        </div>
                      )}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(p)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                        p.isVisible === false
                          ? 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]'
                          : 'bg-[#F2F7EA] text-[#315C32] border border-[#CFE0B8]'
                      }`}
                    >
                      {p.isVisible === false ? (
                        <>
                          <EyeOff className="w-3 h-3" aria-hidden="true" />
                          <span>{lang === 'en' ? 'Hidden' : 'Đang ẩn'}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" aria-hidden="true" />
                          <span>{lang === 'en' ? 'Visible' : 'Hiển thị'}</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-right font-mono font-medium text-[#1A261B] tabular-nums">
                    {formatVnd(p.priceVnd)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    {confirmDeleteId === p.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                        >
                          {lang === 'en' ? 'Confirm' : 'Xác nhận xóa'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 text-xs font-medium text-[#475548] bg-[#F1F3ED] rounded cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel' : 'Hủy'}
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title={
                            lang === 'en'
                              ? 'Edit product'
                              : 'Chỉnh sửa sản phẩm'
                          }
                          className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          title={
                            lang === 'en' ? 'Delete product' : 'Xóa sản phẩm'
                          }
                          className="p-2 text-[#475548] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {editingId
                  ? lang === 'en'
                    ? 'Edit Soft-Dried Fruit Product'
                    : 'Cập nhật sản phẩm sấy dẻo'
                  : lang === 'en'
                    ? 'Add New Soft-Dried Fruit Product'
                    : 'Thêm sản phẩm trái cây sấy dẻo'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              {/* Shared Settings */}
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#F7F9F3] border border-[#DDE5D2] space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label className="text-xs font-semibold text-[#1A261B]">
                      {lang === 'en'
                        ? 'Product Line Groups (select one or more)'
                        : 'Nhóm dòng sản phẩm (có thể chọn nhiều nhóm)'}
                    </label>
                    <span className="text-[11px] text-[#5E6E60]">
                      {form.productLines.length > 0
                        ? lang === 'en'
                          ? `${form.productLines.length} selected`
                          : `Đã chọn ${form.productLines.length} nhóm`
                        : lang === 'en'
                          ? 'Auto-assigned from name/flavor if empty'
                          : 'Tự xếp theo tên/hương vị nếu để trống'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {PRODUCT_LINE_ORDER.map((lineId) => {
                      const checked = form.productLines.includes(lineId);
                      return (
                        <label
                          key={lineId}
                          className={`inline-flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#E9F2DA] border-[#7FB23B] text-[#1F3F20] font-semibold'
                              : 'bg-white border-[#D8DFCE] text-[#415042] hover:border-[#A8BC90]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setForm((prev) => {
                                const exists = prev.productLines.includes(lineId);
                                const nextLines = exists
                                  ? prev.productLines.filter((id) => id !== lineId)
                                  : [...prev.productLines, lineId];
                                return {...prev, productLines: nextLines};
                              });
                            }}
                            className="rounded border-[#CFE0B8] text-[#315C32]"
                          />
                          <span className="truncate">
                            {getProductLineLabel(lineId, lang, true)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9F3] border border-[#DDE5D2] space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label className="text-xs font-semibold text-[#1A261B]">
                      {lang === 'en'
                        ? 'Fruit Categories (select one or more)'
                        : 'Các loại trái cây áp dụng (có thể chọn nhiều loại)'}
                    </label>
                    <span className="text-[11px] text-[#5E6E60]">
                      {lang === 'en' ? 'Primary: ' : 'Chính: '}
                      <strong className="text-[#315C32]">
                        {form.fruitCategory}
                      </strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {FRUIT_CATEGORIES.map((cat) => {
                      const checked = form.fruitCategories.includes(cat);
                      return (
                        <label
                          key={cat}
                          className={`inline-flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#E9F2DA] border-[#7FB23B] text-[#1F3F20] font-semibold'
                              : 'bg-white border-[#D8DFCE] text-[#415042] hover:border-[#A8BC90]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setForm((prev) => {
                                const exists = prev.fruitCategories.includes(cat);
                                if (exists && prev.fruitCategories.length === 1) {
                                  return prev;
                                }
                                const nextCats = exists
                                  ? prev.fruitCategories.filter((c) => c !== cat)
                                  : [...prev.fruitCategories, cat];
                                const nextPrimary = nextCats[0] || cat;
                                const prevDefault =
                                  CATEGORY_IMAGE_DEFAULTS[prev.fruitCategory];
                                const shouldAutoSwap =
                                  !editingId &&
                                  nextPrimary !== prev.fruitCategory &&
                                  (!prev.imageUrl || prev.imageUrl === prevDefault);
                                return {
                                  ...prev,
                                  fruitCategory: nextPrimary,
                                  fruitCategories: nextCats,
                                  imageUrl: shouldAutoSwap
                                    ? CATEGORY_IMAGE_DEFAULTS[nextPrimary] ||
                                      prev.imageUrl
                                    : prev.imageUrl,
                                };
                              });
                            }}
                            className="rounded border-[#CFE0B8] text-[#315C32]"
                          />
                          <span className="truncate">{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      {lang === 'en' ? 'Flavor Profile' : 'Hương vị'}
                    </label>
                    <select
                      value={form.flavor}
                      onChange={(e) =>
                        setForm({...form, flavor: e.target.value as FlavorProfile})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                    >
                      {FLAVORS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      {lang === 'en'
                        ? 'Internal Price (VND)'
                        : 'Giá nội bộ (VNĐ)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={form.priceVnd}
                      onChange={(e) => setForm({...form, priceVnd: e.target.value})}
                      placeholder="135000"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                    />
                  </div>

                  <div className="flex flex-col gap-2 justify-end pb-1">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334134] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isVisible}
                        onChange={(e) =>
                          setForm({...form, isVisible: e.target.checked})
                        }
                        className="rounded border-[#CFE0B8] text-[#315C32]"
                      />
                      <span>
                        {lang === 'en'
                          ? 'Visible on storefront'
                          : 'Hiển thị trên website'}
                      </span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334134] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) =>
                          setForm({...form, isFeatured: e.target.checked})
                        }
                        className="rounded border-[#CFE0B8] text-[#315C32]"
                      />
                      <span>
                        {lang === 'en' ? 'Featured item' : 'Sản phẩm nổi bật'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'SKU Code' : 'Mã SKU (tùy chọn)'}
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({...form, sku: e.target.value})}
                    placeholder="VD: LTT-MANGO-250"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en'
                      ? 'Stock Quantity'
                      : 'Số lượng tồn kho (tùy chọn)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={form.stockQuantity}
                    onChange={(e) =>
                      setForm({...form, stockQuantity: e.target.value})
                    }
                    placeholder="VD: 500"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              {/* Image Upload & URL Section */}
              <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-2">
                    {lang === 'en'
                      ? 'Main Product Photo (Upload or Paste URL)'
                      : 'Hình ảnh chính sản phẩm (Tải ảnh từ máy hoặc dán URL)'}
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-24 h-20 rounded-lg overflow-hidden border border-[#E5E8E0] bg-white shrink-0">
                      <ProductVisual
                        imageUrl={form.imageUrl}
                        alt={form.name || 'Sản phẩm'}
                      />
                    </div>
                    <div className="flex-1 min-w-[220px] space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] border border-[#CFE0B8] rounded-lg cursor-pointer">
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'en'
                              ? 'Upload Main Photo'
                              : 'Tải ảnh sản phẩm mới'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                            onChange={handleImageFile}
                            className="sr-only"
                          />
                        </label>
                        {form.imageUrl.startsWith('data:') && (
                          <span className="text-[11px] font-medium text-[#315C32]">
                            {lang === 'en'
                              ? 'Uploaded photo ready'
                              : 'Đã tải ảnh lên sẵn sàng'}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={
                          form.imageUrl.startsWith('data:') ? '' : form.imageUrl
                        }
                        onChange={(e) =>
                          setForm({...form, imageUrl: e.target.value})
                        }
                        placeholder={
                          lang === 'en'
                            ? 'Or paste image URL (https://...)'
                            : 'Hoặc dán đường dẫn hình ảnh (https://...)'
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Optional Gallery Photos */}
                <div className="pt-3 border-t border-[#E5E8E0] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#334134]">
                      {lang === 'en'
                        ? `Gallery Photos (${form.galleryImages.length}/6, optional)`
                        : `Ảnh chi tiết bổ sung (${form.galleryImages.length}/6, tùy chọn)`}
                    </span>
                    {form.galleryImages.length < 6 && (
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-white border border-[#CFE0B8] hover:bg-[#F2F7EA] rounded-md cursor-pointer">
                        <Upload className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {lang === 'en' ? '+ Upload gallery photo' : '+ Tải thêm ảnh'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                          onChange={handleAddGalleryFile}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>

                  {form.galleryImages.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {form.galleryImages.map((img, idx) => (
                        <div
                          key={`${img.slice(0, 24)}-${idx}`}
                          className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#D8DFCE] bg-white group"
                        >
                          <ProductVisual
                            imageUrl={img}
                            alt={`Gallery ${idx + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(img)}
                            title={
                              lang === 'en'
                                ? 'Set as main photo'
                                : 'Đặt làm ảnh đại diện'
                            }
                            className="absolute bottom-0.5 left-0.5 w-5 h-5 rounded-full bg-[#315C32]/90 text-[#A7D65E] flex items-center justify-center cursor-pointer"
                          >
                            <Star className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            title={lang === 'en' ? 'Remove photo' : 'Xóa ảnh'}
                            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {form.galleryImages.length < 6 && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddGalleryUrl();
                          }
                        }}
                        placeholder={
                          lang === 'en'
                            ? 'Paste additional photo URL and press Add...'
                            : 'Dán thêm đường dẫn URL ảnh chi tiết rồi bấm Thêm...'
                        }
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] border border-[#CFE0B8] rounded-lg cursor-pointer"
                      >
                        <Link2 className="w-3 h-3" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Add' : 'Thêm ảnh'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Language Tabs: Vietnamese / English */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E8E0] pb-3">
                <div className="inline-flex p-1 rounded-lg bg-[#F4F6F0] border border-[#E2E6DC]">
                  <button
                    type="button"
                    onClick={() => setFormLangTab('vi')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                      formLangTab === 'vi'
                        ? 'bg-white text-[#315C32] shadow-xs'
                        : 'text-[#556457] hover:text-[#1A261B]'
                    }`}
                  >
                    Thông tin Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLangTab('en')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                      formLangTab === 'en'
                        ? 'bg-white text-[#315C32] shadow-xs'
                        : 'text-[#556457] hover:text-[#1A261B]'
                    }`}
                  >
                    English Version
                  </button>
                </div>
                <span className="text-[11px] text-[#647366]">
                  {lang === 'en'
                    ? 'Fill both tabs for full bilingual website sync'
                    : 'Nhập đủ cả 2 tab để tự động đồng bộ song ngữ Việt – Anh'}
                </span>
              </div>

              {formLangTab === 'vi' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tên sản phẩm (Tiếng Việt) *
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({...form, name: e.target.value})}
                      placeholder="VD: Xoài sấy dẻo ít đường"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Đơn vị tính giá (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={form.priceUnit}
                      onChange={(e) =>
                        setForm({...form, priceUnit: e.target.value})
                      }
                      placeholder="Túi 250g"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Xuất xứ (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={form.origin}
                      onChange={(e) =>
                        setForm({...form, origin: e.target.value})
                      }
                      placeholder="Việt Nam"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Mô tả ngắn (Tiếng Việt)
                    </label>
                    <textarea
                      rows={2}
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm({...form, shortDescription: e.target.value})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Giới thiệu chi tiết (Tiếng Việt)
                    </label>
                    <textarea
                      rows={3}
                      value={form.fullDescription}
                      onChange={(e) =>
                        setForm({...form, fullDescription: e.target.value})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Thành phần nguyên liệu{' '}
                      <span className="font-normal text-[#647366]">
                        (để trống sẽ ẩn trên web; nhập để hiển thị)
                      </span>
                    </label>
                    <input
                      type="text"
                      value={form.ingredients}
                      onChange={(e) =>
                        setForm({...form, ingredients: e.target.value})
                      }
                      placeholder="VD: 100% xoài tươi tuyển chọn (để trống nếu chưa hiển thị)"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Đặc điểm nổi bật (mỗi dòng 1 ý)
                    </label>
                    <textarea
                      rows={3}
                      value={form.highlightsText}
                      onChange={(e) =>
                        setForm({...form, highlightsText: e.target.value})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Quy cách đóng gói (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={form.packagingSpecs}
                      onChange={(e) =>
                        setForm({...form, packagingSpecs: e.target.value})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Thông tin bảo quản (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={form.storageInfo}
                      onChange={(e) =>
                        setForm({...form, storageInfo: e.target.value})
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Product Name (English)
                    </label>
                    <input
                      type="text"
                      value={form.nameEn}
                      onChange={(e) =>
                        setForm({...form, nameEn: e.target.value})
                      }
                      placeholder="e.g. Low-Sugar Soft Dried Mango"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Pricing Unit (English)
                    </label>
                    <input
                      type="text"
                      value={form.priceUnitEn}
                      onChange={(e) =>
                        setForm({...form, priceUnitEn: e.target.value})
                      }
                      placeholder="250g Pouch"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Origin (English)
                    </label>
                    <input
                      type="text"
                      value={form.originEn}
                      onChange={(e) =>
                        setForm({...form, originEn: e.target.value})
                      }
                      placeholder="Vietnam"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Short Description (English)
                    </label>
                    <textarea
                      rows={2}
                      value={form.shortDescriptionEn}
                      onChange={(e) =>
                        setForm({...form, shortDescriptionEn: e.target.value})
                      }
                      placeholder="Summary displayed on the English product card..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Full Description (English)
                    </label>
                    <textarea
                      rows={3}
                      value={form.fullDescriptionEn}
                      onChange={(e) =>
                        setForm({...form, fullDescriptionEn: e.target.value})
                      }
                      placeholder="Detailed English overview on the product page..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Ingredients (English — leave empty to hide)
                    </label>
                    <input
                      type="text"
                      value={form.ingredientsEn}
                      onChange={(e) =>
                        setForm({...form, ingredientsEn: e.target.value})
                      }
                      placeholder="e.g. Fresh selected mangoes, cane sugar"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Key Highlights (English — one point per line)
                    </label>
                    <textarea
                      rows={3}
                      value={form.highlightsEnText}
                      onChange={(e) =>
                        setForm({...form, highlightsEnText: e.target.value})
                      }
                      placeholder="Soft chewy texture&#10;No artificial coloring"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Packaging Specifications (English)
                    </label>
                    <input
                      type="text"
                      value={form.packagingSpecsEn}
                      onChange={(e) =>
                        setForm({...form, packagingSpecsEn: e.target.value})
                      }
                      placeholder="Zipper bag 250g, 500g · Bulk carton 20 kg"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Storage Information (English)
                    </label>
                    <input
                      type="text"
                      value={form.storageInfoEn}
                      onChange={(e) =>
                        setForm({...form, storageInfoEn: e.target.value})
                      }
                      placeholder="Store in a cool, dry place away from direct sunlight."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E5E8E0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#475548] bg-[#F3F5EE] rounded-lg cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save & Sync Live'
                      : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
