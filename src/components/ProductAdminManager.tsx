import {
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Link2,
  Loader2,
  Pencil,
  Plus,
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
  siteContent,
  currentUser,
}: ProductAdminManagerProps) {
  const {lang} = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLangTab, setFormLangTab] = useState<'vi' | 'en'>('vi');
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [initialForm, setInitialForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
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
        productLines: Array.from(new Set([...prev.productLines, slug])).slice(0, 20),
      }));
      setNewGroupVi('');
      setNewGroupShortVi('');
      setNewGroupEn('');
      setNewGroupDescVi('');
      setShowNewGroupForm(false);
      setGroupMsg(
        lang === 'en'
          ? `Created group "${newGroup.shortLabelEn}" and selected it.`
          : `Đã tạo nhóm "${newGroup.shortLabelVi}" và tự động chọn cho sản phẩm này.`,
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
        lang === 'en' ? 'Custom group removed.' : 'Đã xóa nhóm sản phẩm tùy chỉnh.',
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
    setInitialForm(EMPTY_PRODUCT);
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setError('');
    setTranslateNotice(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    const nextForm: ProductFormState = {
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
    };
    setEditingId(p.id);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFormLangTab('vi');
    setGalleryUrlInput('');
    setError('');
    setTranslateNotice(null);
    setModalOpen(true);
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
    setTranslateNotice(null);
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

      // Build list of fields that need automatic Vietnamese -> English translation:
      // - empty English field when Vietnamese has content, OR
      // - Vietnamese field changed during this edit while English was not manually edited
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

      const payload = {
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
        priceVnd: form.priceVnd.trim() === '' ? null : Number(form.priceVnd),
        priceUnit: form.priceUnit,
        priceUnitEn,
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
                <div className="p-3.5 rounded-xl bg-[#F7F9F3] border border-[#DDE5D2] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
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
                            ? 'Auto-assigned if empty'
                            : 'Tự xếp theo tên/hương vị nếu để trống'}
                      </span>
                    </div>
                    {siteContent && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewGroupForm((v) => !v);
                          setGroupError('');
                          setGroupMsg('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-white hover:bg-[#E9F2DA] border border-[#BFD2A5] rounded-lg cursor-pointer"
                      >
                        {showNewGroupForm ? (
                          <>
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{lang === 'en' ? 'Close' : 'Đóng'}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'en' ? 'Add Group' : 'Tạo nhóm mới'}
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {groupError && (
                    <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                      {groupError}
                    </div>
                  )}
                  {groupMsg && (
                    <div className="px-3 py-2 rounded-lg bg-[#F2F7EA] border border-[#CFE0B8] text-xs font-medium text-[#315C32]">
                      {groupMsg}
                    </div>
                  )}

                  {showNewGroupForm && (
                    <div className="p-3 rounded-lg bg-white border border-[#CFE0B8] space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                            {lang === 'en'
                              ? 'Group Name (VI) *'
                              : 'Tên nhóm (Tiếng Việt) *'}
                          </label>
                          <input
                            type="text"
                            value={newGroupVi}
                            onChange={(e) => setNewGroupVi(e.target.value)}
                            placeholder="VD: Trái cây sấy thăng hoa"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                            {lang === 'en'
                              ? 'Short Label (optional)'
                              : 'Nhãn ngắn hiển thị (tùy chọn)'}
                          </label>
                          <input
                            type="text"
                            value={newGroupShortVi}
                            onChange={(e) => setNewGroupShortVi(e.target.value)}
                            placeholder="VD: Sấy thăng hoa"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                            Group Name (English, optional)
                          </label>
                          <input
                            type="text"
                            value={newGroupEn}
                            onChange={(e) => setNewGroupEn(e.target.value)}
                            placeholder="VD: Freeze-Dried Fruits"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                            {lang === 'en'
                              ? 'Short Description (optional)'
                              : 'Mô tả ngắn (tùy chọn)'}
                          </label>
                          <input
                            type="text"
                            value={newGroupDescVi}
                            onChange={(e) => setNewGroupDescVi(e.target.value)}
                            placeholder="Mô tả ngắn gọn về nhóm sản phẩm..."
                            className="w-full px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-[#647366]">
                          Slug:{' '}
                          <code className="font-mono text-[#315C32]">
                            {newGroupVi.trim()
                              ? slugifyProductLineId(newGroupVi)
                              : '...'}
                          </code>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewGroupForm(false);
                              setGroupError('');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                          >
                            {lang === 'en' ? 'Cancel' : 'Hủy'}
                          </button>
                          <button
                            type="button"
                            disabled={groupSaving}
                            onClick={handleCreateCustomGroup}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-50 rounded-lg cursor-pointer"
                          >
                            {groupSaving
                              ? lang === 'en'
                                ? 'Saving...'
                                : 'Đang lưu...'
                              : lang === 'en'
                                ? 'Save New Group'
                                : 'Lưu nhóm mới'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {allProductLineIds.map((lineId) => {
                      const checked = form.productLines.includes(lineId);
                      const isCustom = !isBuiltinProductLineId(lineId);
                      const isConfirming = confirmDeleteGroupId === lineId;
                      return (
                        <div
                          key={lineId}
                          className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                            checked
                              ? 'bg-[#E9F2DA] border-[#7FB23B] text-[#1F3F20] font-semibold'
                              : 'bg-white border-[#D8DFCE] text-[#415042] hover:border-[#A8BC90]'
                          }`}
                        >
                          <label className="inline-flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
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
                              className="rounded border-[#CFE0B8] text-[#315C32] shrink-0"
                            />
                            <span className="truncate">
                              {getProductLineLabel(
                                lineId,
                                lang,
                                true,
                                localCustomLines,
                              )}
                            </span>
                          </label>
                          {isCustom && siteContent && (
                            isConfirming ? (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  disabled={groupSaving}
                                  onClick={() => handleDeleteCustomGroup(lineId)}
                                  className="px-1.5 py-0.5 text-[10px] font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                                >
                                  {lang === 'en' ? 'Yes' : 'Xóa'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteGroupId(null)}
                                  className="px-1 py-0.5 text-[10px] text-[#475548] bg-[#EEF0EA] rounded cursor-pointer"
                                >
                                  ×
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteGroupId(lineId)}
                                aria-label={
                                  lang === 'en'
                                    ? 'Delete custom group'
                                    : 'Xóa nhóm tùy chỉnh'
                                }
                                className="p-0.5 text-[#9CA3AF] hover:text-[#DC2626] shrink-0 cursor-pointer"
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
              <div className="space-y-2.5 border-b border-[#E5E8E0] pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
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
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={translating || saving}
                      onClick={handleTranslateToEnglish}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] disabled:opacity-50 border border-[#CFE0B8] rounded-lg cursor-pointer"
                    >
                      {translating ? (
                        <Loader2
                          className="w-3.5 h-3.5 animate-spin"
                          aria-hidden="true"
                        />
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
                </div>
                <p className="text-[11px] text-[#647366]">
                  {lang === 'en'
                    ? 'Saving automatically translates new or edited Vietnamese fields to English (manual English edits are preserved).'
                    : 'Khi bấm Lưu, các mục tiếng Việt mới thêm hoặc vừa sửa sẽ tự động dịch sang tiếng Anh để hiển thị trên website (không ghi đè phần tiếng Anh bạn tự chỉnh sửa).'}
                </p>
                {translateNotice && (
                  <div
                    className={`px-3 py-2 rounded-lg text-xs border ${
                      translateNotice.type === 'success'
                        ? 'bg-[#F2F7EA] border-[#CFE0B8] text-[#315C32]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    {translateNotice.text}
                  </div>
                )}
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
                  disabled={saving || translating}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {saving
                    ? translating
                      ? lang === 'en'
                        ? 'Translating & saving...'
                        : 'Đang dịch & lưu...'
                      : lang === 'en'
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
