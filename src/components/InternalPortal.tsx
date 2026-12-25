import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import {
  ArrowLeft,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Shield,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {DEFAULT_SITE_CONTENT} from '../data/seedData';
import {useLanguage} from '../i18n';
import {
  changeServerAdminPassword,
  fetchServerAuthStatus,
  loginWithServerCredentials,
  setupInitialServerAdmin,
  type ServerAuthStatus,
} from '../services/adminSession';
import {
  CMS_UPDATED_EVENT,
  mergeNewsWithOverrides,
  readLocalCmsOverrides,
  type CmsOverridesState,
} from '../services/cmsSync';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  emailToKey,
  googleProvider,
  toAccountAuthEmail,
} from '../firebase';
import {
  ALL_PORTAL_MODULES,
  createInternalAccount,
  grantAuthorizedEmail,
  normalizeAllowedTabs,
  removeAuthorizedEmail,
  removeAuthorizedUser,
  saveCompanyInfo,
  savePrimaryAdminConfig,
  subscribeAdminNews,
  subscribeAuthorizedEmails,
  subscribeAuthorizedUsers,
  subscribeInquiries,
  subscribePrimaryAdminConfig,
  subscribeProcurementFruits,
  subscribeSuppliers,
  updateAuthorizedEmailPermissions,
  updateAuthorizedUserPermissions,
  updateInquiryStatus,
  userCanAccessModule,
} from '../services/firestoreStore';
import type {
  AuthorizedEmailEntry,
  CompanyInfo,
  ContactInquiry,
  InquiryStatus,
  NewsArticle,
  PortalModule,
  PrimaryAdminConfig,
  ProcurementFruit,
  Product,
  PublicUser,
  SiteContent,
  Supplier,
  UserRole,
} from '../types';
import {CostCalculatorManager} from './CostCalculatorManager';
import {FirestoreRulesModal} from './FirestoreRulesModal';
import {NewsAdminManager} from './NewsAdminManager';
import {ProcurementManager} from './ProcurementManager';
import {ProductAdminManager} from './ProductAdminManager';
import {SalesQuoteManager} from './SalesQuoteManager';
import {SiteContentAdminManager} from './SiteContentAdminManager';
import {SupplierManager} from './SupplierManager';

type AdminPortalTab =
  | 'products'
  | 'news'
  | 'siteContent'
  | 'suppliers'
  | 'procurement'
  | 'costing'
  | 'sales'
  | 'inquiries'
  | 'accounts'
  | 'settings';

interface InternalPortalProps {
  initialTab?: AdminPortalTab;
  authLoading: boolean;
  currentUser: PublicUser | null;
  unauthorizedEmail: string | null;
  products: Product[];
  company: CompanyInfo;
  siteContent?: SiteContent;
  onLogout: () => Promise<void>;
  onServerAuthSuccess?: (user: PublicUser) => void;
  onBackToWebsite?: () => void;
}

const INQUIRY_STATUSES: InquiryStatus[] = [
  'Mới tiếp nhận',
  'Đang tư vấn',
  'Đã phản hồi',
];

const PORTAL_MODULE_OPTIONS: Array<{
  id: PortalModule;
  label: string;
  shortLabel: string;
}> = [
  {
    id: 'products',
    label: 'Quản lý Sản phẩm & Giá nội bộ',
    shortLabel: 'Sản phẩm & Giá',
  },
  {
    id: 'news',
    label: 'Quản lý Tin tức & Sự kiện',
    shortLabel: 'Tin tức',
  },
  {
    id: 'suppliers',
    label: 'Nguồn cung ứng trái cây tươi',
    shortLabel: 'Nguồn cung ứng',
  },
  {
    id: 'procurement',
    label: 'Thu mua trái cây & Giá thu mua',
    shortLabel: 'Thu mua',
  },
  {
    id: 'costing',
    label: 'Tính giá thành & Định giá',
    shortLabel: 'Tính giá thành',
  },
  {
    id: 'sales',
    label: 'Sales (Báo giá & Lợi nhuận)',
    shortLabel: 'Sales',
  },
  {
    id: 'inquiries',
    label: 'Yêu cầu báo giá khách hàng',
    shortLabel: 'Yêu cầu báo giá',
  },
];

function toggleModuleSelection(
  current: PortalModule[],
  mod: PortalModule,
): PortalModule[] {
  if (current.includes(mod)) {
    return current.filter((item) => item !== mod);
  }
  return [...current, mod];
}

function formatModulesSummary(
  role: UserRole,
  allowedTabs?: PortalModule[],
): string {
  if (role === 'admin') {
    return 'Xem toàn bộ mục nội bộ + Quản lý tài khoản';
  }
  const normalized = normalizeAllowedTabs(allowedTabs, role);
  return PORTAL_MODULE_OPTIONS.filter((opt) => normalized.includes(opt.id))
    .map((opt) => opt.shortLabel)
    .join(', ');
}

function extractAuthErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    return String((err as {code?: unknown}).code || '');
  }
  return '';
}

