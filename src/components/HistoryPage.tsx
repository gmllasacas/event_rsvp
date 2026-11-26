import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Sparkles, 
  Star, 
  UtensilsCrossed, 
  Users, 
  Trophy,
  Clock,
  Calendar,
  MapPin,
  PartyPopper,
  X,
  Maximize2
} from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import logoBrand from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import { bellsImg, candlesImg } from './ChristmasDecorations';

// Images from company/images
import aboutImg from '../assets/company/about.png';
import companyLogo from '../assets/company/logo.png';

interface HistoryPageProps {
  onBackToHome: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onBackToHome }) => {
  const { t } = useLanguage();
  const hp = t.historyPage;
  const [activeModalImage, setActiveModalImage] = useState<{ src: string; title: string; subtitle?: string } | null>(null);
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#FEF8ED] text-[#18181B] select-none flex flex-col font-sans z-50">
      
      {/* Top Navbar */}
      <header className="bg-white/95 border-b-2 border-[#AE3738]/20 sticky top-0 z-40 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <img 
            src={logoBrand} 
            alt={t.common.brandName} 
            onError={(e) => { e.currentTarget.src = fallbackLogo; }}
            className="h-6 sm:h-8 w-auto object-contain"
          />
          <div className="hidden sm:block w-px h-6 bg-zinc-300" />
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-widest text-[#AE3738]">
              {hp.ourHistory}
            </span>
            <h1 className="text-sm sm:text-base font-black text-[#18181B] tracking-tight">
              {t.common.clubSince}
            </h1>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector className="shadow-none border border-zinc-200" />

          {/* Back to Home Button */}
          <button
            type="button"
            onClick={onBackToHome}
            className="px-3.5 py-1.5 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.common.backToHome}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-8 pb-16 flex flex-col gap-8">
        
        {/* Hero Card with Vintage Brand Aesthetic */}
        <section className="relative bg-white rounded-3xl border-2 border-[#AE3738]/30 p-6 sm:p-10 shadow-lg overflow-hidden text-center">
          {/* Subtle Corner Accents */}
          <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
          <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
          <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
          <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

          {/* Centered Logo & Brand Mark */}
          <div className="flex flex-col items-center justify-center mb-6">
            <img 
              src={companyLogo} 
              alt={t.common.brandName} 
              onError={(e) => { e.currentTarget.src = fallbackLogo; }}
              className="h-16 sm:h-20 w-auto object-contain filter drop-shadow-sm mb-2"
            />
          </div>

          {/* Exact Story Narrative from historia.jpeg */}
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Paragraph 1 */}
            <p className="text-base sm:text-lg font-bold text-[#18181B] leading-relaxed italic">
              {hp.heroP1}
            </p>

            {/* Star Divider */}
            <div className="flex items-center justify-center gap-3 my-4">
              <div className="w-16 h-px bg-[#AE3738]/30" />
              <Star className="w-5 h-5 fill-[#AE3738] text-[#AE3738]" />
              <div className="w-16 h-px bg-[#AE3738]/30" />
            </div>

            {/* Paragraph 2 */}
            <p className="text-sm sm:text-base font-semibold text-zinc-700 leading-relaxed">
              {hp.heroP2}
            </p>

            {/* Core Mission Statement */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FEF8ED] border-2 border-[#AE3738]/25 shadow-inner">
              <p className="text-base sm:text-xl font-black text-[#8E2829] italic leading-snug">
                {hp.mission}
              </p>
            </div>

            {/* Visual About Graphic from company/images/about.png */}
            <div 
              onClick={() => setActiveModalImage({ src: aboutImg, title: hp.ourHistory + ' • ' + t.common.brandName, subtitle: t.common.clubSince })}
              className="mt-6 relative rounded-2xl overflow-hidden border-2 border-[#AE3738]/25 bg-[#FEF8ED] shadow-sm cursor-pointer group flex items-center justify-center p-3"
            >
              <img 
                src={aboutImg} 
                alt={hp.ourHistory + ' • ' + t.common.brandName} 
                loading="lazy"
                decoding="async"
                className="w-full max-w-xl h-auto max-h-[380px] object-contain rounded-xl group-hover:scale-[1.01] transition-transform duration-300"
              />
              <div className="absolute bottom-3 right-3 bg-black/75 hover:bg-black text-[#FEF8ED] text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-xs flex items-center gap-1.5 shadow-md">
                <Maximize2 className="w-3 h-3 text-[#F2AA38]" />
                <span>{hp.viewFullImage}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Event Schedule Section (Cronograma Oficial) */}
        <section className="relative bg-white rounded-3xl border-2 border-[#AE3738]/30 p-6 sm:p-8 shadow-lg overflow-hidden">
          {/* Subtle Corner Accents */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

          {/* Section Header */}
          <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 -rotate-12 filter drop-shadow-xs">
                <img src={bellsImg} alt="" className="w-full h-full object-contain" />
              </div>
              <span className="px-3 py-1 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[10px] sm:text-xs font-black uppercase tracking-widest border border-[#AE3738]/20">
                {hp.scheduleSectionTag}
              </span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 rotate-12 filter drop-shadow-xs">
                <img src={candlesImg} alt="" className="w-full h-full object-contain" />
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#18181B] tracking-tight">
              {t.invitation.scheduleTitle}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#8E2829] mt-1 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#AE3738]" />
              <span>{t.invitation.scheduleDateLine}</span>
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#8E2829] mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#AE3738]" />
              <span>{t.common.venueValueFull}</span>
            </p>
          </div>

          {/* Timeline Schedule Items */}
          <div className="relative max-w-2xl mx-auto flex flex-col gap-4 sm:gap-5 mb-8">
            {/* Vertical Guide Line */}
            <div className="absolute left-4 sm:left-6 top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#AE3738] via-[#F2AA38] to-[#AE3738]/30 hidden sm:block" />

            {/* Item 1 */}
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 bg-[#FEF8ED]/70 hover:bg-[#FEF8ED] border border-[#AE3738]/25 rounded-2xl p-4 sm:p-5 transition-all shadow-xs">
              <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:justify-center shrink-0 sm:w-28">
                <div className="w-9 h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-sm shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="font-mono font-black text-sm sm:text-base text-[#AE3738]">
                  {t.invitation.item1Time}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm sm:text-base font-black text-[#18181B]">
                  {t.invitation.item1Title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-relaxed font-medium">
                  {hp.item1Brief}
                </p>
              </div>
            </div>

            {/* Item 2 */}
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 bg-[#FEF8ED]/70 hover:bg-[#FEF8ED] border border-[#AE3738]/25 rounded-2xl p-4 sm:p-5 transition-all shadow-xs">
              <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:justify-center shrink-0 sm:w-28">
                <div className="w-9 h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-sm shrink-0">
                  <PartyPopper className="w-4 h-4" />
                </div>
                <span className="font-mono font-black text-sm sm:text-base text-[#AE3738]">
                  {t.invitation.item2Time}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm sm:text-base font-black text-[#18181B]">
                  {t.invitation.item2Title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-relaxed font-medium">
                  {hp.item2Brief}
                </p>
              </div>
            </div>

            {/* Item 3 */}
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 bg-[#FEF8ED]/70 hover:bg-[#FEF8ED] border border-[#AE3738]/25 rounded-2xl p-4 sm:p-5 transition-all shadow-xs">
              <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:justify-center shrink-0 sm:w-28">
                <div className="w-9 h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-sm shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-mono font-black text-xs sm:text-sm text-[#AE3738] text-center">
                  {t.invitation.item3Time}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm sm:text-base font-black text-[#18181B]">
                  {t.invitation.item3Title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-relaxed font-medium">
                  {hp.item3Brief}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Pillars Grid (Deporte, Recreación, Gastronomía, Vida Social) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#AE3738]/20 p-5 shadow-xs flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#AE3738]/10 text-[#AE3738] flex items-center justify-center mb-3">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-[#18181B] uppercase tracking-wider mb-1">
              {hp.sportsTitle}
            </h3>
            <p className="text-xs text-zinc-600 font-medium">
              {hp.sportsDesc}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#AE3738]/20 p-5 shadow-xs flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F2AA38]/15 text-[#AE3738] flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6 text-[#F2AA38]" />
            </div>
            <h3 className="text-sm font-black text-[#18181B] uppercase tracking-wider mb-1">
              {hp.recreationTitle}
            </h3>
            <p className="text-xs text-zinc-600 font-medium">
              {hp.recreationDesc}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#AE3738]/20 p-5 shadow-xs flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#AE3738]/10 text-[#AE3738] flex items-center justify-center mb-3">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-[#18181B] uppercase tracking-wider mb-1">
              {hp.gastronomyTitle}
            </h3>
            <p className="text-xs text-zinc-600 font-medium">
              {hp.gastronomyDesc}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#AE3738]/20 p-5 shadow-xs flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-[#18181B] uppercase tracking-wider mb-1">
              {hp.socialLifeTitle}
            </h3>
            <p className="text-xs text-zinc-600 font-medium">
              {hp.socialLifeDesc}
            </p>
          </div>
        </section>

        {/* Bottom Navigation Prompt */}
        <div className="flex flex-col items-center justify-center gap-4 pt-6 border-t border-[#AE3738]/15">
          <img 
            src={companyLogo} 
            alt={t.common.brandName} 
            className="h-8 sm:h-10 w-auto object-contain opacity-80"
          />
          <button
            type="button"
            onClick={onBackToHome}
            className="px-6 py-3 rounded-2xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-black text-xs uppercase tracking-wider shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{hp.backToInvitation}</span>
          </button>
        </div>

      </main>

      {/* Lightbox Image Preview Modal */}
      {activeModalImage && (
        <div 
          onClick={() => setActiveModalImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 cursor-pointer animate-fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="relative max-w-4xl max-h-[92vh] flex flex-col items-center cursor-default bg-zinc-950/90 rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-white/20 shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveModalImage(null)}
              className="absolute -top-3.5 -right-3.5 p-2 rounded-full bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] transition-all shadow-lg cursor-pointer border-2 border-white z-10"
              aria-label="Cerrar vista previa"
            >
              <X className="w-4 h-4" />
            </button>

            <img 
              src={activeModalImage.src} 
              alt={activeModalImage.title} 
              className="max-h-[75vh] max-w-[88vw] w-auto h-auto object-contain rounded-xl sm:rounded-2xl"
            />
            
            <div className="text-center mt-3 px-2">
              <h4 className="text-[#FEF8ED] font-black text-sm sm:text-base tracking-wide">
                {activeModalImage.title}
              </h4>
              {activeModalImage.subtitle && (
                <p className="text-[#F2AA38] text-xs font-semibold mt-0.5">
                  {activeModalImage.subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
