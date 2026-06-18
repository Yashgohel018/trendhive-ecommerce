import { useState, useEffect } from 'react';
import { X, Ruler, Check, Info } from 'lucide-react';

const SIZE_TABLES = {
  apparel: [
    { size: 'XS',  chest: '34 in / 86 cm',  waist: '28 in / 71 cm',  length: '26 in / 66 cm' },
    { size: 'S',   chest: '36 in / 91 cm',  waist: '30 in / 76 cm',  length: '27 in / 68 cm' },
    { size: 'M',   chest: '39 in / 99 cm',  waist: '32 in / 81 cm',  length: '28 in / 71 cm' },
    { size: 'L',   chest: '42 in / 106 cm', waist: '35 in / 89 cm',  length: '29 in / 74 cm' },
    { size: 'XL',  chest: '45 in / 114 cm', waist: '38 in / 97 cm',  length: '30 in / 76 cm' },
    { size: 'XXL', chest: '48 in / 122 cm', waist: '41 in / 104 cm', length: '31 in / 79 cm' },
  ],
  pants: [
    { size: '28', waist: '28 in / 71 cm', hips: '34 in / 86 cm', inseam: '30 in / 76 cm' },
    { size: '30', waist: '30 in / 76 cm', hips: '36 in / 91 cm', inseam: '30 in / 76 cm' },
    { size: '32', waist: '32 in / 81 cm', hips: '38 in / 97 cm', inseam: '32 in / 81 cm' },
    { size: '34', waist: '34 in / 86 cm', hips: '40 in / 102 cm', inseam: '32 in / 81 cm' },
    { size: '36', waist: '36 in / 91 cm', hips: '42 in / 107 cm', inseam: '32 in / 81 cm' },
  ],
  shoes: [
    { size: '7',  length: '9.6 in / 24.4 cm', width: '3.6 in / 9.1 cm' },
    { size: '8',  length: '10.0 in / 25.4 cm', width: '3.7 in / 9.4 cm' },
    { size: '9',  length: '10.3 in / 26.2 cm', width: '3.8 in / 9.7 cm' },
    { size: '10', length: '10.6 in / 27.0 cm', width: '3.9 in / 9.9 cm' },
    { size: '11', length: '11.0 in / 27.9 cm', width: '4.0 in / 10.2 cm' },
  ]
};

