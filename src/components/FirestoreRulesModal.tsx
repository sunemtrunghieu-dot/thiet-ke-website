import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import firebaseConfig from '../../firebase-applet-config.json';
import {useLanguage} from '../i18n';
import {fetchFirestoreRulesText} from '../services/cmsSync';
import {
  syncAllOverridesToFirestore,
  testFirestorePublishStatus,
} from '../services/firestoreStore';
import type {PublicUser} from '../types';

interface FirestoreRulesModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: PublicUser;
}

const CONSOLE_DB_SEGMENT =
  firebaseConfig.firestoreDatabaseId &&
  firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : '-default-';
const FIREBASE_CONSOLE_RULES_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${CONSOLE_DB_SEGMENT}/rules`;

export function FirestoreRulesModal({
  open,
  onClose,
  currentUser,
}: FirestoreRulesModalProps) {
  const {lang} = useLanguage();
  const [rulesText, setRulesText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusOk, setStatusOk] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setStatusMsg('');
    setStatusOk(null);
    fetchFirestoreRulesText()
      .then((text) => {
        if (!cancelled) setRulesText(text);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message
              ? err.message
              : 'Không thể tải tệp firestore.rules.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!rulesText) return;
    try {
      await navigator.clipboard.writeText(rulesText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError(
        lang === 'en'
          ? 'Browser blocked clipboard copy. Please select all inside the box below and copy manually.'
          : 'Trình duyệt chặn sao chép tự động. Vui lòng chọn toàn bộ nội dung trong khung bên dưới và nhấn Ctrl+C.',
      );
    }
  };

  const handleCheckAndSync = async () => {
    setChecking(true);
    setSyncing(true);
    setError('');
    setStatusMsg('');
    try {
      const status = await testFirestorePublishStatus();
      if (!status.siteContentReady || !status.newsReady) {
        setStatusOk(false);
        setStatusMsg(
          lang === 'en'
            ? 'Firestore rules are not published yet on Firebase Console. Your edits remain safely stored on the application server, and will sync to Firebase once published.'
            : 'Quy tắc Firestore mới chưa được Publish trên Firebase Console. Các nội dung bạn đã lưu vẫn đang an toàn trên máy chủ website; hãy dán quy tắc và nhấn Publish trước rồi kiểm tra lại.',
        );
        return;
      }

      const synced = await syncAllOverridesToFirestore(
        currentUser.displayName || currentUser.email,
      );
      setStatusOk(true);
      setStatusMsg(
        lang === 'en'
          ? `Firestore rules verified! Synced ${synced.productsSyncedCount} product(s), ${synced.newsSyncedCount} article(s), and homepage content: ${synced.siteContentSynced ? 'Yes' : 'Up to date'}.`
          : `Đã xác nhận Quy tắc Firestore hoạt động! Đồng bộ thành công ${synced.productsSyncedCount} sản phẩm, ${synced.newsSyncedCount} bài viết${synced.siteContentSynced ? ' và nội dung Trang chủ' : ''} lên Firebase Cloud.`,
      );
    } catch (err) {
      setStatusOk(false);
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể kiểm tra hoặc đồng bộ Firestore lúc này.',
      );
    } finally {
      setChecking(false);
      setSyncing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="firestore-rules-modal-title"
        data-direct-edit-ui="true"
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EEF0EA] pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="firestore-rules-modal-title"
                className="font-display text-xl font-bold text-[#1A261B]"
              >
                {lang === 'en'
                  ? 'Publish Firestore Security Rules & Sync Cloud'
                  : 'Xuất bản Quy tắc Firestore & Đồng bộ Đám mây'}
              </h3>
              <p className="text-xs text-[#556457] mt-1 leading-relaxed">
                {lang === 'en'
                  ? 'Your edits are already saved locally on the app server so nothing is lost. Publish the updated rules below in Firebase Console to enable real-time cloud sync across all devices.'
                  : 'Mọi thay đổi bạn bấm Lưu đều đã được lưu an toàn ngay trên máy chủ website để không mất dữ liệu. Hãy xuất bản quy tắc bên dưới trên Firebase Console để bật đồng bộ đám mây Firebase.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close' : 'Đóng'}
            className="p-1.5 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Project Identifiers & 3-Step Guide */}
        <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] space-y-3 text-xs text-[#334134]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <div>
              <span className="text-[#5E6E60]">Project ID:</span>{' '}
              <span className="font-mono font-semibold text-[#1A261B]">
                {firebaseConfig.projectId}
              </span>
            </div>
            <div>
              <span className="text-[#5E6E60]">Database ID:</span>{' '}
              <span className="font-mono font-semibold text-[#1A261B]">
                {firebaseConfig.firestoreDatabaseId}
              </span>
            </div>
          </div>

          <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
            <li>
              {lang === 'en'
                ? 'Click "Copy firestore.rules" below to copy the full security ruleset.'
                : 'Nhấn nút "Sao chép toàn bộ firestore.rules" bên dưới.'}
            </li>
            <li>
              {lang === 'en'
                ? 'Open Firebase Console Rules tab, replace the old editor content, and click Publish.'
                : 'Mở trang Quy tắc Firebase Console, xóa nội dung cũ, dán đè toàn bộ nội dung vừa sao chép và nhấn Publish.'}
            </li>
            <li>
              {lang === 'en'
                ? 'Return here and click "Verify & Sync to Firestore" to push all saved edits to the cloud.'
                : 'Quay lại đây và nhấn "Kiểm tra & Đồng bộ lên Firestore" để đẩy toàn bộ dữ liệu đã lưu lên đám mây.'}
            </li>
          </ol>

          <p className="text-[11px] text-[#5E6E60]">
            {lang === 'en'
              ? 'Please review the generated rules carefully before publishing or sharing your application broadly.'
              : 'Khuyến nghị kiểm tra lại nội dung quy tắc bảo mật trước khi xuất bản hoặc chia sẻ rộng rãi.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!rulesText || loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-50 rounded-lg cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {copied
                ? lang === 'en'
                  ? 'Copied firestore.rules!'
                  : 'Đã sao chép firestore.rules!'
                : lang === 'en'
                  ? 'Copy firestore.rules'
                  : 'Sao chép toàn bộ firestore.rules'}
            </span>
          </button>

          <a
            href={FIREBASE_CONSOLE_RULES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>
              {lang === 'en'
                ? 'Open Firebase Console Rules'
                : 'Mở Firebase Console (Firestore Rules)'}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCheckAndSync}
            disabled={checking || syncing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] border border-[#CFE0B8] rounded-lg cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>
              {checking
                ? lang === 'en'
                  ? 'Checking & Syncing...'
                  : 'Đang kiểm tra & đồng bộ...'
                : lang === 'en'
                  ? 'Verify & Sync to Firestore'
                  : 'Kiểm tra & Đồng bộ lên Firestore'}
            </span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {statusMsg && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 leading-relaxed ${
              statusOk
                ? 'bg-[#F2F7EA] border-[#CFE0B8] text-[#284D29]'
                : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Rules Preview Box */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#334134]">
            {lang === 'en' ? 'firestore.rules preview:' : 'Nội dung tệp firestore.rules:'}
          </div>
          <textarea
            readOnly
            rows={12}
            value={loading ? 'Đang tải firestore.rules...' : rulesText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full p-3 text-[11px] font-mono bg-[#182019] text-[#E6EFE2] border border-[#2C3A2E] rounded-xl leading-relaxed focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
