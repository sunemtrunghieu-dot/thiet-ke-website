import {Component} from 'react';
import type {ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

function getActiveLang(): 'vi' | 'en' {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem('ltt_lang_v2');
      if (saved === 'vi' || saved === 'en') return saved;
    } catch {
      // Ignore storage access errors
    }
    if (document.documentElement.lang === 'vi') return 'vi';
  }
  return 'en';
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    const isEn = getActiveLang() === 'en';
    return {
      hasError: true,
      message:
        error.message ||
        (isEn
          ? 'An unexpected error occurred.'
          : 'Đã xảy ra lỗi không mong muốn.'),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isEn = getActiveLang() === 'en';
      return (
        <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E8E0] rounded-2xl p-7 space-y-4">
            <h1 className="font-display text-xl font-bold text-[#1A261B]">
              {isEn
                ? 'Unable to load application data'
                : 'Không thể tải dữ liệu hệ thống'}
            </h1>
            <p className="text-sm text-[#556457] leading-relaxed">
              {isEn
                ? 'Please reload the page or check your account permissions.'
                : 'Vui lòng tải lại trang hoặc kiểm tra quyền truy cập tài khoản của bạn.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
            >
              {isEn ? 'Reload page' : 'Tải lại trang'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
