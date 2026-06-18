// src/pages/VerifyOtp.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, RefreshCw, ArrowLeft } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-hot-toast';

const VerifyOtp = () => {
  const { verifyRegOtp, tempRegData, register, currentUser } = useShop();
  const { isDark } = useTheme();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to register if no temporary registration session exists
  useEffect(() => {
    if (currentUser) {
      navigate(location.state?.from || '/');
      return;
    }
    if (!tempRegData) {
      toast.error('No registration session found. Please register first.');
      navigate('/register');
    }
  }, [tempRegData, currentUser, navigate, location]);

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = (code = digits.join('')) => {
    if (code.length < 6) {
      toast.error('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      const success = await verifyRegOtp(code);
      setLoading(false);
      if (success) {
        navigate(location.state?.from || '/');
      }
    }, 800);
  };

  // Handle auto-submit when all digits are filled
  useEffect(() => {
    if (digits.every((d) => d !== '')) {
      handleVerify(digits.join(''));
    }
  }, [digits]);

  const handleChange = (index, value) => {
    // Only accept numeric inputs
    if (value && !/^[0-9]$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    // Auto-focus next box
    if (value && index < 5) {
      refs[index + 1].current.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newDigits = [...digits];
    [...pasted].forEach((ch, i) => { newDigits[i] = ch; });
    setDigits(newDigits);
    const nextEmpty = newDigits.findIndex(d => d === '');
    const focusIdx = nextEmpty === -1 ? 5 : nextEmpty;
    refs[focusIdx].current?.focus();
  };

  const handleKeyDown = (index, e) => {
    // Auto-focus previous box on backspace
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs[index - 1].current.focus();
    }
  };



  const handleResend = async () => {
    if (timer > 0 || !tempRegData) return;
    setDigits(['', '', '', '', '', '']);
    refs[0].current.focus();
    setTimer(60);
    // Call register again to generate a new OTP
    await register(tempRegData.fullName, tempRegData.email, tempRegData.phone, tempRegData.password);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse at top, #1a1a2e 0%, #0d0d14 60%)'
          : 'radial-gradient(ellipse at top, #f0f2ff 0%, #e8eaf6 60%)',
      }}
    >
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-30"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-30"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Card */}
      <div
        className="relative z-10 w-full max-w-[420px] rounded-3xl p-8 sm:p-10"
        style={{
          background: isDark ? '#17171f' : '#ffffff',
          border: `1px solid ${isDark ? '#2a2a38' : '#e5e7eb'}`,
          boxShadow: isDark
            ? '0 40px 80px rgba(0,0,0,0.6)'
            : '0 20px 60px rgba(99,102,241,0.12), 0 4px 16px rgba(0,0,0,0.06)',
        }}
      >
        {/* Back to store link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 mb-6 text-xs font-medium no-underline transition-colors"
          style={{ color: isDark ? '#8e91a5' : '#6b7280' }}
        >
          <ArrowLeft size={13} />
          Back to TrendHive
        </Link>

        {/* Icon + heading */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
            <ShieldCheck size={26} color="#fff" strokeWidth={2} />
          </div>
          <h1
            className="text-2xl font-black tracking-tight mb-2"
            style={{ color: isDark ? '#f3f4f6' : '#111827' }}
          >
            Security Verification
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: isDark ? '#8e91a5' : '#6b7280' }}>
            Enter the 6-digit code sent to{' '}
            <span className="font-semibold" style={{ color: isDark ? '#b8bac7' : '#374151' }}>
              {tempRegData?.email || 'your email'}
            </span>
          </p>
        </div>

        {/* Divider */}
        <div className="h-px mb-7" style={{ background: isDark ? '#2a2a38' : '#f3f4f6' }} />

        {/* OTP Input Boxes */}
        <div className="flex justify-center gap-2.5 mb-6">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={refs[index]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="w-12 h-14 text-center text-xl font-bold rounded-xl outline-none transition-all duration-200"
              style={{
                background: isDark ? '#1e1e28' : '#f9fafb',
                border: `2px solid ${digit ? (isDark ? '#6366f1' : '#6366f1') : (isDark ? '#2a2a38' : '#e5e7eb')}`,
                color: isDark ? '#f3f4f6' : '#111827',
                boxShadow: digit ? (isDark ? '0 0 0 3px rgba(99,102,241,0.2)' : '0 0 0 3px rgba(99,102,241,0.1)') : 'none',
              }}
            />
          ))}
        </div>

        {/* Timer / Resend */}
        <div className="text-center text-sm mb-6">
          {timer > 0 ? (
            <span style={{ color: isDark ? '#8e91a5' : '#9ca3af' }}>
              Resend code in{' '}
              <span className="font-bold" style={{ color: isDark ? '#b8bac7' : '#374151' }}>
                {timer}s
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 font-semibold text-sm bg-transparent border-none cursor-pointer transition-colors"
              style={{ color: '#6366f1' }}
            >
              <RefreshCw size={13} />
              Resend Verification Code
            </button>
          )}
        </div>

        {/* Verify Button */}
        <button
          onClick={() => handleVerify()}
          disabled={loading || digits.some((d) => d === '')}
          className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 border-none cursor-pointer"
          style={{
            background: loading || digits.some(d => d === '')
              ? (isDark ? '#2a2a38' : '#e5e7eb')
              : 'linear-gradient(135deg, #6366f1, #a855f7)',
            color: loading || digits.some(d => d === '')
              ? (isDark ? '#8e91a5' : '#9ca3af')
              : '#ffffff',
            boxShadow: loading || digits.some(d => d === '')
              ? 'none'
              : '0 8px 24px rgba(99,102,241,0.35)',
          }}
        >
          {loading ? (
            <div className="w-5 h-5 rounded-full border-2 animate-spin"
              style={{ borderColor: isDark ? '#3a3a4a' : '#d1d5db', borderTopColor: isDark ? '#8e91a5' : '#9ca3af' }} />
          ) : (
            <>
              Verify &amp; Sign In
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <p className="text-xs text-center mt-5 leading-relaxed" style={{ color: isDark ? '#5c5c70' : '#9ca3af' }}>
          Didn't receive it? Check your spam folder or{' '}
          <Link to="/register" className="font-semibold no-underline" style={{ color: '#6366f1' }}>
            go back
          </Link>
          {' '}to re-enter your email.
        </p>
      </div>
    </div>
  );
};

export default VerifyOtp;
