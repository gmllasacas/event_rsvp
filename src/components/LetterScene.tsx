import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RotateCcw, RotateCw, Compass, FlipHorizontal, LockOpen } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import { Envelope3D } from './Envelope3D';
import { Guest } from '../services/api';

interface LetterSceneProps {
  isOpen: boolean;
  openStage: number;
  onOpenTrigger: () => void;
  guest?: Guest | null;
}

export const LetterScene: React.FC<LetterSceneProps> = ({
  isOpen,
  openStage,
  onOpenTrigger,
  guest,
}) => {
  const { t } = useLanguage();
  // Current 3D rotation angles in degrees (default subtle tilt)
  const [rotation, setRotation] = useState<{ x: number; y: number }>({ x: 5, y: -10 });
  const [isDragging, setIsDragging] = useState(false);

  // References to keep pointer tracking smooth and jump-free
  const lastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotRef = useRef<{ x: number; y: number }>({ x: 5, y: -10 });

  // Sync rotRef whenever state is updated from buttons
  useEffect(() => {
    rotRef.current = rotation;
  }, [rotation]);

  // Auto-align to the flap side (180deg) when opening sequence starts so user sees the 3D flap open!
  useEffect(() => {
    if (openStage === 1) {
      setRotation({ x: 5, y: 180 });
      rotRef.current = { x: 5, y: 180 };
    }
  }, [openStage]);

  // Compute camera-facing side (0-90 or 270-360 is FRONT, 90-270 is BACK)
  const normalizedY = ((rotation.y % 360) + 360) % 360;
  const isBack = normalizedY >= 90 && normalizedY <= 270;

  // Handle pointer down (Mouse or Touch)
  const handlePointerDown = (clientX: number, clientY: number) => {
    if (openStage >= 4) return; // Freeze rotation when card is opened in full view

    setIsDragging(true);
    lastPosRef.current = { x: clientX, y: clientY };
  };

  // Handle pointer move with smooth incremental deltas
  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;

    const deltaX = clientX - lastPosRef.current.x;
    const deltaY = clientY - lastPosRef.current.y;
    lastPosRef.current = { x: clientX, y: clientY };

    // Fluid sensitivity
    const sensitivity = 0.45;

    const nextX = Math.max(-50, Math.min(50, rotRef.current.x - deltaY * sensitivity));
    const nextY = rotRef.current.y + deltaX * sensitivity;

    rotRef.current = { x: nextX, y: nextY };
    setRotation({ x: nextX, y: nextY });
  }, [isDragging]);

  // Handle pointer up
  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Window listeners for smooth dragging
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onMouseUp = () => handlePointerUp();
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = () => handlePointerUp();

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging, handlePointerMove, handlePointerUp]);

  // Incremental button rotation helpers
  const handleStepRotate = (degrees: number) => {
    const nextY = rotRef.current.y + degrees;
    rotRef.current = { ...rotRef.current, y: nextY };
    setRotation({ ...rotRef.current });
  };

  const handleCenter = () => {
    rotRef.current = { x: 0, y: 0 };
    setRotation({ x: 0, y: 0 });
  };

  const handleFlip = () => {
    setRotation((prev) => {
      const norm = ((prev.y % 360) + 360) % 360;
      const isCurrentlyBack = norm >= 90 && norm <= 270;
      const nextY = isCurrentlyBack ? prev.y - 180 : prev.y + 180;
      rotRef.current = { x: 0, y: nextY };
      return { x: 0, y: nextY };
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between py-4 sm:py-6 select-none overflow-hidden">
      {/* Top Header - Christmas Style */}
      <header className="z-10 flex flex-col items-center text-center px-4 pointer-events-none mt-2 sm:mt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-4 py-1 rounded-full bg-[#AE3738] text-[#FEF8ED] text-[10px] sm:text-xs font-black uppercase tracking-widest shadow-md">
            {t.common.clubSince}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#18181B] tracking-tight">
          {t.letterScene.heading}
        </h1>
        <p className="text-xs sm:text-sm text-[#52525B] mt-1 max-w-md font-medium">
          {isOpen
            ? t.letterScene.subheadingOpen
            : t.letterScene.subheadingClosed}
        </p>
      </header>

      {/* 
        3D Viewport Area - Centered and Generously Scaled
      */}
      <div 
        className="w-full flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing perspective-1500 my-auto"
        onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
      >
        {/* Continuous Floating Levitation Wrapper (pauses smoothly when seal dissolves) */}
        <div className={`preserve-3d ${openStage >= 1 ? '' : 'animate-envelope-float'} pointer-events-auto transition-transform duration-500`}>
          {/* Direct 3D Rotation Wrapper */}
          <div 
            className="preserve-3d"
            style={{
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
              transition: isDragging ? 'none' : 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <Envelope3D
              isOpen={isOpen}
              openStage={openStage}
              onSealClick={onOpenTrigger}
              isBack={isBack}
              guest={guest}
            />
          </div>
        </div>
      </div>

      {/* 
        Bottom Floating Control Bar - Adapted for Light Background
      */}
      <div className="z-20 flex flex-col items-center gap-2.5 mb-2 sm:mb-4">
        {/* Interaction Hint */}
        {!isOpen && (
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#AE3738]/25 backdrop-blur-md text-[10px] sm:text-xs text-[#18181B] font-bold tracking-wider shadow-sm">
            <Compass className="w-3.5 h-3.5 text-[#AE3738] animate-spin" style={{ animationDuration: '6s' }} />
            <span>{t.letterScene.dragHint}</span>
          </div>
        )}

        {/* Action Controls in Brand Colors on Clean White/Cream */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/95 border-2 border-[#AE3738]/20 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => handleStepRotate(-45)}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-[#18181B] hover:bg-[#FEF8ED] hover:text-[#AE3738] transition-all text-xs flex items-center gap-1.5 cursor-pointer font-bold"
            title={t.letterScene.rotateLeft}
          >
            <RotateCcw className="w-4 h-4 text-[#AE3738]" />
            <span className="hidden sm:inline">-45°</span>
          </button>

          <button
            type="button"
            onClick={() => handleStepRotate(45)}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-[#18181B] hover:bg-[#FEF8ED] hover:text-[#AE3738] transition-all text-xs flex items-center gap-1.5 cursor-pointer font-bold"
            title={t.letterScene.rotateRight}
          >
            <RotateCw className="w-4 h-4 text-[#AE3738]" />
            <span className="hidden sm:inline">+45°</span>
          </button>

          <button
            type="button"
            onClick={handleCenter}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-[#18181B] hover:bg-[#FEF8ED] hover:text-[#AE3738] transition-all text-xs flex items-center gap-1.5 font-bold cursor-pointer"
            title={t.letterScene.centerHint}
          >
            <Compass className="w-4 h-4 text-[#AE3738]" />
            <span>{t.letterScene.center}</span>
          </button>

          <button
            type="button"
            onClick={handleFlip}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-[#18181B] hover:bg-[#FEF8ED] hover:text-[#AE3738] transition-all text-xs flex items-center gap-1.5 cursor-pointer font-bold"
            title={t.letterScene.flipHint}
          >
            <FlipHorizontal className="w-4 h-4 text-[#AE3738]" />
            <span className="hidden sm:inline">{t.letterScene.flip}</span>
          </button>

          <div className="w-px h-6 bg-[#AE3738]/20 mx-1" />

          {/* Primary Opening Trigger */}
          <button
            type="button"
            onClick={onOpenTrigger}
            className="px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-black text-xs sm:text-sm tracking-wider uppercase shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-[#FEF8ED]/30"
          >
            <LockOpen className="w-4 h-4" />
            <span>{isOpen ? t.envelope.viewInvitation : t.envelope.openWithDni}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
