// src/pages/ForgotPassword.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { toast } from 'react-hot-toast';

const ForgotPassword = () => {
  const { forgotPassword } = useShop();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const success = forgotPassword(email);
      setLoading(false);
      if (success) {
        setSent(true);
      }
    }, 800);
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
            <KeyRound size={22} className="text-white" />
          </div>
          <h2 className="font-sans text-2xl font-black text-dark-950 tracking-tight">
            Reset Your Password
          </h2>
          <p className="text-sm text-dark-500 mt-2">
            We will send a simulated recovery link to reset your password.
          </p>
        </div>

        {sent ? (
          /* Success State */
          <div className="space-y-6 text-center animate-fade-in">
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-sm leading-relaxed">
              We have dispatched a simulated recovery email to <b>{email}</b>. Please review the temporary link shown in the system toast message on your screen.
            </div>
            <button
              onClick={() => setSent(false)}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline transition-colors uppercase tracking-wider"
            >
              <ArrowLeft size={13} />
              Try another email
            </button>
          </div>
        ) : (
          /* Input Form */
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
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
                  Send Recovery Link
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="text-center mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 font-bold text-xs uppercase text-dark-500 hover:text-dark-950 transition-colors tracking-wider"
          >
            <ArrowLeft size={13} />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
