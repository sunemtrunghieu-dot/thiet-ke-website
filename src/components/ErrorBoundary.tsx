import {Component} from 'react';
import type {ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Đã xảy ra lỗi không mong muốn.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E8E0] rounded-2xl p-7 space-y-4">
            <h1 className="font-display text-xl font-bold text-[#1A261B]">
              Không thể tải dữ liệu hệ thống
            </h1>
            <p className="text-sm text-[#556457] leading-relaxed">
              Vui lòng tải lại trang hoặc kiểm tra quyền truy cập tài khoản của
              bạn.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
