// src/pages/static/SizeGuide.jsx
import { useState } from 'react';
import { Ruler } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';

const categories = ['Men', 'Women', 'Kids', 'Footwear'];

const sizeData = {
  Men: {
    label: "Men's Clothing",
    headers: ['Size', 'Chest (in)', 'Waist (in)', 'Hip (in)', 'Shoulder (in)'],
    rows: [
      ['XS', '34–35', '28–29', '34–35', '16'],
      ['S',  '36–37', '30–31', '36–37', '16.5'],
      ['M',  '38–40', '32–33', '38–40', '17.5'],
      ['L',  '41–43', '34–36', '41–43', '18.5'],
      ['XL', '44–46', '38–40', '44–46', '19.5'],
      ['XXL','47–49', '42–44', '47–49', '20.5'],
    ],
  },
  Women: {
    label: "Women's Clothing",
    headers: ['Size', 'Bust (in)', 'Waist (in)', 'Hip (in)', 'Length (in)'],
    rows: [
      ['XS', '31–32', '24–25', '33–34', '36'],
      ['S',  '33–34', '26–27', '35–36', '37'],
      ['M',  '35–36', '28–29', '37–38', '38'],
      ['L',  '37–38', '30–31', '39–40', '39'],
      ['XL', '39–41', '32–34', '41–43', '40'],
      ['XXL','42–44', '35–37', '44–46', '41'],
    ],
  },
  Kids: {
    label: "Kids' Clothing",
    headers: ['Size', 'Age', 'Height (cm)', 'Chest (in)', 'Waist (in)'],
    rows: [
      ['1–2Y', '1–2 yrs', '80–92',   '19–20', '18–19'],
      ['3–4Y', '3–4 yrs', '92–104',  '21–22', '19–20'],
      ['5–6Y', '5–6 yrs', '104–116', '23–24', '20–21'],
      ['7–8Y', '7–8 yrs', '116–128', '25–26', '21–22'],
      ['9–10Y','9–10 yrs','128–140', '27–28', '22–23'],
      ['11–12Y','11–12 yrs','140–152','29–30', '24–25'],
    ],
  },
  Footwear: {
    label: 'Footwear Sizes',
    headers: ['IN/UK', 'EU', 'US (M)', 'US (W)', 'Foot Length (cm)'],
    rows: [
      ['6',  '39', '7',  '8',  '24.5'],
      ['7',  '40', '8',  '9',  '25.4'],
      ['8',  '41', '9',  '10', '26.2'],
      ['9',  '42', '10', '11', '27.1'],
      ['10', '43', '11', '12', '27.9'],
      ['11', '44', '12', '13', '28.6'],
      ['12', '45', '13', '14', '29.4'],
    ],
  },
};

const tips = [
  'Measure yourself without heavy clothing for accurate results.',
  'For chest/bust, measure at the widest point and keep the tape horizontal.',
  'For waist, measure at your natural waistline (narrowest point).',
  'For footwear, measure foot length in the evening when feet are slightly larger.',
  'When in doubt between two sizes, go up for a relaxed fit or down for a slim fit.',
];

const SizeGuide = () => {
  usePageMeta('Size Guide', 'Find your perfect fit with TrendHive\'s comprehensive size guide for Men, Women, Kids, and Footwear.');
  const [active, setActive] = useState('Men');
  const data = sizeData[active];

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
          <Ruler size={30} className="text-primary-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-2">Size Guide</h1>
        <p className="text-dark-300">Find your perfect fit across all categories.</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active === cat
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                  : 'bg-white border border-dark-200 text-dark-700 hover:border-primary-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Size table */}
        <div className="card p-0 overflow-x-auto mb-10">
          <div className="px-6 py-4 border-b border-dark-100">
            <h2 className="font-bold text-dark-900">{data.label}</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-dark-50">
              <tr>
                {data.headers.map(h => (
                  <th key={h} className="text-left px-5 py-3 text-dark-700 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-100">
              {data.rows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-dark-50/30'}>
                  <td className="px-5 py-3 font-bold text-primary-700 text-sm">{row[0]}</td>
                  {row.slice(1).map((cell, j) => (
                    <td key={j} className="px-5 py-3 text-dark-600 whitespace-nowrap">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* How to measure */}
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div>
            <h3 className="font-display text-xl font-bold text-dark-900 mb-4">How to Measure</h3>
            <div className="space-y-3">
              {tips.map((tip, i) => (
                <div key={i} className="flex gap-3 text-sm text-dark-600">
                  <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                  {tip}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden h-60 md:h-auto">
            <img
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80"
              alt="Measuring guide"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Still unsure */}
        <div className="bg-primary-50 border border-primary-100 rounded-2xl p-6 text-center">
          <p className="font-bold text-dark-900 mb-1">Still unsure about your size?</p>
          <p className="text-dark-500 text-sm mb-4">Our style advisors are available 24/7 to help you pick the right fit.</p>
          <a href="mailto:support@trendhive.com" className="btn-primary text-sm">Contact Us</a>
        </div>
      </div>
    </div>
  );
};

export default SizeGuide;
