import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Music,
  Send,
  Check,
  Loader2,
  HelpCircle,
  PartyPopper,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';
import { Guest, submitRsvp, updateGuestDetails } from '../services/api';
import logoBrand from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import { getRouteUrl, navigate } from '../utils/navigation';
import {
  wreathImg,
  bellsImg,
  candlesImg,
  gingerbreadImg,
  ChristmasCorner
} from './ChristmasDecorations';

interface CorporateInvitationProps {
  guest: Guest;
  onUpdateGuest: (updated: Guest) => void;
  onCloseToEnvelope: () => void;
}

export const CorporateInvitation: React.FC<CorporateInvitationProps> = ({
  guest,
  onUpdateGuest,
  onCloseToEnvelope,
}) => {
  const { t } = useLanguage();
  // Stack state: 0 = Card 1 (Invitación Oficial), 1 = Card 2 (Información General)
  const [activeCard, setActiveCard] = useState<0 | 1>(0);

  // RSVP Status State (with optimistic update)
  const [rsvpStatus, setRsvpStatus] = useState<'pending' | 'confirmed' | 'declined'>(guest.rsvpStatus);

  // Helper: extract companions from total passes (total passes = 1 titular + companions)
  // Default companions is 0, maximum is 2.
  const getInitialCompanions = (guestPasses?: number): number => {
    if (!guestPasses || guestPasses <= 1) return 0;
    return Math.min(2, Math.max(0, guestPasses - 1));
  };

  // Confirmed Details Form State: Companions and Songs (Only submitted via the new submit button)
  const [companions, setCompanions] = useState<number>(() => getInitialCompanions(guest.passes));
  const [songs, setSongs] = useState<string>(guest.songRequests || '');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  React.useEffect(() => {
    setRsvpStatus(guest.rsvpStatus);
    setCompanions(getInitialCompanions(guest.passes));
    if (guest.songRequests) setSongs(guest.songRequests);
  }, [guest]);

  const isConfirmed = rsvpStatus === 'confirmed';
  const isDeclined = rsvpStatus === 'declined';

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#AE3738', '#15803D', '#F2AA38', '#FEF8ED', '#DC2626', '#22C55E'],
      });
    } catch {
      // Graceful fallback
    }
  };

  // Step 1: Initial RSVP Accept / Reject (Passes and songs are NOT sent here)
  const handleRsvpDecision = async (status: 'confirmed' | 'declined') => {
    setSubmittingRsvp(true);
    setRsvpStatus(status); // Optimistic UI update

    if (status === 'confirmed') {
      triggerConfetti();
    }

    // When confirming, if passes is 0, register at least 1 pass (Titular del DNI + 0 acompañantes)
    const currentPasses = guest.passes && guest.passes > 0 ? guest.passes : 1;
    const res = await submitRsvp(guest.dni, status, undefined, status === 'confirmed' ? currentPasses : undefined);
    setSubmittingRsvp(false);

    if (res.success && res.guest) {
      onUpdateGuest(res.guest);
    }
  };

  // Step 2: New Submit button for Passes and DJ Song Requests (Only sent when confirmed)
  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDetails(true);
    setDetailsSaved(false);
    setDetailsError(null);

    // Song requests: must exist at least one item, not optional
    const trimmedSongs = songs.trim();
    if (!trimmedSongs) {
      setSavingDetails(false);
      setDetailsError('Debe ingresar al menos una canción o artista sugerido para el DJ.');
      return;
    }

    // Companions (0 to 2, optional with default 0).
    // For counter purposes: Total passes = 1 (titular del DNI) + companions
    const validCompanions = isNaN(Number(companions)) ? 0 : Math.min(2, Math.max(0, Number(companions)));
    const totalPasses = 1 + validCompanions;

    const res = await updateGuestDetails(guest.dni, totalPasses, trimmedSongs);
    setSavingDetails(false);

    if (res.success && res.guest) {
      onUpdateGuest(res.guest);
      setDetailsSaved(true);
      setTimeout(() => setDetailsSaved(false), 3500);
    } else {
      setDetailsError(res.message || 'Error al guardar la información.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto bg-black/65 backdrop-blur-md select-none transition-opacity duration-300 animate-fade-in">

      {/* 
        Slim Stack Container: Sized like authentic physical cards held in hand, with generous vertical space
      */}
      <div className="relative w-full max-w-[440px] sm:max-w-[500px] pt-10 sm:pt-4 my-auto flex flex-col items-center animate-[modalCardFadeIn_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards]">

        {/* 
          ======================================================================
          PHYSICAL CARD STACK: EXPANDED VERTICAL HEIGHT FOR READABILITY
          ======================================================================
        */}
        <div className="relative w-full h-[620px] sm:h-[690px] max-h-[92vh] sm:max-h-[94vh]">

          {/* 
            --------------------------------------------------------------------
            CARD 1: GUEST NAME, DNI, DATES, ACCEPT/REJECT & CONFIRMED INPUTS
            Floats upwards on mobile; leans left on desktop!
            --------------------------------------------------------------------
          */}
          <div
            onClick={() => {
              if (activeCard !== 0) setActiveCard(0);
            }}
            className={`absolute inset-0 bg-[#FEF8ED] border-2 border-[#AE3738]/40 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-[#18181B] flex flex-col justify-between transition-all duration-500 ease-out transform ${activeCard === 0
                ? 'z-20 scale-100 opacity-100 rotate-0 translate-x-0 translate-y-0 shadow-2xl pointer-events-auto sm:animate-none'
                : 'z-10 scale-[0.98] opacity-95 rotate-0 sm:-rotate-[5deg] translate-x-0 sm:-translate-x-6 -translate-y-9 sm:-translate-y-2 shadow-xl cursor-pointer hover:-translate-y-10 sm:hover:-translate-x-7 sm:hover:-rotate-[5.5deg] hover:opacity-100 pointer-events-auto animate-[mobileBgCardFloat_3.5s_ease-in-out_infinite] sm:animate-none'
              }`}
            style={{
              boxShadow: activeCard === 0
                ? '0 25px 60px -15px rgba(174, 55, 56, 0.35)'
                : '0 12px 35px -10px rgba(0, 0, 0, 0.25)',
              transformOrigin: 'bottom center',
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

            {/* Mobile Top Peeking Tab when Card 1 is in Background */}
            {activeCard !== 0 && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCard(0);
                }}
                className="sm:hidden absolute -top-9 inset-x-2 flex items-center justify-between px-3.5 py-2 rounded-t-xl bg-gradient-to-r from-[#5E1213] via-[#AE3738] to-[#5E1213] text-[#FEF8ED] border-2 border-b-0 border-[#FEF8ED] shadow-xl cursor-pointer pointer-events-auto transition-transform active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#F2AA38] shadow-xs" />
                  <span className="text-[10.5px] font-black uppercase tracking-wider drop-shadow-xs">
                    {t.invitation.tabInvitation}
                  </span>
                </div>
                <span className="text-[9.5px] font-black uppercase tracking-wider bg-[#FEF8ED] text-[#AE3738] px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-0.5">
                  <span>{t.invitation.tabView}</span>
                  <span className="text-xs">↑</span>
                </span>
              </div>
            )}

            {/* Exposed Left Edge Ribbon on Desktop when Card 1 is behind */}
            {activeCard !== 0 && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCard(0);
                }}
                className="hidden sm:flex absolute inset-y-12 -left-3 w-8 items-center justify-center cursor-pointer pointer-events-auto z-30 transition-transform hover:-translate-x-0.5"
              >
                <div className="bg-[#AE3738] text-[#FEF8ED] py-4 px-1 rounded-l-lg shadow-xl border-l-2 border-y-2 border-[#FEF8ED] flex flex-col items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F2AA38]" />
                  <span
                    className="text-[9.5px] font-black uppercase tracking-[0.25em] whitespace-nowrap drop-shadow-xs"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    {t.invitation.ribbonInvitation}
                  </span>
                </div>
              </div>
            )}

            {/* Main Content Area: Smoothly fades in when active */}
            <div className={`flex-1 flex flex-col justify-between overflow-y-auto pr-0.5 transition-opacity duration-300 ${activeCard === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}>
              <div className="relative z-10 flex flex-col gap-2 sm:gap-2.5">
                {/* Header with Authentic Brand Logo & Christmas Medallion */}
                <div className="flex flex-col items-center text-center">
                  <div className="flex items-center gap-2 mb-0.5">
                    <img src={bellsImg} alt="" className="w-7 h-7 sm:w-9 sm:h-9 object-contain drop-shadow-xs -rotate-6 shrink-0" />
                    <img
                      src={logoBrand}
                      alt={t.common.brandName}
                      onError={(e) => { e.currentTarget.src = fallbackLogo; }}
                      className="h-7 sm:h-9 w-auto object-contain drop-shadow-xs shrink-0"
                    />
                    <img src={wreathImg} alt="" className="w-7 h-7 sm:w-9 sm:h-9 object-contain drop-shadow-xs rotate-6 shrink-0" />
                  </div>
                  <h2 className="text-base sm:text-lg md:text-xl font-black text-[#18181B] tracking-tight mt-0.5">
                    {t.common.holidayGathering}
                  </h2>
                </div>

                {/* Guest Basic Info: NAME, DNI & STATUS */}
                <div className="relative w-full bg-white/95 border border-[#AE3738]/20 rounded-2xl p-2.5 sm:p-3 shadow-xs flex flex-col items-center text-center overflow-hidden">
                  <div className="absolute -top-1 -right-1 w-7 h-7 sm:w-9 sm:h-9 shrink-0 pointer-events-none drop-shadow-xs rotate-12 opacity-85">
                    <img src={gingerbreadImg} alt="" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-wider text-zinc-400 block mb-0.5">
                    {t.common.officialGuest}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#18181B] tracking-tight leading-snug">
                    {guest.name}
                  </h3>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[10px] sm:text-xs font-mono font-bold border border-[#AE3738]/20">
                      DNI: {guest.dni}
                    </span>
                    {guest.table_number && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2AA38]/15 text-[#8E2829] text-[9.5px] sm:text-[10.5px] font-bold border border-[#F2AA38]/30">
                        {t.common.table}: {guest.table_number}
                      </span>
                    )}
                    {isConfirmed && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] sm:text-[10px] font-black border border-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{t.common.confirmed}</span>
                      </span>
                    )}
                    {isDeclined && (
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-200 text-zinc-700 text-[9px] sm:text-[10px] font-bold border border-zinc-300 flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-zinc-500" />
                        <span>{t.common.declined}</span>
                      </span>
                    )}
                    {!isConfirmed && !isDeclined && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] sm:text-[10px] font-bold border border-amber-300 flex items-center gap-1">
                        <HelpCircle className="w-3 h-3 text-amber-600" />
                        <span>{t.common.pending}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Event Details Grid: FECHA, HORA, LUGAR */}
                <div className="w-full grid grid-cols-3 gap-1.5 text-center">
                  <div className="p-1.5 sm:p-2 rounded-xl bg-white/90 border border-[#AE3738]/15 flex flex-col items-center justify-center shadow-2xs">
                    <Calendar className="w-3.5 h-3.5 text-[#AE3738] mb-0.5" />
                    <span className="text-zinc-500 block font-bold text-[8px] sm:text-[9px] uppercase">{t.common.date}</span>
                    <span className="font-extrabold text-[#18181B] text-[10.5px] sm:text-xs">{t.common.dateValue}</span>
                  </div>
                  <div className="p-1.5 sm:p-2 rounded-xl bg-white/90 border border-[#AE3738]/15 flex flex-col items-center justify-center shadow-2xs">
                    <Clock className="w-3.5 h-3.5 text-[#AE3738] mb-0.5" />
                    <span className="text-zinc-500 block font-bold text-[8px] sm:text-[9px] uppercase">{t.common.time}</span>
                    <span className="font-extrabold text-[#18181B] text-[10.5px] sm:text-xs">{t.common.timeValue}</span>
                  </div>
                  <div className="p-1.5 sm:p-2 rounded-xl bg-white/90 border border-[#AE3738]/15 flex flex-col items-center justify-center shadow-2xs">
                    <MapPin className="w-3.5 h-3.5 text-[#AE3738] mb-0.5" />
                    <span className="text-zinc-500 block font-bold text-[8px] sm:text-[9px] uppercase">{t.common.venue}</span>
                    <span className="font-extrabold text-[#18181B] text-[10px] sm:text-[11px] leading-tight">{t.common.venueValueShort}</span>
                  </div>
                </div>

                {/* STATE A: INITIAL STATE (PENDING OR DECLINED) */}
                {!isConfirmed && (
                  <div className="w-full bg-white/95 border border-[#AE3738]/20 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col items-center text-center animate-fade-in">
                    <span className="text-xs sm:text-sm font-bold text-[#18181B] mb-2">
                      {t.invitation.questionPrompt}
                    </span>

                    <div className="w-full grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={submittingRsvp}
                        onClick={() => handleRsvpDecision('confirmed')}
                        className="py-2.5 px-3 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] disabled:bg-zinc-400 text-[#FEF8ED] font-black text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer border border-[#FEF8ED]/30"
                      >
                        {submittingRsvp ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>{t.invitation.accept}</span>
                      </button>

                      <button
                        type="button"
                        disabled={submittingRsvp}
                        onClick={() => handleRsvpDecision('declined')}
                        className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${isDeclined
                            ? 'bg-zinc-200 text-zinc-700 border-zinc-300'
                            : 'bg-white hover:bg-zinc-100 text-zinc-600 border-zinc-300 hover:text-[#18181B]'
                          }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.invitation.decline}</span>
                      </button>
                    </div>

                    {isDeclined && (
                      <p className="text-[10.5px] sm:text-xs text-zinc-500 font-medium mt-2">
                        {t.invitation.declinedNotice}
                      </p>
                    )}
                  </div>
                )}

                {/* STATE B: CONFIRMED ATTENDANCE STATE */}
                {isConfirmed && (
                  <form onSubmit={handleSaveDetails} className="flex flex-col gap-2 sm:gap-2.5 animate-fade-in">
                    {/* Number of Companions (Acompañantes: 0 a 2, default 0, optional) */}
                    <div className="bg-white/95 border border-[#AE3738]/20 rounded-xl p-2 sm:p-2.5 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="companions-input"
                          className="flex flex-col text-xs sm:text-sm font-bold uppercase tracking-wider text-[#AE3738]"
                        >
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 shrink-0" />
                            <span>{t.invitation.companionsLabel}</span>
                          </span>
                          <span className="text-[10px] sm:text-[10.5px] normal-case font-semibold text-zinc-500 mt-0.5">
                            {t.invitation.companionsOptional}
                          </span>
                        </label>
                        <div className="flex items-center gap-1.5">
                          {/* Quick selection pill buttons [0] [1] [2] */}
                          <div className="flex items-center bg-[#FEF8ED] p-0.5 rounded-lg border border-[#AE3738]/25">
                            {[0, 1, 2].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setCompanions(num)}
                                className={`w-7 sm:w-8 h-7 sm:h-8 rounded-md font-mono font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center ${companions === num
                                    ? 'bg-[#AE3738] text-[#FEF8ED] shadow-xs scale-105'
                                    : 'text-[#18181B] hover:bg-[#AE3738]/10'
                                  }`}
                              >
                                {num}
                              </button>
                            ))}
                          </div>
                          <span className="text-xs sm:text-sm text-zinc-700 font-bold whitespace-nowrap hidden sm:inline">
                            {companions === 1 ? t.invitation.person : t.invitation.people}
                          </span>
                        </div>
                      </div>

                      {/* Total attendees calculation (Titular + Acompañantes) */}
                      <div className="mt-1.5 pt-1.5 border-t border-[#AE3738]/10 flex items-center justify-between text-[10.5px] sm:text-xs">
                        <span className="text-zinc-500 font-medium">
                          {t.invitation.totalAttendees}
                        </span>
                        <span className="font-bold text-[#8E2829] bg-[#AE3738]/10 px-2 py-0.5 rounded-md border border-[#AE3738]/15">
                          {1 + companions} {1 + companions === 1 ? t.invitation.attendee : t.invitation.attendees} ({t.invitation.dniHolder}{companions > 0 ? ` + ${companions}` : ''})
                        </span>
                      </div>
                    </div>

                    {/* DJ Song Requests Textarea (Required, at least 1 item) */}
                    <div className="bg-white/95 border border-[#AE3738]/20 rounded-xl p-2 sm:p-2.5 shadow-xs">
                      <label
                        htmlFor="songs-input"
                        className="flex items-center justify-between text-xs sm:text-sm font-bold uppercase tracking-wider text-[#18181B] mb-1"
                      >
                        <span className="flex items-center gap-1.5 text-[#AE3738]">
                          <Music className="w-4 h-4 shrink-0" />
                          <span>{t.invitation.songsLabel}</span>
                        </span>
                        <span className="text-[10px] sm:text-[10.5px] font-black text-[#AE3738] bg-[#AE3738]/10 px-2 py-0.5 rounded-full border border-[#AE3738]/25">
                          {t.invitation.songsMinBadge}
                        </span>
                      </label>
                      <textarea
                        id="songs-input"
                        value={songs}
                        onChange={(e) => {
                          setSongs(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder={t.invitation.songsPlaceholder}
                        rows={3}
                        required
                        className={`w-full min-h-[85px] sm:min-h-[100px] p-2.5 rounded-lg bg-white border ${detailsError && !songs.trim()
                            ? 'border-red-500 ring-2 ring-red-200'
                            : 'border-[#AE3738]/30 focus:border-[#AE3738]'
                          } text-xs sm:text-sm text-[#18181B] font-medium placeholder:text-zinc-400 focus:outline-none transition-all resize-none shadow-inner leading-relaxed`}
                      />
                    </div>

                    {/* Error Feedback if any */}
                    {detailsError && (
                      <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                        {detailsError}
                      </div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={savingDetails || detailsSaved}
                      className={`w-full py-2.5 sm:py-3 px-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${detailsSaved
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] hover:scale-[1.01] active:scale-[0.99]'
                        }`}
                    >
                      {savingDetails ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t.invitation.saving}</span>
                        </>
                      ) : detailsSaved ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t.invitation.savedSuccess}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>{t.invitation.saveSubmit}</span>
                        </>
                      )}
                    </button>

                    {/* Subtle toggle to decline if needed */}
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => handleRsvpDecision('declined')}
                        disabled={submittingRsvp}
                        className="text-[10.5px] sm:text-xs text-zinc-500 hover:text-[#AE3738] underline cursor-pointer"
                      >
                        {t.invitation.changeToDecline}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Direct Next Card Trigger */}
              <div className="relative z-10 flex items-center justify-center pt-2.5 mt-2 border-t border-[#AE3738]/20">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveCard(1);
                  }}
                  className="px-4 py-2 rounded-full bg-[#AE3738]/10 hover:bg-[#AE3738]/20 border border-[#AE3738]/30 text-xs sm:text-sm font-black text-[#AE3738] hover:text-[#8E2829] flex items-center gap-2 cursor-pointer hover:shadow-xs active:scale-95 transition-all"
                >
                  <span>{t.invitation.viewScheduleButton}</span>
                  <span className="text-sm font-black">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* 
            --------------------------------------------------------------------
            CARD 2: CRONOGRAMA & INFORMACIÓN (Exact match to /history page)
            Floats upwards on mobile; leans right on desktop!
            --------------------------------------------------------------------
          */}
          <div
            onClick={() => {
              if (activeCard !== 1) setActiveCard(1);
            }}
            className={`absolute inset-0 bg-[#FEF8ED] border-2 border-[#AE3738]/40 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-[#18181B] flex flex-col justify-between transition-all duration-500 ease-out transform ${activeCard === 1
                ? 'z-20 scale-100 opacity-100 rotate-0 translate-x-0 translate-y-0 shadow-2xl pointer-events-auto sm:animate-none'
                : 'z-10 scale-[0.98] opacity-95 rotate-0 sm:rotate-[5deg] translate-x-0 sm:translate-x-6 -translate-y-9 sm:-translate-y-2 shadow-xl cursor-pointer hover:-translate-y-10 sm:hover:translate-x-7 sm:hover:rotate-[5.5deg] hover:opacity-100 pointer-events-auto animate-[mobileBgCardFloat_3.5s_ease-in-out_infinite] sm:animate-none'
              }`}
            style={{
              boxShadow: activeCard === 1
                ? '0 25px 60px -15px rgba(174, 55, 56, 0.35)'
                : '0 12px 35px -10px rgba(0, 0, 0, 0.25)',
              transformOrigin: 'bottom center',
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

            {/* Mobile Top Peeking Tab when Card 2 is in Background */}
            {activeCard !== 1 && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCard(1);
                }}
                className="sm:hidden absolute -top-9 inset-x-2 flex items-center justify-between px-3.5 py-2 rounded-t-xl bg-gradient-to-r from-[#5E1213] via-[#AE3738] to-[#5E1213] text-[#FEF8ED] border-2 border-b-0 border-[#FEF8ED] shadow-xl cursor-pointer pointer-events-auto transition-transform active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#F2AA38] shadow-xs" />
                  <span className="text-[10.5px] font-black uppercase tracking-wider drop-shadow-xs">
                    {t.invitation.tabSchedule}
                  </span>
                </div>
                <span className="text-[9.5px] font-black uppercase tracking-wider bg-[#FEF8ED] text-[#AE3738] px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-0.5">
                  <span>{t.invitation.tabView}</span>
                  <span className="text-xs">↑</span>
                </span>
              </div>
            )}

            {/* Exposed Right Edge Ribbon on Desktop when Card 2 is behind */}
            {activeCard !== 1 && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCard(1);
                }}
                className="hidden sm:flex absolute inset-y-12 -right-3 w-8 items-center justify-center cursor-pointer pointer-events-auto z-30 transition-transform hover:translate-x-0.5"
              >
                <div className="bg-[#AE3738] text-[#FEF8ED] py-4 px-1 rounded-r-lg shadow-xl border-r-2 border-y-2 border-[#FEF8ED] flex flex-col items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F2AA38]" />
                  <span
                    className="text-[9.5px] font-black uppercase tracking-[0.25em] whitespace-nowrap drop-shadow-xs"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    {t.invitation.ribbonSchedule}
                  </span>
                </div>
              </div>
            )}

            {/* Main Content Area: Smoothly fades in when active */}
            <div className={`flex-1 flex flex-col justify-between overflow-hidden transition-opacity duration-300 ${activeCard === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}>
              {/* Header matching /history aesthetic */}
              <div className="flex flex-col items-center text-center pt-0.5">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 -rotate-12 filter drop-shadow-xs">
                    <img src={bellsImg} alt="" className="w-full h-full object-contain" />
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[9.5px] sm:text-[10.5px] font-black uppercase tracking-widest border border-[#AE3738]/20">
                    {t.invitation.scheduleTag}
                  </span>
                  <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 rotate-12 filter drop-shadow-xs">
                    <img src={candlesImg} alt="" className="w-full h-full object-contain" />
                  </div>
                </div>

                <h2 className="text-base sm:text-lg md:text-xl font-black text-[#18181B] tracking-tight">
                  {t.invitation.scheduleTitle}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#8E2829] mt-0.5 flex items-center justify-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#AE3738]" />
                  <span>{t.invitation.scheduleDateLine}</span>
                </p>
              </div>

              {/* Timeline Schedule Items */}
              <div className="flex flex-col gap-2.5 sm:gap-3 my-auto py-1">
                {/* Item 1 */}
                <div className="relative flex items-center gap-2.5 sm:gap-3.5 bg-white/95 hover:bg-white border border-[#AE3738]/25 rounded-2xl p-2.5 sm:p-3 transition-all shadow-2xs">
                  <div className="flex flex-col items-center justify-center shrink-0 w-20 sm:w-24">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-xs shrink-0 mb-1">
                      <Clock className="w-4 h-4" />
                    </div>
                    <span className="font-mono font-black text-xs sm:text-sm text-[#AE3738] text-center leading-tight">
                      {t.invitation.item1Time}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm md:text-base font-black text-[#18181B] leading-tight">
                      {t.invitation.item1Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-snug font-medium">
                      {t.invitation.item1Desc}
                    </p>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="relative flex items-center gap-2.5 sm:gap-3.5 bg-white/95 hover:bg-white border border-[#AE3738]/25 rounded-2xl p-2.5 sm:p-3 transition-all shadow-2xs">
                  <div className="flex flex-col items-center justify-center shrink-0 w-20 sm:w-24">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-xs shrink-0 mb-1">
                      <PartyPopper className="w-4 h-4" />
                    </div>
                    <span className="font-mono font-black text-xs sm:text-sm text-[#AE3738] text-center leading-tight">
                      {t.invitation.item2Time}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm md:text-base font-black text-[#18181B] leading-tight">
                      {t.invitation.item2Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-snug font-medium">
                      {t.invitation.item2Desc}
                    </p>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="relative flex items-center gap-2.5 sm:gap-3.5 bg-white/95 hover:bg-white border border-[#AE3738]/25 rounded-2xl p-2.5 sm:p-3 transition-all shadow-2xs">
                  <div className="flex flex-col items-center justify-center shrink-0 w-20 sm:w-24">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#AE3738] text-[#FEF8ED] flex items-center justify-center shadow-xs shrink-0 mb-1">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="font-mono font-black text-[11px] sm:text-xs text-[#AE3738] text-center leading-tight">
                      {t.invitation.item3Time}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm md:text-base font-black text-[#18181B] leading-tight">
                      {t.invitation.item3Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 leading-snug font-medium">
                      {t.invitation.item3Desc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Lugar del Evento Banner */}
              <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-white/95 border border-[#AE3738]/25 shadow-2xs">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#AE3738]/10 text-[#AE3738] border border-[#AE3738]/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#AE3738]" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-black text-[#18181B] block uppercase tracking-wide">
                    {t.invitation.venueLabel}
                  </span>
                  <span className="text-xs sm:text-sm text-zinc-700 font-semibold leading-snug block mt-0.5">
                    {t.common.venueValueFull}
                  </span>
                </div>
              </div>

              {/* Bottom Simple Links: Centered and Stacked */}
              <div className="relative z-20 flex flex-col items-center justify-center gap-2 pt-2.5 sm:pt-3 mt-1 sm:mt-1.5 border-t border-[#AE3738]/20 px-2 sm:px-4 text-center">
                <a
                  href={getRouteUrl('history')}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate('history');
                  }}
                  className="text-xs sm:text-sm md:text-base font-extrabold text-[#AE3738] hover:text-[#8E2829] underline hover:no-underline cursor-pointer transition-colors"
                  title={t.common.learnHistory}
                >
                  {t.common.learnHistory}
                </a>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveCard(0);
                  }}
                  className="px-5 py-2 sm:py-2.5 rounded-full bg-[#AE3738]/10 hover:bg-[#AE3738]/20 border border-[#AE3738]/30 text-xs sm:text-sm font-bold text-[#AE3738] hover:text-[#8E2829] flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-2xs"
                >
                  <span>{t.invitation.backToInvitationButton}</span>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* 
          FOOTER ACTION: Return to 3D Envelope
        */}
        <div className="relative z-30 flex items-center justify-center mt-2 sm:mt-2.5">
          <button
            type="button"
            onClick={onCloseToEnvelope}
            className="group px-3.5 py-1.5 rounded-full bg-white/95 border border-[#AE3738]/25 hover:bg-white text-[11px] sm:text-xs font-bold text-[#18181B] hover:text-[#AE3738] transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-[#AE3738] group-hover:-rotate-90 transition-transform duration-300" />
            <span>{t.invitation.returnTo3dButton}</span>
          </button>
        </div>

      </div>

      <style>{`
        @keyframes modalCardFadeIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes mobileBgCardFloat {
          0%, 100% {
            transform: translateY(-36px) scale(0.98);
          }
          50% {
            transform: translateY(-42px) scale(0.98);
          }
        }
      `}</style>
    </div>
  );
};
