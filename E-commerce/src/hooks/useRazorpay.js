// src/hooks/useRazorpay.js
import { useEffect, useState, useCallback } from 'react';

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Dynamically loads the Razorpay checkout script and exposes openRazorpay()
 * which opens the real Razorpay payment popup.
 *
 * Usage:
 *   const { isLoaded, openRazorpay } = useRazorpay();
 *   openRazorpay({ amount, name, email, phone, description, onSuccess, onDismiss });
 */
const useRazorpay = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // If already present (e.g. from a previous render), mark loaded immediately
    if (window.Razorpay) {
      setIsLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => console.error('Failed to load Razorpay SDK');
    document.body.appendChild(script);

    return () => {
      // Leave the script in DOM (other components may need it)
    };
  }, []);

  /**
   * Opens the Razorpay checkout popup.
   * @param {Object} opts
   * @param {number}   opts.amount       - Amount in INR (we convert to paise internally)
   * @param {string}   opts.name         - Customer name
   * @param {string}   opts.email        - Customer email
   * @param {string}   opts.phone        - Customer phone (10 digits)
   * @param {string}   [opts.description]- Order description
   * @param {string}   [opts.orderId]    - Razorpay order_id from backend (optional for test)
   * @param {Function} opts.onSuccess    - Called with { razorpay_payment_id, ... } on success
   * @param {Function} [opts.onDismiss]  - Called when user closes the popup without paying
   */
  const openRazorpay = useCallback((opts) => {
    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!keyId || keyId.includes('YOUR_KEY')) {
      console.warn('Razorpay Key ID not configured in .env.local');
      return false;
    }

    if (!window.Razorpay) {
      console.error('Razorpay SDK not loaded yet');
      return false;
    }

    const options = {
      key:         keyId,
      amount:      Math.round(opts.amount * 100),   // paise
      currency:    'INR',
      name:        'TrendHive',
      description: opts.description || 'Fashion Purchase',
      image:       'https://via.placeholder.com/80x80/000000/ffffff?text=TH',
      order_id:    opts.orderId || undefined,         // optional without backend
      prefill: {
        name:    opts.name  || '',
        email:   opts.email || '',
        contact: opts.phone || '',
      },
      notes: {
        address: opts.address || '',
      },
      theme: {
        color: '#000000',   // TrendHive primary black
      },
      modal: {
        ondismiss: () => {
          opts.onDismiss?.();
        },
        escape: true,
        backdropclose: false,
        animation: true,
      },
      handler: (response) => {
        // response = { razorpay_payment_id, razorpay_order_id?, razorpay_signature? }
        opts.onSuccess?.(response);
      },
    };

    const rzp = new window.Razorpay(options);

    rzp.on('payment.failed', (response) => {
      console.error('Razorpay payment failed:', response.error);
      opts.onDismiss?.(response.error);
    });

    rzp.open();
    return true;
  }, []);

  return { isLoaded, openRazorpay };
};

export default useRazorpay;
