// src/components/checkout/StripePaymentForm.jsx
import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Lock, Loader2, CreditCard } from 'lucide-react';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '14px',
      fontFamily: '"Inter", system-ui, sans-serif',
      color: '#0f172a',
      letterSpacing: '0.02em',
      '::placeholder': {
        color: '#94a3b8',
      },
    },
    invalid: {
      color: '#ef4444',
      iconColor: '#ef4444',
    },
    complete: {
      iconColor: '#10b981',
    },
  },
  hidePostalCode: true,
};

/**
 * StripePaymentForm
 * Renders a real Stripe CardElement and calls onSuccess(paymentMethodId) after tokenisation.
 * Note: Actual charging requires a backend PaymentIntent — this handles the card-collection step.
 */
const StripePaymentForm = ({ amount, onSuccess, onCancel, prefill }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [cardError, setCardError] = useState('');
  const [cardComplete, setCardComplete] = useState(false);

  const handleCardChange = (event) => {
    setCardError(event.error ? event.error.message : '');
    setCardComplete(event.complete);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !cardComplete) return;

    setProcessing(true);
    setCardError('');

    const cardElement = elements.getElement(CardElement);

    // Create a PaymentMethod — real Stripe API call, no backend needed
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
      billing_details: {
        name:  prefill?.name  || '',
        email: prefill?.email || '',
        phone: prefill?.phone || '',
      },
    });

    if (error) {
      setCardError(error.message);
      setProcessing(false);
      return;
    }

    // paymentMethod.id is a real Stripe payment method token
    // In production, send this + amount to your backend to create + confirm a PaymentIntent
    // For this demo, we proceed directly since we have the tokenised payment method
    onSuccess({ stripePaymentMethodId: paymentMethod.id, last4: paymentMethod.card?.last4 });
    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Test mode banner */}
      <div className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-100 rounded-xl">
        <CreditCard size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-[11px] text-blue-700 leading-normal">
          <span className="font-bold">Test Mode</span> — Use card{' '}
          <code className="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">4242 4242 4242 4242</code>,
          any future expiry, any 3-digit CVV.
        </div>
      </div>

      {/* Card Element */}
      <div>
        <label className="block text-xs font-semibold text-dark-600 uppercase tracking-wider mb-2">
          Card Details
        </label>
        <div className={`px-4 py-3.5 border rounded-xl bg-white transition-all ${
          cardError ? 'border-red-400 ring-1 ring-red-300' : 'border-dark-200 focus-within:border-primary-400 focus-within:ring-1 focus-within:ring-primary-200'
        }`}>
          <CardElement options={CARD_ELEMENT_OPTIONS} onChange={handleCardChange} />
        </div>
        {cardError && (
          <p className="text-xs text-red-500 font-medium mt-1.5">{cardError}</p>
        )}
      </div>

      {/* Pay button */}
      <button
        type="submit"
        disabled={!stripe || !cardComplete || processing}
        className="w-full py-3.5 rounded-xl bg-[#635BFF] hover:bg-[#4F46E5] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {processing ? (
          <><Loader2 size={16} className="animate-spin" /> Processing...</>
        ) : (
          <><Lock size={15} /> Pay ₹{amount?.toLocaleString('en-IN')} with Stripe</>
        )}
      </button>

      <p className="text-center text-[11px] text-dark-400">
        Secured by{' '}
        <span className="font-bold text-[#635BFF]">Stripe</span> · Your card details are encrypted and never stored on our servers.
      </p>

      <button
        type="button"
        onClick={onCancel}
        className="w-full text-xs text-dark-400 hover:text-dark-600 font-medium text-center transition-colors"
      >
        Cancel and go back
      </button>
    </form>
  );
};

export default StripePaymentForm;