const SizeFinderModal = ({ isOpen, onClose, product, onSelectSize, currentSelectedSize }) => {
  const [height, setHeight] = useState(172); // cm
  const [weight, setWeight] = useState(68);  // kg
  const [fit, setFit] = useState('regular');  // 'slim' | 'regular' | 'loose'
  const [tab, setTab] = useState('calculator'); // 'calculator' | 'chart'
  const [recommendation, setRecommendation] = useState('');
  const [calculated, setCalculated] = useState(false);

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Determine sizing type based on product specs or sizes array
  const isShoes = product.category?.toLowerCase() === 'footwear' || product.sizes?.some(s => ['7','8','9','10','11'].includes(s));
  const isPants = product.sizes?.some(s => ['28','30','32','34','36'].includes(s));
  const sizeType = isShoes ? 'shoes' : (isPants ? 'pants' : 'apparel');

  const calculateRecommendation = (e) => {
    e.preventDefault();
    const availableSizes = product.sizes || [];
    if (availableSizes.length === 0) return;

    let recSize = '';

    if (sizeType === 'shoes') {
      // Shoe recommendation base index (7 to 11)
      let score = 8;
      if (height < 165) score = 7;
      else if (height >= 165 && height < 175) score = 8;
      else if (height >= 175 && height < 183) score = 9;
      else if (height >= 183 && height < 190) score = 10;
      else score = 11;
      
      recSize = score.toString();
    } else if (sizeType === 'pants') {
      // Pants size recommendation (28 to 36)
      const pantsSizes = ['28', '30', '32', '34', '36'];
      let pantsIndex = 1; // default '30'
      if (weight < 60) pantsIndex = 0;
      else if (weight >= 60 && weight < 70) pantsIndex = 1;
      else if (weight >= 70 && weight < 80) pantsIndex = 2;
      else if (weight >= 80 && weight < 90) pantsIndex = 3;
      else pantsIndex = 4; // '36' (90+ kg)

      // Adjust based on fit preference for pants
      if (fit === 'slim') {
        pantsIndex = Math.max(0, pantsIndex - 1);
      } else if (fit === 'loose') {
        pantsIndex = Math.min(pantsSizes.length - 1, pantsIndex + 1);
      }

      recSize = pantsSizes[pantsIndex];
    } else {
      // Apparel recommendation (XS to XXL)
      const sizeIndexMap = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      
      // Determine weight-based base size (aligned 100% with static size table waist metrics)
      let baseIndex = 2; // Default M
      if (weight < 55) baseIndex = 0; // XS (waist 28)
      else if (weight >= 55 && weight < 65) baseIndex = 1; // S (waist 30)
      else if (weight >= 65 && weight < 75) baseIndex = 2; // M (waist 32)
      else if (weight >= 75 && weight < 85) baseIndex = 3; // L (waist 35)
      else if (weight >= 85 && weight < 95) baseIndex = 4; // XL (waist 38)
      else baseIndex = 5; // XXL (waist 41, 95+ kg)

      // Adjust based on height (for length / proportions)
      let heightAdjustment = 0;
      if (height > 182 && baseIndex < 5) {
        if (weight < 85) {
          heightAdjustment = 1; // shift up for length
        }
      }
      if (height < 162 && weight < 65) {
        heightAdjustment = -1; // shift down for length/sleeves if light
      }

      let finalIndex = baseIndex + heightAdjustment;
      finalIndex = Math.max(0, Math.min(sizeIndexMap.length - 1, finalIndex));

      // Adjust based on fit preference
      if (fit === 'slim') {
        finalIndex = Math.max(0, finalIndex - 1);
      } else if (fit === 'loose') {
        finalIndex = Math.min(sizeIndexMap.length - 1, finalIndex + 1);
      }

      recSize = sizeIndexMap[finalIndex] || 'M';
    }

    // Fallback if the recommended size is not in the product's available sizes
    if (!availableSizes.includes(recSize)) {
      if (sizeType === 'shoes' || sizeType === 'pants') {
        const targetVal = Number(recSize);
        let closest = availableSizes[0];
        let minDiff = Infinity;
        availableSizes.forEach(s => {
          const val = Number(s);
          if (!isNaN(val) && !isNaN(targetVal)) {
            const diff = Math.abs(val - targetVal);
            if (diff < minDiff) {
              minDiff = diff;
              closest = s;
            }
          }
        });
        recSize = closest;
      } else {
        // apparel
        const sizesOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
        const targetIndex = sizesOrder.indexOf(recSize);
        if (targetIndex !== -1) {
          let closest = availableSizes[0];
          let minDiff = Infinity;
          availableSizes.forEach(s => {
            const idx = sizesOrder.indexOf(s);
            if (idx !== -1) {
              const diff = Math.abs(idx - targetIndex);
              if (diff < minDiff) {
                minDiff = diff;
                closest = s;
              }
            }
          });
          recSize = closest;
        }
      }
    }

    setRecommendation(recSize);
    setCalculated(true);
  };

  const handleApply = () => {
    onSelectSize(recommendation);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-dark-950/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-white dark:bg-dark-900 rounded-3xl shadow-2xl flex flex-col z-10 animate-scale-in border border-dark-100 dark:border-dark-800 overflow-hidden max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-dark-100 dark:border-dark-800 flex items-center justify-between bg-dark-50/30 dark:bg-dark-950/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950/30 text-primary-600 flex items-center justify-center shadow-sm">
              <Ruler size={16} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-dark-950 dark:text-white leading-tight">Size Finder</h3>
              <p className="text-[11px] text-dark-400 dark:text-dark-500 mt-0.5">Find your perfect fit for {product.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-dark-50 dark:hover:bg-dark-800 text-dark-400 hover:text-dark-700 transition-colors border border-transparent dark:border-dark-800"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-dark-100 dark:border-dark-800 bg-white dark:bg-dark-900 px-4">
          <button
            onClick={() => setTab('calculator')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 text-center transition-all ${
              tab === 'calculator'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-dark-400 hover:text-dark-600'
            }`}
          >
            Sizing Calculator
          </button>
          <button
            onClick={() => setTab('chart')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 text-center transition-all ${
              tab === 'chart'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-dark-400 hover:text-dark-600'
            }`}
          >
            Garment Dimensions Chart
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          {tab === 'calculator' ? (
            /* SIZING CALCULATOR TAB */
            <div className="flex flex-col gap-6">
              {!calculated ? (
                <form onSubmit={calculateRecommendation} className="flex flex-col gap-5">
                  {/* Height Input */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-dark-600 dark:text-dark-400 uppercase tracking-wider">Your Height</label>
                      <span className="text-sm font-semibold text-dark-800 dark:text-dark-200">{height} cm ({Math.round(height * 0.3937 / 12)} ft {Math.round(height * 0.3937 % 12)} in)</span>
                    </div>
                    <input
                      type="range"
                      min="140"
                      max="210"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full h-1 bg-dark-100 dark:bg-dark-800 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    />
                  </div>

                  {/* Weight Input */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-dark-600 dark:text-dark-400 uppercase tracking-wider">Your Weight</label>
                      <span className="text-sm font-semibold text-dark-800 dark:text-dark-200">{weight} kg ({Math.round(weight * 2.2046)} lbs)</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="130"
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="w-full h-1 bg-dark-100 dark:bg-dark-800 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    />
                  </div>

                  {/* Fit Selector (Disabled for shoes) */}
                  {sizeType !== 'shoes' && (
                    <div>
                      <label className="text-xs font-bold text-dark-600 dark:text-dark-400 uppercase tracking-wider block mb-2.5">Fit Preference</label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {['slim', 'regular', 'loose'].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setFit(opt)}
                            className={`py-2.5 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                              fit === opt
                                ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/20 text-primary-600 shadow-sm'
                                : 'border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-dark-500 hover:border-dark-300 hover:text-dark-700'
                            }`}
                          >
                            {opt.charAt(0).toUpperCase() + opt.slice(1)} Fit
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 mt-2 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-primary-600/15 hover:opacity-95 transition-all"
                  >
                    Calculate Recommended Size
                  </button>
                </form>
              ) : (
                /* RESULT DISPLAY SCREEN */
                <div className="flex flex-col items-center justify-center text-center py-4 gap-6 animate-scale-in">
                  <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/5 animate-pulse">
                    <span className="text-3xl font-black">{recommendation}</span>
                  </div>

                  <div className="max-w-xs">
                    <h4 className="font-display font-bold text-dark-950 dark:text-white text-lg leading-snug">
                      Your Recommended Size: <span className="text-primary-600">{recommendation}</span>
                    </h4>
                    <p className="text-xs text-dark-400 leading-relaxed mt-1.5">
                      Based on height of {height}cm, weight of {weight}kg, and preferred style fit, we estimate this size will suit you best.
                    </p>
                  </div>

                  <div className="w-full bg-dark-50/50 dark:bg-dark-950/20 border border-dark-100 dark:border-dark-800 rounded-2xl p-4 flex items-start gap-2.5 text-left">
                    <Info size={16} className="text-primary-500 mt-0.5 flex-shrink-0" />
                    <p className="text-[11px] text-dark-500 dark:text-dark-400 leading-normal">
                      The recommended size fits {product.brand}'s regular measurement standard. If you are between sizes, apply this recommendation and adjust in cart if necessary.
                    </p>
                  </div>

                  <div className="flex gap-3 w-full mt-2">
                    <button
                      onClick={() => setCalculated(false)}
                      className="flex-1 py-3 border border-dark-200 dark:border-dark-850 rounded-2xl bg-white dark:bg-dark-900 text-dark-600 dark:text-dark-450 font-bold text-xs uppercase tracking-wider transition-colors hover:bg-dark-50"
                    >
                      Re-calculate
                    </button>
                    <button
                      onClick={handleApply}
                      className="flex-[2] py-3 bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-600/10 hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Check size={14} strokeWidth={3} />
                      Apply Size {recommendation}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* GARMENT DIMENSIONS CHART TAB */
            <div className="flex flex-col gap-4">
              <div className="overflow-x-auto rounded-2xl border border-dark-100 dark:border-dark-800 shadow-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-dark-50/50 dark:bg-dark-950/30 text-dark-500 uppercase tracking-widest font-bold">
                      <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Size</th>
                      {sizeType === 'apparel' && (
                        <>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Chest</th>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Waist</th>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Garment Length</th>
                        </>
                      )}
                      {sizeType === 'pants' && (
                        <>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Waist</th>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Hips</th>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Inseam</th>
                        </>
                      )}
                      {sizeType === 'shoes' && (
                        <>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Foot Length</th>
                          <th className="p-3.5 border-b border-dark-100 dark:border-dark-800">Width</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_TABLES[sizeType].map((row) => (
                      <tr
                        key={row.size}
                        className={`hover:bg-dark-50/30 dark:hover:bg-dark-800/30 transition-colors ${
                          currentSelectedSize === row.size || recommendation === row.size
                            ? 'bg-primary-50/25 dark:bg-primary-950/10 text-primary-600 font-bold'
                            : 'text-dark-700 dark:text-dark-300'
                        }`}
                      >
                        <td className="p-3.5 border-b border-dark-100 dark:border-dark-800 font-bold flex items-center gap-1.5">
                          {row.size}
                          {(currentSelectedSize === row.size || recommendation === row.size) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 inline-block" />
                          )}
                        </td>
                        {sizeType === 'apparel' && (
                          <>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.chest}</td>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.waist}</td>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.length}</td>
                          </>
                        )}
                        {sizeType === 'pants' && (
                          <>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.waist}</td>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.hips}</td>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.inseam}</td>
                          </>
                        )}
                        {sizeType === 'shoes' && (
                          <>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.length}</td>
                            <td className="p-3.5 border-b border-dark-100 dark:border-dark-800">{row.width}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-dark-400 text-center italic mt-1 select-none">
                All sizes are standard dimensions. Actual fits may vary slightly based on fabrics and garment structure.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SizeFinderModal;
