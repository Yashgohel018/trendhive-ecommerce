// src/pages/Checkout.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { ArrowLeft, ArrowRight, ShieldCheck, MapPin, Truck, CreditCard, ShoppingBag, Eye, Zap, Clock, Wallet, Banknote, Lock, Mail, User, Phone, EyeOff, ShieldAlert, UserPlus, X, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useRazorpay from '../hooks/useRazorpay';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm from '../components/checkout/StripePaymentForm';

// Load Stripe outside component (singleton, no re-init on re-render)
const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  : null;

const STATES = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Gujarat', 
  'West Bengal', 'Telangana', 'Rajasthan', 'Haryana', 'Kerala', 'Punjab'
];

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, cartSubtotal, appliedCoupon, setAppliedCoupon, placeOrder, currentUser, login, loginWithGoogle, register, coupons } = useShop();

  // If cart is empty, redirect back to products catalog
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  // Stepper State
  const [currentStep, setCurrentStep] = useState(1);

  // Address State
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'Home',
  });
  const [errors, setErrors] = useState({});

  // Delivery State
  const [deliveryOption, setDeliveryOption] = useState('standard'); // 'standard' | 'express' | 'sameday'

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'stripe' | 'paypal' | 'cod'

  // Payment loading and Stripe modal
  const [showSimModal, setShowSimModal] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);

  // Razorpay SDK hook
  const { isLoaded: rzpLoaded, openRazorpay } = useRazorpay();

  // Checkout Auth Interception States
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Sandbox Google Sign-In states
  const [useSandbox, setUseSandbox] = useState(true);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleCustomMode, setGoogleCustomMode] = useState(false);
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');

  // Register states
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Auto-prefill address if authenticated user has saved addresses
  useEffect(() => {
    if (currentUser && currentUser.addresses && currentUser.addresses.length > 0) {
      const defaultAddr = currentUser.addresses.find(a => a.isDefault) || currentUser.addresses[0];
      setAddressForm({
        fullName: defaultAddr.fullName || '',
        phone: defaultAddr.phone || '',
        addressLine1: defaultAddr.addressLine1 || '',
        addressLine2: defaultAddr.addressLine2 || '',
        city: defaultAddr.city || '',
        state: defaultAddr.state || '',
        pincode: defaultAddr.pincode || '',
        addressType: defaultAddr.addressType || 'Home',
      });
    }
  }, [currentUser]);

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
    setAuthLoading(true);
    const payload = decodeGoogleToken(response.credential);
    
    if (payload) {
      const googleUser = {
        fullName: payload.name || `${payload.given_name} ${payload.family_name}`,
        email: payload.email,
        phone: '9999999999', // Default placeholder for OAuth
        avatar: payload.picture, // Actual Google Profile Photo
      };

      setTimeout(() => {
        const success = loginWithGoogle(googleUser);
        setAuthLoading(false);
      }, 600);
    } else {
      setAuthLoading(false);
      toast.error('Google Sign-In failed. Unable to decode account information.');
    }
  };

  // Google GSI script polling & initialization inside Checkout
  useEffect(() => {
    if (currentUser) return;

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
          console.log('Initializing Google GSI inside Checkout with Client ID:', clientId);
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleGoogleCredentialResponse,
            cancel_on_tap_outside: true,
          });

          // Render button
          const container = document.getElementById('google-signin-btn-checkout-container');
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
          console.error('Failed to initialize Google Sign-In SDK inside Checkout:', err);
          if (active) setUseSandbox(true);
        }
      } else {
        setTimeout(checkAndInitGoogle, 300);
      }
    };

    checkAndInitGoogle();

    return () => {
      active = false;
    };
  }, [useSandbox, currentUser, authTab]);

  // Sandbox account chooser helper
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
    setAuthLoading(true);
    setGoogleModalOpen(false);
    setTimeout(() => {
      loginWithGoogle(acc);
      setAuthLoading(false);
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
    
    setAuthLoading(true);
    setTimeout(() => {
      loginWithGoogle(newAcc);
      setAuthLoading(false);
    }, 600);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    setAuthLoading(true);
    setTimeout(() => {
      const success = login(loginEmail, loginPassword);
      setAuthLoading(false);
    }, 800);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();

    // Validations
    if (!regForm.fullName.trim() || !regForm.email.trim() || !regForm.phone.trim() || !regForm.password || !regForm.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (regForm.fullName.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regForm.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(regForm.phone)) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }

    if (regForm.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    if (regForm.password !== regForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!regForm.termsAccepted) {
      toast.error('You must accept the Terms and Conditions');
      return;
    }

    setAuthLoading(true);
    setTimeout(() => {
      const success = register(regForm.fullName, regForm.email, regForm.phone, regForm.password);
      setAuthLoading(false);
      if (success) {
        navigate('/verify-otp', { state: { from: '/checkout' } });
      }
    }, 800);
  };

  // Prefill mock data helper
  const handlePrefillMockAddress = () => {
    setAddressForm({
      fullName: 'Jane Doe',
      phone: '9876543210',
      addressLine1: '404 Web Dev Tower, Phase 2',
      addressLine2: 'Connaught Place',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      addressType: 'Work',
    });
    setErrors({});
    toast.success('Prefilled address fields with mock profile');
  };

  // Step 1 Validation
  const validateAddress = () => {
    const newErrors = {};
    if (!addressForm.fullName.trim() || addressForm.fullName.length < 2) {
      newErrors.fullName = 'Full Name is required (min 2 chars)';
    }
    if (!addressForm.phone.trim() || !/^\d{10}$/.test(addressForm.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }
    if (!addressForm.addressLine1.trim() || addressForm.addressLine1.length < 5) {
      newErrors.addressLine1 = 'Address line 1 must be at least 5 chars';
    }
    if (!addressForm.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!addressForm.state) {
      newErrors.state = 'Please select a state';
    }
    if (!addressForm.pincode.trim() || !/^\d{6}$/.test(addressForm.pincode)) {
      newErrors.pincode = 'Pincode must be exactly 6 digits';
    } else if (addressForm.pincode.startsWith('9')) {
      newErrors.pincode = 'Sorry, delivery is not available for this pincode prefix';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (validateAddress()) {
        setCurrentStep(2);
        window.scrollTo(0, 0);
      } else {
        toast.error('Please fix form validation errors first');
      }
    } else if (currentStep === 2) {
      setCurrentStep(3);
      window.scrollTo(0, 0);
    } else if (currentStep === 3) {
      setCurrentStep(4);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((s) => Math.max(1, s - 1));
    window.scrollTo(0, 0);
  };

  // Costs Math — resolve coupon dynamically against live coupons state
  // If admin disabled the coupon after it was applied, discount drops to 0
  const matchedCoupon = (coupons || []).find(c => c.code === appliedCoupon && c.isActive);
  const couponDiscount = matchedCoupon
    ? matchedCoupon.type === 'PERCENTAGE'
      ? Math.round(cartSubtotal * (matchedCoupon.discountValue / 100))
      : Math.min(matchedCoupon.discountValue, cartSubtotal)
    : 0;
  // If a coupon was applied but admin disabled it, clear it — must be in useEffect, not render body
  useEffect(() => {
    if (appliedCoupon && !matchedCoupon) {
      setAppliedCoupon('');
    }
  }, [appliedCoupon, matchedCoupon, setAppliedCoupon]);

  const deliveryCostMap = {
    standard: 0,
    express: 99,
    sameday: 149,
  };
  const shippingFee = deliveryCostMap[deliveryOption];

  const codCharge = paymentMethod === 'cod' ? 40 : 0;

  const gstTax = Math.round((cartSubtotal - couponDiscount) * 0.12);

  const grandTotal = cartSubtotal - couponDiscount + shippingFee + codCharge + gstTax;

  // ── Payment Handlers ──────────────────────────────────────────────────────

  // COD: place order directly, no payment gateway
  const handleCODOrder = () => {
    const orderId = placeOrder(addressForm, deliveryOption, 'cod', grandTotal, cart);
    toast.success('Order placed! Pay on delivery.');
    navigate(`/checkout/success/${orderId}`, {
      state: { address: addressForm, delivery: deliveryOption, payment: 'cod', total: grandTotal },
    });
  };

  // Razorpay: open real payment popup
  const handleRazorpayPayment = () => {
    if (!rzpLoaded) {
      toast.error('Payment gateway loading, please try again in a moment');
      return;
    }
    setPaymentLoading(true);
    const opened = openRazorpay({
      amount:      grandTotal,
      name:        currentUser?.fullName || '',
      email:       currentUser?.email    || '',
      phone:       addressForm.phone     || '',
      description: `TrendHive Order — ${cart.length} item${cart.length > 1 ? 's' : ''}`,
      address:     `${addressForm.addressLine1}, ${addressForm.city}, ${addressForm.state} ${addressForm.pincode}`,
      onSuccess: (response) => {
        setPaymentLoading(false);
        // response.razorpay_payment_id is the real Razorpay payment ID
        const orderId = placeOrder(
          addressForm, deliveryOption, 'razorpay', grandTotal, cart,
          { razorpayPaymentId: response.razorpay_payment_id }
        );
        toast.success('Payment successful! Order placed.');
        navigate(`/checkout/success/${orderId}`, {
          state: {
            address:  addressForm,
            delivery: deliveryOption,
            payment:  'razorpay',
            total:    grandTotal,
            razorpayPaymentId: response.razorpay_payment_id,
          },
        });
      },
      onDismiss: () => {
        setPaymentLoading(false);
        toast('Payment cancelled — your cart is safe.', { icon: 'ℹ️' });
      },
    });
    if (!opened) {
      setPaymentLoading(false);
      toast.error('Could not open payment gateway. Check your internet connection.');
    }
  };

  // Stripe: open modal with real CardElement
  const handleStripePayment = () => {
    if (!stripePromise) {
      toast.error('Stripe key not configured in .env.local');
      return;
    }
    setShowStripeModal(true);
  };

  // Called by StripePaymentForm after successful card tokenisation
  const handleStripeSuccess = ({ stripePaymentMethodId, last4 }) => {
    setShowStripeModal(false);
    const orderId = placeOrder(
      addressForm, deliveryOption, 'stripe', grandTotal, cart,
      { stripePaymentMethodId, last4 }
    );
    toast.success(`Payment tokenised! Order placed (Stripe PM: ...${last4})`);
    navigate(`/checkout/success/${orderId}`, {
      state: {
        address:  addressForm,
        delivery: deliveryOption,
        payment:  'stripe',
        total:    grandTotal,
        last4,
      },
    });
  };

  // Main dispatcher — routes to correct gateway based on selected method
  const handlePlaceOrder = (e) => {
    e?.preventDefault();
    if (paymentMethod === 'cod')      { handleCODOrder();       return; }
    if (paymentMethod === 'razorpay') { handleRazorpayPayment(); return; }
    if (paymentMethod === 'stripe')   { handleStripePayment();  return; }
    toast('This payment method is coming soon. Please select Razorpay or COD.', { icon: '🔧' });
  };

  // Kept for backwards-compat (COD also uses this path)
  const handleSimulateSuccess = () => {
    setShowSimModal(false);
    const orderId = placeOrder(addressForm, deliveryOption, paymentMethod, grandTotal, cart);
    toast.success('Order placed successfully! Redirecting...');
    navigate(`/checkout/success/${orderId}`, {
      state: { address: addressForm, delivery: deliveryOption, payment: paymentMethod, total: grandTotal }
    });
  };

  const handleSimulateFailure = () => {
    setShowSimModal(false);
    toast.error('Payment cancelled or failed');
    navigate('/checkout/failure');
  };

  if (!currentUser) {
    return (
      <div className="min-h-[85vh] bg-dark-50/30 py-12 flex items-center justify-center px-4 sm:px-6">
        <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-dark-100 shadow-xl relative animate-fade-in text-left">
          
          {/* Header */}
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center shadow-md shadow-dark-100 mx-auto mb-4">
              <Lock size={20} className="text-white animate-pulse-slow" />
            </div>
            <h2 className="font-sans text-2xl font-black text-dark-950 tracking-tight">
              Secure Checkout Gate
            </h2>
            <p className="text-xs text-dark-500 mt-2 max-w-xs mx-auto leading-normal text-center">
              Sign in or create an account to proceed to shipping details. This ensures address validation and order security.
            </p>
          </div>

          {/* Google Authentication Section (Always visible above tabs/forms) */}
          {useSandbox ? (
            <div className="space-y-3">
              <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl flex items-start gap-2.5">
                <ShieldAlert className="text-neutral-600 w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="text-[11px] text-dark-700 leading-normal">
                  Using Google developer sandbox chooser. Add <code className="bg-neutral-100 text-neutral-850 px-1 py-0.5 rounded font-mono font-bold">VITE_GOOGLE_CLIENT_ID</code> in <code className="bg-neutral-100 text-neutral-850 px-1 py-0.5 rounded font-mono font-bold">.env</code> to activate real OAuth verification.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGoogleModalOpen(true)}
                disabled={authLoading}
                className="w-full py-3 border border-dark-200 hover:border-dark-400 hover:bg-dark-50 text-dark-700 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-3 bg-white hover:shadow-sm"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.67 0 3.17.58 4.35 1.71l3.25-3.25C17.65 1.58 14.99 1 12 1 7.37 1 3.44 3.66 1.48 7.56l3.86 3c.96-2.88 3.66-4.52 6.66-4.52z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.02 3.7-4.99 3.7-8.63z"/>
                  <path fill="#FBBC05" d="M5.34 14.44a7.16 7.16 0 0 1 0-4.88l-3.86-3a11.96 11.96 0 0 0 0 10.88l3.86-3z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.9c-1.1.74-2.52 1.18-4.23 1.18-3 0-5.7-1.64-6.66-4.52l-3.86 3C3.44 20.34 7.37 23 12 23z"/>
                </svg>
                Sign In / Sign Up with Google
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-center text-[10px] font-bold text-green-600 uppercase tracking-widest flex items-center justify-center gap-1.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                Real Google Sign-In SDK Loaded
              </div>
              <div className="flex justify-center w-full min-h-[46px]" id="google-signin-btn-checkout-container" />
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

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dark-200"></div>
            </div>
            <div className="relative flex justify-center text-xs font-bold uppercase tracking-wider">
              <span className="bg-white px-3 text-dark-400">Or Continue with Email</span>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex bg-dark-50 p-1 rounded-xl border border-dark-100/60">
            <button
              onClick={() => setAuthTab('login')}
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                authTab === 'login'
                  ? 'bg-white text-dark-950 shadow-sm border border-dark-100/50'
                  : 'text-dark-400 hover:text-dark-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthTab('register')}
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                authTab === 'register'
                  ? 'bg-white text-dark-950 shadow-sm border border-dark-100/50'
                  : 'text-dark-400 hover:text-dark-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* TAB 1: SIGN IN */}
          {authTab === 'login' ? (
            <form className="space-y-5 mt-6" onSubmit={handleLoginSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-11 pr-4 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                    />
                  </div>
                </div>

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
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-11 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors"
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-sm font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {authLoading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    Sign In & Continue
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* TAB 2: REGISTER */
            <form className="space-y-4 mt-6" onSubmit={handleRegisterSubmit}>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    name="name"
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full pl-11 pr-4 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    name="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="w-full pl-11 pr-4 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    name="phone"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full pl-11 pr-4 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    name="password"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors"
                  >
                    {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    name="confirm-password"
                    value={regForm.confirmPassword}
                    onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white placeholder-dark-300 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="flex items-start py-1">
                <input
                  id="checkout-terms"
                  type="checkbox"
                  checked={regForm.termsAccepted}
                  onChange={(e) => setRegForm({ ...regForm, termsAccepted: e.target.checked })}
                  className="h-4 w-4 rounded border-dark-300 text-primary-600 focus:ring-primary-500 mt-1 cursor-pointer"
                />
                <label htmlFor="checkout-terms" className="ml-2.5 block text-xs text-dark-500 leading-normal select-none cursor-pointer">
                  I agree to the <span className="font-bold text-primary-600 hover:underline">Terms of Service</span> and <span className="font-bold text-primary-600 hover:underline">Privacy Policy</span>.
                </label>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-sm font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {authLoading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    Register & Continue
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Sandbox Chooser Modal */}
          {googleModalOpen && (
            <div className="fixed inset-0 z-[200] bg-dark-950/60 backdrop-blur-[1.5px] flex items-center justify-center p-4 animate-fade-in font-sans">
              <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-dark-100 animate-slide-up relative text-left">
                <button
                  onClick={() => {
                    setGoogleModalOpen(false);
                    setGoogleCustomMode(false);
                  }}
                  className="absolute right-6 top-6 p-1.5 rounded-lg hover:bg-dark-50 text-dark-400 hover:text-dark-700 transition-colors"
                >
                  <X size={18} />
                </button>

                <div className="flex justify-center mb-5">
                  <svg className="w-8 h-8" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5.04c1.67 0 3.17.58 4.35 1.71l3.25-3.25C17.65 1.58 14.99 1 12 1 7.37 1 3.44 3.66 1.48 7.56l3.86 3c.96-2.88 3.66-4.52 6.66-4.52z"/>
                    <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.02 3.7-4.99 3.7-8.63z"/>
                    <path fill="#FBBC05" d="M5.34 14.44a7.16 7.16 0 0 1 0-4.88l-3.86-3a11.96 11.96 0 0 0 0 10.88l3.86-3z"/>
                    <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.9c-1.1.74-2.52 1.18-4.23 1.18-3 0-5.7-1.64-6.66-4.52l-3.86 3C3.44 20.34 7.37 23 12 23z"/>
                  </svg>
                </div>

                {!googleCustomMode ? (
                  <div className="space-y-5">
                    <div className="text-center">
                      <h3 className="font-sans text-lg font-bold text-dark-900 leading-snug">Choose sandbox account</h3>
                      <p className="text-xs text-dark-400 mt-1">to continue checkout on <span className="font-semibold text-primary-600">TrendHive</span></p>
                    </div>

                    <div className="max-h-60 overflow-y-auto divide-y divide-dark-100 pr-1 select-none scrollbar-hide">
                      {getGoogleAccountsList().map((acc, index) => (
                        <button
                          key={index}
                          onClick={() => handleSelectGoogleAccount(acc)}
                          type="button"
                          className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-dark-50/70 px-2 rounded-xl transition-colors group"
                        >
                          {acc.avatar ? (
                            <img src={acc.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-dark-100 flex-shrink-0" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-dark-600 to-dark-800 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm flex-shrink-0">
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

                    <button
                      type="button"
                      onClick={() => setGoogleCustomMode(true)}
                      className="w-full py-3 border border-dashed border-dark-200 hover:border-primary-400 hover:text-primary-600 text-primary-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center"
                    >
                      Use Another Account
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5 animate-fade-in">
                    <div className="text-center">
                      <h3 className="font-sans text-lg font-bold text-dark-900 leading-snug">Sign in with Google</h3>
                      <p className="text-xs text-dark-400 mt-1">Enter details to simulate Google session</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={customGoogleName}
                          onChange={(e) => setCustomGoogleName(e.target.value)}
                          placeholder="John Smith"
                          className="w-full px-3.5 py-2.5 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1">Google Email</label>
                        <input
                          type="email"
                          value={customGoogleEmail}
                          onChange={(e) => setCustomGoogleEmail(e.target.value)}
                          placeholder="john.smith@gmail.com"
                          className="w-full px-3.5 py-2.5 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-sm text-dark-900 bg-white"
                        />
                      </div>
                    </div>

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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 pb-28 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Stepper Header */}
        <div className="mb-10 text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 mb-6">
            Secure Checkout
          </h1>
          <div className="max-w-xl mx-auto flex items-center justify-between relative px-2">
            {/* Stepper Line Background */}
            <div className="absolute top-[18px] left-0 right-0 h-0.5 bg-dark-100 -translate-y-1/2 z-0" />
            <div 
              className="absolute top-[18px] left-0 h-0.5 bg-primary-600 -translate-y-1/2 z-0 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            />

            {[
              { num: 1, label: 'Address', icon: MapPin },
              { num: 2, label: 'Delivery', icon: Truck },
              { num: 3, label: 'Payment', icon: CreditCard },
              { num: 4, label: 'Review', icon: Eye },
            ].map(({ num, label, icon: Icon }) => (
              <div key={num} className="flex flex-col items-center z-10 relative">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    currentStep >= num
                      ? 'bg-primary-600 text-white shadow-md'
                      : 'bg-white text-dark-400 border border-dark-200'
                  }`}
                >
                  <Icon size={14} />
                </div>
                <span className={`text-[10px] sm:text-xs font-semibold mt-2 ${
                  currentStep >= num ? 'text-primary-700 font-bold' : 'text-dark-400'
                }`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stepper Step Contents */}
        {currentStep < 4 ? (
          <div className="max-w-3xl mx-auto bg-white border border-dark-100 rounded-3xl p-5 sm:p-8 shadow-sm">
            
            {/* STEP 1: ADDRESS */}
            {currentStep === 1 && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6 pb-4 border-b border-dark-100">
                  <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2">
                    <MapPin size={18} className="text-primary-600" />
                    Shipping Address
                  </h2>
                  <button
                    onClick={handlePrefillMockAddress}
                    type="button"
                    className="text-xs font-bold text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-2 rounded-xl transition-all"
                  >
                    Use Mock Address
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      placeholder="Jane Doe"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.fullName ? 'border-red-400' : 'border-dark-200'
                      }`}
                    />
                    {errors.fullName && <p className="text-xs text-red-500 font-medium mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Phone Number *</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, '') })}
                      placeholder="9876543210"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.phone ? 'border-red-400' : 'border-dark-200'
                      }`}
                    />
                    {errors.phone && <p className="text-xs text-red-500 font-medium mt-1">{errors.phone}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Address Line 1 *</label>
                    <input
                      type="text"
                      value={addressForm.addressLine1}
                      onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                      placeholder="Street name, landmark, building number"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.addressLine1 ? 'border-red-400' : 'border-dark-200'
                      }`}
                    />
                    {errors.addressLine1 && <p className="text-xs text-red-500 font-medium mt-1">{errors.addressLine1}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={addressForm.addressLine2}
                      onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                      placeholder="Suite, apartment, floor, etc."
                      className="w-full px-4 py-2.5 rounded-xl border border-dark-200 text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">City *</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      placeholder="New Delhi"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.city ? 'border-red-400' : 'border-dark-200'
                      }`}
                    />
                    {errors.city && <p className="text-xs text-red-500 font-medium mt-1">{errors.city}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">State *</label>
                    <select
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.state ? 'border-red-400' : 'border-dark-200'
                      }`}
                    >
                      <option value="">Select State</option>
                      {STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    {errors.state && <p className="text-xs text-red-500 font-medium mt-1">{errors.state}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Pincode *</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={addressForm.pincode}
                      onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '') })}
                      placeholder="110001"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-dark-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.pincode ? 'border-red-400' : 'border-dark-200'
                      }`}
                    />
                    {errors.pincode && <p className="text-xs text-red-500 font-medium mt-1">{errors.pincode}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-500 uppercase mb-1.5">Address Type</label>
                    <div className="flex gap-2">
                      {['Home', 'Work', 'Other'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setAddressForm({ ...addressForm, addressType: type })}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                            addressForm.addressType === type
                              ? 'bg-dark-950 border-dark-950 text-white shadow-sm'
                              : 'bg-white border-dark-200 text-dark-700 hover:border-dark-400'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DELIVERY OPTIONS */}
            {currentStep === 2 && (
              <div>
                <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2 mb-6 pb-4 border-b border-dark-100">
                  <Truck size={18} className="text-primary-600" />
                  Delivery Options
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'standard', title: 'Standard Delivery', desc: '3-5 business days', sub: 'Safe, contactless shipping.', price: 0, icon: Truck },
                    { id: 'express', title: 'Express Delivery', desc: '1-2 business days', sub: 'Prioritized premium handling.', price: 99, icon: Zap },
                    { id: 'sameday', title: 'Same Day Delivery', desc: 'Delivered today!', sub: 'Order must be placed before 1 PM.', price: 149, note: 'Delhi NCR, Mumbai, BLR', icon: Clock },
                  ].map((option) => {
                    const IconComponent = option.icon;
                    return (
                      <button
                        key={option.id}
                        onClick={() => setDeliveryOption(option.id)}
                        type="button"
                        className={`text-left p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 transition-all relative ${
                          deliveryOption === option.id
                            ? 'border-primary-600 bg-primary-50/10 shadow-sm ring-2 ring-primary-500/10'
                            : 'border-dark-100 bg-white hover:border-dark-200'
                        }`}
                      >
                        {/* Circle Indicator + Icon */}
                        <div className="flex items-center justify-between w-full">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            deliveryOption === option.id ? 'border-primary-600 bg-primary-600 text-white' : 'border-dark-300'
                          }`}>
                            {deliveryOption === option.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <IconComponent size={18} className={deliveryOption === option.id ? 'text-primary-600 animate-pulse' : 'text-dark-400'} />
                        </div>

                        {/* Title and timing descriptions */}
                        <div className="flex-1 mt-2">
                          <p className="text-sm font-bold text-dark-900 leading-snug">{option.title}</p>
                          <p className="text-xs font-bold text-primary-600 mt-1">{option.desc}</p>
                          <p className="text-[11px] text-dark-400 mt-1 leading-normal font-medium">{option.sub}</p>
                          {option.note && (
                            <span className="inline-block mt-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-dark-100 text-dark-600 uppercase tracking-wide">
                              {option.note}
                            </span>
                          )}
                        </div>

                        {/* Price Display */}
                        <div className="border-t border-dark-100/60 pt-3 mt-1.5 w-full flex items-center justify-between">
                          <span className="text-xs text-dark-400 font-semibold">Cost:</span>
                          <span className="text-sm font-extrabold text-dark-900">
                            {option.price === 0 ? 'FREE' : `₹${option.price}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT METHOD */}
            {currentStep === 3 && (
              <div>
                <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2 mb-6 pb-4 border-b border-dark-100">
                  <CreditCard size={18} className="text-primary-600" />
                  Select Payment Method
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: 'razorpay',
                      title: 'Razorpay',
                      desc: 'UPI, Cards, Net Banking, Wallets — India\'s #1 payment gateway.',
                      badge: 'Live',
                      badgeColor: 'bg-emerald-500',
                      icon: CreditCard,
                    },
                    {
                      id: 'cod',
                      title: 'Cash on Delivery',
                      desc: 'Pay with cash at your doorstep. Additional ₹40 COD charge applies.',
                      badge: null,
                      icon: Banknote,
                    },
                    {
                      id: 'stripe',
                      title: 'Stripe (International)',
                      desc: 'Visa, Mastercard, Amex — backend integration required for live use.',
                      badge: 'Soon',
                      badgeColor: 'bg-dark-400',
                      icon: ShieldCheck,
                    },
                  ].map((method) => {
                    const IconComponent = method.icon;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        type="button"
                        className={`text-left p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 transition-all relative ${
                          paymentMethod === method.id
                            ? 'border-primary-600 bg-primary-50/10 shadow-sm ring-2 ring-primary-500/10'
                            : 'border-dark-100 bg-white hover:border-dark-200'
                        }`}
                      >
                        {/* Badge */}
                        {method.badge && (
                          <span className={`absolute top-3 right-3 text-[9px] font-black text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider ${method.badgeColor}`}>
                            {method.badge}
                          </span>
                        )}

                        {/* Circle Indicator + Icon */}
                        <div className="flex items-center justify-between w-full">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            paymentMethod === method.id ? 'border-primary-600 bg-primary-600 text-white' : 'border-dark-300'
                          }`}>
                            {paymentMethod === method.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <IconComponent size={18} className={paymentMethod === method.id ? 'text-primary-600' : 'text-dark-400'} />
                        </div>

                        {/* Title and descriptions */}
                        <div className="flex-1 mt-1">
                          <p className="text-sm font-bold text-dark-900 leading-snug">{method.title}</p>
                          <p className="text-xs text-dark-500 mt-1.5 leading-relaxed font-medium">{method.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stepper Buttons Panel */}
            <div className="flex justify-between items-center gap-3 mt-10 pt-5 border-t border-dark-100">
              {currentStep > 1 ? (
                <button
                  onClick={handlePrevStep}
                  type="button"
                  className="px-5 py-3 rounded-full border border-dark-300 text-dark-700 hover:bg-dark-50 font-semibold text-sm flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              ) : (
                <Link
                  to="/cart"
                  className="px-5 py-3 rounded-full border border-dark-300 text-dark-700 hover:bg-dark-50 font-semibold text-sm flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft size={16} />
                  Cart
                </Link>
              )}

              <button
                onClick={handleNextStep}
                type="button"
                className="px-6 py-3.5 rounded-full bg-dark-950 hover:bg-dark-800 text-white font-semibold text-sm flex items-center gap-1.5 transition-all shadow-md"
              >
                Continue
                <ArrowRight size={16} />
              </button>
            </div>

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            {/* Left Review Panel */}
            <div className="lg:col-span-8 bg-white border border-dark-100 rounded-3xl p-5 sm:p-8 shadow-sm">
              <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2 mb-6 pb-4 border-b border-dark-100">
                <Eye size={18} className="text-primary-600" />
                Order Confirmation
              </h2>

              {/* Summaries grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
                {/* Address Summary */}
                <div className="p-4.5 bg-dark-50/50 rounded-2xl border border-dark-100/50">
                  <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider mb-2">Shipping Address</h3>
                  <p className="text-sm font-bold text-dark-900 mb-1">{addressForm.fullName}</p>
                  <p className="text-xs text-dark-600 mb-1">{addressForm.phone}</p>
                  <p className="text-xs text-dark-600 leading-relaxed">
                    {addressForm.addressLine1}, {addressForm.addressLine2 && `${addressForm.addressLine2}, `}
                    {addressForm.city}, {addressForm.state} - {addressForm.pincode}
                  </p>
                  <span className="inline-block mt-3 px-2 py-0.5 bg-dark-200 rounded text-[9px] font-bold text-dark-700 uppercase">
                    {addressForm.addressType}
                  </span>
                </div>

                {/* Delivery & Payment Summary */}
                <div className="p-4.5 bg-dark-50/50 rounded-2xl border border-dark-100/50 flex flex-col gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider mb-1">Delivery Option</h3>
                    <p className="text-sm font-bold text-dark-900">
                      {deliveryOption === 'standard' && 'Standard Delivery (FREE)'}
                      {deliveryOption === 'express' && 'Express Delivery (₹99)'}
                      {deliveryOption === 'sameday' && 'Same Day Delivery (₹149)'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider mb-1">Payment Method</h3>
                    <p className="text-sm font-bold text-dark-900">
                      {paymentMethod === 'razorpay' && 'Razorpay Online'}
                      {paymentMethod === 'stripe' && 'Stripe Cards'}
                      {paymentMethod === 'paypal' && 'PayPal Gateway'}
                      {paymentMethod === 'cod' && 'Cash on Delivery (+ ₹40 COD charge)'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cart mini items lists */}
              <h3 className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-3">Items in Order</h3>
              <div className="flex flex-col gap-3.5 mb-2">
                {cart.map((item) => (
                  <div key={item.key} className="flex gap-3.5 items-center justify-between pb-3.5 border-b border-dark-50 last:border-0 last:pb-0">
                    <div className="flex gap-3 items-center min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-16 object-cover bg-dark-50 rounded-lg flex-shrink-0 border border-dark-100"
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-dark-900 truncate leading-snug">{item.name}</h4>
                        <p className="text-[11px] text-dark-500 font-medium mt-1">
                          Size: {item.size} · Color: <span className="inline-block w-2.5 h-2.5 rounded-full border border-dark-200 align-middle mb-0.5" style={{ backgroundColor: item.color }} />
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <span className="text-xs text-dark-400 block">Qty: {item.quantity}</span>
                      <span className="text-sm font-bold text-dark-900">₹{(item.salePrice * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center gap-3 mt-10 pt-5 border-t border-dark-100">
                <button
                  onClick={handlePrevStep}
                  type="button"
                  className="px-5 py-3 rounded-full border border-dark-300 text-dark-700 hover:bg-dark-50 font-semibold text-sm flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  type="button"
                  disabled={paymentLoading}
                  className="px-8 py-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm flex items-center gap-2 transition-all shadow-lg hover:shadow-primary-100 hover:scale-102 disabled:opacity-70 disabled:cursor-wait disabled:hover:scale-100"
                >
                  {paymentLoading ? (
                    <><Loader2 size={18} className="animate-spin" /> Processing...</>
                  ) : paymentMethod === 'cod' ? (
                    <><ShieldCheck size={18} /> Place Order (COD)</>
                  ) : (
                    <><ShieldCheck size={18} /> Pay ₹{grandTotal.toLocaleString('en-IN')}</>
                  )}
                </button>
              </div>
            </div>

            {/* Right Cost Summary Card */}
            <div className="lg:col-span-4 bg-white border border-dark-100 rounded-3xl p-5 shadow-sm sticky top-24">
              <h3 className="text-sm font-bold text-dark-900 uppercase tracking-wider pb-3 border-b border-dark-100 mb-4">
                Billing Summary
              </h3>

              <div className="flex flex-col gap-3 text-sm text-dark-600 mb-4">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-dark-900">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery Shipping</span>
                  <span className="font-semibold text-dark-900">
                    {shippingFee === 0 ? <span className="text-emerald-600">FREE</span> : `₹${shippingFee}`}
                  </span>
                </div>

                {codCharge > 0 && (
                  <div className="flex justify-between">
                    <span>COD Transaction Surcharge</span>
                    <span className="font-semibold text-dark-900">₹{codCharge}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>GST Tax (12%)</span>
                  <span className="font-semibold text-dark-900">₹{gstTax.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="border-t border-dark-100 pt-3.5 flex justify-between items-baseline mb-4">
                <span className="text-base font-bold text-dark-900">Total Payable</span>
                <span className="text-xl sm:text-2xl font-bold text-dark-950">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-2.5 p-3.5 bg-dark-50 rounded-2xl border border-dark-100 text-xs text-dark-500 leading-normal">
                <ShieldCheck size={18} className="text-emerald-500 flex-shrink-0" />
                <span>
                  Your checkout session is fully encrypted and secured with SSL technology.
                </span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── Stripe Payment Modal ────────────────────────────────────────────── */}
      {showStripeModal && stripePromise && (
        <div className="fixed inset-0 z-[150] bg-dark-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-dark-100 max-w-md w-full p-7 shadow-2xl">

            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#635BFF]/10 flex items-center justify-center flex-shrink-0">
                <CreditCard size={20} className="text-[#635BFF]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-dark-950 leading-none">Pay with Stripe</h3>
                <p className="text-xs text-dark-400 mt-0.5">Amount: <strong className="text-dark-700">₹{grandTotal.toLocaleString('en-IN')}</strong></p>
              </div>
              <button
                onClick={() => setShowStripeModal(false)}
                className="ml-auto w-8 h-8 rounded-full hover:bg-dark-100 flex items-center justify-center text-dark-400 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <Elements stripe={stripePromise}>
              <StripePaymentForm
                amount={grandTotal}
                prefill={{ name: currentUser?.fullName, email: currentUser?.email, phone: addressForm.phone }}
                onSuccess={handleStripeSuccess}
                onCancel={() => setShowStripeModal(false)}
              />
            </Elements>

          </div>
        </div>
      )}

      {/* Mobile Sticky Checkout Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-dark-900 border-t border-dark-100 dark:border-dark-800 shadow-[0_-8px_30px_rgb(0,0,0,0.08)] md:hidden p-4 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-lg font-black text-dark-950 dark:text-white">
            ₹{grandTotal.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-dark-400 dark:text-dark-500 font-semibold select-none">
            {currentStep < 4 ? `Step ${currentStep} of 3` : 'Step 3 of 3: Payment'}
          </span>
        </div>

        {currentStep < 4 ? (
          <button
            onClick={handleNextStep}
            className="flex-1 max-w-[200px] py-3.5 rounded-xl bg-dark-950 dark:bg-white dark:text-dark-950 text-white font-bold text-sm text-center shadow-md active:scale-95 transition-transform flex items-center justify-center gap-1.5"
          >
            Continue
            <ArrowRight size={15} />
          </button>
        ) : (
          <button
            onClick={handlePlaceOrder}
            disabled={paymentLoading}
            className="flex-1 max-w-[200px] py-3.5 rounded-xl bg-primary-600 text-white font-bold text-sm text-center shadow-lg shadow-primary-500/20 active:scale-95 transition-transform flex items-center justify-center gap-1.5 disabled:opacity-75"
          >
            {paymentLoading ? (
              <><Loader2 size={16} className="animate-spin" /> Processing...</>
            ) : paymentMethod === 'cod' ? (
              'Place Order (COD)'
            ) : (
              `Pay ₹${grandTotal.toLocaleString('en-IN')}`
            )}
          </button>
        )}
      </div>

    </div>
  );
};

export default Checkout;
