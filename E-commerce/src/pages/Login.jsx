// src/pages/Login.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowRight, ArrowLeft, X, AlertCircle, ShieldAlert } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { toast } from 'react-hot-toast';
import usePageMeta from '../hooks/usePageMeta';

const Login = () => {
  usePageMeta('Sign In', 'Sign in to your TrendHive account to shop, track orders and manage your wishlist.');
  const { login, loginWithGoogle } = useShop();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Real Google Sign-In states
  const [useSandbox, setUseSandbox] = useState(true);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleCustomMode, setGoogleCustomMode] = useState(false);
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');

  // Redirect back to referring page or Home
  const redirectPath = location.state?.from || '/';

  // Decode Google Credential JWT locally without dependencies
  const decodeGoogleToken = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Failed to decode Google JWT payload:', error);
      return null;
    }
  };

  // Callback after successful real Google authentication
  const handleGoogleCredentialResponse = (response) => {
    setLoading(true);
    const payload = decodeGoogleToken(response.credential);
    
    if (payload) {
      const googleUser = {
        fullName: payload.name || `${payload.given_name} ${payload.family_name}`,
        email: payload.email,
        phone: '9999999999', // Default placeholder for OAuth
        avatar: payload.picture, // Actual Google Profile Photo
      };

      setTimeout(async () => {
        const success = await loginWithGoogle(googleUser);
        setLoading(false);
        if (success) {
          navigate(redirectPath);
        }
      }, 600);
    } else {
      setLoading(false);
      toast.error('Google Sign-In failed. Unable to decode account information.');
    }
  };

  // Google GSI script polling & initialization
  useEffect(() => {
    let active = true;

    const checkAndInitGoogle = () => {
      const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      const clientId = rawClientId ? rawClientId.trim() : '';
      const isConfigured = clientId && !clientId.includes('your-google-client-id') && clientId !== '';

      if (!isConfigured) {
        if (active) setUseSandbox(true);
        return;
      }

      if (window.google?.accounts?.id) {
        try {
          // Initialize SDK
          console.log('Initializing Google GSI with Client ID:', clientId);
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleGoogleCredentialResponse,
            cancel_on_tap_outside: true,
          });

          // Render official button if container is present
          const container = document.getElementById('google-signin-btn-container');
          if (container) {
            window.google.accounts.id.renderButton(container, {
              theme: 'outline',
              size: 'large',
              width: 360,
              shape: 'rectangular',
              text: 'signin_with',
            });
          }
          
          if (active) setUseSandbox(false);
        } catch (err) {
          console.error('Failed to initialize Google Sign-In SDK:', err);
          if (active) setUseSandbox(true);
        }
      } else {
        // Script not loaded yet, retry in 300ms
        setTimeout(checkAndInitGoogle, 300);
      }
    };

    checkAndInitGoogle();

    return () => {
      active = false;
    };
  }, [useSandbox]);

  // Sandbox Chooser modal operations
  const getGoogleAccountsList = () => {
    const registered = JSON.parse(localStorage.getItem('trendhive_registered_users') || '[]');
    const presets = [
      {
        fullName: 'Jane Google',
        email: 'jane.google@gmail.com',
        phone: '9888877777',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
      }
    ];
    
    const userChoices = registered.map(u => ({
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      avatar: u.avatar || null,
    }));
    
    const all = [...presets, ...userChoices];
    const unique = [];
    const seen = new Set();
    for (const item of all) {
      if (!seen.has(item.email.toLowerCase())) {
        seen.add(item.email.toLowerCase());
        unique.push(item);
      }
    }
    return unique;
  };

  const handleSelectGoogleAccount = (acc) => {
    setLoading(true);
    setGoogleModalOpen(false);
    setTimeout(async () => {
      const success = await loginWithGoogle(acc);
      setLoading(false);
      if (success) {
        navigate(redirectPath);
      }
    }, 600);
  };

  const handleCustomGoogleSubmit = () => {
    if (!customGoogleName.trim() || !customGoogleEmail.trim()) {
      toast.error('Please enter name and email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customGoogleEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    const newAcc = {
      fullName: customGoogleName.trim(),
      email: customGoogleEmail.trim().toLowerCase(),
      phone: '9999999999',
      avatar: null,
    };

    setGoogleModalOpen(false);
    setGoogleCustomMode(false);
    setCustomGoogleName('');
    setCustomGoogleEmail('');
    
    setLoading(true);
    setTimeout(async () => {
      const success = await loginWithGoogle(newAcc);
      setLoading(false);
      if (success) {
        navigate(redirectPath);
      }
    }, 600);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      const success = await login(email, password);
      setLoading(false);
      if (success) {
        navigate(redirectPath);
      }
    }, 800);
  };

  const handleGoogleLogin = () => {
    setGoogleModalOpen(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-dark-50/50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-dark-100 shadow-xl">

        {/* Back to store */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-dark-400 hover:text-primary-600 transition-colors no-underline mb-2"
        >
          <ArrowLeft size={13} />
          Back to TrendHive
        </Link>
        
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center shadow-md shadow-dark-100 mx-auto mb-4">
            <LogIn size={22} className="text-white" />
          </div>
          <h2 className="font-sans text-2xl font-black text-dark-950 tracking-tight">
            Sign In to TrendHive
          </h2>
          <p className="text-sm text-dark-500 mt-2">
            Enter your details below to access your account
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Email field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-sm font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dark-200"></div>
          </div>
          <div className="relative flex justify-center text-xs font-bold uppercase tracking-wider">
            <span className="bg-white px-3 text-dark-400">Or Continue With</span>
          </div>
        </div>

        {/* Google Authentication Section */}
        {useSandbox ? (
          <div className="space-y-4">
            {/* Warning banner indicating setup status */}
            <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="text-neutral-600 w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-dark-700 leading-normal">
                <span className="font-bold text-dark-900 block mb-0.5">Real Sign-In Pending ID Setup</span>
                Configure <code className="bg-neutral-100 text-neutral-850 px-1 py-0.5 rounded font-mono font-bold">VITE_GOOGLE_CLIENT_ID</code> in your <code className="bg-neutral-100 text-neutral-850 px-1 py-0.5 rounded font-mono font-bold">.env</code> to activate real verification. Using developer sandbox:
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3 border border-dark-200 hover:border-dark-400 hover:bg-dark-50 text-dark-700 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-3 bg-white hover:shadow-sm"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.67 0 3.17.58 4.35 1.71l3.25-3.25C17.65 1.58 14.99 1 12 1 7.37 1 3.44 3.66 1.48 7.56l3.86 3c.96-2.88 3.66-4.52 6.66-4.52z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.02 3.7-4.99 3.7-8.63z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.34 14.44a7.16 7.16 0 0 1 0-4.88l-3.86-3a11.96 11.96 0 0 0 0 10.88l3.86-3z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.9c-1.1.74-2.52 1.18-4.23 1.18-3 0-5.7-1.64-6.66-4.52l-3.86 3C3.44 20.34 7.37 23 12 23z"
                />
              </svg>
              Use Sandbox Google Chooser
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-center text-[10px] font-bold text-green-600 uppercase tracking-widest flex items-center justify-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
              Real Google Sign-In SDK Loaded
            </div>
            {/* Official SDK rendered button container */}
            <div className="flex justify-center w-full min-h-[46px]" id="google-signin-btn-container" />
            <div className="text-center mt-1">
              <button
                type="button"
                onClick={() => setUseSandbox(true)}
                className="text-[11px] text-dark-400 hover:text-primary-600 underline font-semibold transition-colors"
              >
                Having trouble with Google Sign-In? Switch to Sandbox Chooser
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-sm text-dark-500 mt-6">
          New to TrendHive?{' '}
          <Link
            to="/register"
            className="font-bold text-primary-600 hover:text-primary-700 underline transition-colors"
          >
            Create Account
          </Link>
        </p>
      </div>

      {/* ── Simulated Google Account Chooser Modal ────────────────── */}
      {googleModalOpen && (
        <div className="fixed inset-0 z-[100] bg-dark-950/60 backdrop-blur-[1.5px] flex items-center justify-center p-4 animate-fade-in font-sans">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-dark-100 animate-slide-up relative">
            {/* Close Button */}
            <button
              onClick={() => {
                setGoogleModalOpen(false);
                setGoogleCustomMode(false);
              }}
              className="absolute right-6 top-6 p-1.5 rounded-lg hover:bg-dark-50 text-dark-400 hover:text-dark-700 transition-colors"
            >
              <X size={18} />
            </button>

            {/* Google Logo */}
            <div className="flex justify-center mb-5">
              <svg className="w-8 h-8" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.67 0 3.17.58 4.35 1.71l3.25-3.25C17.65 1.58 14.99 1 12 1 7.37 1 3.44 3.66 1.48 7.56l3.86 3c.96-2.88 3.66-4.52 6.66-4.52z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.02 3.7-4.99 3.7-8.63z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.34 14.44a7.16 7.16 0 0 1 0-4.88l-3.86-3a11.96 11.96 0 0 0 0 10.88l3.86-3z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.9c-1.1.74-2.52 1.18-4.23 1.18-3 0-5.7-1.64-6.66-4.52l-3.86 3C3.44 20.34 7.37 23 12 23z"
                />
              </svg>
            </div>

            {/* Choose account screen */}
            {!googleCustomMode ? (
              <div className="space-y-5">
                <div className="text-center">
                  <h3 className="font-sans text-lg font-bold text-dark-900 leading-snug">
                    Choose an account
                  </h3>
                  <p className="text-xs text-dark-400 mt-1">
                    to continue to <span className="font-semibold text-primary-600">TrendHive</span>
                  </p>
                </div>

                {/* Account List */}
                <div className="max-h-60 overflow-y-auto divide-y divide-dark-100 pr-1 select-none scrollbar-hide">
                  {getGoogleAccountsList().map((acc, index) => (
                    <button
                      key={index}
                      onClick={() => handleSelectGoogleAccount(acc)}
                      className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-dark-50/70 px-2 rounded-xl transition-colors group"
                    >
                      {acc.avatar ? (
                        <img src={acc.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-dark-100 flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm flex-shrink-0">
                          {acc.fullName.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-dark-800 group-hover:text-dark-950 transition-colors leading-tight truncate">{acc.fullName}</p>
                        <p className="text-xs text-dark-400 truncate mt-0.5">{acc.email}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Add Another Account Link */}
                <button
                  type="button"
                  onClick={() => setGoogleCustomMode(true)}
                  className="w-full py-3 border border-dashed border-dark-200 hover:border-primary-400 hover:text-primary-605 text-primary-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center"
                >
                  Use Another Account
                </button>
              </div>
            ) : (
              /* Custom Account Entry Form */
              <div className="space-y-5 animate-fade-in">
                <div className="text-center">
                  <h3 className="font-sans text-lg font-bold text-dark-900 leading-snug">
                    Sign in with Google
                  </h3>
                  <p className="text-xs text-dark-400 mt-1">
                    Enter any Google account details to simulate
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customGoogleName}
                      onChange={(e) => setCustomGoogleName(e.target.value)}
                      placeholder="John Smith"
                      className="w-full px-3.5 py-2.5 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1">
                      Google Email
                    </label>
                    <input
                      type="email"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      placeholder="john.smith@gmail.com"
                      className="w-full px-3.5 py-2.5 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleCustomMode(false);
                      setCustomGoogleName('');
                      setCustomGoogleEmail('');
                    }}
                    className="w-1/2 py-3 border border-dark-200 hover:bg-dark-50 text-dark-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleCustomGoogleSubmit}
                    className="w-1/2 py-3 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
