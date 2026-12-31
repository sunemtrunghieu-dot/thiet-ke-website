import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Home,
  Languages,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '../i18n';
import {
  translateProductFieldsViToEn,
  uploadImageFile,
  type ProductTranslationFields,
} from '../services/cmsSync';
import {
  deleteProductAndPrice,
  saveProductWithPrice,
  saveSiteContent,
} from '../services/firestoreStore';
import type {
  CustomProductLine,
  FlavorProfile,
  FruitCategory,
  Product,
  ProductLineId,
  PublicUser,
  SiteContent,
} from '../types';
import {
  getAllProductLineOrder,
  getProductFruitCategories,
  getProductLineLabel,
  getProductLines,
  isBuiltinProductLineId,
  slugifyProductLineId,
} from '../utils/productGroups';
import {ProductVisual} from './ProductVisual';
import {RichTextToolbarEditor} from './RichTextToolbarEditor';
import {formatVnd} from './SmartProductSearch';

interface ProductAdminManagerProps {
  products: Product[];
  siteContent?: SiteContent;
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

function slugifyUrl(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 160);
}

function toDatetimeLocalValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function stripFormattingPreview(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/<\/?(?:sub|sup)>/gi, '')
    .replace(/^\s*(#{1,3}|>|[-*•]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function HelpNote({text}: {text: string}) {
  return (
    <p className="text-[11px] text-[#00A65A] flex items-center gap-1 mt-1 leading-snug">
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-[#00A65A] text-white text-[9px] font-bold shrink-0"
      >
        ?
      </span>
      <span>{text}</span>
    </p>
  );
}

interface ProductFormState {
  name: string;
  nameEn: string;
  slug: string;
  fruitCategory: FruitCategory;
  fruitCategories: FruitCategory[];
  productLines: ProductLineId[];
  flavor: FlavorProfile;
  shortDescription: string;
  shortDescriptionEn: string;
  fullDescription: string;
  fullDescriptionEn: string;
  instructions: string;
  instructionsEn: string;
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
  originalPriceVnd: string;
  priceUnit: string;
  priceUnitEn: string;
  imageUrl: string;
  imageAlt: string;
  galleryImages: string[];
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  sku: string;
  stockQuantity: string;
  isVisible: boolean;
  isFeatured: boolean;
}

const EMPTY_PRODUCT: ProductFormState = {
  name: '',
  nameEn: '',
  slug: '',
  fruitCategory: 'Xoài',
  fruitCategories: ['Xoài'],
  productLines: [],
  flavor: 'Nguyên bản',
  shortDescription: '',
  shortDescriptionEn: '',
  fullDescription: '',
  fullDescriptionEn: '',
  instructions: '',
  instructionsEn: '',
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
  priceVnd: '0',
  originalPriceVnd: '0',
  priceUnit: 'Túi 250g',
  priceUnitEn: '250g Pouch',
  imageUrl: CATEGORY_IMAGE_DEFAULTS['Xoài'],
  imageAlt: '',
  galleryImages: [],
  publishedAt: toDatetimeLocalValue(),
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  sku: '',
  stockQuantity: '',
  isVisible: true,
  isFeatured: false,
};

export function ProductAdminManager({
  products,
  siteContent,
  currentUser,
}: ProductAdminManagerProps) {
  const {lang} = useLanguage();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formLangTab, setFormLangTab] = useState<'vi' | 'en'>('vi');
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [initialForm, setInitialForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [showExtraSpecs, setShowExtraSpecs] = useState(false);
  const [showFruitSelector, setShowFruitSelector] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateNotice, setTranslateNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showNewGroupForm, setShowNewGroupForm] = useState(false);
  const [newGroupVi, setNewGroupVi] = useState('');
  const [newGroupShortVi, setNewGroupShortVi] = useState('');
  const [newGroupEn, setNewGroupEn] = useState('');
  const [newGroupDescVi, setNewGroupDescVi] = useState('');
  const [groupSaving, setGroupSaving] = useState(false);
  const [groupMsg, setGroupMsg] = useState('');
  const [groupError, setGroupError] = useState('');
  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState<string | null>(
    null,
  );
  const [localCustomLines, setLocalCustomLines] = useState<CustomProductLine[]>(
    siteContent?.customProductLines || [],
  );
  const [localLineOrder, setLocalLineOrder] = useState<ProductLineId[]>(
    siteContent?.productLineOrder || [],
  );

  useEffect(() => {
    setLocalCustomLines(siteContent?.customProductLines || []);
    setLocalLineOrder(siteContent?.productLineOrder || []);
  }, [siteContent?.customProductLines, siteContent?.productLineOrder]);

  useEffect(() => {
    if (!showPreviewModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPreviewModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPreviewModal]);

  const allProductLineIds = getAllProductLineOrder(
    localLineOrder,
    localCustomLines,
  );

  const handleCreateCustomGroup = async () => {
    const titleVi = newGroupVi.trim();
    if (!titleVi) {
      setGroupError(
        lang === 'en'
          ? 'Please enter a group name.'
          : 'Vui lòng nhập tên nhóm sản phẩm.',
      );
      return;
    }
    if (!siteContent) {
      setGroupError(
        lang === 'en'
          ? 'Site configuration is still loading.'
          : 'Cấu hình trang chưa sẵn sàng, vui lòng thử lại.',
      );
      return;
    }
    setGroupError('');
    setGroupMsg('');
    const baseSlug = slugifyProductLineId(titleVi);
    const existingIds = new Set(allProductLineIds);
    let slug = baseSlug;
    let suffix = 2;
    while (existingIds.has(slug)) {
      slug = `${baseSlug.slice(0, 44)}-${suffix}`;
      suffix += 1;
    }
    const shortLabelVi = newGroupShortVi.trim() || titleVi;
    const titleEn = newGroupEn.trim() || titleVi;
    const newGroup: CustomProductLine = {
      id: slug,
      titleVi: titleVi.slice(0, 100),
      titleEn: titleEn.slice(0, 100),
      shortLabelVi: shortLabelVi.slice(0, 48),
      shortLabelEn: (newGroupEn.trim() || shortLabelVi).slice(0, 48),
      descriptionVi: newGroupDescVi.trim().slice(0, 300),
      descriptionEn: '',
    };
    const nextCustomLines = [...localCustomLines, newGroup].slice(0, 30);
    const nextLineOrder = Array.from(
      new Set([...getAllProductLineOrder(localLineOrder, localCustomLines), slug]),
    );
    setGroupSaving(true);
    try {
      const res = await saveSiteContent(
        {
          ...siteContent,
          customProductLines: nextCustomLines,
          productLineOrder: nextLineOrder,
        },
        currentUser.displayName || currentUser.email,
      );
      if (!res.savedToCloud && !res.savedToServer) {
        setGroupError(
          lang === 'en'
            ? 'Could not save the new group. Please check your admin sign-in.'
            : 'Chưa lưu được nhóm mới. Vui lòng kiểm tra quyền đăng nhập quản trị.',
        );
        return;
      }
      setLocalCustomLines(nextCustomLines);
      setLocalLineOrder(nextLineOrder);
      setForm((prev) => ({
        ...prev,
        productLines: Array.from(new Set([...prev.productLines, slug])).slice(
          0,
          20,
        ),
      }));
      setNewGroupVi('');
      setNewGroupShortVi('');
      setNewGroupEn('');
      setNewGroupDescVi('');
      setShowNewGroupForm(false);
      setGroupMsg(
        lang === 'en'
          ? `Created group "${newGroup.shortLabelEn}" and selected it.`
          : `Đã tạo nhóm "${newGroup.shortLabelVi}" và tự động chọn.`,
      );
    } catch (err) {
      setGroupError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể tạo nhóm sản phẩm mới.',
      );
    } finally {
      setGroupSaving(false);
    }
  };

  const handleDeleteCustomGroup = async (groupId: string) => {
    if (!siteContent || isBuiltinProductLineId(groupId)) return;
    setGroupError('');
    setGroupMsg('');
    const nextCustomLines = localCustomLines.filter((c) => c.id !== groupId);
    const nextLineOrder = localLineOrder.filter((id) => id !== groupId);
    setGroupSaving(true);
    try {
      const res = await saveSiteContent(
        {
          ...siteContent,
          customProductLines: nextCustomLines,
          productLineOrder: nextLineOrder,
        },
        currentUser.displayName || currentUser.email,
      );
      if (!res.savedToCloud && !res.savedToServer) {
        setGroupError(
          lang === 'en'
            ? 'Could not delete the group.'
            : 'Chưa xóa được nhóm sản phẩm.',
        );
        return;
      }
      setLocalCustomLines(nextCustomLines);
      setLocalLineOrder(nextLineOrder);
      setForm((prev) => ({
        ...prev,
        productLines: prev.productLines.filter((id) => id !== groupId),
      }));
      setConfirmDeleteGroupId(null);
      setGroupMsg(
        lang === 'en'
          ? 'Custom group removed.'
          : 'Đã xóa nhóm sản phẩm tùy chỉnh.',
      );
    } catch (err) {
      setGroupError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể xóa nhóm sản phẩm.',
      );
    } finally {
      setGroupSaving(false);
    }
  };

  const openCreate = () => {
    const fresh = {
      ...EMPTY_PRODUCT,
      publishedAt: toDatetimeLocalValue(),
    };
    setEditingId(null);
    setSlugManuallyEdited(false);
    setForm(fresh);
    setInitialForm(fresh);
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setShowExtraSpecs(false);
    setShowFruitSelector(false);
    setError('');
    setSuccessMsg('');
    setTranslateNotice(null);
    setGroupMsg('');
    setGroupError('');
    setEditorOpen(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openEdit = (p: Product) => {
    const nextForm: ProductFormState = {
      name: p.name,
      nameEn: p.nameEn || '',
      slug: p.slug || '',
      fruitCategory: p.fruitCategory,
      fruitCategories: getProductFruitCategories(p),
      productLines: getProductLines(p),
      flavor: p.flavor,
      shortDescription: p.shortDescription,
      shortDescriptionEn: p.shortDescriptionEn || '',
      fullDescription: p.fullDescription,
      fullDescriptionEn: p.fullDescriptionEn || '',
      instructions: p.instructions || '',
      instructionsEn: p.instructionsEn || '',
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
      priceVnd:
        p.priceVnd !== null && p.priceVnd !== undefined
          ? String(p.priceVnd)
          : '0',
      originalPriceVnd:
        p.originalPriceVnd !== null && p.originalPriceVnd !== undefined
          ? String(p.originalPriceVnd)
          : '0',
      priceUnit: p.priceUnit,
      priceUnitEn: p.priceUnitEn || '',
      imageUrl: p.imageUrl,
      imageAlt: p.imageAlt || '',
      galleryImages: p.galleryImages ? [...p.galleryImages] : [],
      publishedAt: toDatetimeLocalValue(p.publishedAt || p.updatedAt),
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      seoKeywords: p.seoKeywords || '',
      sku: p.sku || '',
      stockQuantity:
        p.stockQuantity !== null && p.stockQuantity !== undefined
          ? String(p.stockQuantity)
          : '',
      isVisible: p.isVisible !== false,
      isFeatured: p.isFeatured,
    };
    setEditingId(p.id);
    setSlugManuallyEdited(true);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setShowExtraSpecs(false);
    setShowFruitSelector(false);
    setError('');
    setSuccessMsg('');
    setTranslateNotice(null);
    setGroupMsg('');
    setGroupError('');
    setEditorOpen(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleGenerateSeo = () => {
    const activeName = (
      formLangTab === 'en' ? form.nameEn || form.name : form.name || form.nameEn
    ).trim();
    const activeDescSource = stripFormattingPreview(
      formLangTab === 'en'
        ? form.shortDescriptionEn ||
            form.fullDescriptionEn ||
            form.shortDescription ||
            form.fullDescription
        : form.shortDescription ||
            form.fullDescription ||
            form.shortDescriptionEn ||
            form.fullDescriptionEn,
    );
    const title = activeName
      ? `${activeName} | Lê Trung Thiên`.slice(0, 70)
      : 'Sản phẩm trái cây sấy dẻo Lê Trung Thiên';
    const description = (
      activeDescSource ||
      `${activeName || 'Trái cây sấy dẻo'} chất lượng xuất khẩu từ Công ty TNHH Lê Trung Thiên.`
    ).slice(0, 160);
    const groupLabels = form.productLines.map((id) =>
      getProductLineLabel(id, lang, true, localCustomLines),
    );
    const keywords = Array.from(
      new Set(
        [
          activeName,
          ...groupLabels,
          ...form.fruitCategories,
          'Lê Trung Thiên',
          'trái cây sấy dẻo',
          'soft dried fruit',
        ].filter(Boolean),
      ),
    )
      .join(', ')
      .slice(0, 300);
    setForm((prev) => ({
      ...prev,
      seoTitle: title,
      seoDescription: description,
      seoKeywords: keywords,
    }));
  };

  const handleTranslateToEnglish = async () => {
    const fields: ProductTranslationFields = {};
    if (form.name.trim()) fields.name = form.name.trim();
    if (form.shortDescription.trim()) {
      fields.shortDescription = form.shortDescription.trim();
    }
    if (form.fullDescription.trim()) {
      fields.fullDescription = form.fullDescription.trim();
    }
    if (form.ingredients.trim()) fields.ingredients = form.ingredients.trim();
    const highlights = form.highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (highlights.length > 0) fields.highlights = highlights;
    if (form.packagingSpecs.trim()) {
      fields.packagingSpecs = form.packagingSpecs.trim();
    }
    if (form.storageInfo.trim()) fields.storageInfo = form.storageInfo.trim();
    if (form.origin.trim()) fields.origin = form.origin.trim();
    if (form.priceUnit.trim()) fields.priceUnit = form.priceUnit.trim();

    if (Object.keys(fields).length === 0) {
      setTranslateNotice({
        type: 'error',
        text:
          lang === 'en'
            ? 'Please enter Vietnamese content first before translating.'
            : 'Vui lòng nhập nội dung ở tab Tiếng Việt trước khi dịch.',
      });
      return;
    }

    setTranslating(true);
    setTranslateNotice(null);
    try {
      const result = await translateProductFieldsViToEn(fields);
      if (!result.ok) {
        setTranslateNotice({type: 'error', text: result.error});
        return;
      }
      const tr = result.translations;
      setForm((prev) => ({
        ...prev,
        ...(tr.name ? {nameEn: tr.name} : {}),
        ...(tr.shortDescription ? {shortDescriptionEn: tr.shortDescription} : {}),
        ...(tr.fullDescription ? {fullDescriptionEn: tr.fullDescription} : {}),
        ...(tr.ingredients ? {ingredientsEn: tr.ingredients} : {}),
        ...(tr.highlights?.length
          ? {highlightsEnText: tr.highlights.join('\n')}
          : {}),
        ...(tr.packagingSpecs ? {packagingSpecsEn: tr.packagingSpecs} : {}),
        ...(tr.storageInfo ? {storageInfoEn: tr.storageInfo} : {}),
        ...(tr.origin ? {originEn: tr.origin} : {}),
        ...(tr.priceUnit ? {priceUnitEn: tr.priceUnit} : {}),
      }));
      setFormLangTab('en');
      setTranslateNotice({
        type: 'success',
        text:
          lang === 'en'
            ? 'Translated Vietnamese fields into English. Review or adjust before saving.'
            : 'Đã tự động dịch nội dung sang Tiếng Anh. Bạn có thể xem lại hoặc chỉnh sửa trước khi lưu.',
      });
    } finally {
      setTranslating(false);
    }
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
          instructions: p.instructions,
          instructionsEn: p.instructionsEn,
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
          originalPriceVnd: p.originalPriceVnd ?? null,
          priceUnit: p.priceUnit,
          priceUnitEn: p.priceUnitEn,
          imageUrl: p.imageUrl,
          imageAlt: p.imageAlt,
          galleryImages: p.galleryImages,
          publishedAt: p.publishedAt,
          seoTitle: p.seoTitle,
          seoDescription: p.seoDescription,
          seoKeywords: p.seoKeywords,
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

  const handleSave = async (exitAfterSave: boolean) => {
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
    setTranslateNotice(null);
    try {
      const viName = form.name.trim() || form.nameEn.trim();
      const normalizedSlug = slugifyUrl(form.slug.trim() || viName);
      const normalizedFruitCategories = Array.from(
        new Set<FruitCategory>([form.fruitCategory, ...form.fruitCategories]),
      ).slice(0, 11);
      const normalizedProductLines = Array.from(
        new Set<ProductLineId>(form.productLines),
      ).slice(0, 20);

      const viHighlights = form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const enHighlightsCurrent = form.highlightsEnText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const initViHighlights = initialForm.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const initEnHighlights = initialForm.highlightsEnText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const fieldsToTranslate: ProductTranslationFields = {};
      const shouldTranslateString = (
        viRaw: string,
        enRaw: string,
        initViRaw: string,
        initEnRaw: string,
      ) => {
        const viVal = viRaw.trim();
        const enVal = enRaw.trim();
        if (!viVal) return false;
        if (!enVal) return true;
        return viVal !== initViRaw.trim() && enVal === initEnRaw.trim();
      };

      if (
        shouldTranslateString(
          form.name,
          form.nameEn,
          initialForm.name,
          initialForm.nameEn,
        )
      ) {
        fieldsToTranslate.name = form.name.trim();
      }
      if (
        shouldTranslateString(
          form.shortDescription,
          form.shortDescriptionEn,
          initialForm.shortDescription,
          initialForm.shortDescriptionEn,
        )
      ) {
        fieldsToTranslate.shortDescription = form.shortDescription.trim();
      }
      if (
        shouldTranslateString(
          form.fullDescription,
          form.fullDescriptionEn,
          initialForm.fullDescription,
          initialForm.fullDescriptionEn,
        )
      ) {
        fieldsToTranslate.fullDescription = form.fullDescription.trim();
      }
      if (
        shouldTranslateString(
          form.ingredients,
          form.ingredientsEn,
          initialForm.ingredients,
          initialForm.ingredientsEn,
        )
      ) {
        fieldsToTranslate.ingredients = form.ingredients.trim();
      }
      if (
        viHighlights.length > 0 &&
        (enHighlightsCurrent.length === 0 ||
          (JSON.stringify(viHighlights) !== JSON.stringify(initViHighlights) &&
            JSON.stringify(enHighlightsCurrent) ===
              JSON.stringify(initEnHighlights)))
      ) {
        fieldsToTranslate.highlights = viHighlights;
      }
      if (
        shouldTranslateString(
          form.packagingSpecs,
          form.packagingSpecsEn,
          initialForm.packagingSpecs,
          initialForm.packagingSpecsEn,
        )
      ) {
        fieldsToTranslate.packagingSpecs = form.packagingSpecs.trim();
      }
      if (
        shouldTranslateString(
          form.storageInfo,
          form.storageInfoEn,
          initialForm.storageInfo,
          initialForm.storageInfoEn,
        )
      ) {
        fieldsToTranslate.storageInfo = form.storageInfo.trim();
      }
      if (
        shouldTranslateString(
          form.origin,
          form.originEn,
          initialForm.origin,
          initialForm.originEn,
        )
      ) {
        fieldsToTranslate.origin = form.origin.trim();
      }
      if (
        shouldTranslateString(
          form.priceUnit,
          form.priceUnitEn,
          initialForm.priceUnit,
          initialForm.priceUnitEn,
        )
      ) {
        fieldsToTranslate.priceUnit = form.priceUnit.trim();
      }

      let nameEn = form.nameEn.trim();
      let shortDescriptionEn = form.shortDescriptionEn.trim();
      let fullDescriptionEn = form.fullDescriptionEn.trim();
      let ingredientsEn = form.ingredientsEn.trim();
      let highlightsEn = enHighlightsCurrent;
      let packagingSpecsEn = form.packagingSpecsEn.trim();
      let storageInfoEn = form.storageInfoEn.trim();
      let originEn = form.originEn.trim();
      let priceUnitEn = form.priceUnitEn.trim();

      let autoTranslated = false;
      let translationWarning = '';

      if (Object.keys(fieldsToTranslate).length > 0) {
        setTranslating(true);
        const trRes = await translateProductFieldsViToEn(fieldsToTranslate);
        setTranslating(false);
        if (trRes.ok) {
          const tr = trRes.translations;
          if (tr.name) nameEn = tr.name;
          if (tr.shortDescription) shortDescriptionEn = tr.shortDescription;
          if (tr.fullDescription) fullDescriptionEn = tr.fullDescription;
          if (tr.ingredients) ingredientsEn = tr.ingredients;
          if (tr.highlights?.length) highlightsEn = tr.highlights;
          if (tr.packagingSpecs) packagingSpecsEn = tr.packagingSpecs;
          if (tr.storageInfo) storageInfoEn = tr.storageInfo;
          if (tr.origin) originEn = tr.origin;
          if (tr.priceUnit) priceUnitEn = tr.priceUnit;
          autoTranslated = Object.keys(tr).length > 0;
        } else {
          translationWarning =
            lang === 'en'
              ? `Product saved, but automatic English translation failed: ${trRes.error}`
              : `Đã lưu sản phẩm, nhưng chưa tự dịch sang tiếng Anh được: ${trRes.error}`;
        }
      }

      const rawPriceNum =
        form.priceVnd.trim() === '' ? null : Number(form.priceVnd);
      const rawOriginalPriceNum =
        form.originalPriceVnd.trim() === ''
          ? null
          : Number(form.originalPriceVnd);

      const publishedIso = (() => {
        if (!form.publishedAt.trim()) return undefined;
        const parsed = new Date(form.publishedAt);
        return Number.isNaN(parsed.getTime())
          ? form.publishedAt.trim().slice(0, 40)
          : parsed.toISOString();
      })();

      const payload = {
        ...(normalizedSlug ? {slug: normalizedSlug} : {}),
        name: viName,
        nameEn,
        fruitCategory: form.fruitCategory,
        fruitCategories: normalizedFruitCategories,
        ...(normalizedProductLines.length > 0
          ? {productLines: normalizedProductLines}
          : {}),
        flavor: form.flavor,
        shortDescription: form.shortDescription,
        shortDescriptionEn,
        fullDescription: form.fullDescription,
        fullDescriptionEn,
        instructions: form.instructions.trim(),
        instructionsEn: form.instructionsEn.trim(),
        ingredients: form.ingredients,
        ingredientsEn,
        highlights: viHighlights,
        highlightsEn,
        packagingSpecs: form.packagingSpecs,
        packagingSpecsEn,
        storageInfo: form.storageInfo,
        storageInfoEn,
        origin: form.origin,
        originEn,
        priceVnd:
          rawPriceNum !== null && Number.isFinite(rawPriceNum)
            ? rawPriceNum
            : null,
        originalPriceVnd:
          rawOriginalPriceNum !== null && Number.isFinite(rawOriginalPriceNum)
            ? rawOriginalPriceNum
            : null,
        priceUnit: form.priceUnit,
        priceUnitEn,
        imageUrl:
          form.imageUrl.trim() || CATEGORY_IMAGE_DEFAULTS[form.fruitCategory],
        imageAlt: form.imageAlt.trim(),
        galleryImages: form.galleryImages,
        publishedAt: publishedIso,
        seoTitle: form.seoTitle.trim(),
        seoDescription: form.seoDescription.trim(),
        seoKeywords: form.seoKeywords.trim(),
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
            : 'Chưa lưu được sản phẩm lên Firebase Cloud hoặc máy chủ website. Vui lòng đăng nhập bằng tài khoản Google/Gmail Quản trị viên rồi nhấn lưu lại.',
        );
        return;
      }

      const syncedSnapshot: ProductFormState = {
        ...form,
        slug: normalizedSlug || form.slug,
        nameEn,
        shortDescriptionEn,
        fullDescriptionEn,
        ingredientsEn,
        highlightsEnText: highlightsEn.join('\n'),
        packagingSpecsEn,
        storageInfoEn,
        originEn,
        priceUnitEn,
      };
      setForm(syncedSnapshot);
      setInitialForm(syncedSnapshot);

      if (translationWarning) {
        setError(translationWarning);
      }
      setSuccessMsg(
        autoTranslated
          ? res.savedToCloud
            ? lang === 'en'
              ? 'Product saved and auto-translated to English live on the main website & Firebase Cloud.'
              : 'Đã lưu sản phẩm, tự động dịch sang tiếng Anh và cập nhật ngay lên website chính & Firebase Cloud.'
            : lang === 'en'
              ? 'Product saved, auto-translated to English, and updated live on the main site.'
              : 'Đã lưu sản phẩm, tự động dịch sang tiếng Anh và cập nhật ngay trên trang chủ.'
          : res.savedToCloud
            ? lang === 'en'
              ? 'Product saved and updated live on the main website & Firebase Cloud.'
              : 'Đã lưu sản phẩm và cập nhật ngay lên website chính & Firebase Cloud.'
            : lang === 'en'
              ? 'Product saved directly to the website server and updated live on the main site.'
              : 'Đã lưu trực tiếp sản phẩm lên máy chủ website và cập nhật ngay trên trang chủ.',
      );
      if (exitAfterSave) {
        setEditorOpen(false);
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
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

  // --- Full-page Two-Column CMS Editor View ---
  if (editorOpen) {
    const activeNameVal = formLangTab === 'vi' ? form.name : form.nameEn;
    const activeShortVal =
      formLangTab === 'vi' ? form.shortDescription : form.shortDescriptionEn;
    const activeFullVal =
      formLangTab === 'vi' ? form.fullDescription : form.fullDescriptionEn;
    const activeInstructionsVal =
      formLangTab === 'vi' ? form.instructions : form.instructionsEn;

    const primaryGroupId = form.productLines[0] || null;
    const allLinesSelected =
      allProductLineIds.length > 0 &&
      allProductLineIds.every((id) => form.productLines.includes(id));

    return (
      <div className="space-y-4" data-direct-edit-ui="true">
        {/* Top Title + Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-[22px] font-normal text-[#222222] leading-tight">
              {lang === 'en' ? 'Products' : 'Sản phẩm'}
            </h2>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Add New' : 'Thêm mới'}</span>
            </button>
          </div>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#6B7280]"
          >
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex items-center gap-1 hover:text-[#1F2937] cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Dashboard' : 'Bảng điều khiển'}</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="hover:text-[#1F2937] cursor-pointer"
            >
              {lang === 'en' ? 'Products' : 'Sản phẩm'}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
            <span className="text-[#374151] font-medium">
              {editingId
                ? lang === 'en'
                  ? 'Edit'
                  : 'Chỉnh sửa'
                : lang === 'en'
                  ? 'Add New'
                  : 'Thêm mới'}
            </span>
          </nav>
        </div>

        {error && (
          <div className="px-4 py-2.5 rounded-[3px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-between gap-3 text-xs text-[#991B1B]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="p-0.5 text-[#991B1B] hover:opacity-75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="px-4 py-2.5 rounded-[3px] bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-3 text-xs font-medium text-[#065F46]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              className="p-0.5 text-[#065F46] hover:opacity-75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(false);
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* LEFT COLUMN: Nội dung */}
          <div className="lg:col-span-8 bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
            <div className="px-4 py-2.5 border-b border-[#E5E9ED] flex items-center justify-between gap-3">
              <h3 className="text-[16px] font-normal text-[#333333]">
                {lang === 'en' ? 'Content' : 'Nội dung'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#F39C12] hover:bg-[#E08E0B] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span>{lang === 'en' ? 'Preview' : 'Xem'}</span>
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Bilingual switcher + auto-translate */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF0F3]">
                <div className="inline-flex p-0.5 rounded-[3px] bg-[#F3F4F6] border border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => setFormLangTab('vi')}
                    className={`px-3 py-1 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                      formLangTab === 'vi'
                        ? 'bg-white text-[#1A261B] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLangTab('en')}
                    className={`px-3 py-1 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                      formLangTab === 'en'
                        ? 'bg-white text-[#1A261B] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    English
                  </button>
                </div>

                <button
                  type="button"
                  disabled={translating || saving}
                  onClick={handleTranslateToEnglish}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#00733E] bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-50 border border-[#A7F3D0] rounded-[3px] cursor-pointer"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {translating
                      ? lang === 'en'
                        ? 'Translating...'
                        : 'Đang dịch...'
                      : lang === 'en'
                        ? 'Translate from VI'
                        : 'Tự dịch từ Tiếng Việt'}
                  </span>
                </button>
              </div>

              {translateNotice && (
                <div
                  className={`px-3 py-2 rounded-[3px] text-xs border ${
                    translateNotice.type === 'success'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  }`}
                >
                  {translateNotice.text}
                </div>
              )}

              {/* Tên (Bắt buộc) */}
              <div>
                <label
                  htmlFor="prod-name-input"
                  className="flex items-center gap-2 text-[13px] font-semibold text-[#333333] mb-1"
                >
                  <span>{formLangTab === 'vi' ? 'Tên' : 'Product Name (EN)'}</span>
                  {formLangTab === 'vi' && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold text-white bg-[#DD4B39] rounded-[2px]">
                      (Bắt buộc)
                    </span>
                  )}
                </label>
                <input
                  id="prod-name-input"
                  type="text"
                  maxLength={140}
                  value={activeNameVal}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (formLangTab === 'vi') {
                      setForm((prev) => ({
                        ...prev,
                        name: next,
                        slug:
                          !editingId && !slugManuallyEdited
                            ? slugifyUrl(next)
                            : prev.slug,
                      }));
                    } else {
                      setForm((prev) => ({...prev, nameEn: next}));
                    }
                  }}
                  placeholder={
                    formLangTab === 'vi'
                      ? 'VD: SOFT DRIED MANGO DUSTED WITH HERBS'
                      : 'e.g. Soft Dried Mango Dusted With Herbs'
                  }
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                />
                <HelpNote
                  text={
                    lang === 'en'
                      ? `Enter product title (${activeNameVal.length}/140 characters). Recommended minimum 60 chars for SEO.`
                      : `Nhập tên. Tối thiểu là 60 ký tự (${activeNameVal.length}/140 ký tự)`
                  }
                />
              </div>

              {/* URL */}
              <div>
                <label
                  htmlFor="prod-slug-input"
                  className="block text-[13px] font-semibold text-[#333333] mb-1"
                >
                  URL
                </label>
                <input
                  id="prod-slug-input"
                  type="text"
                  maxLength={180}
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setForm((prev) => ({...prev, slug: e.target.value}));
                  }}
                  onBlur={() => {
                    if (form.slug.trim()) {
                      setForm((prev) => ({
                        ...prev,
                        slug: slugifyUrl(prev.slug),
                      }));
                    }
                  }}
                  placeholder="soft-dried-mango-dusted-with-herbs"
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                />
                <HelpNote
                  text={
                    lang === 'en'
                      ? 'Display slug. No accents or special chars, replace spaces with hyphens (-).'
                      : 'Link hiển thị. Không dấu và ký tự đặc biệt, khoảng trắng thay thế bằng dấu gạch ngang (-)'
                  }
                />
              </div>

              {/* Code (SKU) */}
              <div>
                <label
                  htmlFor="prod-sku-input"
                  className="block text-[13px] font-semibold text-[#333333] mb-1"
                >
                  Code
                </label>
                <input
                  id="prod-sku-input"
                  type="text"
                  maxLength={60}
                  value={form.sku}
                  onChange={(e) =>
                    setForm((prev) => ({...prev, sku: e.target.value}))
                  }
                  placeholder={lang === 'en' ? 'Product code' : 'Mã code'}
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] font-mono focus:outline-none focus:border-[#3C8DBC]"
                />
              </div>

              {/* Giá gốc / Giá bán */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-original-price"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Original Price' : 'Giá gốc'}
                  </label>
                  <input
                    id="prod-original-price"
                    type="number"
                    min={0}
                    step={1000}
                    value={form.originalPriceVnd}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        originalPriceVnd: e.target.value,
                      }))
                    }
                    placeholder="0"
                    className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] tabular-nums focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Leave blank or 0 to display "Contact" (internal price only).'
                        : 'Nếu không nhập giá thì sản phẩm sẽ hiện chữ Liên hệ'
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-sale-price"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Sale Price' : 'Giá bán'}
                  </label>
                  <input
                    id="prod-sale-price"
                    type="number"
                    min={0}
                    step={1000}
                    value={form.priceVnd}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, priceVnd: e.target.value}))
                    }
                    placeholder="0"
                    className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] tabular-nums focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Leave at 0 if there is no promotional price.'
                        : 'Nếu không khuyến mãi thì để mặc định là 0'
                    }
                  />
                </div>
              </div>

              {/* Mô tả ngắn */}
              <RichTextToolbarEditor
                id="prod-short-desc"
                label={
                  formLangTab === 'vi'
                    ? 'Mô tả ngắn'
                    : 'Short Description (EN)'
                }
                value={activeShortVal}
                onChange={(next) =>
                  setForm((prev) =>
                    formLangTab === 'vi'
                      ? {...prev, shortDescription: next}
                      : {...prev, shortDescriptionEn: next},
                  )
                }
                rows={5}
                maxLength={400}
                lang={lang}
                placeholder={
                  formLangTab === 'vi'
                    ? 'Nhập mô tả ngắn gọn nổi bật của sản phẩm...'
                    : 'Enter short product summary...'
                }
                helperText={
                  lang === 'en' ? 'Enter short description' : 'Nhập mô tả ngắn'
                }
              />

              {/* Nội dung */}
              <RichTextToolbarEditor
                id="prod-full-desc"
                label={
                  formLangTab === 'vi' ? 'Nội dung' : 'Full Content (EN)'
                }
                value={activeFullVal}
                onChange={(next) =>
                  setForm((prev) =>
                    formLangTab === 'vi'
                      ? {...prev, fullDescription: next}
                      : {...prev, fullDescriptionEn: next},
                  )
                }
                rows={7}
                maxLength={2000}
                lang={lang}
                placeholder={
                  formLangTab === 'vi'
                    ? 'Nhập nội dung chi tiết sản phẩm...'
                    : 'Enter detailed product description...'
                }
              />

              {/* Hướng dẫn */}
              <RichTextToolbarEditor
                id="prod-instructions"
                label={
                  formLangTab === 'vi' ? 'Hướng dẫn' : 'Instructions (EN)'
                }
                value={activeInstructionsVal}
                onChange={(next) =>
                  setForm((prev) =>
                    formLangTab === 'vi'
                      ? {...prev, instructions: next}
                      : {...prev, instructionsEn: next},
                  )
                }
                rows={5}
                maxLength={2000}
                lang={lang}
                placeholder={
                  formLangTab === 'vi'
                    ? 'Nhập hướng dẫn sử dụng, bảo quản hoặc lưu ý vận chuyển...'
                    : 'Enter usage guidelines, storage notes, or shipping details...'
                }
              />

              {/* Collapsible extra product details so zero existing fields are lost */}
              <div className="border-t border-[#E5E9ED] pt-3">
                <button
                  type="button"
                  onClick={() => setShowExtraSpecs((v) => !v)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-[#333333] bg-[#F8F9FA] hover:bg-[#EEF1F4] border border-[#DDE2E7] rounded-[3px] cursor-pointer"
                >
                  <span>
                    {lang === 'en'
                      ? 'Additional Specifications (Ingredients, Packaging, Storage, Origin, Flavor)'
                      : 'Thông tin chi tiết bổ sung (Thành phần, Quy cách, Bảo quản, Xuất xứ, Hương vị)'}
                  </span>
                  {showExtraSpecs ? (
                    <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {showExtraSpecs && (
                  <div className="mt-3 p-3.5 bg-[#FAFBFD] border border-[#E5E9ED] rounded-[3px] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {lang === 'en' ? 'Flavor Profile' : 'Hương vị'}
                      </label>
                      <select
                        value={form.flavor}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            flavor: e.target.value as FlavorProfile,
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      >
                        {FLAVORS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi'
                          ? 'Đơn vị tính giá (VI)'
                          : 'Price Unit (EN)'}
                      </label>
                      <input
                        type="text"
                        value={
                          formLangTab === 'vi'
                            ? form.priceUnit
                            : form.priceUnitEn
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, priceUnit: e.target.value}
                              : {...prev, priceUnitEn: e.target.value},
                          )
                        }
                        placeholder={
                          formLangTab === 'vi' ? 'Túi 250g' : '250g Pouch'
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi' ? 'Xuất xứ (VI)' : 'Origin (EN)'}
                      </label>
                      <input
                        type="text"
                        value={
                          formLangTab === 'vi' ? form.origin : form.originEn
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, origin: e.target.value}
                              : {...prev, originEn: e.target.value},
                          )
                        }
                        placeholder={
                          formLangTab === 'vi' ? 'Việt Nam' : 'Vietnam'
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi'
                          ? 'Quy cách đóng gói (VI)'
                          : 'Packaging Specs (EN)'}
                      </label>
                      <input
                        type="text"
                        value={
                          formLangTab === 'vi'
                            ? form.packagingSpecs
                            : form.packagingSpecsEn
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, packagingSpecs: e.target.value}
                              : {...prev, packagingSpecsEn: e.target.value},
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi'
                          ? 'Thành phần nguyên liệu (VI)'
                          : 'Ingredients (EN)'}
                      </label>
                      <input
                        type="text"
                        value={
                          formLangTab === 'vi'
                            ? form.ingredients
                            : form.ingredientsEn
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, ingredients: e.target.value}
                              : {...prev, ingredientsEn: e.target.value},
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi'
                          ? 'Thông tin bảo quản (VI)'
                          : 'Storage Info (EN)'}
                      </label>
                      <input
                        type="text"
                        value={
                          formLangTab === 'vi'
                            ? form.storageInfo
                            : form.storageInfoEn
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, storageInfo: e.target.value}
                              : {...prev, storageInfoEn: e.target.value},
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        {formLangTab === 'vi'
                          ? 'Đặc điểm nổi bật (mỗi dòng 1 ý)'
                          : 'Key Highlights (one per line)'}
                      </label>
                      <textarea
                        rows={3}
                        value={
                          formLangTab === 'vi'
                            ? form.highlightsText
                            : form.highlightsEnText
                        }
                        onChange={(e) =>
                          setForm((prev) =>
                            formLangTab === 'vi'
                              ? {...prev, highlightsText: e.target.value}
                              : {...prev, highlightsEnText: e.target.value},
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Thông tin thêm + SEO + Actions */}
          <div className="lg:col-span-4 space-y-5">
            {/* Thông tin thêm Card */}
            <div className="bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
              <div className="px-4 py-2.5 border-b border-[#E5E9ED]">
                <h3 className="text-[16px] font-normal text-[#333333]">
                  {lang === 'en' ? 'Additional Information' : 'Thông tin thêm'}
                </h3>
              </div>

              <div className="p-4 space-y-4">
                {/* Danh mục */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-[#333333]">
                      <span>{lang === 'en' ? 'Categories' : 'Danh mục'}</span>
                      <span className="px-1.5 py-0.5 text-[10px] font-bold text-white bg-[#DD4B39] rounded-[2px]">
                        (Bắt buộc)
                      </span>
                    </label>
                    {siteContent && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewGroupForm((v) => !v);
                          setGroupError('');
                          setGroupMsg('');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008D4C] hover:text-[#006636] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {showNewGroupForm
                            ? lang === 'en'
                              ? 'Close'
                              : 'Đóng'
                            : lang === 'en'
                              ? 'New Group'
                              : 'Tạo nhóm mới'}
                        </span>
                      </button>
                    )}
                  </div>

                  {groupError && (
                    <div className="mb-2 px-2.5 py-1.5 rounded-[2px] bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#991B1B]">
                      {groupError}
                    </div>
                  )}
                  {groupMsg && (
                    <div className="mb-2 px-2.5 py-1.5 rounded-[2px] bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] text-[#065F46]">
                      {groupMsg}
                    </div>
                  )}

                  {showNewGroupForm && (
                    <div className="mb-2.5 p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[2px] space-y-2">
                      <input
                        type="text"
                        value={newGroupVi}
                        onChange={(e) => setNewGroupVi(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'Group name (VI) *'
                            : 'Tên nhóm (Tiếng Việt) *'
                        }
                        className="w-full px-2 py-1 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={newGroupShortVi}
                          onChange={(e) => setNewGroupShortVi(e.target.value)}
                          placeholder={
                            lang === 'en' ? 'Short label' : 'Nhãn ngắn'
                          }
                          className="w-full px-2 py-1 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                        />
                        <input
                          type="text"
                          value={newGroupEn}
                          onChange={(e) => setNewGroupEn(e.target.value)}
                          placeholder="Name (EN)"
                          className="w-full px-2 py-1 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                        />
                      </div>
                      <input
                        type="text"
                        value={newGroupDescVi}
                        onChange={(e) => setNewGroupDescVi(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'Description (optional)'
                            : 'Mô tả ngắn (tùy chọn)'
                        }
                        className="w-full px-2 py-1 text-xs bg-white border border-[#D2D6DE] rounded-[2px]"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewGroupForm(false);
                            setGroupError('');
                          }}
                          className="px-2 py-1 text-[11px] text-[#374151] bg-[#E5E7EB] rounded-[2px] cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel' : 'Hủy'}
                        </button>
                        <button
                          type="button"
                          disabled={groupSaving}
                          onClick={handleCreateCustomGroup}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] disabled:opacity-50 rounded-[2px] cursor-pointer"
                        >
                          {groupSaving
                            ? lang === 'en'
                              ? 'Saving...'
                              : 'Đang lưu...'
                            : lang === 'en'
                              ? 'Save Group'
                              : 'Lưu nhóm'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Scrollable tree checklist */}
                  <div className="border border-[#CFD6DF] rounded-[2px] bg-[#F3F4F6] max-h-56 overflow-y-auto">
                    <label className="flex items-center gap-2 px-2.5 py-1.5 border-b border-[#E5E7EB] text-xs font-semibold text-[#1F2937] bg-[#E5E7EB]/60 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allLinesSelected}
                        onChange={() => {
                          setForm((prev) => ({
                            ...prev,
                            productLines: allLinesSelected
                              ? []
                              : [...allProductLineIds],
                          }));
                        }}
                        className="rounded-[2px] border-[#9CA3AF] text-[#3C8DBC]"
                      />
                      <span>PRODUCTS</span>
                    </label>
                    <div className="divide-y divide-[#E5E7EB]">
                      {allProductLineIds.map((lineId) => {
                        const checked = form.productLines.includes(lineId);
                        const isPrimary = checked && primaryGroupId === lineId;
                        const isCustom = !isBuiltinProductLineId(lineId);
                        const isConfirming = confirmDeleteGroupId === lineId;
                        return (
                          <div
                            key={lineId}
                            className={`flex items-center justify-between gap-2 pl-5 pr-2 py-1.5 text-xs ${
                              checked
                                ? 'bg-[#E9EEF5] text-[#111827]'
                                : 'bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
                            }`}
                          >
                            <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  setForm((prev) => {
                                    const exists =
                                      prev.productLines.includes(lineId);
                                    const nextLines = exists
                                      ? prev.productLines.filter(
                                          (id) => id !== lineId,
                                        )
                                      : [...prev.productLines, lineId];
                                    return {...prev, productLines: nextLines};
                                  });
                                }}
                                className="rounded-[2px] border-[#9CA3AF] text-[#3C8DBC] shrink-0"
                              />
                              <span className="truncate uppercase text-[11px] font-medium">
                                {getProductLineLabel(
                                  lineId,
                                  lang,
                                  true,
                                  localCustomLines,
                                )}
                              </span>
                              {isPrimary && (
                                <span className="px-1.5 py-0.5 text-[10px] font-semibold text-[#1E3A8A] bg-[#DBEAFE] rounded-[2px] whitespace-nowrap shrink-0">
                                  {lang === 'en' ? 'Primary' : 'Danh mục chính'}
                                </span>
                              )}
                            </label>
                            {isCustom && siteContent && (
                              isConfirming ? (
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    disabled={groupSaving}
                                    onClick={() =>
                                      handleDeleteCustomGroup(lineId)
                                    }
                                    className="px-1.5 py-0.5 text-[10px] font-semibold text-white bg-[#DD4B39] rounded-[2px] cursor-pointer"
                                  >
                                    {lang === 'en' ? 'Yes' : 'Xóa'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteGroupId(null)
                                    }
                                    className="px-1 py-0.5 text-[10px] bg-[#E5E7EB] rounded-[2px] cursor-pointer"
                                  >
                                    ×
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteGroupId(lineId)
                                  }
                                  title={
                                    lang === 'en'
                                      ? 'Delete custom group'
                                      : 'Xóa nhóm tùy chỉnh'
                                  }
                                  className="p-0.5 text-[#9CA3AF] hover:text-[#DD4B39] shrink-0 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                                </button>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Click to select categories from the list above'
                        : 'Click chọn danh mục trong danh sách trên'
                    }
                  />

                  {/* Fruit categories collapsible row */}
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => setShowFruitSelector((v) => !v)}
                      className="text-[11px] font-semibold text-[#3C8DBC] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {showFruitSelector ? (
                        <ChevronDown className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>
                        {lang === 'en'
                          ? `Fruit types: ${form.fruitCategories.join(', ')}`
                          : `Loại trái cây: ${form.fruitCategories.join(', ')}`}
                      </span>
                    </button>
                    {showFruitSelector && (
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5 p-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-[2px]">
                        {FRUIT_CATEGORIES.map((cat) => {
                          const checked = form.fruitCategories.includes(cat);
                          return (
                            <label
                              key={cat}
                              className="inline-flex items-center gap-1.5 text-[11px] text-[#374151] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  setForm((prev) => {
                                    const exists =
                                      prev.fruitCategories.includes(cat);
                                    if (
                                      exists &&
                                      prev.fruitCategories.length === 1
                                    ) {
                                      return prev;
                                    }
                                    const nextCats = exists
                                      ? prev.fruitCategories.filter(
                                          (c) => c !== cat,
                                        )
                                      : [...prev.fruitCategories, cat];
                                    const nextPrimary = nextCats[0] || cat;
                                    const prevDefault =
                                      CATEGORY_IMAGE_DEFAULTS[
                                        prev.fruitCategory
                                      ];
                                    const shouldAutoSwap =
                                      !editingId &&
                                      nextPrimary !== prev.fruitCategory &&
                                      (!prev.imageUrl ||
                                        prev.imageUrl === prevDefault);
                                    return {
                                      ...prev,
                                      fruitCategory: nextPrimary,
                                      fruitCategories: nextCats,
                                      imageUrl: shouldAutoSwap
                                        ? CATEGORY_IMAGE_DEFAULTS[
                                            nextPrimary
                                          ] || prev.imageUrl
                                        : prev.imageUrl,
                                    };
                                  });
                                }}
                                className="rounded-[2px] border-[#9CA3AF] text-[#3C8DBC]"
                              />
                              <span className="truncate">{cat}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Ngày đăng */}
                <div>
                  <label
                    htmlFor="prod-published-at"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Publish Date:' : 'Ngày đăng:'}
                  </label>
                  <div className="flex items-stretch border border-[#D2D6DE] rounded-[2px] overflow-hidden bg-white">
                    <span className="inline-flex items-center justify-center px-2.5 bg-[#F4F4F4] border-r border-[#D2D6DE] text-[#555555]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <input
                      id="prod-published-at"
                      type="datetime-local"
                      value={form.publishedAt}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          publishedAt: e.target.value,
                        }))
                      }
                      className="flex-1 px-2.5 py-1.5 text-xs text-[#1F2937] focus:outline-none tabular-nums"
                    />
                  </div>
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Choose publish date'
                        : 'Chọn ngày xuất bản'
                    }
                  />
                </div>

                {/* Hình đại diện */}
                <div>
                  <div className="relative w-full aspect-[16/7] bg-[#EDEDED] border border-[#E5E7EB] flex items-center justify-center overflow-hidden">
                    {form.imageUrl && form.imageUrl !== 'botanical:default' ? (
                      <div className="h-full aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
                        <ProductVisual
                          imageUrl={form.imageUrl}
                          alt={form.imageAlt || form.name || 'Sản phẩm'}
                        />
                      </div>
                    ) : (
                      <label className="text-xs text-[#6B7280] flex flex-col items-center gap-1 cursor-pointer p-4">
                        <Upload className="w-5 h-5" aria-hidden="true" />
                        <span>
                          {lang === 'en'
                            ? 'Click to upload photo'
                            : 'Bấm để tải ảnh đại diện'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                          onChange={handleImageFile}
                          className="sr-only"
                        />
                      </label>
                    )}
                    {form.imageUrl && form.imageUrl !== 'botanical:default' && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({...prev, imageUrl: ''}))
                        }
                        title={lang === 'en' ? 'Remove image' : 'Xóa ảnh đại diện'}
                        className="absolute top-1 right-1 w-5 h-5 bg-[#DD4B39] hover:bg-[#C9302C] text-white flex items-center justify-center text-xs font-bold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#333333] bg-[#F4F4F4] hover:bg-[#E7E7E7] border border-[#D2D6DE] rounded-[2px] whitespace-nowrap shrink-0 cursor-pointer">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {lang === 'en' ? 'Upload' : 'Tải ảnh'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                        onChange={handleImageFile}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={
                        form.imageUrl.startsWith('data:') ? '' : form.imageUrl
                      }
                      onChange={(e) =>
                        setForm((prev) => ({...prev, imageUrl: e.target.value}))
                      }
                      placeholder={
                        lang === 'en'
                          ? 'Or paste image URL...'
                          : 'Hoặc dán URL ảnh...'
                      }
                      className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-white border border-[#D2D6DE] rounded-[2px]"
                    />
                  </div>
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Main thumbnail. Recommended size: 600 x 400px'
                        : 'Hình đại diện. Kích thước: 600 x 400px'
                    }
                  />
                </div>

                {/* Ảnh kèm theo */}
                <div className="space-y-2">
                  <div className="text-[13px] font-semibold text-[#333333]">
                    {lang === 'en' ? 'Gallery Images:' : 'Ảnh kèm theo:'}
                  </div>

                  {form.galleryImages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.galleryImages.map((img, idx) => (
                        <div
                          key={`${img.slice(0, 24)}-${idx}`}
                          className="relative w-16 h-16 border border-[#D2D6DE] bg-white overflow-hidden"
                        >
                          <ProductVisual
                            imageUrl={img}
                            alt={form.imageAlt || `Gallery ${idx + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(img)}
                            title={
                              lang === 'en'
                                ? 'Set as main photo'
                                : 'Đặt làm ảnh đại diện'
                            }
                            className="absolute bottom-0.5 left-0.5 w-4 h-4 bg-[#00A65A]/90 text-white flex items-center justify-center cursor-pointer"
                          >
                            <Star className="w-2.5 h-2.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            title={lang === 'en' ? 'Remove photo' : 'Xóa ảnh'}
                            className="absolute top-0 right-0 w-4 h-4 bg-[#DD4B39] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Alt ảnh */}
                  <div>
                    <input
                      type="text"
                      maxLength={200}
                      value={form.imageAlt}
                      onChange={(e) =>
                        setForm((prev) => ({...prev, imageAlt: e.target.value}))
                      }
                      placeholder={lang === 'en' ? 'Image alt text' : 'Alt ảnh'}
                      className="w-full max-w-[180px] px-2 py-1 text-xs bg-white border border-[#9CA3AF] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                    />
                  </div>

                  {/* Green square + tile */}
                  <div className="flex items-start gap-2.5">
                    {form.galleryImages.length < 6 && (
                      <label
                        title={
                          lang === 'en'
                            ? 'Upload gallery image'
                            : 'Tải thêm ảnh kèm theo'
                        }
                        className="w-24 h-24 bg-[#84E06B] hover:bg-[#70D157] text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                      >
                        <span className="w-6 h-6 rounded-full bg-white text-[#84E06B] flex items-center justify-center">
                          <Plus className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                          onChange={handleAddGalleryFile}
                          className="sr-only"
                        />
                      </label>
                    )}

                    {form.galleryImages.length < 6 && (
                      <div className="flex-1 min-w-0 space-y-1.5 pt-1">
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
                              ? 'Paste gallery URL...'
                              : 'Hoặc dán URL ảnh...'
                          }
                          className="w-full px-2 py-1 text-[11px] bg-white border border-[#D2D6DE] rounded-[2px]"
                        />
                        <button
                          type="button"
                          onClick={handleAddGalleryUrl}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#374151] bg-[#F4F4F4] hover:bg-[#E7E7E7] border border-[#D2D6DE] rounded-[2px] cursor-pointer"
                        >
                          <Link2 className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {lang === 'en'
                              ? `Add URL (${form.galleryImages.length}/6)`
                              : `Thêm URL (${form.galleryImages.length}/6)`}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Select gallery images. Recommended size: 600 x 400px'
                        : 'Chọn ảnh kèm theo. Kích thước: 600 x 400px'
                    }
                  />
                </div>

                {/* Trạng thái */}
                <div>
                  <label
                    htmlFor="prod-status-select"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Status' : 'Trạng thái'}
                  </label>
                  <select
                    id="prod-status-select"
                    value={form.isVisible ? 'visible' : 'hidden'}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isVisible: e.target.value === 'visible',
                      }))
                    }
                    className="w-full px-2.5 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  >
                    <option value="visible">
                      {lang === 'en' ? 'Visible' : 'Hiển thị'}
                    </option>
                    <option value="hidden">
                      {lang === 'en' ? 'Hidden' : 'Đang ẩn'}
                    </option>
                  </select>
                </div>

                {/* Featured & Stock */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F2F5]">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#374151] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="rounded-[2px] border-[#9CA3AF] text-[#00A65A]"
                    />
                    <span>
                      {lang === 'en' ? 'Featured' : 'Sản phẩm nổi bật'}
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="prod-stock-qty"
                      className="text-xs text-[#4B5563]"
                    >
                      {lang === 'en' ? 'Stock:' : 'Tồn kho:'}
                    </label>
                    <input
                      id="prod-stock-qty"
                      type="number"
                      min={0}
                      step={1}
                      value={form.stockQuantity}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          stockQuantity: e.target.value,
                        }))
                      }
                      placeholder="—"
                      className="w-20 px-2 py-1 text-xs bg-white border border-[#D2D6DE] rounded-[2px] tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SEO Card */}
            <div className="bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
              <div className="px-4 py-2.5 border-b border-[#E5E9ED] flex items-center justify-between gap-3">
                <h3 className="text-[16px] font-normal text-[#333333]">SEO</h3>
                <button
                  type="button"
                  onClick={handleGenerateSeo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#F39C12] hover:bg-[#E08E0B] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{lang === 'en' ? 'Generate SEO' : 'Tạo Seo'}</span>
                </button>
              </div>

              <div className="p-4 space-y-3.5">
                <div className="relative w-full aspect-[16/7] bg-[#EDEDED] border border-[#E5E7EB] flex items-center justify-center overflow-hidden">
                  {form.imageUrl && form.imageUrl !== 'botanical:default' ? (
                    <div className="h-full aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
                      <ProductVisual
                        imageUrl={form.imageUrl}
                        alt={form.imageAlt || form.seoTitle || form.name || 'SEO'}
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-[#6B7280]">
                      {lang === 'en' ? 'No preview image' : 'Chưa có hình xem trước'}
                    </span>
                  )}
                  {form.imageUrl && form.imageUrl !== 'botanical:default' && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({...prev, imageUrl: ''}))
                      }
                      title={lang === 'en' ? 'Remove image' : 'Xóa ảnh'}
                      className="absolute top-1 right-1 w-5 h-5 bg-[#DD4B39] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prod-seo-title"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Title' : 'Tiêu đề'}
                  </label>
                  <input
                    id="prod-seo-title"
                    type="text"
                    maxLength={120}
                    value={form.seoTitle}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, seoTitle: e.target.value}))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={`Nội dung thẻ meta Title (${form.seoTitle.length}/70 ký tự)`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-seo-desc"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Description' : 'Mô tả'}
                  </label>
                  <textarea
                    id="prod-seo-desc"
                    rows={3}
                    maxLength={240}
                    value={form.seoDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        seoDescription: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={`Nội dung thẻ meta Description (${form.seoDescription.length}/160 ký tự)`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-seo-keywords"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Keywords' : 'Từ khóa'}
                  </label>
                  <textarea
                    id="prod-seo-keywords"
                    rows={2}
                    maxLength={300}
                    value={form.seoKeywords}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        seoKeywords: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Meta keyword tag content'
                        : 'Nội dung thẻ meta Keyword'
                    }
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Buttons */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={saving || translating}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#DD4B39] hover:bg-[#C9302C] disabled:opacity-60 rounded-[3px] whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save & Exit'
                      : 'Lưu & thoát'}
                </span>
              </button>
              <button
                type="submit"
                disabled={saving || translating}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] disabled:opacity-60 rounded-[3px] whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? translating
                      ? lang === 'en'
                        ? 'Translating...'
                        : 'Đang dịch...'
                      : lang === 'en'
                        ? 'Saving...'
                        : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save'
                      : 'Lưu lại'}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* Live Preview Modal ("Xem") */}
        {showPreviewModal && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowPreviewModal(false);
            }}
          >
            <div className="bg-white rounded-lg border border-[#D2D6DE] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
              <div className="sticky top-0 bg-white border-b border-[#E5E9ED] px-5 py-3 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#1F2937]">
                  {lang === 'en'
                    ? 'Product Preview'
                    : 'Xem trước sản phẩm'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <div className="space-y-2">
                    <div className="aspect-[4/3] bg-[#F7F8F4] border border-[#E5E7EB] overflow-hidden rounded">
                      <ProductVisual
                        imageUrl={form.imageUrl}
                        alt={form.imageAlt || form.name || 'Preview'}
                      />
                    </div>
                    {form.galleryImages.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {form.galleryImages.map((img, i) => (
                          <div
                            key={`${img.slice(0, 16)}-${i}`}
                            className="w-14 h-12 shrink-0 border border-[#E5E7EB] rounded overflow-hidden"
                          >
                            <ProductVisual imageUrl={img} alt={`Thumb ${i + 1}`} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    <div className="text-xs text-[#6B7280]">
                      /{form.slug || slugifyUrl(form.name || 'san-pham')}
                    </div>
                    <h3 className="text-xl font-bold text-[#1A261B]">
                      {activeNameVal || (lang === 'en' ? '(No name)' : '(Chưa nhập tên)')}
                    </h3>
                    {form.sku && (
                      <div className="text-xs text-[#4B5563] font-mono">
                        Code: {form.sku}
                      </div>
                    )}
                    <div className="text-sm font-semibold text-[#315C32] tabular-nums">
                      {Number(form.priceVnd) > 0
                        ? formatVnd(Number(form.priceVnd))
                        : lang === 'en'
                          ? 'Contact for quote'
                          : 'Liên hệ'}
                      {Number(form.originalPriceVnd) > 0 && (
                        <span className="ml-2 text-xs text-[#9CA3AF] line-through font-normal">
                          {formatVnd(Number(form.originalPriceVnd))}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#465548] leading-relaxed whitespace-pre-wrap">
                      {activeShortVal || (lang === 'en' ? 'No short description yet.' : 'Chưa có mô tả ngắn.')}
                    </p>
                  </div>
                </div>

                {activeFullVal.trim() && (
                  <div className="pt-4 border-t border-[#E5E9ED]">
                    <h5 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en' ? 'Content' : 'Nội dung'}
                    </h5>
                    <p className="text-sm text-[#465548] leading-relaxed whitespace-pre-wrap">
                      {activeFullVal}
                    </p>
                  </div>
                )}

                {activeInstructionsVal.trim() && (
                  <div className="pt-4 border-t border-[#E5E9ED]">
                    <h5 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en' ? 'Instructions' : 'Hướng dẫn'}
                    </h5>
                    <p className="text-sm text-[#465548] leading-relaxed whitespace-pre-wrap">
                      {activeInstructionsVal}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-[#E5E9ED]">
                  <h5 className="text-xs font-semibold text-[#6B7280] mb-1.5">
                    {lang === 'en' ? 'Google SEO Preview' : 'Xem trước thẻ SEO'}
                  </h5>
                  <div className="p-3 rounded bg-[#F9FAFB] border border-[#E5E7EB] space-y-0.5">
                    <div className="text-sm font-medium text-[#1A0DAB] truncate">
                      {form.seoTitle || activeNameVal || 'Lê Trung Thiên'}
                    </div>
                    <div className="text-xs text-[#006621] truncate">
                      letrungthien.com/san-pham/{form.slug || slugifyUrl(form.name || 'san-pham')}
                    </div>
                    <div className="text-xs text-[#545454] line-clamp-2">
                      {form.seoDescription ||
                        stripFormattingPreview(activeShortVal) ||
                        'Trái cây sấy dẻo chất lượng xuất khẩu.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Product Catalog Table View ---
  return (
    <div className="space-y-6" data-direct-edit-ui="true">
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
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>
            {lang === 'en' ? 'Add New Product' : 'Thêm sản phẩm mới'}
          </span>
        </button>
      </div>

      {error && (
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
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="font-semibold text-[#1A261B] hover:text-[#008D4C] truncate max-w-[280px] block text-left cursor-pointer"
                        >
                          {p.name}
                        </button>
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
                        .map((id) =>
                          getProductLineLabel(id, lang, true, localCustomLines),
                        )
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
                          className="p-2 text-[#475548] hover:text-[#008D4C] hover:bg-[#ECFDF5] rounded-lg cursor-pointer"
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
    </div>
  );
}
