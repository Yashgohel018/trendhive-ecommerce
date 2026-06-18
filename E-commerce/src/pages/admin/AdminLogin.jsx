// src/pages/admin/AdminLogin.jsx
import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { ShieldCheck, Eye, EyeOff, LogIn, AlertCircle, Sun, Moon, Mail, Lock } from 'lucide-react';
import '../../components/admin/admin.css';

const AdminLogin = () => {
  const { adminUser, adminLogin, theme, toggleTheme } = useAdminAuth();
  const navigate = useNavigate();
  const t = getTokens(theme);
  const isLight = theme === 'light';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (adminUser) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    
    const result = await adminLogin(email, password);
    setLoading(false);
    
    if (result.success) {
      navigate('/admin', { replace: true });
    } else {
      setError(result.error);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'light' ? 'admin-theme-light' : 'admin-theme-dark'} bg-[var(--admin-bg-base)] flex items-center justify-center font-sans p-4 transition-colors duration-300`}>
      {/* Gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[15%] -left-[10%] w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(120,120,120,0.04)_0%,transparent_65%)] rounded-full" />
        <div className="absolute -bottom-[15%] -right-[10%] w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(120,120,120,0.04)_0%,transparent_65%)] rounded-full" />
      </div>

      {/* Theme toggle — top right */}
      <button
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-10 flex items-center gap-1.75 py-2 px-4 rounded-full border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-sub)] hover:border-[var(--admin-accent)] hover:text-[var(--admin-accent)] cursor-pointer text-xs font-medium transition-all duration-200 shadow-[var(--shadow-card)]"
      >
        {isLight ? <><Moon size={13} strokeWidth={1.75} /> Dark</> : <><Sun size={13} strokeWidth={1.75} /> Light</>}
      </button>

      {/* Card */}
      <div
        className="relative z-10 bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-3xl py-8 px-5 sm:py-11 sm:px-10 w-full max-w-[440px] transition-all duration-300"
        style={{
          boxShadow: isLight
            ? '0 20px 60px rgba(99,102,241,0.12), 0 4px 16px rgba(0,0,0,0.06)'
            : '0 40px 80px rgba(0,0,0,0.55)',
        }}
      >
        {/* Logo + heading */}
        <div className="text-center mb-7">
          <div className="w-16 h-16 bg-gradient-to-br from-neutral-800 to-neutral-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
            <ShieldCheck size={30} color="#fff" strokeWidth={2} />
          </div>
          <div className="text-[var(--admin-text)] text-2xl font-black tracking-tight leading-none mb-2">
            Admin Portal
          </div>
          <div className="text-[var(--admin-text-muted)] text-xs">
            Sign in with your administrator email and password credentials
          </div>
          <a href="/" className="inline-flex items-center gap-1 mt-2.5 text-[var(--admin-text-muted)] text-xs no-underline hover:text-[var(--admin-accent)] transition-colors duration-200">
            ← Back to TrendHive store
          </a>
        </div>

        {/* Divider */}
        <div className="h-px bg-[var(--admin-border)] mb-6" />

        {/* Error alert */}
        {error && (
          <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl py-3 px-4 mt-1 mb-5 text-red-500 text-xs">
            <AlertCircle size={15} strokeWidth={2} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-[var(--admin-text-muted)] text-xs font-semibold mb-2.5 tracking-wide">Admin Email</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]" />
              <input
                type="email" 
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }} 
                required
                placeholder="admin@trendhive.com"
                className={`w-full bg-[var(--admin-bg-elevated)] border rounded-xl text-[var(--admin-text)] py-3 pr-3.5 pl-10 text-sm outline-none transition-all duration-200 ${
                  error ? 'border-red-500/30' : 'border-[var(--admin-border)] focus:border-[var(--admin-accent)]'
                }`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="block text-[var(--admin-text-muted)] text-xs font-semibold tracking-wide">Password</label>
              <Link
                to="/admin/forgot-password"
                className="text-xs text-[var(--admin-accent-blue)] bg-transparent border-none cursor-pointer font-semibold hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                required
                placeholder="••••••••"
                className={`w-full bg-[var(--admin-bg-elevated)] border rounded-xl text-[var(--admin-text)] py-3 pr-11 pl-10 text-sm outline-none transition-all duration-200 ${
                  error ? 'border-red-500/30' : 'border-[var(--admin-border)] focus:border-[var(--admin-accent)]'
                }`}
              />
              <button
                type="button" 
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-none text-[var(--admin-text-muted)] cursor-pointer flex items-center p-0"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit" 
            disabled={loading}
            className={`mt-2 py-3.5 rounded-xl border-none text-white font-extrabold text-sm flex items-center justify-center gap-2.5 transition-all duration-200 tracking-tight ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            style={{
              background: loading ? 'var(--admin-bg-elevated)' : 'var(--admin-gradient)',
              color: loading ? 'var(--admin-text-muted)' : '#fff',
              boxShadow: loading ? 'none' : '0 6px 20px rgba(0,0,0,0.15)',
            }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-[var(--admin-border)] rounded-full animate-spin" style={{ borderTopColor: 'var(--admin-accent)' }} />
                Signing In...
              </>
            ) : (
              <><LogIn size={18} strokeWidth={2} /> Sign In</>
            )}
          </button>
        </form>

        <div className="text-[var(--admin-text-muted)] text-[11px] text-center mt-6 leading-relaxed">
          This portal is restricted to authorized administrators only. Unauthorized access attempts are logged.
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
