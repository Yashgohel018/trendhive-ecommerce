// src/pages/static/ReturnsPolicy.jsx
import { RefreshCw, CheckCircle2, XCircle, Clock, Package, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta';

const ReturnsPolicy = () => {
  usePageMeta('Returns & Refund Policy', 'TrendHive offers a 30-day hassle-free return policy. Learn how to return, exchange, or get a refund.');
  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
          <RefreshCw size={30} className="text-primary-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-2">Returns & Refund Policy</h1>
        <p className="text-dark-300">30-day hassle-free returns. No questions asked.</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">

        {/* Quick summary */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: Clock,      title: '30-Day Window',    desc: 'From date of delivery', color: 'bg-blue-50 border-blue-100 text-blue-700' },
            { icon: RefreshCw,  title: 'Free Pickup',      desc: 'We collect from you',   color: 'bg-green-50 border-green-100 text-green-700' },
            { icon: Package,    title: '5–7 Day Refund',   desc: 'To original source',    color: 'bg-slate-50 border-slate-200 text-slate-700' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className={`rounded-2xl border p-5 text-center ${color}`}>
              <Icon size={24} className="mx-auto mb-2" strokeWidth={1.75} />
              <p className="font-bold text-sm">{title}</p>
              <p className="text-xs mt-1 opacity-80">{desc}</p>
            </div>
          ))}
        </div>

        {/* Eligible items */}
        <section>
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-5">What Can Be Returned?</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="card p-5">
              <div className="flex items-center gap-2 text-green-600 font-bold mb-4">
                <CheckCircle2 size={18} strokeWidth={2} />
                Eligible for Return
              </div>
              <ul className="space-y-2 text-sm text-dark-600">
                {[
                  'Unworn, unwashed clothing with tags intact',
                  'Received wrong size or colour',
                  'Manufacturing defect or damage',
                  'Item not as described on website',
                  'Sealed accessories (unopened)',
                ].map(t => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-2 text-red-600 font-bold mb-4">
                <XCircle size={18} strokeWidth={2} />
                Not Eligible
              </div>
              <ul className="space-y-2 text-sm text-dark-600">
                {[
                  'Items worn, washed, or altered',
                  'Products without original tags',
                  'Innerwear, lingerie & swimwear',
                  'Personalised / custom-embroidered items',
                  'Items returned after 30 days',
                ].map(t => (
                  <li key={t} className="flex items-start gap-2">
                    <XCircle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How to return */}
        <section>
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-5">How to Initiate a Return</h2>
          <div className="space-y-4">
            {[
              { step: '01', title: 'Go to My Orders',           desc: 'Login → Account → My Orders → select the order you want to return.' },
              { step: '02', title: 'Click "Request Return"',    desc: 'Select the item(s) to return, choose a reason (Wrong size / Defective / etc.), and select Return or Exchange.' },
              { step: '03', title: 'Await Approval (24–48h)',   desc: 'Our team reviews your request. You\'ll receive a notification once approved.' },
              { step: '04', title: 'Schedule Free Pickup',      desc: 'Our courier partner contacts you to schedule a convenient pickup time.' },
              { step: '05', title: 'Receive Refund / Exchange', desc: 'Refund processed in 5–7 business days after quality check. Exchange shipped in 2–3 days.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-5 p-5 card">
                <span className="font-display text-3xl font-black text-primary-200 leading-none flex-shrink-0">{step}</span>
                <div>
                  <p className="font-bold text-dark-900 mb-1">{title}</p>
                  <p className="text-sm text-dark-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Refund timeline */}
        <section>
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-5">Refund Timeline</h2>
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-dark-50">
                <tr>
                  <th className="text-left px-5 py-3 text-dark-700 font-semibold">Payment Method</th>
                  <th className="text-left px-5 py-3 text-dark-700 font-semibold">Refund Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-100">
                {[
                  ['UPI / Net Banking',     '3–5 business days'],
                  ['Credit / Debit Card',   '5–7 business days'],
                  ['Cash on Delivery (COD)', '5–7 days (Bank transfer)'],
                  ['TrendHive Wallet',      'Instant'],
                ].map(([method, timeline]) => (
                  <tr key={method}>
                    <td className="px-5 py-3 text-dark-600">{method}</td>
                    <td className="px-5 py-3 text-dark-800 font-semibold">{timeline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex gap-3 p-5 bg-amber-50 border border-amber-100 rounded-xl">
          <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-900 text-sm mb-1">Need help with a return?</p>
            <p className="text-sm text-amber-700">Contact us at <a href="mailto:support@trendhive.com" className="font-bold underline">support@trendhive.com</a> or call <a href="tel:+919876543210" className="font-bold underline">+91 98765 43210</a>. We're available 24/7.</p>
          </div>
        </div>

        <div className="text-center">
          <Link to="/account/orders" className="btn-primary inline-flex items-center gap-2">
            Go to My Orders <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReturnsPolicy;
