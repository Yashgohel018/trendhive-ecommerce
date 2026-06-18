// src/pages/static/LegalPage.jsx
// Reusable component for Privacy Policy, Terms of Service, Cookie Policy
import { Shield, FileText, Cookie } from 'lucide-react';
import { useParams, useLocation } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta';

const privacyContent = [
  { title: '1. Information We Collect', body: 'We collect information you provide when you create an account, place an order, or contact our support team. This includes your name, email address, phone number, delivery address, and payment information (processed securely by our payment partners — we never store card numbers). We also collect usage data such as pages visited, products viewed, and search queries to improve your shopping experience.' },
  { title: '2. How We Use Your Information', body: 'We use your information to process orders and deliver products, personalise your shopping experience, send order updates and promotional communications (which you can opt out of at any time), improve our services, and prevent fraud and ensure security. We do not sell your personal data to third parties.' },
  { title: '3. Cookies', body: 'We use essential cookies to keep your cart active and maintain your login session. We also use analytics cookies (Google Analytics) to understand how shoppers use TrendHive. You can manage cookie preferences in your browser settings or via our Cookie Policy page.' },
  { title: '4. Data Security', body: 'TrendHive uses industry-standard encryption (TLS/SSL) for all data in transit. Passwords are hashed and never stored in plain text. Payment data is processed via PCI-DSS certified gateways (Razorpay, Stripe). We conduct regular security audits and vulnerability assessments.' },
  { title: '5. Data Retention', body: 'We retain your account data for as long as your account is active. If you delete your account, we will anonymise and delete your personal data within 30 days, except where retention is required by law (e.g. tax records).' },
  { title: '6. Your Rights', body: 'You have the right to access, correct, or delete your personal data at any time via your Profile settings. You can also request a full data export, object to processing for marketing purposes, or withdraw consent. Contact privacy@trendhive.com for any privacy-related requests.' },
  { title: '7. Contact Us', body: 'For privacy queries, contact our Data Protection Officer at privacy@trendhive.com or write to: TrendHive Pvt. Ltd., 14th Floor, Platina Building, BKC, Mumbai 400051, India.' },
];

const termsContent = [
  { title: '1. Acceptance of Terms', body: 'By accessing or using TrendHive.in, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, please do not use our platform. These terms apply to all visitors, users, and registered customers.' },
  { title: '2. Account Registration', body: 'You must be at least 18 years old to create a TrendHive account. You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. Notify us immediately of any unauthorised use.' },
  { title: '3. Product Listings & Pricing', body: 'All prices are in Indian Rupees (₹) inclusive of applicable taxes unless stated otherwise. We reserve the right to modify prices and availability at any time without prior notice. In the event of a pricing error, we will contact you before processing your order.' },
  { title: '4. Orders & Cancellations', body: 'Placing an order constitutes a binding offer to purchase. We reserve the right to cancel any order due to stock unavailability, pricing errors, or suspected fraud. Customers may cancel orders before shipment via My Orders.' },
  { title: '5. Intellectual Property', body: 'All content on TrendHive — including logos, product images, text, and design — is the intellectual property of TrendHive Pvt. Ltd. or its licensors. You may not reproduce, distribute, or use this content without written permission.' },
  { title: '6. Limitation of Liability', body: 'TrendHive\'s liability for any claim arising out of or related to your use of the platform shall not exceed the amount you paid for the specific transaction giving rise to the claim. We are not liable for indirect, incidental, or consequential damages.' },
  { title: '7. Governing Law', body: 'These Terms shall be governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.' },
];

const cookiesContent = [
  { title: '1. What Are Cookies?', body: 'Cookies are small text files placed on your device when you visit a website. They help the site remember your preferences and improve your browsing experience. TrendHive uses both session cookies (deleted when you close the browser) and persistent cookies (stored for a set period).' },
  { title: '2. Essential Cookies', body: 'These cookies are required for TrendHive to function. They maintain your login session, keep items in your cart, and remember your preferences (like dark mode). You cannot opt out of essential cookies without affecting core functionality.' },
  { title: '3. Analytics Cookies', body: 'We use Google Analytics to understand how visitors interact with TrendHive — which pages are popular, where users drop off in checkout, and how our marketing campaigns perform. All analytics data is anonymised and aggregated.' },
  { title: '4. Marketing & Advertising Cookies', body: 'If you click on a TrendHive advertisement on a third-party platform, a cookie may be set to measure the effectiveness of that ad. We do not use invasive tracking or sell your cookie data to advertisers.' },
  { title: '5. Managing Cookies', body: 'You can control cookies through your browser settings. Most browsers allow you to block or delete cookies. Note that blocking essential cookies will impact your ability to use TrendHive features like your cart and login.' },
  { title: '6. Updates to This Policy', body: 'We may update our Cookie Policy from time to time. The date at the top of this page indicates when it was last revised. Continued use of TrendHive after updates constitutes acceptance of the revised policy.' },
];

const configs = {
  privacy:  { title: 'Privacy Policy',    icon: Shield, content: privacyContent, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  terms:    { title: 'Terms of Service',  icon: FileText, content: termsContent, color: 'text-slate-400', bg: 'bg-slate-500/20' },
  cookies:  { title: 'Cookie Policy',     icon: Cookie, content: cookiesContent, color: 'text-amber-400', bg: 'bg-amber-500/20' },
};

const LegalPage = ({ type }) => {
  const cfg = configs[type] || configs['privacy'];
  usePageMeta(cfg.title, `TrendHive ${cfg.title} — your guide to how we handle data and your rights.`);
  const Icon = cfg.icon;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-16 px-4 text-center">
        <div className={`w-16 h-16 rounded-2xl ${cfg.bg} flex items-center justify-center mx-auto mb-4`}>
          <Icon size={30} className={cfg.color} strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-2">{cfg.title}</h1>
        <p className="text-dark-300">Last updated: June 2026</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        {cfg.content.map(({ title, body }) => (
          <section key={title}>
            <h2 className="font-display text-xl font-bold text-dark-900 mb-3">{title}</h2>
            <p className="text-dark-600 leading-relaxed text-sm">{body}</p>
          </section>
        ))}

        <div className="border-t border-dark-100 pt-8">
          <p className="text-xs text-dark-400">
            Questions about this policy? Email us at{' '}
            <a href="mailto:legal@trendhive.com" className="text-primary-600 font-semibold hover:underline">legal@trendhive.com</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LegalPage;
