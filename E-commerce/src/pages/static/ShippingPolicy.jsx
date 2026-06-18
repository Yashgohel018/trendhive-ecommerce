// src/pages/static/ShippingPolicy.jsx
import { Truck, Clock, MapPin, Package, AlertCircle, CheckCircle2 } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';

const ShippingPolicy = () => {
  usePageMeta('Shipping Policy', 'TrendHive shipping policy — free shipping above ₹999, express delivery, and Pan-India coverage details.');
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
          <Truck size={30} className="text-primary-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-2">Shipping Policy</h1>
        <p className="text-dark-300">Last updated: June 2026</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* Quick summary cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-14">
          {[
            { icon: Truck,  title: 'Free Shipping',    desc: 'On orders above ₹999',     color: 'bg-green-50 border-green-100 text-green-700' },
            { icon: Clock,  title: 'Standard Delivery', desc: '3–5 business days',        color: 'bg-blue-50 border-blue-100 text-blue-700' },
            { icon: MapPin, title: 'Pan-India',         desc: '27,000+ pincodes covered', color: 'bg-sky-50 border-sky-100 text-sky-700' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className={`rounded-2xl border p-5 text-center ${color}`}>
              <Icon size={24} className="mx-auto mb-2" strokeWidth={1.75} />
              <p className="font-bold text-sm">{title}</p>
              <p className="text-xs mt-1 opacity-80">{desc}</p>
            </div>
          ))}
        </div>

        <div className="prose prose-slate max-w-none space-y-10">

          <section>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">1</span>
              Shipping Charges
            </h2>
            <div className="card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-dark-50">
                  <tr>
                    <th className="text-left px-5 py-3 text-dark-700 font-semibold">Order Value</th>
                    <th className="text-left px-5 py-3 text-dark-700 font-semibold">Standard Delivery</th>
                    <th className="text-left px-5 py-3 text-dark-700 font-semibold">Express Delivery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-100">
                  <tr>
                    <td className="px-5 py-3 text-dark-600">Below ₹999</td>
                    <td className="px-5 py-3 text-dark-800 font-semibold">₹99</td>
                    <td className="px-5 py-3 text-dark-800 font-semibold">₹199</td>
                  </tr>
                  <tr className="bg-green-50/50">
                    <td className="px-5 py-3 text-dark-600">₹999 and above</td>
                    <td className="px-5 py-3 font-bold text-green-700">FREE</td>
                    <td className="px-5 py-3 text-dark-800 font-semibold">₹99</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">2</span>
              Delivery Timelines
            </h2>
            <div className="space-y-3">
              {[
                { label: 'Order Confirmation',      time: 'Immediately after payment',    icon: CheckCircle2 },
                { label: 'Order Processing',         time: '12–24 hours (business days)', icon: Package },
                { label: 'Standard Delivery',        time: '3–5 business days',           icon: Truck },
                { label: 'Express Delivery',         time: '1–2 business days',           icon: Clock },
                { label: 'Remote Area / Tier-3',    time: 'May take up to 7–10 days',    icon: MapPin },
              ].map(({ label, time, icon: Icon }) => (
                <div key={label} className="flex items-center gap-4 p-4 rounded-xl border border-dark-100 bg-white">
                  <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-primary-600" strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-dark-900 text-sm">{label}</p>
                  </div>
                  <p className="text-sm text-dark-500 text-right">{time}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">3</span>
              Tracking Your Order
            </h2>
            <p className="text-dark-600 leading-relaxed">
              Once your order ships, a tracking ID is sent to your TrendHive notification centre. You can also visit the <strong>Track Order</strong> page with your Order ID to see real-time status updates.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">4</span>
              Non-Serviceable Areas
            </h2>
            <div className="flex gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl">
              <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={2} />
              <p className="text-sm text-amber-800">
                Some remote pincodes may not be serviceable or may have extended delivery timelines. We will notify you via email/notification if your pincode is not covered, and process a full refund immediately.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">5</span>
              Damaged or Lost Shipments
            </h2>
            <p className="text-dark-600 leading-relaxed">
              If your package arrives damaged or is reported lost by the courier, contact us at <a href="mailto:support@trendhive.com" className="text-primary-600 font-semibold hover:underline">support@trendhive.com</a> within 48 hours of the expected delivery date. We will investigate and arrange a replacement or full refund promptly.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
};

export default ShippingPolicy;
