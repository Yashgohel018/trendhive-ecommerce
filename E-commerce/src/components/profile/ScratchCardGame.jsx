import { useEffect, useRef, useState } from 'react';
import { Gift, Copy, Check, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ScratchCardGame = ({ onRewardUnlocked, onRequestNewCard }) => {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [copied, setCopied] = useState(false);

  // Pool of rewards
  const REWARDS = [
    { code: 'LUCKY15', type: 'PERCENTAGE', discountValue: 15, label: '15% Off Your Entire Order!' },
    { code: 'SHIVE20', type: 'PERCENTAGE', discountValue: 20, label: '20% Off Your Entire Order!' },
    { code: 'FASHION25', type: 'PERCENTAGE', discountValue: 25, label: '25% Off Your Entire Order!' },
    { code: 'SUPREME30', type: 'PERCENTAGE', discountValue: 30, label: '30% Off Mega Discount!' },
  ];

  const initScratchCard = () => {
    // Generate a random reward
    const randomReward = REWARDS[Math.floor(Math.random() * REWARDS.length)];
    setCoupon(randomReward);
    setRevealed(false);
    setCopied(false);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Create premium metallic background
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#e2e8f0'); // slate-200
    grad.addColorStop(0.5, '#cbd5e1'); // slate-300
    grad.addColorStop(1, '#94a3b8'); // slate-400
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add overlay design / texture lines
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.fillRect(i, 0, 4, canvas.height);
    }

    // Add text label
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#475569'; // slate-600
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH TO REVEAL REWARD!', canvas.width / 2, canvas.height / 2 - 5);
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#64748b'; // slate-500
    ctx.fillText('Click & rub with cursor / swipe on mobile', canvas.width / 2, canvas.height / 2 + 15);
  };

  useEffect(() => {
    initScratchCard();
  }, []);

  const getPosition = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Handle touch events
    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    
    // Handle mouse events
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const draw = (e) => {
    if (!isDrawing.current || revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPosition(e);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 18, 0, 2 * Math.PI);
    ctx.fill();

    checkScratchPercentage();
  };

  const checkScratchPercentage = () => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    let clearedCount = 0;

    // Sample every 4th pixel alpha value to check cleared opacity
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) clearedCount++;
    }

    const totalSamples = pixels.length / 16;
    const percent = clearedCount / totalSamples;

    if (percent > 0.45) {
      // Auto-reveal the remainder
      setRevealed(true);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onRewardUnlocked(coupon);
    }
  };

  const handleCopy = () => {
    if (!coupon) return;
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    toast.success(`Coupon code ${coupon.code} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center bg-dark-50/50 dark:bg-dark-950/20 border border-dark-100 dark:border-dark-850 p-6 rounded-3xl w-full max-w-sm mx-auto shadow-sm">
      <div className="relative w-[300px] h-[180px] rounded-2xl overflow-hidden shadow-md bg-gradient-to-br from-primary-600/5 to-primary-800/5 border border-primary-500/10 flex flex-col items-center justify-center p-4">
        
        {/* Hidden Reward underneath */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-white dark:bg-dark-900 select-none text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center mb-2 animate-bounce">
            <Gift size={22} strokeWidth={2} />
          </div>
          <span className="text-[10px] font-black text-primary-600 tracking-widest uppercase">LUCKY REWARD</span>
          <h3 className="text-xl font-black text-dark-950 dark:text-white mt-1 uppercase tracking-tight">{coupon?.code}</h3>
          <p className="text-[11px] font-medium text-dark-500 dark:text-dark-450 mt-1 max-w-[200px]">{coupon?.label}</p>
        </div>

        {/* Canvas Scratch overlay */}
        <canvas
          ref={canvasRef}
          width={300}
          height={180}
          onMouseDown={() => { isDrawing.current = true; }}
          onMouseUp={() => { isDrawing.current = false; }}
          onMouseLeave={() => { isDrawing.current = false; }}
          onMouseMove={draw}
          onTouchStart={() => { isDrawing.current = true; }}
          onTouchEnd={() => { isDrawing.current = false; }}
          onTouchMove={draw}
          className={`absolute inset-0 cursor-pointer z-10 transition-opacity duration-500 ${
            revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>

      {/* Copy / Action area */}
      {revealed ? (
        <div className="flex flex-col gap-3 w-full mt-5 animate-scale-in">
          <button
            onClick={handleCopy}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-600/10 transition-all flex items-center justify-center gap-1.5"
          >
            {copied ? (
              <><Check size={14} strokeWidth={3} /> Copied!</>
            ) : (
              <><Copy size={14} /> Copy Promo Code</>
            )}
          </button>
          <button
            onClick={onRequestNewCard}
            className="w-full py-2.5 border border-dark-200 dark:border-dark-800 rounded-2xl bg-white dark:bg-dark-900 text-dark-500 hover:bg-dark-50 text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
          >
            <RefreshCw size={13} /> Scratch Another (150 pts)
          </button>
        </div>
      ) : (
        <p className="text-dark-400 dark:text-dark-500 text-[10px] font-medium mt-4 select-none">
          Scratch off the silver cover to claim your promo code.
        </p>
      )}
    </div>
  );
};

export default ScratchCardGame;