export function InternalPortal({
  initialTab = 'products',
  authLoading,
  currentUser,
  unauthorizedEmail,
  products,
  company,
  siteContent,
  onLogout,
  onServerAuthSuccess,
  onBackToWebsite,
}: InternalPortalProps) {
  const {lang} = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminPortalTab>(initialTab);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [serverAuthStatus, setServerAuthStatus] =
    useState<ServerAuthStatus | null>(null);
  const [setupUsername, setSetupUsername] = useState('admin');
  const [setupDisplayName, setSetupDisplayName] = useState(
    'Quản trị viên Lê Trung Thiên',
  );
  const [setupPassword, setSetupPassword] = useState('');
  const [settingUpAdmin, setSettingUpAdmin] = useState(false);

  // Protected Workspace Data (Live Firestore Subscriptions)
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsRulesPending, setNewsRulesPending] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [suppliersLoading, setSuppliersLoading] = useState(true);
  const [procurementFruits, setProcurementFruits] = useState<
    ProcurementFruit[]
  >([]);
  const [procurementLoading, setProcurementLoading] = useState(true);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [emailUsers, setEmailUsers] = useState<AuthorizedEmailEntry[]>([]);
  const [primaryAdminConfig, setPrimaryAdminConfig] =
    useState<PrimaryAdminConfig | null>(null);

  // Edit / Replace Primary Admin state
  const [editingPrimaryAdmin, setEditingPrimaryAdmin] = useState(false);
  const [primaryEmailInput, setPrimaryEmailInput] = useState('');
  const [primaryNameInput, setPrimaryNameInput] = useState('');
  const [primaryRevokeOriginal, setPrimaryRevokeOriginal] = useState(true);
  const [primarySaving, setPrimarySaving] = useState(false);
  const [primaryErr, setPrimaryErr] = useState('');
  const [primaryMsg, setPrimaryMsg] = useState('');

  // Company Settings Form
  const [companyForm, setCompanyForm] = useState<CompanyInfo>(company);
  const [companySavedMsg, setCompanySavedMsg] = useState('');

  // Server Admin Password Reset / Sync (Settings tab)
  const [syncAdminUsername, setSyncAdminUsername] = useState('admin');
  const [syncAdminPassword, setSyncAdminPassword] = useState('');
  const [syncAdminPasswordConfirm, setSyncAdminPasswordConfirm] = useState('');
  const [syncingAdminPassword, setSyncingAdminPassword] = useState(false);
  const [syncAdminPasswordMsg, setSyncAdminPasswordMsg] = useState('');
  const [syncAdminPasswordErr, setSyncAdminPasswordErr] = useState('');

  // Add Account Modal State
  const [addAccountModalOpen, setAddAccountModalOpen] = useState(false);
  const [addAccountMethod, setAddAccountMethod] = useState<'gmail' | 'password'>(
    'gmail',
  );
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [cmsOverrides, setCmsOverrides] = useState<CmsOverridesState>(() =>
    readLocalCmsOverrides(),
  );

  useEffect(() => {
    const handleCmsUpdate = (e: Event) => {
      const detail = (e as CustomEvent<CmsOverridesState>).detail;
      setCmsOverrides(detail || readLocalCmsOverrides());
    };
    window.addEventListener(CMS_UPDATED_EVENT, handleCmsUpdate);
    return () => window.removeEventListener(CMS_UPDATED_EVENT, handleCmsUpdate);
  }, []);

  const effectiveNewsArticles = useMemo(
    () =>
      mergeNewsWithOverrides(newsArticles, !newsRulesPending, cmsOverrides),
    [newsArticles, newsRulesPending, cmsOverrides],
  );

  // Grant Gmail Access Form (works immediately with Google Sign-In)
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('staff');
  const [inviteAllowedTabs, setInviteAllowedTabs] =
    useState<PortalModule[]>(ALL_PORTAL_MODULES);
  const [grantingEmail, setGrantingEmail] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');
  const [inviteErr, setInviteErr] = useState('');

  // Inline permission editing state
  const [editingEmailEntry, setEditingEmailEntry] = useState<{
    emailKey: string;
    originalEmail: string;
    email: string;
    displayName: string;
    role: UserRole;
    allowedTabs: PortalModule[];
  } | null>(null);
  const [editingUserEntry, setEditingUserEntry] = useState<{
    uid: string;
    displayName: string;
    role: UserRole;
    allowedTabs: PortalModule[];
  } | null>(null);

  // Create Username + Password Account Form
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('staff');
  const [newAllowedTabs, setNewAllowedTabs] =
    useState<PortalModule[]>(ALL_PORTAL_MODULES);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userMsg, setUserMsg] = useState('');
  const [userErr, setUserErr] = useState('');

  const canProducts = userCanAccessModule(currentUser, 'products');
  const canNews = userCanAccessModule(currentUser, 'news');
  const canSuppliers = userCanAccessModule(currentUser, 'suppliers');
  const canProcurement = userCanAccessModule(currentUser, 'procurement');
  const canCosting = userCanAccessModule(currentUser, 'costing');
  const canSales = userCanAccessModule(currentUser, 'sales');
  const canInquiries = userCanAccessModule(currentUser, 'inquiries');

  const openAddAccountModal = (
    method: 'gmail' | 'password' = 'gmail',
    defaultRole: UserRole = 'staff',
  ) => {
    setActiveTab('accounts');
    setAddAccountMethod(method);
    setInviteRole(defaultRole);
    setNewRole(defaultRole);
    setInviteErr('');
    setUserErr('');
    setAddAccountModalOpen(true);
  };

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!addAccountModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddAccountModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addAccountModalOpen]);

  useEffect(() => {
    if (!currentUser) return;
    const isAllowed =
      (activeTab === 'products' && canProducts) ||
      (activeTab === 'news' && canNews) ||
      (activeTab === 'suppliers' && canSuppliers) ||
      (activeTab === 'procurement' && canProcurement) ||
      (activeTab === 'costing' && canCosting) ||
      (activeTab === 'sales' && canSales) ||
      (activeTab === 'inquiries' && canInquiries) ||
      ((activeTab === 'siteContent' ||
        activeTab === 'accounts' ||
        activeTab === 'settings') &&
        currentUser.role === 'admin');
    if (!isAllowed) {
      if (canProducts) setActiveTab('products');
      else if (canNews) setActiveTab('news');
      else if (canSuppliers) setActiveTab('suppliers');
      else if (canProcurement) setActiveTab('procurement');
      else if (canCosting) setActiveTab('costing');
      else if (canSales) setActiveTab('sales');
      else if (canInquiries) setActiveTab('inquiries');
      else if (currentUser.role === 'admin') setActiveTab('accounts');
    }
  }, [
    activeTab,
    canCosting,
    canInquiries,
    canNews,
    canProcurement,
    canProducts,
    canSales,
    canSuppliers,
    currentUser,
  ]);

  useEffect(() => {
    setCompanyForm(company);
  }, [company]);

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') return;
    let cancelled = false;
    fetchServerAuthStatus()
      .then((status) => {
        if (!cancelled) {
          setServerAuthStatus(status);
          if (status.adminUsernameHint) {
            setSyncAdminUsername(status.adminUsernameHint);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || !auth.currentUser) {
      setNewsArticles([]);
      setNewsRulesPending(false);
      setSuppliers([]);
      setSuppliersLoading(false);
      setProcurementFruits([]);
      setProcurementLoading(false);
      setInquiries([]);
      setUsers([]);
      setEmailUsers([]);
      setPrimaryAdminConfig(null);
      return;
    }

    let unsubNews = () => {};
    if (canNews) {
      unsubNews = subscribeAdminNews((list, pending) => {
        setNewsArticles(list);
        setNewsRulesPending(Boolean(pending));
      });
    } else {
      setNewsArticles([]);
      setNewsRulesPending(false);
    }

    let unsubSuppliers = () => {};
    if (canSuppliers || canCosting) {
      setSuppliersLoading(true);
      unsubSuppliers = subscribeSuppliers((list) => {
        setSuppliers(list);
        setSuppliersLoading(false);
      });
    } else {
      setSuppliers([]);
      setSuppliersLoading(false);
    }

    let unsubProcurement = () => {};
    if (canProcurement || canCosting) {
      setProcurementLoading(true);
      unsubProcurement = subscribeProcurementFruits((list) => {
        setProcurementFruits(list);
        setProcurementLoading(false);
      });
    } else {
      setProcurementFruits([]);
      setProcurementLoading(false);
    }

    let unsubInquiries = () => {};
    if (canInquiries) {
      unsubInquiries = subscribeInquiries((list) => {
        setInquiries(list);
      });
    } else {
      setInquiries([]);
    }

    let unsubUsers = () => {};
    let unsubEmails = () => {};
    let unsubPrimaryAdmin = () => {};
    if (currentUser.role === 'admin') {
      unsubUsers = subscribeAuthorizedUsers((list) => {
        setUsers(list);
      });
      unsubEmails = subscribeAuthorizedEmails((list) => {
        setEmailUsers(list);
      });
      unsubPrimaryAdmin = subscribePrimaryAdminConfig((cfg) => {
        setPrimaryAdminConfig(cfg);
      });
    }

    return () => {
      unsubNews();
      unsubSuppliers();
      unsubProcurement();
      unsubInquiries();
      unsubUsers();
      unsubEmails();
      unsubPrimaryAdmin();
    };
  }, [
    canCosting,
    canInquiries,
    canNews,
    canProcurement,
    canSuppliers,
    currentUser,
  ]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!loginUsername.trim() || !loginPassword) {
      setAuthError('Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.');
      return;
    }
    setSigningIn(true);
    try {
      // 1) Server SESSION_SECRET login (ADMIN_PASSCODE or server-managed admin account)
      const serverUser = await loginWithServerCredentials(
        loginUsername,
        loginPassword,
      );
      setLoginPassword('');
      onServerAuthSuccess?.(serverUser);
      return;
    } catch (serverErr) {
      // 2) Fallback to Firebase Email/Password for internal staff accounts
      try {
        const authEmail = toAccountAuthEmail(loginUsername);
        await signInWithEmailAndPassword(auth, authEmail, loginPassword);
        setLoginPassword('');
        return;
      } catch (fbErr) {
        const code = extractAuthErrorCode(fbErr);
        if (code === 'auth/too-many-requests') {
          setAuthError(
            'Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.',
          );
        } else {
          setAuthError(
            serverErr instanceof Error && serverErr.message
              ? serverErr.message
              : 'Tên đăng nhập hoặc mật khẩu không chính xác.',
          );
        }
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleInitialSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!setupUsername.trim() || !setupDisplayName.trim()) {
      setAuthError('Vui lòng nhập Tên đăng nhập và Tên hiển thị.');
      return;
    }
    if (setupPassword.length < 6) {
      setAuthError('Mật khẩu quản trị phải có ít nhất 6 ký tự.');
      return;
    }
    setSettingUpAdmin(true);
    try {
      const serverUser = await setupInitialServerAdmin({
        username: setupUsername.trim(),
        displayName: setupDisplayName.trim(),
        password: setupPassword,
      });
      setSetupPassword('');
      setServerAuthStatus((prev) =>
        prev ? {...prev, needsInitialSetup: false, authenticated: true} : prev,
      );
      onServerAuthSuccess?.(serverUser);
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể khởi tạo tài khoản quản trị ban đầu.',
      );
    } finally {
      setSettingUpAdmin(false);
    }
  };

  const handleSyncAdminPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncAdminPasswordMsg('');
    setSyncAdminPasswordErr('');
    if (syncAdminPassword.length < 6) {
      setSyncAdminPasswordErr('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (syncAdminPassword !== syncAdminPasswordConfirm) {
      setSyncAdminPasswordErr('Mật khẩu xác nhận không khớp.');
      return;
    }
    setSyncingAdminPassword(true);
    try {
      const fbToken = auth.currentUser
        ? await auth.currentUser.getIdToken()
        : null;
      const result = await changeServerAdminPassword(
        {
          username: syncAdminUsername.trim() || 'admin',
          newPassword: syncAdminPassword,
        },
        fbToken,
      );
      setSyncAdminPassword('');
      setSyncAdminPasswordConfirm('');
      setSyncAdminPasswordMsg(result.message);
    } catch (err) {
      setSyncAdminPasswordErr(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể cập nhật mật khẩu quản trị.',
      );
    } finally {
      setSyncingAdminPassword(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = extractAuthErrorCode(err);
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(
          lang === 'en'
            ? 'Google sign-in window was closed before completing login.'
            : 'Cửa sổ đăng nhập Google đã bị đóng trước khi hoàn tất.',
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          lang === 'en'
            ? 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.'
            : 'Trình duyệt đã chặn cửa sổ bật lên (popup) đăng nhập Google. Vui lòng cho phép popup cho trang này và thử lại.',
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          lang === 'en'
            ? 'This domain is not yet added to Authorized Domains in Firebase Authentication.'
            : 'Tên miền hiện tại chưa được thêm vào mục Authorized domains trong Firebase Authentication.',
        );
      } else {
        setAuthError(
          lang === 'en'
            ? 'Google sign-in was cancelled or blocked by the browser. Please try again.'
            : 'Đăng nhập Google bị hủy hoặc bị trình duyệt chặn cửa sổ bật lên. Vui lòng thử lại.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    await updateInquiryStatus(id, status);
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompanySavedMsg('');
    await saveCompanyInfo(companyForm);
    setCompanySavedMsg('Đã lưu thông tin công ty lên cơ sở dữ liệu đám mây.');
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserErr('');
    setUserMsg('');
    const trimmedUser = newUsername.trim().toLowerCase();
    const isShortUsername = /^[a-z0-9._-]{3,40}$/.test(trimmedUser);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedUser);
    if (!isShortUsername && !isEmail) {
      setUserErr(
        'Tên đăng nhập từ 3–40 ký tự viết liền không dấu (vd: quanly, thumua1) hoặc địa chỉ email hợp lệ.',
      );
      return;
    }
    if (!newDisplayName.trim()) {
      setUserErr('Vui lòng nhập họ tên hiển thị.');
      return;
    }
    if (newPassword.length < 6) {
      setUserErr('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (newRole === 'staff' && newAllowedTabs.length === 0) {
      setUserErr('Vui lòng chọn ít nhất 1 mục mà tài khoản này được phép xem.');
      return;
    }

    setCreatingUser(true);
    try {
      const created = await createInternalAccount(
        trimmedUser,
        newPassword,
        newDisplayName,
        newRole,
        newRole === 'admin' ? ALL_PORTAL_MODULES : newAllowedTabs,
      );
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
      setNewAllowedTabs(ALL_PORTAL_MODULES);
      setAddAccountModalOpen(false);
      setUserMsg(
        `Đã tạo tài khoản "${created.username}". Người dùng chỉ cần nhập tài khoản và mật khẩu này để vào cổng nội bộ từ bất kỳ thiết bị nào.`,
      );
    } catch (err) {
      const code = extractAuthErrorCode(err);
      if (code === 'auth/operation-not-allowed') {
        setUserErr(
          'Chức năng tạo tài khoản mật khẩu cần bật "Email/Password" trong Firebase Console (Authentication > Sign-in method). Hoặc bạn có thể dùng mục "Thêm người dùng qua Gmail" ở trên để dùng được ngay.',
        );
      } else if (code === 'auth/email-already-in-use') {
        setUserErr('Tên đăng nhập này đã tồn tại trên hệ thống.');
      } else if (code === 'auth/weak-password') {
        setUserErr('Mật khẩu quá yếu, vui lòng nhập tối thiểu 6 ký tự.');
      } else {
        setUserErr('Không thể tạo tài khoản lúc này. Vui lòng thử lại.');
      }
    } finally {
      setCreatingUser(false);
    }
  };

  const handleGrantEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteErr('');
    setInviteMsg('');
    const cleaned = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setInviteErr('Vui lòng nhập đúng định dạng địa chỉ Gmail / Email.');
      return;
    }
    if (!inviteName.trim()) {
      setInviteErr('Vui lòng nhập họ tên nhân sự.');
      return;
    }
    if (inviteRole === 'staff' && inviteAllowedTabs.length === 0) {
      setInviteErr('Vui lòng chọn ít nhất 1 mục được phép xem.');
      return;
    }
    setGrantingEmail(true);
    try {
      const granted = await grantAuthorizedEmail(
        cleaned,
        inviteName,
        inviteRole,
        inviteRole === 'admin' ? ALL_PORTAL_MODULES : inviteAllowedTabs,
      );
      setInviteEmail('');
      setInviteName('');
      setInviteAllowedTabs(ALL_PORTAL_MODULES);
      setAddAccountModalOpen(false);
      setInviteMsg(
        `Đã cấp quyền cho "${granted.email}". Người này chỉ cần mở trang web, vào Cổng nội bộ và bấm "Đăng nhập bằng Google (Gmail)" bằng đúng Gmail trên là truy cập được các mục đã chọn.`,
      );
    } catch (err) {
      setInviteErr(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể cấp quyền Gmail lúc này. Vui lòng thử lại.',
      );
    } finally {
      setGrantingEmail(false);
    }
  };

  const effectivePrimaryEmail = (
    primaryAdminConfig?.email || BOOTSTRAPPED_ADMIN_EMAIL
  )
    .trim()
    .toLowerCase();
  const effectivePrimaryName =
    primaryAdminConfig?.displayName || 'Quản trị viên chính (Lê Trung Thiên)';
  const visibleEmailUsers = emailUsers.filter(
    (entry) =>
      !(
        primaryAdminConfig &&
        entry.email.trim().toLowerCase() === effectivePrimaryEmail
      ),
  );

  const openPrimaryAdminEdit = () => {
    if (editingPrimaryAdmin) {
      setEditingPrimaryAdmin(false);
      return;
    }
    setPrimaryEmailInput(effectivePrimaryEmail);
    setPrimaryNameInput(effectivePrimaryName);
    setPrimaryRevokeOriginal(
      primaryAdminConfig ? primaryAdminConfig.revokeOriginalBootstrap : true,
    );
    setPrimaryErr('');
    setEditingPrimaryAdmin(true);
  };

  const handleSavePrimaryAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setPrimaryErr('');
    setPrimaryMsg('');
    const cleanEmail = primaryEmailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setPrimaryErr('Vui lòng nhập đúng định dạng email Google / Workspace.');
      return;
    }
    if (!primaryNameInput.trim()) {
      setPrimaryErr('Vui lòng nhập họ tên hiển thị cho Quản trị viên chính.');
      return;
    }

    setPrimarySaving(true);
    try {
      const res = await savePrimaryAdminConfig(
        {
          email: cleanEmail,
          displayName: primaryNameInput.trim(),
          revokeOriginalBootstrap: primaryRevokeOriginal,
        },
        currentUser,
      );
      setEditingPrimaryAdmin(false);
      if (res.revokedCurrentUser) {
        await onLogout();
        return;
      }
      setPrimaryMsg(
        `Đã cập nhật Quản trị viên chính thành "${res.email}" với toàn quyền quản trị hệ thống.`,
      );
    } catch (err) {
      setPrimaryErr(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể cập nhật tài khoản quản trị viên lúc này.',
      );
    } finally {
      setPrimarySaving(false);
    }
  };

  const handleSaveEmailEdit = async () => {
    if (!editingEmailEntry) return;
    setInviteErr('');
    if (!editingEmailEntry.displayName.trim()) {
      setInviteErr('Vui lòng nhập họ tên hiển thị.');
      return;
    }
    if (
      editingEmailEntry.role === 'staff' &&
      editingEmailEntry.allowedTabs.length === 0
    ) {
      setInviteErr('Vui lòng chọn ít nhất 1 mục được phép xem.');
      return;
    }
    try {
      await updateAuthorizedEmailPermissions(
        editingEmailEntry.emailKey,
        editingEmailEntry.displayName,
        editingEmailEntry.role,
        editingEmailEntry.allowedTabs,
        editingEmailEntry.email !== editingEmailEntry.originalEmail
          ? editingEmailEntry.email
          : undefined,
      );
      setEditingEmailEntry(null);
      setInviteMsg('Đã cập nhật thông tin và phân quyền tài khoản.');
    } catch (err) {
      setInviteErr(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể cập nhật tài khoản lúc này.',
      );
    }
  };

  const handleSaveUserEdit = async () => {
    if (!editingUserEntry) return;
    setUserErr('');
    if (!editingUserEntry.displayName.trim()) {
      setUserErr('Vui lòng nhập họ tên hiển thị.');
      return;
    }
    if (
      editingUserEntry.role === 'staff' &&
      editingUserEntry.allowedTabs.length === 0
    ) {
      setUserErr('Vui lòng chọn ít nhất 1 mục được phép xem.');
      return;
    }
    await updateAuthorizedUserPermissions(
      editingUserEntry.uid,
      editingUserEntry.displayName,
      editingUserEntry.role,
      editingUserEntry.allowedTabs,
    );
    setEditingUserEntry(null);
    setUserMsg('Đã cập nhật thông tin và phân quyền tài khoản.');
  };

  const handleDeleteEmailGrant = async (emailKey: string) => {
    await removeAuthorizedEmail(emailKey);
  };

  const handleDeleteUser = async (uid: string) => {
    await removeAuthorizedUser(uid);
  };

  // Auth Gate View
  if (!currentUser) {
    return (
      <div className="py-16 lg:py-24 bg-[#FAF9F5] min-h-[70vh]">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-white border border-[#E5E8E0] rounded-2xl p-8 space-y-6">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'Website Admin Portal (/admin) — Secure Sign In'
                  : 'Trang Quản Trị Website (/admin) — Đăng nhập bảo mật'}
              </h1>
              <p className="text-sm text-[#556457] leading-relaxed">
                {lang === 'en'
                  ? 'Sign in with an authorized Google account or internal credentials to add, edit, or delete products, news, and homepage visuals live.'
                  : 'Đăng nhập bằng tài khoản Google Quản trị viên hoặc tài khoản nội bộ để thêm, sửa, xóa sản phẩm, tin tức và cập nhật trực tiếp lên website chính.'}
              </p>
            </div>

            {authLoading ? (
              <div className="py-6 text-sm text-[#5E6E60]">
                {lang === 'en'
                  ? 'Checking sign-in status...'
                  : 'Đang kiểm tra trạng thái đăng nhập...'}
              </div>
            ) : unauthorizedEmail ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] space-y-1.5">
                  <div className="font-semibold">
                    {lang === 'en'
                      ? 'Account not yet authorized'
                      : 'Tài khoản chưa được cấp quyền truy cập'}
                  </div>
                  <p>
                    {lang === 'en' ? (
                      <>
                        Account <span className="font-mono">{unauthorizedEmail}</span>{' '}
                        is not on the internal staff whitelist. Please sign out to
                        use an authorized Administrator or staff account.
                      </>
                    ) : (
                      <>
                        Tài khoản <span className="font-mono">{unauthorizedEmail}</span>{' '}
                        chưa được cấp quyền truy cập cổng nội bộ. Vui lòng đăng xuất
                        để đăng nhập bằng tài khoản Quản trị viên hoặc nhân sự đã
                        được cấp quyền.
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  {lang === 'en'
                    ? 'Back to Sign In'
                    : 'Quay lại màn hình đăng nhập'}
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {authError && (
                  <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] leading-relaxed">
                    {authError}
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={signingIn}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                  >
                    {signingIn
                      ? lang === 'en'
                        ? 'Connecting to Google...'
                        : 'Đang kết nối Google...'
                      : lang === 'en'
                        ? 'Sign in with Google (Gmail)'
                        : 'Đăng nhập bằng Google (Gmail)'}
                  </button>
                  <p className="text-xs text-[#556457] text-center leading-relaxed">
                    {lang === 'en' ? (
                      <>
                        Sign in with an Administrator Google account to manage
                        all modules, add new admins, or replace the primary admin
                        account.
                      </>
                    ) : (
                      <>
                        Đăng nhập bằng tài khoản Google của Quản trị viên để toàn
                        quyền quản lý hệ thống, thêm quản trị viên mới hoặc thay
                        thế tài khoản quản trị hiện tại.
                      </>
                    )}
                  </p>
                </div>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-[#E5E8E0]" />
                  <span className="shrink-0 mx-3 text-xs text-[#647366]">
                    {lang === 'en'
                      ? 'or sign in with internal username'
                      : 'hoặc đăng nhập bằng tài khoản riêng'}
                  </span>
                  <div className="flex-grow border-t border-[#E5E8E0]" />
                </div>

                {serverAuthStatus?.needsInitialSetup ? (
                  <form
                    onSubmit={handleInitialSetupSubmit}
                    className="space-y-3.5 p-4 rounded-xl bg-[#F4F8EE] border border-[#CFE0B8]"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold uppercase tracking-wide text-[#315C32]">
                        {lang === 'en'
                          ? 'First-Time Admin Setup'
                          : 'Thiết lập quản trị lần đầu'}
                      </div>
                      <p className="text-xs text-[#4C5C4E] leading-relaxed">
                        {lang === 'en'
                          ? 'Create your password-based admin account (or configure ADMIN_PASSCODE on the server).'
                          : 'Tạo tài khoản mật khẩu quản trị đầu tiên cho /admin (hoặc cấu hình ADMIN_PASSCODE trong biến môi trường máy chủ).'}
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="setup-username"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        {lang === 'en' ? 'Admin Username' : 'Tên đăng nhập Admin'}
                      </label>
                      <input
                        id="setup-username"
                        type="text"
                        required
                        value={setupUsername}
                        onChange={(e) => setSetupUsername(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setup-display-name"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        {lang === 'en' ? 'Display Name' : 'Tên hiển thị'}
                      </label>
                      <input
                        id="setup-display-name"
                        type="text"
                        required
                        value={setupDisplayName}
                        onChange={(e) => setSetupDisplayName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setup-password"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        {lang === 'en'
                          ? 'Password (min 6 characters)'
                          : 'Mật khẩu (tối thiểu 6 ký tự)'}
                      </label>
                      <input
                        id="setup-password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={setupPassword}
                        onChange={(e) => setSetupPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={settingUpAdmin}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg cursor-pointer"
                    >
                      {settingUpAdmin
                        ? lang === 'en'
                          ? 'Creating admin...'
                          : 'Đang khởi tạo...'
                        : lang === 'en'
                          ? 'Create Admin Account & Sign In'
                          : 'Tạo tài khoản quản trị & Đăng nhập'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="portal-username"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        {lang === 'en'
                          ? 'Account (Username or Email)'
                          : 'Tài khoản (Tên đăng nhập hoặc Email)'}
                      </label>
                      <input
                        id="portal-username"
                        type="text"
                        required
                        autoComplete="username"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'e.g. admin or manager'
                            : 'VD: admin hoặc quanly'
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="portal-password"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        {lang === 'en' ? 'Password' : 'Mật khẩu'}
                      </label>
                      <input
                        id="portal-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D8DFCE] rounded-lg"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={signingIn}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg cursor-pointer"
                    >
                      {signingIn
                        ? lang === 'en'
                          ? 'Signing in...'
                          : 'Đang đăng nhập...'
                        : lang === 'en'
                          ? 'Sign in with Password'
                          : 'Đăng nhập bằng mật khẩu'}
                    </button>
                    {serverAuthStatus?.hasEnvOverride && (
                      <p className="text-[11px] text-[#5E6E60] text-center">
                        {lang === 'en'
                          ? `Tip: Use username "${serverAuthStatus.adminUsernameHint || 'admin'}" with your server ADMIN_PASSCODE.`
                          : `Gợi ý: Có thể đăng nhập bằng tài khoản "${serverAuthStatus.adminUsernameHint || 'admin'}" và mã ADMIN_PASSCODE đã cấu hình.`}
                      </p>
                    )}
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Workspace
  return (
    <div className="bg-[#FAFBF8] min-h-[80vh] py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Workspace Bar */}
        <div className="bg-white border border-[#E5E8E0] rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {canProducts && (
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? `Products (${products.length})`
                  : `Sản phẩm (${products.length})`}
              </button>
            )}
            {canNews && (
              <button
                type="button"
                onClick={() => setActiveTab('news')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'news'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? `News (${effectiveNewsArticles.length})`
                  : `Tin tức (${effectiveNewsArticles.length})`}
              </button>
            )}
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveTab('siteContent')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'siteContent'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en' ? 'Visual Editor' : 'Visual Editor Trang chủ'}
              </button>
            )}
            {canSuppliers && (
              <button
                type="button"
                onClick={() => setActiveTab('suppliers')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'suppliers'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? 'Fresh Fruit Suppliers'
                  : 'Nguồn cung ứng trái cây tươi'}
              </button>
            )}
            {canProcurement && (
              <button
                type="button"
                onClick={() => setActiveTab('procurement')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'procurement'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? `Procurement (${procurementFruits.length})`
                  : `Thu mua (${procurementFruits.length})`}
              </button>
            )}
            {canCosting && (
              <button
                type="button"
                onClick={() => setActiveTab('costing')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'costing'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? 'Costing & Pricing'
                  : 'Tính giá thành & Định giá'}
              </button>
            )}
            {canSales && (
              <button
                type="button"
                onClick={() => setActiveTab('sales')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'sales'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                Sales
              </button>
            )}
            {canInquiries && (
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  activeTab === 'inquiries'
                    ? 'bg-[#315C32] text-white'
                    : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                }`}
              >
                {lang === 'en'
                  ? `Quote Inquiries (${inquiries.length})`
                  : `Yêu cầu báo giá (${inquiries.length})`}
              </button>
            )}
            {currentUser.role === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('accounts')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    activeTab === 'accounts'
                      ? 'bg-[#315C32] text-white'
                      : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                  }`}
                >
                  {lang === 'en'
                    ? `Accounts (${1 + visibleEmailUsers.length + users.length})`
                    : `Quản lý Tài khoản (${1 + visibleEmailUsers.length + users.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-[#315C32] text-white'
                      : 'bg-[#F4F6F0] text-[#415042] hover:bg-[#E7EFE0]'
                  }`}
                >
                  {lang === 'en' ? 'Company Info' : 'Thông tin Công ty'}
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 text-xs">
            {onBackToWebsite && (
              <button
                type="button"
                onClick={onBackToWebsite}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] border border-[#CFE0B8] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Main Website' : 'Xem website chính'}</span>
              </button>
            )}
            {currentUser.role === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => setRulesModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#92400E] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? 'Firestore Rules' : 'Quy tắc Firestore'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddAccountModal('gmail')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] border border-[#8BBF42] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? '+ Add Account' : '+ Thêm tài khoản'}
                  </span>
                </button>
              </>
            )}
            <div className="text-[#415042]">
              <span className="font-semibold text-[#1A261B]">
                {currentUser.displayName}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>
                {currentUser.role === 'admin'
                  ? lang === 'en'
                    ? 'Administrator'
                    : 'Quản trị viên'
                  : lang === 'en'
                    ? 'Internal Staff'
                    : 'Nhân sự nội bộ'}
              </span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-[#475548] border border-[#D8DFCE] hover:bg-[#F3F5EE] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Sign out' : 'Đăng xuất'}</span>
            </button>
          </div>
        </div>

        {/* Active Tab Content */}
        {activeTab === 'products' && canProducts && (
          <ProductAdminManager
            products={products}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'news' && canNews && (
          <NewsAdminManager
            articles={effectiveNewsArticles}
            currentUser={currentUser}
            rulesPending={newsRulesPending}
            onOpenRulesModal={
              currentUser.role === 'admin'
                ? () => setRulesModalOpen(true)
                : undefined
            }
          />
        )}

        {activeTab === 'siteContent' && currentUser.role === 'admin' && (
          <SiteContentAdminManager
            siteContent={siteContent || DEFAULT_SITE_CONTENT}
            currentUser={currentUser}
            onOpenRulesModal={() => setRulesModalOpen(true)}
          />
        )}

        {activeTab === 'suppliers' && canSuppliers && (
          <SupplierManager
            suppliers={suppliers}
            loading={suppliersLoading}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'procurement' && canProcurement && (
          <ProcurementManager
            items={procurementFruits}
            loading={procurementLoading}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'costing' && canCosting && (
          <CostCalculatorManager
            currentUser={currentUser}
            products={products}
            suppliers={suppliers}
            procurementFruits={procurementFruits}
          />
        )}

        {activeTab === 'sales' && canSales && (
          <SalesQuoteManager
            currentUser={currentUser}
            company={company}
            canAccessCosting={canCosting}
            onJumpToCosting={() => setActiveTab('costing')}
          />
        )}

        {activeTab === 'inquiries' && canInquiries && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A261B]">
                Danh sách yêu cầu báo giá &amp; tư vấn
              </h2>
              <p className="text-sm text-[#556457] mt-1">
                Khách hàng và đối tác gửi yêu cầu từ website được lưu trữ trực
                tiếp trên đám mây tại đây.
              </p>
            </div>

            <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
              {inquiries.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#5E6E60]">
                  Chưa có yêu cầu liên hệ nào được gửi từ khách hàng.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                        <th className="py-3 px-4">Khách hàng</th>
                        <th className="py-3 px-3">Nhu cầu &amp; Sản phẩm</th>
                        <th className="py-3 px-3">Nội dung</th>
                        <th className="py-3 px-3">Thời gian</th>
                        <th className="py-3 px-4">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0EA] text-sm">
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#1A261B]">
                              {inq.customerName}
                            </div>
                            <div className="text-xs font-mono text-[#315C32] tabular-nums">
                              {inq.phone}
                            </div>
                            {inq.email && (
                              <div className="text-xs text-[#647366]">
                                {inq.email}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-[#1A261B]">
                              {inq.inquiryType}
                            </div>
                            <div className="text-xs text-[#556457]">
                              {inq.interestedProduct}
                            </div>
                          </td>
                          <td className="py-3 px-3 max-w-xs text-xs text-[#415042]">
                            {inq.message}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-xs text-[#647366] tabular-nums">
                            {new Date(inq.createdAt).toLocaleString('vi-VN')}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                handleInquiryStatus(
                                  inq.id,
                                  e.target.value as InquiryStatus,
                                )
                              }
                              className="px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg bg-white"
                            >
                              {INQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && currentUser.role === 'admin' && (
          <div className="max-w-3xl">
            {/* Company Info Settings */}
            <form
              onSubmit={handleSaveCompany}
              className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#1A261B]">
                Cập nhật thông tin liên hệ công ty
              </h2>
              {companySavedMsg && (
                <div className="p-3 rounded-lg bg-[#F2F7EA] text-xs font-medium text-[#315C32]">
                  {companySavedMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Tên công ty
                </label>
                <input
                  type="text"
                  value={companyForm.companyName}
                  onChange={(e) =>
                    setCompanyForm({...companyForm, companyName: e.target.value})
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Slogan / Phương châm
                </label>
                <input
                  type="text"
                  value={companyForm.slogan}
                  onChange={(e) =>
                    setCompanyForm({...companyForm, slogan: e.target.value})
                  }
                  placeholder="Lưu Giữ Giá Trị Thiên Nhiên"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  value={companyForm.address}
                  onChange={(e) =>
                    setCompanyForm({...companyForm, address: e.target.value})
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    value={companyForm.phone}
                    onChange={(e) =>
                      setCompanyForm({...companyForm, phone: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Email
                  </label>
                  <input
                    type="text"
                    value={companyForm.email}
                    onChange={(e) =>
                      setCompanyForm({...companyForm, email: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Zalo
                  </label>
                  <input
                    type="text"
                    value={companyForm.zalo}
                    onChange={(e) =>
                      setCompanyForm({...companyForm, zalo: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Facebook
                  </label>
                  <input
                    type="text"
                    value={companyForm.facebook}
                    onChange={(e) =>
                      setCompanyForm({...companyForm, facebook: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
              >
                Lưu thông tin công ty
              </button>
            </form>

            {/* Server Admin Password Reset / Sync */}
            <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 max-w-2xl space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#F2F7EA] border border-[#CFE0B8] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-[#315C32]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A261B]">
                    Đặt lại / Đồng bộ mật khẩu quản trị nội bộ
                  </h3>
                  <p className="text-xs text-[#556457] mt-1 leading-relaxed">
                    Cơ chế xác thực luôn chạy phía máy chủ (không lưu mật khẩu cứng ở trình duyệt).
                  </p>
                </div>
              </div>

              {serverAuthStatus?.hasEnvOverride ? (
                <div className="p-4 rounded-lg bg-[#F4F8EE] border border-[#CFE0B8] space-y-2 text-xs text-[#2B3B2D] leading-relaxed">
                  <p className="font-semibold text-[#315C32]">
                    Đang sử dụng mật khẩu từ biến môi trường máy chủ (ADMIN_PASSCODE)
                  </p>
                  <p>
                    Tài khoản đăng nhập: <strong>{serverAuthStatus.adminUsernameHint || 'admin'}</strong> (cũng chấp nhận <strong>admin</strong> hoặc <strong>quantri</strong>).
                  </p>
                  <p>
                    Để đổi hoặc đồng bộ mật khẩu trên Production: vào{' '}
                    <strong>Vercel → Settings → Environment Variables → Production</strong>, cập nhật{' '}
                    <strong>ADMIN_PASSCODE</strong> (và đảm bảo <strong>SESSION_SECRET</strong> đã được đặt), sau đó redeploy.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSyncAdminPasswordSubmit}
                  className="space-y-3.5"
                >
                  {syncAdminPasswordMsg && (
                    <div className="p-3 text-xs font-medium text-[#315C32] bg-[#F2F7EA] border border-[#CFE0B8] rounded-lg">
                      {syncAdminPasswordMsg}
                    </div>
                  )}
                  {syncAdminPasswordErr && (
                    <div className="p-3 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                      {syncAdminPasswordErr}
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="sync-admin-username"
                      className="block text-xs font-semibold text-[#334134] mb-1"
                    >
                      Tên đăng nhập quản trị
                    </label>
                    <input
                      id="sync-admin-username"
                      type="text"
                      required
                      value={syncAdminUsername}
                      onChange={(e) => setSyncAdminUsername(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="sync-admin-password"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        Mật khẩu mới (tối thiểu 6 ký tự)
                      </label>
                      <input
                        id="sync-admin-password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={syncAdminPassword}
                        onChange={(e) => setSyncAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sync-admin-password-confirm"
                        className="block text-xs font-semibold text-[#334134] mb-1"
                      >
                        Nhập lại mật khẩu mới
                      </label>
                      <input
                        id="sync-admin-password-confirm"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={syncAdminPasswordConfirm}
                        onChange={(e) =>
                          setSyncAdminPasswordConfirm(e.target.value)
                        }
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={syncingAdminPassword}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    {syncingAdminPassword
                      ? 'Đang cập nhật...'
                      : 'Cập nhật mật khẩu quản trị'}
                  </button>
                  <p className="text-[11px] text-[#5E6E60] leading-relaxed">
                    Lưu ý: Trên Vercel (serverless không ghi tệp cục bộ), hãy đặt biến môi trường{' '}
                    <strong>ADMIN_PASSCODE</strong> và <strong>SESSION_SECRET</strong> tại Production rồi redeploy.
                  </p>
                </form>
              )}
            </div>
          </div>
        )}

        {activeTab === 'accounts' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1A261B]">
                  Quản lý Tài khoản, Quản trị viên &amp; Phân quyền
                </h2>
                <p className="text-sm text-[#556457] mt-1">
                  Thêm quản trị viên mới có toàn quyền làm tất cả mọi thứ, chỉnh sửa
                  hoặc thay thế tài khoản quản trị hiện tại, và phân quyền chi tiết
                  cho nhân sự.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openAddAccountModal('gmail', 'admin')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>+ Thêm Quản trị viên (Toàn quyền)</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddAccountModal('gmail', 'staff')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>+ Thêm nhân sự</span>
                </button>
              </div>
            </div>

            {(primaryMsg || inviteMsg || userMsg) && (
              <div className="p-4 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] flex items-start justify-between gap-4">
                <div className="space-y-1 text-sm text-[#1A261B]">
                  {primaryMsg && <p className="font-medium text-[#315C32]">{primaryMsg}</p>}
                  {inviteMsg && <p className="font-medium text-[#315C32]">{inviteMsg}</p>}
                  {userMsg && <p className="font-medium text-[#315C32]">{userMsg}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryMsg('');
                    setInviteMsg('');
                    setUserMsg('');
                  }}
                  aria-label="Đóng thông báo"
                  className="p-1 text-[#475548] hover:text-[#1A261B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Gmail / Google Users List + Primary Admin */}
              <div className="lg:col-span-6 bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
                      <h3 className="font-display text-lg font-bold text-[#1A261B]">
                        Tài khoản Google / Gmail (Toàn quyền &amp; Nhân sự)
                      </h3>
                    </div>
                    <p className="text-xs text-[#556457] leading-relaxed">
                      Người dùng chỉ cần mở website và bấm{' '}
                      <span className="font-semibold">Đăng nhập bằng Google</span>{' '}
                      bằng đúng email đã thêm.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddAccountModal('gmail', 'admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>+ Thêm tài khoản</span>
                  </button>
                </div>

                {inviteErr && !addAccountModalOpen && (
                  <p className="text-xs text-[#991B1B] leading-relaxed">
                    {inviteErr}
                  </p>
                )}

                <div className="divide-y divide-[#EEF0EA]">
                  {/* Primary Admin Card (Editable & Replaceable) */}
                  <div className="py-3 space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-semibold text-[#1A261B]">
                          {effectivePrimaryName}
                        </div>
                        <div className="text-xs text-[#647366] mt-0.5">
                          <span className="font-mono text-[#315C32]">
                            {effectivePrimaryEmail}
                          </span>{' '}
                          · Quản trị viên chính (Toàn quyền làm tất cả mọi thứ)
                        </div>
                        {primaryAdminConfig &&
                          !primaryAdminConfig.revokeOriginalBootstrap &&
                          effectivePrimaryEmail !== BOOTSTRAPPED_ADMIN_EMAIL && (
                            <div className="text-xs text-[#647366] mt-1">
                              Tài khoản gốc ({BOOTSTRAPPED_ADMIN_EMAIL}) vẫn giữ quyền dự phòng.
                            </div>
                          )}
                      </div>
                      <button
                        type="button"
                        onClick={openPrimaryAdminEdit}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {editingPrimaryAdmin ? 'Đóng' : 'Chỉnh sửa / Thay thế'}
                        </span>
                      </button>
                    </div>

                    {editingPrimaryAdmin && (
                      <form
                        onSubmit={handleSavePrimaryAdmin}
                        className="p-3.5 rounded-lg bg-[#FAFBF7] border border-[#DCE4CE] space-y-3"
                      >
                        <div className="text-xs font-semibold text-[#1A261B]">
                          Chỉnh sửa hoặc thay thế tài khoản Quản trị viên chính
                        </div>
                        {primaryErr && (
                          <div className="p-2.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                            {primaryErr}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                              Họ tên hiển thị *
                            </label>
                            <input
                              type="text"
                              required
                              value={primaryNameInput}
                              onChange={(e) => setPrimaryNameInput(e.target.value)}
                              placeholder="VD: PGS.TS. Lê Trung Thiên"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                              Email Google / Workspace mới *
                            </label>
                            <input
                              type="email"
                              required
                              value={primaryEmailInput}
                              onChange={(e) => setPrimaryEmailInput(e.target.value)}
                              placeholder="vd: dr.thien@letrungthien.com"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-md"
                            />
                          </div>
                        </div>

                        {primaryEmailInput.trim().toLowerCase() !==
                          BOOTSTRAPPED_ADMIN_EMAIL && (
                          <label className="flex items-start gap-2 text-xs text-[#334134] bg-white p-2.5 rounded-md border border-[#E5E8E0] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={primaryRevokeOriginal}
                              onChange={(e) =>
                                setPrimaryRevokeOriginal(e.target.checked)
                              }
                              className="mt-0.5"
                            />
                            <span>
                              <span className="font-semibold text-[#1A261B]">
                                Thay thế hoàn toàn (thu hồi quyền của{' '}
                                <span className="font-mono">
                                  {BOOTSTRAPPED_ADMIN_EMAIL}
                                </span>
                                )
                              </span>
                              <span className="block text-[11px] text-[#5E6E60] mt-0.5">
                                Nếu bạn đang đăng nhập bằng {BOOTSTRAPPED_ADMIN_EMAIL},
                                hệ thống sẽ đăng xuất ngay sau khi lưu để bạn đăng nhập
                                lại bằng tài khoản mới.
                              </span>
                            </span>
                          </label>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={primarySaving}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-md cursor-pointer"
                          >
                            {primarySaving
                              ? 'Đang lưu...'
                              : 'Lưu / Thay thế Quản trị viên'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPrimaryAdmin(false)}
                            className="px-3 py-1.5 text-xs font-medium text-[#475548] bg-[#EEF1EA] rounded-md cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {visibleEmailUsers.map((entry) => {
                    const isSelf =
                      emailToKey(currentUser.email) === entry.emailKey;
                    const isEditingThis =
                      editingEmailEntry?.emailKey === entry.emailKey;
                    return (
                      <div key={entry.emailKey} className="py-3 space-y-3 text-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="font-semibold text-[#1A261B]">
                              {entry.displayName}
                              {isSelf && (
                                <span className="ml-2 text-xs font-normal text-[#315C32]">
                                  (Bạn đang đăng nhập)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#647366]">
                              Email:{' '}
                              <span className="font-mono text-[#315C32]">
                                {entry.email}
                              </span>{' '}
                              ·{' '}
                              {entry.role === 'admin'
                                ? 'Quản trị viên (Toàn quyền)'
                                : 'Nhân sự nội bộ'}
                            </div>
                            <div className="text-xs text-[#475548] mt-1">
                              Quyền hạn:{' '}
                              <span className="font-medium text-[#1A261B]">
                                {formatModulesSummary(entry.role, entry.allowedTabs)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingEmailEntry(
                                  isEditingThis
                                    ? null
                                    : {
                                        emailKey: entry.emailKey,
                                        originalEmail: entry.email,
                                        email: entry.email,
                                        displayName: entry.displayName,
                                        role: entry.role,
                                        allowedTabs: normalizeAllowedTabs(
                                          entry.allowedTabs,
                                          entry.role,
                                        ),
                                      },
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-md cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>{isEditingThis ? 'Đóng' : 'Chỉnh sửa'}</span>
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteEmailGrant(entry.emailKey)
                                }
                                title="Thu hồi quyền tài khoản này"
                                className="p-2 text-[#647366] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        {isEditingThis && editingEmailEntry && (
                          <div className="p-3 rounded-lg bg-[#FAFBF7] border border-[#E6EAE0] space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                                  Họ tên hiển thị
                                </label>
                                <input
                                  type="text"
                                  value={editingEmailEntry.displayName}
                                  onChange={(e) =>
                                    setEditingEmailEntry({
                                      ...editingEmailEntry,
                                      displayName: e.target.value,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-md"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                                  Email Google / Workspace
                                </label>
                                <input
                                  type="email"
                                  disabled={isSelf}
                                  value={editingEmailEntry.email}
                                  onChange={(e) =>
                                    setEditingEmailEntry({
                                      ...editingEmailEntry,
                                      email: e.target.value,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white disabled:bg-[#F3F5EE] border border-[#D8DFCE] rounded-md"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-semibold text-[#334134] mb-1">
                                  Vai trò
                                </label>
                                <select
                                  disabled={isSelf}
                                  value={editingEmailEntry.role}
                                  onChange={(e) =>
                                    setEditingEmailEntry({
                                      ...editingEmailEntry,
                                      role: e.target.value as UserRole,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white disabled:bg-[#F3F5EE] border border-[#D8DFCE] rounded-md"
                                >
                                  <option value="staff">
                                    Nhân sự tùy chọn (chọn từng mục)
                                  </option>
                                  <option value="admin">
                                    Quản trị viên (Toàn quyền làm tất cả mọi thứ)
                                  </option>
                                </select>
                              </div>
                            </div>
                            {editingEmailEntry.role === 'staff' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {PORTAL_MODULE_OPTIONS.map((opt) => (
                                  <label
                                    key={opt.id}
                                    className="flex items-center gap-2 text-xs text-[#334134] cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={editingEmailEntry.allowedTabs.includes(
                                        opt.id,
                                      )}
                                      onChange={() =>
                                        setEditingEmailEntry({
                                          ...editingEmailEntry,
                                          allowedTabs: toggleModuleSelection(
                                            editingEmailEntry.allowedTabs,
                                            opt.id,
                                          ),
                                        })
                                      }
                                    />
                                    <span>{opt.label}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={handleSaveEmailEdit}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-md cursor-pointer"
                            >
                              Lưu thay đổi
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Password Users List */}
              <div className="lg:col-span-6 bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
                      <h3 className="font-display text-lg font-bold text-[#1A261B]">
                        Tài khoản Tên đăng nhập &amp; Mật khẩu
                      </h3>
                    </div>
                    <p className="text-xs text-[#647366] leading-relaxed">
                      Cấp tên đăng nhập ngắn + mật khẩu riêng (yêu cầu bật Email/Password
                      trong Firebase Console).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddAccountModal('password')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>+ Tạo tài khoản</span>
                  </button>
                </div>

                {userErr && !addAccountModalOpen && (
                  <p className="text-xs text-[#991B1B] leading-relaxed">
                    {userErr}
                  </p>
                )}

                {users.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#FAFBF7] border border-dashed border-[#D8DFCE] text-center space-y-3">
                    <p className="text-xs text-[#556457]">
                      Chưa có tài khoản mật khẩu riêng nào. Bạn có thể bấm nút bên dưới
                      để thêm tài khoản mới.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAddAccountModal('password')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#315C32] bg-white hover:bg-[#F2F7EA] border border-[#CFE0B8] rounded-lg cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>+ Thêm tài khoản mật khẩu</span>
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EEF0EA]">
                    {users.map((u) => {
                      const isSelfUser = u.uid === currentUser.uid;
                      const isEditingThis = editingUserEntry?.uid === u.uid;
                      return (
                        <div key={u.uid} className="py-3 space-y-3 text-sm">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="font-semibold text-[#1A261B]">
                                {u.displayName}
                                {isSelfUser && (
                                  <span className="ml-2 text-xs font-normal text-[#315C32]">
                                    (Bạn đang đăng nhập)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#647366]">
                                Tài khoản:{' '}
                                <span className="font-mono text-[#315C32]">
                                  {u.username || u.email}
                                </span>{' '}
                                ·{' '}
                                {u.role === 'admin'
                                  ? 'Quản trị viên (Toàn quyền)'
                                  : 'Nhân sự nội bộ'}
                              </div>
                              <div className="text-xs text-[#475548] mt-1">
                                Quyền hạn:{' '}
                                <span className="font-medium text-[#1A261B]">
                                  {formatModulesSummary(u.role, u.allowedTabs)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingUserEntry(
                                    isEditingThis
                                      ? null
                                      : {
                                          uid: u.uid,
                                          displayName: u.displayName,
                                          role: u.role,
                                          allowedTabs: normalizeAllowedTabs(
                                            u.allowedTabs,
                                            u.role,
                                          ),
                                        },
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-md cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" aria-hidden="true" />
                                <span>{isEditingThis ? 'Đóng' : 'Chỉnh sửa'}</span>
                              </button>
                              {!isSelfUser && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u.uid)}
                                  title="Thu hồi quyền truy cập"
                                  className="p-2 text-[#647366] hover:text-[#DC2626] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                          {isEditingThis && editingUserEntry && (
                            <div className="p-3 rounded-lg bg-[#FAFBF7] border border-[#E6EAE0] space-y-2.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={editingUserEntry.displayName}
                                  onChange={(e) =>
                                    setEditingUserEntry({
                                      ...editingUserEntry,
                                      displayName: e.target.value,
                                    })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-md"
                                />
                                <select
                                  disabled={isSelfUser}
                                  value={editingUserEntry.role}
                                  onChange={(e) =>
                                    setEditingUserEntry({
                                      ...editingUserEntry,
                                      role: e.target.value as UserRole,
                                    })
                                  }
                                  className="px-2.5 py-1.5 text-xs bg-white disabled:bg-[#F3F5EE] border border-[#D8DFCE] rounded-md"
                                >
                                  <option value="staff">Nhân sự tùy chọn</option>
                                  <option value="admin">
                                    Quản trị viên (Toàn quyền)
                                  </option>
                                </select>
                              </div>
                              {editingUserEntry.role === 'staff' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {PORTAL_MODULE_OPTIONS.map((opt) => (
                                    <label
                                      key={opt.id}
                                      className="flex items-center gap-2 text-xs text-[#334134] cursor-pointer"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={editingUserEntry.allowedTabs.includes(
                                          opt.id,
                                        )}
                                        onChange={() =>
                                          setEditingUserEntry({
                                            ...editingUserEntry,
                                            allowedTabs: toggleModuleSelection(
                                              editingUserEntry.allowedTabs,
                                              opt.id,
                                            ),
                                          })
                                        }
                                      />
                                      <span>{opt.label}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={handleSaveUserEdit}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-md cursor-pointer"
                              >
                                Lưu thay đổi
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Add Account Modal */}
      {addAccountModalOpen && currentUser.role === 'admin' && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-account-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setAddAccountModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center">
                  <UserPlus className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="add-account-modal-title"
                    className="font-display text-lg font-bold text-[#1A261B]"
                  >
                    Thêm tài khoản vào Cổng quản trị
                  </h3>
                  <p className="text-xs text-[#556457]">
                    Cấp quyền truy cập &amp; chọn mục được xem cho nhân sự
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddAccountModalOpen(false)}
                aria-label="Đóng hộp thoại thêm tài khoản"
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Method Switcher */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-xl bg-[#F4F6F0] border border-[#E5E8E0]">
                <button
                  type="button"
                  onClick={() => {
                    setAddAccountMethod('gmail');
                    setInviteErr('');
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    addAccountMethod === 'gmail'
                      ? 'bg-[#315C32] text-white'
                      : 'text-[#415042] hover:bg-white'
                  }`}
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Thêm qua Gmail (Dùng ngay)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddAccountMethod('password');
                    setUserErr('');
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    addAccountMethod === 'password'
                      ? 'bg-[#315C32] text-white'
                      : 'text-[#415042] hover:bg-white'
                  }`}
                >
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>Tên đăng nhập + Mật khẩu</span>
                </button>
              </div>

              {addAccountMethod === 'gmail' ? (
                <form onSubmit={handleGrantEmail} className="space-y-4">
                  <p className="text-xs text-[#556457] leading-relaxed bg-[#FAFBF7] border border-[#E6EAE0] rounded-lg p-3">
                    Sau khi thêm, người dùng chỉ cần mở trang web, vào{' '}
                    <span className="font-semibold">Cổng nội bộ</span> và bấm{' '}
                    <span className="font-semibold">
                      Đăng nhập bằng Google (Gmail)
                    </span>{' '}
                    bằng đúng địa chỉ Gmail này.
                  </p>

                  {inviteErr && (
                    <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed">
                      {inviteErr}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Địa chỉ Gmail *
                      </label>
                      <input
                        type="email"
                        required
                        autoFocus
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="vd: nhanvien@gmail.com"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Họ tên nhân sự *
                      </label>
                      <input
                        type="text"
                        required
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        placeholder="VD: Nguyễn Văn A"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Vai trò trong Cổng quản trị
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                    >
                      <option value="staff">
                        Nhân sự nội bộ (Chọn các mục được phép xem)
                      </option>
                      <option value="admin">
                        Quản trị viên (Xem toàn bộ + thêm/xóa tài khoản)
                      </option>
                    </select>
                  </div>

                  {inviteRole === 'admin' ? (
                    <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] text-xs text-[#254726] leading-relaxed">
                      <strong>Quản trị viên (Toàn quyền):</strong> Có quyền làm tất cả mọi
                      thứ trên hệ thống — quản lý sản phẩm, giá bán nội bộ, nhà cung cấp, thu
                      mua, tính giá thành, sales, yêu cầu báo giá, thông tin công ty và thêm /
                      chỉnh sửa / xóa tài khoản khác.
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#E6EAE0] space-y-2.5">
                      <div className="text-xs font-semibold text-[#334134]">
                        Chọn những mục tài khoản này được phép xem:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PORTAL_MODULE_OPTIONS.map((opt) => (
                          <label
                            key={opt.id}
                            className="flex items-center gap-2 text-xs text-[#334134] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={inviteAllowedTabs.includes(opt.id)}
                              onChange={() =>
                                setInviteAllowedTabs((prev) =>
                                  toggleModuleSelection(prev, opt.id),
                                )
                              }
                              className="rounded border-[#CFE0B8] text-[#315C32]"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EEF0EA]">
                    <button
                      type="button"
                      onClick={() => setAddAccountModalOpen(false)}
                      className="px-4 py-2 text-xs font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={grantingEmail}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {grantingEmail
                          ? 'Đang thêm...'
                          : inviteRole === 'admin'
                            ? 'Thêm Quản trị viên'
                            : 'Thêm tài khoản Gmail'}
                      </span>
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <p className="text-xs text-[#556457] leading-relaxed bg-[#FAFBF7] border border-[#E6EAE0] rounded-lg p-3">
                    Tạo tên đăng nhập ngắn + mật khẩu riêng (yêu cầu đã bật{' '}
                    <span className="font-semibold">Email/Password</span> 1 lần
                    trong Firebase Console &gt; Authentication &gt; Sign-in
                    method).
                  </p>

                  {userErr && (
                    <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed">
                      {userErr}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Tên đăng nhập *
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="vd: quanly, thumua1"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Họ tên hiển thị *
                      </label>
                      <input
                        type="text"
                        required
                        value={newDisplayName}
                        onChange={(e) => setNewDisplayName(e.target.value)}
                        placeholder="VD: Trần Thị B"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Mật khẩu (tối thiểu 6 ký tự) *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334134] mb-1">
                        Vai trò
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                      >
                        <option value="staff">Nhân sự (Chọn mục được xem)</option>
                        <option value="admin">Quản trị viên (Toàn quyền)</option>
                      </select>
                    </div>
                  </div>

                  {newRole === 'admin' ? (
                    <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] text-xs text-[#254726] leading-relaxed">
                      <strong>Quản trị viên (Toàn quyền):</strong> Có quyền truy cập toàn bộ các
                      mục nội bộ, chỉnh sửa dữ liệu, cài đặt công ty và quản lý các tài khoản khác.
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#E6EAE0] space-y-2.5">
                      <div className="text-xs font-semibold text-[#334134]">
                        Chọn những mục tài khoản này được phép xem:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PORTAL_MODULE_OPTIONS.map((opt) => (
                          <label
                            key={opt.id}
                            className="flex items-center gap-2 text-xs text-[#334134] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={newAllowedTabs.includes(opt.id)}
                              onChange={() =>
                                setNewAllowedTabs((prev) =>
                                  toggleModuleSelection(prev, opt.id),
                                )
                              }
                              className="rounded border-[#CFE0B8] text-[#315C32]"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EEF0EA]">
                    <button
                      type="button"
                      onClick={() => setAddAccountModalOpen(false)}
                      className="px-4 py-2 text-xs font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={creatingUser}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {creatingUser
                          ? 'Đang tạo tài khoản...'
                          : 'Tạo tài khoản mật khẩu'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {currentUser.role === 'admin' && (
        <FirestoreRulesModal
          open={rulesModalOpen}
          onClose={() => setRulesModalOpen(false)}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
