import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  CreditCard, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  TreePine
} from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import { Guest, verifyDni } from '../services/api';
import { isRsvpExpired, getDeadlineExpiredMessage } from '../utils/dateValidation';
import logoBrand from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import { 
  wreathImg, 
  bellsImg, 
  giftRedImg, 
  gingerbreadImg, 
  ChristmasCorner 
} from './ChristmasDecorations';

interface DniModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGuestVerified: (guest: Guest) => void;
}

export const DniModal: React.FC<DniModalProps> = ({
  isOpen,
  onClose,
  onGuestVerified,
}) => {
  const { t } = useLanguage();
  const [dni, setDni] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus and reset state when opened
  useEffect(() => {
    if (isOpen) {
      setDni('');
      setError(null);
      setLoading(false);
      setShake(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleVerifySubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (isRsvpExpired()) {
      setError(getDeadlineExpiredMessage());
      triggerShake();
      return;
    }

    const clean = dni.trim();

    if (!clean) {
      setError(t.dniModal.emptyError);
      triggerShake();
      return;
    }

    setLoading(true);
    setError(null);

    const res = await verifyDni(clean);
    setLoading(false);

    if (res.success && res.guest) {
      // Immediately open letter with animation
      onGuestVerified(res.guest);
    } else {
      setError(res.message || t.dniModal.notFoundError);
      triggerShake();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div 
        className={`relative w-full max-w-md rounded-2xl bg-[#FEF8ED] border-2 border-[#AE3738]/30 shadow-2xl p-6 sm:p-8 z-10 transition-all select-none ${
          shake ? 'animate-shake' : ''
        }`}
        style={{
          boxShadow: '0 25px 50px -12px rgba(174, 55, 56, 0.25), 0 0 0 1px rgba(174, 55, 56, 0.1)',
        }}
      >
        {/* Brand Corner Notch Accents & Prominent Festive Holly Sprigs */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738]/40 rounded-tl-sm pointer-events-none" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738]/40 rounded-tr-sm pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738]/40 rounded-bl-sm pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738]/40 rounded-br-sm pointer-events-none" />
        
        {/* Large Prominent Christmas Corners */}
        <ChristmasCorner position="top-left" className="top-0 left-0 w-16 h-16 sm:w-20 sm:h-20" />
        <ChristmasCorner position="top-right" className="top-0 right-0 w-16 h-16 sm:w-20 sm:h-20" />
        <ChristmasCorner position="bottom-left" className="bottom-0 left-0 w-14 h-14 sm:w-16 sm:h-16" />
        <ChristmasCorner position="bottom-right" className="bottom-0 right-0 w-14 h-14 sm:w-16 sm:h-16" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#52525B] hover:text-[#AE3738] rounded-full hover:bg-[#AE3738]/10 transition-colors cursor-pointer z-30"
          aria-label={t.dniModal.closeAria}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header with Rich Christmas Decoration Trio */}
        <div className="relative z-10 flex flex-col items-center text-center mb-5 sm:mb-6">
          <div className="relative mb-2 flex items-center justify-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 -rotate-12 filter drop-shadow-md">
              <img src={bellsImg} alt="" className="w-full h-full object-contain" />
            </div>
            <img 
              src={logoBrand} 
              alt={t.common.brandName} 
              onError={(e) => { e.currentTarget.src = fallbackLogo; }}
              className="h-10 sm:h-12 w-auto object-contain drop-shadow-xs"
            />
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rotate-12 filter drop-shadow-md">
              <img src={wreathImg} alt="" className="w-full h-full object-contain" />
            </div>
          </div>

          <span className="px-3 py-0.5 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] border border-[#AE3738]/20 flex items-center gap-1.5 mb-1 shadow-xs">
            <TreePine className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t.common.clubSince}</span>
            <TreePine className="w-3.5 h-3.5 text-emerald-700" />
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-[#18181B] tracking-tight mt-0.5">
            {t.common.holidayGathering}
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] font-medium mt-1 max-w-xs">
            {t.dniModal.subtitle}
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleVerifySubmit} className="flex flex-col gap-4">
          <div>
            <label 
              htmlFor="dni-input" 
              className="block text-xs font-bold uppercase tracking-wider text-[#18181B] mb-1.5"
            >
              {t.dniModal.label}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#AE3738]">
                <CreditCard className="w-5 h-5" />
              </div>
              <input
                ref={inputRef}
                id="dni-input"
                type="text"
                inputMode="numeric"
                maxLength={12}
                value={dni}
                onChange={(e) => {
                  setDni(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.dniModal.placeholder}
                disabled={loading}
                autoComplete="off"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-[#AE3738]/30 focus:border-[#AE3738] text-[#18181B] font-semibold text-sm sm:text-base placeholder:text-zinc-400 focus:outline-none transition-all shadow-inner tracking-wider"
              />
            </div>
          </div>

          {/* Error Message Box */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-[#AE3738] text-xs font-semibold animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] disabled:bg-zinc-400 text-[#FEF8ED] font-black text-sm tracking-wider uppercase transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer border border-[#FEF8ED]/30"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.dniModal.verifying}</span>
              </>
            ) : (
              <>
                <span>{t.dniModal.openButton}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Helper Links with Subtle Holiday Accents */}
        <div className="relative mt-5 pt-4 border-t border-[#AE3738]/15 flex flex-col items-center gap-1.5 z-20">
          <div className="hidden sm:block absolute -left-1 -top-2 w-8 h-8 pointer-events-none drop-shadow-sm -rotate-6">
            <img src={giftRedImg} alt="" className="w-full h-full object-contain" />
          </div>
          <div className="hidden sm:block absolute -right-1 -top-2 w-8 h-8 pointer-events-none drop-shadow-sm rotate-6">
            <img src={gingerbreadImg} alt="" className="w-full h-full object-contain" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: modalShake 0.5s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
