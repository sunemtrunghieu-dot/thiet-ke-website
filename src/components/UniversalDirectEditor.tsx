import {Languages, Pencil, RotateCcw, Save, Trash2, X} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useLanguage, type Language} from '../i18n';
import type {SaveSyncResult} from '../services/cmsSync';
import {saveSiteContent} from '../services/firestoreStore';
import type {PublicUser, SiteContent} from '../types';

interface UniversalDirectEditorProps {
  siteContent: SiteContent;
  activePage: string;
  editMode: boolean;
  isAdmin: boolean;
  currentUser: PublicUser | null;
  manageOpen: boolean;
  onCloseManage: () => void;
  onSavedNotice: (msg: string) => void;
}

interface EditingTextState {
  lang: Language;
  routeSlug: string;
  originalText: string;
  currentText: string;
  globalKey: string;
  pageKey: string;
  scope: 'page' | 'global';
  existingKey: string | null;
}

interface HoverRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'SVG',
  'PATH',
  'CIRCLE',
  'LINE',
  'RECT',
  'POLYGON',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'IFRAME',
  'CANVAS',
  'HEAD',
  'TITLE',
  'META',
  'LINK',
]);

function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function hashTextKey(normalized: string): string {
  // FNV-1a 32-bit hash for compact, deterministic override keys
  let h = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i += 1) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return `h${hex}_${normalized.length}`;
}

function getRouteSlug(): string {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.pathname
    .toLowerCase()
    .replace(/\/+$/, '')
    .replace(/^\/+/, '');
  if (!raw) return 'home';
  const cleaned = raw
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 96);
  return cleaned || 'home';
}

function buildKeys(lang: Language, routeSlug: string, normalizedOrig: string) {
  const hash = hashTextKey(normalizedOrig);
  return {
    globalKey: `${lang}:g:${hash}`,
    pageKey: `${lang}:p:${routeSlug}:${hash}`,
  };
}

function preserveWhitespace(raw: string, replacement: string): string {
  const leading = raw.match(/^\s*/)?.[0] || '';
  const trailing = raw.match(/\s*$/)?.[0] || '';
  return `${leading}${replacement}${trailing}`;
}

function isSkippedElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest('[data-direct-edit-ui="true"]')) return true;
  if (el.closest('svg')) return true;
  if (el.closest('[contenteditable="true"]')) return true;
  return false;
}

function getTextNodeAtPoint(x: number, y: number, target: Element): Text | null {
  if (isSkippedElement(target)) return null;

  // 1. Try precise caret APIs first
  try {
    const doc = document as Document & {
      caretPositionFromPoint?: (
        px: number,
        py: number,
      ) => {offsetNode: Node} | null;
      caretRangeFromPoint?: (px: number, py: number) => Range | null;
    };
    const posNode = doc.caretPositionFromPoint?.(x, y)?.offsetNode;
    if (
      posNode &&
      posNode.nodeType === Node.TEXT_NODE &&
      !isSkippedElement(posNode.parentElement) &&
      normalizeText(posNode.nodeValue || '').length > 0
    ) {
      return posNode as Text;
    }
    const rangeNode = doc.caretRangeFromPoint?.(x, y)?.startContainer;
    if (
      rangeNode &&
      rangeNode.nodeType === Node.TEXT_NODE &&
      !isSkippedElement(rangeNode.parentElement) &&
      normalizeText(rangeNode.nodeValue || '').length > 0
    ) {
      return rangeNode as Text;
    }
  } catch {
    // Fall through to child text scan
  }

  // 2. Fallback: find first direct non-empty text child
  for (const child of Array.from(target.childNodes)) {
    if (
      child.nodeType === Node.TEXT_NODE &&
      normalizeText(child.nodeValue || '').length > 0
    ) {
      return child as Text;
    }
  }

  // 3. Fallback: single non-empty text descendant for simple buttons/links
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  let found: Text | null = null;
  let count = 0;
  while (node) {
    if (
      !isSkippedElement(node.parentElement) &&
      normalizeText(node.nodeValue || '').length > 0
    ) {
      found = node as Text;
      count += 1;
      if (count > 2) break;
    }
    node = walker.nextNode();
  }
  return count > 0 ? found : null;
}

