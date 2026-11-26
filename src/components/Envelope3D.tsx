import React from 'react';
import { useLanguage } from '../locales/LanguageContext';
import logoCream from '../assets/logo-cream.png';
import logoBlack from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import bellsImg from '../assets/christmas/bells.png';
import { Guest } from '../services/api';

interface Envelope3DProps {
  isOpen: boolean;
  openStage: number; // 0 = closed, 1 = seal dissolving with effects, 2 = cards presented
  onSealClick: () => void;
  isBack: boolean;
  guest?: Guest | null;
}

export const Envelope3D: React.FC<Envelope3DProps> = ({
  isOpen,
  openStage,
  onSealClick,
  isBack,
}) => {
  const { t } = useLanguage();
  const isSealBroken = openStage >= 1;

  return (
    <div className="relative w-[360px] h-[235px] sm:w-[540px] sm:h-[350px] md:w-[620px] md:h-[400px] preserve-3d envelope-shadow">

      {/* 
        ========================================================================
        FACE 1: FRONT (MINIMALIST, SIMPLE & ELEGANT EMBOSSED LUXURY ENVELOPE)
        Rendered EXCLUSIVELY when facing the camera (!isBack).
        ========================================================================
      */}
      {!isBack && (
        <div 
          className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl select-none"
          style={{
            background: 'linear-gradient(145deg, #BD3D3E 0%, #AE3738 55%, #922D2E 100%)',
          }}
        >
          {/* Elegant Double Cream Inset Borders */}
          <div className="absolute inset-3 sm:inset-4 border border-[#FEF8ED]/40 rounded-xl pointer-events-none" />
          <div className="absolute inset-4.5 sm:inset-5.5 border border-[#FEF8ED]/20 rounded-lg pointer-events-none" />

          {/* Brand Signature Curved Notches in Corners (from brand identity) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 620 400" fill="none">
            <path d="M 0 0 L 75 0 Q 38 45, 0 90 Z" fill="#FEF8ED" />
            <path d="M 620 400 L 545 400 Q 582 355, 620 310 Z" fill="#FEF8ED" />
          </svg>

          {/* Subtle diagonal paper grain sheen */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-10"
            style={{
              background: 'radial-gradient(circle at 30% 25%, #FFFFFF 0%, transparent 65%)',
            }}
          />

          {/* 
            Center Minimalist Presentation
            Logo rendered directly in Warm Cream (#FEF8ED) on the envelope body
          */}
          <div className="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center w-[85%] max-w-[440px] pointer-events-none">
            {/* Christmas Holiday Bells Stamp Accent */}
            <div className="w-12 h-12 sm:w-16 sm:h-16 drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)] mb-1 flex items-center justify-center shrink-0">
              <img 
                src={bellsImg} 
                alt={t.common.holidayGathering} 
                className="max-w-full max-h-full object-contain filter drop-shadow-sm shrink-0"
              />
            </div>

            {/* Official Logo in Warm Cream */}
            <img 
              src={logoCream} 
              alt={t.common.brandName} 
              onError={(e) => { 
                e.currentTarget.src = fallbackLogo;
                e.currentTarget.style.filter = 'brightness(0) invert(1)';
              }}
              className="h-10 sm:h-14 md:h-16 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
            />

            {/* Delicate Foil Divider Line */}
            <div className="w-14 sm:w-20 h-[1.5px] bg-[#FEF8ED]/60 rounded-full my-2 sm:my-2.5" />

            {/* Refined 2-Line Header */}
            <h2 className="font-sans font-black text-[#FEF8ED] text-sm sm:text-lg md:text-xl tracking-[0.2em] uppercase drop-shadow-sm">
              {t.common.officialInvitation}
            </h2>
            <p className="font-sans font-bold text-[#FEF8ED]/90 text-[10px] sm:text-xs md:text-sm tracking-[0.22em] uppercase mt-0.5">
              {t.common.holidayGathering}
            </p>
          </div>

          {/* Clean Action Pill at Bottom */}
          <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto">
            <button
              type="button"
              onClick={onSealClick}
              className="group px-5 py-2 sm:px-6 sm:py-2.5 rounded-full bg-[#FEF8ED] hover:bg-white text-[#AE3738] font-black text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer border border-[#FEF8ED]"
            >
              <span className="w-2 h-2 rounded-full bg-[#AE3738] animate-ping" />
              <span>{isOpen ? t.envelope.viewInvitation : t.envelope.openWithDni}</span>
            </button>
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        FACE 2: BACK (COMPACT WAX SEAL WITH BRAND LOGO & DISSOLVING EFFECTS)
        Rendered EXCLUSIVELY when facing the camera (isBack === true).
        No letter sheet inside; seal dissolves cleanly with visual effects.
        ========================================================================
      */}
      {isBack && (
        <div 
          className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl select-none"
          style={{
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(145deg, #BD3D3E 0%, #AE3738 70%, #8E2829 100%)',
          }}
        >
          {/* Base Red Envelope Shell */}
          <div 
            className="absolute inset-0 rounded-2xl"
            style={{
              background: 'linear-gradient(145deg, #BD3D3E 0%, #AE3738 70%, #8E2829 100%)',
            }}
          />

          {/* 
            BACK SEAMS & FOLD DESIGN
          */}
          <svg 
            className="absolute inset-0 w-full h-full pointer-events-none select-none z-15" 
            viewBox="0 0 620 400" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="foldLeft" x1="0%" y1="0%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#8E2829" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#AE3738" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="foldRight" x1="100%" y1="0%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#8E2829" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#AE3738" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="foldBottom" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor="#7A1F20" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#AE3738" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Shaded folds */}
            <polygon points="0,0 310,180 0,400" fill="url(#foldLeft)" />
            <polygon points="620,0 310,180 620,400" fill="url(#foldRight)" />
            <polygon points="0,400 310,170 620,400" fill="url(#foldBottom)" />

            {/* Crisp Cream Seam Lines */}
            <line x1="0" y1="0" x2="310" y2="180" stroke="#FEF8ED" strokeWidth="2.5" strokeOpacity="0.85" />
            <line x1="620" y1="0" x2="310" y2="180" stroke="#FEF8ED" strokeWidth="2.5" strokeOpacity="0.85" />
            <line x1="0" y1="400" x2="310" y2="170" stroke="#FEF8ED" strokeWidth="2.5" strokeOpacity="0.85" />
            <line x1="620" y1="400" x2="310" y2="170" stroke="#FEF8ED" strokeWidth="2.5" strokeOpacity="0.85" />

            {/* Outer Border */}
            <rect x="8" y="8" width="604" height="384" rx="14" stroke="#FEF8ED" strokeWidth="2" strokeOpacity="0.8" />
          </svg>

          {/* 
            ======================================================================
            CLEAN 2-LINE TEXT AT THE LOWER PART
            Positioned at the lower edge, completely clear of the wax seal
            ======================================================================
          */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-25 flex flex-col items-center text-center pointer-events-none select-none">
            <span className="font-sans font-black text-[#FEF8ED] text-xs sm:text-base tracking-[0.22em] uppercase drop-shadow-sm">
              {t.envelope.backYear}
            </span>
            <span className="font-sans font-bold text-[#FEF8ED]/90 text-[10px] sm:text-xs tracking-wider uppercase mt-1">
              {t.envelope.backGalaNotice}
            </span>
          </div>

          {/* 
            TOP ENVELOPE FLAP (Hinges at top edge)
          */}
          <div className="absolute top-0 left-0 right-0 h-[44%] z-30 pointer-events-none">
            {/* Triangular Top Flap shape in Brand Red */}
            <div 
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0% 0%, 50% 100%, 100% 0%)',
                background: 'linear-gradient(180deg, #C94243 0%, #A33233 100%)',
                borderBottom: '2.5px solid #FEF8ED',
                filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.5))',
              }}
            >
              <div 
                className="absolute inset-0 opacity-60 pointer-events-none"
                style={{
                  clipPath: 'polygon(4% 0%, 50% 92%, 96% 0%)',
                  borderBottom: '1.5px solid #FEF8ED',
                }}
              />
            </div>
          </div>

          {/* 
            ==================================================================
            WAX SEAL MEDALLION WITH DISSOLVING VISUAL EFFECTS
            Positioned at the apex tip of the flap (z-40)
            Clickable area covers the entire seal medallion with no dead zones.
            ==================================================================
          */}
          <div 
            onClick={(e) => {
              if (!isOpen && !isSealBroken) {
                e.stopPropagation();
                onSealClick();
              }
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 md:w-24 md:h-24 z-40 flex items-center justify-center pointer-events-auto cursor-pointer"
          >
            
            {/* Visual Dissolving Energy Flare & Golden Aura when seal is broken */}
            {isSealBroken && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                {/* Expanding soft golden aura */}
                <div 
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full pointer-events-none transition-all duration-700 animate-pulse"
                  style={{
                    background: 'radial-gradient(circle, rgba(254, 248, 237, 0.9) 0%, rgba(242, 170, 56, 0.4) 45%, transparent 75%)',
                  }}
                />
                {/* Central golden light flare */}
                <div className="absolute w-10 h-10 rounded-full bg-[#FEF8ED] blur-sm opacity-90 animate-ping" />
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSealClick();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              disabled={isOpen}
              className={`group w-full h-full rounded-full flex items-center justify-center cursor-pointer focus:outline-none transition-all duration-700 ease-out transform ${
                isSealBroken 
                  ? 'scale-0 opacity-0 pointer-events-none rotate-45 blur-xs' 
                  : 'scale-100 opacity-100 hover:scale-105 active:scale-95'
              }`}
              title="Presione para ingresar DNI y abrir la invitación"
              aria-label="Abrir invitación con DNI"
            >
              {/* Seal Medallion: pointer-events-none ensures every pixel forwards click to button */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-20 md:h-20 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 pointer-events-none">
                {/* Scalloped wax edge in Cream and Red */}
                <div 
                  className="absolute inset-0 rounded-full bg-[#FEF8ED] border-2 border-[#AE3738] shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
                  style={{
                    clipPath: 'polygon(50% 0%, 65% 5%, 78% 2%, 88% 12%, 98% 22%, 95% 35%, 100% 50%, 95% 65%, 98% 78%, 88% 88%, 78% 98%, 65% 95%, 50% 100%, 35% 95%, 22% 98%, 12% 88%, 2% 78%, 5% 65%, 0% 50%, 5% 35%, 2% 22%, 12% 12%, 22% 2%, 35% 5%)',
                  }}
                />

                {/* Inner Cream Disc Hosting the LOGO */}
                <div className="relative w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#FEF8ED] border border-[#AE3738]/50 flex items-center justify-center p-1 sm:p-1.5 overflow-hidden shadow-inner">
                  <img 
                    src={logoBlack} 
                    alt={t.common.brandName} 
                    onError={(e) => { e.currentTarget.src = fallbackLogo; }}
                    className="w-full h-auto max-h-[85%] object-contain"
                  />
                </div>

                {/* Hover prompt pill badge */}
                {!isOpen && (
                  <span className="absolute -bottom-5 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#FEF8ED] text-[#AE3738] border border-[#AE3738] text-[9px] font-black tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                    {t.envelope.openWithDni.startsWith('Open') ? 'OPEN' : 'ABRIR'}
                  </span>
                )}
              </div>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
