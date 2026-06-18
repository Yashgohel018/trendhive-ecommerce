// src/components/admin/AdminErrorBoundary.jsx
import { Component } from 'react';

class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[AdminErrorBoundary]', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      const { error, errorInfo } = this.state;
      return (
        <div className="min-h-screen bg-[#0f0f15] flex items-center justify-center font-sans p-6">
          <div className="bg-[#17171f] border border-red-500/20 rounded-2xl p-8 max-w-[720px] w-full">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-xl">⚠️</div>
              <div>
                <div className="text-red-500 font-extrabold text-base">Admin Panel Error</div>
                <div className="text-[#9191a8] text-xs mt-0.5">A rendering error was caught. See details below.</div>
              </div>
            </div>

            <div className="bg-[#0f0f15] rounded-xl py-3 px-4 mb-4">
              <div className="text-red-500 font-mono text-[13px] break-all">
                {error?.name}: {error?.message}
              </div>
            </div>

            {errorInfo?.componentStack && (
              <details className="mb-5">
                <summary className="text-[#9191a8] text-xs cursor-pointer mb-2">Component stack trace</summary>
                <pre className="text-[#5c5c70] text-[11px] overflow-auto max-h-[200px] bg-[#0f0f15] rounded-lg p-3">
                  {errorInfo.componentStack}
                </pre>
              </details>
            )}

            <div className="flex gap-2.5">
              <button
                onClick={() => { this.setState({ hasError: false, error: null, errorInfo: null }); window.location.reload(); }}
                className="py-2.5 px-5 rounded-xl border-none bg-black text-white font-bold cursor-pointer text-sm hover:opacity-95 transition-opacity"
              >
                Reload Page
              </button>
              <button
                onClick={() => { localStorage.removeItem('trendhive_admin_session'); window.location.href = '/admin/login'; }}
                className="py-2.5 px-5 rounded-xl border border-[#2a2a38] bg-transparent text-[#9191a8] font-semibold cursor-pointer text-sm hover:bg-[#2a2a38]/30 transition-colors"
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AdminErrorBoundary;

