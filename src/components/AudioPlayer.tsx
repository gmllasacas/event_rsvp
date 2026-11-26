import React, { useState, useEffect, useRef } from 'react';
import { VolumeX } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import bgMusic from '../assets/background.mp3';

export const AudioPlayer: React.FC = () => {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const pausedByBlurRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.15;
    audio.loop = true;

    // Attempt direct autoplay
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Autoplay policy prevented immediate playback.
          // Attach one-time listener to user interaction on the page.
          setIsPlaying(false);
          const handleFirstInteraction = () => {
            if (!userPausedRef.current && audioRef.current && audioRef.current.paused) {
              audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(() => {});
            }
          };

          window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
          window.addEventListener('keydown', handleFirstInteraction, { once: true });
        });
    }

    // Auto-pause when tab is blurred or hidden, and auto-resume when focused
    const handleLostFocus = () => {
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      if (!currentAudio.paused && !userPausedRef.current) {
        currentAudio.pause();
        setIsPlaying(false);
        pausedByBlurRef.current = true;
      }
    };

    const handleGainedFocus = () => {
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      if (pausedByBlurRef.current && !userPausedRef.current) {
        currentAudio.play()
          .then(() => {
            setIsPlaying(true);
            pausedByBlurRef.current = false;
          })
          .catch(() => {});
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleLostFocus();
      } else {
        handleGainedFocus();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleLostFocus);
    window.addEventListener('focus', handleGainedFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleLostFocus);
      window.removeEventListener('focus', handleGainedFocus);
      audio.pause();
    };
  }, []);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      userPausedRef.current = true;
      pausedByBlurRef.current = false;
    } else {
      audio.play()
        .then(() => {
          setIsPlaying(true);
          userPausedRef.current = false;
          pausedByBlurRef.current = false;
        })
        .catch(() => {});
    }
  };

  return (
    <>
      {/* Hidden HTML5 Audio Element */}
      <audio ref={audioRef} src={bgMusic} preload="auto" />

      {/* Floating Audio Toggle Button */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-5 z-40 pointer-events-auto">
        <button
          type="button"
          onClick={togglePlay}
          className="group flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2 rounded-full bg-white/90 hover:bg-white border-2 border-[#AE3738]/25 hover:border-[#AE3738]/50 text-[#18181B] backdrop-blur-md shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title={isPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo'}
          aria-label={isPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo'}
        >
          {/* Animated Audio Equalizer Bars or Mute Icon */}
          <div className="w-4 h-4 flex items-center justify-center text-[#AE3738]">
            {isPlaying ? (
              <div className="flex items-end justify-center gap-0.5 h-3.5">
                <span className="w-0.5 bg-[#AE3738] rounded-full animate-music-bar-1 h-3" />
                <span className="w-0.5 bg-[#AE3738] rounded-full animate-music-bar-2 h-2" />
                <span className="w-0.5 bg-[#AE3738] rounded-full animate-music-bar-3 h-3.5" />
              </div>
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-500" />
            )}
          </div>

          <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#18181B] group-hover:text-[#AE3738] transition-colors">
            {isPlaying ? t.common.music : t.common.paused}
          </span>
        </button>
      </div>

      <style>{`
        @keyframes musicBar1 {
          0%, 100% { height: 4px; }
          50% { height: 14px; }
        }
        @keyframes musicBar2 {
          0%, 100% { height: 12px; }
          50% { height: 5px; }
        }
        @keyframes musicBar3 {
          0%, 100% { height: 7px; }
          50% { height: 15px; }
        }
        .animate-music-bar-1 {
          animation: musicBar1 0.8s ease-in-out infinite;
        }
        .animate-music-bar-2 {
          animation: musicBar2 0.7s ease-in-out infinite;
        }
        .animate-music-bar-3 {
          animation: musicBar3 0.9s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};
