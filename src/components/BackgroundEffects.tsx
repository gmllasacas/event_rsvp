import React, { useMemo } from 'react';
import { 
  treeImg, 
  bellsImg, 
  ornamentRedImg, 
  hollyCornerImg, 
  giftRedImg, 
  candlesImg, 
  stockingRedImg,
  candyCaneImg,
  starGoldImg
} from './ChristmasDecorations';

interface SnowflakeItem {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  isCrystal: boolean;
  rotationSpeed: number;
}

interface AmbientMote {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

/**
 * Detailed Crystalline Snowflake SVG Icon
 */
const CrystalSnowflake: React.FC<{ size: number; className?: string }> = ({ size, className }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="#FFFFFF" 
    strokeWidth="1.6" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    style={{
      filter: 'drop-shadow(0 1px 3px rgba(174, 55, 56, 0.28)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.95))',
    }}
  >
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
    <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
    {/* Crystal branches */}
    <path d="M 10 5.5 L 12 7.5 L 14 5.5" />
    <path d="M 10 18.5 L 12 16.5 L 14 18.5" />
    <path d="M 5.5 10 L 7.5 12 L 5.5 14" />
    <path d="M 18.5 10 L 16.5 12 L 18.5 14" />
  </svg>
);

export const BackgroundEffects: React.FC = () => {
  // Rich festive snowflakes: mix of crystalline snowflakes and soft snow particles
  const snowflakes = useMemo<SnowflakeItem[]>(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      x: (i * 2.4 + Math.random() * 2) % 100, // evenly distributed across screen width
      size: i % 3 === 0 ? Math.random() * 8 + 14 : Math.random() * 4 + 3, // mix of crystals (14-22px) and dots (3-7px)
      duration: Math.random() * 8 + 9, // 9s to 17s fall time
      delay: Math.random() * 14,
      opacity: Math.random() * 0.4 + 0.55, // 0.55 to 0.95 opacity for clear visibility
      drift: (Math.random() - 0.5) * 60, // gentle horizontal sway
      isCrystal: i % 3 === 0,
      rotationSpeed: (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 12 + 8),
    }));
  }, []);

  // Ambient warm golden particles
  const motes = useMemo<AmbientMote[]>(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 92 + 4,
      y: Math.random() * 90 + 5,
      size: Math.random() * 2.5 + 2,
      duration: Math.random() * 8 + 10,
      delay: Math.random() * 6,
      opacity: Math.random() * 0.35 + 0.25,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      
      {/* 
        ========================================================================
        1. BASE LUXURY CANVAS: AUTHENTIC WARM CREAM (#FEF8ED)
        ========================================================================
      */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, #FEF8ED 0%, #FAF1E2 60%, #F3E5D0 100%)',
        }}
      />

      {/* 
        ========================================================================
        2. GALLERY PEDESTAL LIGHTING
        Soft diffused warm spotlight radiating behind the 3D envelope
        ========================================================================
      */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] sm:w-[850px] sm:h-[850px] rounded-full blur-[120px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(174, 55, 56, 0.09) 0%, rgba(242, 170, 56, 0.05) 40%, transparent 75%)',
        }}
      />

      {/* 
        ========================================================================
        3. ELEGANT CONCENTRIC ORBIT RINGS
        ========================================================================
      */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[720px] sm:h-[720px] pointer-events-none flex items-center justify-center opacity-40">
        <div className="absolute inset-0 rounded-full border border-[#AE3738]/15 animate-slow-spin" style={{ animationDuration: '120s' }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#AE3738]/30" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#AE3738]/30" />
        </div>
        <div className="absolute inset-16 sm:inset-24 rounded-full border border-dashed border-[#AE3738]/10 animate-reverse-spin" style={{ animationDuration: '90s' }} />
        <div className="absolute inset-32 sm:inset-44 rounded-full border border-[#AE3738]/12" />
      </div>

      {/* 
        ========================================================================
        4. CORNER BRAND ACCENTS (Hairline luxury brackets)
        ========================================================================
      */}
      <div className="absolute inset-3 sm:inset-6 border border-[#AE3738]/10 rounded-2xl pointer-events-none">
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738]/30 rounded-tl-xs" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738]/30 rounded-tr-xs" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738]/30 rounded-bl-xs" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738]/30 rounded-br-xs" />
      </div>

      {/* 
        ========================================================================
        5. CHRISTMAS DECORATIONS (VIGNETTES ON EDGES OF INITIAL PAGE)
        ========================================================================
      */}
      
      {/* Top-Left: Festive Holly Pine Branch + Hanging Swinging Red Ornament */}
      <div className="absolute top-0 left-0 pointer-events-none select-none z-10">
        <img 
          src={hollyCornerImg} 
          alt="" 
          className="w-24 h-24 sm:w-36 sm:h-36 object-contain filter drop-shadow-md transform -translate-x-2 -translate-y-2"
        />
        {/* Hanging Bauble with Golden String */}
        <div 
          className="absolute top-12 left-10 sm:top-16 sm:left-16 flex flex-col items-center origin-top animate-bauble-swing-left"
        >
          <div className="w-[1.5px] h-6 sm:h-8 bg-gradient-to-b from-[#F2AA38] to-[#AE3738]/80 shadow-xs" />
          <img 
            src={ornamentRedImg} 
            alt="" 
            className="w-6 h-6 sm:w-8 sm:h-8 object-contain filter drop-shadow-md -mt-0.5 shrink-0"
          />
        </div>
      </div>

      {/* Top-Right: Mirrored Holly Pine Branch + Hanging Bells */}
      <div className="absolute top-0 right-0 pointer-events-none select-none z-10">
        <img 
          src={hollyCornerImg} 
          alt="" 
          className="w-24 h-24 sm:w-36 sm:h-36 object-contain filter drop-shadow-md transform translate-x-2 -translate-y-2 scale-x-[-1]"
        />
        {/* Hanging Bells with Golden Ribbon */}
        <div 
          className="absolute top-11 right-10 sm:top-14 sm:right-16 flex flex-col items-center origin-top animate-bauble-swing-right"
        >
          <div className="w-[1.5px] h-5 sm:h-8 bg-gradient-to-b from-[#F2AA38] to-[#AE3738]/80 shadow-xs" />
          <img 
            src={bellsImg} 
            alt="" 
            className="w-6 h-6 sm:w-8 sm:h-8 object-contain filter drop-shadow-md -mt-0.5 shrink-0"
          />
        </div>
      </div>

      {/* Top-Center Holiday Star */}
      <div className="absolute top-2 sm:top-3 left-1/2 -translate-x-1/2 pointer-events-none select-none z-10 opacity-80 animate-star-twinkle">
        <img 
          src={starGoldImg} 
          alt="" 
          className="w-6 h-6 sm:w-8 sm:h-8 object-contain filter drop-shadow-sm shrink-0" 
        />
      </div>

      {/* Bottom-Left Vignette: Christmas Tree & Red Gift Box (Elevated above Admin Button) */}
      <div className="hidden sm:flex absolute bottom-12 left-3 sm:bottom-14 sm:left-6 items-end gap-1 pointer-events-none select-none z-10 animate-gentle-float">
        <img 
          src={treeImg} 
          alt="" 
          className="w-20 h-20 sm:w-28 sm:h-28 object-contain filter drop-shadow-xl shrink-0"
        />
        <img 
          src={giftRedImg} 
          alt="" 
          className="w-8 h-8 sm:w-12 sm:h-12 object-contain filter drop-shadow-md -ml-3 mb-1 transform -rotate-6 shrink-0"
        />
      </div>

      {/* Bottom-Right Vignette: Glowing Christmas Candles & Candy Cane */}
      <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6 flex items-end gap-1.5 pointer-events-none select-none z-10">
        <img 
          src={stockingRedImg} 
          alt="" 
          className="hidden sm:block w-8 h-8 sm:w-12 sm:h-12 object-contain filter drop-shadow-md transform -rotate-12 mb-2 animate-gentle-float shrink-0"
        />
        <img 
          src={candlesImg} 
          alt="" 
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-xl shrink-0"
        />
        <img 
          src={candyCaneImg} 
          alt="" 
          className="w-6 h-6 sm:w-8 sm:h-8 object-contain filter drop-shadow-md -ml-2 mb-1 transform rotate-12 shrink-0"
        />
      </div>

      {/* 
        ========================================================================
        6. CHRISTMAS SNOWFALL (Detailed Crystal Snowflakes & Soft Flurries)
        ========================================================================
      */}
      {snowflakes.map((s) => (
        <div
          key={`snow-${s.id}`}
          className="absolute pointer-events-none"
          style={{
            left: `${s.x}%`,
            top: `-30px`,
            opacity: s.opacity,
            animation: `snowfall ${s.duration}s linear infinite`,
            animationDelay: `-${s.delay}s`,
            transform: `translateX(${s.drift}px)`,
          }}
        >
          {s.isCrystal ? (
            <div 
              style={{
                animation: `snowSpin ${Math.abs(s.rotationSpeed)}s linear infinite ${s.rotationSpeed < 0 ? 'reverse' : 'normal'}`,
              }}
            >
              <CrystalSnowflake size={s.size} />
            </div>
          ) : (
            <div 
              className="rounded-full bg-white"
              style={{
                width: `${s.size}px`,
                height: `${s.size}px`,
                boxShadow: `0 1px 3px rgba(174, 55, 56, 0.25), 0 0 8px rgba(255, 255, 255, 0.95)`,
              }}
            />
          )}
        </div>
      ))}

      {/* 
        ========================================================================
        7. WARM GOLDEN AMBIENT PARTICLES
        ========================================================================
      */}
      {motes.map((m) => (
        <div
          key={`mote-${m.id}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${m.x}%`,
            top: `${m.y}%`,
            width: `${m.size}px`,
            height: `${m.size}px`,
            backgroundColor: '#F2AA38',
            opacity: m.opacity,
            boxShadow: `0 0 6px rgba(242, 170, 56, 0.7), 0 0 10px rgba(242, 170, 56, 0.3)`,
            animation: `moteFloat ${m.duration}s infinite ease-in-out`,
            animationDelay: `-${m.delay}s`,
          }}
        />
      ))}

      {/* 
        ========================================================================
        8. CSS KEYFRAME ANIMATIONS
        ========================================================================
      */}
      <style>{`
        @keyframes snowfall {
          0% {
            transform: translate3d(0, -35px, 0);
            opacity: 0;
          }
          10% {
            opacity: 0.95;
          }
          90% {
            opacity: 0.85;
          }
          100% {
            transform: translate3d(40px, 105vh, 0);
            opacity: 0;
          }
        }

        @keyframes snowSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes moteFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
            opacity: 0.2;
          }
          50% {
            transform: translate3d(15px, -28px, 0);
            opacity: 0.55;
          }
        }

        @keyframes slowSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes reverseSpin {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }

        @keyframes baubleSwingLeft {
          0%, 100% {
            transform: rotate(-6deg);
          }
          50% {
            transform: rotate(7deg);
          }
        }

        @keyframes baubleSwingRight {
          0%, 100% {
            transform: rotate(7deg);
          }
          50% {
            transform: rotate(-6deg);
          }
        }

        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.65;
            transform: scale(0.95);
          }
          50% {
            opacity: 1;
            transform: scale(1.08);
          }
        }

        @keyframes gentleFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        .animate-slow-spin {
          animation: slowSpin linear infinite;
        }

        .animate-reverse-spin {
          animation: reverseSpin linear infinite;
        }

        .animate-bauble-swing-left {
          animation: baubleSwingLeft 5s ease-in-out infinite;
        }

        .animate-bauble-swing-right {
          animation: baubleSwingRight 5.5s ease-in-out infinite;
        }

        .animate-star-twinkle {
          animation: starTwinkle 3s ease-in-out infinite;
        }

        .animate-gentle-float {
          animation: gentleFloat 4.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
