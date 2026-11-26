import React from 'react';
import { X, Clock } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import logoBrand from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import { bellsImg, candlesImg, ChristmasCorner } from './ChristmasDecorations';
import { getRouteUrl, navigate } from '../utils/navigation';
import { getDeadlineText } from '../utils/dateValidation';

interface ExpiredGreetingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExpiredGreetingModal: React.FC<ExpiredGreetingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md select-none transition-opacity duration-300 animate-fade-in">
      {/* Backdrop click to dismiss */}
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card matching Card 2 Cronograma Aesthetic */}
      <div
        className="relative w-full max-w-[430px] sm:max-w-[480px] rounded-2xl sm:rounded-3xl bg-[#FEF8ED] border-2 border-[#AE3738]/40 shadow-2xl p-4 sm:p-5 text-[#18181B] flex flex-col justify-between max-h-[92vh] overflow-y-auto z-10 animate-[modalCardFadeIn_0.35s_cubic-bezier(0.16,1,0.3,1)_forwards]"
        style={{
          boxShadow: '0 25px 60px -15px rgba(174, 55, 56, 0.35)',
        }}
      >
        {/* Double Inset Cream Border & Brand Corners */}
        <div className="absolute inset-1.5 sm:inset-2 border border-[#AE3738]/20 rounded-xl sm:rounded-2xl pointer-events-none" />
        <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
        <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

        {/* Large Prominent Festive Pine & Holly Corners */}
        <ChristmasCorner position="top-left" className="top-0 left-0 w-12 h-12 sm:w-16 sm:h-16" />
        <ChristmasCorner position="top-right" className="top-0 right-0 w-12 h-12 sm:w-16 sm:h-16" />
        <ChristmasCorner position="bottom-left" className="bottom-0 left-0 w-10 h-10 sm:w-12 sm:h-12" />
        <ChristmasCorner position="bottom-right" className="bottom-0 right-0 w-10 h-10 sm:w-12 sm:h-12" />

        {/* Close Button Top Right */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-full bg-white/90 hover:bg-[#AE3738] text-zinc-500 hover:text-white border border-[#AE3738]/20 transition-all cursor-pointer z-30 shadow-xs"
          aria-label="Cerrar modal"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header with Bells and Candles */}
        <div className="relative z-10 flex flex-col items-center text-center pt-1 pb-1">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 -rotate-12 filter drop-shadow-xs">
              <img src={bellsImg} alt="" className="w-full h-full object-contain" />
            </div>
            <span className="px-3.5 py-1 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[9.5px] sm:text-[10.5px] font-black uppercase tracking-widest border border-[#AE3738]/20">
              {t.expiredModal.tag}
            </span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 rotate-12 filter drop-shadow-xs">
              <img src={candlesImg} alt="" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Logo Brand */}
          <div className="my-1">
            <img
              src={logoBrand}
              alt={t.common.brandName}
              className="h-8 sm:h-10 object-contain mx-auto filter drop-shadow-xs"
              onError={(e) => {
                (e.target as HTMLImageElement).src = fallbackLogo;
              }}
            />
          </div>
        </div>

        {/* Central Card with Image and Information from feliz.jpeg */}
        <div className="relative z-10 my-1 flex flex-col items-center">
          {/* Core Message from feliz.jpeg */}
          <div className="text-center mt-2 px-2">
            <h2 className="text-lg sm:text-xl font-black text-[#AE3738] tracking-tight">
              {t.expiredModal.merryChristmas}
            </h2>
            <p className="text-xs sm:text-sm font-serif italic text-zinc-700 mt-0.5 leading-snug">
              {t.expiredModal.quote}
            </p>
          </div>
        </div>

        {/* Deadline Notice Banner */}
        <div className="relative z-10 flex items-start gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-[#AE3738]/8 border border-[#AE3738]/20 my-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Clock className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 text-[11px] sm:text-xs">
            <span className="font-black text-[#18181B] block leading-tight">
              {t.expiredModal.periodClosedTitle}
            </span>
            <span className="text-zinc-600 font-medium block mt-0.5 leading-snug">
              {t.expiredModal.periodClosedText} <strong>{getDeadlineText()}</strong>.
            </span>
          </div>
        </div>

        {/* Bottom Actions matching Cronograma Card */}
        <div className="relative z-20 flex flex-col items-center justify-center gap-2 pt-2.5 mt-1 border-t border-[#AE3738]/20 px-2 text-center">
          <a
            href={getRouteUrl('history')}
            onClick={(e) => {
              e.preventDefault();
              onClose();
              navigate('history');
            }}
            className="text-xs sm:text-sm font-extrabold text-[#AE3738] hover:text-[#8E2829] underline hover:no-underline cursor-pointer transition-colors"
            title={t.common.learnHistory}
          >
            {t.common.learnHistory}
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
          >
            <span>{t.common.understood}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

