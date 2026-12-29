import { useState } from 'react';
import type { Language } from '../data/campusKnowledge';
import { UI_COPY } from '../data/campusKnowledge';

interface KioskHeaderProps {
  language: Language;
  isMuted: boolean;
  historyCount: number;
  onLanguageChange: (lang: Language) => void;
  onToggleMute: () => void;
  onOpenHistory: () => void;
  onResetHome: () => void;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/image_3bcaa5e0.png';

export function KioskHeader({
  language,
  isMuted,
  historyCount,
  onLanguageChange,
  onToggleMute,
  onOpenHistory,
  onResetHome,
}: KioskHeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const copy = UI_COPY[language];

  return (
    <header className="relative z-10 w-full shrink-0 px-4 sm:px-7 pt-2.5 sm:pt-3 pb-1 flex items-center justify-between gap-3">
      {/* Top Left: Official Shri Ram Group of Colleges (NAAC Grade A++) Logo */}
      <button
        type="button"
        onClick={onResetHome}
        aria-label="Shri Ram Group of Colleges — Return home"
        className="flex items-center gap-2.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-white/60 shadow-[0_8px_24px_rgba(0,16,32,0.45)] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary min-w-0 max-w-full overflow-hidden shrink"
      >
        {logoFailed ? (
          <span className="font-headline text-sm sm:text-base font-bold text-[#003A66] whitespace-nowrap">
            Shri Ram Group of Colleges · NAAC A++
          </span>
        ) : (
          <img
            src={OFFICIAL_LOGO_SRC}
            alt="SRGC — Shri Ram Group of Colleges, NAAC Grade A++"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="h-8 sm:h-10 w-auto object-contain shrink-0"
          />
        )}
      </button>

      {/* Top Right: History (after first question), Hindi/English Toggle, and Mute Button */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {historyCount > 0 && (
          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={copy.historyTitle}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 h-9 sm:h-10 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 text-xs sm:text-sm font-medium"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              history
            </span>
            <span className="hidden sm:inline">{copy.historyLabel}</span>
            <span className="tabular-nums text-xs text-primary-glow">({historyCount})</span>
          </button>
        )}

        <div
          className="inline-flex items-center p-0.5 sm:p-1 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant gap-0.5 sm:gap-1"
          role="group"
          aria-label="Language selection"
        >
          <button
            type="button"
            aria-pressed={language === 'hi'}
            onClick={() => onLanguageChange('hi')}
            className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full font-body text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              language === 'hi'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            हिंदी
          </button>
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => onLanguageChange('en')}
            className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full font-body text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              language === 'en'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            English
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? copy.unmuteAria : copy.muteAria}
          aria-pressed={isMuted}
          className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-surface-container/80 backdrop-blur-md border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer shrink-0 ${
            isMuted
              ? 'border-primary text-primary-glow'
              : 'border-outline-variant text-on-surface hover:border-primary hover:text-primary-glow'
          }`}
        >
          <span className="material-symbols-outlined text-[19px] sm:text-[20px]" aria-hidden="true">
            {isMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>
      </div>
    </header>
  );
}
