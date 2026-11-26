import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';

export const LanguageSelector: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { locale, setLocale } = useLanguage();

  return (
    <div 
      className={`flex items-center gap-1 p-1 rounded-full bg-white/90 hover:bg-white border-2 border-[#AE3738]/25 hover:border-[#AE3738]/50 text-[#18181B] backdrop-blur-md shadow-md transition-all select-none ${className}`}
    >
      <div className="w-5 h-5 flex items-center justify-center text-[#AE3738] pl-1">
        <Globe className="w-3.5 h-3.5" />
      </div>
      <div className="flex items-center gap-0.5 pr-0.5">
        <button
          type="button"
          onClick={() => setLocale('es')}
          className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-black uppercase transition-all cursor-pointer ${
            locale === 'es'
              ? 'bg-[#AE3738] text-[#FEF8ED] shadow-xs'
              : 'text-zinc-500 hover:text-[#AE3738]'
          }`}
          title="Español"
          aria-label="Seleccionar idioma Español"
        >
          ES
        </button>
        <span className="text-zinc-300 text-xs">|</span>
        <button
          type="button"
          onClick={() => setLocale('en')}
          className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-black uppercase transition-all cursor-pointer ${
            locale === 'en'
              ? 'bg-[#AE3738] text-[#FEF8ED] shadow-xs'
              : 'text-zinc-500 hover:text-[#AE3738]'
          }`}
          title="English"
          aria-label="Select English language"
        >
          EN
        </button>
      </div>
    </div>
  );
};