function getDirectTextElement(el: Element | null): Element | null {
  if (!el || isSkippedElement(el)) return null;
  for (const child of Array.from(el.childNodes)) {
    if (
      child.nodeType === Node.TEXT_NODE &&
      normalizeText(child.nodeValue || '').length > 0
    ) {
      return el;
    }
  }
  return null;
}

function describeKeyScope(key: string): {lang: 'VI' | 'EN'; scope: string} {
  const parts = key.split(':');
  const langLabel = parts[0] === 'en' ? 'EN' : 'VI';
  if (parts[1] === 'g') {
    return {lang: langLabel, scope: 'Toàn bộ website'};
  }
  if (parts[1] === 'p') {
    const slug = parts[2] || 'home';
    return {lang: langLabel, scope: slug === 'home' ? '/' : `/${slug}`};
  }
  return {lang: langLabel, scope: 'Khác'};
}

function buildSaveErrorInfo(
  result: SaveSyncResult,
  lang: Language,
): {message: string; details: string[]} {
  const fsCode = result.firestoreErrorCode || '';
  const srvStatus = result.serverStatus;
  const srvCode = result.serverErrorCode || '';

  let message =
    lang === 'en'
      ? 'Could not save text edits to Firestore or the server API.'
      : 'Chưa lưu được thay đổi lên Firestore hoặc máy chủ website.';

  if (
    fsCode === 'permission-denied' ||
    fsCode.endsWith('/permission-denied') ||
    srvStatus === 403
  ) {
    message =
      lang === 'en'
        ? 'Permission denied while saving text edits. Firestore rules may need updating for textOverrides or this account lacks admin write permission.'
        : 'Bị từ chối quyền ghi khi lưu chữ (permission-denied). Quy tắc Firestore có thể chưa cho phép trường textOverrides hoặc tài khoản chưa có quyền Admin.';
  } else if (
    fsCode === 'unavailable' ||
    fsCode.endsWith('/unavailable') ||
    srvCode === 'NETWORK_ERROR' ||
    srvCode === 'AUTH_VERIFY_UNAVAILABLE'
  ) {
    message =
      lang === 'en'
        ? 'Network or service error while saving text edits. Please check your connection and try again.'
        : 'Lỗi kết nối mạng hoặc dịch vụ máy chủ tạm thời gián đoạn. Vui lòng thử lại sau.';
  } else if (
    fsCode === 'invalid-argument' ||
    fsCode.endsWith('/invalid-argument') ||
    fsCode === 'resource-exhausted' ||
    fsCode.endsWith('/resource-exhausted') ||
    srvStatus === 400 ||
    srvStatus === 413
  ) {
    message =
      lang === 'en'
        ? 'Text edit payload was rejected due to size, validation, or quota limits.'
        : 'Dữ liệu lưu bị từ chối do vượt giới hạn dung lượng, định dạng không hợp lệ hoặc chạm hạn mức Firestore.';
  } else if (srvStatus === 404 && (!fsCode || fsCode === 'auth/no-firebase-user')) {
    message =
      lang === 'en'
        ? 'Server save route returned HTTP 404 and no active Firebase Auth session was found in this browser.'
        : 'API lưu nội dung trả về HTTP 404 và trình duyệt chưa có phiên Google/Firebase Auth.';
  } else if (
    fsCode === 'unauthenticated' ||
    fsCode.endsWith('/unauthenticated') ||
    fsCode === 'auth/no-firebase-user' ||
    srvStatus === 401
  ) {
    message =
      lang === 'en'
        ? 'Your admin sign-in session could not be verified or has expired. Please sign in again via /admin.'
        : 'Phiên đăng nhập quản trị chưa được xác thực hoặc đã hết hạn. Vui lòng đăng nhập lại tại /admin.';
  }

  const details: string[] = [];
  if (fsCode) {
    details.push(
      `Firestore: ${fsCode}${
        result.firestoreErrorMessage ? ` (${result.firestoreErrorMessage.slice(0, 140)})` : ''
      }`,
    );
  }
  if (srvStatus !== undefined || srvCode) {
    const label = srvStatus !== undefined ? `HTTP ${srvStatus}` : 'API';
    const extra = [srvCode, result.serverError].filter(Boolean).join(' — ');
    details.push(
      `API /api/cms/site-content: ${label}${extra ? ` (${extra.slice(0, 140)})` : ''}`,
    );
  }
  if (result.authMode) {
    const emailPart = result.authEmail
      ? ` (${result.authEmail}${
          result.authEmailVerified !== undefined
            ? `, verified=${result.authEmailVerified}`
            : ''
        })`
      : '';
    details.push(`Auth: ${result.authMode}${emailPart}`);
  }
  return {message, details};
}

