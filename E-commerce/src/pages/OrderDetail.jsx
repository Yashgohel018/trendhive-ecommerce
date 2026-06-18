// src/pages/OrderDetail.jsx
import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { 
  ArrowLeft, Calendar, MapPin, CreditCard, Truck, X, Info,
  Download, AlertCircle, ShoppingBag, CheckCircle, Clock, Star, 
  Trash2, RefreshCw, AlertTriangle, UploadCloud, ChevronRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const OrderDetail = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, currentUser, cancelOrder, requestReturn } = useShop();

  // Dialog triggers
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  // Review form states
  const [reviewProductId, setReviewProductId] = useState(null);
  const [reviewProductName, setReviewProductName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Return Wizard states
  const [returnStep, setReturnStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState({}); // { itemIndex: boolean }
  const [returnReason, setReturnReason] = useState('Size Issue');
  const [returnType, setReturnType] = useState('refund'); // 'refund' | 'exchange' | 'credit'
  const [returnComments, setReturnComments] = useState('');
  const [mockPhotoName, setMockPhotoName] = useState('');

  // Find target order
  const order = orders.find((o) => o.orderId === orderId && o.userEmail === currentUser?.email);

  if (!order) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-2">Order Not Found</h2>
          <p className="text-dark-500 mb-6">The order you are looking for does not exist or you do not have permission to view it.</p>
          <Link to="/account/orders" className="px-6 py-2.5 rounded-full bg-dark-950 text-white font-bold text-xs uppercase tracking-wider">
            Go to My Orders
          </Link>
        </div>
      </div>
    );
  }

  // Calculate timelines
  const getStepStatus = (stepName) => {
    const statusPriority = {
      'PENDING': 1,
      'PAYMENT_CONFIRMED': 2,
      'PROCESSING': 3,
      'SHIPPED': 4,
      'DELIVERED': 5,
    };
    
    const currentPriority = statusPriority[order.status] || 0;
    const targetPriority = statusPriority[stepName];

    if (order.status === 'CANCELLED' || order.status === 'RETURN_REQUESTED') {
      return 'inactive';
    }

    if (currentPriority >= targetPriority) return 'completed';
    if (currentPriority + 1 === targetPriority) return 'current';
    return 'upcoming';
  };

  const getEstimatedDate = () => {
    const daysToAdd = order.delivery === 'sameday' ? 0 : order.delivery === 'express' ? 2 : 4;
    const date = new Date(order.date);
    date.setDate(date.getDate() + daysToAdd);
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  // Check returns window (30 days from order date)
  const isEligibleForReturn = () => {
    if (order.status !== 'DELIVERED') return false;
    const orderTime = new Date(order.date).getTime();
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    return Date.now() - orderTime <= thirtyDaysInMs;
  };

  // Actions
  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = () => {
    const success = cancelOrder(order.orderId);
    setShowCancelModal(false);
    if (success) {
      toast.success('Order cancelled successfully.');
    }
  };

  const handleDownloadInvoice = () => {
    const addr = order.address;
    const orderDate = new Date(order.date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const subtotal = order.items.reduce((s, i) => s + (i.price * i.quantity), 0);
    const discount = Math.max(0, subtotal - order.total);
    const shippingCost = order.shippingCost ?? (order.total >= 999 ? 0 : 99);
    const taxAmount = Math.round(order.total * 0.18 / 1.18);
    const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const invoiceNo = `INV-${order.orderId}`;

    const itemRows = order.items.map(item => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;">
          <div style="font-weight:600;font-size:13px;color:#111;">${item.name}</div>
          <div style="font-size:11px;color:#888;margin-top:2px;">
            ${item.brand ? item.brand + ' · ' : ''}${item.size ? 'Size: ' + item.size : ''} ${item.color ? '· Color: ' + item.color : ''}
          </div>
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:center;font-size:13px;">${item.quantity}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:right;font-size:13px;">${fmt(item.price)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:right;font-size:13px;font-weight:600;">${fmt(item.price * item.quantity)}</td>
      </tr>
    `).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${invoiceNo}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #111; background: #fff; font-size: 14px; }
    .page { max-width: 750px; margin: 0 auto; padding: 48px 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 2px solid #111; }
    .brand { font-size: 26px; font-weight: 900; letter-spacing: -1px; }
    .brand span { color: #555; }
    .invoice-meta { text-align: right; }
    .invoice-meta h2 { font-size: 20px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #111; }
    .invoice-meta p { font-size: 12px; color: #666; margin-top: 4px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 36px; }
    .info-block h4 { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #888; margin-bottom: 8px; }
    .info-block p { font-size: 13px; color: #222; line-height: 1.7; }
    .info-block strong { font-weight: 700; color: #111; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
    thead tr { background: #111; color: #fff; }
    thead th { padding: 10px 8px; text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
    thead th:last-child, thead th:nth-child(3), thead th:nth-child(2) { text-align: right; }
    thead th:nth-child(2) { text-align: center; }
    .totals { margin-left: auto; width: 280px; margin-top: 16px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #444; }
    .totals-row.discount { color: #16a34a; }
    .totals-row.total { border-top: 2px solid #111; padding-top: 12px; margin-top: 4px; font-size: 16px; font-weight: 900; color: #111; }
    .status-badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
    .footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 11px; color: #aaa; line-height: 1.8; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="page">
    <!-- Header -->
    <div class="header">
      <div>
        <div class="brand">TREND<span>HIVE</span></div>
        <p style="font-size:12px;color:#888;margin-top:4px;">support@trendhive.com · trendhive.in</p>
        <p style="font-size:12px;color:#888;">14th Floor, Platina Building, BKC, Mumbai 400051</p>
      </div>
      <div class="invoice-meta">
        <h2>Invoice</h2>
        <p><strong style="color:#111;">${invoiceNo}</strong></p>
        <p>Ordered: ${orderDate}</p>
        <p style="margin-top:6px;">Status: <span class="status-badge">${order.status.replace(/_/g, ' ')}</span></p>
      </div>
    </div>

    <!-- Billing & Shipping Info -->
    <div class="info-grid">
      <div class="info-block">
        <h4>Bill To</h4>
        <p>
          <strong>${currentUser?.name || addr?.fullName || 'Customer'}</strong><br/>
          ${currentUser?.email || order.userEmail || ''}<br/>
          ${currentUser?.phone ? 'Ph: ' + currentUser.phone : ''}
        </p>
      </div>
      <div class="info-block">
        <h4>Ship To</h4>
        <p>
          <strong>${addr?.fullName || ''}</strong><br/>
          ${addr?.addressLine1 || ''}${addr?.addressLine2 ? ', ' + addr.addressLine2 : ''}<br/>
          ${addr?.city || ''}, ${addr?.state || ''} — ${addr?.pincode || ''}<br/>
          Ph: ${addr?.phone || ''}
        </p>
      </div>
      <div class="info-block">
        <h4>Payment Method</h4>
        <p><strong>${order.payment || 'Online Payment'}</strong></p>
      </div>
      <div class="info-block">
        <h4>Delivery Type</h4>
        <p><strong>${order.delivery === 'express' ? 'Express Delivery' : order.delivery === 'sameday' ? 'Same Day Delivery' : 'Standard Delivery'}</strong></p>
      </div>
    </div>

    <!-- Items Table -->
    <table>
      <thead>
        <tr>
          <th>Product</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Unit Price</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals">
      <div class="totals-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
      ${discount > 0 ? `<div class="totals-row discount"><span>Discount / Coupon</span><span>− ${fmt(discount)}</span></div>` : ''}
      <div class="totals-row"><span>Shipping</span><span>${shippingCost === 0 ? 'FREE' : fmt(shippingCost)}</span></div>
      <div class="totals-row"><span>GST (18% incl.)</span><span>${fmt(taxAmount)}</span></div>
      <div class="totals-row total"><span>Total Paid</span><span>${fmt(order.total)}</span></div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>Thank you for shopping with TrendHive! · This is a computer-generated invoice and requires no signature.</p>
      <p>For queries, contact support@trendhive.com or call +91 98765 43210 (Mon–Sat, 10am–7pm)</p>
      <p style="margin-top:8px;">© ${new Date().getFullYear()} TrendHive Pvt. Ltd. · All rights reserved.</p>
    </div>
  </div>
  <script>window.onload = () => { window.print(); };<\/script>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
    } else {
      toast.error('Please allow popups to download the invoice.');
    }
  };

  // Review Submissions
  const handleWriteReview = (product) => {
    setReviewProductId(product.id);
    setReviewProductName(product.name);
    setReviewRating(5);
    setReviewText('');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    toast.success(`Review for ${reviewProductName} submitted successfully! (+50 Loyalty Points)`);
    setShowReviewModal(false);
  };

  // Return wizard handlers
  const handleReturnClick = () => {
    setReturnStep(1);
    setSelectedItems({});
    setReturnReason('Size Issue');
    setReturnType('refund');
    setReturnComments('');
    setMockPhotoName('');
    setShowReturnModal(true);
  };

  const toggleItemSelection = (index) => {
    setSelectedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleReturnNext = () => {
    if (returnStep === 1) {
      const selectedCount = Object.values(selectedItems).filter(Boolean).length;
      if (selectedCount === 0) {
        toast.error('Please select at least one item to return');
        return;
      }
      setReturnStep(2);
    } else if (returnStep === 2) {
      setReturnStep(3);
    } else if (returnStep === 3) {
      setReturnStep(4);
    }
  };

  const handleMockFileUpload = () => {
    setMockPhotoName('damaged_shirt_seam.jpg');
    toast.success('Simulated photo upload complete');
  };

  const handleReturnSubmit = () => {
    const itemsToReturn = order.items.filter((item, idx) => selectedItems[idx]);
    
    // Fire context update
    requestReturn(order.orderId, itemsToReturn, returnReason, returnComments, returnType);
    setShowReturnModal(false);
  };

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link 
          to="/account/orders"
          className="inline-flex items-center gap-1 text-xs font-bold text-dark-500 hover:text-dark-900 transition-colors uppercase tracking-wider mb-6"
        >
          <ArrowLeft size={14} />
          Back to Orders
        </Link>

        {/* Order Header Card */}
        <div className="bg-white border border-dark-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-xl sm:text-2xl font-black text-dark-950 tracking-tight">
                Order #{order.orderId}
              </h1>
              {order.status === 'CANCELLED' && (
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-red-50 text-red-600 border border-red-200 uppercase">
                  Cancelled
                </span>
              )}
              {order.status === 'RETURN_REQUESTED' && (
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-200 uppercase">
                  Return Requested
                </span>
              )}
            </div>
            <p className="text-xs text-dark-400 mt-1 font-medium">
              Placed on {new Date(order.date).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={order.status === 'CANCELLED' ? undefined : handleDownloadInvoice}
              disabled={order.status === 'CANCELLED'}
              title={order.status === 'CANCELLED' ? 'Invoice not available for cancelled orders' : 'Download Invoice'}
              className={`flex-1 md:flex-none px-4 py-2.5 border rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${
                order.status === 'CANCELLED'
                  ? 'border-dark-100 text-dark-300 bg-dark-50 cursor-not-allowed opacity-50'
                  : 'border-dark-200 hover:bg-dark-50 text-dark-700'
              }`}
            >
              <Download size={14} />
              Invoice
            </button>
            
            {/* Contextual Cancellation */}
            {['PENDING', 'PAYMENT_CONFIRMED', 'PROCESSING'].includes(order.status) && (
              <button
                onClick={handleCancelClick}
                className="flex-1 md:flex-none px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
              >
                Cancel Order
              </button>
            )}

            {/* Contextual Returns */}
            {isEligibleForReturn() && (
              <button
                onClick={handleReturnClick}
                className="flex-1 md:flex-none px-4 py-2.5 bg-primary-50 hover:bg-primary-100 text-primary-600 border border-primary-200 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
              >
                Return / Exchange
              </button>
            )}
          </div>
        </div>

        {/* Stepper Timeline Tracker */}
        {order.status !== 'CANCELLED' && order.status !== 'RETURN_REQUESTED' && (
          <div className="bg-white border border-dark-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-6 select-none">
            <h3 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-6">Delivery Progress Tracker</h3>
            
            {/* Horizontal Timeline Track */}
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-0 px-2">
              
              {/* Stepper Connecting Lines (Desktop only) */}
              <div className="absolute top-[18px] left-[5%] right-[5%] h-0.5 bg-dark-100 -translate-y-1/2 z-0 hidden md:block" />
              
              {[
                { step: 'PENDING', label: 'Ordered', desc: 'Order placed & logged', icon: ShoppingBag },
                { step: 'PAYMENT_CONFIRMED', label: 'Confirmed', desc: 'Payment verified', icon: CheckCircle },
                { step: 'PROCESSING', label: 'Processing', desc: 'Picked & packed', icon: Clock },
                { step: 'SHIPPED', label: 'Shipped', desc: 'In transit', icon: Truck },
                { step: 'DELIVERED', label: 'Delivered', desc: 'At your doorstep', icon: MapPin },
              ].map(({ step, label, desc, icon: Icon }, idx) => {
                const status = getStepStatus(step);
                return (
                  <div key={step} className="flex md:flex-col items-center md:items-center gap-4 md:gap-0 z-10 relative md:w-1/5 text-left md:text-center">
                    
                    {/* Stepper Dot Indicator */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 flex-shrink-0 ${
                        status === 'completed' ? 'bg-green-600 text-white shadow-sm' :
                        status === 'current' ? 'bg-primary-600 text-white shadow-md animate-pulse' :
                        'bg-white text-dark-350 border border-dark-200'
                      }`}
                    >
                      <Icon size={14} />
                    </div>

                    <div className="md:mt-3">
                      <p className={`text-xs font-bold ${
                        status === 'completed' ? 'text-green-700' :
                        status === 'current' ? 'text-primary-700' :
                        'text-dark-500'
                      }`}>
                        {label}
                      </p>
                      <p className="text-[10px] text-dark-400 mt-0.5 leading-snug max-w-[120px] md:mx-auto font-medium">
                        {desc}
                      </p>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Informative banners for terminal statuses */}
        {order.status === 'CANCELLED' && (
          <div style={{ padding: '16px 20px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '20px' }} className="flex items-start gap-3 mb-6">
            <AlertCircle style={{ color: '#ef4444', width: 20, height: 20, flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#7f1d1d' }}>This order has been Cancelled</p>
              <p style={{ fontSize: 12, color: '#b91c1c', marginTop: 4, lineHeight: 1.6 }}>
                A cancellation was requested. If any payments were processed, they will be refunded back to your original source of payment within 5–7 business days.
              </p>
            </div>
          </div>
        )}

        {order.status === 'RETURN_REQUESTED' && (
          <div style={{ padding: '16px 20px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '20px' }} className="flex items-start gap-3 mb-6">
            <Info style={{ color: '#d97706', width: 20, height: 20, flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#78350f' }}>Return / Exchange Under Review</p>
              <p style={{ fontSize: 12, color: '#b45309', marginTop: 4, lineHeight: 1.6 }}>
                Your request has been registered and is currently under review by our customer operations team. Once approved, we will coordinate a reverse-pickup package collection date.
              </p>
            </div>
          </div>
        )}

        {/* Address and payment info details grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-6">
          
          {/* Deliver To */}
          <div className="md:col-span-8 bg-white border border-dark-100 rounded-3xl p-6 shadow-sm min-h-[160px]">
            <h3 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-4">Delivery & Tracking</h3>
            <div className="flex flex-col sm:flex-row gap-6 justify-between">
              <div>
                <p className="text-sm font-extrabold text-dark-900 mb-1">{order.address.fullName}</p>
                <p className="text-xs text-dark-500 mb-1.5">{order.address.phone}</p>
                <p className="text-xs text-dark-500 leading-relaxed max-w-sm">
                  {order.address.addressLine1}, {order.address.addressLine2 && `${order.address.addressLine2}, `}
                  {order.address.city}, {order.address.state} - {order.address.pincode}
                </p>
              </div>
              
              {order.status !== 'CANCELLED' && (
                <div className="border-t sm:border-t-0 sm:border-l border-dark-100 pt-4 sm:pt-0 sm:pl-6 flex-shrink-0 min-w-[180px]">
                  <h4 className="text-[10px] font-bold text-dark-400 uppercase tracking-wider mb-1">Estimated Arrival</h4>
                  <p className="text-sm font-extrabold text-dark-900">{getEstimatedDate()}</p>
                  <p className="text-xs text-dark-400 mt-0.5">Shipping Method: {order.delivery.toUpperCase()}</p>
                  
                  {order.status === 'SHIPPED' && (
                    <div className="mt-3.5 pt-3 border-t border-dark-100/60">
                      <span className="block text-[9px] font-bold text-dark-400 uppercase tracking-wider">AWB Tracking ID</span>
                      <code className="text-xs font-mono font-bold text-primary-700 bg-neutral-100 px-1.5 py-0.5 rounded select-all">THSR928172</code>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Payment method summary */}
          <div className="md:col-span-4 bg-white border border-dark-100 rounded-3xl p-6 shadow-sm min-h-[160px] flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-4">Payment Method</h3>
              <p className="text-sm font-extrabold text-dark-950 flex items-center gap-2">
                <CreditCard size={16} className="text-dark-500" />
                {order.payment === 'razorpay' && 'Razorpay Secure'}
                {order.payment === 'stripe' && 'Stripe Credit Card'}
                {order.payment === 'paypal' && 'PayPal Wallet'}
                {order.payment === 'cod' && 'Cash on Delivery'}
              </p>
              <p className="text-xs text-dark-400 mt-1 font-medium">
                Authorized total transaction logged.
              </p>
            </div>
            
            <span className="inline-block mt-4 text-[10px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {order.payment === 'cod' ? 'Payment Pending Delivery' : 'Paid & Settled'}
            </span>
          </div>

        </div>

        {/* Order Items list details card */}
        <div className="bg-white border border-dark-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-6">
          <h3 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-6">Items in this Order</h3>
          
          <div className="flex flex-col divide-y divide-dark-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex gap-4 items-center min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 object-cover bg-dark-50 border border-dark-100 rounded-xl flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest leading-none mb-1">{item.brand}</p>
                    <h4 className="text-sm font-bold text-dark-900 leading-snug">{item.name}</h4>
                    <p className="text-xs text-dark-500 font-medium mt-1 flex items-center gap-1.5">
                      Size: {item.size} · Color: <span className="inline-block w-2.5 h-2.5 rounded-full border border-dark-250 align-middle" style={{ backgroundColor: item.color }} />
                    </p>
                    <span className="inline-block text-xs font-bold text-dark-900 mt-2">
                      ₹{item.salePrice.toLocaleString('en-IN')} × {item.quantity}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                  <span className="text-base font-extrabold text-dark-950">
                    ₹{(item.salePrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                  
                  {/* Item write review action */}
                  {order.status === 'DELIVERED' && (
                    <button
                      onClick={() => handleWriteReview(item)}
                      className="px-4 py-2 border border-dark-200 hover:border-primary-400 hover:text-primary-600 text-dark-600 bg-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1 shadow-sm"
                    >
                      <Star size={12} className="fill-amber-400 stroke-amber-400" />
                      Write Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invoice pricing breakdown summary card */}
        <div className="bg-white border border-dark-100 rounded-3xl p-6 sm:p-8 shadow-sm max-w-sm ml-auto">
          <h3 className="text-xs font-bold text-dark-400 uppercase tracking-widest border-b border-dark-100 pb-3 mb-4">
            Payment Summary
          </h3>

          <div className="flex flex-col gap-3 text-xs text-dark-600 mb-4 font-medium">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="font-semibold text-dark-900">
                ₹{(order.total - Math.round((order.total * 0.12) / 1.12) - (order.delivery === 'standard' ? 0 : order.delivery === 'express' ? 99 : 149)).toLocaleString('en-IN')}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span className="font-semibold text-dark-900">
                {order.delivery === 'standard' ? 'FREE' : `₹${order.delivery === 'express' ? 99 : 149}`}
              </span>
            </div>

            <div className="flex justify-between">
              <span>GST Tax (Included)</span>
              <span className="font-semibold text-dark-900">
                ₹{Math.round((order.total * 0.12) / 1.12).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="border-t border-dark-100 pt-3.5 flex justify-between items-baseline">
            <span className="text-sm font-bold text-dark-900">Total Paid</span>
            <span className="text-lg font-black text-dark-950">
              ₹{order.total.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

      </div>

      {/* ── Cancel Order Dialog Confirmation Modal ─────────── */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[150] bg-dark-950/65 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-dark-100 max-w-sm w-full p-6 shadow-2xl animate-scale-in text-center">
            
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
              <AlertTriangle size={22} />
            </div>

            <h3 className="font-display text-lg font-bold text-dark-950 mb-2">
              Cancel Your Order?
            </h3>
            <p className="text-xs text-dark-500 mb-6 leading-relaxed">
              Are you sure you want to cancel order #{order.orderId}? This action cannot be undone. If paid, your money will be refunded in 5-7 business days.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="w-1/2 py-3 border border-dark-200 hover:bg-dark-50 text-dark-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Go Back
              </button>
              <button
                onClick={handleConfirmCancel}
                className="w-1/2 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
              >
                Yes, Cancel Order
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Write Review Modal ────────────────────────────── */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[150] bg-dark-950/65 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <form 
            onSubmit={handleReviewSubmit}
            className="bg-white rounded-3xl border border-dark-100 max-w-md w-full p-6 shadow-2xl animate-scale-in"
          >
            <div className="flex justify-between items-center pb-3 border-b border-dark-100 mb-4">
              <h3 className="font-display text-sm font-black uppercase tracking-wider text-dark-900">
                Write Product Review
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="p-1 rounded-lg hover:bg-dark-50 text-dark-400 hover:text-dark-750 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs font-bold text-dark-800 mb-4">
              Reviewing: <span className="text-primary-600">{reviewProductName}</span>
            </p>

            {/* Stars selection */}
            <div className="mb-5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-500 mb-2">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star 
                      size={24} 
                      className={star <= reviewRating ? 'fill-amber-400 stroke-amber-400' : 'text-dark-200'}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review text */}
            <div className="mb-6">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-500 mb-1.5">Your Feedback</label>
              <textarea
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with this product's quality, fit, and material..."
                rows={4}
                className="w-full p-3.5 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-xs text-dark-900 bg-white"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2.5 pt-3 border-t border-dark-100/60">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-5 py-2.5 border border-dark-200 hover:bg-dark-50 text-dark-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
              >
                Submit Review
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ── Return / Exchange Wizard Modal ────────────────── */}
      {showReturnModal && (
        <div className="fixed inset-0 z-[150] bg-dark-950/65 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in select-none">
          <div className="bg-white rounded-3xl border border-dark-100 max-w-md w-full p-6 shadow-2xl animate-scale-in relative">
            
            {/* Header */}
            <div className="flex justify-between items-center pb-3.5 border-b border-dark-100 mb-5">
              <div>
                <h3 className="font-display text-xs font-black uppercase tracking-widest text-dark-900">
                  Return / Exchange Request
                </h3>
                <span className="text-[10px] text-dark-400 font-semibold block mt-0.5">
                  Step {returnStep} of 4
                </span>
              </div>
              <button
                onClick={() => setShowReturnModal(false)}
                className="p-1 rounded-lg hover:bg-dark-50 text-dark-400 hover:text-dark-750 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* STEP 1: Select Items */}
            {returnStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-dark-500 leading-relaxed">
                  Select the items in your order that you wish to return or exchange:
                </p>
                
                <div className="max-h-60 overflow-y-auto divide-y divide-dark-50 border border-dark-100 rounded-2xl p-2.5">
                  {order.items.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => toggleItemSelection(idx)}
                      className={`w-full p-3.5 flex items-center gap-3.5 rounded-xl text-left transition-colors ${
                        selectedItems[idx] ? 'bg-primary-50/15' : 'hover:bg-dark-50/60'
                      }`}
                    >
                      {/* Checkbox indicator */}
                      <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                        selectedItems[idx] ? 'bg-primary-600 border-primary-600 text-white' : 'border-dark-300'
                      }`}>
                        {selectedItems[idx] && <CheckCircle size={12} className="stroke-white" />}
                      </div>

                      <img src={item.image} alt={item.name} className="w-10 h-13 object-cover rounded-lg bg-dark-50" />
                      
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-dark-850 truncate">{item.name}</h4>
                        <p className="text-[10px] text-dark-400 mt-0.5">Size: {item.size} · Qty: {item.quantity}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Select Reason */}
            {returnStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-dark-500">
                  Please select the primary reason for returning the selected items:
                </p>

                <div className="flex flex-col gap-2">
                  {[
                    'Size Issue (Too Large / Too Small)',
                    'Damaged Product (Torn, Defective)',
                    'Wrong Item Received',
                    'Product Quality Issue (Material, Finish)',
                    'Changed Mind / No Longer Needed',
                  ].map((reason) => (
                    <button
                      key={reason}
                      onClick={() => setReturnReason(reason)}
                      className={`w-full p-3.5 rounded-2xl border text-xs font-semibold text-left transition-all ${
                        returnReason === reason
                          ? 'border-primary-600 bg-primary-50/10 text-primary-700 shadow-sm ring-1 ring-primary-500/10'
                          : 'border-dark-100 bg-white hover:border-dark-200 text-dark-700'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: Return Method */}
            {returnStep === 3 && (
              <div className="space-y-4">
                <p className="text-xs text-dark-500">
                  How would you like us to process this request?
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'refund', title: 'Refund to Original Payment Method', desc: 'Direct refund back to your cards/UPI within 5-7 working days.', icon: CreditCard },
                    { id: 'credit', title: 'Refund as Store Credits', desc: 'Added instantly to your TrendHive wallet upon verification.', icon: ShoppingBag },
                    { id: 'exchange', title: 'Exchange for Size Swap', desc: 'Free sizing exchange. Schedulers will bring swap items.', icon: RefreshCw },
                  ].map((opt) => {
                    const IconComp = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setReturnType(opt.id)}
                        className={`w-full p-4 rounded-2xl border-2 text-left flex items-start gap-3.5 transition-all ${
                          returnType === opt.id
                            ? 'border-primary-600 bg-primary-50/10 shadow-sm'
                            : 'border-dark-100 bg-white hover:border-dark-200'
                        }`}
                      >
                        <IconComp size={16} className={`flex-shrink-0 mt-0.5 ${returnType === opt.id ? 'text-primary-600' : 'text-dark-400'}`} />
                        <div>
                          <p className="text-xs font-bold text-dark-900">{opt.title}</p>
                          <p className="text-[10px] text-dark-400 mt-1 leading-normal font-semibold">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: Comments and Photo */}
            {returnStep === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1.5">Additional Details</label>
                  <textarea
                    value={returnComments}
                    onChange={(e) => setReturnComments(e.target.value)}
                    placeholder="Provide any additional comments (e.g. fit specifics, damage details)..."
                    rows={3}
                    className="w-full p-3 border border-dark-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-xs text-dark-900 bg-white"
                  />
                </div>

                {/* Simulated file upload */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-400 mb-1.5">Upload Photo Proof (Optional)</label>
                  
                  {mockPhotoName ? (
                    <div className="p-4 border border-emerald-200 bg-emerald-50/20 rounded-2xl flex items-center justify-between text-xs text-emerald-800">
                      <span className="font-semibold truncate max-w-[200px]">{mockPhotoName}</span>
                      <button 
                        onClick={() => setMockPhotoName('')}
                        className="text-red-500 font-bold hover:text-red-700 transition-colors uppercase tracking-wider text-[9px]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleMockFileUpload}
                      className="w-full py-6 border-2 border-dashed border-dark-200 hover:border-primary-450 hover:bg-dark-50 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors group"
                    >
                      <UploadCloud size={24} className="text-dark-350 group-hover:text-primary-500 transition-colors" />
                      <span className="text-[11px] font-bold text-dark-600 group-hover:text-dark-900">Drag & drop or Click to upload</span>
                      <span className="text-[9px] text-dark-450">PNG, JPG up to 5MB</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Wizard actions */}
            <div className="flex justify-between items-center gap-3 mt-8 pt-4 border-t border-dark-100/60 flex-shrink-0">
              {returnStep > 1 ? (
                <button
                  onClick={() => setReturnStep((s) => s - 1)}
                  className="w-1/2 py-3 border border-dark-200 hover:bg-dark-50 text-dark-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Back
                </button>
              ) : (
                <button
                  onClick={() => setShowReturnModal(false)}
                  className="w-1/2 py-3 border border-dark-200 hover:bg-dark-50 text-dark-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Cancel
                </button>
              )}

              {returnStep < 4 ? (
                <button
                  onClick={handleReturnNext}
                  className="w-1/2 py-3 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1"
                >
                  Continue
                  <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  onClick={handleReturnSubmit}
                  className="w-1/2 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
                >
                  Submit Request
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default OrderDetail;
