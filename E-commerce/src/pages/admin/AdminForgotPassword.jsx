// src/pages/admin/AdminForgotPassword.jsx
import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { ShieldCheck, Mail, Eye, EyeOff, ArrowLeft, CheckCircle, AlertCircle, Sun, Moon } from 'lucide-react';
import '../../components/admin/admin.css';

/**
 * Three-step admin password reset:
 *  Step 1 — Enter admin email
 *  Step 2 — Enter 6-digit OTP (shown in demo banner)
 *  Step 3 — Set new password
 */
const AdminForgotPassword = () => {
  const { adminUser, adminForgotPassword, adminVerifyOtp, adminResetPassword, adminLoginWithOtpSession, theme, toggleTheme } = useAdminAuth();
  const navigate = useNavigate();
  const isLight = theme === 'light';

  const [step, setStep]               = useState(1); // 1 | 2 | 3 | 4 (success)
  const [email, setEmail]             = useState('');
  const [otp, setOtp]                 = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPw, setConfirmPw]     = useState('');
  const [demoOtp, setDemoOtp]         = useState('');  // shown in the demo banner
  const [showPw, setShowPw]           = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [verifiedUser, setVerifiedUser] = useState(null);

  if (adminUser) return <Navigate to="/admin" replace />;

  // ── Password strength ──────────────────────────────────────────────────────
  const pwOk = newPassword.length >= 8
    && /[A-Z]/.test(newPassword)
    && /[0-9]/.test(newPassword)
    && /[^a-zA-Z0-9]/.test(newPassword);

  // ── Step handlers ──────────────────────────────────────────────────────────
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email) { setError('Please enter your admin email.'); return; }
    setLoading(true);
    const res = await adminForgotPassword(email);
    setLoading(false);
    if (!res.success) { setError(res.error); return; }
    setDemoOtp(res.otp);
    setStep(2);
    setError('');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) { setError('Please enter the OTP.'); return; }
    setLoading(true);
    const res = await adminVerifyOtp(email, otp);
    setLoading(false);
    if (!res.success) { setError(res.error); return; }
    setVerifiedUser(res.user);
    setStep(3);
    setError('');
  };

  const handleSkipPasswordReset = () => {
    if (verifiedUser) {
      adminLoginWithOtpSession(verifiedUser);
      navigate('/admin', { replace: true });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!pwOk) { setError('Password must be at least 8 chars with uppercase, number, and symbol.'); return; }
    if (newPassword !== confirmPw) { setError('Passwords do not match.'); return; }
    setLoading(true);
    const res = await adminResetPassword(email, otp, newPassword);
    setLoading(false);
    if (!res.success) { setError(res.error); return; }
    setStep(4);
    setError('');
  };

  return (
    <div className={`min-h-screen ${theme === 'light' ? 'admin-theme-light' : 'admin-theme-dark'} bg-[var(--admin-bg-base)] flex items-center justify-center font-sans p-4 transition-colors duration-300`}>

      {/* Gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[15%] -left-[10%] w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(120,120,120,0.04)_0%,transparent_65%)] rounded-full" />
        <div className="absolute -bottom-[15%] -right-[10%] w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(120,120,120,0.04)_0%,transparent_65%)] rounded-full" />
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-10 flex items-center gap-1.75 py-2 px-4 rounded-full border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-sub)] hover:border-[var(--admin-accent)] hover:text-[var(--admin-accent)] cursor-pointer text-xs font-medium transition-all duration-200 shadow-[var(--shadow-card)]"
      >
        {isLight ? <><Moon size={13} strokeWidth={1.75} /> Dark</> : <><Sun size={13} strokeWidth={1.75} /> Light</>}
      </button>

      {/* Card */}
      <div
        className="relative z-10 bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-3xl py-8 px-5 sm:py-9 sm:px-8 w-full max-w-[420px] transition-all duration-300"
        style={{
          boxShadow: isLight
            ? '0 20px 60px rgba(99,102,241,0.12), 0 4px 16px rgba(0,0,0,0.06)'
            : '0 40px 80px rgba(0,0,0,0.55)',
        }}
      >
        {/* Logo */}
        <div className="text-center mb-7">
          <div 
            className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
            style={{ background: 'var(--admin-gradient)' }}
          >
            <ShieldCheck size={24} color="#fff" strokeWidth={1.75} />
          </div>
          <h1 className="text-[22px] font-bold text-[var(--admin-text)] m-0 tracking-tight">Reset Admin Password</h1>
          <p className="text-[13px] text-[var(--admin-text-sub)] mt-1.5">
            {step === 1 && 'Enter your admin email to receive a verification code.'}
            {step === 2 && 'Enter the 6-digit code sent to your email.'}
            {step === 3 && 'Choose a strong new password.'}
            {step === 4 && 'Your password has been successfully reset.'}
          </p>
        </div>

        {/* Step indicator */}
        {step < 4 && (
          <div className="flex items-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div
                key={s}
                className={`flex-1 h-1 rounded-sm transition-colors duration-300 ${
                  s <= step ? 'bg-[var(--admin-accent)]' : 'bg-[var(--admin-border)]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 py-2.5 px-3.5 bg-red-500/10 border border-red-500/20 rounded-xl mb-4 text-[13px] text-red-500">
            <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {/* ── Step 1: Email ── */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-sub)] mb-1.5 tracking-wider uppercase">Admin Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  placeholder="admin@trendhive.com"
                  className="w-full bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl text-[var(--admin-text)] py-3 pr-3.5 pl-9 text-sm outline-none transition-colors duration-200 focus:border-[var(--admin-accent)]"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl border-none text-white font-bold text-sm transition-all duration-200 ${
                loading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:opacity-95'
              }`}
              style={{
                background: 'var(--admin-gradient)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              {loading ? 'Sending…' : 'Send Verification Code'}
            </button>
          </form>
        )}

        {/* ── Step 2: OTP ── */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            {/* Demo banner — in production this would be sent by email */}
            {demoOtp && (
              <div className="py-2.5 px-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-[var(--admin-text-sub)] leading-relaxed">
                <span className="font-bold text-amber-500">Demo OTP:</span>{' '}
                <code className="text-[18px] font-extrabold text-[var(--admin-text)] tracking-[0.15em]">{demoOtp}</code>
                <br />
                <span className="text-[11px] text-[var(--admin-text-muted)]">In production this would be sent to {email} · Valid 10 mins</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-sub)] mb-1.5 tracking-wider uppercase">6-Digit Verification Code</label>
              <input
                type="text"
                value={otp}
                onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                placeholder="000000"
                maxLength={6}
                className="w-full bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl text-[var(--admin-text)] py-3 px-3.5 text-2xl tracking-[0.3em] text-center font-bold outline-none transition-colors duration-200 focus:border-[var(--admin-accent)]"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className={`w-full py-3 rounded-xl border-none text-white font-bold text-sm transition-all duration-200 ${
                (loading || otp.length < 6)
                  ? 'cursor-not-allowed opacity-60 shadow-none'
                  : 'cursor-pointer hover:opacity-95'
              }`}
              style={{
                background: 'var(--admin-gradient)',
                boxShadow: (loading || otp.length < 6) ? 'none' : '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              {loading ? 'Verifying…' : 'Verify Code'}
            </button>
            <button
              type="button"
              onClick={() => { setStep(1); setOtp(''); setError(''); }}
              className="bg-transparent border-none text-[var(--admin-text-sub)] text-[13px] cursor-pointer underline hover:text-[var(--admin-accent)] transition-colors duration-200"
            >
              Change email
            </button>
          </form>
        )}

        {/* ── Step 3: New Password ── */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            {/* Skip Option */}
            <div className="flex justify-center mb-1">
              <button
                type="button"
                onClick={handleSkipPasswordReset}
                className="py-1.5 px-3.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text)] hover:border-[var(--admin-accent)] hover:bg-[var(--admin-bg-hover)] font-extrabold text-xs cursor-pointer transition-all duration-200"
              >
                Skip
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-sub)] mb-1.5 tracking-wider uppercase">New Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => { setNewPassword(e.target.value); setError(''); }}
                  placeholder="Min 8 chars, uppercase, number, symbol"
                  className="w-full bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl text-[var(--admin-text)] py-3 pr-10 pl-3.5 text-sm outline-none transition-colors duration-200 focus:border-[var(--admin-accent)]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-[var(--admin-text-muted)] hover:text-[var(--admin-accent)] transition-colors duration-200"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Strength indicators */}
              <div className="flex gap-1 mt-1.5">
                {[newPassword.length >= 8, /[A-Z]/.test(newPassword), /[0-9]/.test(newPassword), /[^a-zA-Z0-9]/.test(newPassword)].map((ok, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-[3px] rounded-[2px] transition-colors duration-200 ${
                      ok ? 'bg-green-500' : 'bg-[var(--admin-border)]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-1">8+ chars · uppercase · number · symbol</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-sub)] mb-1.5 tracking-wider uppercase">Confirm Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={e => { setConfirmPw(e.target.value); setError(''); }}
                placeholder="Re-enter new password"
                className={`w-full bg-[var(--admin-bg-elevated)] border rounded-xl text-[var(--admin-text)] py-3 px-3.5 text-sm outline-none transition-colors duration-200 ${
                  confirmPw && confirmPw !== newPassword
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[var(--admin-border)] focus:border-[var(--admin-accent)]'
                }`}
              />
              {confirmPw && confirmPw !== newPassword && (
                <p className="text-[11px] text-red-500 mt-1">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !pwOk || newPassword !== confirmPw}
              className={`w-full py-3 rounded-xl border-none text-white font-bold text-sm transition-all duration-200 ${
                (loading || !pwOk || newPassword !== confirmPw)
                  ? 'cursor-not-allowed opacity-60 shadow-none'
                  : 'cursor-pointer hover:opacity-95'
              }`}
              style={{
                background: 'var(--admin-gradient)',
                boxShadow: (loading || !pwOk || newPassword !== confirmPw) ? 'none' : '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        )}

        {/* ── Step 4: Success ── */}
        {step === 4 && (
          <div className="text-center py-2">
            <div className="w-14 h-14 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} color="#22c55e" />
            </div>
            <p className="text-sm text-[var(--admin-text-sub)] mb-5">
              Password reset successfully. You can now sign in with your new credentials.
            </p>
            <button
              onClick={() => navigate('/admin/login', { replace: true })}
              className="w-full py-3 hover:opacity-95 border-none rounded-xl text-white font-bold text-sm cursor-pointer transition-all duration-200"
              style={{
                background: 'var(--admin-gradient)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              Go to Admin Login
            </button>
          </div>
        )}

        {/* Back to login */}
        {step < 4 && (
          <div className="text-center mt-5">
            <Link
              to="/admin/login"
              className="text-[13px] text-[var(--admin-text-sub)] no-underline inline-flex items-center gap-1.25 hover:text-[var(--admin-accent)] transition-colors duration-200"
            >
              <ArrowLeft size={12} /> Back to Admin Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminForgotPassword;