export function UniversalDirectEditor({
  siteContent,
  activePage,
  editMode,
  isAdmin,
  currentUser,
  manageOpen,
  onCloseManage,
  onSavedNotice,
}: UniversalDirectEditorProps) {
  const {lang} = useLanguage();
  const originalTextMapRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const appliedTextMapRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const applyingRef = useRef(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const rafRef = useRef<number | null>(null);

  const [hoverRect, setHoverRect] = useState<HoverRect | null>(null);
  const [editing, setEditing] = useState<EditingTextState | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [manageQuery, setManageQuery] = useState('');

  const overrides = useMemo(
    () => siteContent.textOverrides || {},
    [siteContent.textOverrides],
  );
  const overrideLabels = useMemo(
    () => siteContent.textOverrideLabels || {},
    [siteContent.textOverrideLabels],
  );
  const overridesRef = useRef(overrides);
  const langRef = useRef(lang);
  const activePageRef = useRef(activePage);
  const editingOpenRef = useRef(false);
  const manageOpenRef = useRef(manageOpen);

  overridesRef.current = overrides;
  langRef.current = lang;
  activePageRef.current = activePage;
  editingOpenRef.current = Boolean(editing);
  manageOpenRef.current = manageOpen;

  const applyOverrides = useCallback(() => {
    if (typeof document === 'undefined' || applyingRef.current) return;
    if (activePageRef.current === 'admin') return;

    applyingRef.current = true;
    const observer = observerRef.current;
    observer?.disconnect();

    try {
      const currentOverrides = overridesRef.current;
      const currentLang = langRef.current;
      const routeSlug = getRouteSlug();
      const origMap = originalTextMapRef.current;
      const appliedMap = appliedTextMapRef.current;

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            if (isSkippedElement(node.parentElement)) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          },
        },
      );

      let n = walker.nextNode();
      while (n) {
        const textNode = n as Text;
        const currentRaw = textNode.nodeValue ?? '';
        const normCurrent = normalizeText(currentRaw);
        if (normCurrent.length > 0) {
          const prevApplied = appliedMap.get(textNode);
          let trueOrig = origMap.get(textNode);

          if (trueOrig === undefined || currentRaw !== prevApplied) {
            trueOrig = currentRaw;
            origMap.set(textNode, currentRaw);
          }

          const normOrig = normalizeText(trueOrig);
          const {globalKey, pageKey} = buildKeys(
            currentLang,
            routeSlug,
            normOrig,
          );
          const nextOverride =
            Object.prototype.hasOwnProperty.call(currentOverrides, pageKey)
              ? currentOverrides[pageKey]
              : Object.prototype.hasOwnProperty.call(currentOverrides, globalKey)
                ? currentOverrides[globalKey]
                : undefined;

          if (nextOverride !== undefined) {
            const targetVal = preserveWhitespace(trueOrig, nextOverride);
            if (textNode.nodeValue !== targetVal) {
              textNode.nodeValue = targetVal;
            }
            appliedMap.set(textNode, targetVal);
          } else if (prevApplied !== undefined) {
            if (textNode.nodeValue !== trueOrig) {
              textNode.nodeValue = trueOrig;
            }
            appliedMap.delete(textNode);
          }
        }
        n = walker.nextNode();
      }
    } finally {
      if (observer && document.body) {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }
      applyingRef.current = false;
    }
  }, []);

  const scheduleApply = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      applyOverrides();
    });
  }, [applyOverrides]);

  // Observe DOM mutations so saved text edits persist across React re-renders & route transitions
  useEffect(() => {
    if (typeof window === 'undefined' || !document.body) return;
    const observer = new MutationObserver(() => {
      if (!applyingRef.current) {
        scheduleApply();
      }
    });
    observerRef.current = observer;
    applyOverrides();

    return () => {
      observer.disconnect();
      observerRef.current = null;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyOverrides, scheduleApply]);

  // Re-apply immediately whenever overrides, language, or page change
  useEffect(() => {
    scheduleApply();
    const timer = window.setTimeout(applyOverrides, 120);
    return () => window.clearTimeout(timer);
  }, [overrides, lang, activePage, applyOverrides, scheduleApply]);

  // Close hover outline when edit mode turns off or dialog opens
  useEffect(() => {
    if (!editMode || !isAdmin || activePage === 'admin' || editing || manageOpen) {
      setHoverRect(null);
    }
  }, [editMode, isAdmin, activePage, editing, manageOpen]);

  // Escape key closes modals
  useEffect(() => {
    if (!editing && !manageOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editing) setEditing(null);
        else if (manageOpen) onCloseManage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing, manageOpen, onCloseManage]);

  // Global hover highlight & click-to-edit capture when Direct Edit Mode is ON
  useEffect(() => {
    if (!isAdmin || !editMode || activePage === 'admin') return;

    const handleMouseMove = (e: MouseEvent) => {
      if (editingOpenRef.current || manageOpenRef.current) {
        setHoverRect(null);
        return;
      }
      const target = e.target as Element | null;
      const textEl = getDirectTextElement(target);
      if (!textEl) {
        setHoverRect(null);
        return;
      }
      const r = textEl.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) {
        setHoverRect(null);
        return;
      }
      setHoverRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    };

    const handleScrollOrResize = () => {
      setHoverRect(null);
    };

    const handleClickCapture = (e: MouseEvent) => {
      if (editingOpenRef.current || manageOpenRef.current) return;
      const target = e.target as Element | null;
      if (!target || isSkippedElement(target)) return;

      const textNode = getTextNodeAtPoint(e.clientX, e.clientY, target);
      if (!textNode) return;

      e.preventDefault();
      e.stopPropagation();

      const trueOrigRaw =
        originalTextMapRef.current.get(textNode) ?? textNode.nodeValue ?? '';
      const normOrig = normalizeText(trueOrigRaw);
      if (!normOrig) return;

      const currentLang = langRef.current;
      const routeSlug = getRouteSlug();
      const {globalKey, pageKey} = buildKeys(currentLang, routeSlug, normOrig);
      const currentOverrides = overridesRef.current;

      const hasPage = Object.prototype.hasOwnProperty.call(
        currentOverrides,
        pageKey,
      );
      const hasGlobal = Object.prototype.hasOwnProperty.call(
        currentOverrides,
        globalKey,
      );
      const existingKey = hasPage ? pageKey : hasGlobal ? globalKey : null;
      const displayedText = existingKey
        ? currentOverrides[existingKey]
        : normOrig;

      setError('');
      setErrorDetails([]);
      setHoverRect(null);
      setDraftValue(displayedText);
      setEditing({
        lang: currentLang,
        routeSlug,
        originalText: normOrig,
        currentText: displayedText,
        globalKey,
        pageKey,
        scope: hasGlobal && !hasPage ? 'global' : 'page',
        existingKey,
      });
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('click', handleClickCapture, true);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('click', handleClickCapture, true);
    };
  }, [isAdmin, editMode, activePage]);

  const persistOverrides = async (
    nextOverrides: Record<string, string>,
    nextLabels: Record<string, string>,
    successText: string,
  ) => {
    if (!currentUser) return false;
    setSaving(true);
    setError('');
    setErrorDetails([]);
    try {
      const result = await saveSiteContent(
        {
          ...siteContent,
          textOverrides: nextOverrides,
          textOverrideLabels: nextLabels,
        },
        currentUser.displayName || currentUser.email,
      );
      if (!result.savedToCloud && !result.savedToServer) {
        const info = buildSaveErrorInfo(result, lang);
        setError(info.message);
        setErrorDetails(info.details);
        return false;
      }
      onSavedNotice(
        result.savedToCloud
          ? `${successText} (Đã đồng bộ Firebase Cloud)`
          : `${successText} (Đã lưu lên máy chủ website)`,
      );
      return true;
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as {code?: unknown}).code || '')
          : '';
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể lưu nội dung đã chỉnh sửa.',
      );
      if (code) {
        setErrorDetails([`Error code: ${code}`]);
      }
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleaned = draftValue.trim();
    if (!cleaned) {
      setError(
        lang === 'en'
          ? 'Text cannot be empty. Use "Reset to original" to restore default text.'
          : 'Nội dung không được để trống. Nhấn "Khôi phục mặc định" nếu muốn trả về chữ ban đầu.',
      );
      return;
    }

    const nextOverrides = {...overrides};
    const nextLabels = {...overrideLabels};
    const chosenKey =
      editing.scope === 'global' ? editing.globalKey : editing.pageKey;
    const oppositeKey =
      editing.scope === 'global' ? editing.pageKey : editing.globalKey;

    // Remove stale opposite-scope key if the admin switched scope
    if (editing.existingKey && editing.existingKey === oppositeKey) {
      delete nextOverrides[oppositeKey];
      delete nextLabels[oppositeKey];
    }

    if (cleaned === editing.originalText) {
      delete nextOverrides[chosenKey];
      delete nextLabels[chosenKey];
      const ok = await persistOverrides(
        nextOverrides,
        nextLabels,
        lang === 'en'
          ? 'Restored default text.'
          : 'Đã khôi phục nội dung mặc định.',
      );
      if (ok) setEditing(null);
      return;
    }

    nextOverrides[chosenKey] = cleaned.slice(0, 2000);
    nextLabels[chosenKey] = editing.originalText.slice(0, 160);

    const ok = await persistOverrides(
      nextOverrides,
      nextLabels,
      lang === 'en'
        ? 'Text updated live across the site.'
        : 'Đã cập nhật trực tiếp nội dung lên website.',
    );
    if (ok) setEditing(null);
  };

  const handleResetEditingKey = async () => {
    if (!editing || !editing.existingKey) return;
    const nextOverrides = {...overrides};
    const nextLabels = {...overrideLabels};
    delete nextOverrides[editing.pageKey];
    delete nextOverrides[editing.globalKey];
    delete nextLabels[editing.pageKey];
    delete nextLabels[editing.globalKey];
    const ok = await persistOverrides(
      nextOverrides,
      nextLabels,
      lang === 'en'
        ? 'Restored default text.'
        : 'Đã khôi phục chữ mặc định ban đầu.',
    );
    if (ok) setEditing(null);
  };

  const handleDeleteOverrideKey = async (key: string) => {
    const nextOverrides = {...overrides};
    const nextLabels = {...overrideLabels};
    delete nextOverrides[key];
    delete nextLabels[key];
    await persistOverrides(
      nextOverrides,
      nextLabels,
      lang === 'en'
        ? 'Removed custom text override.'
        : 'Đã xóa chỉnh sửa và khôi phục chữ mặc định.',
    );
  };

  const overrideEntries = useMemo(() => {
    const q = manageQuery.trim().toLowerCase();
    return Object.entries(overrides)
      .map(([key, value]) => {
        const meta = describeKeyScope(key);
        const origLabel = overrideLabels[key] || '';
        return {key, value, origLabel, ...meta};
      })
      .filter((item) => {
        if (!q) return true;
        return (
          item.value.toLowerCase().includes(q) ||
          item.origLabel.toLowerCase().includes(q) ||
          item.scope.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.scope.localeCompare(b.scope));
  }, [overrides, overrideLabels, manageQuery]);

  if (!isAdmin) return null;

  return (
    <>
      {/* Crisp fixed hover frame when Direct Edit Mode is ON */}
      {editMode && activePage !== 'admin' && hoverRect && !editing && !manageOpen && (
        <div
          data-direct-edit-ui="true"
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: Math.max(0, hoverRect.top - 2),
            left: Math.max(0, hoverRect.left - 2),
            width: hoverRect.width + 4,
            height: hoverRect.height + 4,
          }}
          className="pointer-events-none z-50 rounded-md border-2 border-dashed border-[#6EA82F] bg-[#A7D65E]/10 transition-all duration-75"
        >
          <span className="absolute -top-6 left-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A261B] text-[#A7D65E] text-[10px] font-semibold whitespace-nowrap shadow-sm">
            <Pencil className="w-2.5 h-2.5" />
            {lang === 'en' ? 'Click to edit' : 'Nhấn để sửa'}
          </span>
        </div>
      )}

      {/* Direct Text Edit Modal */}
      {editing && (
        <div
          data-direct-edit-ui="true"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setEditing(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#DCE4D0] max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E8E0] flex items-center justify-between gap-3 bg-[#F7F9F3]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#315C32]">
                  <Languages className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {editing.lang === 'en' ? 'English (EN)' : 'Tiếng Việt (VI)'}
                  </span>
                  <span className="text-[#94A396]">·</span>
                  <span className="text-[#556457] truncate">
                    {editing.routeSlug === 'home' ? '/' : `/${editing.routeSlug}`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1A261B] mt-0.5">
                  {lang === 'en'
                    ? 'Edit Text Directly'
                    : 'Chỉnh sửa chữ trực tiếp'}
                </h3>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditing(null)}
                aria-label={lang === 'en' ? 'Close' : 'Đóng'}
                className="p-1.5 rounded-lg text-[#556457] hover:bg-[#E7EBE0] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveText} className="p-5 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] space-y-1.5">
                  <div className="font-semibold leading-snug">{error}</div>
                  {errorDetails.length > 0 && (
                    <div className="pt-1.5 border-t border-[#FECACA]/80 font-mono text-[11px] leading-relaxed text-[#7F1D1D] break-words space-y-0.5">
                      {errorDetails.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="p-3 rounded-lg bg-[#FAFBF7] border border-[#E5E8E0]">
                <div className="text-[11px] font-semibold text-[#647366] mb-1">
                  {lang === 'en' ? 'Original text' : 'Nội dung gốc'}
                </div>
                <p className="text-xs text-[#415042] leading-relaxed max-h-24 overflow-y-auto break-words">
                  {editing.originalText}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A261B] mb-1.5">
                  {lang === 'en' ? 'New displayed text' : 'Nội dung hiển thị mới'}
                </label>
                <textarea
                  autoFocus
                  rows={editing.originalText.length > 90 ? 5 : 3}
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  maxLength={2000}
                  className="w-full px-3 py-2.5 text-sm text-[#1A261B] border border-[#C7D4B6] rounded-xl focus:outline-2 focus:outline-[#6EA82F]"
                />
                <div className="flex items-center justify-between text-[11px] text-[#647366] mt-1">
                  <span>
                    {lang === 'en'
                      ? 'Applies immediately to all visitors after saving.'
                      : 'Cập nhật ngay cho tất cả khách truy cập sau khi lưu.'}
                  </span>
                  <span>{draftValue.length}/2000</span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F4F7EF] border border-[#DDE5D2] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.scope === 'global'}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {...prev, scope: e.target.checked ? 'global' : 'page'}
                        : null,
                    )
                  }
                  className="mt-0.5 rounded border-[#CFE0B8] text-[#315C32]"
                />
                <div className="text-xs text-[#334134] leading-snug">
                  <div className="font-semibold">
                    {lang === 'en'
                      ? 'Apply to every page with this exact phrase'
                      : 'Áp dụng cho mọi trang có cùng từ ngữ này'}
                  </div>
                  <div className="text-[11px] text-[#5E6E60] mt-0.5">
                    {lang === 'en'
                      ? 'Unchecked: only update on the current page.'
                      : 'Bỏ chọn: chỉ thay đổi ở trang hiện tại để tránh ảnh hưởng vị trí khác.'}
                  </div>
                </div>
              </label>

              <div className="pt-2 border-t border-[#E5E8E0] flex flex-wrap items-center justify-between gap-2">
                {editing.existingKey ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleResetEditingKey}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'en' ? 'Reset to original' : 'Khôi phục mặc định'}
                    </span>
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 text-xs font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                  >
                    {lang === 'en' ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {saving
                        ? lang === 'en'
                          ? 'Saving...'
                          : 'Đang lưu...'
                        : lang === 'en'
                          ? 'Save Changes'
                          : 'Lưu thay đổi'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage All Saved Text Overrides Modal */}
      {manageOpen && (
        <div
          data-direct-edit-ui="true"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) onCloseManage();
          }}
        >
          <div className="bg-white rounded-2xl border border-[#DCE4D0] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E8E0] flex items-center justify-between gap-3 bg-[#F7F9F3]">
              <div>
                <h3 className="text-base font-bold text-[#1A261B]">
                  {lang === 'en'
                    ? `Edited Texts (${Object.keys(overrides).length})`
                    : `Danh sách chữ đã sửa trực tiếp (${Object.keys(overrides).length})`}
                </h3>
                <p className="text-xs text-[#556457] mt-0.5">
                  {lang === 'en'
                    ? 'Review or reset any text you changed across the website.'
                    : 'Xem lại hoặc khôi phục mặc định bất kỳ từ ngữ nào đã sửa trên mọi trang.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseManage}
                aria-label={lang === 'en' ? 'Close' : 'Đóng'}
                className="p-1.5 rounded-lg text-[#556457] hover:bg-[#E7EBE0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#EEF0EA]">
              <input
                type="text"
                value={manageQuery}
                onChange={(e) => setManageQuery(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Search edited words or page paths...'
                    : 'Tìm từ ngữ đã sửa hoặc đường dẫn trang...'
                }
                className="w-full px-3 py-2 text-xs border border-[#D8DFCE] rounded-lg"
              />
            </div>

            {error && (
              <div className="mx-4 mt-3 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] space-y-1.5">
                <div className="font-semibold leading-snug">{error}</div>
                {errorDetails.length > 0 && (
                  <div className="pt-1.5 border-t border-[#FECACA]/80 font-mono text-[11px] leading-relaxed text-[#7F1D1D] break-words space-y-0.5">
                    {errorDetails.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {overrideEntries.length === 0 ? (
                <div className="text-center py-10 text-sm text-[#647366]">
                  {lang === 'en'
                    ? 'No custom text edits yet. Turn on Direct Edit Mode and click any text on the site.'
                    : 'Chưa có từ ngữ nào được sửa. Hãy bật "Chỉnh sửa trực tiếp" rồi nhấn vào bất kỳ chữ nào trên website.'}
                </div>
              ) : (
                overrideEntries.map((item) => (
                  <div
                    key={item.key}
                    className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="text-[#315C32]">{item.lang}</span>
                        <span className="text-[#94A396]">·</span>
                        <span className="text-[#556457]">{item.scope}</span>
                      </div>
                      {item.origLabel && (
                        <div className="text-[11px] text-[#7A887C] line-through break-words">
                          {item.origLabel}
                        </div>
                      )}
                      <div className="text-xs font-medium text-[#1A261B] break-words">
                        {item.value}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDeleteOverrideKey(item.key)}
                      title={
                        lang === 'en' ? 'Restore default' : 'Khôi phục mặc định'
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] rounded-lg shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{lang === 'en' ? 'Reset' : 'Khôi phục'}</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
